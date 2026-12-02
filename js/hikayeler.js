// Uygulamanın hafızasındaki hikâyeler. Yeni hikâye eklemek için bu listeye bir nesne ekleyin
// ya da hikayeler/ klasörüne .txt dosyası atın. Paragraflar arasına boş satır bırakın.
// id benzersiz olmalı; ikon: ay, kazan, kurk, karinca, robot, ruzgar, yildiz, bulut, kitap, kalem, nota; kategori: "Masal", "Fıkra", "Fabl", "Öykü" ya da istediğiniz bir ad.

export const HIKAYELER = [
  {
    id: 'aya-mektup',
    ikon: 'ay',
    baslik: "Ay'a Mektup Yazan Kız",
    kategori: 'Masal',
    yas: '8-10',
    metin: `Denize bakan küçük bir kasabada, Elif adında meraklı bir kız yaşardı. Elif her gece penceresinin önüne oturur, gökyüzündeki Ay'ı izlerdi. Bir gece Ay'ın biraz yalnız göründüğünü düşündü.

"Kimse ona mektup yazmıyor," dedi kendi kendine. "Belki de bu yüzden bazen inceliyor."

Ertesi sabah en güzel kâğıdını çıkardı. Mektubuna kasabanın sokaklarını, limandaki teknelerin renklerini ve fırından yayılan sıcak ekmek kokusunu yazdı. Sonra mektubu bir kâğıt gemiye çevirdi ve akşam olunca denize bıraktı.

Günler geçti. Bir gece Elif uyandığında odasının duvarında gümüş bir ışık gördü. Işık, pencerenin camında yavaşça harflere dönüştü: "Teşekkür ederim, Elif. Ben yalnız değilim; sadece çok uzağım. Ama sen bana baktığında yakınlaşıyorum."

Elif gülümsedi. O geceden sonra her ay, dolunay geldiğinde Ay'a yeni bir mektup yazdı. Kasabanın çocukları da ona katıldı. Limanın suyu, kâğıt gemilerle dolup taştı.

Derler ki o kasabada dolunay, başka yerlerden biraz daha parlak görünürmüş. Çünkü Ay, mektuplarını okurken gülümsüyormuş.`,
    sorular: [
      { s: 'Elif mektubunu neye çevirip denize bıraktı?', c: ['Kâğıt uçağa', 'Kâğıt gemiye', 'Balona'], d: 1 },
      { s: "Ay, Elif'e mektubunu nasıl yanıtladı?", c: ['Pencerede gümüş harflerle', 'Bir kuşla', 'Telefonla'], d: 0 },
      { s: "Elif'ten sonra mektup yazmaya kimler katıldı?", c: ['Balıkçılar', 'Kasabanın çocukları', 'Öğretmenler'], d: 1 },
    ],
  },
  {
    id: 'kazan-dogurdu',
    ikon: 'kazan',
    baslik: 'Kazan Doğurdu',
    kategori: 'Fıkra',
    yas: '8-10',
    metin: `Nasreddin Hoca bir gün komşusundan büyük bir kazan ödünç almış. Birkaç gün sonra kazanın içine küçük bir tencere koyup komşusuna geri götürmüş.

Komşusu şaşırmış: "Hocam, bu küçük tencere de ne?"

Hoca gayet ciddi bir yüzle cevap vermiş: "Senin kazan doğurdu, bu da onun yavrusu."

Komşu buna çok sevinmiş, hiç itiraz etmeden tencereyi de almış.

Aradan zaman geçmiş. Hoca yine kazanı ödünç istemiş. Komşusu seve seve vermiş. Ama bu sefer günler geçmiş, kazan bir türlü geri gelmemiş. Sonunda komşu dayanamamış, Hoca'nın kapısını çalmış: "Hocam, kazanım ne oldu?"

Hoca başını eğmiş, üzgün bir sesle demiş ki: "Başın sağ olsun komşu, senin kazan öldü."

Komşu öfkelenmiş: "Hiç kazan ölür mü Hocam?"

Hoca da gülümseyerek cevap vermiş: "Doğurduğuna inandın da, öldüğüne neden inanmıyorsun?"`,
    sorular: [
      { s: 'Hoca kazanı geri verirken içine ne koydu?', c: ['Küçük bir tencere', 'Bir kaşık', 'Para'], d: 0 },
      { s: 'Hoca ikinci seferde kazan için ne dedi?', c: ['Kayboldu', 'Öldü', 'Kırıldı'], d: 1 },
      { s: 'Fıkrada komşu ilk seferde neden itiraz etmedi?', c: ["Hoca'dan korktuğu için", 'İşine geldiği için', 'Duymadığı için'], d: 1 },
    ],
  },
  {
    id: 'ye-kurkum-ye',
    ikon: 'kurk',
    baslik: 'Ye Kürküm Ye',
    kategori: 'Fıkra',
    yas: '8-10',
    metin: `Nasreddin Hoca bir gün eski ve sade giysileriyle bir düğün yemeğine gitmiş. Kapıdan girdiğinde kimse onunla ilgilenmemiş. Ona yer gösteren olmamış, sofraya çağıran da çıkmamış.

Hoca sessizce evine dönmüş. Sandıktan en güzel kürkünü çıkarıp giymiş ve yeniden düğün evine gitmiş.

Bu sefer herkes ayağa kalkmış. Ev sahibi onu kapıda karşılamış, en baş köşeye oturtmuş. Önüne en güzel yemekler konmuş.

Hoca, kürkünün yenini çorba kâsesine doğru uzatmış ve yüksek sesle demiş ki: "Ye kürküm ye!"

Herkes şaşkınlıkla bakmış. "Hocam, ne yapıyorsun?" diye sormuşlar.

Hoca da sakin bir sesle cevap vermiş: "Az önce ben geldiğimde kimse yüzüme bakmadı. Şimdi bu kadar ilgi gördüğüme göre, bu ikram bana değil, kürkümedir. O hâlde yemeği de o yesin."

O günden sonra insanlar, birine kıyafetine göre değer verildiğinde bu sözü hatırlarmış.`,
    sorular: [
      { s: 'Hoca düğüne ilk gittiğinde ne oldu?', c: ['Baş köşeye oturtuldu', 'Kimse ilgilenmedi', 'Yemek bitmişti'], d: 1 },
      { s: 'Hoca eve dönüp ne giydi?', c: ['Kürkünü', 'Cübbesini', 'Ayakkabısını'], d: 0 },
      { s: 'Bu fıkra bize ne anlatıyor?', c: ['Kürkün sıcak tuttuğunu', 'İnsanlara kıyafetine göre değer verilmemesi gerektiğini', 'Düğünlerin eğlenceli olduğunu'], d: 1 },
    ],
  },
  {
    id: 'karinca-agustos',
    ikon: 'karinca',
    baslik: 'Karınca ile Ağustos Böceği',
    kategori: 'Fabl',
    yas: '5-7',
    metin: `Sıcak bir yaz günü, tarlanın kenarında bir karınca durmadan çalışıyordu. Sırtında bir buğday tanesi, yuvasına doğru taşıyordu.

Bir dalın gölgesinde oturan ağustos böceği ona seslendi: "Karınca kardeş, bu sıcakta neden bu kadar yoruluyorsun? Gel, benimle şarkı söyle. Yaz daha bitmedi ki!"

Karınca durmadan cevap verdi: "Kış gelecek. Şimdi biriktirmezsem soğuk günlerde yiyecek bulamam."

Ağustos böceği güldü ve şarkısına devam etti. Bütün yaz böyle geçti.

Sonra rüzgâr serinledi, yapraklar sarardı ve ilk kar yere düştü. Ağustos böceği aç ve üşümüş bir hâlde karıncanın kapısını çaldı.

Karınca kapıyı açtı. Ağustos böceğinin titrediğini görünce bir an düşündü. Sonra kenara çekildi: "Gir içeri," dedi. "Bu kış seninle paylaşırız. Ama gelecek yaz, şarkı söylerken bir yandan da çalışmayı unutma."

Ağustos böceği utanarak teşekkür etti. Ertesi yaz, tarlanın kenarında iki arkadaş vardı. Biri taşıyor, öteki taşırken şarkı söylüyordu. İşleri hiç bu kadar keyifli olmamıştı.`,
    sorular: [
      { s: 'Karınca yazın ne yapıyordu?', c: ['Şarkı söylüyordu', 'Yiyecek biriktiriyordu', 'Uyuyordu'], d: 1 },
      { s: 'Kış gelince ağustos böceği ne yaptı?', c: ['Karıncanın kapısını çaldı', 'Uzaklara uçtu', 'Yuvasına saklandı'], d: 0 },
      { s: 'Bu hikâyede karınca nasıl davrandı?', c: ['Kapıyı kapattı', 'Yardım etti ve paylaştı', 'Kızdı'], d: 1 },
    ],
  },
  {
    id: 'robot-piril',
    ikon: 'robot',
    baslik: 'Robot Pırıl ve Kırık Kalem',
    kategori: 'Değerler',
    yas: '5-7',
    metin: `Okulun bilişim sınıfında Pırıl adında küçük bir robot vardı. Pırıl kodları okur, çizgiler çizer, çocuklara problemleri adım adım çözmeyi gösterirdi.

Bir sabah Pırıl'ın çizim kalemi kırıldı. Artık düz bir çizgi bile çizemiyordu. Çok üzüldü. "Çizemeyen bir robot ne işe yarar ki?" diye düşündü.

Sınıfa gelen çocuklar Pırıl'ın sessizce köşede durduğunu gördü. Zeynep yanına diz çöktü: "Pırıl, ne oldu?"

Pırıl kırık kalemini gösterdi. Çocuklar birbirine baktı. Mert hemen bir fikir buldu: "Bir problemi çözerken ne yapıyorduk? Önce sorunu tanımlıyorduk!"

Hep birlikte tahtaya yazdılar: Sorun, kalem kırık. Hedef, Pırıl yeniden çizebilsin. Sonra fikirleri sıraladılar. Biri bant önerdi, biri karton bir tutucu, biri de yedek bir kurşun kalem.

Denediler. Bant tutmadı. Karton tutucu fazla gevşekti. Ama yedek kalemi karton tutucuyla birleştirince her şey yerine oturdu.

Pırıl ilk çizgisini çizdiğinde sınıf alkışa boğuldu. Pırıl o gün önemli bir şey öğrendi: Bir şey bozulduğunda değerin kaybolmaz. Hele etrafında birlikte düşünen arkadaşların varsa.`,
    sorular: [
      { s: "Pırıl'ın neyi kırıldı?", c: ['Tekerleği', 'Çizim kalemi', 'Ekranı'], d: 1 },
      { s: 'Çocuklar sorunu nasıl çözdü?', c: ['Yeni robot aldılar', 'Birlikte fikir üretip denediler', 'Öğretmene verdiler'], d: 1 },
      { s: 'Pırıl o gün ne öğrendi?', c: ['Bozulunca değerinin kaybolmadığını', 'Kalem çizmenin zor olduğunu', 'Bant kullanmayı'], d: 0 },
    ],
  },
  {
    id: 'ruzgarin-sarkisi',
    ikon: 'ruzgar',
    baslik: 'Rüzgârın Kaybolan Şarkısı',
    kategori: 'Masal',
    yas: '5-7',
    metin: `Bir zamanlar dağların arasındaki bir vadide, şarkı söyleyen bir rüzgâr yaşardı. Sabahları kuşları uyandırır, öğleyin buğday başaklarını dalgalandırır, akşamları da çocukları uyutan ninniler fısıldardı.

Bir gün rüzgâr şarkısını kaybetti. Ne kadar esse de ağzından yalnızca boş bir uğultu çıkıyordu. Kuşlar uyanmadı, başaklar kıpırdamadı, çocuklar o gece uyuyamadı.

Rüzgâr şarkısını aramak için yola çıktı. Önce dereye sordu. Dere şırıldayarak cevap verdi: "Bende yalnızca suyun sesi var. Ama bir parçasını alabilirsin."

Sonra çam ağaçlarına sordu. Çamlar hışırdadı: "Bizde yalnızca yaprakların sesi var. Ama bir parçasını alabilirsin."

En son köydeki küçük bir çobana rastladı. Çoban kavalını çıkardı ve ona bildiği en güzel türküyü çaldı.

Rüzgâr derenin şırıltısını, çamların hışırtısını ve kavalın türküsünü birleştirdi. Bir de baktı ki şarkısı geri gelmiş, hem de eskisinden daha güzel!

O günden beri rüzgâr, kendi şarkısını her yerden bir parça toplayarak söyler. Kulak verirseniz, içinde suyun, ağaçların ve bir çobanın kavalının sesini duyabilirsiniz.`,
    sorular: [
      { s: 'Rüzgâr neyini kaybetti?', c: ['Şarkısını', 'Yolunu', 'Rengini'], d: 0 },
      { s: 'Rüzgâr şarkısına hangi sesleri ekledi?', c: ['Su, çam ve kaval sesini', 'Kuş ve kedi sesini', 'Davul sesini'], d: 0 },
      { s: 'Rüzgâra türküyü kim çaldı?', c: ['Bir öğretmen', 'Küçük bir çoban', 'Dere'], d: 1 },
    ],
  },
  {
    id: 'kumbaradaki-yildiz',
    ikon: 'yildiz',
    baslik: 'Kumbaradaki Yıldız',
    kategori: 'Değerler',
    yas: '8-10',
    metin: `Can'ın masasının üstünde yıldız şeklinde, kırmızı bir kumbara vardı. Can, harçlığından artan her bozuk parayı içine atar, bir gün kendine bir teleskop almayı hayal ederdi.

Aylar geçti, kumbara ağırlaştı. Bir akşam Can kumbarayı salladığında, içinden gelen şıngırtının neredeyse bir şarkıya dönüştüğünü fark etti. "Az kaldı," diye fısıldadı.

Ertesi gün okulda öğretmeni, mahalledeki hayvan barınağının kış için battaniyeye ihtiyacı olduğunu anlattı. Can o gün eve düşünceli döndü. Kumbaraya baktı, sonra pencereden dışarıdaki soğuğa.

Akşam yemeğinde annesine sordu: "Bir hayalden vazgeçmek mi daha zor, yoksa onu ertelemek mi?"

Annesi gülümsedi: "Ertelemek, vazgeçmek demek değildir."

Can, kumbaranın yarısını barınağa bağışladı. Battaniyeleri teslim ederken küçük bir köpek yavrusu kuyruğunu sallayarak eline sokuldu.

Teleskopu bir yıl sonra aldı. İlk gece Ay'ın kraterlerine bakarken, gökyüzündeki yıldızların bazılarının ona tanıdık geldiğini düşündü. Belki de, dedi içinden, insanın yaptığı her iyilik gökyüzüne küçük bir yıldız olarak asılıyordu.`,
    sorular: [
      { s: 'Can parasını neyi almak için biriktiriyordu?', c: ['Bisiklet', 'Teleskop', 'Top'], d: 1 },
      { s: 'Can kumbaranın yarısını nereye bağışladı?', c: ['Hayvan barınağına', 'Okula', 'Kütüphaneye'], d: 0 },
      { s: "Annesi Can'a ne dedi?", c: ['Ertelemek vazgeçmek demek değildir', 'Para biriktirmek gereksiz', 'Teleskop pahalı'], d: 0 },
    ],
  },
  {
    id: 'gole-maya', ikon: 'gol', baslik: 'Göle Maya Çalan', kategori: 'Fıkra', yas: '8-10',
    metin: `Bir gün Nasreddin Hoca'yı göl kenarında, elinde bir kap yoğurtla görmüşler. Hoca kaşık kaşık yoğurdu alıyor, göle döküp karıştırıyormuş.

Yoldan geçenler merakla sormuş: "Hocam, ne yapıyorsun böyle?"

Hoca hiç istifini bozmadan cevap vermiş: "Göle maya çalıyorum."

Herkes gülmüş: "Hocam, hiç göl maya tutar mı? Koca göl yoğurt olur mu?"

Hoca kaşığı bir kez daha suya daldırmış ve gülümsemiş: "Ya tutarsa?"

Bu cevap dilden dile dolaşmış. Kimi Hoca'nın şaka yaptığını düşünmüş, kimi de denemekten korkmamayı anlattığını. Çünkü bazen insanlar, olmaz denilen işleri denemeye cesaret edenler sayesinde yeni şeyler keşfeder.`,
    sorular: [
      { s: 'Hoca göle ne döküyordu?', c: ['Süt', 'Yoğurt', 'Bal'], d: 1 },
      { s: 'Hoca insanlara ne cevap verdi?', c: ['Ya tutarsa?', 'Bilmiyorum', 'Göl benim'], d: 0 },
      { s: 'Fıkra bize hangi düşünceyi hatırlatır?', c: ['Yoğurdun faydalarını', 'Denemekten korkmamayı', 'Gölde yüzmeyi'], d: 1 },
    ],
  },
  {
    id: 'duduk', ikon: 'nota', baslik: 'Parayı Veren Düdüğü Çalar', kategori: 'Fıkra', yas: '8-10',
    metin: `Nasreddin Hoca bir gün pazara gidecekmiş. Mahallenin çocukları etrafını sarmış, her biri bir düdük istemiş. "Hocam, bana da al! Bana da!"

Hoca hepsini dinlemiş, başını sallamış. Çocuklardan yalnızca biri, cebinden birkaç bozuk para çıkarıp Hoca'ya uzatmış: "Hocam, benim düdüğümü bununla alır mısın?"

Akşam Hoca pazardan dönmüş. Çocuklar koşarak gelmiş: "Düdüklerimiz nerede?"

Hoca cebinden tek bir düdük çıkarmış ve parayı veren çocuğa uzatmış.

Ötekiler şaşırmış: "Peki bizimkiler?"

Hoca tatlı bir sesle demiş ki: "Parayı veren düdüğü çalar, çocuklar."

O günden beri bu söz, bir işin karşılığını veren kişinin o işin sonucunu da alacağını anlatmak için söylenir.`,
    sorular: [
      { s: 'Çocuklar Hoca\'dan ne istedi?', c: ['Top', 'Düdük', 'Şeker'], d: 1 },
      { s: 'Hoca düdüğü kime verdi?', c: ['En küçük çocuğa', 'Parayı veren çocuğa', 'Hepsine'], d: 1 },
      { s: '"Parayı veren düdüğü çalar" ne anlama gelir?', c: ['Emeğini veren sonucunu alır', 'Düdük pahalıdır', 'Pazar uzaktır'], d: 0 },
    ],
  },
  {
    id: 'hoca-esek', ikon: 'esek', baslik: 'Herkesi Memnun Etmek', kategori: 'Fıkra', yas: '8-10',
    metin: `Nasreddin Hoca bir gün oğluyla birlikte, eşeğini de yanlarına alıp komşu köye gidiyormuş. Hoca eşeğe binmiş, oğlu yürüyormuş.

Yolda birileri söylenmiş: "Şu adama bakın! Kendisi biniyor, küçücük çocuğu yürütüyor!"

Hoca inmiş, oğlunu bindirmiş. Biraz gidince başkaları demiş ki: "Gençler saygıyı unutmuş! Yaşlı babası yürüyor, oğlu keyif çatıyor!"

Bunun üzerine ikisi birden eşeğe binmiş. Bu kez başka sesler yükselmiş: "Zavallı hayvan! İki kişi birden biniyor!"

İkisi de inmiş, eşeğin yanında yürümeye başlamışlar. Hemen biri gülmüş: "Şunlara bakın! Eşek var, ama yürüyorlar!"

Hoca durmuş, oğluna dönmüş: "Gördün mü oğlum? Herkesi memnun etmek mümkün değil. Biz doğru bildiğimizi yapalım."`,
    sorular: [
      { s: 'Hoca kiminle yolculuk yapıyordu?', c: ['Oğluyla', 'Komşusuyla', 'Öğrencisiyle'], d: 0 },
      { s: 'İkisi birden eşeğe binince insanlar ne dedi?', c: ['Çok güzel', 'Zavallı hayvan', 'Hızlı gidin'], d: 1 },
      { s: 'Hoca oğluna ne öğütledi?', c: ['Eşeği satalım', 'Herkesi memnun etmek mümkün değil', 'Eve dönelim'], d: 1 },
    ],
  },
  {
    id: 'tavsan-kaplumbaga', ikon: 'kaplumbaga', baslik: 'Tavşan ile Kaplumbağa', kategori: 'Fabl', yas: '5-7',
    metin: `Ormanda çok hızlı koşan bir tavşan yaşardı. Bir gün yavaş yavaş yürüyen kaplumbağaya güldü: "Sen bu hızla bir yere varamazsın!"

Kaplumbağa sakin bir sesle dedi ki: "Gel, yarışalım. Bakalım kim önce varacak?"

Bütün hayvanlar toplandı. Baykuş "Başla!" diye bağırdı. Tavşan rüzgâr gibi fırladı, kaplumbağa ise adım adım ilerledi.

Tavşan yolun yarısına gelince arkasına baktı. Kaplumbağa görünmüyordu bile. "Biraz dinleneyim," dedi ve bir ağacın gölgesinde uyuyakaldı.

Kaplumbağa hiç durmadı. Adım adım, tavşanın yanından geçti ve bitiş çizgisine yaklaştı.

Tavşan uyandığında hayvanların alkışlarını duydu. Koştu, koştu ama çok geçti. Kaplumbağa yarışı kazanmıştı.

Tavşan o gün önemli bir şey öğrendi: Yavaş ama durmadan çalışan, hızlı ama tembellik edenden önce varır.`,
    sorular: [
      { s: 'Yarışa "Başla!" diyen kimdi?', c: ['Baykuş', 'Tilki', 'Ayı'], d: 0 },
      { s: 'Tavşan yarışın ortasında ne yaptı?', c: ['Su içti', 'Uyuyakaldı', 'Geri döndü'], d: 1 },
      { s: 'Yarışı kim kazandı?', c: ['Tavşan', 'Kaplumbağa', 'Berabere kaldılar'], d: 1 },
    ],
  },
  {
    id: 'aslan-fare', ikon: 'aslan', baslik: 'Aslan ile Fare', kategori: 'Fabl', yas: '5-7',
    metin: `Ormanın kralı aslan, bir ağacın altında uyuyordu. Küçük bir fare oynarken yanlışlıkla aslanın burnunun üstüne çıktı.

Aslan uyandı ve fareyi pençesiyle yakaladı. "Seni bir lokmada yutarım!" diye kükredi.

Fare titreyerek yalvardı: "Lütfen beni bırak, kral aslan. Bir gün ben de sana yardım edebilirim."

Aslan kahkahayla güldü: "Sen mi? Bu kadar küçücük halinle bana nasıl yardım edeceksin?" Ama yine de pençesini açıp fareyi bıraktı.

Günler sonra aslan, avcıların kurduğu bir ağa yakalandı. Ne kadar çırpındıysa kurtulamadı. Kükremesi bütün ormanda yankılandı.

Fare sesi duyunca hemen koştu. Keskin dişleriyle ağın iplerini bir bir kemirdi. Az sonra aslan özgürdü.

Aslan fareye teşekkür etti: "Haklıymışsın, küçük dostum. İyiliğin büyüğü küçüğü olmazmış."`,
    sorular: [
      { s: 'Fare aslanı nasıl uyandırdı?', c: ['Burnunun üstüne çıktı', 'Şarkı söyledi', 'Kuyruğunu çekti'], d: 0 },
      { s: 'Aslan neye yakalandı?', c: ['Bir kafese', 'Avcıların ağına', 'Bir çukura'], d: 1 },
      { s: 'Fare aslanı nasıl kurtardı?', c: ['Yardım çağırarak', 'Ağın iplerini kemirerek', 'Avcıları kovalayarak'], d: 1 },
    ],
  },
  {
    id: 'karga-tilki', ikon: 'kus', baslik: 'Karga ile Tilki', kategori: 'Fabl', yas: '8-10',
    metin: `Bir karga, bir parça peynir bulmuş ve ağacın en yüksek dalına konmuştu. Peyniri gagasında tutuyor, afiyetle yemeye hazırlanıyordu.

Aşağıdan geçen tilki peyniri gördü ve ağzı sulandı. Hemen tatlı bir sesle seslendi: "Merhaba güzel karga! Tüyleriniz ne kadar da parlak! Eminim sesiniz de en az tüyleriniz kadar güzeldir. Bana bir şarkı söyler misiniz?"

Karga övgüleri duyunca çok sevindi. Kendini ormanın en güzel kuşu gibi hissetti. Sesini göstermek için gagasını açtı ve "Gaak!" diye bağırdı.

Peynir, gagasından kayıp doğruca tilkinin önüne düştü. Tilki peyniri kaptı ve şöyle dedi: "Teşekkürler karga kardeş. Bir dahaki sefere seni öven herkese hemen inanma!"

Karga utandı. O günden sonra, tatlı sözlerin arkasında başka bir niyet olabileceğini hiç unutmadı.`,
    sorular: [
      { s: 'Karganın gagasında ne vardı?', c: ['Ekmek', 'Peynir', 'Fındık'], d: 1 },
      { s: 'Tilki kargadan ne istedi?', c: ['Şarkı söylemesini', 'Aşağı inmesini', 'Uçmasını'], d: 0 },
      { s: 'Bu hikâyenin dersi nedir?', c: ['Peynir lezzetlidir', 'Her övgüye hemen inanmamak gerekir', 'Kargalar güzel şarkı söyler'], d: 1 },
    ],
  },
  {
    id: 'uykucu-yildiz', ikon: 'yildiz', baslik: 'Uykucu Yıldız', kategori: 'Masal', yas: '5-7',
    metin: `Gökyüzünde Pırpır adında küçük bir yıldız vardı. Bütün yıldızlar gece olunca parlamaya başlardı, ama Pırpır hep uykulu olurdu. Esner, gözlerini ovuşturur, ışığı bir yanar bir sönerdi.

Bir gece Ay ona sordu: "Pırpır, neden bu kadar yorgunsun?"

Pırpır utanarak anlattı: "Gündüzleri hiç uyumuyorum. Bulutlarla oyun oynuyorum, kuşları izliyorum. Gece olunca da gözlerim kapanıyor."

Ay gülümsedi: "Her şeyin bir zamanı var, küçüğüm. Oyunun da, uykunun da. Gündüz biraz dinlenirsen gece en güzel ışığını saçarsın."

Ertesi gün Pırpır, bir bulutun yumuşacık kenarına kıvrılıp uyudu. Akşam olduğunda kendini çok dinç hissetti.

O gece Pırpır öyle parladı ki aşağıda, penceresinden gökyüzüne bakan bir çocuk onu gösterip annesine dedi ki: "Bak anne, en parlak yıldız şu küçük olan!"

Pırpır mutlulukla göz kırptı. Artık uykunun da bir süper güç olduğunu biliyordu.`,
    sorular: [
      { s: 'Küçük yıldızın adı neydi?', c: ['Pırpır', 'Işıl', 'Parıltı'], d: 0 },
      { s: 'Pırpır neden geceleri yorgundu?', c: ['Hastaydı', 'Gündüz hiç uyumuyordu', 'Ay onu üzmüştü'], d: 1 },
      { s: 'Pırpır dinlenince ne oldu?', c: ['Söndü', 'En parlak yıldız oldu', 'Kayıp gitti'], d: 1 },
    ],
  },
  {
    id: 'renk-semsiye', ikon: 'bulut', baslik: 'Renk Toplayan Şemsiye', kategori: 'Masal', yas: '5-7',
    metin: `Zeynep'in dedesinden kalma, eski ve gri bir şemsiyesi vardı. Arkadaşlarının şemsiyeleri rengârenkti; onunki ise tıpkı yağmurlu bir gökyüzü gibi griydi.

Bir sabah yağmur yağarken Zeynep şemsiyesini açtı ve parkın içinden yürüdü. Kırmızı bir gülün yanından geçerken şemsiyenin bir dilimi kıpkırmızı oldu!

Zeynep şaşkınlıkla durdu. Sarı bir taksinin yanından geçince bir dilim sarardı. Yeşil çimenlerin üstünden geçerken bir dilim yemyeşil oldu. Mavi bir kapının önünde bir dilim maviye büründü.

Şemsiye, Zeynep'in baktığı güzellikleri topluyordu!

Akşam eve döndüğünde şemsiyede yedi renk vardı. Yağmur dinince gökyüzünde kocaman bir gökkuşağı belirdi. Zeynep şemsiyesine baktı, sonra gökkuşağına. Renkler tıpatıp aynıydı.

O günden sonra Zeynep, etrafındaki güzellikleri fark etmenin dünyayı renklendirdiğini hiç unutmadı.`,
    sorular: [
      { s: 'Zeynep\'in şemsiyesi başta ne renkti?', c: ['Gri', 'Pembe', 'Siyah'], d: 0 },
      { s: 'Şemsiye renkleri nereden topluyordu?', c: ['Boya kutusundan', 'Zeynep\'in yanından geçtiği güzelliklerden', 'Bulutlardan'], d: 1 },
      { s: 'Yağmur dinince gökyüzünde ne belirdi?', c: ['Gökkuşağı', 'Yıldızlar', 'Uçurtma'], d: 0 },
    ],
  },
  {
    id: 'cinarin-sirri', ikon: 'yaprak', baslik: "Yaşlı Çınar'ın Sırrı", kategori: 'Masal', yas: '11-13',
    metin: `Köyün meydanında, yaşını kimsenin bilmediği koca bir çınar vardı. Gövdesi o kadar kalındı ki beş çocuk el ele verse ancak sarabilirdi.

Bir yaz akşamı Deniz, çınarın gölgesinde kitap okurken bir fısıltı duydu: "Merak ediyor musun, neden bu kadar uzun yaşadım?"

Deniz şaşkınlıkla etrafına baktı. Ses ağaçtan geliyordu.

"Sırrım köklerimde," dedi çınar. "Görünen dallarım kadar, görünmeyen köklerim de büyüdü. Fırtınalar dallarımı kırdı, kuraklık yapraklarımı kuruttu. Ama kökler sağlam olunca ağaç ayakta kalır."

Deniz düşündü: "Peki insanın kökleri nedir?"

Çınar yapraklarını hışırdattı: "Merakın, öğrendiklerin, sevdiklerin ve iyi alışkanlıkların. Her gün biraz okumak, biraz sormak, biraz yardım etmek. Bunlar kimsenin görmediği yerde büyür ama zor günlerde seni ayakta tutar."

O akşamdan sonra Deniz, defterinin ilk sayfasına bir ağaç çizdi. Köklerine de her gün öğrendiği bir şeyi yazmaya başladı.`,
    sorular: [
      { s: 'Çınar uzun yaşamasının sırrını neye bağladı?', c: ['Yapraklarına', 'Köklerine', 'Gölgesine'], d: 1 },
      { s: 'Çınara göre insanın kökleri nelerdir?', c: ['Para ve eşyalar', 'Merak, öğrenme, sevgi ve iyi alışkanlıklar', 'Uzun boy'], d: 1 },
      { s: 'Deniz hikâyenin sonunda ne yapmaya başladı?', c: ['Ağaç dikmeye', 'Defterindeki ağacın köklerine öğrendiklerini yazmaya', 'Çınara tırmanmaya'], d: 1 },
    ],
  },
  {
    id: 'yeni-ogrenci', ikon: 'kalp', baslik: 'Sınıfın Yeni Öğrencisi', kategori: 'Değerler', yas: '8-10',
    metin: `Pazartesi sabahı sınıfa yeni bir öğrenci geldi. Adı Ali'ydi. Başka bir şehirden taşınmışlardı. Sırasına oturdu ve teneffüste kimseyle konuşmadan pencereden dışarıyı izledi.

Ece onu uzaktan izliyordu. Kendisi de geçen yıl bu okula yeni geldiğinde nasıl hissettiğini hatırladı: Herkesin birbirini tanıdığı bir yerde, yapayalnız.

Ece cesaretini topladı ve Ali'nin yanına gitti: "Merhaba, ben Ece. Bizimle top oynamak ister misin?"

Ali önce şaşırdı, sonra gülümsedi: "Olur, ama çok iyi oynayamam."

"Önemli değil," dedi Ece. "Biz de çok iyi oynamıyoruz zaten!"

İkisi birlikte güldü. O teneffüs Ali hiç gol atamadı ama çok eğlendi. Ertesi gün Ali, okula eski şehrinden getirdiği satranç takımını getirdi ve arkadaşlarına oyunu öğretti.

Ece o akşam annesine anlattı: "Bugün yeni bir arkadaş edindim. Aslında sadece merhaba demem yetti."`,
    sorular: [
      { s: 'Yeni öğrencinin adı neydi?', c: ['Ali', 'Can', 'Mert'], d: 0 },
      { s: 'Ece neden Ali\'nin yanına gitti?', c: ['Öğretmen söylediği için', 'Kendisi de bir zamanlar yeni olduğunu hatırladığı için', 'Topunu almak için'], d: 1 },
      { s: 'Ali ertesi gün arkadaşlarına ne öğretti?', c: ['Satranç', 'Resim', 'Gitar'], d: 0 },
    ],
  },
  {
    id: 'kirik-vazo', ikon: 'kalp', baslik: 'Kırık Vazo', kategori: 'Değerler', yas: '5-7',
    metin: `Emre salonda topuyla oynuyordu. Annesi "Evde top oynanmaz" demişti ama Emre sadece bir kez atmak istedi. Top sekti ve masadaki mavi vazoya çarptı. Vazo yere düşüp kırıldı.

Emre'nin kalbi küt küt atmaya başladı. Kırık parçalara baktı. Aklına bir fikir geldi: "Kedimiz Pamuk yaptı derim."

Pamuk o sırada kanepede mışıl mışıl uyuyordu. Emre ona baktı. Pamuk'un hiçbir suçu yoktu.

Akşam annesi eve geldi. Kırık vazoyu görünce sordu: "Bu nasıl oldu?"

Emre derin bir nefes aldı: "Anneciğim, ben kırdım. Evde top oynadım. Özür dilerim."

Annesi bir an sustu, sonra Emre'ye sarıldı: "Vazo kırıldığı için üzgünüm ama doğruyu söylediğin için seninle gurur duyuyorum. Vazolar yenisiyle değişir; dürüstlük ise çok değerlidir."

O akşam ikisi birlikte kırık parçaları topladılar. Emre içinde garip bir rahatlama hissetti. Doğruyu söylemek, kalbindeki ağırlığı kaldırmıştı.`,
    sorular: [
      { s: 'Vazoyu ne kırdı?', c: ['Kedi', 'Top', 'Rüzgâr'], d: 1 },
      { s: 'Emre önce kimi suçlamayı düşündü?', c: ['Kardeşini', 'Kedisi Pamuk\'u', 'Arkadaşını'], d: 1 },
      { s: 'Annesi Emre\'ye neden gurur duydu?', c: ['Vazoyu tamir ettiği için', 'Doğruyu söylediği için', 'Gol attığı için'], d: 1 },
    ],
  },
  {
    id: 'sabir-tohumu', ikon: 'yaprak', baslik: 'Sabır Tohumu', kategori: 'Değerler', yas: '5-7',
    metin: `Nur'un öğretmeni sınıfta herkese birer tohum verdi: "Bunu bir saksıya ekin, her gün sulayın. Bakalım neler olacak?"

Nur tohumunu ektiği gün saksının başından ayrılmadı. Akşam baktı: Hiçbir şey yoktu. Ertesi sabah yine baktı: Toprak dümdüzdü.

"Benim tohumum bozuk galiba," dedi üzülerek. Ama dedesi gülümsedi: "Tohumun çalışıyor, Nur. Sadece toprağın altında, sen göremiyorsun."

Nur her gün sulamaya devam etti. Bir gün, iki gün, beş gün geçti. Yedinci günün sabahı saksıya baktığında küçücük, yeşil bir filiz gördü!

"Dede! Çıktı!" diye bağırdı.

Haftalar geçtikçe filiz büyüdü, yapraklandı ve sonunda sarı bir çiçek açtı. Nur çiçeğe bakarken dedesinin sözünü hatırladı. Bazı güzel şeyler hemen görünmez; sabırla bekleyen ve emek veren onlara kavuşur.

O günden sonra Nur, okumayı öğrenirken zorlandığında kendine şöyle dedi: "Benim tohumum da toprağın altında büyüyor."`,
    sorular: [
      { s: 'Öğretmen çocuklara ne verdi?', c: ['Tohum', 'Kalem', 'Kitap'], d: 0 },
      { s: 'Filiz kaçıncı gün çıktı?', c: ['Birinci gün', 'Yedinci gün', 'Otuzuncu gün'], d: 1 },
      { s: 'Hikâye bize neyi öğretiyor?', c: ['Sabırlı olmayı', 'Çiçek koklamayı', 'Hızlı koşmayı'], d: 0 },
    ],
  },
  {
    id: 'ekip-mars', ikon: 'robot', baslik: 'Ekip Mars', kategori: 'Değerler', yas: '11-13',
    metin: `Okulun robotik kulübü, il yarışmasına katılmaya karar vermişti. Görev, Mars yüzeyini taklit eden bir parkurda taş örnekleri toplayan bir robot yapmaktı.

Ekipte dört kişi vardı: Kodlamayı seven Selin, mekanik parçalardan anlayan Burak, çizimleri çok düzenli olan Elif ve sunum yapmayı seven Kerem.

İlk haftalar zor geçti. Herkes kendi fikrinin en iyisi olduğunu düşünüyordu. Burak büyük tekerlekler istiyordu, Selin ise daha hafif bir gövde. Robot iki kez parkurda devrildi.

Danışman öğretmenleri bir gün onları masaya oturttu: "Bir robotun motoru, sensörü ve yazılımı birbirine uyumlu çalışmazsa robot ilerlemez. Sizin ekibiniz de bir robot gibi."

Ertesi gün ekip yeni bir yöntem denedi. Herkes fikrini anlattı, sonra artılarını ve eksilerini tahtaya yazdılar. Burak'ın tekerleklerini Selin'in hafif gövdesiyle birleştirdiler.

Yarışma günü robotları parkuru tamamlayan tek robot oldu. Kerem sunumda şunu söyledi: "Robotumuzu yaparken en çok iş birliği yapmayı öğrendik."`,
    sorular: [
      { s: 'Robotun görevi neydi?', c: ['Futbol oynamak', 'Mars parkurunda taş örnekleri toplamak', 'Resim çizmek'], d: 1 },
      { s: 'Ekip sorunlarını nasıl çözdü?', c: ['Fikirleri tartışıp en iyi yönleri birleştirerek', 'Öğretmen robotu yaparak', 'Yarışmadan çekilerek'], d: 0 },
      { s: 'Kerem sunumda en çok neyi öğrendiklerini söyledi?', c: ['Kodlamayı', 'İş birliğini', 'Çizim yapmayı'], d: 1 },
    ],
  },
  {
    id: 'damlanin-yolculugu', ikon: 'damla', baslik: "Damla'nın Yolculuğu", kategori: 'Bilim', yas: '8-10',
    metin: `Damla, denizde yaşayan minicik bir su damlasıydı. Bir sabah Güneş ışıklarını denize gönderdi. Damla ısındıkça hafifledi, hafifledi ve sonunda gözle görülmeyen bir buhara dönüşüp gökyüzüne yükseldi. Buna buharlaşma denir.

Yükseklerde hava soğuktu. Damla, öteki su buharlarıyla bir araya gelip yeniden minicik bir damlaya dönüştü. Milyonlarca damla birleşince beyaz, kabarık bir bulut oluştu. Buna da yoğunlaşma denir.

Bulut rüzgârla birlikte dağlara doğru yolculuk etti. Damlalar birleştikçe ağırlaştı. Sonunda bulut onları taşıyamaz oldu ve Damla yağmur olarak bir dağın yamacına düştü. Buna yağış denir.

Damla topraktan süzülüp bir dereye karıştı. Dere onu nehre, nehir de tekrar denize taşıdı.

Damla denize vardığında güldü: "Başladığım yere döndüm!" Gerçekten de dünyadaki su, milyonlarca yıldır bu döngüde dolaşıp durur. Belki bugün içtiğin bir yudum su, bir zamanlar bir dinozorun içtiği suydu!`,
    sorular: [
      { s: 'Suyun ısınıp buhara dönüşmesine ne denir?', c: ['Buharlaşma', 'Donma', 'Erime'], d: 0 },
      { s: 'Bulutlar nasıl oluşur?', c: ['Su buharı soğuyup damlalara dönüşünce', 'Rüzgâr esince', 'Güneş batınca'], d: 0 },
      { s: 'Damla yolculuğunun sonunda nereye döndü?', c: ['Buluta', 'Denize', 'Dağa'], d: 1 },
    ],
  },
  {
    id: 'ayin-yuzleri', ikon: 'ay', baslik: "Ay'ın Değişen Yüzü", kategori: 'Bilim', yas: '8-10',
    metin: `Ela bir akşam pencereden baktı ve şaşırdı: "Dün gece Ay kocaman ve yuvarlaktı. Bugün neden bir yanı eksik?"

Babası bir el feneri ve bir portakal getirdi. Odanın ışıklarını kapattı. "El feneri Güneş olsun, portakal da Ay. Sen de Dünya'sın," dedi.

Babası feneri bir yerde sabit tuttu. Ela portakalı elinde tutarak kendi etrafında yavaşça döndü. Portakalın fenere bakan yarısı hep aydınlıktı. Ama Ela döndükçe, aydınlık yarının ne kadarını gördüğü değişiyordu.

"Ay kendisi ışık saçmaz," dedi babası. "Güneş'in ışığını yansıtır. Ay, yaklaşık bir ayda Dünya'nın etrafında bir tur atar. Biz de bu sırada onun aydınlık yüzünün bazen tamamını, bazen yarısını, bazen de ince bir hilalini görürüz."

Ela heyecanla sordu: "Yani Ay aslında hiç küçülmüyor mu?"

"Hiç küçülmüyor," dedi babası. "Biz sadece ona farklı açılardan bakıyoruz."

O ay Ela her gece Ay'ın resmini çizdi. Ay sonunda defterinde yeni ay, hilal, ilk dördün, dolunay ve son dördün sırayla dizilmişti.`,
    sorular: [
      { s: 'Babası Ay\'ı göstermek için neyi kullandı?', c: ['Topu', 'Portakalı', 'Elmayı'], d: 1 },
      { s: 'Ay\'ın ışığı nereden gelir?', c: ['Kendi ışığıdır', 'Güneş\'in ışığını yansıtır', 'Yıldızlardan'], d: 1 },
      { s: 'Ay neden farklı şekillerde görünür?', c: ['Küçülüp büyüdüğü için', 'Aydınlık yüzünü farklı açılardan gördüğümüz için', 'Bulutlar kapattığı için'], d: 1 },
    ],
  },
  {
    id: 'yapragin-mutfagi', ikon: 'yaprak', baslik: 'Yaprağın Gizli Mutfağı', kategori: 'Bilim', yas: '11-13',
    metin: `Okul bahçesindeki akçaağacın bir yaprağı, kendini dünyanın en becerikli aşçısı sanıyordu. Haklıydı da.

Her sabah Güneş doğduğunda yaprak işe koyulurdu. Önce yeşil rengini veren klorofil sayesinde güneş ışığını yakalardı. Sonra kökler, topraktan emdikleri suyu gövde boyunca yapraklara gönderirdi. Yaprağın üzerindeki gözle görülmeyen minicik gözenekler de havadan karbondioksit gazı alırdı.

Yaprak bu üç malzemeyi, yani ışığı, suyu ve karbondioksiti birleştirerek bitkinin besini olan şekeri üretirdi. Bu harika tarifin adı fotosentezdi.

Üstelik bu mutfaktan çıkan bir artık daha vardı: oksijen. Yaprak oksijeni gözeneklerinden havaya bırakırdı. Teneffüste koşan çocukların soluduğu havanın bir kısmı, işte bu mutfaktan geliyordu.

Sonbahar gelince günler kısaldı. Yaprak klorofil üretmeyi azalttı ve yeşili solunca içinde saklanan sarı ve turuncu renkler ortaya çıktı.

Yaprak toprağa düşerken mutlu bir şekilde düşündü: "Ağacıma besin, insanlara oksijen verdim. Şimdi de toprağı besleyeceğim."`,
    sorular: [
      { s: 'Yaprağa yeşil rengini veren madde hangisidir?', c: ['Klorofil', 'Oksijen', 'Şeker'], d: 0 },
      { s: 'Fotosentezde yaprağın kullandığı üç malzeme nedir?', c: ['Işık, su, karbondioksit', 'Toprak, taş, rüzgâr', 'Oksijen, şeker, tuz'], d: 0 },
      { s: 'Fotosentez sırasında havaya hangi gaz bırakılır?', c: ['Karbondioksit', 'Oksijen', 'Azot'], d: 1 },
    ],
  },
  {
    id: 'miknatis-mira', ikon: 'miknatis', baslik: 'Mıknatıs Avcısı Mira', kategori: 'Bilim', yas: '11-13',
    metin: `Mira, dedesinin eski çalışma masasının çekmecesinde at nalı şeklinde kırmızı bir mıknatıs buldu. Masanın üstündeki her şeyi tek tek denemeye başladı.

Ataşlar hemen mıknatısa yapıştı. Demir bir vida da. Ama kurşun kalem, plastik cetvel ve tahta bir küp hiç kıpırdamadı. Mira bir alüminyum folyo parçası denedi; o da çekilmedi.

"Demek ki mıknatıs her metali çekmiyor," diye not aldı. "Demir, nikel ve kobalt gibi bazı metalleri çekiyor."

Sonra iki küçük çubuk mıknatısla oynadı. Uçlarını birbirine yaklaştırınca bazen birbirlerine yapıştılar, bazen de görünmez bir el itiyormuş gibi kaçtılar. Dedesi açıkladı: "Her mıknatısın bir kuzey bir de güney kutbu vardır. Aynı kutuplar birbirini iter, zıt kutuplar birbirini çeker."

Mira bir bardak suyun içine ataş attı. Mıknatısı bardağın dışından yaklaştırınca ataş suyun içinde yürüdü!

En sevdiği deney ise pusulaydı. Dedesi bir iğneyi mıknatısa sürterek mıknatıslandırdı ve bir mantar parçasına batırıp suya bıraktı. İğne yavaşça dönerek kuzeyi gösterdi. "Dünya da kocaman bir mıknatıs gibidir," dedi dedesi. "Pusula da bu sayede yön bulur."`,
    sorular: [
      { s: 'Aşağıdakilerden hangisi mıknatısa yapışır?', c: ['Plastik cetvel', 'Demir vida', 'Tahta küp'], d: 1 },
      { s: 'İki mıknatısın aynı kutupları birbirine yaklaşınca ne olur?', c: ['Birbirini iterler', 'Birbirini çekerler', 'Erirler'], d: 0 },
      { s: 'Pusula neden kuzeyi gösterir?', c: ['Rüzgâr ittiği için', 'Dünya kocaman bir mıknatıs gibi olduğu için', 'Güneş çektiği için'], d: 1 },
    ],
  },
];
