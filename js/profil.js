// Çocuk profilleri: her profilin istatistiği, rozetleri, ilerlemesi, ayarları ve maskot giysileri ayrı tutulur.
const oku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };

export const AVATARLAR = [
  ['🦉', '#a0715a'], ['🦊', '#ff922b'], ['🐼', '#868e96'], ['🐯', '#fab005'], ['🐸', '#51cf66'], ['🐰', '#f783ac'],
  ['🦁', '#f59f00'], ['🐧', '#339af0'], ['🐢', '#20c997'], ['🦄', '#cc5de8'], ['🐶', '#d9480f'], ['🐱', '#ffa94d'],
];
const PROFIL_ANAHTARLARI = ['istat', 'ilerleme', 'son', 'rozet', 'ayar', 'giysi', 'kelimeler', 'cicek'];

let profiller = oku('sk-profiller', null);
if (!profiller || !profiller.length) {
  // ilk kurulum: önceki sürümün kayıtları ilk profile taşınır
  const eskiAyar = oku('sk-ayar', {});
  profiller = [{ id: 'p1', ad: eskiAyar.ad || 'Ben', avatar: 0 }];
  for (const k of PROFIL_ANAHTARLARI) {
    const v = localStorage.getItem(`sk-${k}`);
    if (v !== null) localStorage.setItem(`sk-p1-${k}`, v);
  }
  yaz('sk-profiller', profiller);
}
let aktif = oku('sk-aktif', profiller[0].id);
if (!profiller.some((p) => p.id === aktif)) aktif = profiller[0].id;

export const profil = {
  hepsi: () => profiller,
  aktif: () => profiller.find((p) => p.id === aktif),
  aktifId: () => aktif,
  oku: (k, v) => oku(`sk-${aktif}-${k}`, v),
  yaz: (k, v) => yaz(`sk-${aktif}-${k}`, v),
  // Bellekteki aktif profil değişmez; sayfa yeniden yüklenince yeni profil açılır (geçişte veri karışmasın diye)
  sec(id) { yaz('sk-aktif', id); try { sessionStorage.setItem('sk-secildi', '1'); } catch { /* */ } },
  secildiMi() { try { return !!sessionStorage.getItem('sk-secildi'); } catch { return true; } },
  ekle(ad, avatar) {
    const id = `p${Date.now().toString(36)}`;
    profiller.push({ id, ad, avatar });
    yaz('sk-profiller', profiller);
    return id;
  },
  guncelle(id, ad, avatar) {
    const p = profiller.find((x) => x.id === id);
    if (p) { p.ad = ad; p.avatar = avatar; yaz('sk-profiller', profiller); }
  },
  sil(id) {
    if (profiller.length < 2) return false;
    profiller = profiller.filter((p) => p.id !== id);
    yaz('sk-profiller', profiller);
    for (const k of PROFIL_ANAHTARLARI) localStorage.removeItem(`sk-${id}-${k}`);
    if (aktif === id) { aktif = profiller[0].id; yaz('sk-aktif', aktif); }
    return true;
  },
  // yedek için: bütün profillerin verisi
  disaAktar() {
    const veri = {};
    for (const p of profiller) for (const k of PROFIL_ANAHTARLARI) { const v = localStorage.getItem(`sk-${p.id}-${k}`); if (v !== null) veri[`sk-${p.id}-${k}`] = v; }
    return { profiller, veri };
  },
  iceAktar({ profiller: yeni, veri }) {
    if (!Array.isArray(yeni) || !yeni.length) return;
    profiller = yeni;
    yaz('sk-profiller', profiller);
    for (const [k, v] of Object.entries(veri || {})) if (/^sk-p[\w]+-\w+$/.test(k)) localStorage.setItem(k, v);
    aktif = profiller[0].id;
    yaz('sk-aktif', aktif);
  },
};

export function avatarEl(p, sinif = 'avatar') {
  const [emoji, renk] = AVATARLAR[p?.avatar ?? 0] || AVATARLAR[0];
  const s = document.createElement('span');
  s.className = sinif;
  s.style.setProperty('--av', renk);
  s.textContent = emoji;
  return s;
}
