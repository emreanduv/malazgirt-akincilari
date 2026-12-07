# Sürüm 2.1.0: Serbest Akın ve oyun hissi (7 Aralık 2026)

- **Serbest Akın (G82):** ana menüde ilk sekme ve varsayılan mod. 1923 bölümün herhangi birinden rastgele bir akın; ordu `nominalUp(i)` ile o bölümün kalibrasyon düzeyine göre kurulur (oyuncunun kendi geliştirmeleri daha yüksekse onlar). Akın puanı = dağıtılan asker + 5 × sağ kalan + zaferde 500 + ganimet; rekor ve akın sayısı `S.free`. Akçe ödülü normalin yarısı. Kariyer ilerlemesine dokunmaz. Sefer ikinci sekme.
- **Oyun hissi (G117):** ortak `his.js`: mancınık taşı ve kale düşüşü büyük, ağır çarpışma/barikat orta, yanlış kapı ve Sipahi darbesi küçük olay; sarsıntı travma², vuruş duraklaması en çok 0,12 sn, titreşim Titresim ile. VR'da kapalı; "hareketi azalt" açıksa sarsıntı yok.
- **Yayın kontrolü (G94):** bütün betiklere `node --check`; G82 ve G117 işaretleri aranır.
- Emre web önizlemesinde denedi ve onayladı (7 Aralık 2026).
