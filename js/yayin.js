// "Eklenenler": öğretmenin eklediği hikâyeleri GitHub deposundaki eklenenler/ klasörüne yazar,
// siteyi açan herkes en güncel listeyi görür.
//
// Güvenlik düzeni:
// - Yazmak için bir GitHub erişim anahtarı (fine-grained token, yalnız bu depo, Contents: Read and write) gerekir.
// - Anahtar, uygulama şifresiyle (varsayılan a1s2d3) AES-GCM ile şifrelenip eklenenler/ayar.json'a konur.
//   Şifreyi bilen, hangi cihazdan girerse girsin ekleme/düzenleme/silme yapabilir; bilmeyen yalnız okur.
// - Şifre zayıfsa şifreli anahtar tahminle çözülebilir; bu yüzden şifreyi değiştirmeniz önerilir.

const VARSAYILAN_SIFRE = 'a1s2d3';
const KLASOR = 'eklenenler';
const API = 'https://api.github.com';
const yerelOku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x ?? v; } catch { return v; } };
const yerelYaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };

// ---------------------------------------------------------------- depo bilgisi
export function depoBilgisi() {
  const kayitli = yerelOku('sk-depo', null);
  if (kayitli?.sahip && kayitli?.depo) return { dal: 'main', ...kayitli };
  const h = location.hostname;
  if (h.endsWith('.github.io')) {
    const sahip = h.split('.')[0];
    const ilk = location.pathname.split('/').filter(Boolean)[0];
    return { sahip, depo: ilk && !ilk.includes('.') ? ilk : h, dal: 'main' };
  }
  return null;
}
export function depoKaydet(b) { yerelYaz('sk-depo', b); }

// ---------------------------------------------------------------- yardımcılar
const b64 = {
  kodla(bayt) {
    let s = '';
    for (let i = 0; i < bayt.length; i += 0x8000) s += String.fromCharCode.apply(null, bayt.subarray(i, i + 0x8000));
    return btoa(s);
  },
  coz(t) { const s = atob(t); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; },
};
const utf8 = (t) => new TextEncoder().encode(t);

async function anahtarTuret(sifre, tuz, tekrar) {
  const temel = await crypto.subtle.importKey('raw', utf8(sifre), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: tuz, iterations: tekrar, hash: 'SHA-256' }, temel, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function sifrele(metin, sifre) {
  const tuz = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const tekrar = 400000;
  const k = await anahtarTuret(sifre, tuz, tekrar);
  const veri = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, utf8(metin)));
  return { tuz: b64.kodla(tuz), iv: b64.kodla(iv), tekrar, veri: b64.kodla(veri) };
}
async function coz(kutu, sifre) {
  const k = await anahtarTuret(sifre, b64.coz(kutu.tuz), kutu.tekrar);
  const d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64.coz(kutu.iv) }, k, b64.coz(kutu.veri));
  return new TextDecoder().decode(d);
}
async function ozet(t) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', utf8(`sesli-kitaplik:${t}`)));
  return Array.from(d, (x) => x.toString(16).padStart(2, '0')).join('');
}

export function kisaAd(baslik) {
  const m = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  return (baslik || 'hikaye').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => m[c])
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'hikaye';
}

