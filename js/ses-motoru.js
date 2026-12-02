// Ahenk Cep motoru ile uygulama arasındaki katman.
// - ahenk/js/worker.js'i (Ahenk deposundan, değiştirilmeden) çalıştırır.
// - Modeli önce sitenin kendi models/ klasöründen, yoksa Hugging Face'ten yükler.
// - Cümleleri sırayla seslendirir; acil olanı (çalınacak cümle) öne alır; sonuçları önbellekte tutar.

import { deviceInfo } from '../ahenk/js/backend.js';
import { encodeWav } from '../ahenk/js/wav.js';

const HF = 'https://huggingface.co/ozgurguler/ahenk-cep-tr/resolve/main/onnx/';
const SUSKUN_MS = 120000; // işçiden bu süre ses gelmezse takıldı say
const ONBELLEK_MAX = 80;

const cihaz = deviceInfo(navigator, matchMedia('(pointer: coarse)').matches);

export const motor = {
  durum: 'bekliyor', // bekliyor | indiriliyor | aciliyor | hazir | hata
  yuklenen: 0,
  toplam: 0,
  bilgi: null,
  hata: '',
  modelKaynak: '',
  cihaz,
  dinleyiciler: new Set(),
};

let isci = null;
let sonSes = 0;
let sayac = 0;
let calisan = null; // {is, id}
const kuyruk = []; // bekleyen işler
const onbellek = new Map(); // anahtar -> {url, sure, blob}
const bekleyen = new Map(); // anahtar -> is (kuyrukta ya da çalışıyor)
let kacinilan = {};
try { kacinilan = JSON.parse(sessionStorage.getItem('sk-kacin')) || {}; } catch { /* */ }
function hatirla(k) { kacinilan[k] = true; try { sessionStorage.setItem('sk-kacin', JSON.stringify(kacinilan)); } catch { /* */ } }

function bildir() { for (const f of motor.dinleyiciler) f(motor); }

async function modelAdresi() {
  try {
    const r = await fetch(new URL('models/ahenk-cep.json', document.baseURI), { cache: 'no-cache' });
    if (r.ok && (r.headers.get('content-type') || '').includes('json')) {
      // models/ klasöründe 4 dosyanın hepsi doğru boyutta varsa siteden, biri eksikse Hugging Face'ten yükle
      const m = await r.json();
      const dosyalar = ['text', 'cond', 'step', 'decoder'].map((g) => m.files[g].f16);
      const tamam = await Promise.all(dosyalar.map(async (f) => {
        try {
          const h = await fetch(new URL(`models/${f.file}`, document.baseURI), { method: 'HEAD', cache: 'no-cache' });
          const boy = Number(h.headers.get('content-length') || f.bytes);
          return h.ok && boy === f.bytes;
        } catch { return false; }
      }));
      if (tamam.every(Boolean)) {
        motor.modelKaynak = 'site';
        return new URL('models/', document.baseURI).href;
      }
    }
  } catch { /* yerel yok */ }
  motor.modelKaynak = 'huggingface';
  return HF;
}

function coiYenilemesiniBekle() {
  // coi-serviceworker ilk ziyarette sayfayı bir kez yeniler; modeli iki kez indirmemek için onu bekle.
  const sw = navigator.serviceWorker;
  const coi = window.coiState || {};
  if (window.crossOriginIsolated !== false || !window.isSecureContext || !sw || sw.controller || coi.reloaded) return Promise.resolve();
  return new Promise((coz) => {
    const t0 = performance.now();
    let oturdu = 0;
    const iv = setInterval(() => {
      const simdi = performance.now();
      const git = coi.reloading ? simdi - coi.reloading > 10000 : sw.controller || (oturdu && simdi - oturdu > 250) || simdi - t0 > 15000;
      if (git) { clearInterval(iv); coz(); }
    }, 50);
    const tamam = () => { oturdu = performance.now(); };
    sw.register(new URL('coi-serviceworker.js', document.baseURI).href).then(tamam, tamam);
  });
}

