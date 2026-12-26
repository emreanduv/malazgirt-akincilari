#!/usr/bin/env bash
# Yayın öncesi kontrol: mağazaya giden her derleme bundan geçer. Bir şey eksikse derleme DURUR.
# Neden: 8 Kasım 2026'da 1.6.1, 1.6 iyileştirmeleri olmayan eski bir daldan derlendi ve TestFlight'a gitti.
set -u
export PYTHONUTF8=1 PYTHONIOENCODING=utf-8   # Windows koşucusunda Python ✓ ve Türkçe harf yazarken durmasın
hata=0
dal="${GITHUB_REF_NAME:-$(git rev-parse --abbrev-ref HEAD)}"
if [ "$dal" != "main" ]; then echo "::error::Mağaza derlemesi yalnız main dalından alınır (bu dal: $dal)"; hata=1; fi
# kapalı test geri bildirimleriyle gelen ve mağazadaki sürümde olan özellikler: biri eksikse derleme geri gitmiş demektir
kontrol() { if ! grep -q -- "$2" "$1"; then echo "::error::Eksik: $3 ($1 içinde '$2' yok)"; hata=1; else echo "✓ $3"; fi; }
kontrol www/index.html 'Bir Mr. Anduv! yapımıdır.' 'Ana ekranda imza'
kontrol www/js/oyun.js 'function dilSor' 'Açılışta dil sorusu (Türkçe öne seçili)'
kontrol www/index.html 'id="bHelp"' 'Nasıl Oynanır (ana menü)'
kontrol www/index.html 'id="bShare"' 'Arkadaşına öner'
kontrol www/index.html 'id="setRate"' 'Puan ver (Ayarlar)'
kontrol www/index.html 'id="setFeed"' 'Bize yaz (Ayarlar)'
kontrol www/index.html 'id="setErase"' 'Verilerimi sil (Ayarlar)'
kontrol www/index.html 'id="bFull"' 'Tam Sürüm düğmesi (Apple 2.1b)'
kontrol www/js/oyun.js 'function coachTick' 'Akıncı Rehberi (ipucu kartları)'
kontrol www/js/oyun.js 'InAppReview' 'Uygulama içi puan'
kontrol www/js/vr.js 'setFramebufferScaleFactor' 'VR performans ayarı (Meta VRC)'
kontrol package.json '@capacitor-community/in-app-review' 'In-App Review eklentisi'
kontrol package.json '@capacitor/share' 'Paylaş eklentisi'
# sürüm geri gidemez: istenen sürüm, depodaki son yayın sürümünden küçük olamaz
if [ -n "${SURUM:-}" ] && [ -f store/SON-SURUM ]; then
  son=$(cat store/SON-SURUM)
  if [ "$(printf '%s\n%s\n' "$son" "$SURUM" | sort -V | head -1)" != "$son" ]; then echo "::error::Sürüm geri gidiyor: $SURUM < $son"; hata=1; else echo "✓ Sürüm $SURUM ≥ $son"; fi
