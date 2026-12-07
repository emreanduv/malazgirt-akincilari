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
