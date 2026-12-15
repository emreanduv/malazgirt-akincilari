# Konuşmalar (replikler): kaynak ve yapay zekâ kaydı

Malazgirt Akıncıları'nda akıncı başının kısa replikleri (`www/js/oyun.js` → `vox()`, dosyalar `www/sesler/vox-<dil>-<ad>.ses`). Gelişim Defteri G127. Hukuk kuralı (evren/HUKUK.md 14-15) gereği bu dosya, yapay zekâ kullanımının kaydıdır.

## Ses
- **Araç:** ElevenLabs, Text to Speech, model Eleven v4.
- **Ses:** geliştiricinin kendi profesyonel ses klonu ("Emre Anduv", kendi hesabında). Başka birinin sesi kullanılmadı.
- **Tarih:** 15 Aralık 2026.
- **Yöntem:** sekiz replik tek metinde, aralarında `[long pause]`, başlarında duygu etiketi ([commanding], [shouting], [urgent], [cheerful], [triumphant], [calm]); TR ve EN ayrı üretim.
- **İşleme:** sessizliklerden sekiz parçaya bölünür, uçlar kırpılır, loudnorm ile eşitlenir, AAC (.ses uzantılı m4a, oyunun diğer sesleri gibi).
- Repliklerde marka adı, tarihî kişi adı, dinî söz yok.

## Metinler
| ad | ne zaman | TR | EN |
|---|---|---|---|
| basla | bölüm başında | Akıncılar, atlara! Yol uzun, gün kısa. | Raiders, to horse! The road is long, the day is short. |
| hucum | ilk çatışmada | Hücum! Safları bozmayın! | Charge! Hold the line! |
| ok | dev ile ilk vuruşta | Oklar hazır! Gerin... bırakın! | Arrows ready! Draw... loose! |
| bozgun | ordu zirvesinin %35'ine düşünce | Saflar seyreliyor, toparlanın! | The ranks are thinning, close up! |
| kale | son kaleye 38 m kala | Kale kapısı önümüzde. Kalkanlar yukarı! | The fortress gate is ahead. Shields up! |
| serbet | şerbet testisinde | Şerbet geldi, yorgunluk gitti! | The sherbet is here, the weariness is gone! |
| zafer | kale düşünce | Yol açıldı. Akın sürüyor! | The road is open. The raid rides on! |
| ganimet | büyük ganimette (≥50 akçe) | Ganimet ordunun hakkıdır, adil bölüşün. | The spoils belong to the army. Share them fairly. |

Her replik bölüm başına en çok bir kez, iki replik arası en az 6 sn; çalarken müzik %35'e kısılır. Ayarlar → Konuşmalar ile kapanır. Quest (VR) sürümünde de çalar.
