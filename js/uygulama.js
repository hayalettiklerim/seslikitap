// Sesli Kitaplık — ana uygulama (çocuklar için panolu tasarım, 10 tema)
import { HIKAYELER } from './hikayeler.js';
import { motor, motoruBaslat, seslendir, hazirMi, kuyruguTemizle, kaliteAdim, hataDurumundaYeniden, modelDosyalariEkle, DOSYA_MODU, seslendirCoklu, cokluHazirMi } from './ses-motoru.js';
import { YORESEL, BELIRLI_GUNLER, INGILIZCE, BOLGELER, SOZLUK, ANAHTAR_KELIMELER } from './hikayeler-ek.js';
import { fon, FON_TURLERI } from './fon.js';
import { begeni, adresAyarla, adresGecerli, adresDene, oyVer, oyum, sayilar, net, ozetYukle, kuyruguGonder, acikMi as begeniAcik } from './begeni.js';
import { BEGENI_KODU } from './begeni-kod.js';
import { dosyaDepo, hikayeSesDepo } from './depo.js';
import { belgeOku, BELGE_UZ } from './belge.js';
import * as yayin from './yayin.js';
import { cizim, cizimAdi, maskotSvg, aksesuarSvg, AKSESUARLAR } from './resimler.js';
import { profil, avatarEl, AVATARLAR } from './profil.js';
import { encodeWav } from '../ahenk/js/wav.js';

