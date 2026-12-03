// Kartlar için özgün, basit SVG çizimler ve maskot "Pıtır" (baykuş). Hepsi bu uygulama için çizildi.
const B = '#ffffff';
const svg = (ic) => `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">${ic}</svg>`;

const CIZIMLER = {
  ay: `<circle cx="70" cy="48" r="30" fill="#fff6c2"/><circle cx="84" cy="38" r="26" fill="var(--kapak-zemin)"/>
       <circle cx="30" cy="30" r="3" fill="${B}"/><circle cx="22" cy="62" r="2" fill="${B}"/><circle cx="96" cy="86" r="2.5" fill="${B}"/>
       <path d="M30 96 l16-10 16 10 -6-18 14-10h-17l-7-17-7 17h-17l14 10z" fill="#ffd43b" transform="translate(-6 -8) scale(.8)"/>
       <rect x="44" y="84" width="34" height="22" rx="3" fill="${B}"/><path d="M44 86 l17 11 17-11" fill="none" stroke="#f08c7a" stroke-width="3"/>`,
  kazan: `<ellipse cx="60" cy="96" rx="34" ry="6" fill="rgba(0,0,0,.15)"/><path d="M26 54h68l-6 34a10 10 0 0 1-10 8H42a10 10 0 0 1-10-8z" fill="#495057"/>
       <rect x="22" y="48" width="76" height="10" rx="5" fill="#868e96"/><path d="M22 58c-8 0-8-12 0-12M98 58c8 0 8-12 0-12" fill="none" stroke="#868e96" stroke-width="4"/>
       <path d="M78 82h22l-3 12H81z" fill="#adb5bd"/><rect x="77" y="78" width="24" height="5" rx="2.5" fill="#ced4da"/>
       <path d="M46 40c-4-6 4-10 0-16M60 40c-4-6 4-10 0-16M74 40c-4-6 4-10 0-16" fill="none" stroke="${B}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,
  kurk: `<path d="M40 30h40l14 22-8 6-4-8v46H38V50l-4 8-8-6z" fill="#c9884e"/><path d="M40 30l20 20 20-20" fill="#e9b97a"/>
       <path d="M38 96h44" stroke="#8d5a2b" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="62" r="3" fill="#8d5a2b"/><circle cx="60" cy="76" r="3" fill="#8d5a2b"/>
       <path d="M86 26c6 0 10 4 10 10" fill="none" stroke="${B}" stroke-width="3" stroke-linecap="round"/><circle cx="98" cy="24" r="4" fill="#ffd43b"/>`,
  karinca: `<ellipse cx="60" cy="100" rx="40" ry="5" fill="rgba(0,0,0,.15)"/><circle cx="36" cy="66" r="11" fill="#3b2f2f"/><ellipse cx="58" cy="68" rx="10" ry="8" fill="#3b2f2f"/>
       <ellipse cx="82" cy="70" rx="15" ry="12" fill="#3b2f2f"/><path d="M50 74l-8 16M58 76v16M66 74l8 16" stroke="#3b2f2f" stroke-width="3" stroke-linecap="round"/>
       <path d="M32 56l-6-14M40 56l4-14" stroke="#3b2f2f" stroke-width="2.5" stroke-linecap="round"/><circle cx="33" cy="64" r="2.5" fill="${B}"/>
       <ellipse cx="62" cy="40" rx="9" ry="14" fill="#ffd43b" transform="rotate(25 62 40)"/><path d="M58 50l4-22" stroke="#e8a317" stroke-width="2"/>`,
  robot: `<rect x="34" y="38" width="52" height="42" rx="12" fill="${B}"/><circle cx="50" cy="58" r="7" fill="#4dabf7"/><circle cx="70" cy="58" r="7" fill="#4dabf7"/>
       <circle cx="52" cy="56" r="2.5" fill="${B}"/><circle cx="72" cy="56" r="2.5" fill="${B}"/><path d="M52 71q8 6 16 0" fill="none" stroke="#495057" stroke-width="3" stroke-linecap="round"/>
       <path d="M60 38V26" stroke="${B}" stroke-width="3"/><circle cx="60" cy="23" r="5" fill="#ff8787"/><rect x="42" y="82" width="36" height="16" rx="6" fill="#dee2e6"/>
       <path d="M88 86l14-14" stroke="#ffd43b" stroke-width="6" stroke-linecap="round"/><path d="M102 72l4-4" stroke="#495057" stroke-width="6" stroke-linecap="round"/>`,
  ruzgar: `<path d="M16 46h56a12 12 0 1 0-12-12" fill="none" stroke="${B}" stroke-width="6" stroke-linecap="round"/>
       <path d="M16 64h76a12 12 0 1 1-12 12" fill="none" stroke="${B}" stroke-width="6" stroke-linecap="round"/>
       <path d="M24 84h30" stroke="${B}" stroke-width="6" stroke-linecap="round" opacity=".7"/>
       <path d="M86 30v14l8-3" fill="none" stroke="#ffd43b" stroke-width="3" stroke-linecap="round"/><circle cx="84" cy="44" r="4" fill="#ffd43b"/>`,
  yildiz: `<path d="M60 18l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#ffd43b"/>
       <circle cx="50" cy="54" r="3" fill="#5c3d00"/><circle cx="70" cy="54" r="3" fill="#5c3d00"/><path d="M52 64q8 6 16 0" fill="none" stroke="#5c3d00" stroke-width="3" stroke-linecap="round"/>
       <rect x="36" y="92" width="48" height="16" rx="8" fill="#ff6b6b"/><rect x="52" y="90" width="16" height="4" rx="2" fill="#495057"/>`,
  bulut: `<path d="M30 70a16 16 0 0 1 6-31 22 22 0 0 1 42-4 18 18 0 0 1 12 35z" fill="${B}"/>
       <circle cx="50" cy="56" r="3" fill="#495057"/><circle cx="68" cy="56" r="3" fill="#495057"/><path d="M53 63q6 4 12 0" fill="none" stroke="#495057" stroke-width="2.5" stroke-linecap="round"/>
       <path d="M40 80l-4 10M56 82l-4 10M72 80l-4 10" stroke="#74c0fc" stroke-width="4" stroke-linecap="round"/>
       <path d="M86 92c0-8 10-8 10 0 0-8 10-8 10 0" fill="#ff8fab"/>`,
  kitap: `<path d="M20 34q20-8 40 4v62q-20-12-40-4z" fill="${B}"/><path d="M100 34q-20-8-40 4v62q20-12 40-4z" fill="#f1f3f5"/>
       <path d="M28 48h22M28 58h22M28 68h16M70 48h22M70 58h22M70 68h18" stroke="#adb5bd" stroke-width="3" stroke-linecap="round"/>
       <path d="M60 22l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd43b"/>`,
  kalem: `<path d="M30 92l8-24 46-46 16 16-46 46z" fill="#ffd43b"/><path d="M84 22l16 16 6-6a6 6 0 0 0 0-8l-8-8a6 6 0 0 0-8 0z" fill="#ff8787"/>
       <path d="M30 92l8-24 16 16z" fill="#f1d3a8"/><path d="M30 92l4-11 7 7z" fill="#495057"/><path d="M64 98h30" stroke="${B}" stroke-width="5" stroke-linecap="round"/>`,
  nota: `<path d="M48 84V36l42-10v48" fill="none" stroke="${B}" stroke-width="7" stroke-linejoin="round"/>
       <ellipse cx="40" cy="86" rx="11" ry="9" fill="${B}"/><ellipse cx="82" cy="76" rx="11" ry="9" fill="${B}"/>
       <path d="M48 46l42-10" stroke="${B}" stroke-width="7"/><circle cx="22" cy="40" r="4" fill="#ffd43b"/><circle cx="100" cy="98" r="3" fill="#ffd43b"/>`,
  gol: `<ellipse cx="60" cy="86" rx="46" ry="16" fill="#74c0fc"/><path d="M22 84q10-6 20 0t20 0 20 0 20 0" fill="none" stroke="${B}" stroke-width="3" stroke-linecap="round"/>
       <rect x="62" y="40" width="26" height="22" rx="5" fill="${B}"/><path d="M60 42h30" stroke="#dee2e6" stroke-width="4" stroke-linecap="round"/>
       <path d="M70 62q-4 10-12 16" fill="none" stroke="${B}" stroke-width="4" stroke-linecap="round"/><ellipse cx="44" cy="30" rx="12" ry="4" fill="#ffd43b" transform="rotate(-20 44 30)"/>
       <path d="M36 50l18-14" stroke="#adb5bd" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="52" r="5" fill="${B}"/>`,
  esek: `<ellipse cx="60" cy="102" rx="38" ry="5" fill="rgba(0,0,0,.15)"/><rect x="34" y="56" width="52" height="28" rx="14" fill="#adb5bd"/>
       <path d="M40 82v18M50 82v18M72 82v18M82 82v18" stroke="#868e96" stroke-width="6" stroke-linecap="round"/>
       <path d="M78 60l12-24" stroke="#adb5bd" stroke-width="14" stroke-linecap="round"/><ellipse cx="94" cy="34" rx="11" ry="9" fill="#adb5bd"/>
       <path d="M88 26l-4-14M96 26l2-14" stroke="#adb5bd" stroke-width="5" stroke-linecap="round"/><circle cx="96" cy="32" r="2" fill="#343a40"/>
       <path d="M34 62q-10 2-10 14" fill="none" stroke="#868e96" stroke-width="3" stroke-linecap="round"/><rect x="48" y="50" width="22" height="10" rx="4" fill="#ff8787"/>`,
  kaplumbaga: `<ellipse cx="60" cy="96" rx="40" ry="5" fill="rgba(0,0,0,.15)"/><path d="M26 82a34 30 0 0 1 68 0z" fill="#51cf66"/>
       <path d="M44 60l16-8 16 8-4 16H48z" fill="#2f9e44" opacity=".6"/><circle cx="100" cy="76" r="10" fill="#8ce99a"/><circle cx="103" cy="73" r="2" fill="#343a40"/>
       <path d="M34 82v10M50 84v10M70 84v10M86 82v10" stroke="#8ce99a" stroke-width="7" stroke-linecap="round"/><path d="M20 82l-6 4" stroke="#8ce99a" stroke-width="5" stroke-linecap="round"/>`,
  aslan: `<circle cx="60" cy="58" r="32" fill="#f08c00"/><circle cx="60" cy="60" r="22" fill="#ffd43b"/>
       <circle cx="52" cy="56" r="3" fill="#343a40"/><circle cx="68" cy="56" r="3" fill="#343a40"/><ellipse cx="60" cy="66" rx="5" ry="3.5" fill="#a0522d"/>
       <path d="M54 72q6 5 12 0" fill="none" stroke="#343a40" stroke-width="2.5" stroke-linecap="round"/><circle cx="42" cy="38" r="6" fill="#ffd43b"/><circle cx="78" cy="38" r="6" fill="#ffd43b"/>
       <ellipse cx="94" cy="96" rx="9" ry="6" fill="#ced4da"/><circle cx="88" cy="91" r="3.5" fill="#ced4da"/><circle cx="100" cy="91" r="3.5" fill="#ced4da"/><path d="M103 98q8 2 10-4" fill="none" stroke="#ced4da" stroke-width="2"/>`,
  kus: `<path d="M20 96h80" stroke="#8d6e63" stroke-width="5" stroke-linecap="round"/><ellipse cx="56" cy="70" rx="22" ry="18" fill="#343a40"/>
       <circle cx="72" cy="54" r="12" fill="#343a40"/><circle cx="76" cy="52" r="2.5" fill="${B}"/><path d="M84 54l12 4-12 4z" fill="#ffa94d"/>
       <path d="M40 70q-14 8-18 2" fill="#495057"/><path d="M50 88v8M60 88v8" stroke="#ffa94d" stroke-width="3"/><path d="M92 62l10 6-8 6z" fill="#ffd43b"/><circle cx="98" cy="66" r="2" fill="#f59f00"/>`,
  damla: `<path d="M60 16C46 40 34 56 34 72a26 26 0 0 0 52 0c0-16-12-32-26-56z" fill="#74c0fc"/><path d="M48 70a12 12 0 0 0 10 14" fill="none" stroke="${B}" stroke-width="4" stroke-linecap="round" opacity=".8"/>
       <circle cx="52" cy="66" r="3" fill="#1c3d5a"/><circle cx="68" cy="66" r="3" fill="#1c3d5a"/><path d="M54 76q6 5 12 0" fill="none" stroke="#1c3d5a" stroke-width="2.5" stroke-linecap="round"/>
       <circle cx="96" cy="26" r="10" fill="#ffd43b"/><path d="M18 34a8 8 0 0 1 14-4 7 7 0 0 1 10 8H18z" fill="${B}"/>`,
  yaprak: `<path d="M60 102V58" stroke="#8d6e63" stroke-width="5" stroke-linecap="round"/><path d="M60 60C30 58 22 30 28 18c20 0 40 12 32 42z" fill="#69db7c"/>
       <path d="M60 64c26-6 34-30 30-42-18 2-36 16-30 42z" fill="#40c057"/><path d="M58 58L36 28M62 62L84 30" stroke="#2b8a3e" stroke-width="2" opacity=".6"/>
       <circle cx="100" cy="16" r="8" fill="#ffd43b"/><path d="M40 102h40" stroke="#a9845a" stroke-width="6" stroke-linecap="round"/>`,
  kalp: `<path d="M60 96C26 72 18 54 24 40a18 18 0 0 1 36-2 18 18 0 0 1 36 2c6 14-2 32-36 58z" fill="#ff6b6b"/>
       <path d="M36 44a8 8 0 0 1 10-6" fill="none" stroke="${B}" stroke-width="4" stroke-linecap="round" opacity=".8"/>
       <circle cx="98" cy="24" r="4" fill="#ffd43b"/><circle cx="20" cy="86" r="3" fill="#ffd43b"/><path d="M90 92l4-8 4 8-8-4h8z" fill="${B}"/>`,
  miknatis: `<path d="M36 30v34a24 24 0 0 0 48 0V30H70v34a10 10 0 0 1-20 0V30z" fill="#fa5252"/><rect x="36" y="22" width="14" height="12" fill="#dee2e6"/><rect x="70" y="22" width="14" height="12" fill="#dee2e6"/>
       <path d="M26 16l6 6M60 6v8M94 16l-6 6" stroke="#ffd43b" stroke-width="3" stroke-linecap="round"/><path d="M50 98h20" stroke="#adb5bd" stroke-width="4" stroke-linecap="round"/><path d="M54 104h12" stroke="#adb5bd" stroke-width="3" stroke-linecap="round"/>`,
};

const KATEGORI_CIZIM = { masal: 'ay', fıkra: 'kazan', fabl: 'karinca', öykü: 'kitap', değerler: 'kalp', bilim: 'damla' };

export function cizimAdi(oge) {
  if (oge.ikon && CIZIMLER[oge.ikon]) return oge.ikon;
  if (oge.tur === 'ses') return 'nota';
  if (oge.kaynak === 'kullanici') return 'kalem';
  return KATEGORI_CIZIM[(oge.kategori || '').toLocaleLowerCase('tr')] || 'kitap';
}
export const cizim = (ad) => svg(CIZIMLER[ad] || CIZIMLER.kitap);

// Maskot: Pıtır baykuş (özgün çizim). Aksesuarlar rozetlerle açılır.
export const AKSESUARLAR = [
  ['sapka', 'Şapka', 'ilk'], ['gozluk', 'Gözlük', 'bes'], ['tac', 'Taç', 'on'], ['atki', 'Atkı', 'otuz'], ['papyon', 'Papyon', 'seri3'],
  ['kulaklik', 'Kulaklık', 'sureli'], ['madalya', 'Madalya', 'hedef'], ['gecelik', 'Gece başlığı', 'gece'], ['mikrofon', 'Mikrofon', 'okudum'], ['pelerin', 'Pelerin', 'soru'],
];
const AKS_SVG = {
  pelerin: '<path d="M40 90c-14 20-14 44-6 58h92c8-14 8-38-6-58" fill="#e03131"/><path d="M40 90c-8 14-8 30-4 44" fill="none" stroke="#c92a2a" stroke-width="3"/>',
  sapka: '<rect x="50" y="10" width="60" height="22" rx="4" fill="#343a40"/><rect x="38" y="28" width="84" height="8" rx="4" fill="#343a40"/><rect x="50" y="22" width="60" height="6" fill="#e64980"/>',
  tac: '<path d="M52 34l4-22 12 12 12-16 12 16 12-12 4 22z" fill="#fcc419" stroke="#f08c00" stroke-width="2"/><circle cx="80" cy="26" r="4" fill="#e03131"/><circle cx="64" cy="28" r="3" fill="#4dabf7"/><circle cx="96" cy="28" r="3" fill="#4dabf7"/>',
  gecelik: '<path d="M44 40c6-26 34-34 60-18 12 8 18 20 30 26l-8 6c-10-4-16-12-26-14-20-4-40 2-52 6z" fill="#748ffc"/><circle cx="138" cy="50" r="7" fill="#fff"/><path d="M48 40c20-8 40-8 58-2" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 6" stroke-linecap="round"/>',
  kulaklik: '<path d="M36 66c0-36 88-36 88 0" fill="none" stroke="#343a40" stroke-width="7"/><rect x="28" y="56" width="14" height="24" rx="6" fill="#4dabf7"/><rect x="118" y="56" width="14" height="24" rx="6" fill="#4dabf7"/>',
  gozluk: '<circle cx="60" cy="66" r="17" fill="rgba(165,216,255,.25)" stroke="#212529" stroke-width="4"/><circle cx="100" cy="66" r="17" fill="rgba(165,216,255,.25)" stroke="#212529" stroke-width="4"/><path d="M77 64h6" stroke="#212529" stroke-width="4"/>',
  atki: '<path d="M46 92q34 14 68 0l2 12q-36 14-72 0z" fill="#fa5252"/><path d="M98 100l6 30-12 2-4-28z" fill="#fa5252"/><path d="M52 96l4 8M64 99l3 9M76 100v9M88 99l-2 9M100 97l-3 8" stroke="#fff" stroke-width="3"/>',
  papyon: '<path d="M80 98l-18-10v20zM80 98l18-10v20z" fill="#7048e8"/><circle cx="80" cy="98" r="5" fill="#5f3dc4"/>',
  madalya: '<path d="M70 96l10 18 10-18" fill="none" stroke="#228be6" stroke-width="6"/><circle cx="80" cy="120" r="10" fill="#fcc419" stroke="#f08c00" stroke-width="2"/><path d="M80 114l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#fff"/>',
  mikrofon: '<path d="M132 104l-12 26" stroke="#495057" stroke-width="5" stroke-linecap="round"/><circle cx="134" cy="98" r="9" fill="#868e96"/><path d="M128 94l12 8M128 100l10 6" stroke="#495057" stroke-width="1.5"/>',
};
const KATMAN_ONCE = ['pelerin'];
export function maskotSvg(giyilen = []) {
  const once = giyilen.filter((a) => KATMAN_ONCE.includes(a)).map((a) => AKS_SVG[a]).join('');
  const sonra = giyilen.filter((a) => !KATMAN_ONCE.includes(a) && AKS_SVG[a]).map((a) => AKS_SVG[a]).join('');
  return `<svg viewBox="0 0 160 160" aria-hidden="true" focusable="false">
  <ellipse class="m-golge" cx="80" cy="150" rx="44" ry="6" fill="rgba(0,0,0,.12)"/><g class="m-tum">${once}
  <path d="M38 60c0-30 18-44 42-44s42 14 42 44v52c0 22-18 36-42 36s-42-14-42-36z" fill="var(--maskot, #8d6e63)"/>
  <path d="M40 34l14 16M120 34l-14 16" stroke="var(--maskot, #8d6e63)" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="80" cy="112" rx="26" ry="28" fill="#fff3e0"/>
  <path d="M66 104q4 4 8 0M78 112q4 4 8 0M66 120q4 4 8 0M86 104q4 4 8 0" fill="none" stroke="#e0c3a0" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="60" cy="66" r="15" fill="#fff"/><circle cx="100" cy="66" r="15" fill="#fff"/>
  <g class="m-gozler"><circle class="goz" cx="62" cy="68" r="8" fill="#2b2d42"/><circle class="goz" cx="98" cy="68" r="8" fill="#2b2d42"/>
  <circle cx="65" cy="64" r="3" fill="#fff"/><circle cx="101" cy="64" r="3" fill="#fff"/></g>
  <g class="m-kapak"><rect x="44" y="50" width="32" height="32" rx="16" fill="var(--maskot, #8d6e63)"/><rect x="84" y="50" width="32" height="32" rx="16" fill="var(--maskot, #8d6e63)"/></g>
  <path class="m-gaga-alt" d="M75 85l5 9 5-9z" fill="#e09a00"/>
  <path class="m-gaga" d="M72 81h16l-8 8z" fill="#ffb703"/>
  <path class="m-kanat m-sol" d="M38 96c-12 6-14 22-6 30" fill="none" stroke="var(--maskot, #8d6e63)" stroke-width="10" stroke-linecap="round"/>
  <path class="m-kanat m-sag" d="M122 96c12 6 14 22 6 30" fill="none" stroke="var(--maskot, #8d6e63)" stroke-width="10" stroke-linecap="round"/>
  <rect x="52" y="122" width="56" height="20" rx="4" fill="var(--vurgu)"/><path d="M80 122v20" stroke="#fff" stroke-width="2"/>${sonra}</g>
</svg>`;
}
const AKS_KUTU = { sapka: '34 2 92 40', gozluk: '38 44 84 44', tac: '46 4 68 38', atki: '40 84 80 56', papyon: '56 80 48 36', kulaklik: '22 24 116 62', madalya: '62 90 36 44', gecelik: '38 4 112 56', mikrofon: '112 84 34 50', pelerin: '24 84 112 68' };
export const aksesuarSvg = (ad) => `<svg viewBox="${AKS_KUTU[ad] || '20 0 130 160'}" aria-hidden="true">${AKS_SVG[ad] || ''}</svg>`;
export const MASKOT = maskotSvg();
