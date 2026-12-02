// Belgelerden (.txt, .md, .docx, .pdf) hikâye metni çıkarır. İnternetsiz ve dosyadan açılınca da çalışır.
// - DOCX: tarayıcının kendi DecompressionStream'i ile zip açılır, word/document.xml okunur (ek kütüphane yok).
// - PDF: kutuphane/pdfjs/ (pdf.js 3.11.174, Apache-2.0) gerektiğinde yüklenir.

export const BELGE_UZ = /\.(txt|md|docx|pdf)$/i;

function scriptYukle(yol) {
  return new Promise((coz, red) => {
    if ([...document.scripts].some((s) => s.getAttribute('src') === yol)) return coz();
    const s = document.createElement('script');
    s.src = yol;
    s.onload = () => coz();
    s.onerror = () => red(new Error(`${yol} yüklenemedi`));
    document.head.append(s);
  });
}

// Başlık ve paragraflardan oluşan sade metin döndürür: { baslik, metin }
export async function belgeOku(dosya) {
  const ad = dosya.name || 'Hikâye';
  const varsayilanBaslik = ad.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  let sonuc;
  if (/\.docx$/i.test(ad)) sonuc = await docxOku(dosya);
  else if (/\.pdf$/i.test(ad) || dosya.type === 'application/pdf') sonuc = await pdfOku(dosya);
  else if (/\.doc$/i.test(ad)) throw new Error('Eski .doc biçimi okunamıyor. Word’de “Farklı kaydet → .docx” yapıp tekrar deneyin.');
  else sonuc = metinOku(await dosya.text());
  const metin = temizle(sonuc.metin);
  if (metin.replace(/\s/g, '').length < 10) {
    throw new Error(/\.pdf$/i.test(ad) ? 'Bu PDF’de okunabilir metin yok (taranmış bir resim olabilir).' : 'Dosyada metin bulunamadı.');
  }
  return { baslik: (sonuc.baslik || varsayilanBaslik).slice(0, 80), metin };
}