// ---------------------------------------------------------------- okuma (herkes)
// Önce GitHub'daki en güncel hâl (raw, önbellek atlatılarak), olmazsa sitedeki kopya, o da yoksa gömülü liste.
async function hamOku(yol, tur = 'json') {
  const b = depoBilgisi();
  const adresler = [];
  if (b) adresler.push(`https://raw.githubusercontent.com/${b.sahip}/${b.depo}/${b.dal || 'main'}/${yol.split('/').map(encodeURIComponent).join('/')}?t=${Date.now()}`);
  if (location.protocol !== 'file:') adresler.push(`${yol}?t=${Date.now()}`);
  for (const a of adresler) {
    try {
      const r = await fetch(a, { cache: 'no-store' });
      if (r.ok) return tur === 'json' ? await r.json() : tur === 'blob' ? await r.blob() : await r.text();
    } catch { /* sıradaki */ }
  }
  return null;
}
export async function listeOku() {
  const l = await hamOku(`${KLASOR}/liste.json`);
  if (Array.isArray(l)) { yerelYaz('sk-eklenenler-son', l); return l; }
  return (window.SK_KLASOR && window.SK_KLASOR.eklenenler) || yerelOku('sk-eklenenler-son', []);
}
export async function metinOku(dosya) {
  const t = await hamOku(`${KLASOR}/${dosya}`, 'text');
  if (t !== null) { try { localStorage.setItem(`sk-eklenen-metin:${dosya}`, t); } catch { /* */ } return t; }
  const yedek = localStorage.getItem(`sk-eklenen-metin:${dosya}`);
  if (yedek !== null) return yedek;
  throw new Error('Hikâye metni alınamadı (internet bağlantısını kontrol edin).');
}
const ayarOku = () => hamOku(`${KLASOR}/ayar.json`);
// Öğretmenin bütün cihazlarda geçerli ayarları: gizlenen hikâyeler ve uygulamadaki hikâyelere yazılan sorular.
export async function ogretmenAyarOku() {
  const a = await hamOku(`${KLASOR}/ogretmen.json`);
  if (a && typeof a === 'object') { yerelYaz('sk-ogretmen-son', a); return a; }
  return yerelOku('sk-ogretmen-son', null);
}
// Hikâyeye eklenen ses kaydını (okuyan ses) getirir
const sesOnbellek = new Map();
export async function sesOku(dosya) {
  if (sesOnbellek.has(dosya)) return sesOnbellek.get(dosya);
  const b = await hamOku(`${KLASOR}/${dosya}`, 'blob');
  if (!b) throw new Error('Ses kaydı alınamadı (internet bağlantısını kontrol edin).');
  sesOnbellek.set(dosya, b);
  return b;
}
export function sesUzanti(blob, ad = '') {
  const m = ad.match(/\.(mp3|m4a|aac|ogg|oga|opus|wav|webm|flac)$/i);
  if (m) return m[1].toLowerCase();
  const t = blob.type || '';
  if (t.includes('webm')) return 'webm';
  if (t.includes('ogg')) return 'ogg';
  if (t.includes('mp4') || t.includes('m4a') || t.includes('aac')) return 'm4a';
  if (t.includes('mpeg') || t.includes('mp3')) return 'mp3';
  if (t.includes('wav')) return 'wav';
  return 'webm';
}

// ---------------------------------------------------------------- yetki
export const yetki = { acik: false, token: null, sifre: null, ayar: null };

// Şifreyi doğrular. Kurulum yapılmışsa şifreli anahtarı çözer.
export async function sifreDogrula(sifre) {
  const ayar = await ayarOku();
  if (ayar?.anahtar) {
    try {
      const token = await coz(ayar.anahtar, sifre);
      Object.assign(yetki, { acik: true, token, sifre, ayar });
      if (ayar.dal) depoKaydet({ ...depoBilgisi(), dal: ayar.dal });
      return true;
    } catch { return false; }
  }
  const yerel = yerelOku('sk-yerel-sifre', null);
  const dogru = yerel ? (await ozet(sifre)) === yerel : sifre === VARSAYILAN_SIFRE;
  if (dogru) Object.assign(yetki, { acik: true, token: null, sifre, ayar: null });
  return dogru;
}
export const yayinHazir = () => !!(yetki.acik && yetki.token && depoBilgisi());

