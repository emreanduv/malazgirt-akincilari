# Malazgirt Akıncıları — Oyun Tasarım Belgesi (GDD)

**Version:** 1.0 · **Updated:** 2026-12-06 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

Tek sayfa: oyun bütün olarak. Kurallar önce evrendedir (emreanduv/emreanduv-tamga-yolu `evren/`), bu belge oyuna özgü olanı tutar. Sayılar koddadır; burada yalnız özet.

## Summary
Yıl 1071: oyuncu bir avuç akıncıyla yola çıkar, kapılardan doğru tarafı seçerek ordusunu büyütür ve karşısına çıkan orduları dağıtır. Sefer Malazgirt'ten dokuz asır boyunca akar; 1453. bölümde Fetih Yolu biter, 1923. bölümde büyük final.

| | |
|---|---|
| Genre and camera | Koşu + ordu büyütme (kapı seçmeli), arkadan kamera |
| Audience | Her yaş, gündelik oyuncu; Türkçe + İngilizce |
| Platforms and input | iOS, Android, (Steam, Quest uygun olanlarda) · Dokunmatik kaydırma; WASD/oklar |
| Session | Bölüm 1–2 dk; 1923 bölüm |
| Engine | Web (tuval) + Capacitor; ayrıca `unity/` ve `unreal/` iskeleti (G115) |
| Scope | Yayında / yayına hazırlanıyor; 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm) |
| References | Kapı seçmeli koşu oyunları (ordu sayısı mekaniği); gerçek tarih sırası |

## Pillars
1. **Tarih tarihtir.** Sefer sırası ve yerler gerçek; karşı taraf aşağılanmaz, kişiler karikatürleştirilmez.
2. **Bir parmak yeter.** Bütün karar sağ-sol kaydırmada; menü ve kural yükü oyunun önüne geçmez.
3. **Ordu büyüdükçe dünya genişler.** Şerit sayısı ve hız orduyla artar; büyüme gözle görülür.

## Core loop
```
kaydır → kapı seç (+ × − ÷) → ordu büyür → çatışma → ganimet/yükseltme → sonraki bölüm
```

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Kapı seçimi | implemented | MVP | Artı/çarpı büyütür, eksi/bölü eritir | — |
| Çatışma | implemented | MVP | Ordu sayısıyla düşman ordusu çarpışır | — |
| Şerit genişlemesi | implemented | MVP | Ordu büyüdükçe 2 → 4 şerit, hız artar | — |
| Sefer haritası | implemented | MVP | Malazgirt → İstanbul → 1923 finali | — |
| Dil sorusu ve rehber | implemented | MVP | İlk açılışta dil; ilk karşılaşmada ipucu kartı; Nasıl Oynanır (Standart 1-2, 9) | — |
| Puan, paylaş, bize yaz, verilerimi sil | implemented | MVP | Test geri bildirim standardı (Standart 3-6) | — |
| Ses koruyucu, ekran uyanık, kayıt eşitleme, bildirim | implemented | MVP | Ortak çekirdek dosyalar (G75, G84, G90, G109) | — |
| Oyun hissi (his.js) | idea | later | Yumuşak sarsıntı, vuruş duraklaması (G117) | — |

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-06 | Fiyat: ücretsiz indirme + ilk bölüm sonunda oyun içinde tek seferlik Tam Sürüm 1,99 $ | Peşin ücret; reklam | Önce dene, sonra al; reklamsız kalır (Emre, 17 ve 30 Kas 2026) | Tam Sürüm, mağaza |
| D-002 | 2026-12-06 | Mr. Anduv! evreninde yaşar: Türk / Türk-İslam kaynağı, ortak karakterler, 1923 ve imza | Bağımsız tema | Her ürün ötekinin kapısı (EVREN.md) | İçerik, metin, çizim |
| D-003 | 2026-12-06 | Önce evren ve kurallarımız, sonra yardımcılar (ChatGPT, Gemini, gamedev tarifleri) | — | HUKUK.md 15. madde | Bütün işler |

## Open questions
- **Risks:** Test geri bildirimi gelince bu belgede ilgili satır güncellenir.

## Change log
**1.0 (2026-12-06):** ilk tek sayfalık belge, mağaza metni ve koddan (gamedev game-docs, G118).
