#!/usr/bin/env python3
"""Verilerimi sil denetimi: tek ya da art arda dokunuş silmez, soru görünür, Tam Sürüm kalır, süren oyun eski kaydı geri yazmaz,
iCloud kopyası geri getirmez. Mağaza sürümü taklit edilir (satın alma, bildirim ve iCloud eklentileri; veri dışarı gitmez).
Kullanım: python3 araclar/testler/silme-denetimi.py   (CHROMIUM=yol: hazır tarayıcı)"""
import functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

KOK = os.environ.get("KOK") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "www")
ILERLEME, ISARET, HAK, HAK_ALAN = "malazgirt-akincilari-v1", "7777", "malazgirt-akincilari-v1", "full"
HAZIR, AYARLAR = "() => window.VR && document.getElementById('setErase')", "() => document.getElementById('setBtn').click()"
OYNA = "() => { for (const i of ['tSefer', 'bPlay', 'bStart']) document.getElementById(i).click(); }"
MOLA = "() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }"
GERI_YAZ = [("Tamam düğmesi eski kaydı geri yazmadı", "", "document.getElementById('setOk').click();"),
            ("oyun sürerken (moladan) ayar değişikliği eski kaydı geri yazmadı", "async () => { (%s)(); await new Promise(r => setTimeout(r, 900)); (%s)(); }" % (OYNA, MOLA), "document.querySelector('#setTema [data-v=koyu]').click();")]
def kayit(dil, tam): return {"malazgirt-akincilari-v1": json.dumps(dict(coins=7777, unlocked=17, stars=[3] * 16, lang=dil, full=tam, seen=1, tips={k: 1 for k in "move gate block squad final ped_weapon boss ped_hero barricade muzik".split()}))}
def ilk_acilis(o, ad): h(o.pg.locator("#scrLang").is_visible() or o.js("() => !!document.getElementById('scrLang')"), ad + "oyun dil sorusuyla baştan açıldı")
def ek(h, dene, ac):
    def esc():
        with ac() as o: o.pg.mouse.click(*o.sil_dugmesi()); o.pg.wait_for_timeout(900); o.pg.keyboard.press("Escape"); o.pg.wait_for_timeout(300); h(o.ilerleme() and o.pg.locator("#setErase").is_visible(), "Esc ve oyun kolu B ayarlara döndü, silmedi")
    def vr():
        with ac() as o:
            bas = lambda x, y: o.js(f"() => VR.pClick({x}, {y})")
            bas(500, 600); h(o.js("() => VR.pScr()") == "ayar", "VR paneli: ayarlar"); bas(690, 696)
            for _ in range(5): bas(690, 696); o.pg.wait_for_timeout(120)
            h(o.ilerleme(), "VR paneli: art arda basış silmedi"); o.pg.wait_for_timeout(300)
            if o.js("() => VR.pScr()") != "sil": bas(690, 696)
            o.pg.wait_for_timeout(700); h(o.js("() => VR.pScr()") == "sil", "VR paneli: soru açık")
            with o.pg.expect_navigation(timeout=15000): bas(500, 420)
            o.pg.wait_for_function(HAZIR, polling=100); o.pg.wait_for_timeout(1500); h(not o.ilerleme() and o.tam(), "VR paneli: Evet sildi, Tam Sürüm kaldı")
    dene("Esc", esc); dene("VR", vr)
ILERLEME, ISARET, HAK, HAK_ALAN = "malazgirt-akincilari-v1", "7777", "malazgirt-akincilari-v1", "full"
HAZIR, AYARLAR = "() => window.VR && document.getElementById('setErase')", "() => document.getElementById('setBtn').click()"
OYNA = "() => { for (const i of ['tSefer', 'bPlay', 'bStart']) document.getElementById(i).click(); }"
MOLA = "() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }"
GERI_YAZ = [("Tamam düğmesi eski kaydı geri yazmadı", "", "document.getElementById('setOk').click();"),
            ("oyun sürerken (moladan) ayar değişikliği eski kaydı geri yazmadı", "async () => { (%s)(); await new Promise(r => setTimeout(r, 900)); (%s)(); }" % (OYNA, MOLA), "document.querySelector('#setTema [data-v=koyu]').click();")]