// ---------------------------------------------------------------- yardımcılar
const $ = (id) => document.getElementById(id);
const el = (etiket, ozellik = {}, ...cocuklar) => {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of cocuklar.flat()) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
const ikon = (ad, sinif = '') => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  if (sinif) s.setAttribute('class', sinif);
  const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  u.setAttribute('href', `#i-${ad}`);
  s.append(u);
  return s;
};
const oynatIkon = () => [ikon('play', 'o-play'), ikon('pause', 'o-pause')];
const sureYaz = (s) => {
  if (!isFinite(s) || s < 0) s = 0;
  s = Math.round(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sn = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sn).padStart(2, '0')}` : `${m}:${String(sn).padStart(2, '0')}`;
};
const dkYaz = (s) => (s < 60 ? '1 dk’dan kısa' : `${Math.round(s / 60)} dk`);
const boyutYaz = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const kok = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
// Kategori renkleri: çocuk rengi görünce türü tanısın. Bilinmeyen kategoriler temanın renklerinden birini alır.
const KATEGORI_RENK = { Masal: '#7b4fd6', Fabl: '#2f9e44', Fıkra: '#f08c00', Değerler: '#e64980', Bilim: '#1c7ed6', 'Yöresel Masal': '#a0522d', 'Belirli Günler': '#e03131', İngilizce: '#0b7285' };
const kapakRengi = (o) => {
  const id = typeof o === 'string' ? o : o?.id || '';
  const r = typeof o === 'object' && KATEGORI_RENK[o?.kategori];
  if (!r) return `var(--k${(kok(id) % 6) + 1})`;
  const k = kok(id) % 3; // aynı kategoride hafif ton farkı
  return k === 0 ? r : `color-mix(in srgb, ${r} ${k === 1 ? 86 : 90}%, ${k === 1 ? '#fff' : '#000'})`;
};
const depoOku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x ?? v; } catch { return v; } };
const depoYaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };
const bugunAnahtar = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function miniKapak(oge, sinif = 'mini-kapak') {
  return el('span', { class: sinif, style: `--kc:${kapakRengi(oge)}`, html: cizim(cizimAdi(oge)), 'aria-hidden': 'true' });
}

let bildirimZaman = 0;
function bildirim(metin, ms = 2800) {
  const b = $('bildirim');
  b.textContent = metin;
  b.classList.add('gorunur');
  clearTimeout(bildirimZaman);
  bildirimZaman = setTimeout(() => b.classList.remove('gorunur'), ms);
}

// ---------------------------------------------------------------- metni cümlelere ayır
function bol(metin) {
  const paragraflar = String(metin).replace(/\r/g, '').split(/\n[ \t]*\n+/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  const cumleler = [];
  const yapi = [];
  for (const p of paragraflar) {
    const ham = p.match(/[^.!?…]+(?:[.!?…]+["'”’»)\]]*|$)/g) || [p];
    const birlesik = [];
    let birikim = '';
    for (let c of ham) {
      c = c.trim();
      if (!c) continue;
      birikim = birikim ? `${birikim} ${c}` : c;
      if (birikim.length >= 28) { birlesik.push(birikim); birikim = ''; }
    }
    if (birikim) { if (birlesik.length && birikim.length < 28) birlesik[birlesik.length - 1] += ` ${birikim}`; else birlesik.push(birikim); }
    const idx = [];
    for (const c of birlesik.flatMap((x) => uzunuBol(x))) { idx.push(cumleler.length); cumleler.push(c); }
    yapi.push(idx);
  }
  return { cumleler, paragraflar: yapi };
}
function uzunuBol(s, max = 300) {
  if (s.length <= max) return [s];
  const out = [];
  let kalan = s;
  while (kalan.length > max) {
    let k = Math.max(kalan.lastIndexOf(', ', max), kalan.lastIndexOf('; ', max), kalan.lastIndexOf(': ', max));
    if (k < max * 0.4) k = kalan.lastIndexOf(' ', max);
    if (k < 20) k = max;
    out.push(kalan.slice(0, k + 1).trim());
    kalan = kalan.slice(k + 1).trim();
  }
  if (kalan) out.push(kalan);
  return out;
}
const tahminiSure = (metin) => metin.length / 13.5 + 0.35;

// ---------------------------------------------------------------- veriler
const durum = {
  sekme: 'anasayfa',
  kategori: 'Tümü',
  arama: '',
  dahili: [...HIKAYELER, ...YORESEL, ...BELIRLI_GUNLER, ...INGILIZCE].map((h) => ({ ...h, tur: 'hikaye', kaynak: 'dahili' })),
  kullanici: depoOku('sk-hikayelerim', []).map((h) => ({ ...h, tur: 'hikaye', kaynak: 'kullanici' })),
  klasorHikaye: [],
  klasorSes: [],
  cihazSes: [],
  ilerleme: profil.oku('ilerleme', {}),
  istat: { gunler: {}, toplam: 0, biten: [], sureli: 0, yildiz: 0, ...profil.oku('istat', {}) },
  ayar: { hedef: 15, yazi: 1, arka: 1, ...profil.oku('ayar', {}), ad: profil.aktif().ad },
  // öğretmen ayarları: GitHub'daki ogretmen.json'un son kopyası; yoksa eski yerel ayar
  gizli: depoOku('sk-ogretmen-son', null)?.gizli ?? depoOku('sk-gizli', []),
  soruEk: { ...depoOku('sk-sorular', {}), ...(depoOku('sk-ogretmen-son', null)?.sorular || {}) },
  yas: 'hepsi',
  yerelSes: new Set(),
};
const metinOnbellek = new Map();

const hikayelerHepsi = () => [...durum.dahili, ...(durum.eklenen || []), ...durum.klasorHikaye, ...durum.kullanici];
const tumHikayeler = () => hikayelerHepsi().filter((h) => !durum.gizli.includes(h.id));
const sorularAl = (oge) => durum.soruEk[oge.id] || oge.sorular || [];
const tumSesler = () => [...durum.klasorSes, ...durum.cihazSes];
const tumOgeler = () => [...tumHikayeler(), ...tumSesler()];
const ogeBul = (id) => [...hikayelerHepsi(), ...tumSesler()].find((o) => o.id === id);

async function metniAl(oge) {
  if (oge.metin) return oge.metin;
  if (oge.kaynak === 'eklenen') return yayin.metinOku(oge.dosya);
  if (metinOnbellek.has(oge.id)) return metinOnbellek.get(oge.id);
  const r = await fetch(oge.metinUrl, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Hikâye dosyası açılamadı');
  const t = await r.text();
  metinOnbellek.set(oge.id, t);
  return t;
}
async function bolumleriAl(oge) {
  if (oge._bol) return oge._bol;
  if (oge.dil === 'en') {
    oge._bol = { cumleler: oge.ciftler.map((c) => c[1]), ingilizce: oge.ciftler.map((c) => c[0]), paragraflar: oge.ciftler.map((_, i) => [i]) };
    return oge._bol;
  }
  let t = await metniAl(oge);
  const m = t.match(/^\s*#\s+(.+)\n/);
  if (m) { oge.baslik = m[1].trim(); t = t.slice(m[0].length); }
  oge._bol = bol(t);
  return oge._bol;
}
function ogeSure(oge) {
  if (oge.tur === 'ses') return oge.sure || 0;
  const t = oge.metin || metinOnbellek.get(oge.id);
  return t ? tahminiSure(t) + tahminiSure(oge.baslik) : 0;
}

// ---------------------------------------------------------------- hikâyenin kendi ses kaydı (okuyan ses)
const sesVarMi = (oge) => oge.tur === 'hikaye' && (oge.kaynak === 'eklenen' ? !!oge.kayit?.ses : durum.yerelSes.has(oge.id));
function okuyan(oge) {
  if (!sesVarMi(oge)) return 'ahenk';
  return depoOku('sk-okuyan', {})[oge.id] || 'kendi';
}
function okuyanAyarla(oge, deger) { const m = depoOku('sk-okuyan', {}); m[oge.id] = deger; depoYaz('sk-okuyan', m); }
const sesUrlOnbellek = new Map();
async function sesUrlAl(oge) {
  const anahtar = oge.kaynak === 'eklenen' ? `e:${oge.kayit.ses}` : `y:${oge.id}`;
  if (sesUrlOnbellek.has(anahtar)) return sesUrlOnbellek.get(anahtar);
  const blob = oge.kaynak === 'eklenen' ? await yayin.sesOku(oge.kayit.ses) : await hikayeSesDepo.al(oge.id);
  if (!blob) throw new Error('Ses kaydı bulunamadı');
  const url = URL.createObjectURL(blob);
  sesUrlOnbellek.set(anahtar, url);
  return url;
}
function sesUrlUnut(oge) { for (const k of [...sesUrlOnbellek.keys()]) if (k === `y:${oge.id}` || (oge.kayit?.ses && k === `e:${oge.kayit.ses}`)) { URL.revokeObjectURL(sesUrlOnbellek.get(k)); sesUrlOnbellek.delete(k); } }

const yolKodla = (klasor, dosya) => `${klasor}/${dosya.split('/').map(encodeURIComponent).join('/')}`;
const SES_UZ = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm|mp4)$/i;
const METIN_UZ = /\.(txt|md)$/i;

async function klasorOku(klasor, desen) {
  if (DOSYA_MODU) return (window.SK_KLASOR && window.SK_KLASOR[klasor]) || []; // klasor-listesi.js
  try {
    const r = await fetch(`${klasor}/liste.json`, { cache: 'no-cache' });
    if (r.ok && (r.headers.get('content-type') || '').includes('json')) return await r.json();
  } catch { /* */ }
  const h = location.hostname;
  if (!h.endsWith('.github.io')) return (window.SK_KLASOR && window.SK_KLASOR[klasor]) || [];
  const sahip = h.split('.')[0];
  const ilk = location.pathname.split('/').filter(Boolean)[0];
  const depo = ilk && !ilk.includes('.') ? ilk : h;
  try {
    const r = await fetch(`https://api.github.com/repos/${sahip}/${depo}/contents/${klasor}`);
    if (!r.ok) return [];
    const j = await r.json();
    return j.filter((f) => f.type === 'file' && desen.test(f.name) && f.name.toLowerCase() !== 'beni-oku.md')
      .map((f) => ({ dosya: f.name, baslik: f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '), boyut: f.size }));
  } catch { return []; }
}

async function klasorleriYukle() {
  const [sesler, hikayeler] = await Promise.all([klasorOku('sesler', SES_UZ), klasorOku('hikayeler', METIN_UZ)]);
  durum.klasorSes = sesler.filter((s) => SES_UZ.test(s.dosya)).map((s) => ({
    id: `ks:${s.dosya}`, tur: 'ses', kaynak: 'klasor', baslik: s.baslik || s.dosya, kategori: 'Ses dosyası',
    src: yolKodla('sesler', s.dosya), boyut: s.boyut,
  }));
  durum.klasorHikaye = hikayeler.filter((s) => METIN_UZ.test(s.dosya)).map((s) => ({
    id: `kh:${s.dosya}`, tur: 'hikaye', kaynak: 'klasor', baslik: s.baslik || s.dosya,
    kategori: s.dosya.includes('/') ? s.dosya.split('/')[0] : 'Klasörden', metinUrl: yolKodla('hikayeler', s.dosya), metin: s.metin,
  }));
  sureleriBul(durum.klasorSes);
  hepsiniCiz();
}

async function cihazSesleriniYukle() {
  for (const o of durum.cihazSes) URL.revokeObjectURL(o.src);
  const kayitlar = await dosyaDepo.hepsi();
  durum.cihazSes = kayitlar.sort((a, b) => a.eklendi - b.eklendi).map((k) => ({
    id: `cs:${k.id}`, dbId: k.id, tur: 'ses', kaynak: 'cihaz', baslik: k.ad.replace(/\.[^.]+$/, ''), kategori: 'Cihazımdan',
    src: URL.createObjectURL(k.blob), boyut: k.blob.size,
  }));
  sureleriBul(durum.cihazSes);
}

function sureleriBul(liste) {
  for (const o of liste) {
    if (o.sure) continue;
    const a = new Audio();
    a.preload = 'metadata';
    a.onloadedmetadata = () => { if (isFinite(a.duration)) { o.sure = a.duration; sesleriCiz(); bolumleriCiz(); } a.removeAttribute('src'); a.load(); };
    a.src = o.src;
  }
}

// ---------------------------------------------------------------- temalar
const TEMALAR = [
  ['gokkusagi', 'Gökkuşağı', '#ff7a59'], ['okyanus', 'Okyanus', '#0077b6'], ['orman', 'Orman', '#2e7d32'],
  ['uzay', 'Uzay', '#16263a'], ['seker', 'Şeker', '#e64980'], ['gunbatimi', 'Gün Batımı', '#f76707'],
  ['kutup', 'Kutup', '#1971c2'], ['dinozor', 'Dinozor', '#5c940d'], ['gece', 'Gece Masalı', '#1c1f3d'], ['kagit', 'Klasik Kâğıt', '#b8543c'],
];
function temaUygula(ad) {
  document.documentElement.dataset.tema = ad;
  depoYaz('sk-tema2', ad);
  if (!uykuModu.acik) { durum.ayar.tema = ad; profil.yaz('ayar', durum.ayar); }
  const t = TEMALAR.find((x) => x[0] === ad);
  if (t) $('temaRengi')?.setAttribute('content', t[2]);
  temalariCiz();
}
function temalariCiz() {
  const aktif = document.documentElement.dataset.tema || 'gokkusagi';
  $('temaIzgara').replaceChildren(...TEMALAR.map(([ad, isim]) => el('button', {
    class: 'tema-kart', type: 'button', 'data-tema': ad, 'aria-pressed': String(ad === aktif), onclick: () => { temaUygula(ad); bildirim(`${isim} teması seçildi`); },
  },
  el('div', { class: 'tema-onizleme' }, el('div', { class: 'ty' }, el('i'), el('i'), el('i')), el('div', { class: 'ti' }, el('span'), el('span'), el('em'))),
  el('div', { class: 'tema-ad' }, el('span', { text: isim }), ad === aktif ? ikon('check') : null))));
}

// ---------------------------------------------------------------- istatistik ve rozetler
let sonTik = 0;
function dinlemeSay() {
  const simdi = performance.now();
  if (sonTik && calma.oynuyor && (!ses.paused || calma.iz?.parcalar[calma.pi]?.tur === 'en')) {
    const dt = Math.min(2, (simdi - sonTik) / 1000);
    const g = bugunAnahtar();
    durum.istat.gunler[g] = (durum.istat.gunler[g] || 0) + dt;
    durum.istat.toplam += dt;
  }
  sonTik = simdi;
}
setInterval(() => { dinlemeSay(); }, 1000);
setInterval(() => { profil.yaz('istat', durum.istat); if (durum.sekme === 'anasayfa' && !document.hidden) panoIstatistik(); }, 10000);

function seri() {
  let n = 0;
  const d = new Date();
  if (!(durum.istat.gunler[bugunAnahtar(d)] > 30)) d.setDate(d.getDate() - 1);
  while (durum.istat.gunler[bugunAnahtar(d)] > 30) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function bitenEkle(id) {
  if (!durum.istat.biten.includes(id)) { durum.istat.biten.push(id); profil.yaz('istat', durum.istat); rozetKontrol(); }
}
const ROZETLER = [
  ['ilk', '🌱', 'İlk Hikâye', 'Bir hikâyeyi bitir', (i) => i.biten.length >= 1],
  ['bes', '📚', 'Kitap Kurdu', '5 hikâye bitir', (i) => i.biten.length >= 5],
  ['on', '🏆', 'Hikâye Ustası', '10 hikâye bitir', (i) => i.biten.length >= 10],
  ['otuz', '⏱️', 'Sıkı Dinleyici', 'Toplam 30 dakika dinle', (i) => i.toplam >= 1800],
  ['seri3', '🔥', 'Üç Gün Üst Üste', '3 gün art arda dinle', () => seri() >= 3],
  ['sureli', '⏳', 'Süre Bekçisi', 'Bir süreli okumayı tamamla', (i) => i.sureli >= 1],
  ['hedef', '🎯', 'Hedef Avcısı', 'Günlük hedefi tamamla', (i) => Object.values(i.gunler).some((s) => s >= durum.ayar.hedef * 60)],
  ['gece', '🌙', 'Gece Kuşu', 'Akşam 8’den sonra dinle', (i) => i.gece],
  ['okudum', '🎤', 'Sesli Okur', 'Bir hikâyeyi kendi sesinle oku', (i) => i.kayit >= 1],
  ['soru', '🧠', 'Soru Ustası', 'Bir hikâyenin bütün sorularını bil', (i) => i.tamSoru >= 1],
];
let bilinenRozet = new Set(profil.oku('rozet', []));
function rozetKontrol() {
  for (const [id, simge, ad, , kosul] of ROZETLER) {
    if (!bilinenRozet.has(id) && kosul(durum.istat)) {
      bilinenRozet.add(id);
      profil.yaz('rozet', [...bilinenRozet]);
      const aks = AKSESUARLAR.find((a) => a[2] === id);
      bildirim(`${simge} Yeni rozet: ${ad}!${aks ? ` Pıtır'a ${aks[1].toLocaleLowerCase('tr')} açıldı!` : ''}`, 5000);
      if (aks) { const g = profil.oku('giysi', []); if (!g.includes(aks[0])) { g.push(aks[0]); profil.yaz('giysi', g); } }
    }
  }
  rozetleriCiz();
  maskotCiz();
}
function rozetleriCiz() {
  $('rozetler').replaceChildren(...ROZETLER.map(([id, simge, ad, aciklama]) => el('li', { class: `rozet-k${bilinenRozet.has(id) ? '' : ' kilitli'}` },
    el('div', { class: 'rozet-ikon', text: simge }), ad, el('small', { text: aciklama }))));
  $('rozetSayi').textContent = `${bilinenRozet.size}/${ROZETLER.length}`;
}

// ---------------------------------------------------------------- pano (ana sayfa)
function panoIstatistik() {
  const bugun = durum.istat.gunler[bugunAnahtar()] || 0;
  const dk = Math.floor(bugun / 60);
  $('istBugun').textContent = `${dk} dk`;
  $('istSeri').textContent = `${seri()} gün`;
  $('istBiten').textContent = String(durum.istat.biten.length);
  $('istToplam').textContent = `${Math.floor(durum.istat.toplam / 60)} dk`;
  const hedef = durum.ayar.hedef;
  $('hedefDk').textContent = String(dk);
  $('hedefAlt').textContent = `/ ${hedef} dk`;
  const oran = Math.min(1, bugun / (hedef * 60));
  $('hedefYay').style.strokeDashoffset = String(314.16 * (1 - oran));
  $('hedefYay').style.opacity = oran > 0.005 ? '1' : '0';
  $('hedefHalka').classList.toggle('tamam', oran >= 1);
  $('hedefHalka').title = oran >= 1 ? 'Bugünkü hedef tamam, çiçeğin açtı!' : 'Günlük dinleme hedefi';
  if (oran >= 1) { rozetKontrol(); cicekKutla(); }
}
function panoCiz() {
  const saat = new Date().getHours();
  const ad = durum.ayar.ad ? `, ${durum.ayar.ad}` : '';
  $('yildizSayi').textContent = String(durum.istat.yildiz || 0);
  vakitCiz(saat, ad);
  const son = profil.oku('son', null);
  const sonOge = son && ogeBul(son.id);
  $('devamBtn').querySelector('span').textContent = sonOge ? 'Kaldığın yerden devam et' : 'Dinlemeye başla';
  $('devamAlt').textContent = sonOge ? `Son dinlediğin: ${sonOge.baslik}` : '';
  // yarım kalanlar
  const yarim = tumHikayeler().filter((h) => { const o = ilerlemeOrani(h); return o > 0 && o < 1; })
    .sort((a, b) => (durum.ilerleme[b.id]?.zaman || 0) - (durum.ilerleme[a.id]?.zaman || 0)).slice(0, 4);
  $('devamListe').replaceChildren(...yarim.map((h) => el('li', { class: `devam${caliyorMu(h) ? ' caliyor' : ''}`, 'data-id': h.id },
    miniKapak(h),
    el('div', {}, el('strong', { text: h.baslik }), el('small', { text: `%${Math.round(ilerlemeOrani(h) * 100)} dinlendi` }),
      el('div', { class: 'cubuk-ince' }, el('i', { style: `width:${Math.round(ilerlemeOrani(h) * 100)}%` }))),
    el('button', { class: 'mini-oynat', type: 'button', 'aria-label': `${h.baslik} devam et`, onclick: () => ogeOynatDurdur(h, [h], 0) }, oynatIkon()))));
  $('devamBos').hidden = yarim.length > 0;
  gunKartiCiz();
  panoIstatistik();
  sureliCiz();
  rozetleriCiz();
  maskotCiz();
}

$('devamBtn').addEventListener('click', () => {
  const son = profil.oku('son', null);
  const oge = son && ogeBul(son.id);
  if (oge) baslat([oge], 0, { parca: son.pi, ofset: son.t || 0 });
  else { const h = tumHikayeler()[0]; if (h) baslat([h], 0); }
});
$('rastgeleBtn').addEventListener('click', () => {
  const liste = tumHikayeler();
  const yeni = liste.filter((h) => ilerlemeOrani(h) < 1);
  const havuz = yeni.length ? yeni : liste;
  const h = havuz[Math.floor(Math.random() * havuz.length)];
  if (h) { bildirim(`Sürpriz: ${h.baslik}`); baslat([h], 0, { devam: false }); }
});

// ---------------------------------------------------------------- süreli okuma
const SURELER = [5, 10, 15, 20, 30];
const sureli = { bitis: 0, toplam: 0, zaman: 0 };
function sureliCiz() {
  $('sureCipleri').replaceChildren(...SURELER.map((d) => el('button', { class: 'sure-cip', type: 'button', onclick: () => sureliBaslat(d) }, el('b', { text: String(d) }), el('small', { text: 'dakika' }))));
  const aktif = sureli.bitis > Date.now();
  $('sureCipleri').hidden = aktif;
  $('sureliAktif').hidden = !aktif;
  $('sureliEtiket').textContent = aktif ? 'Okunuyor' : '';
  if (aktif) {
    const kalan = (sureli.bitis - Date.now()) / 1000;
    $('sureliKalan').textContent = sureYaz(kalan);
    $('sureliYay').style.strokeDashoffset = String(314.16 * (1 - kalan / sureli.toplam));
  }
}
function sureliBaslat(dk) {
  kilidiAc();
  sureli.toplam = dk * 60;
  sureli.bitis = Date.now() + dk * 60000;
  clearTimeout(sureli.zaman);
  sureli.zaman = setTimeout(sureliBitti, dk * 60000);
  bildirim(`${dk} dakikalık okuma başladı`);
  if (!calma.oynuyor) {
    // kaldığı yerden; yoksa bütün hikâyeler arka arkaya
    const son = profil.oku('son', null);
    const oge = son && ogeBul(son.id);
    const akis = tumHikayeler();
    if (oge && oge.tur === 'hikaye' && ilerlemeOrani(oge) < 1) {
      const i = akis.findIndex((h) => h.id === oge.id);
      baslat(akis, Math.max(0, i), { otoSonraki: true, parca: son.pi, ofset: son.t || 0 });
    } else {
      const i = akis.findIndex((h) => ilerlemeOrani(h) < 1);
      baslat(akis, Math.max(0, i), { otoSonraki: true });
    }
  } else calma.otoSonraki = true;
  sureliCiz();
}
async function sureliBitti() {
  sureli.bitis = 0;
  clearTimeout(sureli.zaman);
  durum.istat.sureli = (durum.istat.sureli || 0) + 1;
  profil.yaz('istat', durum.istat);
  if (calma.oynuyor) oynatDurdur();
  sureliCiz();
  rozetKontrol();
  bildirim('⏳ Süre doldu! Harika dinledin.', 5000);
  try {
    const k = await seslendir('Süre doldu! Bugün harika dinledin. Yarın yeni hikâyelerde görüşmek üzere.', 90);
    const a = new Audio(k.url);
    a.play().catch(() => {});
  } catch { /* motor yoksa sessiz */ }
}
$('sureliDurdur').addEventListener('click', () => { clearTimeout(sureli.zaman); sureli.bitis = 0; sureliCiz(); bildirim('Süreli okuma kapatıldı'); });
setInterval(() => { if (sureli.bitis && durum.sekme === 'anasayfa' && !document.hidden) sureliCiz(); }, 1000);

// ---------------------------------------------------------------- çizim: kitaplık
function kategorileriCiz() {
  const kat = ['Tümü', ...new Set(tumHikayeler().map((h) => h.kategori || 'Diğer'))];
  if (!kat.includes(durum.kategori)) durum.kategori = 'Tümü';
  $('kategoriler').replaceChildren(...kat.map((k) => el('button', {
    class: `cip${KATEGORI_RENK[k] ? ' renkli' : ''}`, type: 'button', 'aria-pressed': String(k === durum.kategori), style: KATEGORI_RENK[k] ? `--kr:${KATEGORI_RENK[k]}` : null,
    onclick: () => { durum.kategori = k; kitaplikCiz(); },
  }, KATEGORI_RENK[k] ? el('i', { class: 'kat-nokta', 'aria-hidden': 'true' }) : null, k)));
  $('kategoriOneri').replaceChildren(...kat.slice(1).map((k) => el('option', { value: k })));
}
function ilerlemeOrani(oge) {
  const p = durum.ilerleme[oge.id];
  if (!p) return 0;
  if (p.bitti) return 1;
  return p.toplam ? p.cumle / p.toplam : 0;
}
function kitaplikCiz() {
  kategorileriCiz();
  yoreCiz();
  const ara = durum.arama.toLocaleLowerCase('tr');
  const YASLAR = [['hepsi', 'Bütün yaşlar'], ['5-7', '5–7 yaş'], ['8-10', '8–10 yaş'], ['11-13', '11–13 yaş']];
  $('yaslar').replaceChildren(...YASLAR.map(([k, ad]) => el('button', { class: 'cip', type: 'button', 'aria-pressed': String(k === durum.yas), text: ad, onclick: () => { durum.yas = k; kitaplikCiz(); } })));
  const liste = tumHikayeler().filter((h) => (durum.yas === 'hepsi' || !h.yas || h.yas === durum.yas) && (durum.kategori === 'Tümü' || (h.kategori || 'Diğer') === durum.kategori) && (!durum.yore || durum.kategori !== 'Yöresel Masal' || h.yore === durum.yore)
    && (!ara || `${h.baslik} ${h.kategori} ${h.metin || ''}`.toLocaleLowerCase('tr').includes(ara)));
  if (durum.siralaBegeni) {
    const sira = new Map(liste.map((h, i) => [h.id, i]));
    liste.sort((a, b) => net(b.id) - net(a.id) || sayilar(b.id).b - sayilar(a.id).b || sira.get(a.id) - sira.get(b.id));
  }
  $('siralaBegeni').hidden = false;
  $('siralaBegeni').setAttribute('aria-pressed', String(!!durum.siralaBegeni));
  const kartlar = liste.map((h) => {
    const oran = ilerlemeOrani(h);
    const sure = ogeSure(h);
    const kapak = el('div', { class: 'kapak', style: `--kc:${kapakRengi(h)}`, html: cizim(cizimAdi(h)) });
    if (oran >= 1) kapak.append(el('span', { class: 'rozet-bitti' }, ikon('check'), 'Dinlendi'));
    return el('article', { class: `kitap${caliyorMu(h) ? ' caliyor' : ''}`, 'data-id': h.id, style: `--kc:${kapakRengi(h)}` },
      el('button', { class: 'kitap-ac', type: 'button', 'aria-label': `${h.baslik} metnini aç`, onclick: () => okuyucuAc(h, kapak) }, kapak),
      el('div', { class: 'kitap-govde' },
        el('div', {}, el('span', { class: 'etiket', text: h.kategori || 'Hikâye' }), h.yas ? el('span', { class: 'yas', text: `${h.yas.replace('-', '–')} yaş` }) : null, sesVarMi(h) ? el('span', { class: 'kendi-ses', text: '🎙️ Kendi sesi' }) : null),
        el('h3', { text: h.baslik }),
        oran > 0 && oran < 1 ? el('div', { class: 'cubuk-ince' }, el('i', { style: `width:${Math.round(oran * 100)}%` })) : null,
        begeniOylanabilir(h) ? begeniDugmeleri(h, true) : null,
        el('div', { class: 'kitap-alt' },
          el('small', { text: oran > 0 && oran < 1 ? `%${Math.round(oran * 100)} dinlendi` : sure ? `≈ ${dkYaz(sure)}` : 'Hikâye' }),
          el('button', { class: 'mini-oynat', type: 'button', 'aria-label': `${h.baslik} dinle`, onclick: () => ogeOynatDurdur(h, [h], 0) }, oynatIkon()))));
  });
  $('kitapIzgara').replaceChildren(...kartlar);
  $('kitapBos').hidden = liste.length > 0;
}

// ---------------------------------------------------------------- çizim: podcast
function podcastAkisi() { return [...tumHikayeler(), ...($('sesDahil').checked ? tumSesler() : [])]; }
function bolumleriCiz() {
  const akis = podcastAkisi();
  const toplam = akis.reduce((n, o) => n + ogeSure(o), 0);
  $('podOzet').textContent = `${akis.length} bölüm${toplam ? ` · yaklaşık ${dkYaz(toplam)}` : ''}. Bölümler kesintisiz, arka arkaya çalar.`;
  $('bolumListe').replaceChildren(...akis.map((o, i) => {
    const sure = ogeSure(o);
    const kapak = miniKapak(o);
    kapak.append(el('span', { class: 'no', text: String(i + 1) }));
    return el('li', { class: `bolum${caliyorMu(o) ? ' caliyor' : ''}`, 'data-id': o.id }, kapak,
      el('div', { class: 'bb' }, el('strong', { text: o.baslik }),
        el('small', { text: [o.tur === 'ses' ? 'Ses kaydı' : o.kategori, sure ? dkYaz(sure) : '', ilerlemeOrani(o) >= 1 ? '✓ dinlendi' : ''].filter(Boolean).join(' · ') })),
      el('button', { class: 'mini-oynat', type: 'button', 'aria-label': `Bölüm ${i + 1}: ${o.baslik}`, onclick: () => ogeOynatDurdur(o, akis, i, { podcast: true }) }, oynatIkon()));
  }));
}

// ---------------------------------------------------------------- çizim: ses dosyaları
function sesSatiri(o, liste, i, silinebilir) {
  return el('li', { class: `dosya${caliyorMu(o) ? ' caliyor' : ''}`, 'data-id': o.id }, miniKapak(o),
    el('div', {}, el('strong', { text: o.baslik }),
      el('small', { text: [o.sure ? sureYaz(o.sure) : '', o.boyut ? boyutYaz(o.boyut) : ''].filter(Boolean).join(' · ') || 'Ses dosyası' })),
    silinebilir ? el('button', { class: 'ikon-btn ogr-only', type: 'button', 'aria-label': `${o.baslik} sil`, onclick: () => cihazSesSil(o) }, ikon('trash')) : el('span'),
    el('button', { class: 'mini-oynat', type: 'button', 'aria-label': `${o.baslik} çal`, onclick: () => ogeOynatDurdur(o, liste, i, { otoSonraki: true }) }, oynatIkon()));
}
function sesleriCiz() {
  const k = durum.klasorSes, c = durum.cihazSes;
  $('klasorListe').replaceChildren(...k.map((o, i) => sesSatiri(o, k, i, false)));
  $('klasorBos').hidden = k.length > 0;
  $('cihazListe').replaceChildren(...c.map((o, i) => sesSatiri(o, c, i, true)));
}
function hepsiniCiz() { panoCiz(); kitaplikCiz(); bolumleriCiz(); sesleriCiz(); }

// ---------------------------------------------------------------- sekmeler
function sekmeAc(ad) {
  if (ad === 'ogretmen' && !document.body.classList.contains('ogretmen-acik')) ad = 'anasayfa';
  if (ad !== 'ogretmen') document.body.classList.remove('ogretmen-acik');
  durum.sekme = ad;
  for (const b of document.querySelectorAll('.menu-ogesi')) { if (b.dataset.sekme === ad) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  for (const p of document.querySelectorAll('.panel')) p.hidden = p.id !== ad;
  try { history.replaceState(null, '', `#${ad}`); } catch { /* */ }
  if (ad === 'anasayfa') panoCiz();
  if (ad === 'ogretmen') ogretmenCiz();
  window.scrollTo({ top: 0 });
}
for (const b of document.querySelectorAll('.menu-ogesi')) b.addEventListener('click', () => sekmeAc(b.dataset.sekme));
for (const a of document.querySelectorAll('.marka')) a.addEventListener('click', (e) => { e.preventDefault(); sekmeAc('anasayfa'); });

// ---------------------------------------------------------------- oynatıcı
const ses = new Audio();
ses.preload = 'auto';
ses.preservesPitch = true;
const SESSIZ = URL.createObjectURL(encodeWav(new Float32Array(2400), 24000));
let kilitAcik = false;
function kilidiAc() {
  fon.kilidiAc();
  if (kilitAcik) return;
  kilitAcik = true;
  if (!ses.src) { ses.src = SESSIZ; ses.play().catch(() => {}); }
}

const calma = {
  liste: [], sira: 0, iz: null, pi: 0, oynuyor: false, bekliyor: false, token: 0, birlesik: false,
  podcast: false, otoSonraki: false, hiz: Number(depoOku('sk-hiz', 1)) || 1,
};
function oynayanMi(o) { return !!calma.iz && calma.iz.oge.id === o.id; }
function caliyorMu(o) { return oynayanMi(o) && calma.oynuyor; }

// ---------------------------------------------------------------- karakter sesleri
// Tırnak içindeki konuşmalar Ahenk'in duygu tonlarıyla, anlatıcı kısmı normal tonda okunur.
const karakterAcik = () => Number(depoOku('sk-karakter', 1)) === 1;
function tonBul(konusma, cevre) {
  const k = konusma.toLocaleLowerCase('tr'), c = cevre.toLocaleLowerCase('tr');
  if (/kükre|öfke|kız(dı|gın|arak)|sinirlen|bağırarak kız/.test(c) || /hiç .* mi\?!/.test(k)) return 'angry';
  if (/üzgün|üzül|ağla|titre|yalvar|başın sağ|eyvah|yazık/.test(c + k)) return 'sad';
  if (/şaşır|şaşkın|hayret|vay|aaa|inanamı/.test(c + k) || (/\?/.test(k) && /!/.test(k))) return 'surprised';
  if (/fısılda|sakin|yavaşça|tatlı bir ses/.test(c)) return 'calm';
  if (/!/.test(k) || /gül(dü|erek|ümse)|sevin|neşe|heyecan|bağırdı/.test(c)) return 'cheerful';
  return null;
}
function segmentle(cumle, devamStil = null) {
  if (!karakterAcik() || !/["“”«»]/.test(cumle)) return null;
  const parcalar = [];
  const re = /["“«]([^"”»]+)["”»]/g;
  let son = 0, m, var_ = false;
  while ((m = re.exec(cumle))) {
    if (m.index > son) parcalar.push({ metin: cumle.slice(son, m.index), konusma: false });
    parcalar.push({ metin: m[1], konusma: true });
    son = m.index + m[0].length;
    var_ = true;
  }
  if (!var_) return null;
  if (son < cumle.length) parcalar.push({ metin: cumle.slice(son), konusma: false });
  const cevre = parcalar.filter((x) => !x.konusma).map((x) => x.metin).join(' ');
  const sonuc = [];
  for (const x of parcalar) {
    const t = x.metin.replace(/^[\s,;:—-]+|[\s—-]+$/g, '').trim();
    if (!/[\p{L}\p{N}]/u.test(t)) continue;
    const stil = x.konusma ? tonBul(t, cevre) || (sonuc.length === 0 && devamStil) || 'neutral' : 'neutral';
    const onceki = sonuc[sonuc.length - 1];
    if (onceki && onceki.stil === stil) onceki.metin += ` ${t}`; else sonuc.push({ metin: t, stil });
  }
  if (sonuc.length < 2 && (sonuc[0]?.stil || 'neutral') === 'neutral') return null;
  return sonuc;
}
const parcaHazirMi = (p) => (p.segmentler ? cokluHazirMi(p.segmentler) : hazirMi(p.metin));
const parcaSeslendir = (p, onc) => (p.segmentler ? seslendirCoklu(p.segmentler, onc) : seslendir(p.metin, onc));

async function izKur(oge, { bolumNo = 0, karsilama = false } = {}) {
  const parcalar = [];
  const anons = calma.podcast && $('anonsAc').checked;
  if (karsilama) parcalar.push({ tur: 'tts', metin: 'Hikâye saatine hoş geldin! Keyifli dinlemeler.', anons: true });
  if (anons && bolumNo) parcalar.push({ tur: 'tts', metin: `Bölüm ${bolumNo}. ${oge.baslik}.`, anons: true });
  if (oge.tur === 'hikaye' && okuyan(oge) === 'kendi') {
    const { cumleler } = await bolumleriAl(oge);
    try {
      const src = await sesUrlAl(oge);
      // cümlelerin kayıttaki yaklaşık başlangıç oranları (harf sayısına göre)
      const uz = cumleler.map((c) => c.length + 8);
      const top = uz.reduce((a, b) => a + b, 0) || 1;
      let birikim = 0;
      const oranlar = uz.map((u) => { const o = birikim / top; birikim += u; return o; });
      parcalar.push({ tur: 'dosya', src, kendiSes: true, oranlar, n: cumleler.length });
      return { oge, parcalar, bolumNo };
    } catch (e) { bildirim(`Kendi ses kaydı açılamadı, Ahenk okuyacak. (${e.message})`, 4500); }
  }
  if (oge.dil === 'en') {
    const { cumleler, ingilizce } = await bolumleriAl(oge);
    const trDe = Number(depoOku('sk-ingtr', 1)) === 1;
    parcalar.push({ tur: 'en', metin: oge.baslik, anons: true, baslik: true });
    if (trDe) parcalar.push({ tur: 'tts', metin: `${oge.baslikTr}.`, anons: true, baslik: true });
    ingilizce.forEach((en, i) => {
      parcalar.push({ tur: 'en', metin: en, cumle: i });
      if (trDe) parcalar.push({ tur: 'tts', metin: cumleler[i], cumle: i, tr: true });
    });
    return { oge, parcalar, bolumNo };
  }
  if (oge.tur === 'hikaye') {
    const { cumleler } = await bolumleriAl(oge);
    if (!anons) parcalar.push({ tur: 'tts', metin: /[.!?…]$/.test(oge.baslik) ? oge.baslik : `${oge.baslik}.`, anons: true, baslik: true });
    // Birden çok cümleye yayılan konuşmalar için tırnak durumunu cümleler arasında taşı.
    let acik = false, sonStil = null;
    cumleler.forEach((m, i) => {
      const n = (m.match(/["“”«»]/g) || []).length;
      const sonAcik = n % 2 === 1 ? !acik : acik;
      const x = `${acik ? '"' : ''}${m}${sonAcik ? '"' : ''}`;
      const seg = segmentle(x, acik ? sonStil : null);
      if (seg) { const k = seg.filter((g) => g.stil !== 'neutral'); sonStil = k.length ? k[k.length - 1].stil : sonStil; } else if (!acik) sonStil = null;
      acik = sonAcik;
      parcalar.push(seg ? { tur: 'tts', metin: m, cumle: i, segmentler: seg } : { tur: 'tts', metin: m, cumle: i });
    });
  } else parcalar.push({ tur: 'dosya', src: oge.src });
  return { oge, parcalar, bolumNo };
}

function izBirak(iz) {
  if (iz?.birlesikUrl) { URL.revokeObjectURL(iz.birlesikUrl); iz.birlesikUrl = null; }
}

async function baslat(liste, sira, { cumle = null, parca = null, ofset = 0, podcast = false, otoSonraki = false, karsilama = false, devam = true } = {}) {
  kilidiAc();
  Object.assign(calma, { liste, sira, podcast, otoSonraki: podcast || otoSonraki || calma.otoSonraki && sureli.bitis > Date.now(), oynuyor: true });
  const oge = liste[sira];
  let iz;
  try { iz = await izKur(oge, { bolumNo: podcast ? sira + 1 : 0, karsilama }); } catch (e) { bildirim(e.message); return; }
  izBirak(calma.iz);
  calma.iz = iz;
  calma.birlesik = false;
  calma.pi = 0;
  let bas = 0;
  if (cumle !== null) calma.pi = iz.parcalar.findIndex((p) => p.cumle === cumle);
  else if (parca !== null && parca < iz.parcalar.length) { calma.pi = parca; bas = ofset; }
  else if (devam && oge.tur === 'hikaye') {
    const kayit = durum.ilerleme[oge.id];
    if (kayit && !kayit.bitti && kayit.cumle > 0) {
      calma.pi = iz.parcalar.findIndex((p) => p.cumle === kayit.cumle);
      bildirim('Kaldığın yerden devam ediliyor');
    }
  }
  const kendiI = iz.parcalar.findIndex((p) => p.kendiSes);
  calma.hedefOran = null;
  calma.anlikCumle = 0;
  if (kendiI >= 0) {
    const k = iz.parcalar[kendiI];
    calma.pi = kendiI;
    if (cumle !== null) calma.hedefOran = k.oranlar[cumle] || 0;
    else if (parca === null && devam) { const kayit = durum.ilerleme[oge.id]; if (kayit && !kayit.bitti && kayit.t > 2) { bas = kayit.t; bildirim('Kaldığın yerden devam ediliyor'); } }
  }
  if (calma.pi < 0) calma.pi = 0;
  $('oynatici').hidden = false;
  medyaBilgisi();
  isaretleriGuncelle();
  oynatParca(bas);
}

function ogeOynatDurdur(oge, liste, sira, secenek = {}) {
  if (oynayanMi(oge)) return oynatDurdur();
  baslat(liste, sira, secenek);
}

function parcaSure(p) {
  if (p.sure) return p.sure;
  if (p.tur === 'dosya') return calma.iz?.oge.sure || (isFinite(ses.duration) ? ses.duration : 0);
  return tahminiSure(p.metin);
}

async function oynatParca(baslangic = 0) {
  const t = ++calma.token;
  const iz = calma.iz;
  const p = iz.parcalar[calma.pi];
  if (!p) return izBitti();
  ilerlemeKaydet();
  okuyucuVurgula();
  if (calma.birlesik) {
    beklemeyeAl(false);
    const hedef = iz.baslar[calma.pi] + baslangic;
    if (ses.currentSrc !== iz.birlesikUrl) sesKaynak(iz.birlesikUrl, hedef);
    else { ses.currentTime = hedef; if (calma.oynuyor) ses.play().catch(() => {}); arayuzGuncelle(); }
    return;
  }
  if (p.tur === 'en') {
    beklemeyeAl(false);
    ses.pause();
    ingilizceOku(p, t);
    onHazirla();
    return;
  }
  if (p.tur === 'dosya') {
    beklemeyeAl(false);
    sesKaynak(p.src, baslangic);
  } else {
    if (motor.durum === 'hata' || motor.durum === 'eksik') {
      if (p.anons) { calma.pi++; return oynatParca(); }
      beklemeyeAl(false);
      calma.oynuyor = false;
      arayuzGuncelle();
      bildirim(motor.durum === 'eksik' ? 'Ahenk model dosyası eksik. Kırmızı “Model dosyası eksik” düğmesine dokunup dosyayı seç.' : 'Ses motoru çalışmıyor. Model düğmesine dokunup tekrar dene.', 5000);
      return;
    }
    beklemeyeAl(!parcaHazirMi(p));
    kuyruguTemizle((m) => gelecekMetinler(1000).includes(m));
    let kayit;
    try {
      kayit = await parcaSeslendir(p, 100);
    } catch (e) {
      if (t !== calma.token) return;
      if (e.iptal) return oynatParca(baslangic);
      beklemeyeAl(false);
      if (p.anons) { calma.pi++; return oynatParca(); }
      calma.oynuyor = false;
      arayuzGuncelle();
      bildirim(`Seslendirilemedi: ${e.message}`);
      return;
    }
    if (t !== calma.token) return;
    p.sure = kayit.sure;
    beklemeyeAl(false);
    sesKaynak(kayit.url, baslangic);
  }
  onHazirla();
}

// ---------------------------------------------------------------- İngilizce cümleler (cihazın İngilizce sesi)
let ingSesUyarisi = false;
function ingilizceSes() {
  const sesler = window.speechSynthesis?.getVoices() || [];
  return sesler.find((v) => /^en-(US|GB)/i.test(v.lang) && /google|natural|online/i.test(v.name)) || sesler.find((v) => /^en/i.test(v.lang)) || null;
}
function ingilizceOku(p, t) {
  const sy = window.speechSynthesis;
  const sonraki = () => { if (t !== calma.token) return; calma.pi++; if (calma.pi >= calma.iz.parcalar.length) izBitti(); else oynatParca(); };
  if (!sy) { if (!ingSesUyarisi) { ingSesUyarisi = true; bildirim('Bu cihazda İngilizce ses yok; yalnızca Türkçesi okunacak.', 5000); } return setTimeout(sonraki, 50); }
  sy.cancel();
  if (!calma.oynuyor) return arayuzGuncelle();
  const u = new SpeechSynthesisUtterance(p.metin);
  const v = ingilizceSes();
  if (v) u.voice = v; else if (!ingSesUyarisi) { ingSesUyarisi = true; bildirim('Cihazda İngilizce ses bulunamadı; varsayılan ses kullanılıyor.', 5000); }
  u.lang = v?.lang || 'en-US';
  u.rate = Math.max(0.6, Math.min(1.6, calma.hiz * 0.92));
  u.onend = sonraki;
  u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') sonraki(); };
  p.sure = p.sure || p.metin.length / 13;
  sy.speak(u);
  arayuzGuncelle();
}
window.speechSynthesis?.getVoices();

// Tarayıcıda canlı kaydedilen (webm) seslerde süre bilgisi yoktur (Infinity). Süreyi öğrenmek için sona atlayıp geri dönülür.
function sureyleGit(hedef) {
  if (isFinite(ses.duration) && ses.duration > 0) { ses.currentTime = Math.max(0, hedef(ses.duration)); return; }
  const tamam = () => {
    if (!isFinite(ses.duration)) return;
    ses.removeEventListener('durationchange', tamam);
    ses.currentTime = Math.max(0, hedef(ses.duration));
    setTimeout(() => { calma.sureOgreniliyor = false; if (calma.oynuyor && ses.paused) ses.play().catch(() => {}); }, 50);
  };
  calma.sureOgreniliyor = true;
  ses.addEventListener('durationchange', tamam);
  try { ses.currentTime = 1e7; } catch { calma.sureOgreniliyor = false; }
}
ses.addEventListener('loadedmetadata', () => {
  // süresiz kayıtlarda cümle izleme için süreyi baştan öğren
  if (!isFinite(ses.duration) && calma.iz?.parcalar[calma.pi]?.kendiSes && !calma.sureOgreniliyor) { const once = ses.currentTime; sureyleGit(() => once); }
});
function sesKaynak(src, baslangic) {
  ses.src = src;
  ses.defaultPlaybackRate = calma.hiz;
  ses.playbackRate = calma.hiz;
  const oran = calma.hedefOran;
  calma.hedefOran = null;
  if (baslangic > 0.3 || oran) {
    ses.addEventListener('loadedmetadata', () => sureyleGit((d) => (oran ? oran * d : Math.min(baslangic, d - 0.2))), { once: true });
  }
  if (calma.oynuyor) ses.play().catch((e) => { if (e.name === 'NotAllowedError') { calma.oynuyor = false; arayuzGuncelle(); bildirim('Başlatmak için oynat düğmesine dokun'); } });
  arayuzGuncelle();
}

// Çalınandan itibaren bütün bölüm (ve sıradakinin başı) sırayla önceden hazırlanır; ekran kapalıyken de kesintisiz sürsün.
function gelecekMetinler(n = 1000) {
  const out = [];
  const iz = calma.iz;
  if (!iz) return out;
  const ekle = (p) => { if (p.tur !== 'tts') return; if (p.segmentler) out.push(...p.segmentler.map((g) => g.metin)); else out.push(p.metin); };
  for (let i = calma.pi; i < iz.parcalar.length && out.length < n; i++) ekle(iz.parcalar[i]);
  if (calma.sonrakiIz) for (const p of calma.sonrakiIz.parcalar.slice(0, 3)) ekle(p);
  return out;
}
async function onHazirla() {
  const iz = calma.iz;
  const kalan = iz.parcalar.length - calma.pi;
  if (kalan <= 4 && calma.otoSonraki && calma.sira + 1 < calma.liste.length && (!calma.sonrakiIz || calma.sonrakiIz.oge.id !== calma.liste[calma.sira + 1].id)) {
    try { calma.sonrakiIz = await izKur(calma.liste[calma.sira + 1], { bolumNo: calma.podcast ? calma.sira + 2 : 0 }); } catch { /* */ }
  }
  if (motor.durum === 'hata' || motor.durum === 'eksik') return;
  iz.parcalar.slice(calma.pi + 1).filter((p) => p.tur === 'tts').forEach((p, i) => parcaSeslendir(p, Math.max(2, 60 - i)).catch(() => {}));
  if (calma.sonrakiIz) calma.sonrakiIz.parcalar.slice(0, 3).filter((p) => p.tur === 'tts').forEach((p) => parcaSeslendir(p, 3).catch(() => {}));
  birlestirmeyiDene(iz);
}

// Bölümün tüm cümleleri hazır olunca tek bir ses dosyasında birleştir: cümle aralarında boşluk kalmaz,
// ekran kapalıyken tarayıcı bir sonraki cümleye geçmek zorunda kalmaz.
async function birlestirmeyiDene(iz) {
  if (iz.birlestiriliyor || iz.birlesikUrl || !iz.parcalar.length || iz.parcalar.some((p) => p.tur !== 'tts') || iz.parcalar.length > 160) return;
  iz.birlestiriliyor = true;
  try {
    const kayitlar = await Promise.all(iz.parcalar.map((p, i) => parcaSeslendir(p, Math.max(2, 40 - i))));
    if (calma.iz !== iz) return;
    const sr = kayitlar[0].sr;
    const parcalar = [];
    iz.baslar = [];
    let ofs = 0;
    for (let i = 0; i < kayitlar.length; i++) {
      const pcm = new Int16Array((await kayitlar[i].blob.arrayBuffer()).slice(44));
      iz.parcalar[i].sure = pcm.length / sr;
      iz.baslar.push(ofs / sr);
      parcalar.push(pcm);
      ofs += pcm.length;
      const bosluk = Math.round(sr * (iz.parcalar[i].anons ? 0.45 : 0.12));
      parcalar.push(new Int16Array(bosluk));
      ofs += bosluk;
    }
    iz.baslar.push(ofs / sr);
    const f = new Float32Array(ofs);
    let o = 0;
    for (const p of parcalar) { for (let i = 0; i < p.length; i++) f[o + i] = p[i] / 32767; o += p.length; }
    if (calma.iz !== iz) return;
    iz.birlesikUrl = URL.createObjectURL(encodeWav(f, sr));
    iz.birlesikSure = ofs / sr;
  } catch { /* olmadıysa cümle cümle devam */ } finally { iz.birlestiriliyor = false; }
}

function beklemeyeAl(b) { calma.bekliyor = b; arayuzGuncelle(); }

ses.addEventListener('ended', () => {
  if (ses.src === SESSIZ || !calma.iz || calma.sureOgreniliyor) return;
  if (calma.birlesik) return izBitti();
  calma.pi++;
  if (calma.pi >= calma.iz.parcalar.length) return izBitti();
  if (calma.iz.birlesikUrl) { calma.birlesik = true; }
  oynatParca();
});
ses.addEventListener('play', arayuzGuncelle);
ses.addEventListener('pause', arayuzGuncelle);
ses.addEventListener('timeupdate', () => {
  const kp = calma.iz?.parcalar[calma.pi];
  if (kp?.kendiSes && isFinite(ses.duration) && ses.duration > 0) {
    const oran = ses.currentTime / ses.duration;
    let c = 0;
    while (c + 1 < kp.oranlar.length && kp.oranlar[c + 1] <= oran) c++;
    if (c !== calma.anlikCumle) { calma.anlikCumle = c; okuyucuVurgula(); $('oynAlt').textContent = altYazi(); }
    ilerlemeKaydet();
  }
  if (calma.birlesik && calma.iz?.baslar) {
    const t = ses.currentTime;
    const b = calma.iz.baslar;
    let pi = calma.pi;
    while (pi + 1 < b.length - 1 && t >= b[pi + 1]) pi++;
    while (pi > 0 && t < b[pi]) pi--;
    if (pi !== calma.pi) { calma.pi = pi; ilerlemeKaydet(); okuyucuVurgula(); $('oynAlt').textContent = altYazi(); }
  }
  zamanGuncelle();
  sonOturumKaydet();
});
ses.addEventListener('error', () => {
  if (!calma.iz || ses.src === SESSIZ || !ses.src) return;
  const p = calma.iz.parcalar[calma.pi];
  if (p?.tur === 'dosya') { bildirim('Bu ses dosyası çalınamadı (biçim desteklenmiyor olabilir)'); izBitti(); }
});

function izBitti() {
  const oge = calma.iz.oge;
  if (oge.tur === 'hikaye') { durum.ilerleme[oge.id] = { bitti: true, cumle: 0, toplam: 1, zaman: Date.now() }; profil.yaz('ilerleme', durum.ilerleme); }
  bitenEkle(oge.id);
  if (oge.tur === 'hikaye') olayEkle('bitti', oge.id);
  if (uyku.bolumSonu) { uykuAyarla(null); durdur(); if (uykuModu.acik) uykuModuBitir(); return; }
  if (calma.otoSonraki && calma.sira + 1 < calma.liste.length) {
    calma.sira++;
    const hazir = calma.sonrakiIz && calma.sonrakiIz.oge.id === calma.liste[calma.sira].id ? calma.sonrakiIz : null;
    calma.sonrakiIz = null;
    if (hazir) {
      izBirak(calma.iz);
      calma.iz = hazir; calma.pi = 0; calma.birlesik = false;
      medyaBilgisi(); isaretleriGuncelle(); oynatParca();
    } else baslat(calma.liste, calma.sira, { podcast: calma.podcast, otoSonraki: calma.otoSonraki, devam: false });
    return;
  }
  durdur(true);
  hepsiniCiz();
  if (uykuModu.acik) { uykuModuBitir(); return; }
  if (oge.tur === 'hikaye') setTimeout(() => hikayeBittiKutla(oge), 500);
}

function durdur(basaSar = false) {
  calma.oynuyor = false;
  calma.token++;
  window.speechSynthesis?.cancel();
  ses.pause();
  beklemeyeAl(false);
  if (basaSar && calma.iz) { calma.pi = 0; calma.birlesik = false; ses.removeAttribute('src'); ses.load(); }
  arayuzGuncelle();
}

function oynatDurdur() {
  kilidiAc();
  if (!calma.iz) return;
  const enParca = calma.iz.parcalar[calma.pi]?.tur === 'en';
  if (calma.oynuyor) {
    calma.oynuyor = false;
    if (enParca) { calma.token++; window.speechSynthesis?.cancel(); }
    ses.pause();
    sonOturumKaydet(true);
  } else {
    calma.oynuyor = true;
    if (!enParca && ses.src && ses.src !== SESSIZ && !calma.bekliyor && ses.currentSrc) ses.play().catch(() => {});
    else oynatParca();
  }
  arayuzGuncelle();
}

function toplamVeGecen() {
  const iz = calma.iz;
  if (!iz) return [0, 0];
  if (calma.birlesik) return [iz.birlesikSure, Math.min(ses.currentTime || 0, iz.birlesikSure)];
  let toplam = 0, gecen = 0;
  iz.parcalar.forEach((p, i) => { const s = parcaSure(p); toplam += s; if (i < calma.pi) gecen += s; });
  if (!calma.bekliyor) gecen += ses.currentTime || 0;
  return [toplam, Math.min(gecen, toplam)];
}

function konumaGit(oran) {
  const iz = calma.iz;
  if (!iz) return;
  if (calma.birlesik) { ses.currentTime = oran * iz.birlesikSure; return; }
  const [toplam] = toplamVeGecen();
  let hedef = oran * toplam;
  for (let i = 0; i < iz.parcalar.length; i++) {
    const s = parcaSure(iz.parcalar[i]);
    if (hedef <= s || i === iz.parcalar.length - 1) {
      if (i === calma.pi && !calma.bekliyor && ses.currentSrc) ses.currentTime = Math.min(hedef, Math.max(0, (ses.duration || s) - 0.1));
      else { calma.pi = i; oynatParca(hedef); }
      return;
    }
    hedef -= s;
  }
}
function geri15() {
  if (!calma.iz) return;
  if (calma.iz.parcalar[calma.pi]?.tur === 'en' || calma.iz.oge.dil === 'en') { calma.pi = Math.max(0, calma.pi - 2); return oynatParca(); }
  if (calma.birlesik || calma.iz.parcalar[calma.pi]?.tur === 'dosya') { ses.currentTime = Math.max(0, ses.currentTime - 15); return; }
  if (ses.currentTime >= 15 && !calma.bekliyor) { ses.currentTime -= 15; return; }
  let kalan = 15 - (ses.currentTime || 0);
  let i = calma.pi;
  while (i > 0 && kalan > 0) { i--; kalan -= parcaSure(calma.iz.parcalar[i]); }
  calma.pi = i; oynatParca();
}
function ileri15() {
  if (!calma.iz) return;
  if (calma.iz.oge.dil === 'en') { calma.pi += 2; if (calma.pi >= calma.iz.parcalar.length) return izBitti(); return oynatParca(); }
  const d = ses.duration;
  if (isFinite(d) && d - ses.currentTime > 15) { ses.currentTime += 15; return; }
  if (calma.birlesik || calma.iz.parcalar[calma.pi]?.tur === 'dosya') return izBitti();
  let kalan = 15 - ((d || 0) - (ses.currentTime || 0));
  let i = calma.pi + 1;
  while (i < calma.iz.parcalar.length - 1 && kalan > parcaSure(calma.iz.parcalar[i])) { kalan -= parcaSure(calma.iz.parcalar[i]); i++; }
  if (i >= calma.iz.parcalar.length) return izBitti();
  calma.pi = i; oynatParca();
}
function sonrakiOge() {
  if (!calma.iz) return;
  if (calma.sira + 1 < calma.liste.length) baslat(calma.liste, calma.sira + 1, { podcast: calma.podcast, otoSonraki: calma.otoSonraki, devam: false });
  else bildirim('Listenin sonu');
}
function oncekiOge() {
  if (!calma.iz) return;
  const [, gecen] = toplamVeGecen();
  if (gecen > 5 || calma.sira === 0) { calma.pi = 0; oynatParca(); return; }
  baslat(calma.liste, calma.sira - 1, { podcast: calma.podcast, otoSonraki: calma.otoSonraki, devam: false });
}

function ilerlemeKaydet() {
  const iz = calma.iz;
  const p = iz?.parcalar[calma.pi];
  if (iz && p?.kendiSes) {
    if (performance.now() - (ilerlemeKaydet.son || 0) < 3000) return;
    ilerlemeKaydet.son = performance.now();
    durum.ilerleme[iz.oge.id] = { cumle: calma.anlikCumle || 0, toplam: p.n, t: ses.currentTime || 0, bitti: false, zaman: Date.now() };
    profil.yaz('ilerleme', durum.ilerleme);
    return;
  }
  if (!iz || iz.oge.tur !== 'hikaye' || !p || p.cumle === undefined) return;
  const toplam = new Set(iz.parcalar.filter((x) => x.cumle !== undefined).map((x) => x.cumle)).size;
  durum.ilerleme[iz.oge.id] = { cumle: p.cumle, toplam, bitti: false, zaman: Date.now() };
  profil.yaz('ilerleme', durum.ilerleme);
  if (new Date().getHours() >= 20 && !durum.istat.gece) { durum.istat.gece = true; rozetKontrol(); }
}
let sonKayit = 0;
function sonOturumKaydet(hemen = false) {
  if (!calma.iz || (!hemen && performance.now() - sonKayit < 3000)) return;
  sonKayit = performance.now();
  const iz = calma.iz;
  const t = calma.birlesik ? Math.max(0, ses.currentTime - (iz.baslar?.[calma.pi] || 0)) : ses.currentTime || 0;
  profil.yaz('son', { id: iz.oge.id, pi: calma.pi, t: iz.oge.tur === 'ses' ? t : 0 });
}

// ---------------------------------------------------------------- oynatıcı arayüzü
function arayuzGuncelle() {
  fon.esle(calma.oynuyor);
  document.body.classList.toggle('okunuyor', calma.oynuyor && !calma.bekliyor);
  const o = $('oynatici');
  const caliyor = calma.oynuyor;
  o.classList.toggle('oynuyor', caliyor);
  o.classList.toggle('bekliyor', calma.bekliyor && caliyor);
  document.body.classList.toggle('ses-var', caliyor && !ses.paused);
  $('oynatBtn').setAttribute('aria-label', caliyor ? 'Duraklat' : 'Oynat');
  const iz = calma.iz;
  if (iz) {
    $('oynBaslik').textContent = iz.oge.baslik;
    $('oynKapak').replaceWith(Object.assign(miniKapak(iz.oge), { id: 'oynKapak' }));
    $('oynAlt').textContent = altYazi();
    $('sonrakiBtn').disabled = calma.sira + 1 >= calma.liste.length;
  }
  isaretleriGuncelle();
  okDugmeGuncelle();
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = caliyor ? 'playing' : 'paused';
  zamanGuncelle();
}
function altYazi() {
  const iz = calma.iz;
  if (calma.bekliyor && calma.oynuyor) {
    if (motor.durum === 'indiriliyor') return `Ahenk sesi indiriliyor %${Math.round((motor.yuklenen / (motor.toplam || 1)) * 100)}…`;
    if (motor.durum !== 'hazir') return 'Ahenk sesi hazırlanıyor…';
    return 'Seslendiriliyor…';
  }
  const parcalar = [];
  if (calma.podcast) parcalar.push(`Bölüm ${calma.sira + 1}/${calma.liste.length}`);
  else if (calma.liste.length > 1) parcalar.push(`${calma.sira + 1}/${calma.liste.length}`);
  if (iz.parcalar[calma.pi]?.kendiSes) {
    parcalar.push(`🎙️ Kendi sesimiz · Cümle ${(calma.anlikCumle || 0) + 1}/${iz.parcalar[calma.pi].n}`);
  } else if (iz.oge.tur === 'hikaye') {
    const p = iz.parcalar[calma.pi];
    const n = new Set(iz.parcalar.filter((x) => x.cumle !== undefined).map((x) => x.cumle)).size;
    parcalar.push(p?.cumle !== undefined ? `Cümle ${p.cumle + 1}/${n}` : iz.oge.kategori || 'Hikâye');
  } else parcalar.push(iz.parcalar[calma.pi]?.tur === 'tts' ? 'Anons' : 'Ses kaydı');
  if (sureli.bitis > Date.now()) parcalar.push(`⏳ ${sureYaz((sureli.bitis - Date.now()) / 1000)}`);
  return parcalar.join(' · ');
}
let sonMedyaKonum = 0;
function zamanGuncelle() {
  if (!calma.iz) return;
  const [toplam, gecen] = toplamVeGecen();
  const oran = toplam ? gecen / toplam : 0;
  $('ilerlemeDolu').style.width = `${(oran * 100).toFixed(2)}%`;
  $('ilerleme').setAttribute('aria-valuenow', String(Math.round(oran * 100)));
  $('oynSure').textContent = `${sureYaz(gecen)} / ${sureYaz(toplam)}`;
  const iz = calma.iz;
  let hazir = 0;
  if (iz.birlesikUrl) hazir = toplam;
  else for (const p of iz.parcalar) { if (p.tur === 'dosya' || p.tur === 'en' || parcaHazirMi(p)) hazir += parcaSure(p); else break; }
  $('ilerlemeHazir').style.width = `${toplam ? Math.min(100, (hazir / toplam) * 100) : 0}%`;
  if (sureli.bitis && performance.now() - sonMedyaKonum > 900) $('oynAlt').textContent = altYazi();
  if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && performance.now() - sonMedyaKonum > 1000) {
    sonMedyaKonum = performance.now();
    try { navigator.mediaSession.setPositionState({ duration: Math.max(toplam, 0.1), position: Math.min(gecen, toplam), playbackRate: calma.hiz }); } catch { /* */ }
  }
}
function isaretleriGuncelle() {
  const id = calma.iz?.oge.id;
  for (const e of document.querySelectorAll('[data-id]')) e.classList.toggle('caliyor', calma.oynuyor && e.dataset.id === id);
}

(() => {
  const bar = $('ilerleme');
  let surukle = false;
  const oran = (e) => { const r = bar.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
  bar.addEventListener('pointerdown', (e) => { surukle = true; bar.setPointerCapture(e.pointerId); $('ilerlemeDolu').style.width = `${oran(e) * 100}%`; });
  bar.addEventListener('pointermove', (e) => { if (surukle) $('ilerlemeDolu').style.width = `${oran(e) * 100}%`; });
  bar.addEventListener('pointerup', (e) => { if (!surukle) return; surukle = false; konumaGit(oran(e)); });
  bar.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { geri15(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { ileri15(); e.preventDefault(); }
  });
})();
$('oynatBtn').addEventListener('click', oynatDurdur);
$('geriBtn').addEventListener('click', geri15);
$('ileriBtn').addEventListener('click', ileri15);
$('sonrakiBtn').addEventListener('click', sonrakiOge);
$('oncekiBtn').addEventListener('click', oncekiOge);
$('oynBilgi').addEventListener('click', () => { if (calma.iz?.oge.tur === 'hikaye') okuyucuAc(calma.iz.oge); });
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select, button, [contenteditable]')) return;
  if (e.code === 'Space' && calma.iz) { e.preventDefault(); oynatDurdur(); }
});

// Ekran kapalıyken: ayara göre devam et ya da durdur. Kilit ekranı ve kulaklık düğmeleri Media Session ile.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    sonOturumKaydet(true);
    profil.yaz('istat', durum.istat);
    if (Number(durum.ayar.arka) === 0 && calma.oynuyor) oynatDurdur();
  }
});
function medyaBilgisi() {
  if (!('mediaSession' in navigator) || !calma.iz) return;
  const o = calma.iz.oge;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: o.baslik, artist: o.tur === 'hikaye' ? 'Ahenk · Sesli Kitaplık' : 'Sesli Kitaplık',
      album: calma.podcast ? 'Hikâye Saati Podcast' : o.kategori || 'Sesli Kitaplık',
      artwork: DOSYA_MODU ? [] : [{ src: new URL('ikon-512.png', document.baseURI).href, sizes: '512x512', type: 'image/png' }],
    });
  } catch { /* */ }
}
if ('mediaSession' in navigator) {
  const ms = navigator.mediaSession;
  const islet = (ad, f) => { try { ms.setActionHandler(ad, f); } catch { /* */ } };
  islet('play', () => { if (!calma.oynuyor) oynatDurdur(); });
  islet('pause', () => { if (calma.oynuyor) oynatDurdur(); });
  islet('stop', () => { sonOturumKaydet(true); durdur(); });
  islet('previoustrack', oncekiOge);
  islet('nexttrack', sonrakiOge);
  islet('seekbackward', geri15);
  islet('seekforward', ileri15);
  islet('seekto', (d) => { const [t] = toplamVeGecen(); if (t) konumaGit(d.seekTime / t); });
}

// ---------------------------------------------------------------- hız ve uyku
const HIZLAR = [0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
function menuAc(menu, dugme, icerik) {
  for (const m of document.querySelectorAll('.menu')) m.hidden = true;
  menu.replaceChildren(...icerik);
  menu.hidden = false;
  const r = dugme.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, r.right - menu.offsetWidth))}px`;
  menu.style.top = `${Math.max(8, r.top - menu.offsetHeight - 8)}px`;
  setTimeout(() => document.addEventListener('click', function kapat(e) { if (!menu.contains(e.target)) { menu.hidden = true; document.removeEventListener('click', kapat); } }), 0);
}
function hizAyarla(h) {
  calma.hiz = h;
  depoYaz('sk-hiz', h);
  ses.defaultPlaybackRate = h;
  ses.playbackRate = h;
  $('hizBtn').textContent = `${String(h).replace('.', ',')}×`;
}
$('hizBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  menuAc($('hizMenu'), e.currentTarget, [el('div', { class: 'menu-bas', text: 'Okuma hızı' }),
    ...HIZLAR.map((h) => el('button', { type: 'button', role: 'menuitemradio', 'aria-checked': String(h === calma.hiz), onclick: () => { hizAyarla(h); $('hizMenu').hidden = true; } },
      el('span', { text: `${String(h).replace('.', ',')}×` }), el('span', { text: h === 1 ? 'normal' : h < 1 ? 'yavaş' : '' })))]);
});
const uyku = { bitis: 0, zaman: 0, bolumSonu: false };
function uykuAyarla(dk) {
  clearTimeout(uyku.zaman);
  uyku.bitis = 0;
  uyku.bolumSonu = dk === 'son';
  if (typeof dk === 'number') {
    uyku.bitis = Date.now() + dk * 60000;
    uyku.zaman = setTimeout(() => { uykuAyarla(null); if (calma.oynuyor) oynatDurdur(); bildirim('Uyku zamanlayıcısı: dinleme durduruldu'); }, dk * 60000);
  }
  uykuRozet();
  if (dk) bildirim(dk === 'son' ? 'Bu hikâye bitince durdurulacak' : `${dk} dakika sonra durdurulacak`);
}
function uykuRozet() {
  const r = $('uykuRozet');
  if (uyku.bolumSonu) { r.hidden = false; r.textContent = 'son'; } else if (uyku.bitis) { r.hidden = false; r.textContent = String(Math.max(1, Math.ceil((uyku.bitis - Date.now()) / 60000))); } else r.hidden = true;
}
setInterval(uykuRozet, 20000);
$('uykuBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  const secenekler = [['Kapalı', null], ['5 dakika', 5], ['15 dakika', 15], ['30 dakika', 30], ['45 dakika', 45], ['60 dakika', 60], ['Hikâye bitince', 'son']];
  const aktif = uyku.bolumSonu ? 'son' : uyku.bitis ? 'x' : null;
  menuAc($('uykuMenu'), e.currentTarget, [el('div', { class: 'menu-bas', text: 'Uyku zamanlayıcısı' }),
    ...secenekler.map(([ad, d]) => el('button', { type: 'button', role: 'menuitemradio', 'aria-checked': String(d === aktif), onclick: () => { uykuAyarla(d); $('uykuMenu').hidden = true; } }, el('span', { text: ad })))]);
});

// ---------------------------------------------------------------- okuma ekranı
let acikOge = null;
async function okuyucuAc(oge, kaynak = null) {
  acikOge = oge;
  let bolum;
  const acilis = kaynak ? kitapAcilis(kaynak) : null;
  try { bolum = await bolumleriAl(oge); } catch (e) { bildirim(e.message); return; }
  if (acilis) await acilis;
  if (acikOge !== oge) return;
  $('okKategori').textContent = oge.kategori || 'Hikâye';
  $('okBaslik').textContent = oge.baslik;
  $('okBilgi').dataset.temel = `${bolum.cumleler.length} cümle · yaklaşık ${dkYaz(ogeSure(oge))}`;
  const k = $('okKapak');
  k.className = 'ok-kapak mini-kapak';
  k.style.setProperty('--kc', kapakRengi(oge));
  k.innerHTML = cizim(cizimAdi(oge));
  okuyanSecCiz(oge);
  $('okDuzenle').hidden = $('okSil').hidden = !document.body.classList.contains('ogretmen-acik') || !(oge.kaynak === 'kullanici' || oge.kaynak === 'eklenen');
  const orj = oge.kaynak === 'eklenen' && oge.kayit ? yayin.orijinalAdres(oge.kayit) : null;
  $('okOrijinal').hidden = !orj;
  if (orj) $('okOrijinal').href = orj;
  kayitPaneliCiz(oge);
  const en = oge.dil === 'en';
  $('okMetin').classList.toggle('ingilizce', en);
  if (en) $('okBaslik').textContent = `${oge.baslik} · ${oge.baslikTr}`;
  $('okMetin').replaceChildren(...bolum.paragraflar.map((idx) => el('p', {}, ...idx.flatMap((i, j) => [
    en ? el('span', { class: 'cumle', 'data-c': String(i), onclick: () => baslat([oge], 0, { cumle: i }) }, el('span', { class: 'en' }, ...kelimelereBol(bolum.ingilizce[i])), el('span', { class: 'tr', text: bolum.cumleler[i] }))
      : el('span', { class: 'cumle', 'data-c': String(i), text: bolum.cumleler[i], onclick: () => baslat([oge], 0, { cumle: i }) }), j < idx.length - 1 ? ' ' : null]))));
  okBegeniCiz(oge);
  $('okNot').textContent = en ? 'Bir kelimeye dokun: anlamını gör ve dinle. Cümlenin boş yerine dokununca oradan okumaya başlar.' : 'Bir cümleye dokun, oradan dinlemeye başla.';
  $('okYore').hidden = !oge.yore;
  if (oge.yore) $('okYore').replaceChildren(yoreSvg(oge.yore, { mini: true }), el('span', { text: `📍 ${BOLGELER[oge.yore]} yöresinden bir masal` }));
  $('okuyucu').hidden = false;
  document.body.classList.add('kilit');
  $('okuyucu').querySelector('.sayfa').scrollTop = 0;
  okDugmeGuncelle();
  okuyucuVurgula(true);
}
function okuyucuKapat() { kelimeBalonKapat(); if (document.fullscreenElement) document.exitFullscreen?.(); kayitDurdur(); $('okuyucu').hidden = true; document.body.classList.remove('kilit'); acikOge = null; }
$('okuyucu').addEventListener('click', (e) => { if (e.target === $('okuyucu') || e.target.closest('[data-kapat]')) okuyucuKapat(); });
let sonDiyalog = 0;
document.addEventListener('close', () => { sonDiyalog = performance.now(); }, true);
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('okuyucu').hidden) return;
  const menu = [...document.querySelectorAll('.menu')].find((m) => !m.hidden);
  if (menu) { menu.hidden = true; return; }
  if (document.querySelector('dialog[open]') || performance.now() - sonDiyalog < 300) return;
  okuyucuKapat();
});
function okDugmeGuncelle() {
  if (!acikOge) return;
  const bu = caliyorMu(acikOge);
  const o = ilerlemeOrani(acikOge);
  $('okOynat').querySelector('span').textContent = bu ? 'Duraklat' : o > 0 && o < 1 ? 'Devam et' : 'Dinle';
  $('okOynat').querySelector('use').setAttribute('href', bu ? '#i-pause' : '#i-play');
}
$('okOynat').addEventListener('click', () => { if (acikOge) ogeOynatDurdur(acikOge, [acikOge], 0); });
function okuyanSecCiz(oge) {
  $('okuyanSec').hidden = !sesVarMi(oge);
  const o = okuyan(oge);
  $('okBilgi').textContent = `${$('okBilgi').dataset.temel || ''} · ${oge.dil === 'en' ? 'İngilizcesi cihaz sesiyle, Türkçesi Ahenk ile' : o === 'kendi' ? '🎙️ kendi sesimiz okuyor' : 'Ahenk okuyor'}`;
  for (const b of $('okuyanSec').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.okuyan === o));
}
for (const b of document.querySelectorAll('#okuyanSec button')) {
  b.addEventListener('click', () => {
    const oge = acikOge;
    if (!oge) return;
    okuyanAyarla(oge, b.dataset.okuyan);
    okuyanSecCiz(oge);
    bildirim(b.dataset.okuyan === 'kendi' ? '🎙️ Kendi ses kaydınız okuyacak' : '🤖 Ahenk okuyacak');
    if (oynayanMi(oge)) baslat([oge], 0, { devam: false });
  });
}
$('okDuzenle').addEventListener('click', () => { if (acikOge?.kaynak === 'kullanici' || acikOge?.kaynak === 'eklenen') { const h = acikOge; okuyucuKapat(); ekleAc(h); } });
$('okSil').addEventListener('click', () => {
  const h = acikOge;
  if (h?.kaynak === 'eklenen') { eklenenSil(h).then((ok) => { if (ok) okuyucuKapat(); }); return; }
  if (!h || h.kaynak !== 'kullanici' || !confirm(`“${h.baslik}” silinsin mi?`)) return;
  if (oynayanMi(h)) durdur(true);
  durum.kullanici = durum.kullanici.filter((x) => x.id !== h.id);
  kullaniciKaydet();
  if (durum.yerelSes.has(h.id)) { hikayeSesDepo.koy(h.id, null); durum.yerelSes.delete(h.id); }
  okuyucuKapat();
  hepsiniCiz();
  bildirim('Hikâye silindi');
});
$('okSoru').addEventListener('click', () => { if (acikOge) soruBaslat(acikOge, false); });
$('okTam').addEventListener('click', () => {
  const sayfa = $('okuyucu').querySelector('.sayfa');
  if (document.fullscreenElement) document.exitFullscreen?.();
  else sayfa.requestFullscreen?.().catch(() => bildirim('Tam ekran bu tarayıcıda açılamadı'));
});
function okuyucuVurgula(kaydir = true) {
  okDugmeGuncelle();
  if (!acikOge || !calma.iz || calma.iz.oge.id !== acikOge.id) {
    for (const s of document.querySelectorAll('.cumle')) s.classList.remove('simdi', 'okundu');
    return;
  }
  const vp = calma.iz.parcalar[calma.pi];
  const c = vp?.cumle ?? (vp?.kendiSes ? calma.anlikCumle : -1);
  for (const s of document.querySelectorAll('.cumle')) {
    const i = Number(s.dataset.c);
    s.classList.toggle('simdi', i === c);
    s.classList.toggle('okundu', i < c);
    if (i === c && kaydir && !document.hidden) s.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}
$('okIndir').addEventListener('click', async () => {
  const oge = acikOge;
  if (!oge) return;
  if (motor.durum === 'hata' || motor.durum === 'eksik') { bildirim('Ses motoru hazır değil'); return; }
  const btn = $('okIndir');
  const yazi = btn.querySelector('span');
  btn.disabled = true;
  try {
    const { cumleler } = await bolumleriAl(oge);
    const metinler = [/[.!?…]$/.test(oge.baslik) ? oge.baslik : `${oge.baslik}.`, ...cumleler];
    const parcalar = [];
    let sr = 48000;
    for (let i = 0; i < metinler.length; i++) {
      yazi.textContent = `Hazırlanıyor ${i + 1}/${metinler.length}`;
      const k = await seslendir(metinler[i], 1);
      sr = k.sr;
      parcalar.push(new Int16Array((await k.blob.arrayBuffer()).slice(44)));
      parcalar.push(new Int16Array(Math.round(sr * (i === 0 ? 0.6 : 0.12))));
    }
    const n = parcalar.reduce((a, p) => a + p.length, 0);
    const f = new Float32Array(n);
    let o = 0;
    for (const p of parcalar) { for (let i = 0; i < p.length; i++) f[o + i] = p[i] / 32767; o += p.length; }
    const blob = encodeWav(f, sr, { ISFT: 'Ahenk Cep (Sesli Kitaplik)', ICMT: 'Yapay ses: Ahenk Cep, Ahenk (https://github.com/ozguradmin/ahenk-turkish-tts), CC BY 4.0' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `${oge.baslik.replace(/[\\/:*?"<>|]+/g, '')}.wav` });
    document.body.append(a); a.click(); a.remove();
    bildirim('İndirildi. Paylaşırken sesin yapay olduğunu belirt.');
  } catch (e) {
    if (!e.iptal) bildirim(`İndirilemedi: ${e.message}`);
  } finally {
    btn.disabled = false;
    yazi.textContent = 'WAV indir';
  }
});

