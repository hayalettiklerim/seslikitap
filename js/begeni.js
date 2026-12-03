// Beğeni sayacı: oylar öğretmenin Google E-Tablosuna (Apps Script web uygulaması) gider.
// - Her cihaz bir hikâyeye tek oy verir (👍 ya da 👎); aynı düğmeye yeniden basınca oy geri alınır.
// - Kişisel bilgi yok: cihaz için rastgele bir kimlik üretilir.
// - İnternet yoksa oy cihazda bekler, bağlantı gelince gönderilir.

const oku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };

const ADRES_DESENI = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
export const adresGecerli = (a) => ADRES_DESENI.test(String(a || '').trim());

export const begeni = {
  adres: null,
  ozet: oku('sk-begeni-ozet', {}), // { id: { b, d, t } }
  oylarim: oku('sk-oylarim', {}), // { id: 1 | -1 }
  sonYukleme: 0,
  degisti: () => {},
};

export function cihazKimligi() {
  let k = oku('sk-cihaz', null);
  if (!k || !/^[a-z0-9-]{8,48}$/.test(k)) {
    k = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`).toLowerCase();
    yaz('sk-cihaz', k);
  }
  return k;
}

export function adresAyarla(a) {
  const yeni = adresGecerli(a) ? a.trim() : null;
  const degisti = yeni !== begeni.adres;
  begeni.adres = yeni;
  if (degisti && yeni) ozetYukle();
}
export const acikMi = () => !!begeni.adres;
export const oyum = (id) => begeni.oylarim[id] || 0;
export function sayilar(id) {
  const o = begeni.ozet[id] || {};
  return { b: o.b || 0, d: o.d || 0 };
}
export const net = (id) => { const s = sayilar(id); return s.b - s.d; };

async function istek(govde) {
  // text/plain gövde: tarayıcı ön kontrol (CORS preflight) yapmaz, Apps Script doğrudan kabul eder
  const r = await fetch(begeni.adres, { method: 'POST', body: JSON.stringify(govde), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' });
  if (!r.ok) throw new Error(`Sunucu yanıtı ${r.status}`);
  const j = await r.json();
  if (!j.tamam) throw new Error(j.hata || 'Oy kaydedilemedi');
  return j;
}

// Oy ver: aynı oya yeniden basınca oy geri alınır (0)
export async function oyVer(oge, yon) {
  // sayaç henüz bağlanmadıysa oy cihazda bekler, bağlanınca gönderilir
  const id = oge.id;
  const eski = oyum(id);
  const yeni = eski === yon ? 0 : yon;
  // ekranda hemen göster
  const s = { ...(begeni.ozet[id] || { b: 0, d: 0 }), t: oge.baslik };
  if (eski === 1) s.b = Math.max(0, s.b - 1);
  if (eski === -1) s.d = Math.max(0, s.d - 1);
  if (yeni === 1) s.b++;
  if (yeni === -1) s.d++;
  begeni.ozet[id] = s;
  if (yeni) begeni.oylarim[id] = yeni; else delete begeni.oylarim[id];
  yaz('sk-oylarim', begeni.oylarim);
  yaz('sk-begeni-ozet', begeni.ozet);
  begeni.degisti();
  // kuyruğa koy (aynı hikâyenin bekleyen oyu varsa yenisiyle değiştir) ve gönder
  const kuyruk = oku('sk-oy-kuyruk', []).filter((x) => x.id !== id);
  kuyruk.push({ id, oy: yeni, baslik: oge.baslik });
  yaz('sk-oy-kuyruk', kuyruk);
  await kuyruguGonder();
  return yeni;
}

let gonderiliyor = false;
export async function kuyruguGonder() {
  if (!begeni.adres || gonderiliyor || !navigator.onLine) return;
  gonderiliyor = true;
  try {
    let kuyruk = oku('sk-oy-kuyruk', []);
    while (kuyruk.length) {
      const k = kuyruk[0];
      try {
        const j = await istek({ cihaz: cihazKimligi(), id: k.id, oy: k.oy, baslik: k.baslik });
        begeni.ozet[k.id] = { ...(begeni.ozet[k.id] || {}), b: j.b, d: j.d, t: k.baslik };
      } catch (e) {
        if (/Geçersiz/.test(e.message)) { /* bozuk kaydı at */ } else break; // ağ hatası: sonra yeniden dene
      }
      kuyruk = oku('sk-oy-kuyruk', []).filter((x) => !(x.id === k.id && x.oy === k.oy));
      yaz('sk-oy-kuyruk', kuyruk);
    }
    yaz('sk-begeni-ozet', begeni.ozet);
    begeni.degisti();
  } finally { gonderiliyor = false; }
}

// Bütün hikâyelerin toplamlarını getir
export async function ozetYukle() {
  if (!begeni.adres) return null;
  try {
    const r = await fetch(`${begeni.adres}?islem=ozet&t=${Date.now()}`, { redirect: 'follow', cache: 'no-store' });
    const j = await r.json();
    if (!j.tamam) throw new Error(j.hata || 'Özet alınamadı');
    begeni.ozet = j.ozet || {};
    // gönderilmeyi bekleyen oylarımızı da hesaba kat (ekranda geri gitmesin)
    for (const k of oku('sk-oy-kuyruk', [])) {
      const s = begeni.ozet[k.id] || (begeni.ozet[k.id] = { b: 0, d: 0, t: k.baslik });
      if (k.oy === 1) s.b++;
      if (k.oy === -1) s.d++;
    }
    begeni.sonYukleme = Date.now();
    yaz('sk-begeni-ozet', begeni.ozet);
    begeni.degisti();
    return begeni.ozet;
  } catch { return null; }
}

// Kurulumda adresi dener
export async function adresDene(a) {
  if (!adresGecerli(a)) throw new Error('Adres https://script.google.com/macros/s/…/exec biçiminde olmalı.');
  let r;
  try { r = await fetch(`${a.trim()}?islem=ozet&t=${Date.now()}`, { redirect: 'follow', cache: 'no-store' }); } catch { throw new Error('Adrese ulaşılamadı. Dağıtımda “Erişimi olanlar: Herkes” seçili mi?'); }
  let j;
  try { j = await r.json(); } catch { throw new Error('Adres yanıt verdi ama beklenen veri gelmedi. “Erişimi olanlar: Herkes” seçili mi ve kod tamamen yapıştırıldı mı?'); }
  if (!j.tamam) throw new Error(j.hata || 'Beklenmeyen yanıt');
  return Object.keys(j.ozet || {}).length;
}

addEventListener('online', () => kuyruguGonder());