function metinOku(t) {
  t = t.replace(/^﻿/, '');
  const m = t.match(/^\s*#\s+(.+)\n/);
  return m ? { baslik: m[1].trim(), metin: t.slice(m[0].length) } : { baslik: '', metin: t };
}

function temizle(t) {
  return String(t)
    .replace(/\r/g, '')
    .replace(/[ \t ]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---------------------------------------------------------------- DOCX
async function zipDosyasi(buf, aranan) {
  const v = new DataView(buf);
  // merkez dizinin sonunu bul (EOCD)
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) {
    if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Bu .docx dosyası açılamadı (bozuk olabilir).');
  const adet = v.getUint16(eocd + 10, true);
  let p = v.getUint32(eocd + 16, true);
  const cozucu = new TextDecoder();
  for (let n = 0; n < adet; n++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const yontem = v.getUint16(p + 10, true);
    const boyut = v.getUint32(p + 20, true);
    const adUz = v.getUint16(p + 28, true), ekUz = v.getUint16(p + 30, true), notUz = v.getUint16(p + 32, true);
    const yerel = v.getUint32(p + 42, true);
    const ad = cozucu.decode(new Uint8Array(buf, p + 46, adUz));
    if (ad === aranan) {
      const lAd = v.getUint16(yerel + 26, true), lEk = v.getUint16(yerel + 28, true);
      const veri = new Uint8Array(buf, yerel + 30 + lAd + lEk, boyut);
      if (yontem === 0) return cozucu.decode(veri);
      if (yontem !== 8 || typeof DecompressionStream === 'undefined') throw new Error('Bu tarayıcı .docx açamıyor; dosyayı .txt ya da .pdf olarak kaydedin.');
      const akis = new Blob([veri]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(akis).text();
    }
    p += 46 + adUz + ekUz + notUz;
  }
  throw new Error('Bu dosya bir Word (.docx) belgesi değil.');
}

async function docxOku(dosya) {
  const xml = await zipDosyasi(await dosya.arrayBuffer(), 'word/document.xml');
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const paragraflar = [];
  let baslik = '';
  for (const p of doc.getElementsByTagNameNS(W, 'p')) {
    let t = '';
    for (const d of p.getElementsByTagNameNS(W, '*')) {
      if (d.localName === 't') t += d.textContent;
      else if (d.localName === 'tab') t += ' ';
      else if (d.localName === 'br' || d.localName === 'cr') t += '\n';
    }
    t = t.trim();
    if (!t) continue;
    const stil = p.getElementsByTagNameNS(W, 'pStyle')[0]?.getAttributeNS(W, 'val') || '';
    if (!baslik && !paragraflar.length && /^(Title|Ba[sş]l[iı]k|Heading1|Balk1|KonuBal)/i.test(stil)) { baslik = t; continue; }
    paragraflar.push(t);
  }
  return { baslik, metin: paragraflar.join('\n\n') };
}

// ---------------------------------------------------------------- PDF
async function pdfjsHazirla() {
  if (!window.pdfjsLib) {
    await scriptYukle('kutuphane/pdfjs/pdf.min.js');
    // Ayrı işçi açılamazsa (dosyadan açılma) pdf.js aynı sayfada çalışır; bunun için işçi kodu da yüklenir.
    if (location.protocol === 'file:') await scriptYukle('kutuphane/pdfjs/pdf.worker.min.js');
  }
  const lib = window.pdfjsLib;
  lib.GlobalWorkerOptions.workerSrc = new URL('kutuphane/pdfjs/pdf.worker.min.js', document.baseURI).href;
  return lib;
}

async function pdfOku(dosya) {
  const lib = await pdfjsHazirla();
  const pdf = await lib.getDocument({ data: new Uint8Array(await dosya.arrayBuffer()), isEvalSupported: false, disableFontFace: true }).promise;
  let baslik = '';
  try { baslik = ((await pdf.getMetadata())?.info?.Title || '').trim(); } catch { /* */ }
  const sayfalar = [];
  for (let s = 1; s <= pdf.numPages; s++) {
    const sayfa = await pdf.getPage(s);
    const icerik = await sayfa.getTextContent();
    // satırları topla
    const satirlar = [];
    let satir = { y: null, metin: '', h: 0 };
    for (const o of icerik.items) {
      if (!('str' in o)) continue;
      const y = o.transform[5];
      const h = Math.abs(o.transform[3]) || o.height || 10;
      if (satir.y !== null && Math.abs(y - satir.y) > h * 0.5) { satirlar.push(satir); satir = { y: null, metin: '', h: 0 }; }
      if (satir.y === null) { satir.y = y; satir.h = h; }
      satir.metin += o.str;
      if (o.hasEOL) { satirlar.push(satir); satir = { y: null, metin: '', h: 0 }; }
    }
    if (satir.metin) satirlar.push(satir);
    // paragraflara böl: satır arası boşluk normalden büyükse yeni paragraf
    const dolu = satirlar.filter((x) => x.metin.trim());
    const araliklar = [];
    for (let i = 1; i < dolu.length; i++) araliklar.push(Math.abs(dolu[i - 1].y - dolu[i].y));
    // normal satır aralığı: aralıkların en küçük dörtte biri (paragraf boşlukları daha büyüktür)
    const normal = araliklar.length ? araliklar.slice().sort((a, b) => a - b)[Math.floor((araliklar.length - 1) / 4)] : 0;
    let metin = '';
    dolu.forEach((x, i) => {
      const t = x.metin.trim();
      if (i === 0) { metin = t; return; }
      const bosluk = Math.abs(dolu[i - 1].y - x.y);
      const yeniParagraf = normal && bosluk > normal * 1.45;
      if (yeniParagraf) metin += `\n\n${t}`;
      else if (/[-‐]$/.test(metin) && /^[a-zçğıöşü]/.test(t)) metin = metin.replace(/[-‐]$/, '') + t; // satır sonu tirelemesi
      else metin += ` ${t}`;
    });
    // yalnız sayfa numarası olan satırları at
    sayfalar.push(metin.replace(/^\s*\d{1,4}\s*$/gm, '').trim());
  }
  return { baslik, metin: sayfalar.filter(Boolean).join('\n\n') };
}
