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