def kayit(dil, tam): return {"malazgirt-akincilari-v1": json.dumps(dict(coins=7777, unlocked=17, stars=[3] * 16, lang=dil, full=tam, seen=1, tips={k: 1 for k in "move gate block squad final ped_weapon boss ped_hero barricade muzik".split()}))}
def ilk_acilis(o, ad): h(o.pg.locator("#scrLang").is_visible() or o.js("() => !!document.getElementById('scrLang')"), ad + "oyun dil sorusuyla baştan açıldı")
def ek(h, dene, ac):
    def esc():
        with ac() as o: o.pg.mouse.click(*o.sil_dugmesi()); o.pg.wait_for_timeout(900); o.pg.keyboard.press("Escape"); o.pg.wait_for_timeout(300); h(o.ilerleme() and o.pg.locator("#setErase").is_visible(), "Esc ve oyun kolu B ayarlara döndü, silmedi")
    def vr():
        with ac() as o:
            bas = lambda x, y: o.js(f"() => VR.pClick({x}, {y})")
            bas(500, 600); h(o.js("() => VR.pScr()") == "ayar", "VR paneli: ayarlar"); bas(690, 696)
            for _ in range(5): bas(690, 696); o.pg.wait_for_timeout(120)
            h(o.ilerleme(), "VR paneli: art arda basış silmedi"); o.pg.wait_for_timeout(300)
            if o.js("() => VR.pScr()") != "sil": bas(690, 696)
            o.pg.wait_for_timeout(700); h(o.js("() => VR.pScr()") == "sil", "VR paneli: soru açık")
            with o.pg.expect_navigation(timeout=15000): bas(500, 420)
            o.pg.wait_for_function(HAZIR, polling=100); o.pg.wait_for_timeout(1500); h(not o.ilerleme() and o.tam(), "VR paneli: Evet sildi, Tam Sürüm kaldı")
    dene("Esc", esc); dene("VR", vr)
SIL, EVET, HAYIR, BULUT = "#setErase", "#silEvet", "#silHayir", True
KLAVYE = True   # Ayarlar düğmeleri klavyeyle (Enter) açılır mı
KABUK = """(() => { navigator.getGamepads = () => window.__pad ? [window.__pad] : []; const ok = async () => ({}), P = {
  NativePurchases: { getProducts: async () => ({ products: [] }), getPurchases: async () => ({ purchases: [] }), restorePurchases: ok, purchaseProduct: ok },
  LocalNotifications: { checkPermissions: async () => ({ display: 'denied' }), requestPermissions: ok, cancel: ok, schedule: ok, getPending: async () => ({ notifications: [] }), addListener() {} },
  InAppReview: { requestReview: ok }, Share: { share: ok },
  Esitle: { yaz: a => __bulutYaz(JSON.stringify(a.degerler)), oku: async () => ({ icloud: true, degerler: JSON.parse(await __bulutOku()) }), addListener() {} } };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', isPluginAvailable: n => !!P[n], Plugins: P, registerPlugin: n => P[n] }; })();"""

AYAR0 = {"mranduv_ses_ayar": '{"muzik":false,"efekt":false,"konusma":false}', "mranduv_grafik": "dusuk", "mranduv_yazi": "buyuk", "mrAnduvTitresim": "0", ILERLEME + "·eski": "7777"}