// ---------------------------------------------------------------- hikâye ekle
function kullaniciKaydet() { depoYaz('sk-hikayelerim', durum.kullanici.map(({ id, baslik, kategori, metin, yas, ikon }) => ({ id, baslik, kategori, metin, yas, ikon }))); }
const IKONLAR = [['', 'Otomatik'], ['ay', 'Ay ve yıldız'], ['bulut', 'Bulut'], ['yildiz', 'Yıldız'], ['kalp', 'Kalp'], ['yaprak', 'Yaprak'], ['damla', 'Damla'], ['robot', 'Robot'], ['kitap', 'Kitap'], ['kalem', 'Kalem'], ['karinca', 'Karınca'], ['kaplumbaga', 'Kaplumbağa'], ['aslan', 'Aslan'], ['kus', 'Kuş'], ['esek', 'Eşek'], ['kazan', 'Kazan'], ['ruzgar', 'Rüzgâr'], ['miknatis', 'Mıknatıs'], ['nota', 'Nota']];
$('ekIkon').replaceChildren(...IKONLAR.map(([v, ad]) => el('option', { value: v, text: ad })));
let duzenlenen = null;
let ekOrijinal = null;
const ekSes = { blob: null, mevcut: false, kaydedici: null, akis: null, parcalar: [], basla: 0, zaman: 0 };
const okuyanSecim = () => document.querySelector('input[name=okuyan]:checked')?.value || 'ahenk';
function okuyanPanelleri() {
  const v = okuyanSecim();
  $('okuyanDosya').hidden = v !== 'dosya';
  $('okuyanKayit').hidden = v !== 'kayit';
  const onizle = !!ekSes.blob || (ekSes.mevcut && v !== 'ahenk');
  $('ekSesOnizleKutu').hidden = !onizle;
  if (v === 'ahenk' && ekSes.mevcut) { $('ekSesOnizleKutu').hidden = false; $('ekSesBilgi').textContent = 'Kaydedince mevcut ses kaydı kaldırılır; hikâyeyi Ahenk okur.'; }
}
for (const r of document.querySelectorAll('input[name=okuyan]')) r.addEventListener('change', okuyanPanelleri);
function sesOnizle(blob, bilgi) {
  const a = $('ekSesOnizle');
  if (a.dataset.url) URL.revokeObjectURL(a.dataset.url);
  if (blob) { a.dataset.url = URL.createObjectURL(blob); a.src = a.dataset.url; } else { a.removeAttribute('src'); delete a.dataset.url; }
  $('ekSesBilgi').textContent = bilgi || '';
  okuyanPanelleri();
}
$('ekSesDosya').addEventListener('change', (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  ekSes.blob = f;
  sesOnizle(f, `${f.name} · ${boyutYaz(f.size)}`);
});
$('ekSesKaldir').addEventListener('click', () => {
  ekSes.blob = null;
  document.querySelector('input[name=okuyan][value=ahenk]').checked = true;
  sesOnizle(null, '');
});
function ekKayitDugme() {
  const b = $('ekKayitBtn');
  const aktif = !!ekSes.kaydedici;
  b.classList.toggle('kaydediyor', aktif);
  b.querySelector('span').textContent = aktif ? `Durdur · ${sureYaz((performance.now() - ekSes.basla) / 1000)}` : ekSes.blob ? 'Yeniden kaydet' : 'Kaydı başlat';
  b.querySelector('use').setAttribute('href', aktif ? '#i-stop' : '#i-rec');
}
async function ekKayitBaslat() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { bildirim('Bu tarayıcı ses kaydını desteklemiyor', 4000); return; }
  try { ekSes.akis = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch { bildirim('Mikrofon izni verilmedi. Adres çubuğundan mikrofona izin verin.', 5000); return; }
  if (calma.oynuyor) oynatDurdur();
  ekSes.parcalar = [];
  const tur = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported?.(t));
  ekSes.kaydedici = new MediaRecorder(ekSes.akis, tur ? { mimeType: tur, audioBitsPerSecond: 64000 } : undefined);
  ekSes.kaydedici.ondataavailable = (e) => { if (e.data.size) ekSes.parcalar.push(e.data); };
  ekSes.kaydedici.onstop = () => {
    const sure = (performance.now() - ekSes.basla) / 1000;
    ekSes.akis.getTracks().forEach((t) => t.stop());
    clearInterval(ekSes.zaman);
    const blob = new Blob(ekSes.parcalar, { type: ekSes.kaydedici.mimeType || 'audio/webm' });
    ekSes.kaydedici = null;
    if (sure > 1) { ekSes.blob = blob; sesOnizle(blob, `Canlı kayıt · ${sureYaz(sure)} · ${boyutYaz(blob.size)}`); }
    ekKayitDugme();
  };
  ekSes.basla = performance.now();
  ekSes.kaydedici.start(1000);
  ekSes.zaman = setInterval(ekKayitDugme, 500);
  ekKayitDugme();
}
function ekKayitDurdur() { if (ekSes.kaydedici && ekSes.kaydedici.state !== 'inactive') ekSes.kaydedici.stop(); }
$('ekKayitBtn').addEventListener('click', () => { if (ekSes.kaydedici) ekKayitDurdur(); else ekKayitBaslat(); });
$('eklePencere').addEventListener('close', ekKayitDurdur);
// Öğretmen değişiklikleri herkese ulaşsın diye GitHub'a yazılır; kurulum yoksa önce kurulum istenir.
async function yayinGerekli(neden = 'Bu değişikliğin') {
  if (!(await sifreIste('Devam etmek için öğretmen şifresini girin.'))) return false;
  if (yayin.yayinHazir()) return true;
  bildirim(`${neden} herkese görünmesi için önce GitHub yayın kurulumunu yapın.`, 6000);
  kurulumAc();
  return false;
}
async function ekleAc(h = null) {
  if (!(await yayinGerekli(h ? 'Düzenlemenin' : 'Yeni hikâyenin'))) return;
  $('ekleForm').reset();
  duzenlenen = h;
  ekOrijinal = null;
  ekSes.blob = null;
  ekSes.mevcut = !!(h && sesVarMi(h));
  document.querySelector(`input[name=okuyan][value=${ekSes.mevcut ? 'dosya' : 'ahenk'}]`).checked = true;
  sesOnizle(null, '');
  ekKayitDugme();
  if (ekSes.mevcut) sesUrlAl(h).then((u) => { $('ekSesOnizle').src = u; $('ekSesBilgi').textContent = 'Kayıtlı ses kaydı. Değiştirmek için yeni dosya seçin ya da yeniden kaydedin.'; okuyanPanelleri(); }).catch(() => {});
  $('ekleBaslik').textContent = h ? 'Hikâyeyi düzenle' : 'Yeni hikâye';
  if (h) {
    $('ekBaslik').value = h.baslik; $('ekKategori').value = h.kategori || ''; $('ekYas').value = h.yas || '8-10'; $('ekIkon').value = h.ikon || '';
    $('ekMetin').value = h.kaynak === 'eklenen' ? 'Yükleniyor…' : h.metin || '';
    if (h.kaynak === 'eklenen') metniAl(h).then((t) => { $('ekMetin').value = t.replace(/^\s*#\s+.+\n/, '').trim(); }).catch((e) => { $('ekMetin').value = ''; bildirim(e.message); });
  }
  $('ekYer').innerHTML = h?.kaynak === 'kullanici' ? 'Bu hikâye şimdiye kadar yalnızca bu cihazdaydı. Kaydedince <b>GitHub → eklenenler</b> klasörüne taşınır ve herkes görür.'
    : 'Kaydedilecek yer: <b>GitHub → eklenenler klasörü</b> (linke giren herkes en son hâlini görür)';
  $('eklePencere').showModal();
}
$('kitapDosyaBtn').addEventListener('click', async () => { if (await yayinGerekli('Eklenen hikâyelerin')) $('kitapDosya').click(); });
$('ekleForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const baslik = $('ekBaslik').value.trim();
  const metin = $('ekMetin').value.trim();
  if (!baslik || !metin) return;
  const veri = { baslik, kategori: $('ekKategori').value.trim() || 'Eklenenler', metin, yas: $('ekYas').value, ikon: $('ekIkon').value || undefined };
  const h = duzenlenen;
  ekKayitDurdur();
  const secim = okuyanSecim();
  const sesKaydi = secim !== 'ahenk' ? ekSes.blob : null;
  const sesKaldir = secim === 'ahenk' && ekSes.mevcut;
  if (secim !== 'ahenk' && !ekSes.blob && !ekSes.mevcut) bildirim('Ses kaydı seçilmedi; hikâyeyi Ahenk okuyacak.', 3500);
  if (h && (sesKaydi || sesKaldir)) sesUrlUnut(h);
  if (yayin.yayinHazir()) {
    $('eklePencere').close();
    try {
      if (h?.kaynak === 'eklenen') { await yayin.hikayeGuncelle(h.ad, veri, mesgul, { sesKaydi, sesKaldir }); bildirim('Hikâye herkes için güncellendi'); }
      else {
        // yeni hikâye ya da yalnızca bu cihazda duran eski bir hikâye: GitHub'a yayınla
        let ses = sesKaydi;
        if (h && !ses && !sesKaldir && durum.yerelSes.has(h.id)) { try { ses = await hikayeSesDepo.al(h.id); } catch { /* */ } }
        await yayin.hikayeYayinla(veri, h ? null : ekOrijinal, mesgul, ses);
        if (h) {
          durum.kullanici = durum.kullanici.filter((x) => x.id !== h.id); kullaniciKaydet();
          if (durum.yerelSes.has(h.id)) { hikayeSesDepo.koy(h.id, null); durum.yerelSes.delete(h.id); }
        }
        bildirim('Hikâye GitHub’a kaydedildi; linke giren herkes görebilir.', 4500);
      }
      await eklenenleriYukle();
    } catch (err) { bildirim(err.message, 7000); } finally { mesgul(null); }
  } else {
    const hedef = h || hikayeEkle(veri);
    if (h) { Object.assign(h, veri); delete h._bol; kullaniciKaydet(); }
    try {
      if (sesKaydi) { await hikayeSesDepo.koy(hedef.id, sesKaydi); durum.yerelSes.add(hedef.id); }
      else if (sesKaldir) { await hikayeSesDepo.koy(hedef.id, null); durum.yerelSes.delete(hedef.id); }
    } catch { bildirim('Ses kaydı saklanamadı (cihaz depolaması dolu olabilir)', 5000); }
    bildirim(h ? 'Hikâye güncellendi' : 'Hikâye bu cihaza kaydedildi');
    $('eklePencere').close();
  }
  duzenlenen = null;
  hepsiniCiz();
  if (durum.sekme === 'ogretmen') ogretmenCiz();
  return durum.eklenen;
});
function hikayeEkle(veri) {
  const h = { id: `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, kategori: 'Benim hikâyelerim', yas: '8-10', ...veri, tur: 'hikaye', kaynak: 'kullanici' };
  durum.kullanici.push(h);
  kullaniciKaydet();
  hepsiniCiz();
  return h;
}
$('ekTxt').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const yazi = $('ekTxtEtiket').querySelector('span');
  yazi.textContent = 'Okunuyor…';
  try {
    const { baslik, metin } = await belgeOku(f);
    ekOrijinal = f;
    $('ekMetin').value = metin;
    if (!$('ekBaslik').value) $('ekBaslik').value = baslik;
    bildirim(`${f.name} aktarıldı (${metin.length.toLocaleString('tr-TR')} karakter). Kontrol edip kaydedin.`, 4000);
  } catch (err) { bildirim(err.message, 5000); }
  yazi.textContent = 'Dosyadan al (PDF, Word, TXT)';
});
$('kitapDosya').addEventListener('change', (e) => { const d = [...e.target.files]; e.target.value = ''; dosyalariEkle(d, { ogretmen: true }); });
// Öğretmen paneline dosya sürükle-bırak (PDF, Word, TXT → hikâye)
const ogrPanel = $('ogretmen');
ogrPanel.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
ogrPanel.addEventListener('drop', (e) => { e.preventDefault(); dosyalariEkle([...e.dataTransfer.files], { ogretmen: true }); });

// ---------------------------------------------------------------- cihazdan dosya ekle
async function dosyalariEkle(dosyalar, { ogretmen = false } = {}) {
  let sesSay = 0, hikaye = 0;
  const belgeMi = (f) => BELGE_UZ.test(f.name) || f.type === 'application/pdf' || f.type === 'text/plain' || /\.doc$/i.test(f.name);
  const belgeVar = dosyalar.some(belgeMi);
  if (belgeVar && !ogretmen) {
    bildirim('Hikâye eklemek için sol alttaki Öğretmen paneline girin.', 5000);
    dosyalar = dosyalar.filter((f) => !belgeMi(f));
    if (!dosyalar.length) return;
  } else if (belgeVar && !(await yayinGerekli('Eklenen hikâyelerin'))) return;
  let yayinlandi = 0;
  for (const f of dosyalar) {
    if (BELGE_UZ.test(f.name) || f.type === 'text/plain' || f.type === 'application/pdf' || /\.doc$/i.test(f.name)) {
      try {
        bildirim(`${f.name} okunuyor…`, 8000);
        const { baslik, metin } = await belgeOku(f);
        try { await yayin.hikayeYayinla({ baslik, metin, kategori: 'Eklenenler', yas: '8-10' }, f, (m) => mesgul(`${baslik}: ${m}`)); yayinlandi++; }
        finally { mesgul(null); }
        hikaye++;
      } catch (err) { bildirim(`${f.name}: ${err.message}`, 5000); await new Promise((r) => setTimeout(r, 1500)); }
    } else if (f.type.startsWith('audio/') || SES_UZ.test(f.name)) {
      try {
        await dosyaDepo.ekle({ id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, ad: f.name, tip: f.type, blob: f, eklendi: Date.now() });
        sesSay++;
      } catch { bildirim('Dosya saklanamadı (cihaz depolaması dolu olabilir)'); }
    }
  }
  await cihazSesleriniYukle();
  if (yayinlandi) await eklenenleriYukle();
  hepsiniCiz();
  bildirim([sesSay ? `${sesSay} ses dosyası` : '', hikaye ? `${hikaye} hikâye` : ''].filter(Boolean).join(' ve ') + (sesSay || hikaye ? ' eklendi' : 'Desteklenen dosya bulunamadı'));
}
async function cihazSesSil(o) {
  if (!confirm(`“${o.baslik}” silinsin mi?`)) return;
  if (oynayanMi(o)) durdur(true);
  await dosyaDepo.sil(o.dbId);
  await cihazSesleriniYukle();
  hepsiniCiz();
}
$('dosyaSec').addEventListener('change', (e) => { dosyalariEkle([...e.target.files]); e.target.value = ''; });
const birak = $('birakAlan');
for (const ad of ['dragenter', 'dragover']) birak.addEventListener(ad, (e) => { e.preventDefault(); birak.classList.add('uzerinde'); });
for (const ad of ['dragleave', 'drop']) birak.addEventListener(ad, () => birak.classList.remove('uzerinde'));
birak.addEventListener('drop', (e) => { e.preventDefault(); dosyalariEkle([...e.dataTransfer.files]); });

// ---------------------------------------------------------------- podcast düğmeleri
$('tumunuDinle').addEventListener('click', () => {
  const akis = podcastAkisi();
  if (akis.length) baslat(akis, 0, { podcast: true, karsilama: $('anonsAc').checked, devam: false });
});
$('karisikDinle').addEventListener('click', () => {
  const akis = podcastAkisi();
  for (let i = akis.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [akis[i], akis[j]] = [akis[j], akis[i]]; }
  if (akis.length) baslat(akis, 0, { podcast: true, karsilama: $('anonsAc').checked, devam: false });
});
for (const id of ['anonsAc', 'sesDahil']) {
  const k = $(id);
  k.checked = depoOku(`sk-${id}`, true);
  k.addEventListener('change', () => { depoYaz(`sk-${id}`, k.checked); bolumleriCiz(); });
}

// ---------------------------------------------------------------- ayarlar
function ayarKaydet() { profil.yaz('ayar', durum.ayar); }
$('ayarHedef').value = String(durum.ayar.hedef);
$('ayarHedef').addEventListener('change', (e) => { durum.ayar.hedef = Number(e.target.value); ayarKaydet(); panoCiz(); });
$('ayarYazi').value = String(durum.ayar.yazi);
document.documentElement.style.setProperty('--okuma', String(durum.ayar.yazi));
$('ayarYazi').addEventListener('change', (e) => { durum.ayar.yazi = Number(e.target.value); ayarKaydet(); document.documentElement.style.setProperty('--okuma', e.target.value); });
$('ayarArka').value = String(durum.ayar.arka);
$('ayarArka').addEventListener('change', (e) => { durum.ayar.arka = Number(e.target.value); ayarKaydet(); bildirim(durum.ayar.arka ? 'Ekran kapanınca da okumaya devam edecek' : 'Ekran kapanınca okuma duracak'); });
$('kalite').value = String(kaliteAdim());
$('kalite').addEventListener('change', (e) => { depoYaz('sk-kalite', Number(e.target.value)); modelDurumCiz(); bildirim('Kalite ayarı sonraki cümlelerden itibaren geçerli'); });

// ---------------------------------------------------------------- model durumu, hakkında
function modelDurumCiz() {
  const yuzde = Math.round((motor.yuklenen / (motor.toplam || 1)) * 100);
  const metin = {
    bekliyor: 'Ahenk sesi bekleniyor', indiriliyor: `Ahenk sesi indiriliyor %${yuzde}`, aciliyor: 'Ahenk sesi hazırlanıyor',
    hazir: 'Ahenk sesi hazır', hata: 'Ses motoru hatası · tekrar dene', eksik: 'Model dosyası eksik · seç',
  }[motor.durum];
  const kisa = { bekliyor: 'Bekleniyor', indiriliyor: `%${yuzde}`, aciliyor: 'Hazırlanıyor', hazir: 'Ses hazır', hata: 'Hata', eksik: 'Model eksik' }[motor.durum];
  for (const [d, y, m] of [['modelDurum', 'modelYazi', metin], ['modelDurum2', 'modelYazi2', kisa]]) {
    $(d).classList.toggle('hazir', motor.durum === 'hazir');
    $(d).classList.toggle('hata', motor.durum === 'hata' || motor.durum === 'eksik');
    $(d).title = motor.durum === 'hata' || motor.durum === 'eksik' ? `${motor.hata} ${motor.hataAyrinti || ''}` : 'Ahenk Cep Türkçe ses modeli';
    $(y).textContent = m;
  }
  const b = motor.bilgi;
  $('teknik').textContent = b
    ? `Model: Ahenk Cep (f16, ${(b.bytes / 1e6).toFixed(1)} MB, ${motor.modelKaynak === 'gomulu' ? 'uygulamaya gömülü' : motor.modelKaynak === 'site' ? 'sitenin models/ klasöründen' : 'Hugging Face’ten'}) · Motor: WebAssembly, ${b.threads} iş parçacığı · Kalite: ${kaliteAdim()} adım`
    : motor.durum === 'hata' || motor.durum === 'eksik' ? `${motor.hata} (${motor.hataAyrinti || ''})` : 'Model yükleniyor…';
  if (calma.iz) $('oynAlt').textContent = altYazi();
}
motor.dinleyiciler.add(modelDurumCiz);
function modelDugmesi() {
  if (motor.durum === 'eksik') { bildirim(`Şu dosyayı seç: ${motor.eksik.join(', ')}`, 5000); $('modelSec').click(); }
  else if (motor.durum === 'hata') hataDurumundaYeniden();
  else sekmeAc('uygulama');
}
$('modelDurum').addEventListener('click', modelDugmesi);
$('modelDurum2').addEventListener('click', modelDugmesi);
$('modelSec').addEventListener('change', async (e) => {
  const sonuc = await modelDosyalariEkle([...e.target.files]);
  e.target.value = '';
  if (sonuc.kabul.length) bildirim(`Model dosyası kaydedildi: ${sonuc.kabul.join(', ')}. Ses motoru başlatılıyor…`, 4000);
  else bildirim('Seçilen dosya Ahenk model dosyasıyla eşleşmedi (bozuk ya da yanlış dosya olabilir).', 5000);
});
$('hakkindaBtn').addEventListener('click', () => sekmeAc('uygulama'));
$('hakkindaBtn2').addEventListener('click', () => { $('mobilMenu').close(); sekmeAc('uygulama'); });
for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('click', (e) => {
    if (e.target.closest('[data-kapat]')) return d.close();
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
}
$('ara').addEventListener('input', (e) => { durum.arama = e.target.value.trim(); kitaplikCiz(); });

// ---------------------------------------------------------------- Pıtır'ın dolabı
function maskotCiz() {
  const acik = new Set(AKSESUARLAR.filter((a) => bilinenRozet.has(a[2])).map((a) => a[0]));
  const giyilen = profil.oku('giysi', []).filter((g) => acik.has(g));
  const svg = maskotSvg(giyilen);
  $('maskot').innerHTML = svg;
  $('dolapMaskot').innerHTML = svg;
  $('aksesuarlar').replaceChildren(...AKSESUARLAR.map(([id, ad, rozet]) => {
    const r = ROZETLER.find((x) => x[0] === rozet);
    const b = el('button', {
      class: 'aks', type: 'button', 'aria-pressed': String(giyilen.includes(id)), disabled: !acik.has(id), title: acik.has(id) ? ad : `${r?.[2]} rozetiyle açılır`,
      onclick: () => {
        const g = profil.oku('giysi', []);
        const i = g.indexOf(id);
        if (i >= 0) g.splice(i, 1); else g.push(id);
        profil.yaz('giysi', g);
        maskotCiz();
      },
    }, el('span', { html: aksesuarSvg(id) }), ad, el('small', { text: acik.has(id) ? (giyilen.includes(id) ? 'Giyiyor' : 'Giydir') : `🔒 ${r?.[2] || ''}` }));
    return el('li', {}, b);
  }));
}
$('maskot').addEventListener('click', () => $('dolap').scrollIntoView({ behavior: 'smooth', block: 'center' }));

// ---------------------------------------------------------------- profiller
function profilCiz() {
  const p = profil.aktif();
  for (const id of ['profilAvatar', 'profilAvatar2']) $(id).replaceWith(Object.assign(avatarEl(p), { id }));
  $('profilAd').textContent = p.ad;
}
function profilSecAc() {
  const liste = profil.hepsi().map((p) => el('li', {}, el('button', {
    type: 'button', 'aria-current': String(p.id === profil.aktifId()),
    onclick: () => profileGec(p.id),
  }, avatarEl(p), p.ad)));
  liste.push(el('li', {}, el('button', { class: 'yeni', type: 'button', onclick: () => { $('profilPencere').close(); profilDuzenAc(null); } },
    el('span', { class: 'avatar', text: '＋' }), 'Yeni profil')));
  $('profilSec').replaceChildren(...liste);
  $('profilPencere').showModal();
}
function profileGec(id) {
  sonOturumKaydet(true);
  depoYaz('sk-istat-yedek', null);
  profil.yaz('istat', durum.istat);
  profil.sec(id);
  const ayar = profil.oku('ayar', {});
  if (ayar.tema) depoYaz('sk-tema2', ayar.tema);
  location.reload();
}
let duzenProfil = null;
let secilenAvatar = 0;
function profilDuzenAc(p) {
  duzenProfil = p;
  secilenAvatar = p ? p.avatar : Math.floor(Math.random() * AVATARLAR.length);
  $('profilDuzenBaslik').textContent = p ? 'Profili düzenle' : 'Yeni profil';
  $('pdAd').value = p ? p.ad : '';
  const ciz = () => $('pdAvatar').replaceChildren(...AVATARLAR.map((_, i) => el('button', { type: 'button', 'aria-pressed': String(i === secilenAvatar), onclick: () => { secilenAvatar = i; ciz(); } }, avatarEl({ avatar: i }))));
  ciz();
  $('profilDuzen').showModal();
}
$('profilForm').addEventListener('submit', () => {
  const ad = $('pdAd').value.trim();
  if (!ad) return;
  if (duzenProfil) {
    profil.guncelle(duzenProfil.id, ad, secilenAvatar);
    if (duzenProfil.id === profil.aktifId()) { durum.ayar.ad = ad; profil.yaz('ayar', durum.ayar); profilCiz(); panoCiz(); }
    if (durum.sekme === 'ogretmen') ogretmenCiz();
  } else {
    const id = profil.ekle(ad, secilenAvatar);
    if (durum.sekme === 'ogretmen') ogretmenCiz();
    else profileGec(id);
  }
});
$('profilBtn').addEventListener('click', profilSecAc);
$('profilBtn2').addEventListener('click', profilSecAc);
$('ayarAd').value = profil.aktif().ad;
$('ayarAd').addEventListener('change', (e) => { const ad = e.target.value.trim(); if (ad) { profil.guncelle(profil.aktifId(), ad, profil.aktif().avatar); profilCiz(); } });

// ---------------------------------------------------------------- hikâye sonu soruları
const soru = { oge: null, liste: [], i: 0, dogru: 0, yanitlandi: false };
function soruBaslat(oge, otomatik) {
  const liste = sorularAl(oge);
  if (!liste.length) return;
  Object.assign(soru, { oge, liste, i: 0, dogru: 0 });
  if (otomatik) bildirim('Hikâye bitti! Şimdi birkaç soru 🧠');
  soruCiz();
  if (!$('soruPencere').open) $('soruPencere').showModal();
}
function soruOku(metin) {
  if (motor.durum !== 'hazir') return;
  seslendir(metin, 95).then((k) => { if ($('soruPencere').open && !calma.oynuyor) { soruSes.src = k.url; soruSes.playbackRate = calma.hiz; soruSes.play().catch(() => {}); } }).catch(() => {});
}
const soruSes = new Audio();
function soruCiz() {
  const { liste, i } = soru;
  soru.yanitlandi = false;
  if (i >= liste.length) return soruSonuc();
  const q = liste[i];
  $('soruSayac').textContent = `${soru.oge.baslik} · Soru ${i + 1}/${liste.length}`;
  const harfler = ['A', 'B', 'C', 'D'];
  const siklar = q.c.map((c, k) => el('button', {
    class: 'soru-sik', type: 'button', onclick: (e) => {
      if (soru.yanitlandi) return;
      soru.yanitlandi = true;
      const dogru = k === q.d;
      e.currentTarget.classList.add(dogru ? 'dogru' : 'yanlis');
      if (!dogru) $('soruGovde').querySelectorAll('.soru-sik')[q.d].classList.add('dogru');
      if (dogru) soru.dogru++;
      for (const b of $('soruGovde').querySelectorAll('.soru-sik')) b.disabled = true;
      soruOku(dogru ? 'Aferin, doğru!' : `Doğru cevap: ${q.c[q.d]}.`);
      $('soruGovde').append(el('div', { class: 'soru-ileri' }, el('button', { class: 'btn birincil', type: 'button', onclick: () => { soru.i++; soruCiz(); } }, i + 1 < liste.length ? 'Sonraki soru' : 'Sonucu gör')));
    },
  }, el('span', { class: 'harf', text: harfler[k] }), c));
  $('soruGovde').replaceChildren(el('h2', { text: q.s }), el('div', { class: 'soru-siklar' }, siklar));
  soruOku(q.s);
}
function soruSonuc() {
  const { dogru, liste } = soru;
  durum.istat.yildiz = (durum.istat.yildiz || 0) + dogru;
  if (dogru === liste.length) durum.istat.tamSoru = (durum.istat.tamSoru || 0) + 1;
  olayEkle('soru', soru.oge.id, { d: dogru, n: liste.length });
  profil.yaz('istat', durum.istat);
  rozetKontrol();
  panoCiz();
  const yazi = dogru === liste.length ? 'Harikasın! Hepsini bildin!' : dogru > 0 ? 'Güzel! Biraz daha dikkatle dinlersen hepsini bilirsin.' : 'Hikâyeyi bir daha dinleyip tekrar deneyelim mi?';
  $('soruSayac').textContent = soru.oge.baslik;
  $('soruGovde').replaceChildren(el('div', { class: 'soru-sonuc' },
    el('div', { class: 'maskot-kucuk', html: maskotSvg(profil.oku('giysi', [])) }),
    el('div', { class: 'yildizlar', text: '⭐'.repeat(dogru) + '☆'.repeat(liste.length - dogru) }),
    el('h2', { text: `${liste.length} sorudan ${dogru} doğru` }), el('p', { class: 'alt', text: yazi }),
    el('div', { class: 'dugmeler', style: 'justify-content:center' },
      el('button', { class: 'btn ikincil', type: 'button', onclick: () => soruBaslat(soru.oge, false) }, 'Tekrar dene'),
      el('button', { class: 'btn ikincil', type: 'button', onclick: () => { const o = soru.oge; $('soruPencere').close(); siraBaslat(o); } }, '🧩 Olayları sırala'),
      el('button', { class: 'btn birincil', type: 'button', onclick: () => $('soruPencere').close() }, 'Tamam'))));
  soruOku(`${liste.length} sorudan ${dogru} doğru. ${yazi}`);
}
$('soruPencere').addEventListener('close', () => soruSes.pause());

// ---------------------------------------------------------------- şifre ve öğretmen modu
// "Hikâye ekle" ve "Öğretmen" aynı şifreyi kullanır (varsayılan a1s2d3). Kurulumdan sonra şifre, GitHub'a yazma
// anahtarını da açar; böylece şifreyi bilen her cihazdan eklenenler klasörüne yazılabilir.
let sifreKip = 'giris';
let sifreCoz = null;
function sifreIste(aciklama = 'Devam etmek için şifreyi girin.') {
  if (yayin.yetki.acik) return Promise.resolve(true);
  return new Promise((coz) => {
    sifreKip = 'giris';
    sifreCoz = coz;
    $('pinForm').reset();
    $('pinHata').textContent = '';
    $('pinTekrar').hidden = true;
    $('pinGiris').placeholder = 'Şifre';
    $('pinBaslik').textContent = 'Şifre gerekli';
    $('pinAciklama').textContent = aciklama;
    $('pinTamam').textContent = 'Giriş';
    $('pinPencere').showModal();
    setTimeout(() => $('pinGiris').focus(), 50);
  });
}
$('pinPencere').addEventListener('close', () => { if (sifreCoz) { const c = sifreCoz; sifreCoz = null; c(false); } });
function sifreDegisAc() {
  sifreKip = 'degis';
  $('pinForm').reset();
  $('pinHata').textContent = '';
  $('pinTekrar').hidden = false;
  $('pinGiris').placeholder = 'Yeni şifre';
  $('pinBaslik').textContent = 'Şifreyi değiştir';
  $('pinAciklama').textContent = yayin.yayinHazir()
    ? 'Yeni şifre GitHub’a kaydedilir; bundan sonra bütün cihazlarda yeni şifre geçerli olur. En az 6 karakter, harf ve rakam karışık olsun.'
    : 'Yeni şifre bu cihaza kaydedilir. (GitHub yayın kurulumu yapılınca şifre bütün cihazlarda geçerli olur.)';
  $('pinTamam').textContent = 'Kaydet';
  $('pinPencere').showModal();
  setTimeout(() => $('pinGiris').focus(), 50);
}
$('pinForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const sifre = $('pinGiris').value;
  if (sifreKip === 'degis') {
    if (sifre.length < 6) { $('pinHata').textContent = 'Şifre en az 6 karakter olmalı.'; return; }
    if (sifre !== $('pinTekrar').value) { $('pinHata').textContent = 'İki şifre aynı değil.'; return; }
    $('pinTamam').disabled = true;
    try { await yayin.sifreDegistir(sifre); $('pinPencere').close(); bildirim('Şifre değiştirildi'); yayinDurumCiz(); }
    catch (err) { $('pinHata').textContent = err.message; }
    $('pinTamam').disabled = false;
    return;
  }
  $('pinTamam').disabled = true;
  $('pinTamam').textContent = 'Kontrol ediliyor…';
  const dogru = await yayin.sifreDogrula(sifre);
  $('pinTamam').disabled = false;
  $('pinTamam').textContent = 'Giriş';
  if (!dogru) { $('pinHata').textContent = 'Şifre yanlış.'; $('pinGiris').select(); return; }
  const c = sifreCoz;
  sifreCoz = null;
  $('pinPencere').close();
  document.body.classList.add('yetkili');
  c?.(true);
});
function ogretmenAc() {
  document.body.classList.add('ogretmen-acik');
  sekmeAc('ogretmen');
}
$('ogretmenBtn').addEventListener('click', async () => { if (await sifreIste('Öğretmen paneli için şifreyi girin.')) ogretmenAc(); });
$('ogretmenKilitle').addEventListener('click', () => {
  document.body.classList.remove('ogretmen-acik', 'yetkili');
  Object.assign(yayin.yetki, { acik: false, token: null, sifre: null });
  sekmeAc('anasayfa');
  bildirim('Kilitlendi');
});
$('ogrYeniHikaye').addEventListener('click', () => ekleAc());
$('ogrYeniProfil').addEventListener('click', () => profilDuzenAc(null));
$('ogrPinDegis').addEventListener('click', sifreDegisAc);

function yayinDurumCiz() {
  const d = $('yayinDurum');
  if (!d) return;
  const b = yayin.depoBilgisi();
  if (yayin.yayinHazir()) {
    d.className = 'yayin-durum acik';
    d.textContent = `✓ Yayın açık: eklenen hikâyeler ${b.sahip}/${b.depo} deposunun eklenenler klasörüne kaydedilir ve herkes görür.`;
    $('ogrKurulum').textContent = 'Yayın anahtarını yenile';
  } else {
    d.className = 'yayin-durum';
    d.textContent = yayin.yetki.acik && !yayin.yetki.token
      ? 'GitHub yayın kurulumu yapılmadı. Hikâye eklemek, düzenlemek, silmek ve gizlemek için bir kez kurulum yapın; sonra bütün değişiklikler herkese görünür.'
      : 'GitHub’a bağlanılamadı ya da kurulum yapılmadı. Hikâye eklemek ve değiştirmek için kurulumu yapın.';
  }
  const u = $('yayinUyari');
  if (u) {
    u.hidden = yayin.yayinHazir();
    u.innerHTML = '⚠️ GitHub yayın kurulumu yapılmadan hikâye eklenemez ve değiştirilemez. Aşağıdaki <b>GitHub yayın kurulumu</b> düğmesiyle bir kez kurun.';
  }
}
function kurulumAc() {
  const b = yayin.depoBilgisi() || {};
  $('kurulumForm').reset();
  $('kurSahip').value = b.sahip || '';
  $('kurDepo').value = b.depo || '';
  $('kurDepoAd').textContent = b.depo || 'deponuzu';
  $('kurHata').textContent = '';
  $('kurulumPencere').showModal();
}
$('ogrKurulum').addEventListener('click', kurulumAc);
$('kurulumForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const sahip = $('kurSahip').value.trim(), depo = $('kurDepo').value.trim(), token = $('kurToken').value.trim();
  if (!sahip || !depo || !token) return;
  $('kurTamam').disabled = true;
  $('kurTamam').textContent = 'Kuruluyor…';
  try {
    await yayin.kurulumYap({ sahip, depo, token, sifre: yayin.yetki.sifre || 'a1s2d3' });
    $('kurulumPencere').close();
    bildirim('Kurulum tamam! Eklenen hikâyeler artık herkese görünür.', 5000);
    yayinDurumCiz();
  } catch (err) { $('kurHata').textContent = err.message; }
  $('kurTamam').disabled = false;
  $('kurTamam').textContent = 'Kurulumu tamamla';
});

// ---------------------------------------------------------------- eklenenler (GitHub'daki ortak hikâyeler)
async function eklenenleriYukle() {
  let liste = [];
  try { liste = await yayin.listeOku(); } catch { /* */ }
  try { ogretmenAyarUygula(await yayin.ogretmenAyarOku()); } catch { /* */ }
  durum.eklenen = (liste || []).map((k) => ({
    id: `e:${k.ad}`, ad: k.ad, tur: 'hikaye', kaynak: 'eklenen', baslik: k.baslik, kategori: k.kategori || 'Eklenenler', yas: k.yas, ikon: k.ikon || undefined,
    sorular: k.sorular || [], dosya: k.dosya, orijinal: k.orijinal, kayit: k,
  }));
  hepsiniCiz();
  if (durum.sekme === 'ogretmen') ogretmenCiz();
}
function mesgul(metin) {
  let m = $('mesgul');
  if (!metin) { m?.remove(); return; }
  if (!m) { m = el('div', { class: 'mesgul', id: 'mesgul' }, el('div', {}, el('span', { class: 'donen-k' }), el('span', { id: 'mesgulYazi' }))); document.body.append(m); }
  $('mesgulYazi').textContent = metin;
}
async function eklenenSil(h) {
  if (!(await sifreIste('Silmek için şifreyi girin.'))) return false;
  if (!yayin.yayinHazir()) { bildirim('GitHub yayın kurulumu yapılmamış; Öğretmen panelinden kurun.', 5000); return false; }
  if (!confirm(`“${h.baslik}” herkes için silinsin mi?`)) return false;
  try {
    if (oynayanMi(h)) durdur(true);
    await yayin.hikayeSil(h.ad, mesgul);
    bildirim('Hikâye silindi');
    await eklenenleriYukle();
    return true;
  } catch (err) { bildirim(err.message, 6000); return false; } finally { mesgul(null); }
}

function ogretmenCiz() {
  begeniTabloCiz();
  const kaynakAd = { dahili: 'Uygulama', klasor: 'Klasör', kullanici: 'Bu cihaz', eklenen: 'Eklenenler' };
  yayinDurumCiz();
  $('ogrHikayeler').tBodies[0].replaceChildren(...hikayelerHepsi().map((h) => {
    const gizli = durum.gizli.includes(h.id);
    return el('tr', { class: gizli ? 'gizli' : '' },
      el('td', {}, miniKapak(h)), el('td', {}, el('strong', { text: h.baslik })), el('td', { text: h.kategori || '' }),
      el('td', { text: h.yas ? h.yas.replace('-', '–') : '—' }), el('td', { text: String(sorularAl(h).length) }), el('td', { text: kaynakAd[h.kaynak] || '' }),
      el('td', { class: 'islem' },
        el('button', { class: 'ikon-btn', type: 'button', title: 'Soruları düzenle', onclick: () => soruDuzenAc(h) }, ikon('quiz')),
        h.kaynak === 'kullanici' || h.kaynak === 'eklenen' ? el('button', { class: 'ikon-btn', type: 'button', title: 'Düzenle', onclick: () => ekleAc(h) }, ikon('edit')) : null,
        el('button', { class: 'ikon-btn', type: 'button', title: gizli ? 'Herkese göster' : 'Herkesten gizle', onclick: () => gizlilikDegistir(h, !gizli) }, ikon(gizli ? 'lock' : 'eye')),
        h.kaynak === 'eklenen' ? el('button', { class: 'ikon-btn', type: 'button', title: 'Herkes için sil', onclick: () => eklenenSil(h) }, ikon('trash')) : null,
        h.kaynak === 'kullanici' ? el('button', { class: 'ikon-btn', type: 'button', title: 'Sil', onclick: () => {
          if (!confirm(`“${h.baslik}” silinsin mi?`)) return;
          durum.kullanici = durum.kullanici.filter((x) => x.id !== h.id); kullaniciKaydet(); ogretmenCiz(); hepsiniCiz();
        } }, ikon('trash')) : null));
  }));
  $('ogrProfiller').replaceChildren(...profil.hepsi().map((p) => el('li', {}, avatarEl(p), el('strong', { text: p.ad }),
    p.id === profil.aktifId() ? el('small', { text: 'şu an açık' }) : null,
    el('button', { class: 'ikon-btn', type: 'button', title: 'Veli mesajı (haftalık özet)', onclick: () => veliAc(p), text: '💬' }),
    el('button', { class: 'ikon-btn', type: 'button', title: 'Düzenle', onclick: () => profilDuzenAc(p) }, ikon('edit')),
    el('button', { class: 'ikon-btn', type: 'button', title: 'Sil', disabled: profil.hepsi().length < 2, onclick: () => {
      if (!confirm(`${p.ad} profili ve bütün ilerlemesi silinsin mi?`)) return;
      const aktifti = p.id === profil.aktifId();
      profil.sil(p.id);
      if (aktifti) location.reload(); else ogretmenCiz();
    } }, ikon('trash')))));
}

let sdOge = null;
let sdListe = [];
function soruDuzenAc(h) {
  sdOge = h;
  sdListe = JSON.parse(JSON.stringify(sorularAl(h)));
  $('sdBaslik').textContent = `Sorular: ${h.baslik}`;
  sdCiz();
  $('soruDuzen').showModal();
}
function sdCiz() {
  $('sdListe').replaceChildren(...sdListe.map((q, i) => el('div', { class: 'sd-soru' },
    el('div', { class: 'sd-ust' }, el('span', { text: `Soru ${i + 1}` }), el('button', { class: 'ikon-btn', type: 'button', title: 'Soruyu sil', onclick: () => { sdListe.splice(i, 1); sdCiz(); } }, ikon('trash'))),
    el('input', { type: 'text', value: q.s, placeholder: 'Soru', oninput: (e) => { q.s = e.target.value; } }),
    ...[0, 1, 2].map((k) => el('label', { class: 'sd-sik' },
      el('input', { type: 'radio', name: `sd${i}`, checked: q.d === k, title: 'Doğru cevap', onchange: () => { q.d = k; } }),
      el('input', { type: 'text', value: q.c[k] || '', placeholder: `${k + 1}. şık`, oninput: (e) => { q.c[k] = e.target.value; } }))))));
  if (!sdListe.length) $('sdListe').append(el('p', { class: 'bos kucuk', text: 'Henüz soru yok. "Soru ekle" ile başlayın.' }));
}
$('sdEkle').addEventListener('click', () => { sdListe.push({ s: '', c: ['', '', ''], d: 0 }); sdCiz(); });
$('sdKaydet').addEventListener('click', () => {
  const temiz = sdListe.filter((q) => q.s.trim() && q.c.every((c) => c && c.trim())).map((q) => ({ s: q.s.trim(), c: q.c.map((c) => c.trim()), d: q.d }));
  if (temiz.length !== sdListe.length && !confirm('Boş alanı olan sorular kaydedilmeyecek. Devam edilsin mi?')) return;
  if (sdOge.kaynak === 'eklenen' && yayin.yayinHazir()) {
    mesgul('Sorular kaydediliyor…');
    yayin.hikayeGuncelle(sdOge.ad, { sorular: temiz }, mesgul).then(() => { bildirim('Sorular herkes için kaydedildi'); eklenenleriYukle(); })
      .catch((err) => bildirim(err.message, 6000)).finally(() => mesgul(null));
    $('soruDuzen').close();
    return;
  }
  if (sdOge.kaynak === 'kullanici') {
    durum.soruEk[sdOge.id] = temiz;
    depoYaz('sk-sorular', durum.soruEk);
    $('soruDuzen').close();
    bildirim(`${temiz.length} soru bu cihaza kaydedildi (hikâyeyi düzenleyip kaydederseniz GitHub’a taşınır)`, 5000);
    ogretmenCiz();
    return;
  }
  if (!yayin.yayinHazir()) { bildirim('Soruların herkese görünmesi için önce GitHub yayın kurulumunu yapın.', 6000); kurulumAc(); return; }
  const oge = sdOge;
  $('soruDuzen').close();
  mesgul('Sorular kaydediliyor…');
  yayin.ogretmenAyarGuncelle((v) => { v.sorular = v.sorular || {}; v.sorular[oge.id] = temiz; }, `Sesli Kitaplık: “${oge.baslik}” soruları`)
    .then((v) => { ogretmenAyarUygula(v); bildirim(`${temiz.length} soru herkes için kaydedildi`); })
    .catch((err) => bildirim(err.message, 6000)).finally(() => mesgul(null));
});
// Gizle / göster: GitHub'daki ogretmen.json'a yazılır, herkeste geçerli olur
async function gizlilikDegistir(h, gizle) {
  if (!(await yayinGerekli('Bu değişikliğin'))) return;
  mesgul(gizle ? 'Hikâye gizleniyor…' : 'Hikâye gösteriliyor…');
  try {
    const v = await yayin.ogretmenAyarGuncelle((x) => {
      const l = new Set(x.gizli || []);
      if (gizle) l.add(h.id); else l.delete(h.id);
      x.gizli = [...l];
    }, `Sesli Kitaplık: “${h.baslik}” ${gizle ? 'gizlendi' : 'gösterildi'}`);
    ogretmenAyarUygula(v);
    bildirim(gizle ? 'Hikâye herkesten gizlendi' : 'Hikâye herkese gösteriliyor');
  } catch (err) { bildirim(err.message, 6000); } finally { mesgul(null); }
}
// GitHub'daki öğretmen ayarlarını uygula (gizlenenler, uygulamadaki hikâyelere yazılan sorular)
function ogretmenAyarUygula(v) {
  if (!v) return;
  durum.gizli = Array.isArray(v.gizli) ? v.gizli : [];
  adresAyarla(v.begeniAdres || null);
  const yerelSorular = Object.fromEntries(Object.entries(depoOku('sk-sorular', {})).filter(([id]) => id.startsWith('u-')));
  durum.soruEk = { ...yerelSorular, ...(v.sorular || {}) };
  hepsiniCiz();
  if (durum.sekme === 'ogretmen') ogretmenCiz();
}

$('ogrYedekAl').addEventListener('click', () => {
  const yedek = { uygulama: 'sesli-kitaplik', surum: 1, tarih: new Date().toISOString(), hikayeler: depoOku('sk-hikayelerim', []), sorular: durum.soruEk, gizli: durum.gizli, ...profil.disaAktar() };
  const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(yedek, null, 1)], { type: 'application/json' })), download: `sesli-kitaplik-yedek-${bugunAnahtar()}.json` });
  document.body.append(a); a.click(); a.remove();
  bildirim('Yedek indirildi');
});
$('ogrYedekYukle').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const y = JSON.parse(await f.text());
    if (y.uygulama !== 'sesli-kitaplik') throw new Error('Bu bir Sesli Kitaplık yedeği değil');
    if (!confirm('Yedek yüklenince bu cihazdaki hikâyeler, sorular ve profiller yedektekilerle değiştirilecek. Devam edilsin mi?')) return;
    depoYaz('sk-hikayelerim', y.hikayeler || []);
    depoYaz('sk-sorular', y.sorular || {});
    depoYaz('sk-gizli', y.gizli || []);
    profil.iceAktar(y);
    bildirim('Yedek yüklendi, uygulama yenileniyor…');
    setTimeout(() => location.reload(), 800);
  } catch (err) { bildirim(`Yedek yüklenemedi: ${err.message}`, 5000); }
});

// ---------------------------------------------------------------- uyku modu
const uykuModu = { acik: false, oncekiTema: null, oncekiHiz: 1 };
function uykuModuBaslat() {
  kilidiAc();
  uykuModu.acik = true;
  uykuModu.oncekiTema = document.documentElement.dataset.tema;
  uykuModu.oncekiHiz = calma.hiz;
  temaUygula('gece');
  hizAyarla(0.9);
  document.body.classList.add('uyku-modu');
  uykuAyarla('son');
  const masallar = tumHikayeler().filter((h) => h.kategori === 'Masal');
  const havuz = masallar.filter((h) => ilerlemeOrani(h) < 1);
  const h = (havuz.length ? havuz : masallar.length ? masallar : tumHikayeler())[Math.floor(Math.random() * (havuz.length || masallar.length || 1))];
  bildirim(`🌙 Uyku masalı: ${h.baslik}`, 3500);
  baslat([h], 0, { devam: true });
}
function uykuModuBitir() {
  ses.volume = 1;
  $('iyiGecelerYazi').textContent = `İyi geceler${durum.ayar.ad ? `, ${durum.ayar.ad}` : ''}!`;
  $('iyiGeceler').hidden = false;
}
function uykuModuKapat() {
  $('iyiGeceler').hidden = true;
  if (!uykuModu.acik) return;
  uykuModu.acik = false;
  document.body.classList.remove('uyku-modu');
  ses.volume = 1;
  if (uykuModu.oncekiTema) temaUygula(uykuModu.oncekiTema);
  hizAyarla(uykuModu.oncekiHiz);
}
$('uykuModuBtn').addEventListener('click', uykuModuBaslat);
$('iyiGeceler').addEventListener('click', uykuModuKapat);
// Uyku modunda son 20 saniyede ses yavaşça kısılır
ses.addEventListener('timeupdate', () => {
  if (!uykuModu.acik || !calma.iz) return;
  const [toplam, gecen] = toplamVeGecen();
  const kalan = toplam - gecen;
  ses.volume = kalan < 20 ? Math.max(0.12, kalan / 20) : 1;
});

// ---------------------------------------------------------------- akıllı tahta modu
function tahtaUygula(v) {
  const acik = Number(v) === 1;
  document.documentElement.dataset.tahta = acik ? '1' : '0';
  depoYaz('sk-tahta', acik ? 1 : 0);
  $('ayarTahta').value = acik ? '1' : '0';
  $('tahtaBtn').setAttribute('aria-pressed', String(acik));
}
$('tahtaBtn').addEventListener('click', () => { const yeni = document.documentElement.dataset.tahta !== '1'; tahtaUygula(yeni ? 1 : 0); bildirim(yeni ? 'Akıllı tahta modu açıldı' : 'Akıllı tahta modu kapandı'); });
$('ayarTahta').addEventListener('change', (e) => tahtaUygula(e.target.value));

// ---------------------------------------------------------------- kendi sesimle oku
const kayitDb = () => new Promise((coz, red) => {
  const r = indexedDB.open('sesli-kitaplik-kayit', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kayit');
  r.onsuccess = () => coz(r.result);
  r.onerror = () => red(r.error);
});
async function kayitAl(k) { try { const db = await kayitDb(); return await new Promise((coz) => { const q = db.transaction('kayit').objectStore('kayit').get(k); q.onsuccess = () => coz(q.result || null); q.onerror = () => coz(null); }); } catch { return null; } }
async function kayitKoy(k, v) { const db = await kayitDb(); await new Promise((coz, red) => { const tx = db.transaction('kayit', 'readwrite'); if (v) tx.objectStore('kayit').put(v, k); else tx.objectStore('kayit').delete(k); tx.oncomplete = coz; tx.onerror = () => red(tx.error); }); }
const kayitAnahtar = (oge) => `${profil.aktifId()}:${oge.id}`;
const kayit = { kaydedici: null, parcalar: [], basla: 0, zaman: 0, oge: null, akis: null };
const kayitSes = new Audio();
const kelimeSay = (t) => (String(t).match(/[\p{L}\p{N}]+/gu) || []).length;

async function kayitPaneliCiz(oge) {
  const k = await kayitAl(kayitAnahtar(oge));
  if (acikOge !== oge) return;
  const sonuc = $('kayitSonuc');
  if (!k) { sonuc.hidden = true; return; }
  const { cumleler } = await bolumleriAl(oge);
  const kelime = kelimeSay(cumleler.join(' '));
  const ahenkSure = calma.iz?.oge.id === oge.id && calma.iz.birlesikSure ? calma.iz.birlesikSure : ogeSure(oge) - tahminiSure(oge.baslik);
  const hiz = (s) => Math.round(kelime / (s / 60));
  const fark = k.sure - ahenkSure;
  sonuc.hidden = false;
  sonuc.replaceChildren(
    el('div', { class: 'karsilastir' }, el('small', { text: 'Senin okuman' }), el('b', { text: sureYaz(k.sure) }), el('small', { text: `dakikada ${hiz(k.sure)} kelime · ${new Date(k.tarih).toLocaleDateString('tr-TR')}` }),
      el('div', { class: 'dugmeler', style: 'margin:4px 0 0' },
        el('button', { class: 'btn ikincil', type: 'button', onclick: () => { if (calma.oynuyor) oynatDurdur(); kayitSes.src = URL.createObjectURL(k.blob); kayitSes.play(); } }, ikon('play'), 'Dinle'),
        el('button', { class: 'btn ikincil tehlike', type: 'button', onclick: async () => { await kayitKoy(kayitAnahtar(oge), null); kayitPaneliCiz(oge); } }, ikon('trash'), 'Sil'))),
    el('div', { class: 'karsilastir' }, el('small', { text: 'Ahenk\'in okuması' }), el('b', { text: sureYaz(ahenkSure) }), el('small', { text: `dakikada ${hiz(ahenkSure)} kelime` }),
      el('button', { class: 'btn ikincil', type: 'button', onclick: () => { kayitSes.pause(); baslat([oge], 0, { devam: false }); } }, ikon('play'), 'Ahenk okusun')),
    el('div', { class: 'kayit-not', text: Math.abs(fark) < ahenkSure * 0.15 ? '👏 Ahenk ile neredeyse aynı hızda okudun!' : fark > 0 ? '🐢 Ahenk\'ten biraz yavaş okudun. Acele etmeden okumak da güzeldir!' : '🐇 Ahenk\'ten hızlı okudun! Noktalarda biraz durmayı dene.' }));
}
async function kayitBaslat() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { bildirim('Bu tarayıcı ses kaydını desteklemiyor', 4000); return; }
  try {
    kayit.akis = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch { bildirim('Mikrofon izni verilmedi. Tarayıcının adres çubuğundan mikrofona izin verin.', 5000); return; }
  if (calma.oynuyor) oynatDurdur();
  kayit.oge = acikOge;
  kayit.parcalar = [];
  kayit.kaydedici = new MediaRecorder(kayit.akis);
  kayit.kaydedici.ondataavailable = (e) => { if (e.data.size) kayit.parcalar.push(e.data); };
  kayit.kaydedici.onstop = async () => {
    const sure = (performance.now() - kayit.basla) / 1000;
    kayit.akis.getTracks().forEach((t) => t.stop());
    const blob = new Blob(kayit.parcalar, { type: kayit.kaydedici.mimeType || 'audio/webm' });
    if (sure > 2 && kayit.oge) {
      await kayitKoy(kayitAnahtar(kayit.oge), { blob, sure, tarih: Date.now() });
      durum.istat.kayit = (durum.istat.kayit || 0) + 1;
      profil.yaz('istat', durum.istat);
      rozetKontrol();
      bildirim('Kaydın saklandı! Şimdi Ahenk ile karşılaştır.');
      if (acikOge === kayit.oge) kayitPaneliCiz(kayit.oge);
    }
    kayit.kaydedici = null;
    kayitDugme();
  };
  kayit.basla = performance.now();
  kayit.kaydedici.start(1000);
  kayit.zaman = setInterval(kayitDugme, 500);
  kayitDugme();
}
function kayitDurdur() {
  clearInterval(kayit.zaman);
  if (kayit.kaydedici && kayit.kaydedici.state !== 'inactive') kayit.kaydedici.stop();
}
function kayitDugme() {
  const b = $('kayitBtn');
  const aktif = !!kayit.kaydedici;
  b.classList.toggle('kaydediyor', aktif);
  b.querySelector('span').textContent = aktif ? `Bitir · ${sureYaz((performance.now() - kayit.basla) / 1000)}` : 'Ben okuyayım';
  b.querySelector('use').setAttribute('href', aktif ? '#i-stop' : '#i-rec');
}
$('kayitBtn').addEventListener('click', () => { if (kayit.kaydedici) kayitDurdur(); else kayitBaslat(); });

// ---------------------------------------------------------------- fon sesi
function fonSimgeCiz() { const t = FON_TURLERI.find((x) => x[0] === fon.tur) || FON_TURLERI[0]; $('fonSimge').textContent = t[2]; $('fonBtn').classList.toggle('aktif', fon.tur !== 'kapali'); $('fonBtn').title = `Fon sesi: ${t[1]}`; }
fon.sec(depoOku('sk-fon', 'kapali'));
fonSimgeCiz();
$('fonBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  menuAc($('fonMenu'), e.currentTarget, [el('div', { class: 'menu-bas', text: 'Fon sesi (hafif, arkada)' }),
    ...FON_TURLERI.map(([k, ad, s]) => el('button', { type: 'button', role: 'menuitemradio', 'aria-checked': String(k === fon.tur), onclick: () => {
      fon.kilidiAc(); fon.sec(k); depoYaz('sk-fon', k); fonSimgeCiz(); fon.esle(calma.oynuyor); $('fonMenu').hidden = true;
      if (k !== 'kapali' && !calma.oynuyor) bildirim(`${s} ${ad}: dinlemeye başlayınca çalar`);
    } }, el('span', { text: `${s}  ${ad}` })))]);
});

// ---------------------------------------------------------------- ayarlar: karakter sesleri, İngilizce
$('ayarKarakter').value = String(depoOku('sk-karakter', 1));
$('ayarKarakter').addEventListener('change', (e) => { depoYaz('sk-karakter', Number(e.target.value)); bildirim(Number(e.target.value) ? '🎭 Konuşmalar duygulu tonda okunacak' : 'Karakter sesleri kapatıldı'); });
$('ayarIngTr').value = String(depoOku('sk-ingtr', 1));
$('ayarIngTr').addEventListener('change', (e) => { depoYaz('sk-ingtr', Number(e.target.value)); });

// ---------------------------------------------------------------- olay günlüğü (veli mesajı için)
function olayEkle(tur, id, ek = {}) {
  const l = durum.istat.olaylar || (durum.istat.olaylar = []);
  l.push({ t: Date.now(), tur, id, ...ek });
  if (l.length > 400) l.splice(0, l.length - 400);
  profil.yaz('istat', durum.istat);
}

// ---------------------------------------------------------------- paylaşma
function siteAdresi() { return location.href.split('#')[0].replace(/index\.html$/, ''); }
function paylasAc({ baslik, metin, url, not = '' }) {
  const tam = `${metin}${url ? `\n${url}` : ''}`;
  $('paylasMetin').value = tam;
  $('paylasNot').textContent = not;
  $('paylasNot').hidden = !not;
  $('paylasWp').href = `https://wa.me/?text=${encodeURIComponent(tam)}`;
  $('paylasTg').href = `https://t.me/share/url?url=${encodeURIComponent(url || siteAdresi())}&text=${encodeURIComponent(metin)}`;
  $('paylasPosta').href = `mailto:?subject=${encodeURIComponent(baslik)}&body=${encodeURIComponent(tam)}`;
  $('paylasCihaz').hidden = !navigator.share;
  $('paylasCihaz').onclick = () => navigator.share({ title: baslik, text: metin, url: url || undefined }).catch(() => {});
  $('paylasPencere').showModal();
}
$('paylasKopya').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('paylasMetin').value); } catch { $('paylasMetin').select(); document.execCommand('copy'); }
  bildirim('Kopyalandı');
});
async function hikayePaylas(oge) {
  let ozet = '';
  try { const { cumleler } = await bolumleriAl(oge); ozet = cumleler.slice(0, 2).join(' '); } catch { /* */ }
  if (ozet.length > 180) ozet = `${ozet.slice(0, 177)}…`;
  const yerel = location.protocol === 'file:';
  const cihazda = oge.kaynak === 'kullanici' || oge.kaynak === 'klasor';
  const url = yerel ? '' : `${siteAdresi()}#hikaye/${encodeURIComponent(oge.id)}`;
  const not = yerel ? 'Uygulama bilgisayardan açıldığı için bağlantı eklenemedi; GitHub adresinden açarsanız dinleme bağlantısı da eklenir.'
    : cihazda ? 'Bu hikâye yalnızca bu cihazda kayıtlı. Bağlantı uygulamayı açar ama hikâyeyi göstermez; herkesin görmesi için hikâyeyi şifreyle “Eklenenler”e kaydedin.' : '';
  paylasAc({ baslik: oge.baslik, metin: `📖 ${oge.baslik}${ozet ? `\n“${ozet}”` : ''}\n🎧 Sesli Kitaplık’ta dinle:`, url, not });
}
$('okPaylas').addEventListener('click', () => { if (acikOge) hikayePaylas(acikOge); });
$('uygulamaPaylas').addEventListener('click', () => paylasAc({ baslik: 'Sesli Kitaplık', metin: '🎧 Sesli Kitaplık: çocuklar için Türkçe sesli hikâyeler, masallar, sorular ve etkinlikler. Ücretsiz, reklamsız:', url: location.protocol === 'file:' ? '' : siteAdresi() }));
// Paylaşılan bağlantı (#hikaye/<id>) hikâyeyi doğrudan açar. Açılışta hash, sekme seçilmeden önce saklanır;
// eklenen hikâyeler internetten sonradan geldiği için bulunamazsa liste yüklenince tekrar denenir.
let bekleyenBag = location.hash;
function derinBag() {
  const h = bekleyenBag || location.hash;
  const m = h.match(/^#hikaye\/(.+)$/);
  if (!m) { bekleyenBag = ''; return; }
  const oge = ogeBul(decodeURIComponent(m[1]));
  if (oge) { bekleyenBag = ''; sekmeAc('kitaplik'); okuyucuAc(oge); }
}
addEventListener('hashchange', () => { bekleyenBag = ''; derinBag(); });

// ---------------------------------------------------------------- okuma ekranı menüleri
$('okEtkinlik').addEventListener('click', (e) => {
  e.stopPropagation();
  const oge = acikOge;
  if (!oge) return;
  const soruVar = sorularAl(oge).length > 0;
  menuAc($('okMenu'), e.currentTarget, [el('div', { class: 'menu-bas', text: 'Etkinlikler' }),
    el('button', { type: 'button', disabled: !soruVar, onclick: () => { $('okMenu').hidden = true; soruBaslat(oge, false); } }, el('span', { text: soruVar ? '🧠  Soruları çöz' : '🧠  Bu hikâyede soru yok' })),
    el('button', { type: 'button', onclick: () => { $('okMenu').hidden = true; siraBaslat(oge); } }, el('span', { text: '🧩  Olayları sırala' })),
    oge.dil === 'en' ? el('button', { type: 'button', onclick: () => { $('okMenu').hidden = true; kelimeKartiAc(oge); } }, el('span', { text: '📒  Kelimelerim' })) : null,
    el('button', { type: 'button', onclick: () => { $('okMenu').hidden = true; $('kayitBtn').scrollIntoView({ block: 'center', behavior: 'smooth' }); $('kayitBtn').focus(); } }, el('span', { text: '🎙️  Ben okuyayım' }))]);
});
$('okDiger').addEventListener('click', (e) => {
  e.stopPropagation();
  const s = [el('div', { class: 'menu-bas', text: 'Diğer' }),
    el('button', { type: 'button', onclick: () => { $('okMenu').hidden = true; $('okIndir').click(); } }, el('span', { text: '⬇️  Sesi indir (WAV)' })),
    el('button', { type: 'button', onclick: () => { $('okMenu').hidden = true; $('okTam').click(); } }, el('span', { text: '⛶  Tam ekran' }))];
  if (!$('okOrijinal').hidden) s.push(el('a', { href: $('okOrijinal').href, target: '_blank', rel: 'noopener', onclick: () => { $('okMenu').hidden = true; } }, el('span', { text: '📄  Orijinal dosya' })));
  if (!$('okDuzenle').hidden) s.push(el('button', { type: 'button', onclick: () => { $('okMenu').hidden = true; $('okDuzenle').click(); } }, el('span', { text: '✏️  Düzenle' })),
    el('button', { type: 'button', class: 'tehlike', onclick: () => { $('okMenu').hidden = true; $('okSil').click(); } }, el('span', { text: '🗑️  Sil' })));
  menuAc($('okMenu'), e.currentTarget, s);
});

// ---------------------------------------------------------------- olayları sırala
const SIRA_EMOJI = [[/keçi|kuzu|koyun/, '🐐'], [/kedi/, '🐱'], [/köpek/, '🐶'], [/kuş|martı|leylek|serçe/, '🐦'], [/aslan/, '🦁'], [/tavşan/, '🐰'], [/tilki/, '🦊'], [/ayı/, '🐻'], [/balık|deniz|dalga/, '🌊'],
  [/ağaç|orman|yaprak/, '🌳'], [/çiçek|bahçe/, '🌸'], [/yağmur|bulut|sis/, '🌧️'], [/güneş|sabah/, '☀️'], [/gece|ay |yıldız|uyu/, '🌙'], [/kar|kış/, '❄️'], [/ev|kapı|oda/, '🏠'], [/okul|öğretmen|ders/, '🏫'],
  [/kitap|oku/, '📖'], [/müzik|şarkı|çal|tulum|saz/, '🎵'], [/yemek|ekmek|pasta|elma|meyve/, '🍎'], [/gül|sevin|mutlu|neşe/, '😄'], [/ağla|üzül|kork/, '😢'], [/koş|yol|yürü/, '🏃'], [/bayrak|cumhuriyet|atatürk/, '🇹🇷'],
  [/uçurtma|rüzgâr|rüzgar/, '🪁'], [/vapur|gemi|tekne/, '⛴️'], [/dağ|yayla/, '⛰️'], [/hediye|bayram|kutla/, '🎉'], [/düşün|fikir|anla/, '💡'], [/arkadaş|birlikte|yardım/, '🤝']];
const SIRA_YEDEK = ['🌱', '⭐', '🎈', '🔆'];
const sira = { oge: null, kartlar: [], bitti: false };
async function siraBaslat(oge) {
  const { cumleler } = await bolumleriAl(oge);
  const uygun = cumleler.map((m, i) => ({ m, i })).filter((x) => x.m.length > 18 && x.m.length < 190);
  const havuz = uygun.length >= 4 ? uygun : cumleler.map((m, i) => ({ m, i }));
  if (havuz.length < 4) { bildirim('Bu hikâye sıralama için çok kısa'); return; }
  const sec = [0, 1, 2, 3].map((k) => havuz[Math.min(havuz.length - 1, Math.round((k * (havuz.length - 1)) / 3))]);
  sira.oge = oge; sira.bitti = false;
  sira.kartlar = sec.map((x, k) => {
    const kucuk = x.m.toLocaleLowerCase('tr');
    const em = (SIRA_EMOJI.find(([r]) => r.test(kucuk)) || [null, SIRA_YEDEK[k]])[1];
    const temiz = x.m.replace(/["“”«»]/g, '').trim();
    return { dogruSira: k, metin: temiz.length > 120 ? `${temiz.slice(0, 117)}…` : temiz, em };
  });
  do { sira.kartlar.sort(() => Math.random() - 0.5); } while (sira.kartlar.every((c, i) => c.dogruSira === i));
  $('siraBaslik').textContent = `Olayları sırala · ${oge.baslik}`;
  $('siraSonuc').textContent = '';
  $('siraKontrol').textContent = 'Kontrol et';
  siraCiz();
  if (!$('siraPencere').open) $('siraPencere').showModal();
}
function siraTasi(i, j) {
  if (j < 0 || j >= sira.kartlar.length || sira.bitti) return;
  const [c] = sira.kartlar.splice(i, 1);
  sira.kartlar.splice(j, 0, c);
  for (const k of sira.kartlar) delete k.durum;
  siraCiz();
}
function siraCiz() {
  $('siraListe').replaceChildren(...sira.kartlar.map((c, i) => {
    const li = el('li', { class: `sira-kart${c.durum ? ` ${c.durum}` : ''}`, 'data-i': String(i) },
      el('span', { class: 'sira-no', text: String(i + 1) }), el('span', { class: 'sira-em', text: c.em }), el('span', { class: 'sira-metin', text: c.metin }),
      el('span', { class: 'sira-oklar' },
        el('button', { class: 'ikon-btn', type: 'button', 'aria-label': 'Yukarı taşı', disabled: i === 0 || sira.bitti, onclick: () => siraTasi(i, i - 1), text: '▲' }),
        el('button', { class: 'ikon-btn', type: 'button', 'aria-label': 'Aşağı taşı', disabled: i === sira.kartlar.length - 1 || sira.bitti, onclick: () => siraTasi(i, i + 1), text: '▼' })));
    li.addEventListener('pointerdown', (e) => siraSurukle(e, li, i));
    return li;
  }));
}
function siraSurukle(e, li, i) {
  if (sira.bitti || e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const liste = $('siraListe');
  const baslaY = e.clientY;
  let hedef = i, hareket = false;
  const kartlar = [...liste.children];
  const ortalar = kartlar.map((k) => { const r = k.getBoundingClientRect(); return r.top + r.height / 2; });
  li.setPointerCapture(e.pointerId);
  const tasi = (ev) => {
    const dy = ev.clientY - baslaY;
    if (!hareket && Math.abs(dy) < 6) return;
    hareket = true;
    ev.preventDefault();
    li.classList.add('tasiniyor');
    li.style.transform = `translateY(${dy}px)`;
    const y = ortalar[i] + dy;
    hedef = ortalar.reduce((en, o, k) => (Math.abs(o - y) < Math.abs(ortalar[en] - y) ? k : en), 0);
    kartlar.forEach((k, n) => k.classList.toggle('hedef', n === hedef && n !== i));
  };
  const birak = () => {
    li.removeEventListener('pointermove', tasi);
    li.removeEventListener('pointerup', birak);
    li.removeEventListener('pointercancel', birak);
    if (hareket) siraTasi(i, hedef);
  };
  li.addEventListener('pointermove', tasi);
  li.addEventListener('pointerup', birak);
  li.addEventListener('pointercancel', birak);
}
$('siraKontrol').addEventListener('click', () => {
  if (sira.bitti) { siraBaslat(sira.oge); return; }
  let d = 0;
  sira.kartlar.forEach((c, i) => { c.durum = c.dogruSira === i ? 'dogru' : 'yanlis'; if (c.durum === 'dogru') d++; });
  const n = sira.kartlar.length;
  const tam = d === n;
  if (tam || d === 0) { sira.bitti = true; }
  siraCiz();
  if (tam) {
    durum.istat.yildiz = (durum.istat.yildiz || 0) + 2;
    durum.istat.sirala = (durum.istat.sirala || 0) + 1;
    olayEkle('sira', sira.oge.id, { d, n });
    rozetKontrol(); panoCiz();
    $('siraSonuc').textContent = '⭐⭐ Harika! Olayları doğru sıraya koydun.';
    $('siraKontrol').textContent = 'Yeniden karıştır';
    soruOku('Harika! Olayları doğru sıraya koydun.');
  } else {
    $('siraSonuc').textContent = `${n} karttan ${d} tanesi doğru yerde. Kırmızı kartların yerini değiştirip tekrar dene!`;
    if (d === 0) { sira.bitti = false; }
    if (!durum.istat._siraDeneme) olayEkle('sira', sira.oge.id, { d, n });
  }
});
$('siraPencere').addEventListener('click', (e) => { if (e.target.closest('[data-kapat]')) $('siraPencere').close(); });

// ---------------------------------------------------------------- veli mesajı
function haftalikOzet(pid) {
  const ist = pid === profil.aktifId() ? durum.istat : depoOku(`sk-${pid}-istat`, null) || {};
  const gunler = ist.gunler || {};
  const sinir = Date.now() - 7 * 86400000;
  let sn = 0, gunSay = 0;
  for (let k = 0; k < 7; k++) { const d = new Date(Date.now() - k * 86400000); const s = gunler[bugunAnahtar(d)] || 0; sn += s; if (s > 30) gunSay++; }
  const olay = (ist.olaylar || []).filter((o) => o.t >= sinir);
  const biten = [...new Set(olay.filter((o) => o.tur === 'bitti').map((o) => o.id))].map((id) => ogeBul(id)?.baslik).filter(Boolean);
  const sorular = olay.filter((o) => o.tur === 'soru');
  const sd = sorular.reduce((a, o) => a + o.d, 0), sn2 = sorular.reduce((a, o) => a + o.n, 0);
  const siralar = olay.filter((o) => o.tur === 'sira' && o.d === o.n).length;
  return { dk: Math.round(sn / 60), gunSay, biten, sd, sn: sn2, siralar, yildiz: ist.yildiz || 0 };
}
function veliAc(p) {
  const o = haftalikOzet(p.id);
  const satirlar = [`Merhaba 🌼`, `${p.ad === 'Ben' ? 'Çocuğumuz' : p.ad} bu hafta Sesli Kitaplık’ta:`, '',
    `🎧 ${o.dk} dakika dinledi (${o.gunSay} gün)`,
    o.biten.length ? `📚 ${o.biten.length} hikâye bitirdi: ${o.biten.slice(0, 6).join(', ')}${o.biten.length > 6 ? '…' : ''}` : '📚 Bu hafta biten hikâye yok',
    o.sn ? `🧠 Sorularda ${o.sn} sorudan ${o.sd} doğru` : null,
    o.siralar ? `🧩 ${o.siralar} kez olayları doğru sıraladı` : null,
    `⭐ Toplam yıldız: ${o.yildiz}`, '',
    o.dk < 20 ? 'Evde birlikte kısa bir hikâye dinlemeniz okuma alışkanlığına çok iyi gelir.' : 'Emeği için tebrik ederiz! Evde dinlediği hikâyeyi size anlatmasını isteyebilirsiniz.',
    location.protocol === 'file:' ? null : `\n🔗 ${siteAdresi()}`].filter((x) => x !== null);
  $('veliBaslik').textContent = `Veli mesajı · ${p.ad}`;
  $('veliMetin').value = satirlar.join('\n');
  const guncelle = () => { $('veliWp').href = `https://wa.me/?text=${encodeURIComponent($('veliMetin').value)}`; };
  $('veliMetin').oninput = guncelle;
  guncelle();
  $('veliPencere').showModal();
}
$('veliKopya').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('veliMetin').value); } catch { $('veliMetin').select(); document.execCommand('copy'); }
  bildirim('Mesaj kopyalandı');
});
for (const id of ['veliPencere', 'paylasPencere']) $(id).addEventListener('click', (e) => { if (e.target === $(id) || e.target.closest('[data-kapat]')) $(id).close(); });

