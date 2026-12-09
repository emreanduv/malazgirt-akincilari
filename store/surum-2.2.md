# Sürüm 2.2.0: Yeni görünüm (7 Aralık 2026)

Emre'nin isteği: mağazaya 1923 bölümlü sürüm "en son güncel ve zirve hali" ile gitsin. 2.1.0 App Store'a gönderilmeden 2.2.0'a katlandı (Google Play'de 2.1.0 incelemede; onaydan sonra 2.2.0 yüklenir).

- **Gök:** düz arka plan yerine gölgelendiricili gök kubbesi (tepede koyu, ufukta sis rengi; güneş tarafında ışıma ve güneş diski, sabah/akşam yönü), 14 süzülen bulut, gecede 500 yıldız. VR harp masasında gizli, at sırtında görünür.
- **Işık:** güneş 1,0, gök ışığı 0,64, mavimsi dolgu ışığı; bütün modellerde köşe rengine işlenmiş tepe ışığı / ayak gölgesi (ek çizim maliyeti yok).
- **Yol ve arazi:** 512 px aşınmış taş döşeme (her taş ayrı ton, derz, çatlak, ortada sekiz köşeli Selçuklu yıldızı çini kakma), arazide toprak/çimen/çakıl dokusu, kenar taşlarında kesme taş dokusu, yol kenarında sıkışmış toprak şeridi, çimen tutamları ve çakıl (düşük kalitede kapalı).
- **Sancaklar:** gölgelendiricide rüzgâr dalgası (direğe bağlı kenar sabit). Zaferde kale sancakları bizim sancağımıza döner (paylaşılan malzeme hatası düzeltildi).
- **Kapılar:** çini çerçeveli, degrade, köşe süslü levhalar; ahşap lento ve altın şerit.
- **Efektler:** kıvılcım havuzu (kapı, kırılan engel, çarpışma, Alp, yay, zafer), ordunun ardında bölge renginde toz izi.
- **Akıncı modeli:** çizme, şalvar, kuşak tokası, kepenek, sakal, sadakta ok yelekleri, kılıç.
- **Arayüz:** ana düğmede parıltı, ekran girişlerinde kademeli belirme, zafer ekranında dönen altın ışınlar, kartlarda ışık, seçili bölümde nabız; hareketi azalt açıksa kapalı.
- **Ses:** ilk açılışta menü müziği askıdaki ses motoru yüzünden sessiz kalıyordu; `OrnekSes.denetle()` motor açılınca müziği yeniden başlatır, ses touchend/click ile açılır.
- Ölçüm (masaüstü yazılım çizici, bölüm 300): çizim çağrısı 103 → 119, üçgen 134 B → 183 B.
- **Modeller (Emre'nin notu: "kalem ucu kafalar, tahta atlar"):** bütün askerler tek `insan()` gövdesinden (torna kaftan/etek, omuz, kol, el, boyun, yuvarlak baş, sakal; miğfer çeşitleri akıncı sarıklı börk-miğfer, kubbe, koni, kova, şapka, kep, kalpak; zırh, pelerin, sadak, sırt çantası; kalkan yuvarlak/uzun/dörtgen; silah yay, mızrak, balta, kılıç, tüfek, arbalet), bütün atlar tek `at()` gövdesinden (oval gövde, göğüs, sağrı, kıvrık boyun, yele, baş, kulak, göz, kuyruk, iki parçalı bacak, toynak, çul, zırh, eyer, dizgin). Tüfek çağı düşmanları kalkan yerine tüfek ve çanta taşır.
- **Bacak animasyonu:** köşe niteliği `leg` (genlik, evre, kalça y/z) ve gölgelendiricide kalçadan dönme; yayalar yürür, atlar dörtnala (ön/arka çapraz evre). Ordu durunca adım yumuşakça durur. Ölü akıncılar ayrı malzemede.
- **Performans:** akıncı 608, sipahi 1139 üçgen; kapaksız silindirler; kalabalık düşman gölgesi yalnız yüksek kalitede. Bölüm 300'de 288 B üçgen (gölge dahil, yüksek kalite).
- **Eski görünümlerin taranması (Emre: "eski olan ne varsa"):** Altın Alp yeni `alpG` (altın zırh, kızıl pelerin, sorguçlu altın miğfer, altın kalkan, kılıç; parlak köşe renkli malzeme), rakip komutan `komutanG(id)` (bölüm rengi pelerin ve kaftan, taçlı miğfer; tüfek çağında şapka, 1911 sonrası kepli subay; atlılar beyaz ya da zırhlı atta; ayağında kızıl halka; eski altın silindir taç kaldırıldı), ganimet sandığı, mermer kaide, kemerli kale kapısı (zaferde kanatlar açılır), kulelerde mazgal, ok (temren ve yelek), dağlar (düzensiz, karlı doruk, ikiz tepe; sıcak bölgede kar yok), üç katlı çam, ganimet arabasını çeken at, kaya geçidinde taş dokusu.
- Geliştirme araçları: `?galeri=0|1` model galerisi, `?kare=N&yakin=0..6` yakın kamera (yalnız ekran görüntüsü için).
- **Kale kapısı (Emre'nin notu, 7 Aralık):** zaferde kapı gizlenince arkasında düz sur görünüyordu. Sur iki parça + kemer üstü (oyuklu taş) oldu; gerçek açıklık var. Kanatlar menteşeden içeri açılır (1,1 sn, yumuşak).

# Sürüm 2.2.2: açılmayan bölümler (8 Aralık 2026)

- **Hata:** 7 Aralık'taki kale kapısı değişikliğinde (`fa9fd2d`) ganimet arabasını çeken atın modeli `KERVAN_AT` yanlışlıkla silinmişti. Ganimet arabası olan bölümler (1923 bölümün 696'sı, ilki 60. bölüm) `ReferenceError` ile açılmıyordu; kaldığı bölüm bunlardan biri olan oyuncuda ana menü önizlemesi de kırılıyordu. 2.2.1 (App Store incelemesi) ve 8 Aralık sabahki Android paketi bu hatayı taşıyor. Hata Reels çekimi sırasında oyun kare kare oynatılırken bulundu.
- **Düzeltme:** tanım geri kondu.
- **Bir daha olmasın:** `araclar/bolum-denetimi.py` oyunu tarayıcıda açar, 1923 bölümün her biri için önizleme ve sahne kurar; tek bölüm açılmazsa yayın kontrolü (`yayin-kontrol.sh`) derlemeyi durdurur. Düzeltmeden önce çalıştırıldığında 7'de bir taramada 275 bölümün 86'sını yakaladı, düzeltmeden sonra 1923/1923 açılıyor. (`node --check` söz dizimine bakar, tanımsız adı görmez.)

# Sürüm 2.3.0: kol nizamı (9 Aralık 2026, TestFlight'ta denenecek)

- **Görüş (test kullanıcısı):** ordu yuvarlak bir küme hâlinde enine büyümesin, tarihî filmlerdeki gibi geriye doğru uzasın; kapılara ve hedeflere nokta atışı girilsin, dar yollara ve geçitlere sığılsın.
- **Kol nizamı:** askerler sıra sıra dizilir; önde en çok 7 sıra yaya, ordu büyüdükçe geriye doğru uzar. Atlı sipahiler iki yanda birer kol. Yeni katılan askerler arkadan yetişir, dizilişler yumuşak geçer (`mantik.js` → `dizilis`, `dizilisYeri`).
- **Kurallar kolun başına göre:** kapı, kolun başı kapıdan geçince sayılır; dar geçitte kolun başı geçitten çıkınca dönebilir, gövde arkadan izler. Cephe dar olduğu için mancınık taşı, gülle ve hendekten kaçmak kolaylaşır.
- **Okçular nişan alır:** dar kolun okları öndeki en yakın birliğe yandan da yönelir (eski geniş ordunun kapladığı ene kadar); böylece okçu gücü azalmaz.
- **Kamera:** uzun kolda kamera ordunun önüne bakar ve biraz geri çekilir.
- **Denge:** aynı geliştirmeyle (60) 1000, 1453, 1701, 1901, 1923. bölümlerde kazanma oranı eskiyle aynı ya da biraz yüksek (19/19, 19/15, 17/6, 10/2, 14/13; yeni/eski, 20 denemede).
- **Hilal (Turan taktiği):** yolda kol nizamı; öndeki düşman birliğine ya da deve yaklaşınca yayalar öne dönük iç içe yaylara, atlılar boynuzların ucuna geçer, ordu hilal olur (ortası geride, uçları önde; boynuzlar yoldan taşmaz). Çarpışmada kanatlar düşmanı sardığı için kayıp %10 az (8 ve üstü askerde, `HILAL = 0.9`). İlk kez görülünce "🌙 Hilal" ipucu kartı (TR/EN). Denge: 1923 bölümün hepsi geçiliyor, toplam deneme 2181 (kol nizamı 2245, eski 3111).
- **Zorluk eğrisi yeniden ayarlandı (Emre'nin notu: "ne aşırı kolay ne aşırı zor; ilk bölümler kolay, ilerledikçe zorlaşsın"):** kol nizamı ve hilal oyunu her yerde kolaylaştırmıştı (tek seferde kazanma baştan sona ≈%90). `araclar/kalibre.js` 1923 bölümün hepsini yeni orduyla yeniden ayarladı (iki işlem paralel; 1763–1764 elle %20 hafifletildi). Denge testi, tek seferde kazanma: 1–20 %100 · 21–60 %92 · 61–150 %88 · 151–300 %85 · 301–500 %79 · 501–800 %74 · 801–1100 %66 · 1101–1453 %65 · 1454–1700 %70 (Ordugâh tavanı sonrası nefes) · 1701–1900 %56 · 1901–1923 %48. 1923 bölümün hepsi geçiliyor. Denge botu hendeğe kolun ortasına göre hizalanır.