class Sunucu(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


class Oyun:
    def __init__(self, b, port, dil="tr", boy=(390, 844), tam=True, ayar=False):
        # Cihazdaki kayıt daha önce eşitlenmiştir (·t, ·h): yoksa oyunun açılış yazışı iCloud'dan önce gelince kayıt sorusu ayarların üstüne açılır
        # Kayıt silmeden önce iCloud'da da durur: esitle.js v2, iCloud boş görünürken ilk bir dakika hiçbir şey göndermez
        self.kes = False; self.bulut = {k: json.dumps(dict(t=1, v=v)) for k, v in {**kayit(dil, tam), **(AYAR0 if ayar else {})}.items()}; self.ctx = b.new_context(viewport=dict(width=boy[0], height=boy[1]), service_workers="block"); c = self.ctx
        c.expose_function("__bulutYaz", lambda j: None if self.kes else self.bulut.update(json.loads(j))); c.expose_function("__bulutOku", lambda: json.dumps(self.bulut))
        c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "data:", "blob:")) else r.abort())
        c.add_init_script(KABUK); c.add_init_script("if (!localStorage.__ekildi) { const k = %s; const y = (a, d) => Storage.prototype.setItem.call(localStorage, a, d), oz = v => { let h = 5381; for (let i = 0; i < v.length; i++) h = ((h << 5) + h + v.charCodeAt(i)) | 0; return v.length + ':' + h; }; for (const a in k) { y(a, k[a]); y(a + '·t', '1'); y(a + '·h', oz(k[a])); } localStorage.__ekildi = 1; }" % json.dumps({**kayit(dil, tam), **(AYAR0 if ayar else {})}))
        self.pg = c.new_page(); self.hata = []; self.pg.on("pageerror", lambda e: self.hata.append(str(e)))
        self.pg.goto(f"http://127.0.0.1:{port}/index.html"); self.pg.wait_for_function(HAZIR, polling=100); self.pg.wait_for_timeout(600)

    def js(self, k): return self.pg.evaluate(k)
    def al(self, k): return self.js(f"localStorage.getItem({json.dumps(k)})") or ""
    def ilerleme(self): return ISARET in self.al(ILERLEME)
    def bulutta(self): return ISARET in str(self.bulut.get(ILERLEME))
    def tam(self): return bool(json.loads(self.al(HAK) or "{}").get(HAK_ALAN))
    def yer(self, sec):
        e = self.pg.locator(sec); e.scroll_into_view_if_needed(); k = e.bounding_box(); return k["x"] + k["width"] / 2, k["y"] + k["height"] / 2
    def sil_dugmesi(self): self.js(AYARLAR); self.pg.wait_for_timeout(300); return self.yer("#setErase")
    def onayla(self, sonra=""):
        """Soruyu açar, 0,8 sn bekler, Evet'e basar; aynı anda (sayfa yenilenmeden) "sonra" çalışır."""
        self.pg.mouse.click(*self.sil_dugmesi()); self.pg.wait_for_timeout(800)
        with self.pg.expect_navigation(timeout=15000): self.js("() => { (document.getElementById('silEvet') || document.getElementById('setErase')).click(); %s }" % sonra)
        self.pg.wait_for_function(HAZIR, polling=100); self.pg.wait_for_timeout(2500)
    def __enter__(self): return self
    def __exit__(self, *a): self.ctx.close()


hata = 0
def h(ok, ad):
    global hata; hata += not ok; print(("tamam  " if ok else "HATA   ") + ad, flush=True)

def dene(ad, f):
    try: f()
    except Exception as e: h(False, f"{ad}: {str(e).splitlines()[0][:160]}")