// ---------------------------------------------------------------- yöre haritası (şematik)
const YORE_SEKIL = {
  marmara: 'M40,120 L120,70 L215,75 L250,110 L235,175 L170,190 L95,200 L45,175 Z',
  karadeniz: 'M250,110 L215,75 L330,40 L470,30 L620,28 L760,40 L860,70 L840,130 L700,140 L560,150 L420,150 L300,160 L235,175 Z',
  ege: 'M45,175 L95,200 L170,190 L235,175 L250,250 L215,320 L150,360 L80,350 L50,290 L30,230 Z',
  icanadolu: 'M235,175 L300,160 L420,150 L560,150 L580,230 L520,300 L400,310 L300,300 L250,250 Z',
  akdeniz: 'M150,360 L215,320 L250,250 L300,300 L400,310 L520,300 L580,330 L540,400 L430,395 L330,380 L240,410 L170,395 Z',
  doguanadolu: 'M560,150 L700,140 L840,130 L960,150 L975,230 L930,300 L790,300 L700,280 L620,270 L580,230 Z',
  guneydogu: 'M580,230 L620,270 L700,280 L790,300 L930,300 L880,350 L760,370 L640,365 L580,330 L520,300 Z',
};
const YORE_MERKEZ = { marmara: [140, 140], karadeniz: [560, 95], ege: [140, 270], icanadolu: [410, 230], akdeniz: [380, 350], doguanadolu: [780, 215], guneydogu: [730, 330] };
function yoreSvg(secili, { tikla = null, mini = false } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 1000 440');
  svg.setAttribute('class', `yore-svg${mini ? ' mini' : ''}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Türkiye bölgeleri haritası');
  const sayi = {};
  for (const h of tumHikayeler()) if (h.yore) sayi[h.yore] = (sayi[h.yore] || 0) + 1;
  for (const [k, d] of Object.entries(YORE_SEKIL)) {
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', `bolge${k === secili ? ' secili' : ''}${sayi[k] ? '' : ' bos'}`);
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    g.append(p);
    if (!mini || k === secili) {
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', YORE_MERKEZ[k][0]); t.setAttribute('y', YORE_MERKEZ[k][1]);
      t.textContent = BOLGELER[k];
      g.append(t);
    }
    if (tikla) {
      g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `${BOLGELER[k]} (${sayi[k] || 0} masal)`);
      g.addEventListener('click', () => tikla(k));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tikla(k); } });
    }
    svg.append(g);
  }
  const sec = svg.querySelector('.bolge.secili');
  if (sec) svg.append(sec); // seçili bölgenin kenarı üstte kalsın
  return svg;
}
function yoreCiz() {
  const goster = durum.kategori === 'Yöresel Masal';
  $('yoreKutu').hidden = !goster;
  if (!goster) { durum.yore = null; return; }
  const secili = durum.yore;
  $('yoreHarita').replaceChildren(yoreSvg(secili, { tikla: (k) => { durum.yore = durum.yore === k ? null : k; kitaplikCiz(); } }),
    el('p', { class: 'alt kucuk', text: secili ? `${BOLGELER[secili]} masalları gösteriliyor · tümünü görmek için bölgeye tekrar dokun` : 'Bir bölgeye dokun, o yörenin masalı gelsin.' }));
}

// ---------------------------------------------------------------- belirli gün kartı
function gunKartiCiz() {
  const bugun = new Date();
  const yil = bugun.getFullYear();
  const tarih = (aagg, y) => { const [a, g] = aagg.split('-').map(Number); return new Date(y, a - 1, g); };
  const sifir = new Date(yil, bugun.getMonth(), bugun.getDate());
  let bulunan = null;
  for (const h of tumHikayeler().filter((x) => x.gun)) {
    for (const y of [yil, yil + 1]) {
      const bas = tarih(h.gun.bas, y), son = tarih(h.gun.son, y);
      if (sifir >= bas && sifir <= son) { bulunan = { h, kip: 'bugun', fark: 0 }; break; }
      const fark = Math.round((bas - sifir) / 86400000);
      if (fark > 0 && fark <= 10 && (!bulunan || (bulunan.kip !== 'bugun' && fark < bulunan.fark))) bulunan = { h, kip: 'yakin', fark };
    }
    if (bulunan?.kip === 'bugun') break;
  }
  const k = $('gunKarti');
  if (!bulunan) { k.hidden = true; return; }
  const { h, kip, fark } = bulunan;
  k.hidden = false;
  k.className = `gun-karti kutu ${kip}`;
  k.replaceChildren(el('div', { class: 'gun-kapak', style: `--kc:${kapakRengi(h)}`, html: cizim(cizimAdi(h)) }),
    el('div', { class: 'gun-govde' },
      el('span', { class: 'etiket', text: kip === 'bugun' ? `🎉 Bugün: ${h.gun.ad}` : `📅 ${fark} gün sonra: ${h.gun.ad}` }),
      el('strong', { text: h.baslik }),
      el('small', { text: kip === 'bugun' ? 'Bu özel güne özel bir hikâye seni bekliyor.' : 'Özel gün yaklaşıyor, hikâyesini şimdiden dinleyebilirsin.' })),
    el('div', { class: 'gun-dugmeler' },
      el('button', { class: 'btn ikincil', type: 'button', onclick: () => okuyucuAc(h) }, 'Oku'),
      el('button', { class: 'btn birincil', type: 'button', onclick: () => ogeOynatDurdur(h, [h], 0) }, ikon('play'), 'Dinle')));
}

// ---------------------------------------------------------------- hareket tercihleri
const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- kitap açılma geçişi
// Raftaki kapak ekranın ortasına gelir, kapağı açılır gibi döner, ardından okuma sayfası gelir.
function kitapAcilis(kapakEl) {
  if (azHareket() || !kapakEl?.getBoundingClientRect) return Promise.resolve();
  const r = kapakEl.getBoundingClientRect();
  if (!r.width) return Promise.resolve();
  const w = Math.min(300, innerWidth * 0.62), h = w * 1.3;
  const hedefX = innerWidth / 2 - w / 2, hedefY = innerHeight / 2 - h / 2;
  const kap = el('div', { class: 'kitap-ucus', style: `left:${hedefX}px;top:${hedefY}px;width:${w}px;height:${h}px;--kc:${getComputedStyle(kapakEl).getPropertyValue('--kc')}` },
    el('div', { class: 'ucus-ic' }, el('i'), el('i'), el('i')),
    el('div', { class: 'ucus-kapak', html: kapakEl.innerHTML }));
  document.body.append(kap);
  const sx = r.width / w, sy = r.height / h;
  const bas = `translate(${r.left - hedefX}px, ${r.top - hedefY}px) scale(${sx}, ${sy})`;
  return new Promise((coz) => {
    const a1 = kap.animate([{ transform: bas, opacity: 0.9 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
    a1.onfinish = () => {
      const a2 = kap.querySelector('.ucus-kapak').animate([{ transform: 'perspective(1200px) rotateY(0deg)' }, { transform: 'perspective(1200px) rotateY(-165deg)' }], { duration: 480, easing: 'ease-in-out', fill: 'both' });
      a2.onfinish = () => {
        coz();
        kap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'both' }).onfinish = () => kap.remove();
      };
    };
    setTimeout(() => { coz(); kap.remove(); }, 2000); // güvenlik
  });
}

// ---------------------------------------------------------------- konfeti ve Pıtır
const KONFETI_RENK = ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#cc5de8', '#ff922b'];
function konfeti(adet = 70) {
  if (azHareket()) return;
  const alan = $('konfetiAlan');
  for (let i = 0; i < adet; i++) {
    const p = el('i', { style: `left:${Math.random() * 100}%;background:${KONFETI_RENK[i % KONFETI_RENK.length]};--x:${(Math.random() - 0.5) * 220}px;--d:${1.6 + Math.random() * 1.6}s;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 0.4}s;${Math.random() > 0.5 ? 'border-radius:50%;' : ''}` });
    alan.append(p);
    setTimeout(() => p.remove(), 3800);
  }
}
function maskotDans() {
  for (const m of [$('maskot'), $('pitirPop')]) {
    if (!m) continue;
    m.classList.remove('dans'); void m.offsetWidth; m.classList.add('dans');
    setTimeout(() => m.classList.remove('dans'), 2600);
  }
}
let pitirZaman = 0;
function pitirSoyle(metin, dugmeler = [], { dans = false, sure = 10000, ekstra = null } = {}) {
  const pop = $('pitirPop');
  clearTimeout(pitirZaman);
  const kapat = () => { pop.classList.remove('acik'); setTimeout(() => { if (!pop.classList.contains('acik')) pop.hidden = true; }, 300); };
  pop.replaceChildren(
    el('div', { class: 'pitir-mini', html: maskotSvg(profil.oku('giysi', [])) }),
    el('div', { class: 'pitir-balon' },
      el('button', { class: 'pitir-kapat', type: 'button', 'aria-label': 'Kapat', onclick: kapat, text: '×' }),
      el('p', { text: metin }),
      ekstra,
      dugmeler.length ? el('div', { class: 'pitir-dugmeler' }, ...dugmeler.map(([ad, fn], i) => el('button', { class: `btn ${i === 0 ? 'birincil' : 'ikincil'}`, type: 'button', onclick: () => { kapat(); fn?.(); } }, ad))) : null));
  pop.hidden = false;
  requestAnimationFrame(() => pop.classList.add('acik'));
  if (dans) { konfeti(); maskotDans(); }
  pitirZaman = setTimeout(kapat, sure);
}
function hikayeBittiKutla(oge) {
  const soruVar = sorularAl(oge).length > 0;
  if (oge.dil === 'en') {
    konfeti(); maskotDans();
    kelimeKartiAc(oge, true);
    return;
  }
  const ekstra = begeniOylanabilir(oge) ? el('div', { class: 'pitir-begeni' }, el('span', { text: 'Beğendin mi?' }), begeniDugmeleri(oge)) : null;
  if (soruVar) pitirSoyle('Harika dinledin! 🎉 Bu hikâyenin sorularını çözmek ister misin?', [['🧠 Soruları çöz', () => soruBaslat(oge, false)], ['🧩 Olayları sırala', () => siraBaslat(oge)], ['Sonra', null]], { dans: true, sure: 15000, ekstra });
  else pitirSoyle('Hikâye bitti, harika dinledin! 🎉 İstersen olayları sıralayalım mı?', [['🧩 Olayları sırala', () => siraBaslat(oge)], ['Sonra', null]], { dans: true, sure: 12000, ekstra });
}
// Ana sayfada Pıtır'ın konuşma balonu: kısa ipuçları
const PITIR_IPUCLARI = [
  'Bir hikâye bitince sorularını çözersen yıldız kazanırsın ⭐',
  'Okuma ekranında bir cümleye dokunursan oradan okurum.',
  'Yıldız toplayınca dolabımda yeni giysiler açılıyor. Bana dokun!',
  'Kitaplıkta “Yöresel Masal”a dokun, Türkiye haritası çıksın 🗺️',
  'İngilizce hikâyelerde bir kelimeye dokunursan anlamını söylerim.',
  'Hikâyeyi sen de oku: “Ben okuyayım” düğmesiyle sesini kaydet 🎙️',
  'Oynatıcıdaki 🎵 düğmesiyle yağmur ya da orman sesi açabilirsin.',
];
let ipucuSira = Math.floor(Math.random() * PITIR_IPUCLARI.length);
function maskotBalonGoster(metin) {
  const b = $('maskotBalon');
  b.textContent = metin || PITIR_IPUCLARI[ipucuSira++ % PITIR_IPUCLARI.length];
  b.hidden = false;
  b.classList.remove('gir'); void b.offsetWidth; b.classList.add('gir');
}
setInterval(() => { if (durum.sekme === 'anasayfa' && !document.hidden) maskotBalonGoster(); }, 18000);

// ---------------------------------------------------------------- günün saatine göre sahne
function vakitBul(saat) { return saat >= 5 && saat < 11 ? 'sabah' : saat >= 11 && saat < 17 ? 'oglen' : saat >= 17 && saat < 20 ? 'aksam' : 'gece'; }
const SAHNE = {
  sabah: '<svg viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice"><g class="isinlar"><path d="M320 150l0-110M320 150l78-78M320 150l-78-78M320 150l110 0M320 150l-110 0"/></g><circle class="gunes" cx="320" cy="150" r="46"/><path class="tepe" d="M150 200q90-60 180-20t120 0v20z"/></svg>',
  oglen: '<svg viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice"><circle class="gunes" cx="330" cy="58" r="34"/><g class="bulutlar"><path d="M210 80a18 18 0 0 1 30-14a22 22 0 0 1 40 6a14 14 0 0 1 2 28h-66a14 14 0 0 1-6-20z"/><path class="b2" d="M300 130a14 14 0 0 1 24-10a18 18 0 0 1 32 5a12 12 0 0 1 0 23h-52a11 11 0 0 1-4-18z"/></g></svg>',
  aksam: '<svg viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice"><circle class="gunes" cx="320" cy="170" r="54"/><path class="tepe" d="M120 200q100-50 200-15t120 0v15z"/><g class="kuslar"><path d="M220 60q8-8 16 0q8-8 16 0"/><path d="M260 84q6-6 12 0q6-6 12 0"/></g></svg>',
  gece: '<svg viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice"><path class="ay" d="M215 34a34 34 0 1 0 26 56a27 27 0 1 1-26-56z"/><g class="yildizlar"><circle cx="200" cy="40" r="2.5"/><circle cx="250" cy="90" r="2"/><circle cx="290" cy="30" r="3"/><circle cx="230" cy="150" r="2"/><circle cx="380" cy="150" r="2.5"/><circle cx="170" cy="110" r="2"/><circle cx="310" cy="130" r="2"/></g></svg>',
};
function vakitCiz(saat, ad) {
  const v = vakitBul(saat);
  const k = $('karsilama');
  if (k.dataset.vakit !== v) { k.dataset.vakit = v; $('vakitSahne').innerHTML = SAHNE[v]; }
  $('selam').textContent = `${{ sabah: 'Günaydın', oglen: 'İyi günler', aksam: 'İyi akşamlar', gece: 'İyi geceler' }[v]}${ad}!`;
  const uykuZamani = saat >= 20 || saat < 5;
  $('selamBaslik').textContent = uykuZamani ? 'Uyumadan önce bir masal dinleyelim mi?' : v === 'sabah' ? 'Güne güzel bir hikâyeyle başlayalım mı?' : 'Bugün hangi hikâyeyi dinleyelim?';
  const u = $('uykuModuBtn'), d = $('devamBtn');
  u.classList.toggle('birincil', uykuZamani); u.classList.toggle('ikincil', !uykuZamani); u.classList.toggle('one-cik', uykuZamani);
  d.classList.toggle('birincil', !uykuZamani); d.classList.toggle('ikincil', uykuZamani);
  if (uykuZamani && u.previousElementSibling) u.parentElement.prepend(u);
  if (!uykuZamani && d.previousElementSibling) d.parentElement.prepend(d);
}
setInterval(() => { if (durum.sekme === 'anasayfa' && !document.hidden) vakitCiz(new Date().getHours(), durum.ayar.ad ? `, ${durum.ayar.ad}` : ''); }, 60000);

// ---------------------------------------------------------------- hedef çiçeği
function cicekKutla() {
  const bugun = bugunAnahtar();
  if (profil.oku('cicek', '') === bugun) return;
  profil.yaz('cicek', bugun);
  setTimeout(() => pitirSoyle('Bugünkü dinleme hedefini tamamladın! Çiçeğin açtı 🌸', [], { dans: true, sure: 7000 }), 400);
}

// ---------------------------------------------------------------- ana ekrana ekle rehberi
let kurulumOlayi = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kurulumOlayi = e; $('hemenYukle').hidden = false; kurKartiCiz(); });
addEventListener('appinstalled', () => { kurulumOlayi = null; $('kurKarti').hidden = true; bildirim('Sesli Kitaplık ana ekrana eklendi 🎉'); });
const kuruluMu = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function cihazBul() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'pc';
}
const KURULUM_ADIMLARI = {
  android: ['Bu sayfayı <b>Chrome</b> ile açın.', 'Sağ üstteki <b>⋮</b> (üç nokta) menüsüne dokunun.', '<b>“Ana ekrana ekle”</b> ya da <b>“Uygulamayı yükle”</b> seçeneğine dokunun.', 'Çıkan pencerede <b>“Yükle”</b> ya da <b>“Ekle”</b>ye dokunun.', 'Ana ekranda <b>Kitaplık</b> simgesi belirir; oradan açın.'],
  ios: ['Bu sayfayı <b>Safari</b> ile açın.', 'Alttaki (iPad’de üstteki) <b>Paylaş</b> düğmesine dokunun: yukarı oklu kare <b>⬆︎</b>.', 'Listeyi aşağı kaydırıp <b>“Ana Ekrana Ekle”</b>yi seçin.', 'Sağ üstteki <b>“Ekle”</b>ye dokunun.', 'Ana ekranda <b>Kitaplık</b> simgesi belirir; oradan açın.'],
  pc: ['Bu sayfayı <b>Chrome</b> ya da <b>Edge</b> ile açın.', 'Adres çubuğunun sağındaki <b>yükle</b> simgesine (ekran ve ok) tıklayın.', 'Simge yoksa <b>⋮</b> menüsünden <b>“Yayınla, kaydet ve paylaş → Uygulama olarak yükle”</b> ya da <b>“Uygulamalar → Bu siteyi uygulama olarak yükle”</b>yi seçin.', '<b>“Yükle”</b>ye tıklayın; Sesli Kitaplık kendi penceresinde açılır ve masaüstüne kısayol eklenir.'],
};
function anaEkranAdimCiz(cihaz) {
  for (const b of document.querySelectorAll('#anaEkranSekme button')) b.setAttribute('aria-pressed', String(b.dataset.cihaz === cihaz));
  $('anaEkranAdimlar').replaceChildren(...KURULUM_ADIMLARI[cihaz].map((a) => el('li', { html: a })));
}
function anaEkranRehberiAc() {
  if (location.protocol === 'file:') bildirim('Ana ekrana eklemek için uygulamayı GitHub adresinden açın.', 5000);
  $('hemenYukle').hidden = !kurulumOlayi;
  anaEkranAdimCiz(cihazBul());
  $('anaEkranPencere').showModal();
}
for (const b of document.querySelectorAll('#anaEkranSekme button')) b.addEventListener('click', () => anaEkranAdimCiz(b.dataset.cihaz));
$('hemenYukle').addEventListener('click', async () => {
  if (!kurulumOlayi) return;
  kurulumOlayi.prompt();
  try { await kurulumOlayi.userChoice; } catch { /* */ }
  kurulumOlayi = null; $('hemenYukle').hidden = true; $('anaEkranPencere').close();
});
function kurKartiCiz() {
  const goster = !kuruluMu() && location.protocol !== 'file:' && !depoOku('sk-kur-gizle', false) && (kurulumOlayi || matchMedia('(pointer: coarse)').matches);
  $('kurKarti').hidden = !goster;
}
$('kurKartiBtn').addEventListener('click', anaEkranRehberiAc);
$('kurKartiKapat').addEventListener('click', () => { depoYaz('sk-kur-gizle', true); $('kurKarti').hidden = true; });
$('anaEkranRehberBtn').addEventListener('click', anaEkranRehberiAc);
kurKartiCiz();

// ---------------------------------------------------------------- İngilizce kelime sözlüğü
const kelimeAnahtar = (w) => w.toLowerCase().replace(/[’`]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, '');
function kelimelereBol(cumle) {
  const parcalar = cumle.split(/(\s+)/);
  const sonuc = [];
  for (let i = 0; i < parcalar.length; i++) {
    const p = parcalar[i];
    if (/^\s+$/.test(p) || !p) { sonuc.push(p); continue; }
    // iki kelimelik kalıplar ("wakes up", "thank you", "good morning"…)
    const sonraki = parcalar[i + 2];
    const ikili = sonraki ? `${kelimeAnahtar(p)} ${kelimeAnahtar(sonraki)}` : '';
    if (ikili && SOZLUK[ikili] && !/[.,!?;:"”]$/.test(p)) {
      sonuc.push(kelimeSpan(`${p} ${sonraki}`, ikili));
      i += 2;
      continue;
    }
    const k = kelimeAnahtar(p);
    sonuc.push(SOZLUK[k] ? kelimeSpan(p, k) : p);
  }
  return sonuc;
}
function kelimeSpan(gorunen, anahtar) {
  // noktalama işaretlerini kelimenin dışında bırak
  const m = gorunen.match(/^([^A-Za-z']*)(.*?)([^A-Za-z']*)$/);
  const s = el('span', { class: 'kelime', tabindex: '0', role: 'button', 'data-k': anahtar, text: m[2], 'aria-label': `${m[2]}: anlamını göster` });
  s.addEventListener('click', (e) => { e.stopPropagation(); kelimeGoster(s, anahtar); });
  s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); kelimeGoster(s, anahtar); } });
  const f = document.createDocumentFragment();
  if (m[1]) f.append(m[1]);
  f.append(s);
  if (m[3]) f.append(m[3]);
  return f;
}
const kelimeSes = new Audio();
function ingSoyle(metin) {
  return new Promise((coz) => {
    const sy = window.speechSynthesis;
    if (!sy) return coz();
    sy.cancel();
    const u = new SpeechSynthesisUtterance(metin);
    const v = ingilizceSes();
    if (v) u.voice = v;
    u.lang = v?.lang || 'en-US';
    u.rate = 0.8;
    u.onend = u.onerror = () => coz();
    sy.speak(u);
    setTimeout(coz, 4000);
  });
}
async function kelimeSeslendir(anahtar) {
  const [anlam] = SOZLUK[anahtar] || [];
  await ingSoyle(anahtar.replace("o'clock", "o'clock"));
  if (!anlam || motor.durum !== 'hazir') return;
  try {
    const k = await seslendir(anlam.split(/[;(]/)[0].trim(), 95);
    if (calma.oynuyor) return;
    kelimeSes.src = k.url; kelimeSes.play().catch(() => {});
  } catch { /* */ }
}
function kelimeOgrenildi(id, anahtar) {
  const t = profil.oku('kelimeler', {});
  const l = t[id] || (t[id] = []);
  if (!l.includes(anahtar)) { l.push(anahtar); profil.yaz('kelimeler', t); }
}
function kelimeGoster(span, anahtar) {
  const [anlam, not] = SOZLUK[anahtar] || ['?'];
  if (calma.oynuyor) oynatDurdur();
  if (acikOge) kelimeOgrenildi(acikOge.id, anahtar);
  for (const x of document.querySelectorAll('.kelime.secili')) x.classList.remove('secili');
  span.classList.add('secili', 'bakildi');
  const b = $('kelimeBalon');
  b.replaceChildren(
    el('div', { class: 'kb-ust' }, el('strong', { text: span.textContent }), el('button', { class: 'ikon-btn', type: 'button', 'aria-label': 'Tekrar dinle', text: '🔊', onclick: (e) => { e.stopPropagation(); kelimeSeslendir(anahtar); } })),
    el('div', { class: 'kb-anlam', text: anlam }),
    not ? el('small', { text: not }) : null);
  b.hidden = false;
  const r = span.getBoundingClientRect();
  const bw = Math.min(280, innerWidth - 20);
  b.style.width = `${bw}px`;
  b.style.left = `${Math.max(10, Math.min(innerWidth - bw - 10, r.left + r.width / 2 - bw / 2))}px`;
  const ustte = r.top > 150;
  b.classList.toggle('alt-ok', !ustte);
  b.style.top = ustte ? `${r.top - 10}px` : `${r.bottom + 10}px`;
  b.style.transform = ustte ? 'translateY(-100%)' : 'none';
  kelimeSeslendir(anahtar);
}
function kelimeBalonKapat() {
  $('kelimeBalon').hidden = true;
  for (const x of document.querySelectorAll('.kelime.secili')) x.classList.remove('secili');
}
document.addEventListener('pointerdown', (e) => { if (!$('kelimeBalon').hidden && !e.target.closest('#kelimeBalon, .kelime')) kelimeBalonKapat(); }, true);
$('okuyucu').querySelector('.sayfa').addEventListener('scroll', () => { if (!$('kelimeBalon').hidden) kelimeBalonKapat(); }, { passive: true });
for (const s of document.querySelectorAll('.sol-sayfa, .sag-sayfa')) s.addEventListener('scroll', () => { if (!$('kelimeBalon').hidden) kelimeBalonKapat(); }, { passive: true });

let kelimeOge = null;
function kelimeKartiAc(oge, sonunda = false) {
  kelimeOge = oge;
  const dokunulan = profil.oku('kelimeler', {})[oge.id] || [];
  const anahtar = ANAHTAR_KELIMELER[oge.id] || [];
  const liste = [...new Set([...dokunulan, ...anahtar])].filter((k) => SOZLUK[k]);
  $('kelimeAlt').textContent = sonunda ? `Bravo! “${oge.baslik}” hikâyesini bitirdin. Bu kelimeleri öğrendin; 🔊 ile tekrar dinleyebilirsin.`
    : 'Hikâyedeki önemli kelimeler ve dokunduğun kelimeler. ⭐ işaretliler senin dokundukların.';
  $('kelimeListe').replaceChildren(...liste.map((k) => el('li', { class: `kelime-kart${dokunulan.includes(k) ? ' dokunulan' : ''}` },
    el('button', { class: 'kk-ses', type: 'button', 'aria-label': `${k} dinle`, text: '🔊', onclick: () => kelimeSeslendir(k) }),
    el('div', {}, el('strong', { text: k.replace(/^\w/, (c) => c.toUpperCase()) }), el('span', { text: SOZLUK[k][0] })),
    dokunulan.includes(k) ? el('em', { 'aria-label': 'Dokunduğun kelime', text: '⭐' }) : null)));
  $('kelimeSoru').hidden = !sorularAl(oge).length;
  const kb = $('kelimeBegeni');
  kb.hidden = !begeniOylanabilir(oge);
  if (!kb.hidden) kb.replaceChildren(el('span', { text: 'Bu hikâyeyi beğendin mi?' }), begeniDugmeleri(oge));
  if (!$('kelimePencere').open) $('kelimePencere').showModal();
  if (sonunda && motor.durum === 'hazir') soruOku('Bravo! Bu hikâyede öğrendiğin kelimelere bakalım.');
}
$('kelimeSoru').addEventListener('click', () => { const o = kelimeOge; $('kelimePencere').close(); if (o) soruBaslat(o, false); });
for (const id of ['kelimePencere', 'anaEkranPencere']) $(id).addEventListener('click', (e) => { if (e.target === $(id) || e.target.closest('[data-kapat]')) $(id).close(); });

// ---------------------------------------------------------------- beğeni (👍 / 👎)
// Oylar öğretmenin Google E-Tablosuna gider; adres GitHub'daki ogretmen.json'da (begeniAdres) durur.
const begeniOylanabilir = (oge) => !!oge && oge.tur === 'hikaye' && oge.kaynak !== 'kullanici';
function begeniCip(h) {
  if (!begeniOylanabilir(h)) return null;
  const { b } = sayilar(h.id);
  return b ? el('span', { class: `begeni-cip${oyum(h.id) === 1 ? ' benim' : ''}`, title: `${b} kişi beğendi`, text: ` · 👍 ${b}` }) : null;
}
function begeniDugmeleri(oge, kucuk = false) {
  const s = sayilar(oge.id), o = oyum(oge.id);
  const d = (yon, emoji, ad, sayi) => el('button', {
    class: `begeni-btn${o === yon ? ' secili' : ''}`, type: 'button', 'aria-pressed': String(o === yon), 'data-yon': String(yon), 'data-id': oge.id,
    title: o === yon ? `${ad} geri al` : ad, 'aria-label': `${ad} (${sayi})`,
    onclick: async (e) => {
      const btn = e.currentTarget;
      btn.classList.remove('zipla'); void btn.offsetWidth; btn.classList.add('zipla');
      const yeni = await oyVer(oge, yon);
      if (yeni === 1 && !azHareket()) kalpPatlat(btn);
    },
  }, el('span', { class: 'be-emoji', text: emoji }), el('b', { text: String(sayi) }));
  return el('div', { class: `begeni-dugmeler${kucuk ? ' kucuk' : ''}`, 'data-id': oge.id }, d(1, '👍', 'Beğendim', s.b), d(-1, '👎', 'Beğenmedim', s.d));
}
function kalpPatlat(btn) {
  const r = btn.getBoundingClientRect();
  for (let i = 0; i < 6; i++) {
    const k = el('i', { class: 'kalp-ucus', text: ['💛', '❤️', '💜', '💙', '💚', '🧡'][i], style: `left:${r.left + r.width / 2}px;top:${r.top}px;--x:${(Math.random() - 0.5) * 120}px;--d:${0.7 + Math.random() * 0.5}s` });
    document.body.append(k);
    setTimeout(() => k.remove(), 1400);
  }
}
function okBegeniCiz(oge) {
  const k = $('okBegeni');
  k.hidden = !begeniOylanabilir(oge);
  if (!k.hidden) k.replaceChildren(el('span', { class: 'begeni-soru', text: 'Bu hikâyeyi beğendin mi?' }), begeniDugmeleri(oge));
}
// sayılar değişince açık olan bütün düğmeleri ve listeleri tazele
begeni.degisti = () => {
  for (const g of document.querySelectorAll('.begeni-dugmeler')) {
    const id = g.dataset.id, s = sayilar(id), o = oyum(id);
    for (const b of g.querySelectorAll('.begeni-btn')) {
      const yon = Number(b.dataset.yon);
      b.classList.toggle('secili', o === yon);
      b.setAttribute('aria-pressed', String(o === yon));
      b.querySelector('b').textContent = String(yon === 1 ? s.b : s.d);
    }
  }
  if (durum.sekme === 'kitaplik' && !document.querySelector('#kitapIzgara:hover')) kitaplikCiz();
  if (durum.sekme === 'ogretmen') begeniTabloCiz();
};
$('siralaBegeni').addEventListener('click', () => { durum.siralaBegeni = !durum.siralaBegeni; kitaplikCiz(); });

function begeniTabloCiz() {
  const d = $('begeniDurum');
  if (!begeniAcik()) {
    d.className = 'yayin-durum';
    d.textContent = 'Beğeni sayacı kurulmadı. 👍 / 👎 düğmeleri görünür ama oylar şimdilik yalnızca cihazlarda bekler. “⚙️ Kurulum” ile Google E-Tablonuza bağlayınca toplanmaya başlar.';
    $('begeniTablo').tBodies[0].replaceChildren();
    $('begeniTablo').hidden = true;
    return;
  }
  d.className = 'yayin-durum acik';
  const hik = hikayelerHepsi().filter((h) => h.kaynak !== 'kullanici');
  const satirlar = hik.map((h) => ({ h, ...sayilar(h.id) })).filter((x) => x.b || x.d)
    .sort((a, b) => (b.b - b.d) - (a.b - a.d) || b.b - a.b);
  const toplamOy = satirlar.reduce((n, x) => n + x.b + x.d, 0);
  d.textContent = `✓ Beğeni sayacı açık · ${satirlar.length} hikâyeye toplam ${toplamOy} oy verildi.${begeni.sonYukleme ? ` Son güncelleme: ${new Date(begeni.sonYukleme).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}` : ''} Ayrıntılar Google E-Tablonuzdaki “Oylar” ve “Özet” sayfalarında.`;
  $('begeniTablo').hidden = !satirlar.length;
  $('begeniTablo').tBodies[0].replaceChildren(...satirlar.map((x, i) => el('tr', {},
    el('td', { text: i < 3 ? ['🥇', '🥈', '🥉'][i] : String(i + 1) }),
    el('td', {}, el('div', { class: 'begeni-hikaye' }, miniKapak(x.h), el('strong', { text: x.h.baslik }))),
    el('td', { text: String(x.b) }), el('td', { text: String(x.d) }), el('td', {}, el('b', { text: String(x.b - x.d) })))));
}
$('begeniYenile').addEventListener('click', async () => {
  if (!begeniAcik()) { begeniKurulumAc(); return; }
  const o = await ozetYukle();
  bildirim(o ? 'Beğeni sayıları güncellendi' : 'Sayılar alınamadı (internet bağlantısını kontrol edin)');
  begeniTabloCiz();
});
function begeniKurulumAc() {
  $('begeniAdres').value = begeni.adres || '';
  $('begeniHata').textContent = '';
  $('begeniKapat').hidden = !begeniAcik();
  $('begeniKurulum').showModal();
}
$('begeniKurBtn').addEventListener('click', async () => { if (await yayinGerekli('Beğeni ayarının')) begeniKurulumAc(); });
$('begeniKurulum').addEventListener('click', (e) => { if (e.target === $('begeniKurulum') || e.target.closest('[data-kapat]')) $('begeniKurulum').close(); });
$('begeniKodKopya').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(BEGENI_KODU); bildirim('Kod kopyalandı; Apps Script’e yapıştırın'); }
  catch {
    const t = el('textarea', { style: 'position:fixed;opacity:0' }); t.value = BEGENI_KODU; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
    bildirim('Kod kopyalandı');
  }
});
async function begeniAdresKaydet(adres) {
  mesgul(adres ? 'Beğeni ayarı kaydediliyor…' : 'Beğeni sayacı kapatılıyor…');
  try {
    const v = await yayin.ogretmenAyarGuncelle((x) => { if (adres) x.begeniAdres = adres; else delete x.begeniAdres; }, adres ? 'Sesli Kitaplık: beğeni sayacı bağlandı' : 'Sesli Kitaplık: beğeni sayacı kapatıldı');
    ogretmenAyarUygula(v);
    if (adres) await ozetYukle();
    return true;
  } finally { mesgul(null); }
}
$('begeniKaydet').addEventListener('click', async () => {
  const a = $('begeniAdres').value.trim();
  $('begeniHata').textContent = '';
  if (!adresGecerli(a)) { $('begeniHata').textContent = 'Adres https://script.google.com/macros/s/…/exec biçiminde olmalı.'; return; }
  $('begeniKaydet').disabled = true; $('begeniKaydet').textContent = 'Deneniyor…';
  try {
    await adresDene(a);
    await begeniAdresKaydet(a);
    $('begeniKurulum').close();
    bildirim('Beğeni sayacı açıldı! Hikâyelerin altında 👍 / 👎 düğmeleri görünüyor.', 5000);
  } catch (err) { $('begeniHata').textContent = err.message; }
  $('begeniKaydet').disabled = false; $('begeniKaydet').textContent = 'Dene ve kaydet';
});
$('begeniKapat').addEventListener('click', async () => {
  if (!confirm('Beğeni sayacı bütün cihazlarda kapatılsın mı? (E-Tablodaki oylar silinmez.)')) return;
  try { await begeniAdresKaydet(null); $('begeniKurulum').close(); bildirim('Beğeni sayacı kapatıldı'); } catch (err) { $('begeniHata').textContent = err.message; }
});
setInterval(() => { if (!document.hidden && begeniAcik()) ozetYukle(); }, 3 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && begeniAcik()) { kuyruguGonder(); if (Date.now() - begeni.sonYukleme > 60000) ozetYukle(); } });

