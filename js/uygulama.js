// Sesli Kitaplık — ana uygulama (çocuklar için panolu tasarım, 10 tema)
import { HIKAYELER } from './hikayeler.js';
import { motor, motoruBaslat, seslendir, hazirMi, kuyruguTemizle, kaliteAdim, hataDurumundaYeniden, modelDosyalariEkle, DOSYA_MODU } from './ses-motoru.js';
import { dosyaDepo } from './depo.js';
import { belgeOku, BELGE_UZ } from './belge.js';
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
const kapakRengi = (id) => `var(--k${(kok(id) % 6) + 1})`;
const depoOku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x ?? v; } catch { return v; } };
const depoYaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };
const bugunAnahtar = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function miniKapak(oge, sinif = 'mini-kapak') {
  return el('span', { class: sinif, style: `--kc:${kapakRengi(oge.id)}`, html: cizim(cizimAdi(oge)), 'aria-hidden': 'true' });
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
  dahili: HIKAYELER.map((h) => ({ ...h, tur: 'hikaye', kaynak: 'dahili' })),
  kullanici: depoOku('sk-hikayelerim', []).map((h) => ({ ...h, tur: 'hikaye', kaynak: 'kullanici' })),
  klasorHikaye: [],
  klasorSes: [],
  cihazSes: [],
  ilerleme: profil.oku('ilerleme', {}),
  istat: { gunler: {}, toplam: 0, biten: [], sureli: 0, yildiz: 0, ...profil.oku('istat', {}) },
  ayar: { hedef: 15, yazi: 1, arka: 1, ...profil.oku('ayar', {}), ad: profil.aktif().ad },
  gizli: depoOku('sk-gizli', []),
  soruEk: depoOku('sk-sorular', {}),
  yas: 'hepsi',
};
const metinOnbellek = new Map();

const hikayelerHepsi = () => [...durum.dahili, ...durum.klasorHikaye, ...durum.kullanici];
const tumHikayeler = () => hikayelerHepsi().filter((h) => !durum.gizli.includes(h.id));
const sorularAl = (oge) => durum.soruEk[oge.id] || oge.sorular || [];
const tumSesler = () => [...durum.klasorSes, ...durum.cihazSes];
const tumOgeler = () => [...tumHikayeler(), ...tumSesler()];
const ogeBul = (id) => [...hikayelerHepsi(), ...tumSesler()].find((o) => o.id === id);