def main():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sunucu, directory=KOK)); threading.Thread(target=s.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None, args=["--mute-audio"]); ac = lambda **k: Oyun(b, s.server_address[1], **k)

        def dokunus(dil, boy):
            with ac(dil=dil, boy=boy) as o:
                x, y = o.sil_dugmesi(); ad = f"{dil} {boy[0]}×{boy[1]}: "
                for n, ara in ((1, 0), (2, 120), (5, 90), (3, 450)):
                    for _ in range(n): o.pg.mouse.click(x, y); o.pg.wait_for_timeout(ara)
                    o.pg.wait_for_timeout(500); h(o.ilerleme() and o.tam(), ad + f"{n} dokunuş ({ara} ms) silmedi")
                    if n == 1 and not o.pg.locator("#silEvet").count(): h(False, ad + "silme sorusu penceresi yok"); continue
                    if n == 1:
                        k = o.js("() => ['silEvet', 'silHayir'].map(i => { const e = document.getElementById(i), r = e.getBoundingClientRect(); return [r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e, e.textContent] })")
                        h(k[0][0] and k[1][0], ad + "soru ve iki düğme ekranda: " + ", ".join(e[1] for e in k))
                        h(o.js(f"() => document.elementFromPoint({x}, {y}).id") == "silHayir", ad + "dokunulan yerde Vazgeç var"); o.pg.locator("#silHayir").click(); o.pg.wait_for_timeout(200)
                        x, y = o.yer("#setErase")
                    elif o.pg.locator("#silHayir").count() and o.pg.locator("#silHayir").is_visible(): o.pg.locator("#silHayir").click(); x, y = o.yer("#setErase")
                h(not o.hata, ad + "sayfa hatası yok " + " | ".join(o.hata[:2]))
        for dil, boy in (("tr", (390, 844)), ("en", (390, 844)), ("tr", (844, 390)), ("en", (844, 390)), ("tr", (320, 568)), ("tr", (1280, 720))): dene(f"{dil} {boy}", lambda: dokunus(dil, boy))

        def sil(tam):
            with ac(tam=tam) as o:
                o.pg.wait_for_timeout(1800); h(o.bulutta(), "silmeden önce iCloud'da kopya var"); o.onayla(); ad = "alınmış: " if tam else "alınmamış: "
                h(not o.ilerleme(), ad + "ilerleme silindi"); h(o.tam() == tam, ad + ("Tam Sürüm kaldı" if tam else "Tam Sürüm kendiliğinden açılmadı")); h(not o.bulutta(), ad + "iCloud kopyası silindi"); ilk_acilis(o, ad)
                o.pg.reload(); o.pg.wait_for_function(HAZIR, polling=100); o.pg.wait_for_timeout(2000); h(not o.ilerleme() and o.tam() == tam, ad + "yeniden açılışta da öyle, iCloud geri getirmedi")
        dene("silme, alınmış", lambda: sil(True)); dene("silme, alınmamış", lambda: sil(False))
        for ad, once, sonra in GERI_YAZ:
            def yaz():
                with ac() as o:
                    if once: o.js(once); o.pg.wait_for_timeout(700)
                    o.onayla(sonra); h(not o.ilerleme() and not o.bulutta() and o.tam(), ad)
            dene(ad, yaz)
        def gorunur(o, sec): return o.pg.locator(sec).count() > 0 and o.pg.locator(sec).first.is_visible()

        def ayarlar():
            with ac(ayar=True) as o:
                h(not o.js("() => SesAyar.muzik()"), "silmeden önce müzik kapalı"); o.onayla()
                k = o.js("() => ({ ses: SesAyar.muzik() && SesAyar.efekt() && SesAyar.konusma(), grafik: !window.GrafikAyar || GrafikAyar.secim() === 'oto', titresim: localStorage.getItem('mrAnduvTitresim') !== '0', yazi: [null, 'oto'].includes(localStorage.getItem('mranduv_yazi')), eski: !localStorage.getItem(%s) })" % json.dumps(ILERLEME + "·eski"))
                h(all(k.values()), "ayarlar varsayılana döndü (ses açık, grafik Otomatik), eski kopya silindi: " + ", ".join(a for a in k if not k[a]))
        dene("ayarlar", ayarlar)

        def kayip():
            with ac() as o:
                o.pg.wait_for_timeout(1800); o.kes = True; o.onayla(); o.kes = False
                for _ in range(2): o.pg.reload(); o.pg.wait_for_function(HAZIR, polling=100); o.pg.wait_for_timeout(2500)
                h(not o.ilerleme() and not o.bulutta() and o.tam(), "iCloud yazımı kaybolsa da eski ilerleme geri gelmedi")
        if BULUT: dene("kayıp iCloud yazımı", kayip)

        def secim(ad, bas, once):
            with ac() as o:
                o.js(once); o.pg.wait_for_timeout(300); o.sil_dugmesi(); o.pg.wait_for_timeout(300)
                if ad == "klavye" and KLAVYE: o.js("() => document.querySelector(%s).focus()" % json.dumps(SIL)); bas(o)
                else: o.js("() => document.querySelector(%s).click()" % json.dumps(SIL))
                o.pg.wait_for_timeout(750); h(gorunur(o, EVET), ad + ": soru açıldı")
                for _ in range(4): bas(o); o.pg.wait_for_timeout(750)
                h(o.ilerleme(), ad + ": art arda A / Enter silmedi, seçim Vazgeç'te")
        def kol_a(o, n=0): o.js("() => { __pad.buttons[%d] = { pressed: true, touched: true, value: 1 }; }" % n); o.pg.wait_for_timeout(120); o.js("() => { __pad.buttons[%d] = { pressed: false, touched: false, value: 0 }; }" % n)
        KOL_TAK = "() => { window.__pad = { id: 'deneme', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], timestamp: 1, buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) }; const e = new Event('gamepadconnected'); e.gamepad = __pad; dispatchEvent(e); }"
        dene("oyun kolu", lambda: secim("oyun kolu", kol_a, KOL_TAK))
        dene("klavye", lambda: secim("klavye", lambda o: o.pg.keyboard.press("Enter"), "() => {}"))
        def sekme():
            for dil in ("tr", "en"):
                with ac(dil=dil) as o:
                    o.sil_dugmesi(); o.pg.wait_for_timeout(300); o.js("() => document.querySelector(%s).click()" % json.dumps(SIL)); o.pg.wait_for_timeout(750); h(gorunur(o, EVET), dil + " Tab: soru açıldı"); nerede = []
                    for tus in ["Tab"] * 5 + ["Shift+Tab"] * 5: o.pg.keyboard.press(tus); nerede.append(o.pg.evaluate("([e, y]) => { const a = document.activeElement; return a === document.querySelector(e) ? 'evet' : a === document.querySelector(y) ? 'hayir' : a.id || a.tagName; }", [EVET, HAYIR]))
                    h(set(nerede) == {"evet", "hayir"} and o.ilerleme(), dil + " Tab sorunun dışına çıkmadı: " + " ".join(nerede))
                    metin = " ".join(o.js("() => document.body.innerText").split())
                    if BULUT: h("iCloud" in metin and not re.search("yaln[^ ]* bu cihazda(dır| duruyor| saklan)|hiçbir yere gönder|never sent|only on this device|exists only", metin, re.I), dil + " soru iCloud kopyasını doğru söylüyor")
        dene("Tab ve metin", sekme)
        def donus():
            for ad, geri in (("Vazgeç", lambda o: o.js("() => document.querySelector(%s).click()" % json.dumps(HAYIR))), ("Esc", lambda o: o.pg.keyboard.press("Escape")), ("oyun kolu B", lambda o: kol_a(o, 1))):
                with ac() as o:
                    if "kolu" in ad: o.js(KOL_TAK)
                    o.pg.wait_for_timeout(300); o.sil_dugmesi(); o.js("() => document.querySelector(%s).click()" % json.dumps(SIL)); o.pg.wait_for_timeout(750); acik = gorunur(o, EVET); geri(o); o.pg.wait_for_timeout(400)
                    h(acik and not gorunur(o, EVET) and o.ilerleme() and o.js("() => document.activeElement === document.querySelector(%s)" % json.dumps(SIL)), ad + " sonrası odak yeniden Verilerimi sil'de")
                    if "kolu" in ad: kol_a(o); o.pg.wait_for_timeout(750); h(gorunur(o, EVET), "oyun kolu: dönüşte A yeniden soruyu açar")
        dene("dönüşte odak", donus)
        ek(h, dene, ac)
        b.close()
    print(f"silme-denetimi hata={hata}"); sys.exit(1 if hata else 0)


main()