// ---------------------------------------------------------------- mobil menü (telefonda sol menü gizli olduğu için)
function mobilMenuCiz() {
  const tahta = document.documentElement.dataset.tahta === '1';
  $('mmTahtaAnahtar').classList.toggle('acik', tahta);
  $('mmTahta').setAttribute('aria-pressed', String(tahta));
  $('mmTahtaAlt').textContent = tahta ? 'Açık · kapatmak için dokun' : 'Büyük yazı ve düğmeler';
  $('mmOgretmen').querySelector('b').textContent = document.body.classList.contains('ogretmen-acik') ? 'Öğretmen paneli (açık)' : 'Öğretmen paneli';
}
$('mobilMenuBtn').addEventListener('click', () => { mobilMenuCiz(); $('mobilMenu').showModal(); });
$('mobilMenu').addEventListener('click', (e) => { if (e.target === $('mobilMenu') || e.target.closest('[data-kapat]')) $('mobilMenu').close(); });
$('mmOgretmen').addEventListener('click', () => { $('mobilMenu').close(); $('ogretmenBtn').click(); });
$('mmTahta').addEventListener('click', () => { $('tahtaBtn').click(); mobilMenuCiz(); });
$('mmAnaEkran').addEventListener('click', () => { $('mobilMenu').close(); anaEkranRehberiAc(); });
$('mmPaylas').addEventListener('click', () => { $('mobilMenu').close(); $('uygulamaPaylas').click(); });