export const DOSYA_MODU = location.protocol === 'file:';

export async function motoruBaslat() {
  if (isci) isci.terminate();
  isci = null;
  Object.assign(motor, { durum: 'bekliyor', yuklenen: 0, toplam: 0, hata: '', bilgi: null, eksik: [] });
  bildir();
  // Her durumda gömülü (parçalı) model ve tek iş parçacıklı motor kullanılır: büyük dosya gerekmez, internetsiz çalışır.
  return dosyaModundaBaslat();
  await coiYenilemesiniBekle();
  const modelBase = await modelAdresi();
  let w;
  try {
    w = new Worker(new URL('ahenk/js/worker.js', document.baseURI), { type: 'module' });
  } catch (e) {
    return yuklemeHatasi('worker', String(e?.message || e));
  }
  isci = w;
  sonSes = performance.now();
  let basladi = false;
  w.onmessage = ({ data }) => { basladi = true; if (w === isci) mesaj(data); };
  w.onerror = (e) => { if (w === isci && !basladi) yuklemeHatasi('worker', e?.message || 'worker açılamadı'); };
  w.postMessage({
    type: 'init', modelBase, pyBase: new URL('ahenk/py/', document.baseURI).href, variant: 'f16',
    ep: 'wasm' /* yalnız WebAssembly: internetsiz paket WebGPU sürümünü içermez */, device: cihaz, maxThreads: kacinilan.threads ? 1 : 0, front: 'js',
  });
}

export function yuklemeHatasi(tur, mesajMetni, threads = 0) {
  if (isci) isci.terminate();
  isci = null;
  if (threads > 1 && !kacinilan.threads) { hatirla('threads'); motoruBaslat(); return; }
  motor.durum = 'hata';
  motor.hata = tur === 'network' ? 'Model indirilemedi. İnternet bağlantınızı kontrol edin.'
    : tur === 'memory' ? 'Cihazın belleği yetmedi. Diğer sekmeleri kapatıp tekrar deneyin.'
      : 'Ses motoru başlatılamadı.';
  motor.hataAyrinti = mesajMetni || '';
  bildir();
  // bekleyen işleri düşür
  for (const is of kuyruk.splice(0)) { bekleyen.delete(is.anahtar); is.red(new Error(motor.hata)); }
  if (calisan) { bekleyen.delete(calisan.is.anahtar); calisan.is.red(new Error(motor.hata)); calisan = null; }
}

function mesaj(d) {
  sonSes = performance.now();
  if (d.type === 'status') {
    if (d.stage === 'download') {
      motor.durum = d.total && d.loaded >= d.total ? 'aciliyor' : 'indiriliyor';
      motor.yuklenen = d.loaded; motor.toplam = d.total;
    } else if (d.stage === 'sessions') motor.durum = 'aciliyor';
    bildir();
  } else if (d.type === 'ready' || d.type === 'backend') {
    if (d.info.gpuError) hatirla('webgpu');
    motor.bilgi = d.info;
    motor.durum = 'hazir';
    bildir();
    sonraki();
  } else if (d.type === 'progress') {
    if (calisan && d.id === calisan.id) calisan.is.ilerleme?.(d);
  } else if (d.type === 'audio') {
    if (!calisan || d.id !== calisan.id) return;
    const { is } = calisan;
    calisan = null;
    const blob = encodeWav(d.audio, d.sampleRate);
    const kayit = { url: URL.createObjectURL(blob), sure: d.audio.length / d.sampleRate, blob, sr: d.sampleRate };
    onbellegeKoy(is.anahtar, kayit);
    bekleyen.delete(is.anahtar);
    is.coz(kayit);
    sonraki();
  } else if (d.type === 'error') {
    if (d.stage === 'init') return yuklemeHatasi(d.kind, d.message, d.threads);
    if (!calisan || d.id !== calisan.id) return;
    const { is } = calisan;
    calisan = null;
    if (d.broken) motoruBaslat();
    if (!is.denendi) { is.denendi = true; kuyruk.unshift(is); } else { bekleyen.delete(is.anahtar); is.red(new Error(d.message || 'Seslendirme başarısız')); }
    sonraki();
  }
}