async function metniAl(oge) {
  if (oge.metin) return oge.metin;
  if (metinOnbellek.has(oge.id)) return metinOnbellek.get(oge.id);
  const r = await fetch(oge.metinUrl, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Hikâye dosyası açılamadı');
  const t = await r.text();
  metinOnbellek.set(oge.id, t);
  return t;
}
async function bolumleriAl(oge) {
  if (oge._bol) return oge._bol;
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
  if (sonTik && calma.oynuyor && !ses.paused) {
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
  if (oran >= 1) rozetKontrol();
}
function panoCiz() {
  const saat = new Date().getHours();
  const ad = durum.ayar.ad ? `, ${durum.ayar.ad}` : '';
  $('yildizSayi').textContent = String(durum.istat.yildiz || 0);
  $('selam').textContent = (saat < 12 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar') + ad + '!';
  $('selamBaslik').textContent = saat >= 20 ? 'Uyumadan önce bir masal dinleyelim mi?' : 'Bugün hangi hikâyeyi dinleyelim?';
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
    class: 'cip', type: 'button', 'aria-pressed': String(k === durum.kategori), text: k,
    onclick: () => { durum.kategori = k; kitaplikCiz(); },
  })));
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
  const ara = durum.arama.toLocaleLowerCase('tr');
  const YASLAR = [['hepsi', 'Bütün yaşlar'], ['5-7', '5–7 yaş'], ['8-10', '8–10 yaş'], ['11-13', '11–13 yaş']];
  $('yaslar').replaceChildren(...YASLAR.map(([k, ad]) => el('button', { class: 'cip', type: 'button', 'aria-pressed': String(k === durum.yas), text: ad, onclick: () => { durum.yas = k; kitaplikCiz(); } })));
  const liste = tumHikayeler().filter((h) => (durum.yas === 'hepsi' || !h.yas || h.yas === durum.yas) && (durum.kategori === 'Tümü' || (h.kategori || 'Diğer') === durum.kategori)
    && (!ara || `${h.baslik} ${h.kategori} ${h.metin || ''}`.toLocaleLowerCase('tr').includes(ara)));
  const kartlar = liste.map((h) => {
    const oran = ilerlemeOrani(h);
    const sure = ogeSure(h);
    const kapak = el('div', { class: 'kapak', style: `--kc:${kapakRengi(h.id)}`, html: cizim(cizimAdi(h)) });
    if (oran >= 1) kapak.append(el('span', { class: 'rozet-bitti' }, ikon('check'), 'Dinlendi'));
    return el('article', { class: `kitap${caliyorMu(h) ? ' caliyor' : ''}`, 'data-id': h.id },
      el('button', { class: 'kitap-ac', type: 'button', 'aria-label': `${h.baslik} metnini aç`, onclick: () => okuyucuAc(h) }, kapak),
      el('div', { class: 'kitap-govde' },
        el('div', {}, el('span', { class: 'etiket', text: h.kategori || 'Hikâye' }), h.yas ? el('span', { class: 'yas', text: `${h.yas.replace('-', '–')} yaş` }) : null),
        el('h3', { text: h.baslik }),
        oran > 0 && oran < 1 ? el('div', { class: 'cubuk-ince' }, el('i', { style: `width:${Math.round(oran * 100)}%` })) : null,
        el('div', { class: 'kitap-alt' },
          el('small', { text: oran > 0 && oran < 1 ? `%${Math.round(oran * 100)} dinlendi` : sure ? `≈ ${dkYaz(sure)}` : 'Hikâye' }),
          el('button', { class: 'mini-oynat', type: 'button', 'aria-label': `${h.baslik} dinle`, onclick: () => ogeOynatDurdur(h, [h], 0) }, oynatIkon()))));
  });
  kartlar.push(el('button', { class: 'ekle-kart', type: 'button', onclick: () => ekleAc() }, ikon('plus'), el('span', { text: 'Hikâye ekle' }), el('small', { text: 'Yaz ya da PDF / Word dosyası seç' })));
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

