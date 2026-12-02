// Cihazdan eklenen ses dosyalarını tarayıcının IndexedDB deposunda saklar.
const DB = 'sesli-kitaplik';
const TABLO = 'dosyalar';

function ac() {
  return new Promise((coz, red) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(TABLO, { keyPath: 'id' });
    r.onsuccess = () => coz(r.result);
    r.onerror = () => red(r.error);
  });
}

async function islem(kip, f) {
  const db = await ac();
  return new Promise((coz, red) => {
    const tx = db.transaction(TABLO, kip);
    const sonuc = f(tx.objectStore(TABLO));
    tx.oncomplete = () => coz(sonuc && 'result' in sonuc ? sonuc.result : undefined);
    tx.onerror = () => red(tx.error);
  });
}

export const dosyaDepo = {
  async hepsi() {
    try { return (await islem('readonly', (s) => s.getAll())) || []; } catch { return []; }
  },
  async ekle(kayit) {
    return islem('readwrite', (s) => s.put(kayit));
  },
  async sil(id) {
    return islem('readwrite', (s) => s.delete(id));
  },
};

// Bu cihazda eklenen hikâyelerin okuyan ses kayıtları (hikâye kimliği -> Blob)
function hsAc() {
  return new Promise((coz, red) => {
    const r = indexedDB.open('sesli-kitaplik-hses', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('ses');
    r.onsuccess = () => coz(r.result);
    r.onerror = () => red(r.error);
  });
}
export const hikayeSesDepo = {
  async al(id) { try { const db = await hsAc(); return await new Promise((coz) => { const q = db.transaction('ses').objectStore('ses').get(id); q.onsuccess = () => coz(q.result || null); q.onerror = () => coz(null); }); } catch { return null; } },
  async anahtarlar() { try { const db = await hsAc(); return await new Promise((coz) => { const q = db.transaction('ses').objectStore('ses').getAllKeys(); q.onsuccess = () => coz(q.result || []); q.onerror = () => coz([]); }); } catch { return []; } },
  async koy(id, blob) { const db = await hsAc(); await new Promise((coz, red) => { const tx = db.transaction('ses', 'readwrite'); if (blob) tx.objectStore('ses').put(blob, id); else tx.objectStore('ses').delete(id); tx.oncomplete = coz; tx.onerror = () => red(tx.error); }); },
};
