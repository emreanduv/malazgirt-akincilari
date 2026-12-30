# Eşitleme (G84) kurulumu: kayıtlar iPhone, iPad ve Mac arasında kaldığı yerden devam eder.
# Ne yapar (tekrar çalıştırmak zararsızdır; eklenti bloğu her seferinde en güncel hâliyle yenilenir):
#   1. esitle.js'i (v2.0.1) web klasörüne koyar ve verilen sayfaların <head>'ine, bütün betiklerden önce ekler; eski sayfada ?v'yi yükseltir
#   2. iOS'a "Esitle" eklentisini (iCloud anahtar-değer deposu) ekler: SceneDelegate'li ya da storyboard'lu Capacitor
#   3. Yetki dosyası (App.entitlements) + project.pbxproj'da CODE_SIGN_ENTITLEMENTS
#   4. ios iş akışına "Eşitleme yetkisi arşive işlenir" adımını ekler (imzasız arşivde yetki kaybolmasın)
# Kullanım: python3 araclar/esitle_kur.py <uygulama kökü> [--js-dizin www] [--sayfa www/index.html ...] [--is .github/workflows/ios.yml ...] [--depo <repo kökü>] [--js-src esitle.js]
# esitle.js'in tek kaynağı emreanduv/emreanduv-tamga-yolu ortak/esitle.js'tir; buradaki www/esitle.js onun birebir kopyasıdır.
# Kurulumdan sonra ürünün sayfasına elle eklenir (betiğin yanına; örnek bu deponun www/index.html'i):
#   ESITLE_DIL  : oyunda seçili dil      ESITLE_OZET : ilerleme satırı ve puanı (açılamayan kayıt en düşük puan)
#   ESITLE_HAK  : satın almanın durduğu anahtar (hangi kopya seçilirse seçilsin, silinse de kalır; esitle.js başı)
#   ESITLE_SORULAN : ilk kayıtları 80 harften kısaysa sorulacak anahtar   ESITLE_ANAHTARLAR / ESITLE_HARIC : hangi kayıtlar
# Kural: iki cihazda ayrı ayrı oynanmışsa oyuncuya sorulur, seçilmeyen "anahtar·eski" olarak saklanır; saat tek başına karar vermez.
# App ID'de iCloud yeteneği açık olmalı (legend-heads asc-icloud.yml), yoksa dışa aktarım durur.
import os, re, sys, shutil, argparse
BURASI = os.path.dirname(os.path.abspath(__file__))
KAYNAK_JS = os.path.join(BURASI, '..', 'www', 'esitle.js')
BAS, SON = '// MARK: Mr. Anduv! eşitleme (G84) başı', '// MARK: Mr. Anduv! eşitleme (G84) sonu'
EKLENTI = BAS + '''
// Kayıtlar iCloud anahtar-değer deposunda, kullanıcının kendi Apple hesabında. JS tarafı: esitle.js.
// Sunucu yok; geliştirici hiçbir veriyi görmez.
import Capacitor
@objc(EsitlePlugin)
public class EsitlePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "EsitlePlugin"
    public let jsName = "Esitle"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "oku", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "yaz", returnType: CAPPluginReturnPromise)
    ]
    private let kv = NSUbiquitousKeyValueStore.default

    override public func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(disaridanDegisti(_:)),
            name: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: kv)
        kv.synchronize()
    }

    @objc func disaridanDegisti(_ n: Notification) {
        let anahtarlar = (n.userInfo?[NSUbiquitousKeyValueStoreChangedKeysKey] as? [String]) ?? []
        notifyListeners("degisti", data: ["anahtarlar": anahtarlar])
    }

    // Boş liste: depodaki bütün anahtarlar
    @objc func oku(_ call: CAPPluginCall) {
        kv.synchronize()
        var d: [String: Any] = [:]
        let liste = call.getArray("anahtarlar", String.self) ?? []
        if liste.isEmpty {
            for (k, v) in kv.dictionaryRepresentation { if let s = v as? String { d[k] = s } }
        } else {
            for k in liste { if let v = kv.string(forKey: k) { d[k] = v } }
        }
        call.resolve(["degerler": d, "icloud": FileManager.default.ubiquityIdentityToken != nil])
    }

    @objc func yaz(_ call: CAPPluginCall) {
        for (k, v) in call.getObject("degerler") ?? [:] { if let s = v as? String { kv.set(s, forKey: k) } }
        kv.synchronize()
        call.resolve()
    }
}

// "Bunlara da göz atın" (Pazarlama Defteri P06): kart dokununca oyundan çıkmadan App Store sayfası. JS: vitrin.js
import StoreKit
@objc(VitrinPlugin)
public class VitrinPlugin: CAPPlugin, CAPBridgedPlugin, SKStoreProductViewControllerDelegate {
    public let identifier = "VitrinPlugin"
    public let jsName = "Vitrin"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "goster", returnType: CAPPluginReturnPromise)
    ]
    private var yukleniyor = false

    // Önce sayfa yüklenir, sonra gösterilir; yüklenemezse JS App Store'u dışarıda açar.
    @objc func goster(_ call: CAPPluginCall) {
        guard let s = call.getString("id"), let no = Int(s) else { call.reject("kimlik yok"); return }
        DispatchQueue.main.async {
            guard !self.yukleniyor, let vc = self.bridge?.viewController else { call.reject("meşgul"); return }
            self.yukleniyor = true
            let sayfa = SKStoreProductViewController()
            sayfa.delegate = self
            sayfa.loadProduct(withParameters: [SKStoreProductParameterITunesItemIdentifier: NSNumber(value: no)]) { tamam, _ in
                DispatchQueue.main.async {
                    self.yukleniyor = false
                    if tamam { vc.present(sayfa, animated: true); call.resolve() } else { call.reject("yüklenemedi") }
                }
            }
        }
    }

    public func productViewControllerDidFinish(_ viewController: SKStoreProductViewController) {
        viewController.dismiss(animated: true)
    }
}

class AnaViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(EsitlePlugin())
        bridge?.registerPluginInstance(VitrinPlugin())
    }
}
''' + SON + '\n'
YETKI = '''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>com.apple.developer.ubiquity-kvstore-identifier</key>
	<string>$(TeamIdentifierPrefix)$(CFBundleIdentifier)</string>
</dict>
</plist>
'''
ADIM = '''      - name: Eşitleme yetkisi (iCloud anahtar-değer deposu) arşive işlenir
        run: |
          APP=$(ls -d $RUNNER_TEMP/*.xcarchive/Products/Applications/*.app | head -1)
          BID=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' "$APP/Info.plist")
          cat > "$APP/archived-expanded-entitlements.xcent" <<X
          <?xml version="1.0" encoding="UTF-8"?>
          <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
          <plist version="1.0"><dict>
            <key>application-identifier</key><string>${{ env.APPLE_TEAM_ID }}.$BID</string>
            <key>com.apple.developer.team-identifier</key><string>${{ env.APPLE_TEAM_ID }}</string>
            <key>com.apple.developer.ubiquity-kvstore-identifier</key><string>${{ env.APPLE_TEAM_ID }}.$BID</string>
          </dict></plist>
          X
          # Arşiv imzasız alındığı için yetkiler ikilide yok; dışa aktarım yetkileri mevcut imzadan okur.
          # Geçici (ad-hoc) imzayla yetkileri ikiliye koy; dışa aktarım asıl dağıtım imzasıyla yeniden imzalar.
          codesign -f -s - --entitlements "$APP/archived-expanded-entitlements.xcent" "$APP"
          codesign -d --entitlements - "$APP" 2>&1 | grep -i kvstore || true
'''