async function izKur(oge, { bolumNo = 0, karsilama = false } = {}) {
  const parcalar = [];
  const anons = calma.podcast && $('anonsAc').checked;
  if (karsilama) parcalar.push({ tur: 'tts', metin: 'Hikâye saatine hoş geldin! Keyifli dinlemeler.', anons: true });
  if (anons && bolumNo) parcalar.push({ tur: 'tts', metin: `Bölüm ${bolumNo}. ${oge.baslik}.`, anons: true });
  if (oge.tur === 'hikaye') {
    const { cumleler } = await bolumleriAl(oge);
    if (!anons) parcalar.push({ tur: 'tts', metin: /[.!?…]$/.test(oge.baslik) ? oge.baslik : `${oge.baslik}.`, anons: true, baslik: true });
    cumleler.forEach((m, i) => parcalar.push({ tur: 'tts', metin: m, cumle: i }));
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
    beklemeyeAl(!hazirMi(p.metin));
    kuyruguTemizle((m) => gelecekMetinler(1000).includes(m));
    let kayit;
    try {
      kayit = await seslendir(p.metin, 100);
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

function sesKaynak(src, baslangic) {
  ses.src = src;
  ses.defaultPlaybackRate = calma.hiz;
  ses.playbackRate = calma.hiz;
  if (baslangic > 0.3) ses.addEventListener('loadedmetadata', () => { ses.currentTime = Math.min(baslangic, (ses.duration || 1) - 0.2); }, { once: true });
  if (calma.oynuyor) ses.play().catch((e) => { if (e.name === 'NotAllowedError') { calma.oynuyor = false; arayuzGuncelle(); bildirim('Başlatmak için oynat düğmesine dokun'); } });
  arayuzGuncelle();
}

// Çalınandan itibaren bütün bölüm (ve sıradakinin başı) sırayla önceden hazırlanır; ekran kapalıyken de kesintisiz sürsün.
function gelecekMetinler(n = 1000) {
  const out = [];
  const iz = calma.iz;
  if (!iz) return out;
  for (let i = calma.pi; i < iz.parcalar.length && out.length < n; i++) if (iz.parcalar[i].tur === 'tts') out.push(iz.parcalar[i].metin);
  if (calma.sonrakiIz) for (const p of calma.sonrakiIz.parcalar.slice(0, 3)) if (p.tur === 'tts') out.push(p.metin);
  return out;
}
async function onHazirla() {
  const iz = calma.iz;
  const kalan = iz.parcalar.length - calma.pi;
  if (kalan <= 4 && calma.otoSonraki && calma.sira + 1 < calma.liste.length && (!calma.sonrakiIz || calma.sonrakiIz.oge.id !== calma.liste[calma.sira + 1].id)) {
    try { calma.sonrakiIz = await izKur(calma.liste[calma.sira + 1], { bolumNo: calma.podcast ? calma.sira + 2 : 0 }); } catch { /* */ }
  }
  if (motor.durum === 'hata' || motor.durum === 'eksik') return;
  gelecekMetinler().slice(1).forEach((m, i) => seslendir(m, Math.max(2, 60 - i)).catch(() => {}));
  birlestirmeyiDene(iz);
}

// Bölümün tüm cümleleri hazır olunca tek bir ses dosyasında birleştir: cümle aralarında boşluk kalmaz,
// ekran kapalıyken tarayıcı bir sonraki cümleye geçmek zorunda kalmaz.
async function birlestirmeyiDene(iz) {
  if (iz.birlestiriliyor || iz.birlesikUrl || !iz.parcalar.length || iz.parcalar.some((p) => p.tur !== 'tts') || iz.parcalar.length > 160) return;
  iz.birlestiriliyor = true;
  try {
    const kayitlar = await Promise.all(iz.parcalar.map((p, i) => seslendir(p.metin, Math.max(2, 40 - i))));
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
  if (ses.src === SESSIZ || !calma.iz) return;
  if (calma.birlesik) return izBitti();
  calma.pi++;
  if (calma.pi >= calma.iz.parcalar.length) return izBitti();
  if (calma.iz.birlesikUrl) { calma.birlesik = true; }
  oynatParca();
});
ses.addEventListener('play', arayuzGuncelle);
ses.addEventListener('pause', arayuzGuncelle);
ses.addEventListener('timeupdate', () => {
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
  if (oge.tur === 'hikaye' && sorularAl(oge).length && !uykuModu.acik) setTimeout(() => soruBaslat(oge, true), 600);
  if (uykuModu.acik) uykuModuBitir();
}

function durdur(basaSar = false) {
  calma.oynuyor = false;
  calma.token++;
  ses.pause();
  beklemeyeAl(false);
  if (basaSar && calma.iz) { calma.pi = 0; calma.birlesik = false; ses.removeAttribute('src'); ses.load(); }
  arayuzGuncelle();
}

function oynatDurdur() {
  kilidiAc();
  if (!calma.iz) return;
  if (calma.oynuyor) {
    calma.oynuyor = false;
    ses.pause();
    sonOturumKaydet(true);
  } else {
    calma.oynuyor = true;
    if (ses.src && ses.src !== SESSIZ && !calma.bekliyor && ses.currentSrc) ses.play().catch(() => {});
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
  if (calma.birlesik || calma.iz.parcalar[calma.pi]?.tur === 'dosya') { ses.currentTime = Math.max(0, ses.currentTime - 15); return; }
  if (ses.currentTime >= 15 && !calma.bekliyor) { ses.currentTime -= 15; return; }
  let kalan = 15 - (ses.currentTime || 0);
  let i = calma.pi;
  while (i > 0 && kalan > 0) { i--; kalan -= parcaSure(calma.iz.parcalar[i]); }
  calma.pi = i; oynatParca();
}
function ileri15() {
  if (!calma.iz) return;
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
  if (!iz || iz.oge.tur !== 'hikaye' || !p || p.cumle === undefined) return;
  const toplam = iz.parcalar.filter((x) => x.cumle !== undefined).length;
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
  if (iz.oge.tur === 'hikaye') {
    const p = iz.parcalar[calma.pi];
    const n = iz.parcalar.filter((x) => x.cumle !== undefined).length;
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
  else for (const p of iz.parcalar) { if (p.tur === 'dosya' || hazirMi(p.metin)) hazir += parcaSure(p); else break; }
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
async function okuyucuAc(oge) {
  acikOge = oge;
  let bolum;
  try { bolum = await bolumleriAl(oge); } catch (e) { bildirim(e.message); return; }
  $('okKategori').textContent = oge.kategori || 'Hikâye';
  $('okBaslik').textContent = oge.baslik;
  $('okBilgi').textContent = `${bolum.cumleler.length} cümle · yaklaşık ${dkYaz(ogeSure(oge))} · Ahenk okuyor`;
  const k = $('okKapak');
  k.className = 'ok-kapak mini-kapak';
  k.style.setProperty('--kc', kapakRengi(oge.id));
  k.innerHTML = cizim(cizimAdi(oge));
  $('okSoru').hidden = !sorularAl(oge).length;
  $('okDuzenle').hidden = $('okSil').hidden = oge.kaynak !== 'kullanici';
  kayitPaneliCiz(oge);
  $('okMetin').replaceChildren(...bolum.paragraflar.map((idx) => el('p', {}, ...idx.flatMap((i, j) => [
    el('span', { class: 'cumle', 'data-c': String(i), text: bolum.cumleler[i], onclick: () => baslat([oge], 0, { cumle: i }) }), j < idx.length - 1 ? ' ' : null]))));
  $('okuyucu').hidden = false;
  document.body.classList.add('kilit');
  $('okuyucu').querySelector('.sayfa').scrollTop = 0;
  okDugmeGuncelle();
  okuyucuVurgula(true);
}
function okuyucuKapat() { if (document.fullscreenElement) document.exitFullscreen?.(); kayitDurdur(); $('okuyucu').hidden = true; document.body.classList.remove('kilit'); acikOge = null; }
$('okuyucu').addEventListener('click', (e) => { if (e.target === $('okuyucu') || e.target.closest('[data-kapat]')) okuyucuKapat(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('okuyucu').hidden) okuyucuKapat(); });
function okDugmeGuncelle() {
  if (!acikOge) return;
  const bu = caliyorMu(acikOge);
  const o = ilerlemeOrani(acikOge);
  $('okOynat').querySelector('span').textContent = bu ? 'Duraklat' : o > 0 && o < 1 ? 'Devam et' : 'Dinle';
  $('okOynat').querySelector('use').setAttribute('href', bu ? '#i-pause' : '#i-play');
}
$('okOynat').addEventListener('click', () => { if (acikOge) ogeOynatDurdur(acikOge, [acikOge], 0); });
$('okDuzenle').addEventListener('click', () => { if (acikOge?.kaynak === 'kullanici') { const h = acikOge; okuyucuKapat(); ekleAc(h); } });
$('okSil').addEventListener('click', () => {
  const h = acikOge;
  if (!h || h.kaynak !== 'kullanici' || !confirm(`“${h.baslik}” silinsin mi?`)) return;
  if (oynayanMi(h)) durdur(true);
  durum.kullanici = durum.kullanici.filter((x) => x.id !== h.id);
  kullaniciKaydet();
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
  const c = calma.iz.parcalar[calma.pi]?.cumle ?? -1;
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
function ekleAc(h = null) {
  $('ekleForm').reset();
  duzenlenen = h;
  $('ekleBaslik').textContent = h ? 'Hikâyeyi düzenle' : 'Yeni hikâye';
  if (h) { $('ekBaslik').value = h.baslik; $('ekKategori').value = h.kategori || ''; $('ekMetin').value = h.metin || ''; $('ekYas').value = h.yas || '8-10'; $('ekIkon').value = h.ikon || ''; }
  $('eklePencere').showModal();
}
$('hikayeEkleBtn').addEventListener('click', () => ekleAc());
$('ekleForm').addEventListener('submit', (e) => {
  const baslik = $('ekBaslik').value.trim();
  const metin = $('ekMetin').value.trim();
  if (!baslik || !metin) { e.preventDefault(); return; }
  const veri = { baslik, kategori: $('ekKategori').value.trim() || 'Benim hikâyelerim', metin, yas: $('ekYas').value, ikon: $('ekIkon').value || undefined };
  if (duzenlenen) { Object.assign(duzenlenen, veri); delete duzenlenen._bol; kullaniciKaydet(); bildirim('Hikâye güncellendi'); }
  else { hikayeEkle(veri); bildirim('Hikâye kitaplığa eklendi'); }
  duzenlenen = null;
  hepsiniCiz();
  if (durum.sekme === 'ogretmen') ogretmenCiz();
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
    $('ekMetin').value = metin;
    if (!$('ekBaslik').value) $('ekBaslik').value = baslik;
    bildirim(`${f.name} aktarıldı (${metin.length.toLocaleString('tr-TR')} karakter). Kontrol edip kaydedin.`, 4000);
  } catch (err) { bildirim(err.message, 5000); }
  yazi.textContent = 'Dosyadan al (PDF, Word, TXT)';
});
$('kitapDosya').addEventListener('change', (e) => { const d = [...e.target.files]; e.target.value = ''; dosyalariEkle(d); });
// Kitaplığa dosya sürükle-bırak
const kitapPanel = $('kitaplik');
kitapPanel.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
kitapPanel.addEventListener('drop', (e) => { e.preventDefault(); dosyalariEkle([...e.dataTransfer.files]); });

// ---------------------------------------------------------------- cihazdan dosya ekle
async function dosyalariEkle(dosyalar) {
  let sesSay = 0, hikaye = 0;
  for (const f of dosyalar) {
    if (BELGE_UZ.test(f.name) || f.type === 'text/plain' || f.type === 'application/pdf' || /\.doc$/i.test(f.name)) {
      try {
        bildirim(`${f.name} okunuyor…`, 8000);
        const { baslik, metin } = await belgeOku(f);
        hikayeEkle({ baslik, metin });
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
  else $('hakkinda').showModal();
}
$('modelDurum').addEventListener('click', modelDugmesi);
$('modelDurum2').addEventListener('click', modelDugmesi);
$('modelSec').addEventListener('change', async (e) => {
  const sonuc = await modelDosyalariEkle([...e.target.files]);
  e.target.value = '';
  if (sonuc.kabul.length) bildirim(`Model dosyası kaydedildi: ${sonuc.kabul.join(', ')}. Ses motoru başlatılıyor…`, 4000);
  else bildirim('Seçilen dosya Ahenk model dosyasıyla eşleşmedi (bozuk ya da yanlış dosya olabilir).', 5000);
});
$('hakkindaBtn').addEventListener('click', () => $('hakkinda').showModal());
$('hakkindaBtn2').addEventListener('click', () => $('hakkinda').showModal());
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
      el('button', { class: 'btn birincil', type: 'button', onclick: () => $('soruPencere').close() }, 'Tamam'))));
  soruOku(`${liste.length} sorudan ${dogru} doğru. ${yazi}`);
}
$('soruPencere').addEventListener('close', () => soruSes.pause());

// ---------------------------------------------------------------- öğretmen modu
const pinHash = async (pin) => {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`sesli-kitaplik:${pin}`)));
  return Array.from(d, (x) => x.toString(16).padStart(2, '0')).join('');
};
let pinAmac = 'giris';
function pinAc(amac) {
  pinAmac = amac;
  const yeni = amac === 'degis' || !depoOku('sk-ogretmen-pin', null);
  $('pinForm').reset();
  $('pinHata').textContent = '';
  $('pinTekrar').hidden = !yeni;
  $('pinBaslik').textContent = yeni ? 'Öğretmen şifresi belirleyin' : 'Öğretmen girişi';
  $('pinAciklama').textContent = yeni ? 'En az 4 haneli bir şifre belirleyin. Çocuklar bu şifre olmadan öğretmen paneline giremez.' : 'Öğretmen şifresini girin.';
  $('pinPencere').showModal();
  setTimeout(() => $('pinGiris').focus(), 50);
}
$('pinForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pin = $('pinGiris').value.trim();
  const kayitli = depoOku('sk-ogretmen-pin', null);
  if (!$('pinTekrar').hidden) {
    if (pin.length < 4) { $('pinHata').textContent = 'Şifre en az 4 haneli olmalı.'; return; }
    if (pin !== $('pinTekrar').value.trim()) { $('pinHata').textContent = 'İki şifre aynı değil.'; return; }
    depoYaz('sk-ogretmen-pin', await pinHash(pin));
    $('pinPencere').close();
    bildirim('Öğretmen şifresi kaydedildi');
    if (pinAmac === 'giris') ogretmenAc();
    return;
  }
  if ((await pinHash(pin)) !== kayitli) { $('pinHata').textContent = 'Şifre yanlış.'; $('pinGiris').select(); return; }
  $('pinPencere').close();
  ogretmenAc();
});
function ogretmenAc() {
  document.body.classList.add('ogretmen-acik');
  sekmeAc('ogretmen');
}
$('ogretmenBtn').addEventListener('click', () => pinAc('giris'));
$('ogretmenKilitle').addEventListener('click', () => { document.body.classList.remove('ogretmen-acik'); sekmeAc('anasayfa'); bildirim('Öğretmen modu kilitlendi'); });
$('ogrYeniHikaye').addEventListener('click', () => ekleAc());
$('ogrYeniProfil').addEventListener('click', () => profilDuzenAc(null));
$('ogrPinDegis').addEventListener('click', () => pinAc('degis'));

function ogretmenCiz() {
  const kaynakAd = { dahili: 'Uygulama', klasor: 'Klasör', kullanici: 'Eklenen' };
  $('ogrHikayeler').tBodies[0].replaceChildren(...hikayelerHepsi().map((h) => {
    const gizli = durum.gizli.includes(h.id);
    return el('tr', { class: gizli ? 'gizli' : '' },
      el('td', {}, miniKapak(h)), el('td', {}, el('strong', { text: h.baslik })), el('td', { text: h.kategori || '' }),
      el('td', { text: h.yas ? h.yas.replace('-', '–') : '—' }), el('td', { text: String(sorularAl(h).length) }), el('td', { text: kaynakAd[h.kaynak] || '' }),
      el('td', { class: 'islem' },
        el('button', { class: 'ikon-btn', type: 'button', title: 'Soruları düzenle', onclick: () => soruDuzenAc(h) }, ikon('quiz')),
        h.kaynak === 'kullanici' ? el('button', { class: 'ikon-btn', type: 'button', title: 'Düzenle', onclick: () => ekleAc(h) }, ikon('edit')) : null,
        el('button', { class: 'ikon-btn', type: 'button', title: gizli ? 'Çocuklara göster' : 'Çocuklardan gizle', onclick: () => {
          durum.gizli = gizli ? durum.gizli.filter((x) => x !== h.id) : [...durum.gizli, h.id];
          depoYaz('sk-gizli', durum.gizli); ogretmenCiz(); hepsiniCiz();
        } }, ikon(gizli ? 'lock' : 'eye')),
        h.kaynak === 'kullanici' ? el('button', { class: 'ikon-btn', type: 'button', title: 'Sil', onclick: () => {
          if (!confirm(`“${h.baslik}” silinsin mi?`)) return;
          durum.kullanici = durum.kullanici.filter((x) => x.id !== h.id); kullaniciKaydet(); ogretmenCiz(); hepsiniCiz();
        } }, ikon('trash')) : null));
  }));
  $('ogrProfiller').replaceChildren(...profil.hepsi().map((p) => el('li', {}, avatarEl(p), el('strong', { text: p.ad }),
    p.id === profil.aktifId() ? el('small', { text: 'şu an açık' }) : null,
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
  durum.soruEk[sdOge.id] = temiz;
  depoYaz('sk-sorular', durum.soruEk);
  $('soruDuzen').close();
  bildirim(`${temiz.length} soru kaydedildi`);
  ogretmenCiz();
});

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

// ---------------------------------------------------------------- başlat
hizAyarla(calma.hiz);
temaUygula(durum.ayar.tema || document.documentElement.dataset.tema || 'gokkusagi');
profilCiz();
tahtaUygula(depoOku('sk-tahta', 0));
const ilkSekme = location.hash.slice(1);
sekmeAc(['anasayfa', 'kitaplik', 'podcast', 'sesler', 'temalar'].includes(ilkSekme) ? ilkSekme : 'anasayfa');
if (profil.hepsi().length > 1 && !profil.secildiMi()) setTimeout(profilSecAc, 300);
hepsiniCiz();
cihazSesleriniYukle().then(hepsiniCiz);
klasorleriYukle();
modelDurumCiz();
motoruBaslat();
setTimeout(() => { if (navigator.onLine) navigator.serviceWorker?.controller?.postMessage({ type: 'onbellekYenile' }); }, 8000);
window.__sk = { durum, calma, motor, ses };
