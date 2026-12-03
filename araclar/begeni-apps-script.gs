/**
 * Sesli Kitaplık — beğeni sayacı (Google Apps Script)
 *
 * Bu kod, bağlı olduğu Google E-Tablo'ya oyları yazar:
 *   "Oylar" sayfası : her cihazın her hikâyeye verdiği tek oy (cihaz başına bir satır)
 *   "Özet"  sayfası : hikâye başına toplam 👍 / 👎 (uygulama bu sayfayı okur)
 *
 * Kurulum: E-Tablo → Uzantılar → Apps Script → bu kodu yapıştırın → Dağıt → Yeni dağıtım
 *          → Tür: Web uygulaması · Yürütme: Ben · Erişimi olanlar: Herkes → Dağıt.
 * Kişisel bilgi toplanmaz; yalnızca cihaza verilen rastgele bir numara tutulur.
 */
const SAYFA_OY = 'Oylar';
const SAYFA_OZET = 'Özet';

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.islem === 'oy') return oyKaydet_(p);
  return json_({ tamam: true, ozet: ozetOku_() });
}

function doPost(e) {
  let v = {};
  try { v = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { /* geçersiz */ }
  return oyKaydet_(v);
}

function oyKaydet_(v) {
  const cihaz = String(v.cihaz || '');
  const id = String(v.id || '');
  const oy = Number(v.oy);
  const baslik = String(v.baslik || '').slice(0, 150);
  if (!/^[a-z0-9-]{8,48}$/.test(cihaz) || !id || id.length > 150 || [1, -1, 0].indexOf(oy) < 0) {
    return json_({ tamam: false, hata: 'Geçersiz oy' });
  }
  // aynı cihazdan kısa sürede çok fazla istek gelmesin
  const onbellek = CacheService.getScriptCache();
  const sayKey = 'say:' + cihaz;
  const say = Number(onbellek.get(sayKey) || 0);
  if (say > 300) return json_({ tamam: false, hata: 'Çok fazla istek' });
  onbellek.put(sayKey, String(say + 1), 21600);

  const kilit = LockService.getScriptLock();
  kilit.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive();
    const oyS = sayfa_(ss, SAYFA_OY, ['Zaman', 'Cihaz', 'Hikâye kimliği', 'Hikâye', 'Oy', 'Anahtar']);
    const ozS = sayfa_(ss, SAYFA_OZET, ['Hikâye kimliği', 'Hikâye', '👍 Beğeni', '👎 Beğenmeme', 'Net', 'Son oy']);
    const anahtar = cihaz + '|' + id;

    // bu cihazın bu hikâyeye önceki oyu
    let eski = 0;
    const bulunan = oyS.getRange('F:F').createTextFinder(anahtar).matchEntireCell(true).findNext();
    if (bulunan) {
      const r = bulunan.getRow();
      eski = Number(oyS.getRange(r, 5).getValue()) || 0;
      oyS.getRange(r, 1, 1, 5).setValues([[new Date(), cihaz, id, baslik, oy]]);
    } else if (oy !== 0) {
      oyS.appendRow([new Date(), cihaz, id, baslik, oy, anahtar]);
    }

    // özet satırını güncelle
    const ozBul = ozS.getRange('A:A').createTextFinder(id).matchEntireCell(true).findNext();
    let satir, deger;
    if (ozBul) { satir = ozBul.getRow(); deger = ozS.getRange(satir, 1, 1, 5).getValues()[0]; }
    else { satir = ozS.getLastRow() + 1; deger = [id, baslik, 0, 0, 0]; }
    let b = Number(deger[2]) || 0, d = Number(deger[3]) || 0;
    if (eski === 1) b--; if (eski === -1) d--;
    if (oy === 1) b++; if (oy === -1) d++;
    b = Math.max(0, b); d = Math.max(0, d);
    ozS.getRange(satir, 1, 1, 6).setValues([[id, baslik || deger[1], b, d, b - d, new Date()]]);
    onbellek.remove('ozet');
    return json_({ tamam: true, id: id, b: b, d: d });
  } finally {
    kilit.releaseLock();
  }
}

function ozetOku_() {
  const onbellek = CacheService.getScriptCache();
  const hazir = onbellek.get('ozet');
  if (hazir) return JSON.parse(hazir);
  const ss = SpreadsheetApp.getActive();
  const ozS = ss.getSheetByName(SAYFA_OZET);
  const sonuc = {};
  if (ozS && ozS.getLastRow() > 1) {
    ozS.getRange(2, 1, ozS.getLastRow() - 1, 4).getValues().forEach(function (r) {
      if (r[0]) sonuc[String(r[0])] = { b: Number(r[2]) || 0, d: Number(r[3]) || 0, t: String(r[1] || '') };
    });
  }
  try { onbellek.put('ozet', JSON.stringify(sonuc), 30); } catch (err) { /* çok büyükse önbelleğe alma */ }
  return sonuc;
}

function sayfa_(ss, ad, basliklar) {
  let s = ss.getSheetByName(ad);
  if (!s) {
    s = ss.insertSheet(ad);
    s.getRange(1, 1, 1, basliklar.length).setValues([basliklar]).setFontWeight('bold');
    s.setFrozenRows(1);
    // kimlikler tarih/sayıya dönüşmesin
    if (ad === SAYFA_OY) { s.getRange('B:C').setNumberFormat('@'); s.getRange('F:F').setNumberFormat('@'); s.hideColumns(6); }
    else s.getRange('A:A').setNumberFormat('@');
  }
  return s;
}

function json_(veri) {
  return ContentService.createTextOutput(JSON.stringify(veri)).setMimeType(ContentService.MimeType.JSON);
}

/** İsteğe bağlı: Özet sayfası bozulursa Oylar sayfasından baştan hesaplar (Apps Script'te bu işlevi seçip ▶ Çalıştır). */
function ozetiYenidenHesapla() {
  const ss = SpreadsheetApp.getActive();
  const oyS = sayfa_(ss, SAYFA_OY, ['Zaman', 'Cihaz', 'Hikâye kimliği', 'Hikâye', 'Oy', 'Anahtar']);
  const ozS = sayfa_(ss, SAYFA_OZET, ['Hikâye kimliği', 'Hikâye', '👍 Beğeni', '👎 Beğenmeme', 'Net', 'Son oy']);
  const t = {};
  if (oyS.getLastRow() > 1) {
    oyS.getRange(2, 1, oyS.getLastRow() - 1, 5).getValues().forEach(function (r) {
      const id = String(r[2]); if (!id) return;
      t[id] = t[id] || { baslik: r[3], b: 0, d: 0, son: r[0] };
      if (Number(r[4]) === 1) t[id].b++; if (Number(r[4]) === -1) t[id].d++;
      if (r[0] > t[id].son) t[id].son = r[0];
    });
  }
  if (ozS.getLastRow() > 1) ozS.getRange(2, 1, ozS.getLastRow() - 1, 6).clearContent();
  const satirlar = Object.keys(t).map(function (id) { return [id, t[id].baslik, t[id].b, t[id].d, t[id].b - t[id].d, t[id].son]; });
  if (satirlar.length) ozS.getRange(2, 1, satirlar.length, 6).setValues(satirlar);
  CacheService.getScriptCache().remove('ozet');
}
