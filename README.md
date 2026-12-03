# Sesli Kitaplık

Hikâyeleri **Ahenk** Türkçe sesiyle okuyan, podcast modu olan, sade bir sesli kitap uygulaması.
Telefon, tablet ve bilgisayarda çalışır; kurulum gerektirmez. Ses modeli tarayıcının içinde çalışır,
metinler hiçbir sunucuya gönderilmez.

## Neler var?

- **Ana Sayfa (pano):** maskot Pıtır, günlük dinleme hedefi, bugün/seri/biten hikâye/toplam süre, "Kaldığın yerden devam et",
  **süreli okuma** (5–30 dk; süre bitince Ahenk "Süre doldu!" der ve durur), rozetler.
- **Sürüm 3.1 yenilikleri:** İngilizce hikâyelerde **dokunmalı kelime sözlüğü** (anlam + İngilizce okunuş + Türkçesi Ahenk'le)
  ve hikâye sonunda **"Bu hikâyede öğrendiğim kelimeler"** kartı, **ana ekrana ekle rehberi** (Android, iPhone/iPad,
  bilgisayar), **ahşap kitap rafı** ve kitap açılma geçişi, yatay tablette **iki sayfalık kitap** görünümü, **canlı Pıtır**
  (göz kırpar, okurken gagası oynar, hikâye bitince konfetiyle dans eder ve konuşma balonuyla ipucu verir),
  **kategori renkleri**, günün saatine göre değişen ana sayfa sahnesi ve akşam öne çıkan Uyku masalı, hedef tamamlanınca
  **açan çiçek**.
- **Sürüm 3.0 yenilikleri:** hikâye **paylaşma** (WhatsApp, Telegram, e-posta, kopyala; bağlantı hikâyeyi doğrudan açar),
  **Olayları sırala** (4 resimli kartı sürükleyerek sıraya koyma), **karakter sesleri** (tırnak içindeki konuşmalar
  Ahenk'in neşeli/üzgün/şaşkın/kızgın/sakin tonlarıyla), kodla üretilen **fon sesleri** (hafif müzik, yağmur, orman, deniz),
  **veli mesajı** (Öğretmen → profiller → 💬; haftalık özet WhatsApp'a hazır), 7 bölgeden **yöresel masallar** ve
  tıklanabilir bölge haritası, ana sayfada o tarihte çıkan **belirli gün hikâyeleri**, Türkçe anlamlı **İngilizce
  hikâyeler** (İngilizcesi cihazın sesiyle) ve **Uygulama Hakkında** bölümü.
- **24 hikâye**, yaş gruplarına göre (5–7, 8–10, 11–13): masal, fabl, Nasreddin Hoca fıkraları, değerler eğitimi ve bilim
  öyküleri. Her hikâyenin sonunda 3 soru; doğru cevaplar yıldız kazandırır.
- **Sürüm 3.4 — beğeni sayacı:** hikâyelere 👍 / 👎 (her cihaz bir hikâyeye bir oy, yeniden basınca geri alınır),
  "🏆 En beğenilenler" sıralaması ve Öğretmen panelinde istatistik. Oylar öğretmenin Google E-Tablosunda toplanır
  (`araclar/begeni-apps-script.gs`; kurulum adımları Öğretmen paneli → Beğeni istatistikleri → ⚙️ Kurulum'da).
  Apps Script adresi `eklenenler/ogretmen.json`'a yazılır, bütün cihazlar oradan alır.
- **Sürüm 3.2:** Hikâye ekleme yalnızca şifreli **Öğretmen panelinde**. Paneldeki ekleme, düzenleme, silme, gizleme ve soru
  değişiklikleri GitHub'a (`eklenenler/liste.json`, `eklenenler/ogretmen.json`) yazılır; linke giren herkes en son hâlini görür.
- **Hikâye ekleme (şifreli):** Öğretmen panelinde "Hikâye yaz" ya da "Dosyadan ekle" (**PDF, Word .docx, .txt**). Şifre:
  **a1s2d3** (Öğretmen panelinden değiştirilebilir; aynı şifre Öğretmen panelini de açar).
- **Okuyan ses:** Hikâye eklerken ya da düzenlerken "Ahenk okusun", "Ses dosyası yükle" (MP3, M4A, WAV, OGG…) ya da
  "Şimdi kaydet" (mikrofonla canlı kayıt) seçilebilir. Okuma ekranındaki **Kim okusun? Ahenk / Kendi sesimiz** ile ikisi
  arasında geçilir; kendi seste de kaldığı yerden devam ve cümleye dokununca o noktaya atlama (yaklaşık) çalışır.
- **Eklenenler klasörü:** GitHub yayın kurulumu yapılınca eklenen hikâyeler depodaki `eklenenler/` klasörüne kaydedilir
  (metin + orijinal PDF/DOCX/TXT) ve linke giren herkes en güncel hâlini görür. Düzenleme ve silme de uygulamadan yapılır.
- **Çocuk profilleri:** "Kim dinliyor?" ekranı; her çocuğun istatistiği, rozetleri, ilerlemesi ve teması ayrı tutulur.
- **Pıtır'ın dolabı:** 10 rozetin her biri maskota bir giysi açar (şapka, gözlük, taç, atkı, papyon, kulaklık…).
- **Öğretmen modu (şifreli):** sol alttaki "Öğretmen" düğmesi. Hikâye ekle/düzenle/sil, hikâyeleri çocuklardan gizle,
  soru yaz, profil ekle/sil, yedek al/yükle. İlk girişte şifre belirlenir.
- **Akıllı tahta modu:** büyük yazı ve düğmeler; okuma ekranında "Tam ekran".
- **Uyku masalı:** Gece Masalı teması, daha yavaş okuma, son saniyelerde kısılan ses ve "İyi geceler" ekranı.
- **Kendi sesimle oku:** çocuk hikâyeyi mikrofonla okur; süresi ve dakikadaki kelime sayısı Ahenk'le karşılaştırılır.
- **10 tema:** Gökkuşağı, Okyanus, Orman, Uzay, Şeker, Gün Batımı, Kutup, Dinozor, Gece Masalı, Klasik Kâğıt (Temalar bölümü).
- **Ekran kapalıyken okuma:** Bölüm önceden hazırlanıp tek parça hâlinde çalınır; kilit ekranından ve kulaklıktan
  oynat/duraklat/durdur/ileri-geri yapılabilir. İstenirse Temalar → "Ekran kapalıyken" → "Ekran kapanınca durdur".

- **Kitaplık**: Uygulamanın hafızasındaki hikâyeler (`js/hikayeler.js`), arama ve kategoriler.
  Okuma ekranında okunan cümle vurgulanır; bir cümleye dokununca oradan okumaya başlar. Kaldığınız yer hatırlanır.
- **Podcast modu**: Bütün bölümler arka arkaya çalar. Bölüm anonsu ("Bölüm 3. Kazan Doğurdu."), karışık çalma, uyku zamanlayıcısı.
- **Ses dosyaları**: `sesler/` klasörüne attığınız MP3/M4A/WAV/OGG dosyaları ve telefondan/tabletten seçtiğiniz dosyalar
  (bu dosyalar cihazda saklanır).
- **Hikâye ekleme**: Uygulamanın içinden ya da `hikayeler/` klasörüne `.txt` dosyası atarak.
- Okuma hızı (0,75×–2×), ±15 saniye, kilit ekranı ve kulaklık düğmeleri, açık/koyu tema, hikâyeyi **WAV olarak indirme**.

## Eklenenler: herkesin gördüğü hikâyeler (bir kerelik kurulum)

1. Siteyi açın → sol alttaki **Öğretmen** → şifre **a1s2d3**.
2. **GitHub yayın kurulumu**'na basın; penceredeki adımlarla bir erişim anahtarı (token) oluşturun:
   https://github.com/settings/personal-access-tokens/new → *Only select repositories* → bu depo →
   *Repository permissions → Contents: Read and write* → **Generate token**.
3. Anahtarı yapıştırıp **Kurulumu tamamla**. Anahtar şifreyle kilitlenip `eklenenler/ayar.json`'a yazılır.
4. **Şifreyi değiştirin** (en az 6 karakter, harf+rakam). Yeni şifre bütün cihazlarda geçerli olur.

Bundan sonra şifreyi bilen kişi hangi cihazdan girerse girsin hikâye ekleyip düzenleyebilir ve silebilir.
Eklenenler, linke girenlere birkaç saniye içinde görünür (GitHub'ın kendi sitesinin güncellenmesi 1–2 dakika sürebilir;
uygulama listeyi doğrudan depodan okuduğu için beklemez).

> Güvenlik notu: Anahtar yalnızca bu depoya ve yalnızca dosya yazma iznine sahip olmalı. Şifre zayıfsa şifreli
> anahtar tahminle çözülebilir; bu yüzden varsayılan şifreyi mutlaka değiştirin.

## İnternetsiz çalışma

Ahenk Cep modeli (`models/`), ses motoru (`ahenk/ort/`) ve yazı tipleri (`fonts/`) pakete gömülüdür.
Siteyi **bir kez internetliyken** açtığınızda her şey cihaza kaydedilir (yaklaşık 32 MB). Sonrasında
internet olmadan da açılır ve seslendirir. Telefonda/tablette tarayıcı menüsünden **"Ana ekrana ekle"** derseniz
uygulama gibi açılır.

- `sesler/` ve `hikayeler/` klasörlerine sonradan eklenen dosyalar, siteyi internetliyken bir kez açınca önbelleğe alınır.
- Telefondan "Cihazımdan ekle" ile seçilen dosyalar zaten cihazda saklanır.

## GitHub'a yükleme (bir kez)

1. GitHub'da yeni bir depo açın (örnek: `sesli-kitaplik`) ve bu klasördeki **her şeyi** yükleyin
   (gizli `.github` klasörü dahil; en kolayı GitHub Desktop ya da `git push`).
2. Depoda **Settings → Pages → Build and deployment → Source: "GitHub Actions"** seçin.
3. **Actions** sekmesinde "Yayınla" iş akışı çalışır (1–2 dakika). Bu iş:
   - `models/` klasöründeki Ahenk Cep dosyalarını sha256 ile doğrular (eksik olan varsa Hugging Face'ten indirir),
   - `sesler/` ve `hikayeler/` klasörlerinin listesini çıkarır,
   - siteyi yayınlar: `https://KULLANICI-ADINIZ.github.io/sesli-kitaplik/`

Bundan sonra her yüklemede (yeni ses dosyası, yeni hikâye) site kendiliğinden güncellenir.

Model dosyaları depoda (`models/`) hazır gelir; ayrıca bir şey indirmeniz gerekmez.

## Ses dosyası ya da hikâye eklemek

- Ses: dosyayı GitHub'da `sesler/` klasörüne yükleyin (Add file → Upload files). Dosya adı başlık olur.
- Hikâye: `hikayeler/` klasörüne `.txt` yükleyin. İlk satıra `# Başlık` yazabilirsiniz. Alt klasör adı kategori olur
  (`hikayeler/Masallar/kucuk-bulut.txt`).
- Kalıcı, herkesin göreceği hikâyeler için `js/hikayeler.js` dosyasına da ekleyebilirsiniz.

## Bilgisayarda (internetsiz) çalıştırmak

İki yol var:

1. **`index.html`'e çift tıklayın.** Ses motoru ve model sayfanın içine gömülüdür; kurulum ya da internet gerekmez.
2. **`Baslat.bat`** (Windows) / **`baslat.sh`** (Pardus/Linux): küçük bir yerel sunucu açar. Bu yolda ses motoru
   işlemcinin birden fazla çekirdeğini kullanır, yani seslendirme **daha hızlıdır**. Açılan siyah pencereyi kapatmayın.

### Model dosyası eksik derse

Üstteki kırmızı **"Model dosyası eksik · seç"** düğmesine basın ve istenen dosyayı seçin
(örneğin `decoder.f16.onnx`, https://huggingface.co/ozgurguler/ahenk-cep-tr/tree/main/onnx). Dosya doğrulanır ve
cihaza kaydedilir; bir daha sorulmaz. İnternet varsa uygulama eksik dosyayı kendisi indirir.

Kalıcı çözüm: dosyayı `models/` klasörüne koyup `python3 araclar/hazirla.py --model` çalıştırın; dosya
`models/model-veri.js` içine gömülür. GitHub'a yüklediğinizde bu işi GitHub Actions kendisi yapar.

## Geliştirici notu

Uygulamanın kaynağı `js/*.js` ve `kaynak/isci-dosya.js`'tir. Değiştirdikten sonra paketleri yeniden üretin:

```bash
npm i esbuild@0.24.0 && node araclar/paketle.mjs
```

## Bilmekte fayda var

- Ahenk'te **tek bir kadın sesi** vardır (f022); erkek ses yoktur.
- Yavaş telefonlarda üstteki ⓘ → **Ses kalitesi**'ni "Dengeli" ya da "Hızlı" yapın. Uygulama sıradaki cümleleri
  önceden hazırladığı için okuma genelde kesintisiz sürer.
- iPhone/iPad'de ilk oynatma için bir kez düğmeye dokunmak gerekir (tarayıcı kuralı).

## Atıf ve lisans

- **Ses modeli:** Ahenk Cep, Ahenk (https://github.com/ozguradmin/ahenk-turkish-tts), CC BY 4.0 —
  ağırlıklar: https://huggingface.co/ozgurguler/ahenk-cep-tr (Özgür Güler)
- **Tarayıcı motoru** (`ahenk/`): Ahenk deposundan alınmıştır, Apache-2.0 (`ahenk/LICENSE`, `ahenk/BENI-OKU.md`).
- `coi-serviceworker.js`: MIT (`coi-serviceworker.LICENSE`); çevrimdışı önbellek eklendi.
- onnxruntime-web 1.30.0 (`ahenk/ort/`): Microsoft, MIT. pdf.js 3.11.174 (`kutuphane/pdfjs/`): Mozilla, Apache-2.0. Yazı tipleri Newsreader ve Hanken Grotesk (`fonts/`): SIL OFL 1.1.
- Ahenk'in sesi yapaydır, gerçek bir kişiye ait değildir. Ürettiğiniz sesleri paylaşırken yapay olduğunu belirtin.
- Hafızadaki hikâyeler bu uygulama için yazılmıştır; "Kazan Doğurdu", "Ye Kürküm Ye" (Nasreddin Hoca) ve
  "Karınca ile Ağustos Böceği" halk anlatılarından yeniden anlatılmıştır.