// ---------------------------------------------------------------- GitHub API (yazma)
async function api(yol, { method = 'GET', body, token = yetki.token } = {}) {
  const b = depoBilgisi();
  const r = await fetch(`${API}/repos/${b.sahip}/${b.depo}${yol}`, {
    method, cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 404 && method === 'GET') return null;
  if (!r.ok) {
    let m = '';
    try { m = (await r.json()).message || ''; } catch { /* */ }
    if (r.status === 401) throw new Error('GitHub erişim anahtarı geçersiz ya da süresi dolmuş. Öğretmen panelinden yeniden kurun.');
    if (r.status === 403) throw new Error('Erişim anahtarının bu depoya yazma izni yok (Contents: Read and write gerekli).');
    if (r.status === 409) throw new Error('Depo o anda başka bir değişiklikle güncellendi; tekrar deneyin.');
    throw new Error(`GitHub hatası (${r.status}) ${m}`);
  }
  return r.status === 204 ? null : r.json();
}
async function shaAl(yol) {
  const b = depoBilgisi();
  const d = await api(`/contents/${yol.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(b.dal || 'main')}`);
  return d?.sha || null;
}
async function dosyaYaz(yol, icerik, mesaj) {
  const b = depoBilgisi();
  const bayt = typeof icerik === 'string' ? utf8(icerik) : new Uint8Array(icerik);
  for (let deneme = 0; deneme < 3; deneme++) {
    const sha = await shaAl(yol);
    try {
      return await api(`/contents/${yol.split('/').map(encodeURIComponent).join('/')}`, { method: 'PUT', body: { message: mesaj, content: b64.kodla(bayt), branch: b.dal || 'main', ...(sha ? { sha } : {}) } });
    } catch (e) { if (deneme === 2 || !/409|güncellendi/.test(e.message)) throw e; }
  }
}
async function dosyaSil(yol, mesaj) {
  const b = depoBilgisi();
  const sha = await shaAl(yol);
  if (!sha) return;
  await api(`/contents/${yol.split('/').map(encodeURIComponent).join('/')}`, { method: 'DELETE', body: { message: mesaj, sha, branch: b.dal || 'main' } });
}
async function listeAl() {
  const b = depoBilgisi();
  const d = await api(`/contents/${KLASOR}/liste.json?ref=${encodeURIComponent(b.dal || 'main')}`);
  if (!d) return [];
  try { return JSON.parse(new TextDecoder().decode(b64.coz(d.content.replace(/\n/g, '')))); } catch { return []; }
}
const listeYaz = (liste, mesaj) => dosyaYaz(`${KLASOR}/liste.json`, `${JSON.stringify(liste, null, 1)}\n`, mesaj);

// Kurulum: anahtarı dene, şifreyle kilitle, ayar.json ve liste.json'ı oluştur.
export async function kurulumYap({ sahip, depo, token, sifre }) {
  depoKaydet({ sahip, depo, dal: 'main' });
  const bilgi = await api('', { token });
  if (!bilgi) throw new Error('Depo bulunamadı. Kullanıcı adı ve depo adını kontrol edin.');
  if (bilgi.permissions && !bilgi.permissions.push) throw new Error('Bu anahtarın depoya yazma izni yok.');
  const dal = bilgi.default_branch || 'main';
  depoKaydet({ sahip, depo, dal });
  Object.assign(yetki, { acik: true, token, sifre });
  const ayar = { surum: 1, dal, anahtar: await sifrele(token, sifre), not: 'Bu dosya Sesli Kitaplık tarafından yazılır. Erişim anahtarı uygulama şifresiyle şifrelidir.' };
  await dosyaYaz(`${KLASOR}/ayar.json`, `${JSON.stringify(ayar, null, 1)}\n`, 'Sesli Kitaplık: yayın ayarı');
  if (!(await shaAl(`${KLASOR}/liste.json`))) await listeYaz([], 'Sesli Kitaplık: eklenenler listesi');
  yetki.ayar = ayar;
}

// ogretmen.json'u GitHub'dan taze okur, degistir(veri) ile günceller ve geri yazar (başka cihazın değişikliği ezilmesin diye).
export async function ogretmenAyarGuncelle(degistir, mesaj = 'Sesli Kitaplık: öğretmen ayarları') {
  const b = depoBilgisi();
  const d = await api(`/contents/${KLASOR}/ogretmen.json?ref=${encodeURIComponent(b.dal || 'main')}`);
  let veri = { gizli: [], sorular: {} };
  if (d) { try { veri = { ...veri, ...JSON.parse(new TextDecoder().decode(b64.coz(d.content.replace(/\n/g, '')))) }; } catch { /* */ } }
  degistir(veri);
  veri.guncellendi = new Date().toISOString();
  await dosyaYaz(`${KLASOR}/ogretmen.json`, `${JSON.stringify(veri, null, 1)}\n`, mesaj);
  yerelYaz('sk-ogretmen-son', veri);
  return veri;
}

export async function sifreDegistir(yeni) {
  if (yayinHazir()) {
    const ayar = { ...(yetki.ayar || { surum: 1, dal: depoBilgisi().dal }), anahtar: await sifrele(yetki.token, yeni) };
    await dosyaYaz(`${KLASOR}/ayar.json`, `${JSON.stringify(ayar, null, 1)}\n`, 'Sesli Kitaplık: şifre değiştirildi');
    yetki.ayar = ayar;
  } else {
    yerelYaz('sk-yerel-sifre', await ozet(yeni));
  }
  yetki.sifre = yeni;
}

// ---------------------------------------------------------------- hikâye ekle / güncelle / sil
export async function hikayeYayinla(veri, orijinal = null, ilerleme = () => {}, sesKaydi = null) {
  const liste = await listeAl();
  const kullanilan = new Set(liste.map((x) => x.ad));
  let ad = kisaAd(veri.baslik);
  for (let n = 2; kullanilan.has(ad); n++) ad = `${kisaAd(veri.baslik)}-${n}`;
  const kayit = { ad, dosya: `${ad}.txt`, baslik: veri.baslik, kategori: veri.kategori, yas: veri.yas, ikon: veri.ikon || '', sorular: veri.sorular || [], tarih: new Date().toISOString() };
  ilerleme('Metin yükleniyor…');
  await dosyaYaz(`${KLASOR}/${kayit.dosya}`, `# ${veri.baslik}\n\n${veri.metin}\n`, `Hikâye eklendi: ${veri.baslik}`);
  if (orijinal) {
    const uz = (orijinal.name.match(/\.(pdf|docx|txt|md)$/i)?.[1] || 'dat').toLowerCase();
    if (uz !== 'txt' || orijinal.size < 2e6) {
      kayit.orijinal = `${ad}.orijinal.${uz}`;
      ilerleme('Orijinal dosya yükleniyor…');
      await dosyaYaz(`${KLASOR}/${kayit.orijinal}`, await orijinal.arrayBuffer(), `Orijinal dosya: ${orijinal.name}`);
    }
  }
  if (sesKaydi) {
    if (sesKaydi.size > 45e6) throw new Error('Ses kaydı çok büyük (45 MB üstü). Daha kısa bir kayıt ya da MP3 deneyin.');
    kayit.ses = `${ad}.ses.${sesUzanti(sesKaydi, sesKaydi.name)}`;
    ilerleme('Ses kaydı yükleniyor…');
    await dosyaYaz(`${KLASOR}/${kayit.ses}`, await sesKaydi.arrayBuffer(), `Ses kaydı: ${veri.baslik}`);
  }
  ilerleme('Liste güncelleniyor…');
  const guncel = await listeAl();
  guncel.push(kayit);
  await listeYaz(guncel, `Eklenenler listesi: +${veri.baslik}`);
  return kayit;
}
export async function hikayeGuncelle(ad, veri, ilerleme = () => {}, { sesKaydi = null, sesKaldir = false } = {}) {
  const liste = await listeAl();
  const kayit = liste.find((x) => x.ad === ad);
  if (!kayit) throw new Error('Hikâye listede bulunamadı (başka bir cihazdan silinmiş olabilir).');
  if (veri.metin !== undefined) {
    ilerleme('Metin güncelleniyor…');
    await dosyaYaz(`${KLASOR}/${kayit.dosya}`, `# ${veri.baslik || kayit.baslik}\n\n${veri.metin}\n`, `Hikâye güncellendi: ${veri.baslik || kayit.baslik}`);
  }
  if ((sesKaydi || sesKaldir) && kayit.ses) {
    ilerleme('Eski ses kaydı kaldırılıyor…');
    await dosyaSil(`${KLASOR}/${kayit.ses}`, `Ses kaydı kaldırıldı: ${kayit.baslik}`);
    sesOnbellek.delete(kayit.ses);
    delete kayit.ses;
  }
  if (sesKaydi) {
    if (sesKaydi.size > 45e6) throw new Error('Ses kaydı çok büyük (45 MB üstü).');
    kayit.ses = `${ad}.ses-${Date.now().toString(36)}.${sesUzanti(sesKaydi, sesKaydi.name)}`;
    ilerleme('Ses kaydı yükleniyor…');
    await dosyaYaz(`${KLASOR}/${kayit.ses}`, await sesKaydi.arrayBuffer(), `Ses kaydı: ${kayit.baslik}`);
  }
  for (const k of ['baslik', 'kategori', 'yas', 'ikon', 'sorular']) if (veri[k] !== undefined) kayit[k] = veri[k];
  kayit.guncelleme = new Date().toISOString();
  ilerleme('Liste güncelleniyor…');
  await listeYaz(liste, `Eklenenler listesi: ~${kayit.baslik}`);
  return kayit;
}
export async function hikayeSil(ad, ilerleme = () => {}) {
  const liste = await listeAl();
  const kayit = liste.find((x) => x.ad === ad);
  if (!kayit) return;
  ilerleme('Dosyalar siliniyor…');
  await dosyaSil(`${KLASOR}/${kayit.dosya}`, `Hikâye silindi: ${kayit.baslik}`);
  if (kayit.orijinal) await dosyaSil(`${KLASOR}/${kayit.orijinal}`, `Orijinal dosya silindi: ${kayit.baslik}`);
  if (kayit.ses) await dosyaSil(`${KLASOR}/${kayit.ses}`, `Ses kaydı silindi: ${kayit.baslik}`);
  ilerleme('Liste güncelleniyor…');
  await listeYaz(liste.filter((x) => x.ad !== ad), `Eklenenler listesi: -${kayit.baslik}`);
}
export const orijinalAdres = (kayit) => {
  const b = depoBilgisi();
  return b && kayit.orijinal ? `https://github.com/${b.sahip}/${b.depo}/blob/${b.dal || 'main'}/${KLASOR}/${encodeURIComponent(kayit.orijinal)}` : null;
};
