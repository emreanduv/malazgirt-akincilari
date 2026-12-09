# Google Play: üretime erişim başvurusu (Malazgirt Akıncıları)

Kaynak: Testers Community raporları (`com.anduv.malazgirt`, Production Access Questionnaire + Testers Feedback Report). Çökme ve hata yok; öneriler: yeni kullanıcıya adım adım rehber ve her an açılabilen yardım, ASO (açıklama ve anahtar kelimeler), uygulama içinden puan, uygulamayı paylaşma; ek öneriler: oyun içinden görüş kanalı, başarıyı paylaşma, düzenli güncelleme.
Kural (CLAUDE.md 8. madde): kalıp metin değil, gerçek süreç ve testten sonra gerçekten yapılan değişiklikler yazılır. Raporun hazır cevapları "yapıyoruz" diyor; biz yaptıklarımızı yazıyoruz. Aşağıdaki İngilizce cevaplar Play Console formuna olduğu gibi yapıştırılır. Formu gönderen son adım Emre'nin.

Durum (9 Aralık 2026), öneri öneri:
- Adım adım rehber: 1.6'da **Akıncı Rehberi** (her yeni öğe ilk kez yaklaştığında kısa kart, bir an ağır çekim). 9 Aralık'ta karta **"Rehberi atla"** eklendi (Kervan Yolu raporu, G124).
- Yardım düğmesi: ana menüde, molada ve Ayarlar'da **Nasıl Oynanır**; "Rehberi baştan göster".
- Puan: Google Play In-App Review; 7., 25. ve 60. bölüm ilk geçilince en çok iki kez sorulur, yenilgiden sonra asla; Ayarlar'da her zaman "★ Puan ver".
- Paylaş: ana menü ve Ayarlar'da "Arkadaşına öner", zafer ekranında "Zaferi paylaş".
- Görüş kanalı: Ayarlar → "Bize yaz" (sürüm, platform, bölüm bilgisiyle e-posta).
- ASO: kısa ve uzun açıklamanın ilk satırları tür + konu + öne çıkan özelliği taşıyacak şekilde yeniden yazıldı (store/surum-1.6.md).
- Düzenli güncelleme / etkinlik: 2.0 (1923 bölüm, 40 sefer), 2.1 (Serbest Akın), 2.2 (yeni görünüm), 2.3 (kol nizamı ve hilal taktiği). Sezonluk etkinlik henüz yok; formda yapılmış gibi yazılmaz.

---

**1) How did you recruit users for your closed test?**
We combined a paid testing provider (Testers Community) with our own testers: family members and friends who play on their own Android phones, plus the developer, who plays every build on a phone before release. The paid group covered many devices and Android versions; our own testers played long sessions and sent notes and screenshots.

**2) How easy was it to recruit testers for your app?**
Easy

**3) Describe the engagement you received from testers during your closed test.**
Testers played through the opening campaigns and the free mode, and came back after each new build. The paid group confirmed that the game ran without crashes or functional bugs on all tested devices and SDK levels and reviewed usability. Our own testers reported concrete gameplay issues with screenshots, for example how gate choices read on small screens, how the army formation looked on long roads and how often a new player understood the pedestal and giant encounters without help.

**4) Provide a summary of the feedback that you received from testers. Include how you collected the feedback.**
Feedback came from three channels: the Testers Community report (device and SDK testing plus a usability review), messages and screenshots from our own testers after each build, and the in-game "Write to us" e-mail in Settings, which attaches the version, platform and current level. The main suggestions were a guided introduction for new players, a help screen that can be opened at any time, a better store description for search, an easy way to rate the game and a way to share it. No crashes or bugs were reported.

**5) Who is the intended audience for your app?**
Players who enjoy casual army-growing and strategy games, and people interested in Turkish and Ottoman history. The game is in Turkish and English and is suitable for teens and adults.

**6) Describe how your app provides value to the users.**
Malazgirt Akıncıları is an offline army-building runner set in real history, from the Battle of Manzikert (1071) onward. Players steer their raiders through gates that grow or shrink the army, break supply chests, fight enemy units and giants, and upgrade their camp between levels. Each campaign introduces the real battle it is based on, so players learn some history while they play. There are no ads and no data collection. It downloads free; the first levels are free and a one-time in-app Full Version unlocks the rest.

**7) How many installs do you expect your app to have in your first year?**
10K - 100K

**8) What changes did you make to your app based on what you learned during your closed test?**
We shipped all of the main suggestions. Version 1.6 added the Raider's Guide: the first time a player meets something new (gates, pedestals, giants, caravans, catapult stones, cannonballs), a short tip card appears and the game briefly slows down; the card now also has a "Skip the guide" option. We added a "How to Play" screen reachable from the main menu, the pause menu and Settings, with a button to replay the guide. We added Google Play In-App Review, asked at most twice and only after a won level, with a permanent "Rate" button in Settings; a "Recommend to a friend" button and "Share your victory" on the win screen; and a "Write to us" e-mail in Settings. We rewrote the short and full store descriptions so the first lines say what the game is. Since then we kept updating: 1923 levels and 40 campaigns, a free-play mode, a new look, and a column formation that opens into a crescent before battle.

**9) How did you decide that your app is ready for production?**
The paid test found no crashes or functional bugs on any tested device or Android version, our own testers have played every build since the test started, and every main suggestion from the report is in the app. Each build also passes our own release check before upload: it must come from the main branch, include the guide, help, rating, sharing, feedback and delete-my-data features, and have a higher version number than the last release.

**10) What did you do differently this time?**
We treated tester feedback as a standard for all of our games, not only this one: every suggestion is reviewed, and the ones that improve the game are added here and to our other games in their next updates. We also added an automatic pre-release check so that a build missing any of these features cannot be uploaded.