def oku(p): return open(p, encoding='utf-8').read()
def yaz(p, s): open(p, 'w', encoding='utf-8').write(s)

def swift(kok):
    app = os.path.join(kok, 'ios/App/App')
    sd, ad, sb = os.path.join(app, 'SceneDelegate.swift'), os.path.join(app, 'AppDelegate.swift'), os.path.join(app, 'Base.lproj/Main.storyboard')
    if os.path.exists(sd) and ('CAPBridgeViewController()' in oku(sd) or 'AnaViewController()' in oku(sd)):
        hedef = sd
        s = oku(sd).replace('window?.rootViewController = CAPBridgeViewController()', 'window?.rootViewController = AnaViewController()')
        assert 'AnaViewController()' in s, 'SceneDelegate beklenen biçimde değil'
    else:
        hedef = ad
        b = oku(sb)
        if 'customClass="AnaViewController"' not in b:
            b2 = b.replace('customClass="CAPBridgeViewController" customModule="Capacitor"', 'customClass="AnaViewController" customModule="App" customModuleProvider="target"')
            assert b2 != b, 'Main.storyboard beklenen biçimde değil'
            yaz(sb, b2)
        s = oku(ad)
    # Eski (işaretsiz) pilot bloğunu ve önceki işaretli bloğu çıkar, en güncelini ekle
    s = re.sub(re.escape(BAS) + r'.*?' + re.escape(SON) + r'\n?', '', s, flags=re.S)
    s = re.sub(r'\n// MARK: Mr\. Anduv! eşitleme \(G84\): kayıtlar.*?\nclass AnaViewController: CAPBridgeViewController \{.*?\n\}\n', '\n', s, flags=re.S)
    yaz(hedef, s.rstrip() + '\n\n' + EKLENTI)
    ent = os.path.join(app, 'App.entitlements')
    if not os.path.exists(ent): yaz(ent, YETKI)
    pbx = os.path.join(kok, 'ios/App/App.xcodeproj/project.pbxproj')
    p = oku(pbx)
    if 'CODE_SIGN_ENTITLEMENTS' not in p:
        p, n = re.subn(r'(\n(\t+)PRODUCT_BUNDLE_IDENTIFIER = [^;]+;)', r'\1\n\2CODE_SIGN_ENTITLEMENTS = App/App.entitlements;', p)
        assert n >= 2, n
        yaz(pbx, p)
    return os.path.relpath(hedef, kok)

