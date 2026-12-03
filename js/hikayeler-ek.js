// Ek içerik: yöresel masallar (7 bölge), belirli gün hikâyeleri, İngilizce hikâyeler. Hepsi bu uygulama için yazıldı.
// yore: karadeniz | marmara | ege | akdeniz | icanadolu | doguanadolu | guneydogu
// gun: { bas: 'AA-GG', son: 'AA-GG', ad } — ana sayfada o tarihlerde (ve 10 gün önceden "yaklaşıyor" olarak) çıkar.
// dil: 'en' olan hikâyelerde ciftler: [[İngilizce, Türkçe], ...]; İngilizce kısım cihazın İngilizce sesiyle okunur.

export const YORESEL = [
  {
    id: 'yore-karadeniz', ikon: 'bulut', baslik: 'Sisli Yaylanın Tulumu', kategori: 'Yöresel Masal', yas: '8-10', yore: 'karadeniz',
    metin: `Karadeniz'in yeşil dağlarında, bulutların bile dinlenmeye uğradığı bir yayla vardı. Zehra her yaz dedesiyle oraya çıkar, keçileri otlatırdı.

Bir öğleden sonra yaylaya öyle yoğun bir sis çöktü ki Zehra kendi elini bile zor gördü. En sevdiği keçi Pamuk ise ortalıkta yoktu.

Zehra korktu ama dedesinin sözünü hatırladı: "Sis gözleri kapatır, kulakları açar." Dedesi tulumunu çıkardı ve keçilerin çok sevdiği bir horon havası çalmaya başladı.

Ses, dağların arasında yankılandı. Biraz sonra sisin içinden bir çan sesi duyuldu. Pamuk, tulumun sesine doğru koşa koşa geliyordu!

Akşam sis dağıldığında Zehra yaylaya baktı. Çay bahçeleri, ahşap evler ve aşağıda masmavi deniz... "Dede," dedi, "sis bile bu kadar güzel bir yeri saklayamıyor."

Dedesi gülümsedi: "Burada insanlar da böyledir, kızım. Sis gibi sert görünür ama horon gibi sıcaktır."`,
    sorular: [
      { s: 'Pamuk kimdi?', c: ['Zehra’nın kedisi', 'Zehra’nın keçisi', 'Zehra’nın arkadaşı'], d: 1 },
      { s: 'Dede, Pamuk’u bulmak için ne yaptı?', c: ['Tulum çaldı', 'Bağırdı', 'Fener yaktı'], d: 0 },
      { s: '"Sis gözleri kapatır, kulakları açar" sözü ne anlatıyor?', c: ['Sisli havada uyumak gerekir', 'Göremediğimizde seslere dikkat etmeliyiz', 'Sis kulağa zararlıdır'], d: 1 },
    ],
  },
  {
    id: 'yore-marmara', ikon: 'kus', baslik: 'Martı ile Vapur', kategori: 'Yöresel Masal', yas: '5-7', yore: 'marmara',
    metin: `İstanbul'da, iki kıtayı birbirine bağlayan bir boğaz vardır. Bu boğazda her gün vapurlar bir yakadan öbür yakaya gider gelir.

Vapurlardan birinin adı Mavi'ydi. Mavi'nin en yakın arkadaşı da Lodos adında beyaz bir martıydı. Lodos her sabah Mavi'nin bacasına konar, yolcuları izlerdi.

Bir gün Lodos, simit yiyen küçük bir çocuk gördü. Çocuk simidinin yarısını yanındaki yaşlı teyzeye uzattı, kalanından da bir parça koparıp martıya attı.

Lodos şaşırdı. "Bu çocuk simidini üçe böldü," dedi Mavi'ye. "Kendine en küçük parçayı bıraktı!"

Mavi düdüğünü neşeyle öttürdü: "Ben de her gün insanları bir yakadan öbürüne taşırım. Paylaşmak, iki yakayı birleştiren bir köprü gibidir."

O günden sonra Lodos, simit parçalarını tek başına yemedi. Boğazdaki öteki martılarla paylaştı. Derler ki İstanbul martıları o yüzden hep birlikte uçarmış.`,
    sorular: [
      { s: 'Vapurun adı neydi?', c: ['Mavi', 'Lodos', 'Simit'], d: 0 },
      { s: 'Çocuk simidini kimlerle paylaştı?', c: ['Yalnızca arkadaşıyla', 'Yaşlı teyzeyle ve martıyla', 'Hiç kimseyle'], d: 1 },
      { s: 'Mavi’ye göre paylaşmak neye benzer?', c: ['Köprüye', 'Denize', 'Yağmura'], d: 0 },
    ],
  },
  {
    id: 'yore-ege', ikon: 'yaprak', baslik: 'Bin Yaşındaki Zeytin Ağacı', kategori: 'Yöresel Masal', yas: '8-10', yore: 'ege',
    metin: `Ege'nin güneşli bir köyünde, gövdesi kıvrım kıvrım, yaprakları gümüş gibi parlayan bir zeytin ağacı vardı. Köylüler onun bin yaşında olduğunu söylerdi.

Ekim ayında Defne, babaannesiyle zeytin toplamaya gitti. Ağacın altına büyük örtüler serdiler, dalları yavaşça silkelediler. Zeytinler yağmur gibi örtünün üstüne düştü.

Defne yorulunca ağacın gölgesine oturdu ve sordu: "Babaanne, bu ağaç bin yıldır nasıl yaşıyor?"

Babaannesi gövdeyi okşadı: "Zeytin ağacı acele etmez kızım. Yavaş büyür ama sağlam büyür. Az suyla yetinir, güneşe teşekkür eder, her yıl elindekini paylaşır."

Akşam topladıkları zeytinleri köyün değirmenine götürdüler. Taş değirmenden altın renginde bir yağ süzüldü. Defne bir dilim ekmeği yağa batırıp tadına baktı.

"Bin yıllık bir lezzet," dedi gülerek. Babaannesi de ekledi: "Ve bin yıllık bir sabır."`,
    sorular: [
      { s: 'Defne zeytin toplamaya kiminle gitti?', c: ['Annesiyle', 'Babaannesiyle', 'Öğretmeniyle'], d: 1 },
      { s: 'Zeytinler değirmende neye dönüştü?', c: ['Reçele', 'Zeytinyağına', 'Una'], d: 1 },
      { s: 'Babaanneye göre zeytin ağacının uzun yaşamasının sırrı nedir?', c: ['Hızlı büyümesi', 'Sabırlı ve paylaşımcı olması', 'Çok su içmesi'], d: 1 },
    ],
  },
  {
    id: 'yore-akdeniz', ikon: 'kaplumbaga', baslik: 'Caretta Yavrusunun Yolculuğu', kategori: 'Yöresel Masal', yas: '5-7', yore: 'akdeniz',
    metin: `Akdeniz kıyısında, ılık kumların altında küçük bir yumurta vardı. Bir gece yumurta çatladı ve içinden minicik bir deniz kaplumbağası çıktı. Adı Kumsal'dı.

Kumsal başını kaldırdı. Bütün kardeşleri de yumurtalarından çıkıyordu. Hepsinin aklında tek bir şey vardı: denize ulaşmak.

Ama hangi yöne gideceklerdi? Kaplumbağa yavruları denizin üzerindeki Ay ışığını takip ederek yol bulur.

O gece kıyıdaki bir otelin parlak ışıkları açıktı. Kumsal ışığı Ay sandı ve yanlış yöne yürümeye başladı.

Tam o sırada, sahildeki çocuklar ne olduğunu fark etti. Hemen koşup otelin görevlisine haber verdiler. Görevli bütün ışıkları kapattı.

Karanlıkta Ay, denizin üzerinde yeniden parladı. Kumsal yönünü buldu ve kardeşleriyle birlikte dalgalara kavuştu.

Çocuklar o gece önemli bir şey öğrendiler: Bazen bir canlıya yardım etmek için yapmamız gereken tek şey, bir ışığı söndürmektir.`,
    sorular: [
      { s: 'Kaplumbağa yavruları denizi nasıl bulur?', c: ['Ay ışığını takip ederek', 'Kokuyu takip ederek', 'Kuşlara sorarak'], d: 0 },
      { s: 'Kumsal neden yanlış yöne gitti?', c: ['Yoruldu', 'Otelin ışığını Ay sandı', 'Kardeşlerini aradı'], d: 1 },
      { s: 'Çocuklar Kumsal’a nasıl yardım etti?', c: ['Onu denize taşıdılar', 'Işıkların kapatılmasını sağladılar', 'Ona yem verdiler'], d: 1 },
    ],
  },
  {
    id: 'yore-icanadolu', ikon: 'ruzgar', baslik: 'Peri Bacalarının Sırrı', kategori: 'Yöresel Masal', yas: '11-13', yore: 'icanadolu',
    metin: `Kapadokya'da sabahın ilk ışıklarıyla gökyüzü rengârenk balonlarla dolar. Emir de bir gün ailesiyle balona bindi. Aşağıda şapkalı, sivri kayalar uzanıyordu.

"Bunları periler mi yaptı?" diye sordu Emir. Balon pilotu güldü: "Halk arasında öyle anlatılır. Ama asıl ustalar volkanlar, su ve rüzgârdır."

Pilot anlatmaya başladı: Milyonlarca yıl önce bölgedeki volkanlar patlamış, her yeri kalın bir kül tabakası kaplamıştı. Bu kül zamanla sıkışıp yumuşak bir kayaya dönüştü.

Sonra yağmurlar, eriyen karlar ve rüzgârlar bu yumuşak kayayı yavaş yavaş aşındırdı. Bazı yerlerde kayanın üstünde daha sert bir taş tabakası vardı. Bu sert taş, altındaki yumuşak kayayı bir şapka gibi korudu.

"İşte bu yüzden peri bacalarının çoğunun bir şapkası vardır," dedi pilot. "Şapka düşerse, baca da yavaş yavaş aşınıp kaybolur."

Emir aşağıya yeniden baktı. Artık kayalar ona masal kahramanları gibi değil, sabırlı birer bilim insanı gibi görünüyordu. Doğanın binlerce yılda yazdığı bir kitabı okuyordu.`,
    sorular: [
      { s: 'Peri bacalarının oluştuğu kaya neyden meydana gelmiştir?', c: ['Volkan küllerinden', 'Deniz kabuklarından', 'Buzdan'], d: 0 },
      { s: 'Peri bacalarının "şapkası" ne işe yarar?', c: ['Süs içindir', 'Altındaki yumuşak kayayı aşınmaya karşı korur', 'Kuşlara yuva olur'], d: 1 },
      { s: 'Peri bacalarını şekillendiren doğa olayları hangileridir?', c: ['Yağmur, eriyen kar ve rüzgâr', 'Deprem ve sel', 'Yalnızca güneş'], d: 0 },
    ],
  },
  {
    id: 'yore-doguanadolu', ikon: 'yildiz', baslik: 'Van Kedisinin Renkli Gözleri', kategori: 'Yöresel Masal', yas: '5-7', yore: 'doguanadolu',
    metin: `Van Gölü'nün kıyısında, kar beyazı tüyleri olan bir kedi yaşardı. Adı Nazlı'ydı. Nazlı'nın bir gözü mavi, öteki gözü kehribar sarısıydı.

Köydeki öteki kediler ona takılırdı: "Gözlerin neden birbirine benzemiyor?" Nazlı üzülür, gölün kenarına gidip suya bakardı.

Bir gün gölün kıyısında küçük bir kuzu suya düştü. Kediler suyu hiç sevmezdi, hepsi geri çekildi. Ama Nazlı tereddüt etmeden göle atladı!

Çünkü Van kedileri, öteki kedilerin aksine yüzmeyi sever. Nazlı kuzunun yanına kadar yüzdü ve onu kıyıya doğru itti. Çoban koşup kuzuyu kucakladı.

O akşam bütün köy Nazlı'yı konuştu. Yaşlı bir nine onu kucağına aldı ve gözlerine baktı: "Mavi gözünle gökyüzünü, sarı gözünle güneşi taşıyorsun. Bunda utanılacak ne var?"

Nazlı o günden sonra suya yansıyan iki renkli gözlerine gururla baktı. Farklı olmak, onu özel yapan şeydi.`,
    sorular: [
      { s: 'Nazlı’nın gözleri ne renkti?', c: ['İkisi de yeşil', 'Biri mavi biri kehribar sarısı', 'İkisi de kahverengi'], d: 1 },
      { s: 'Van kedilerini öteki kedilerden ayıran özellik nedir?', c: ['Yüzmeyi sevmeleri', 'Uçabilmeleri', 'Çok küçük olmaları'], d: 0 },
      { s: 'Hikâyenin bize öğrettiği nedir?', c: ['Suya girmemek gerektiği', 'Farklı olmanın bizi özel yaptığı', 'Kedilerin kuzu sevdiği'], d: 1 },
    ],
  },
  {
    id: 'yore-guneydogu', ikon: 'kalp', baslik: 'Göbeklitepe’nin Taş Masalcısı', kategori: 'Yöresel Masal', yas: '11-13', yore: 'guneydogu',
    metin: `Şanlıurfa yakınlarındaki bir tepede, dünyanın bilinen en eski anıtsal yapılarından biri bulunur: Göbeklitepe. Ali, okul gezisinde ilk kez oraya geldiğinde kocaman, T biçimli taşlara hayranlıkla baktı.

Rehber anlattı: "Bu taşlar yaklaşık on iki bin yıl önce dikildi. O zamanlar insanlar henüz yazıyı bilmiyordu. Tarım bile yeni yeni başlıyordu."

Ali taşların üzerindeki kabartmalara yaklaştı. Tilkiler, yaban domuzları, turnalar, akrepler... Sanki taşlar ona bir masal anlatıyordu.

"Peki bunları neden yaptılar?" diye sordu Ali. Rehber gülümsedi: "İşte bilim insanlarının da merak ettiği soru bu. Belki birlikte toplanıp tören yapmak için. Göbeklitepe, insanların büyük işleri birlikte başarabildiğini gösteriyor."

Ali defterini açtı ve bir taş çizdi. Altına şunu yazdı: "Yazı yokken bile insanlar hikâye anlatmanın bir yolunu bulmuş. Taşa çizmişler."

Eve döndüğünde annesine sordu: "Bizim hikâyelerimiz on iki bin yıl sonra nasıl okunacak?" Annesi düşündü: "Belki de anlattığımız iyi hikâyeler sayesinde."`,
    sorular: [
      { s: 'Göbeklitepe’deki taşlar yaklaşık kaç yıl önce dikildi?', c: ['Yüz yıl önce', 'Bin yıl önce', 'On iki bin yıl önce'], d: 2 },
      { s: 'Taşların üzerinde neler vardı?', c: ['Yazılar', 'Hayvan kabartmaları', 'Haritalar'], d: 1 },
      { s: 'Göbeklitepe bize neyi gösteriyor?', c: ['İnsanların büyük işleri birlikte başarabildiğini', 'Yazının çok eski olduğunu', 'Taşların kolay taşındığını'], d: 0 },
    ],
  },
];