function onbellegeKoy(anahtar, kayit) {
  onbellek.set(anahtar, kayit);
  while (onbellek.size > ONBELLEK_MAX) {
    const [ilk, eski] = onbellek.entries().next().value;
    onbellek.delete(ilk);
    URL.revokeObjectURL(eski.url);
  }
}

function sonraki() {
  if (calisan || !isci || motor.durum !== 'hazir' || !kuyruk.length) return;
  kuyruk.sort((a, b) => b.oncelik - a.oncelik);
  const is = kuyruk.shift();
  const id = ++sayac;
  calisan = { is, id };
  sonSes = performance.now();
  isci.postMessage({ type: 'say', id, text: is.metin, style: is.stil || 'neutral', steps: is.adim, speed: 1, seed: 0 });
}

// Takılma bekçisi
setInterval(() => {
  if (!isci || document.hidden) return;
  const sessiz = performance.now() - sonSes > SUSKUN_MS;
  if (sessiz && motor.durum !== 'hazir') yuklemeHatasi('timeout', 'model yanıt vermedi');
  else if (sessiz && calisan) {
    const { is } = calisan;
    calisan = null;
    kuyruk.unshift(is);
    motoruBaslat();
  }
}, 5000);
document.addEventListener('visibilitychange', () => { sonSes = performance.now(); });

export function kaliteAdim() {
  const k = Number(localStorage.getItem('sk-kalite'));
  if ([4, 8, 16].includes(k)) return k;
  return cihaz.mobile ? 8 : 16;
}

const anahtarYap = (metin, adim, stil = 'neutral') => `${adim}|${stil}|${metin}`;

export function hazirMi(metin, stil = 'neutral') {
  return onbellek.has(anahtarYap(metin, kaliteAdim(), stil));
}

// metni seslendir -> Promise<{url, sure, blob}>. oncelik büyük olan önce.
export function seslendir(metin, oncelik = 0, stil = 'neutral') {
  const adim = kaliteAdim();
  const anahtar = anahtarYap(metin, adim, stil);
  const hazir = onbellek.get(anahtar);
  if (hazir) { onbellek.delete(anahtar); onbellek.set(anahtar, hazir); return Promise.resolve(hazir); }
  const var_ = bekleyen.get(anahtar);
  if (var_) { var_.oncelik = Math.max(var_.oncelik, oncelik); return var_.soz; }
  if (motor.durum === 'hata' || motor.durum === 'eksik') return Promise.reject(new Error(motor.hata));
  const is = { metin, adim, anahtar, oncelik, stil };
  is.soz = new Promise((coz, red) => { is.coz = coz; is.red = red; });
  bekleyen.set(anahtar, is);
  kuyruk.push(is);
  sonraki();
  return is.soz;
}

// Artık gerekmeyen ön-hazırlıkları kuyruktan at (çalışanı bırak).
export function kuyruguTemizle(tut = () => false) {
  for (let i = kuyruk.length - 1; i >= 0; i--) {
    const is = kuyruk[i];
    if (!tut(is.metin) && is.oncelik > 1) { // oncelik 1: WAV indirme, iptal edilmez
      kuyruk.splice(i, 1);
      bekleyen.delete(is.anahtar);
      is.red(Object.assign(new Error('iptal'), { iptal: true }));
    }
  }
}

export function hataDurumundaYeniden() {
  if (motor.durum === 'hata' || motor.durum === 'eksik') motoruBaslat();
}

// ---------------------------------------------------------------- dosyadan açılma (file://) modu
// Tarayıcı file:// sayfada fetch ve modül işçilerini engeller. Bu yüzden işçi kodu, onnxruntime .wasm'ı ve model
// <script> ile yüklenen dosyalara gömülüdür (araclar/hazirla.py ve araclar/paketle.mjs üretir). Gömülü olmayan bir
// model parçası cihaz deposundan (IndexedDB), yoksa internetten alınır; o da olmazsa kullanıcıdan seçmesi istenir.