// ---------------------------------------------------------------- başlat
hizAyarla(calma.hiz);
temaUygula(durum.ayar.tema || document.documentElement.dataset.tema || 'gokkusagi');
profilCiz();
tahtaUygula(depoOku('sk-tahta', 0));
const ilkSekme = location.hash.slice(1);
sekmeAc(['anasayfa', 'kitaplik', 'podcast', 'sesler', 'temalar', 'uygulama'].includes(ilkSekme) ? ilkSekme : 'anasayfa');
if (profil.hepsi().length > 1 && !profil.secildiMi()) setTimeout(profilSecAc, 300);
hepsiniCiz();
cihazSesleriniYukle().then(hepsiniCiz);
klasorleriYukle();
derinBag();
eklenenleriYukle().then(derinBag);
hikayeSesDepo.anahtarlar().then((k) => { durum.yerelSes = new Set(k); hepsiniCiz(); });
setInterval(() => { if (!document.hidden) eklenenleriYukle(); }, 5 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) eklenenleriYukle(); });
modelDurumCiz();
motoruBaslat();
setTimeout(() => { if (navigator.onLine) navigator.serviceWorker?.controller?.postMessage({ type: 'onbellekYenile' }); }, 8000);
adresAyarla(depoOku('sk-ogretmen-son', null)?.begeniAdres || null);
kuyruguGonder();
setTimeout(() => maskotBalonGoster(`Merhaba${durum.ayar.ad ? ` ${durum.ayar.ad}` : ''}! Ben Pıtır. Hangi hikâyeyi dinlemek istersin?`), 1200);
window.__sk = { durum, calma, motor, ses };