export const BELIRLI_GUNLER = [
  {
    id: 'gun-29-ekim', ikon: 'yildiz', baslik: 'Cumhuriyet’in Doğum Günü', kategori: 'Belirli Günler', yas: '8-10', gun: { bas: '10-25', son: '10-29', ad: '29 Ekim Cumhuriyet Bayramı' },
    metin: `Deniz, 29 Ekim sabahı okula giderken sokakların bayraklarla süslendiğini gördü. Öğretmeni o gün sınıfa "Cumhuriyet'in doğum günü kutlu olsun!" diyerek girdi.

Öğretmen anlattı: Kurtuluş Savaşı kazanıldıktan sonra, 29 Ekim 1923'te Türkiye Büyük Millet Meclisi Cumhuriyet'i ilan etti. Mustafa Kemal Atatürk de Türkiye Cumhuriyeti'nin ilk cumhurbaşkanı seçildi.

"Cumhuriyet ne demek?" diye sordu Deniz. Öğretmen tahtaya yazdı: "Halkın, kendisini yönetecek kişileri seçimle belirlediği yönetim biçimi."

Sonra sınıfta küçük bir seçim yaptılar. Sınıf başkanını hep birlikte, oylarıyla seçtiler. Deniz oy pusulasını kutuya atarken heyecanlandı. "Demek ki Cumhuriyet, herkesin sözünün önemli olması," dedi.

Öğleden sonra okul bahçesinde tören yapıldı. Çocuklar şiirler okudu, marşlar söyledi. Deniz akşam evde bir resim çizdi: Ortasında kocaman bir pasta, üzerinde kocaman bir yazı vardı: "Nice yaşlara Cumhuriyet!"`,
    sorular: [
      { s: 'Cumhuriyet hangi tarihte ilan edildi?', c: ['23 Nisan 1920', '29 Ekim 1923', '19 Mayıs 1919'], d: 1 },
      { s: 'Türkiye Cumhuriyeti’nin ilk cumhurbaşkanı kimdir?', c: ['Mustafa Kemal Atatürk', 'İsmet İnönü', 'Fevzi Çakmak'], d: 0 },
      { s: 'Sınıf, Cumhuriyet’i anlamak için ne yaptı?', c: ['Resim yarışması', 'Oylamayla sınıf başkanı seçimi', 'Spor müsabakası'], d: 1 },
    ],
  },
  {
    id: 'gun-10-kasim', ikon: 'kalp', baslik: 'Saat Dokuzu Beş Geçe', kategori: 'Belirli Günler', yas: '8-10', gun: { bas: '11-08', son: '11-10', ad: '10 Kasım Atatürk’ü Anma Günü' },
    metin: `10 Kasım sabahı okulda herkes her zamankinden sessizdi. Elif, öğretmenine neden herkesin bu kadar sessiz olduğunu sordu.

Öğretmeni anlattı: "Mustafa Kemal Atatürk, 10 Kasım 1938'de, saat dokuzu beş geçe İstanbul'daki Dolmabahçe Sarayı'nda hayatını kaybetti. Her yıl bu saatte onu saygıyla anıyoruz."

Saat dokuzu beş geçe sirenler çaldı. Okuldaki herkes olduğu yerde durdu. Sokaktaki arabalar durdu, yoldan geçenler bile hareketsiz kaldı. Elif gözlerini kapadı ve Atatürk'ü düşündü.

Saygı duruşundan sonra sınıfta Atatürk'ün çocuklara ve öğretmenlere verdiği değeri konuştular. Öğretmen, Atatürk'ün eğitime çok önem verdiğini, yeni harflerin öğretilmesi için bizzat tahta başına geçtiğini anlattı.

Elif o gün defterine şunu yazdı: "Atatürk'ü anmanın en güzel yolu, onun istediği gibi okumak, öğrenmek ve iyi bir insan olmaktır."

Akşam penceresinden bayrağa baktı. Bayrak yarıya indirilmişti ama Elif'in içinde yarım kalmayan bir söz vardı: "Seni unutmayacağız."`,
    sorular: [
      { s: 'Her yıl 10 Kasım’da saat kaçta saygı duruşunda bulunulur?', c: ['09.05', '12.00', '17.30'], d: 0 },
      { s: 'Atatürk hangi sarayda hayatını kaybetti?', c: ['Topkapı Sarayı', 'Dolmabahçe Sarayı', 'Beylerbeyi Sarayı'], d: 1 },
      { s: 'Elif’e göre Atatürk’ü anmanın en güzel yolu nedir?', c: ['Okumak, öğrenmek ve iyi bir insan olmak', 'Yalnızca tören yapmak', 'Resim çizmek'], d: 0 },
    ],
  },
  {
    id: 'gun-24-kasim', ikon: 'kalem', baslik: 'Başöğretmen ve Kara Tahta', kategori: 'Belirli Günler', yas: '8-10', gun: { bas: '11-20', son: '11-24', ad: '24 Kasım Öğretmenler Günü' },
    metin: `Can, 24 Kasım için öğretmenine bir kart hazırlıyordu. Ablası yanına oturup sordu: "Öğretmenler Günü neden 24 Kasım'da kutlanıyor, biliyor musun?"

Can başını iki yana salladı. Ablası anlattı: 1928 yılında yeni Türk harfleri kabul edilmişti. Herkesin bu harflerle okuma yazma öğrenmesi için Millet Mektepleri açıldı. 24 Kasım 1928'de Mustafa Kemal Atatürk, bu okulların Başöğretmenliğini kabul etti.

"Atatürk öğretmen mi oldu yani?" diye şaşırdı Can. "Evet," dedi ablası, "yurdu gezerken kara tahtanın başına geçip insanlara yeni harfleri kendisi gösterdi. Bu yüzden ona Başöğretmen denir. 24 Kasım da 1981'den beri Öğretmenler Günü olarak kutlanıyor."

Can kartına baktı. Üzerine bir kara tahta çizdi, tahtaya da kendi el yazısıyla yazdı: "Bana harfleri, sayıları ve hayal kurmayı öğrettiğiniz için teşekkürler."

Ertesi sabah kartı öğretmenine verdiğinde öğretmeninin gözleri parladı. Can o an anladı: Bir öğretmene verilebilecek en güzel hediye, onun öğrettiklerini kullanarak yazılmış birkaç satırdı.`,
    sorular: [
      { s: 'Atatürk hangi tarihte Millet Mektepleri Başöğretmenliğini kabul etti?', c: ['24 Kasım 1928', '29 Ekim 1923', '1 Ocak 1930'], d: 0 },
      { s: 'Millet Mektepleri neden açıldı?', c: ['Spor yapmak için', 'Herkesin yeni harflerle okuma yazma öğrenmesi için', 'Müzik öğretmek için'], d: 1 },
      { s: 'Can’a göre öğretmene verilebilecek en güzel hediye nedir?', c: ['Pahalı bir eşya', 'Öğrendikleriyle yazdığı birkaç satır', 'Çiçek'], d: 1 },
    ],
  },
  {
    id: 'gun-23-nisan', ikon: 'yildiz', baslik: 'Çocuklara Armağan Edilen Bayram', kategori: 'Belirli Günler', yas: '5-7', gun: { bas: '04-19', son: '04-23', ad: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı' },
    metin: `Ece, 23 Nisan sabahı en güzel elbisesini giydi. Bugün okulda gösteri vardı ve Ece Japonya'dan gelen bir çocuğun rolünü oynayacaktı.

Annesi saçlarını tararken anlattı: "23 Nisan 1920'de Ankara'da Türkiye Büyük Millet Meclisi açıldı. O gün, milletin kendi kararlarını kendisinin vermeye başladığı gündür."

"Peki neden çocuk bayramı?" diye sordu Ece. Annesi gülümsedi: "Çünkü Atatürk bu bayramı çocuklara armağan etti. Geleceği çocukların kuracağını biliyordu."

Okulda bahçe rengârenkti. Çocuklar farklı ülkelerin kıyafetlerini giymiş, farklı dillerde şarkılar söylüyordu. Ece, her yıl Türkiye'ye dünyanın dört bir yanından çocukların geldiğini öğrendi. Hepsi aynı gün, aynı bayramı birlikte kutluyordu.

Gösteriden sonra Ece, kâğıttan bir uçak yaptı ve kanatlarına yazdı: "Dünyanın bütün çocukları kardeştir." Uçağı gökyüzüne doğru fırlattı.

Uçak süzülerek bahçenin öbür ucuna, başka bir sınıfın çocuklarına doğru gitti. Onlar da aynı şeyi yazmış uçaklarını Ece'ye doğru fırlattılar.`,
    sorular: [
      { s: '23 Nisan 1920’de ne oldu?', c: ['Türkiye Büyük Millet Meclisi açıldı', 'Cumhuriyet ilan edildi', 'Okullar açıldı'], d: 0 },
      { s: 'Atatürk 23 Nisan’ı kime armağan etti?', c: ['Öğretmenlere', 'Çocuklara', 'Askerlere'], d: 1 },
      { s: 'Ece kâğıt uçağın kanatlarına ne yazdı?', c: ['Dünyanın bütün çocukları kardeştir', 'İyi tatiller', 'Okulumu seviyorum'], d: 0 },
    ],
  },
  {
    id: 'gun-19-mayis', ikon: 'ruzgar', baslik: 'Bandırma Vapurunun Yolculuğu', kategori: 'Belirli Günler', yas: '11-13', gun: { bas: '05-15', son: '05-19', ad: '19 Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı' },
    metin: `Kerem, 19 Mayıs gösterisi için okul bahçesinde koşuya hazırlanıyordu. Beden eğitimi öğretmeni bir an durdu ve gençlere sordu: "Bu bayramı neden kutladığımızı biliyor musunuz?"

Öğretmen anlattı: Birinci Dünya Savaşı'nın ardından yurdun pek çok yeri işgal edilmişti. Mustafa Kemal ve arkadaşları, 19 Mayıs 1919'da Bandırma Vapuru ile Samsun'a çıktı. Bu yolculuk, Kurtuluş Savaşı'nın başlangıcı kabul edilir.

"Vapur çok eski ve küçük bir gemiydi," dedi öğretmen. "Fırtınalı denizde zorlu bir yolculuk yaptı. Ama içindekilerin umudu çok büyüktü."

Kerem merak etti: "Peki neden gençlik ve spor bayramı?" Öğretmen gülümsedi: "Atatürk, bu bayramı gençlere armağan etti. Ülkenin geleceğini, sağlıklı, bilgili ve cesur gençlerin taşıyacağına inanıyordu."

O gün koşu başladığında Kerem en önde değildi. Ama yarışın sonunda düşen bir arkadaşını kaldırıp birlikte bitiş çizgisine geldiler. Öğretmen ikisini de alkışladı: "İşte 19 Mayıs'ın ruhu bu. Birlikte, vazgeçmeden ve dayanışarak."`,
    sorular: [
      { s: 'Mustafa Kemal 19 Mayıs 1919’da hangi şehre çıktı?', c: ['İzmir', 'Samsun', 'Trabzon'], d: 1 },
      { s: 'Samsun’a hangi gemiyle gidildi?', c: ['Bandırma Vapuru', 'Nusret Gemisi', 'Ertuğrul Fırkateyni'], d: 0 },
      { s: 'Öğretmene göre 19 Mayıs’ın ruhu nedir?', c: ['Yalnızca kazanmak', 'Birlikte, vazgeçmeden ve dayanışarak ilerlemek', 'Hızlı koşmak'], d: 1 },
    ],
  },
  {
    id: 'gun-18-mart', ikon: 'gol', baslik: 'Küçük Gemi Nusret', kategori: 'Belirli Günler', yas: '11-13', gun: { bas: '03-14', son: '03-18', ad: '18 Mart Çanakkale Zaferi ve Şehitleri Anma Günü' },
    metin: `Selin, tarih kitabında bir resim gördü: Küçük, sade bir gemi. Altında "Nusret Mayın Gemisi" yazıyordu. Büyükbabasına sordu: "Bu küçük gemi neden bu kadar önemli?"

Büyükbabası anlattı: Birinci Dünya Savaşı sırasında, 1915 yılında büyük bir donanma Çanakkale Boğazı'nı geçip İstanbul'a ulaşmak istiyordu. Boğazı savunanlar ise çok daha az gemiye ve silaha sahipti.

18 Mart'tan önceki bir gece, Nusret adlı küçük gemi sessizce boğaza açıldı. Düşman gemilerinin geçeceği yere, kimseye görünmeden mayınlar bıraktı. Çok tehlikeli bir görevdi ama mürettebat görevini başarıyla tamamladı.

18 Mart 1915'te büyük donanma boğaza girdiğinde, birçok gemi bu mayınlara çarptı ve geri çekilmek zorunda kaldı. Bu, Çanakkale Deniz Zaferi olarak tarihe geçti.

"Bu zaferin arkasında Nusret'in mürettebatı gibi binlerce kahraman var," dedi büyükbabası. "18 Mart'ta hem zaferi kutlar hem de bu uğurda hayatını kaybeden şehitlerimizi anarız."

Selin resme bir kez daha baktı. Artık o küçük gemi ona dünyanın en büyük gemisi gibi görünüyordu.`,
    sorular: [
      { s: 'Nusret gemisinin görevi neydi?', c: ['Yolcu taşımak', 'Boğaza mayın bırakmak', 'Balık avlamak'], d: 1 },
      { s: 'Çanakkale Deniz Zaferi hangi tarihte kazanıldı?', c: ['18 Mart 1915', '30 Ağustos 1922', '29 Ekim 1923'], d: 0 },
      { s: '18 Mart’ta neleri anarız?', c: ['Yalnızca gemileri', 'Zaferi ve şehitlerimizi', 'Denizcilik bayramını'], d: 1 },
    ],
  },
  {
    id: 'gun-yerli-mali', ikon: 'yaprak', baslik: 'Sofradaki Yerli Hazineler', kategori: 'Belirli Günler', yas: '5-7', gun: { bas: '12-12', son: '12-18', ad: 'Tutum, Yatırım ve Türk Malları Haftası (12–18 Aralık)' },
    metin: `Aralık ayının ortasında Mert'in sınıfında herkes evden bir şey getirmişti: Malatya'dan kayısı, Giresun'dan fındık, Antep'ten fıstık, Ege'den incir ve üzüm.

Öğretmen masaları birleştirip kocaman bir sofra kurdu. "Bu hafta yerli malı haftası," dedi. "Ülkemizde yetişen ve üretilen şeyleri tanıyor, tutumlu olmayı öğreniyoruz."

Mert sofraya baktı. Her yiyeceğin yanına, nereden geldiğini gösteren küçük bir kâğıt koymuşlardı. Sınıfın duvarındaki haritada da her ürünün yetiştiği şehir bir çıkartmayla işaretlenmişti.

"Bu fındıkları kim topladı acaba?" diye düşündü Mert. Öğretmen sanki aklını okumuş gibi anlattı: "Her birinin arkasında çiftçilerin, işçilerin emeği var. Yerli ürünü kullanmak, bu emeğe değer vermektir."

Sonra tutumluluk üzerine konuştular. Suyu boşa akıtmamak, ışıkları gereksiz yere açık bırakmamak, yemeği israf etmemek de tutumluluktu.

O akşam Mert, evde tabağındaki son lokmayı bitirdi ve musluğu sıkıca kapattı. Annesi şaşırınca gülümsedi: "Yerli malı haftası anne, tutumlu olmayı öğreniyoruz!"`,
    sorular: [
      { s: 'Fındık sofraya hangi şehirden gelmişti?', c: ['Giresun', 'Malatya', 'Antep'], d: 0 },
      { s: 'Öğretmene göre yerli ürünü kullanmak neye değer vermektir?', c: ['Emeğe', 'Paraya', 'Reklama'], d: 0 },
      { s: 'Aşağıdakilerden hangisi tutumluluktur?', c: ['Işıkları açık bırakmak', 'Suyu boşa akıtmamak', 'Yemeği yarım bırakmak'], d: 1 },
    ],
  },
];

export const INGILIZCE = [
  {
    id: 'en-kite', dil: 'en', ikon: 'ruzgar', baslik: 'The Little Red Kite', baslikTr: 'Küçük Kırmızı Uçurtma', kategori: 'İngilizce', yas: '8-10',
    ciftler: [
      ['Tom has a little red kite.', 'Tom’un küçük kırmızı bir uçurtması var.'],
      ['Every Sunday, he goes to the park with his dad.', 'Her pazar babasıyla parka gider.'],
      ['Today the wind is very strong.', 'Bugün rüzgâr çok güçlü.'],
      ['The kite flies high in the blue sky.', 'Uçurtma mavi gökyüzünde yükseklere uçar.'],
      ['Suddenly, the string breaks!', 'Birden ip kopar!'],
      ['The kite lands in a tall tree.', 'Uçurtma uzun bir ağaca konar.'],
      ['A girl with a long stick helps Tom.', 'Uzun bir sopası olan bir kız Tom’a yardım eder.'],
      ['"Thank you!" says Tom. Now they fly the kite together.', '"Teşekkür ederim!" der Tom. Şimdi uçurtmayı birlikte uçururlar.'],
    ],
    sorular: [
      { s: 'Tom’un uçurtması ne renk?', c: ['Mavi', 'Kırmızı', 'Sarı'], d: 1 },
      { s: '"The string breaks" ne demek?', c: ['İp kopar', 'Rüzgâr eser', 'Uçurtma uçar'], d: 0 },
      { s: 'Tom’a kim yardım etti?', c: ['Babası', 'Bir kız', 'Bir köpek'], d: 1 },
    ],
  },
  {
    id: 'en-cat', dil: 'en', ikon: 'kalp', baslik: 'My Cat Pamuk', baslikTr: 'Kedim Pamuk', kategori: 'İngilizce', yas: '5-7',
    ciftler: [
      ['I have a cat.', 'Benim bir kedim var.'],
      ['Her name is Pamuk.', 'Onun adı Pamuk.'],
      ['She is white and very soft.', 'O beyaz ve çok yumuşak.'],
      ['She likes milk and fish.', 'Süt ve balık sever.'],
      ['In the morning, she plays with a ball.', 'Sabahları bir topla oynar.'],
      ['In the evening, she sleeps on my bed.', 'Akşamları benim yatağımda uyur.'],
      ['I love my cat, and she loves me.', 'Kedimi seviyorum, o da beni seviyor.'],
    ],
    sorular: [
      { s: 'Kedinin adı ne?', c: ['Pamuk', 'Tom', 'Max'], d: 0 },
      { s: '"She is white" ne demek?', c: ['O siyah', 'O beyaz', 'O küçük'], d: 1 },
      { s: 'Pamuk akşamları nerede uyur?', c: ['Bahçede', 'Kanepede', 'Yatağımda'], d: 2 },
    ],
  },
  {
    id: 'en-school', dil: 'en', ikon: 'kitap', baslik: 'A Day at School', baslikTr: 'Okulda Bir Gün', kategori: 'İngilizce', yas: '8-10',
    ciftler: [
      ['Ayşe wakes up at seven o’clock.', 'Ayşe saat yedide uyanır.'],
      ['She eats breakfast with her family.', 'Ailesiyle kahvaltı yapar.'],
      ['Then she walks to school with her friend Ali.', 'Sonra arkadaşı Ali ile okula yürür.'],
      ['Her first lesson is English.', 'İlk dersi İngilizcedir.'],
      ['The teacher says, "Good morning, children!"', 'Öğretmen, "Günaydın çocuklar!" der.'],
      ['At lunch, Ayşe shares her apple with Ali.', 'Öğle yemeğinde Ayşe elmasını Ali ile paylaşır.'],
      ['After school, she reads a book and does her homework.', 'Okuldan sonra kitap okur ve ödevini yapar.'],
      ['At nine o’clock, she goes to bed. Good night, Ayşe!', 'Saat dokuzda yatar. İyi geceler, Ayşe!'],
    ],
    sorular: [
      { s: 'Ayşe kaçta uyanır?', c: ['Saat altıda', 'Saat yedide', 'Saat dokuzda'], d: 1 },
      { s: 'Ayşe’nin ilk dersi hangisi?', c: ['Matematik', 'İngilizce', 'Müzik'], d: 1 },
      { s: '"She shares her apple" ne demek?', c: ['Elmasını paylaşır', 'Elma yer', 'Elma alır'], d: 0 },
    ],
  },
  {
    id: 'en-rainbow', dil: 'en', ikon: 'bulut', baslik: 'The Big Rainbow', baslikTr: 'Büyük Gökkuşağı', kategori: 'İngilizce', yas: '5-7',
    ciftler: [
      ['It is raining today.', 'Bugün yağmur yağıyor.'],
      ['Emre looks out of the window.', 'Emre pencereden dışarı bakar.'],
      ['Then the sun comes out.', 'Sonra güneş çıkar.'],
      ['Look! There is a big rainbow!', 'Bak! Kocaman bir gökkuşağı var!'],
      ['It is red, orange, yellow, green, blue and purple.', 'Kırmızı, turuncu, sarı, yeşil, mavi ve mor.'],
      ['Emre takes his crayons and draws the rainbow.', 'Emre boya kalemlerini alır ve gökkuşağını çizer.'],
      ['His picture is very colourful. He is happy.', 'Resmi çok renkli. O mutlu.'],
    ],
    sorular: [
      { s: '"It is raining" ne demek?', c: ['Güneşli', 'Yağmur yağıyor', 'Kar yağıyor'], d: 1 },
      { s: 'Emre gökkuşağını görünce ne yaptı?', c: ['Uyudu', 'Resmini çizdi', 'Dışarı koştu'], d: 1 },
      { s: '"Green" hangi renktir?', c: ['Yeşil', 'Mavi', 'Sarı'], d: 0 },
    ],
  },
].map((h) => ({ ...h, metin: h.ciftler.map((c) => c[1]).join('\n\n') }));

// Türkiye'nin 7 coğrafi bölgesi (şematik harita için)
export const BOLGELER = {
  marmara: 'Marmara', ege: 'Ege', akdeniz: 'Akdeniz', icanadolu: 'İç Anadolu',
  karadeniz: 'Karadeniz', doguanadolu: 'Doğu Anadolu', guneydogu: 'Güneydoğu Anadolu',
};

// İngilizce hikâyelerdeki kelimelerin Türkçe karşılıkları (çocuk kelimeye dokununca gösterilir).
// [anlam, not] — not: kelimenin yalın hâli ya da kısa açıklama.
export const SOZLUK = {
  a: ['bir'], after: ['-den sonra'], and: ['ve'], apple: ['elma'], at: ['-de, -da (saatte, yerde)'], ball: ['top'], bed: ['yatak'],
  big: ['büyük, kocaman'], blue: ['mavi'], book: ['kitap'], breakfast: ['kahvaltı'], breaks: ['kopar, kırılır', 'break: kırmak, kopmak'],
  cat: ['kedi'], children: ['çocuklar', 'tekili: child'], colourful: ['renkli, rengârenk'], comes: ['gelir', 'come: gelmek'], 'comes out': ['çıkar'],
  crayons: ['boya kalemleri', 'tekili: crayon'], dad: ['baba'], does: ['yapar', 'do: yapmak'], draws: ['çizer', 'draw: çizmek'],
  eats: ['yer', 'eat: yemek'], english: ['İngilizce'], evening: ['akşam'], every: ['her'], family: ['aile'], first: ['ilk, birinci'],
  fish: ['balık'], flies: ['uçar', 'fly: uçmak'], fly: ['uçurmak, uçmak'], friend: ['arkadaş'], girl: ['kız'], goes: ['gider', 'go: gitmek'],
  good: ['iyi'], 'good morning': ['günaydın'], 'good night': ['iyi geceler'], green: ['yeşil'], happy: ['mutlu'], has: ['-si var, sahip', 'have: sahip olmak'],
  have: ['-im var, sahip olmak'], he: ['o (erkek)'], helps: ['yardım eder', 'help: yardım etmek'], her: ['onun (kız), onu'], high: ['yüksek, yükseğe'],
  his: ['onun (erkek)'], homework: ['ödev'], i: ['ben'], in: ['içinde, -de'], is: ['-dir, -dır (olmak)', 'be: olmak'], it: ['o (eşya, hava)'],
  kite: ['uçurtma'], lands: ['konar, iner', 'land: inmek, konmak'], lesson: ['ders'], likes: ['sever, hoşlanır', 'like: sevmek'], little: ['küçük'],
  long: ['uzun'], look: ['bak!'], looks: ['bakar', 'look: bakmak'], 'looks out': ['dışarı bakar'], love: ['severim, sevmek'], loves: ['sever', 'love: sevmek'],
  lunch: ['öğle yemeği'], me: ['beni, bana'], milk: ['süt'], morning: ['sabah'], my: ['benim'], name: ['isim, ad'], night: ['gece'], nine: ['dokuz'],
  now: ['şimdi'], of: ['-in, -den'], on: ['üzerinde, üstünde'], orange: ['turuncu; portakal'], out: ['dışarı'], "o'clock": ['saat (tam saat)'],
  park: ['park'], picture: ['resim'], plays: ['oynar', 'play: oynamak'], purple: ['mor'], rainbow: ['gökkuşağı'], raining: ['yağmur yağıyor', 'rain: yağmur'],
  reads: ['okur', 'read: okumak'], red: ['kırmızı'], says: ['der, söyler', 'say: söylemek'], school: ['okul'], seven: ['yedi'],
  shares: ['paylaşır', 'share: paylaşmak'], she: ['o (kız)'], sky: ['gökyüzü'], sleeps: ['uyur', 'sleep: uyumak'], soft: ['yumuşak'], stick: ['sopa, değnek'],
  string: ['ip'], strong: ['güçlü, kuvvetli'], suddenly: ['birden, aniden'], sun: ['güneş'], sunday: ['pazar (günü)'], takes: ['alır', 'take: almak'],
  tall: ['uzun (boylu)'], teacher: ['öğretmen'], thank: ['teşekkür etmek'], 'thank you': ['teşekkür ederim'], the: ['(belirli bir şeyi gösterir)'], then: ['sonra, ardından'],
  there: ['orada'], 'there is': ['… var'], they: ['onlar'], to: ['-e, -a (yön)'], today: ['bugün'], together: ['birlikte'], tree: ['ağaç'], up: ['yukarı'],
  'wakes up': ['uyanır', 'wake up: uyanmak'], wakes: ['uyanır'], walks: ['yürür', 'walk: yürümek'], white: ['beyaz'], wind: ['rüzgâr'], window: ['pencere'],
  with: ['ile, -li'], yellow: ['sarı'], you: ['sen, siz'], very: ['çok'], yes: ['evet'],
};
// Hikâye sonunda gösterilecek anahtar kelimeler (çocuk başka kelimelere de dokunduysa onlar da eklenir).
export const ANAHTAR_KELIMELER = {
  'en-kite': ['kite', 'red', 'wind', 'sky', 'string', 'tree', 'together'],
  'en-cat': ['cat', 'white', 'soft', 'milk', 'fish', 'ball', 'bed'],
  'en-school': ['wakes up', 'breakfast', 'school', 'teacher', 'lesson', 'apple', 'homework'],
  'en-rainbow': ['raining', 'window', 'sun', 'rainbow', 'crayons', 'picture', 'happy'],
};