const scriptler = new Map();
function scriptYukle(yol) {
  if (!scriptler.has(yol)) {
    scriptler.set(yol, new Promise((coz, red) => {
      const s = document.createElement('script');
      s.src = yol;
      s.onload = () => coz(true);
      s.onerror = () => { scriptler.delete(yol); red(new Error(`${yol} yüklenemedi`)); };
      document.head.append(s);
    }));
  }
  return scriptler.get(yol);
}

function b64Cozum(b64) {
  const ikili = atob(b64);
  const out = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) out[i] = ikili.charCodeAt(i);
  return out.buffer;
}

async function ozet(buf) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(d, (x) => x.toString(16).padStart(2, '0')).join('');
}

function mdb() {
  return new Promise((coz, red) => {
    const r = indexedDB.open('sesli-kitaplik-model', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('dosya');
    r.onsuccess = () => coz(r.result);
    r.onerror = () => red(r.error);
  });
}
async function mdbAl(k) {
  try {
    const db = await mdb();
    return await new Promise((coz) => { const q = db.transaction('dosya').objectStore('dosya').get(k); q.onsuccess = () => coz(q.result); q.onerror = () => coz(null); });
  } catch { return null; }
}
async function mdbKoy(k, v) {
  try {
    const db = await mdb();
    await new Promise((coz) => { const tx = db.transaction('dosya', 'readwrite'); tx.objectStore('dosya').put(v, k); tx.oncomplete = coz; tx.onerror = coz; });
  } catch { /* depolama yok */ }
}

const GRAFLAR = ['text', 'cond', 'step', 'decoder'];
let dosyaManifest = null;

async function dosyaModundaBaslat() {
  motor.durum = 'aciliyor';
  bildir();
  try {
    await Promise.all([scriptYukle('ahenk/isci-dosya.js'), scriptYukle('ahenk/ort/ort-wasm-veri.js')]);
    await scriptYukle('models/model-veri.js').catch(() => {});
  } catch (e) {
    return yuklemeHatasi('worker', e.message);
  }
  const gomulu = window.AHENK_MODEL || {};
  dosyaManifest = gomulu.manifest || dosyaManifest;
  // parçalı gömülü veriyi birleştir
  const parcaliOku = async (yollar) => {
    const ciktilar = [];
    for (const y of yollar) {
      await scriptYukle(y);
      const anahtar = y.split('/').pop().replace(/\.js$/, '');
      ciktilar.push(new Uint8Array(b64Cozum(window.AHENK_PARCA[anahtar])));
      delete window.AHENK_PARCA[anahtar];
    }
    const out = new Uint8Array(ciktilar.reduce((n, c) => n + c.length, 0));
    let o = 0;
    for (const c of ciktilar) { out.set(c, o); o += c.length; }
    return out.buffer;
  };
  if (!dosyaManifest) return yuklemeHatasi('worker', 'models/model-veri.js bulunamadı');
  const buffers = {};
  const eksik = [];
  for (const g of GRAFLAR) {
    const f = dosyaManifest.files[g].f16;
    let buf = null;
    if (gomulu.parcalar && gomulu.parcalar[g]) { try { buf = await parcaliOku(gomulu.parcalar[g]); } catch { buf = null; } }
    if (!buf) {
      const kayit = await mdbAl(f.sha256);
      if (kayit) buf = kayit;
    }
    if (!buf && navigator.onLine) {
      try {
        motor.durum = 'indiriliyor'; motor.yuklenen = 0; motor.toplam = f.bytes; bildir();
        const r = await fetch(HF + f.file);
        if (r.ok) {
          const b = await r.arrayBuffer();
          if ((await ozet(b)) === f.sha256) { buf = b; await mdbKoy(f.sha256, b); }
        }
      } catch { /* çevrimdışı */ }
    }
    if (!buf) { eksik.push(f.file); continue; }
    buffers[g] = buf;
  }
  if (eksik.length) {
    motor.durum = 'eksik';
    motor.eksik = eksik;
    motor.hata = `Model dosyası eksik: ${eksik.join(', ')}`;
    for (const is of kuyruk.splice(0)) { bekleyen.delete(is.anahtar); is.red(new Error(motor.hata)); }
    bildir();
    return;
  }
  let wasm;
  try { wasm = await parcaliOku(window.AHENK_WASM_PARCALAR || []); } catch (e) { return yuklemeHatasi('worker', e.message); }
  const kod = URL.createObjectURL(new Blob([window.AHENK_ISCI_KODU], { type: 'text/javascript' }));
  let w;
  try { w = new Worker(kod); } catch (e) { return yuklemeHatasi('worker', String(e?.message || e)); }
  isci = w;
  sonSes = performance.now();
  w.onmessage = ({ data }) => { if (w === isci) mesaj(data); };
  w.onerror = (e) => { if (w === isci && motor.durum !== 'hazir') yuklemeHatasi('worker', e?.message || 'işçi açılamadı'); };
  motor.modelKaynak = 'gomulu';
  w.postMessage({ type: 'init', manifest: dosyaManifest, buffers, wasm }, [...Object.values(buffers), wasm]);
}

// Kullanıcının seçtiği .onnx dosyalarını doğrula, cihaza kaydet ve motoru yeniden başlat.
export async function modelDosyalariEkle(dosyalar) {
  if (!dosyaManifest) return { kabul: [], red: [...dosyalar].map((f) => f.name) };
  const kabul = [], red = [];
  for (const d of dosyalar) {
    const b = await d.arrayBuffer();
    const o = await ozet(b);
    const uyan = GRAFLAR.map((g) => dosyaManifest.files[g].f16).find((f) => f.sha256 === o);
    if (uyan) { await mdbKoy(o, b); kabul.push(uyan.file); } else red.push(d.name);
  }
  if (kabul.length) motoruBaslat();
  return { kabul, red };
}

// Bir cümlenin parçalarını (anlatıcı + farklı tonda konuşmalar) ayrı ayrı seslendirip tek ses dosyasında birleştirir.
const cokluOnbellek = new Map();
export function cokluHazirMi(segmentler) {
  return cokluOnbellek.has(`${kaliteAdim()}|${JSON.stringify(segmentler)}`) || segmentler.every((g) => hazirMi(g.metin, g.stil));
}
export async function seslendirCoklu(segmentler, oncelik = 0) {
  const anahtar = `${kaliteAdim()}|${JSON.stringify(segmentler)}`;
  if (cokluOnbellek.has(anahtar)) return cokluOnbellek.get(anahtar);
  const kayitlar = await Promise.all(segmentler.map((g) => seslendir(g.metin, oncelik, g.stil)));
  const sr = kayitlar[0].sr;
  const pcm = [];
  for (let i = 0; i < kayitlar.length; i++) {
    pcm.push(new Int16Array((await kayitlar[i].blob.arrayBuffer()).slice(44)));
    if (i < kayitlar.length - 1) pcm.push(new Int16Array(Math.round(sr * 0.08)));
  }
  const n = pcm.reduce((a, p) => a + p.length, 0);
  const f = new Float32Array(n);
  let o = 0;
  for (const p of pcm) { for (let i = 0; i < p.length; i++) f[o + i] = p[i] / 32767; o += p.length; }
  const blob = encodeWav(f, sr);
  const kayit = { url: URL.createObjectURL(blob), sure: n / sr, blob, sr };
  cokluOnbellek.set(anahtar, kayit);
  if (cokluOnbellek.size > 120) { const [k, v] = cokluOnbellek.entries().next().value; cokluOnbellek.delete(k); URL.revokeObjectURL(v.url); }
  return kayit;
}