ESITLE_V = '3'
def sayfa(p, js_yolu):
    s = oku(p)
    if re.search(r'<script[^>]+esitle\.js', s):
        y = re.sub(r'(<script[^>]+esitle\.js)(\?v=\d+)?(["\'])', r'\g<1>?v=' + ESITLE_V + r'\3', s)
        if y == s: return False
        yaz(p, y); return True
    etiket = '<script src="%s?v=%s"></script>' % (js_yolu, ESITLE_V)
    m = re.search(r'<meta charset[^>]*>', s, re.I) or re.search(r'<head[^>]*>', s, re.I)
    assert m, p
    yaz(p, s[:m.end()] + etiket + s[m.end():])
    return True

def is_akisi(p):
    s = oku(p)
    if 'Eşitleme yetkisi' in s: return False
    i = s.index("      - name: App Store Connect'e yükle")
    yaz(p, s[:i] + ADIM + s[i:])
    return True

if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('kok'); a.add_argument('--js-dizin', default='www')
    a.add_argument('--sayfa', nargs='*', default=None); a.add_argument('--is', dest='isler', nargs='*', default=None)
    a.add_argument('--depo', default=None); a.add_argument('--js-src', default=None, help='sayfadaki yol (vite public/ için: esitle.js)')
    o = a.parse_args()
    kok, depo = os.path.abspath(o.kok), os.path.abspath(o.depo or o.kok)
    jd = os.path.join(kok, o.js_dizin); os.makedirs(jd, exist_ok=True)
    if os.path.abspath(KAYNAK_JS) != os.path.abspath(os.path.join(jd, 'esitle.js')): shutil.copy(KAYNAK_JS, os.path.join(jd, 'esitle.js'))
    for p in (o.sayfa if o.sayfa is not None else [os.path.join(o.js_dizin, 'index.html')]):
        pp = os.path.join(kok, p)
        derin = os.path.relpath(jd, os.path.dirname(pp)).replace(os.sep, '/')
        js = o.js_src or ('esitle.js' if derin == '.' else derin + '/esitle.js')
        print(' sayfa', p, 'eklendi ya da ?v yükseltildi' if sayfa(pp, js) else 'zaten var')
    print(' swift', swift(kok))
    for p in o.isler or ['.github/workflows/ios.yml']:
        print(' iş akışı', p, 'eklendi' if is_akisi(os.path.join(depo, p)) else 'zaten var')
    if not all('ESITLE_OZET' in oku(os.path.join(kok, p)) for p in (o.sayfa if o.sayfa is not None else [os.path.join(o.js_dizin, 'index.html')])): print(' DİKKAT: ESITLE_DIL ve ESITLE_OZET satırları yok; pencere ilerlemeyi yazamaz (bu dosyanın başına bak)')
    print('eşitleme kuruldu:', kok)