fi
# Türkçe yazı (iOS "ı") ve ◀ ▶ işaretleri — CLAUDE.md "Türkçe yazı ve iOS işaretleri"
if python3 araclar/turkce-yazi-kontrol.py; then :; else hata=1; fi
# Ses koruyucu (CLAUDE.md "Ses koruyucu"): arka plandan dönünce ses geri gelsin
if grep -q 'bildirim-ortak.js' www/index.html && grep -q 'BildirimOrtak.basari' www/js/oyun.js && grep -q 'local-notifications' package.json; then echo "✓ oyunun dünyasından bildirim (G109)"; else echo "::error::Bildirim eksik (bildirim-ortak.js, BildirimOrtak.basari, @capacitor/local-notifications)"; HATA=1; hata=1; fi
if grep -q 'ses-kurtarici.js' www/index.html && grep -q 'W.sesKurtar = later' www/ses-kurtarici.js && grep -q 'SesKoruyucu.shared.baslat' ios/App/App/AppDelegate.swift && grep -q 'window.sesKurtar' android/app/src/main/java/com/anduv/malazgirt/MainActivity.java; then echo "✓ ses koruyucu (JS + iOS + Android)"; else echo "::error::Ses koruyucu eksik (ses-kurtarici.js, AppDelegate SesKoruyucu, MainActivity onResume)"; HATA=1; hata=1; fi
# G150 (Emre, 19 Ara 2026): Ayarlar'da Müzik / Ses efektleri / Konuşmalar aç-kapa (ortak ses-ayar.js; Spotify dinleyen müziği kapatır)
if grep -q 'ses-ayar.js' www/index.html && grep -q 'window.SesAyar' www/ses-ayar.js 2>/dev/null; then echo "✓ ses ayarları: Müzik / Ses efektleri aç-kapa (G150)"; else echo "::error::Ses ayarları eksik (G150: ses-ayar.js yüklenmiyor; Ayarlar'da Müzik / Ses efektleri aç-kapa olmalı)"; HATA=1; hata=1; fi
# G152 (Emre, 21 Ara 2026): Ayarlar'da Grafik: Otomatik / Düşük / Orta / Yüksek (ortak grafik-ayar.js)
_GK="$(git rev-parse --show-toplevel 2>/dev/null || echo .)"; if grep -rqs "grafik-ayar.js" --include=*.html --exclude-dir=node_modules "$_GK" && grep -rqs "window.GrafikAyar" --include=grafik-ayar.js --exclude-dir=node_modules "$_GK"; then echo "✓ grafik ayarı: Otomatik / Düşük / Orta / Yüksek (G152)"; else echo "::error::Grafik ayarı eksik (G152: grafik-ayar.js yüklenmiyor)"; exit 1; fi
# ses koruyucu sonu
# G94: bütün betiklerin söz dizimi (bozuk bir dosya mağazaya gidemez)
sozdizimi=0; for f in www/*.js www/js/*.js; do node --check "$f" 2>/dev/null || { echo "::error::Söz dizimi hatası: $f"; sozdizimi=1; }; done
[ $sozdizimi -eq 0 ] && echo "✓ betiklerin söz dizimi (node --check)" || hata=1
# Bütün bölümler açılıyor mu (8 Aralık 2026: tanımı silinen bir model 696 bölümü açılmaz yapmıştı; node --check bunu görmez)
if ! python3 -c "import playwright" 2>/dev/null; then python3 -m pip install -q --break-system-packages playwright >/dev/null 2>&1 || python3 -m pip install -q playwright >/dev/null 2>&1; fi
python3 -m playwright install chromium >/dev/null 2>&1 || true
if python3 araclar/bolum-denetimi.py; then echo "✓ 1923 bölümün hepsi açılıyor"; else echo "::error::Açılmayan bölüm var (araclar/bolum-denetimi.py)"; hata=1; fi
# G117: oyun hissi (sarsıntı + vuruş duraklaması)
if grep -q 'his.js' www/index.html && grep -q 'His.olcek' www/js/oyun.js; then echo "✓ oyun hissi (G117)"; else echo "::error::Oyun hissi eksik (his.js, His.olcek)"; hata=1; fi
# G82: açılış serbest modda
if grep -q 'id="tFree"' www/index.html && grep -q "S.tab = 'free'" www/js/oyun.js; then echo "✓ açılış serbest modda (G82)"; else echo "::error::Serbest Akın sekmesi eksik (G82)"; hata=1; fi
# Tanımsız isim (10 Aralık 2026; Malazgirt dersi: 8 Aralık'ta silinen bir tanım 696 bölümü açılmaz yapmıştı, node --check görmez)
if bash araclar/tanimsiz-denetimi.sh www; then echo "✓ tanımsız isim yok"; else echo "::error::Tanımsız isim var (araclar/tanimsiz-denetimi.sh)"; HATA=1; hata=1; fi
# Marka denetimi (HUKUK 6, G167): başka oyun/marka adı yok. Bulgu ya da araç hatası derlemeyi durdurur.
_MD=$(mktemp 2>/dev/null || echo marka-denetimi.txt); if python3 "$(dirname "$0")/marka-denetimi.py" --liste "$(dirname "$0")/YASAK-ADLAR.txt" . >"$_MD" 2>&1; then echo "✓ marka denetimi (G167)"; else tail -25 "$_MD"; echo "::error::Başka oyun/marka adı var ya da denetim çalışmadı (araclar/marka-denetimi.py)"; exit 1; fi
# G155 akıcılık: ortak çekirdeklerde gözcü döngüsü yok (playwright varsa)
if python3 -c "import playwright" 2>/dev/null; then python3 araclar/akicilik-denetimi.py www || { echo "::error::Akıcılık denetimi (G155)"; hata=1; }; fi
# Sonuç: bir denetim bile tutmadıysa derleme durur. (26 Ara 2026: akıcılık satırı "[ $hata -eq 0 ] &&" ile "geçti" arasına girmişti;
# betik her durumda "geçti" deyip 0 ile çıkıyordu. Sonuç satırı hep en sonda ve tek başına kalır.)
[ $hata -eq 0 ] && echo "Yayın kontrolü geçti." || { echo "Yayın kontrolü BAŞARISIZ — derleme durduruldu."; exit 1; }
