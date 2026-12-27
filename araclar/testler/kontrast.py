#!/usr/bin/env python3
"""Okunurluk denetimi (G154): görünen her yazı, gerçekte üstünde durduğu zemine göre ölçülür. Normal yazı en az 4,5:1, büyük/kalın en az 3:1.
Aydınlık ve Koyu tema, Türkçe ve İngilizce, 390x844 ve 844x390 ve 1280x800. Dil sorusu, menüler, harita, Ordugâh, brifing, oyun içi (HUD, uçan yazılar,
ipucu kartı), mola, zafer, yenilgi, Ayarlar, Yardım, Tam Sürüm, pencereler, bildirimler; web, mağaza, Steam, gözlük ve maç modu ekranları.
Nasıl ölçer (gövde Denge araclar/testler/kontrast.py ile ortak):
- Gradyanda renk durakları tek tek denenir, yarı saydam katmanlar ve opacity üst üste bindirilir; en kötüsü sayılır.
- 3B sahnenin üstünde kalan yazıda, yazının bastığı piksellerin altı okunur; üç zeminde: o anki sahne, bembeyaz ve simsiyah sahne. Üçünde de okunmalı.
  Yazının konturu/gölgesi varsa harfin kenarına değen pikseller sayılır (kontur harfi çepeçevre sarmıyorsa geçmez).
- Kapalı düğmedeki yazı da sayılır (kilitli bölüm adı, geliştirme ücreti).
- Her ekran ve pencere kendi seçicisiyle görünür olmalı, yalnız onun yazıları sayılır; açılmazsa ya da boş gelirse çıkış 1.
- Oyunun saati testin elindedir: ölçülürken sahne donar. Tuvale (3B sahneye) çizilen yazılar ölçülmez, KARE görüntülerinde gözle bakılır.
Kullanım: python3 araclar/testler/kontrast.py   (KARE=klasör ekran görüntüsü bırakır; BOY=390x844, DIL=tr, TEMA=koyu tek düzen ölçer)"""
import base64, collections, json, os, re, sys, threading
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
WWW = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "www")
BOYLAR = [tuple(map(int, b.split("x"))) for b in os.environ.get("BOY", "390x844 844x390 1280x800").split()]
DILLER = os.environ.get("DIL", "tr en").split()
TEMALAR = os.environ.get("TEMA", "aydinlik koyu").split()
IPUCU = re.findall(r"^  \['([a-z_]+)', '", open(os.path.join(WWW, "js/oyun.js"), encoding="utf-8").read(), re.M)
ADRES = ""
JS = r"""(kok) => {
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const oranla = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const renkler = (s) => [...s.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => { const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; });
  const kar = (u, a) => [0, 1, 2].map((i) => u[i]*u[3] + a[i]*(1-u[3]));
  const karis = (u, a, o) => [0, 1, 2].map((i) => u[i]*o + a[i]*(1-o));
  const tekil = (l) => l.filter((v, i) => l.findIndex((o) => o.join() === v.join()) === i).slice(0, 48);
  const bol = (s) => { const r = []; let d = 0, b = 0; for (let i = 0; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")") d--; else if (s[i] === "," && !d) { r.push(s.slice(b, i)); b = i + 1; } } r.push(s.slice(b)); return r.map((x) => x.trim()); };
  const onb = new Map();
  function bilgi(e) {   // öğenin kendi zemin katmanları (alttan üste), saydamlığı, resimli mi
    if (onb.has(e)) return onb.get(e);
    const cs = getComputedStyle(e), kat = [], c = renkler(cs.backgroundColor)[0]; let resim = false;
    if (c && c[3] > 0) kat.push([c]);
    for (const x of bol(cs.backgroundImage).reverse()) {
      if (/gradient/.test(x)) kat.push(renkler(x));
      else if (/^url\(/.test(x) && !/^url\("data:image\/svg/.test(x)) resim = true;   // gömülü SVG yalnız ince süs örgüsü
    }
    const b = { e, kat, kirpar: /^(HTML|BODY)$/.test(e.tagName) || cs.overflowX !== "visible" || cs.overflowY !== "visible", op: +cs.opacity, sabit: cs.position === "fixed", resim, dolu: kat.some((k) => k.every((r) => r[3] >= .99)) };
    onb.set(e, b); return b;
  }
  const gorunur = (e) => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || +s.opacity === 0) return false; } return getComputedStyle(e).visibility !== "hidden"; };
  // Üst öğenin zemini, yazı onun kutusundan taşıyorsa (çubuğun altındaki etiket) yazının altında değildir; kaydırılan/kırpan kutudan yazı taşamaz
  const altinda = (b, r) => { const q = b.e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; return b.kirpar || (x >= q.left - 1 && x <= q.right + 1 && y >= q.top - 1 && y <= q.bottom + 1) ? b : { ...b, kat: [], dolu: false, resim: false }; };
  // Ekranı kaplayan pencere perdesi açıkken yalnız pencerenin içi görünür; arkadaki ekran kendi adımında ölçülür
  // (dokunuşu geçiren süs katmanı, ör. #vinyet, perde değildir; kok verildiyse zaten yalnız o öğe sayılır)
  const perde = kok ? null : [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= innerWidth * .95 && r.height >= innerHeight * .95 && getComputedStyle(e).position === "fixed" && getComputedStyle(e).pointerEvents !== "none" && bilgi(e).kat.length && gorunur(e); }).pop();
  function ciftler(zincir, y) {   // [yazı, zemin] renk çiftleri: her katmanın her rengi, üst üste
    const n = zincir.length, m = zincir.findIndex((b) => b.op < 1); let s = 0, taban = [[255, 255, 255]];
    for (let i = 0; i < n && (m < 0 || i < m); i++) if (zincir[i].dolu) s = i;
    zincir.forEach((b, i) => { if (b.sabit && i > s && (m < 0 || i <= m)) { s = i; taban = [[255, 255, 255], [0, 0, 0]]; } });   // sabit katman her şeyin üstüne gelebilir
    const git = (i, p) => {
      let z = [p]; for (const k of zincir[i].kat) z = tekil(z.flatMap((a) => k.map((u) => kar(u, a))));
      let c = i === n - 1 ? z.map((b) => [kar(y, b), b]) : z.flatMap((b) => git(i + 1, b));
      if (zincir[i].op < 1) c = c.map(([t, b]) => [karis(t, p, zincir[i].op), karis(b, p, zincir[i].op)]);
      return c;
    };
    return taban.flatMap((p) => git(s, p));
  }
  const cizimler = [...document.querySelectorAll("img, canvas, video, svg")].filter((e) => !e.parentElement.closest("svg") && gorunur(e)).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 40 && r.height > 40);
  function cizimUstu(el, r) {   // yazının altında (kardeş) fotoğraf/tuval/çizim var ve arada dolu zemin yok mu
    if (el.closest("svg")) return true;
    for (const [c, q] of cizimler) {
      if (el.contains(c)) continue;
      const en = Math.min(r.right, q.right) - Math.max(r.left, q.left), boy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
      const tam = q.width >= innerWidth && q.height >= innerHeight;   // tam ekran sahne: aşağıda kalan yazı kaydırılınca onun üstüne gelir
      if (!tam && (en <= 0 || boy <= 0 || en * boy < r.width * r.height * .25)) continue;
      let dolu = false; for (let e = el; e && !e.contains(c); e = e.parentElement) if (altinda(bilgi(e), r).dolu) { dolu = true; break; }
      if (!dolu) return true;
    }
    return false;
  }
  const sorun = [], piksel = [], gorulen = new Set(); let olculen = 0;
  document.querySelectorAll("[data-okz]").forEach((e) => e.removeAttribute("data-okz"));
  function olc(el, t, cs, ek = "") {
    const yazi = t.replace(/\p{Emoji_Presentation}|\p{Emoji}\uFE0F|[\s\u200d]/gu, ""); if (!yazi) return;   // renkli emoji yazı rengini kullanmaz
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.right + scrollX <= 0 || !gorunur(el) || (perde && !perde.contains(el)) || (kok && !el.closest(kok))) return;
    const svg = el.closest("svg"), boya = svg ? cs.fill : cs.color, y = renkler(boya)[0];
    const px = parseFloat(cs.fontSize) * (svg && el.getScreenCTM ? el.getScreenCTM().a : 1), esik = px >= 24 || (+cs.fontWeight >= 700 && px >= 18.66) ? 3 : 4.5;
    const k = { yazi: (ek + t).slice(0, 60), esik, renk: boya, sinif: el.tagName.toLowerCase() + "." + (el.getAttribute("class") || "").slice(0, 40) };
    if (!y) { sorun.push({ ...k, oran: 0, zemin: "yazı rengi çözülemedi" }); return; }
    if (y[3] === 0) return;
    olculen++;
    const zincir = []; for (let e = el; e; e = e.parentElement) zincir.unshift(altinda(bilgi(e), r));
    if (cizimUstu(el, r) || zincir.some((b, i) => b.resim && !zincir.slice(i + 1).some((x) => x.dolu))) {
      const op = zincir.reduce((o, b) => o * b.op, 1); el.setAttribute("data-okz", piksel.length); piksel.push({ ...k, y: [y[0], y[1], y[2], y[3] * op], golge: cs.textShadow !== "none" }); return;
    }
    let kotu = null; for (const [a, b] of ciftler(zincir, y)) { const o = oranla(a, b); if (!kotu || o < kotu[0]) kotu = [o, b]; }
    if (kotu[0] < esik) sorun.push({ ...k, oran: +kotu[0].toFixed(2), zemin: `rgb(${kotu[1].map(Math.round)})` });
  }
  // Kapalı düğme de bilgi taşır (kilitli bölüm adı, geliştirme ücreti): yalnız harfsiz simge taşıyan kapalı düğme sayılmaz
  const pasif = (el) => { if (/[\p{L}\p{N}]/u.test(el.textContent)) return false; for (let e = el; e; e = e.parentElement) if (e.disabled) return true; return false; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(), el = n.parentElement;
    if (!t || !el || gorulen.has(el) || /^(SCRIPT|STYLE|OPTION|TITLE|TEXTAREA)$/i.test(el.tagName) || pasif(el)) continue;
    gorulen.add(el); olc(el, t, getComputedStyle(el));
  }
  for (const el of document.querySelectorAll("input, textarea, select")) {
    if (pasif(el) || /^(checkbox|radio|range|color|file|hidden|button)$/.test(el.type)) continue;
    const v = el.tagName === "SELECT" ? el.selectedOptions[0]?.textContent.trim() : el.value;
    if (v) olc(el, v, getComputedStyle(el), "[değer] ");
    if (el.placeholder) { const ps = getComputedStyle(el, "::placeholder"); olc(el, el.placeholder, { color: ps.color, fontSize: ps.fontSize, fontWeight: ps.fontWeight }, "[ipucu] "); }
  }
  for (const el of document.querySelectorAll("body *")) for (const p of ["::before", "::after"]) {
    const cs = getComputedStyle(el, p), m = /^"(.*[\p{L}\p{N}].*)"$/u.exec(cs.content); if (m) olc(el, m[1], cs, `[${p}] `);
  }
  return { olculen, sorun, piksel };
}"""
# html'e konan sınıfla aynı donmuş kare art arda çekilir: yazı parlak mor (hangi piksellere bastığı), yazı saydam, sonra konturu/gölgesiyle üç zemin
GIZLE = """.okz-mor [data-okz], .okz-mor [data-okz] :not(svg, svg *) { color: #f0f !important; fill: #f0f !important; text-shadow: none !important }
.okz-yok [data-okz], .okz-yok [data-okz] :not(svg, svg *) { color: transparent !important; fill: transparent !important; text-shadow: none !important }
.okz-zemin [data-okz], .okz-zemin [data-okz] :not(svg, svg *) { color: transparent !important; fill: transparent !important }
[class*="okz-"] #toast:not([data-okz]) { visibility: hidden !important }   /* kendi adımında ölçülür; o anda altında kalan yazıyı örtmesin */
.okz-ak #c, .okz-kara #c { visibility: hidden !important } .okz-ak body { background: #fff !important } .okz-kara body { background: #000 !important }"""
CEKIM = ("okz-mor", "okz-yok", "okz-zemin", "okz-zemin okz-ak", "okz-zemin okz-kara")
PIKSEL = r"""async ([cekim, kutular, liste]) => {
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const oku = async (k) => { const im = new Image(); im.src = "data:image/png;base64," + k; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); return x; };
  const sonuc = [], ac = []; for (const c of cekim) ac.push(await Promise.all(c.map(oku)));
  for (let i = 0; i < liste.length; i++) {
    if (!kutular[i]) { sonuc.push(null); continue; }
    const [n, x, yy, en, by] = kutular[i], [m, d, ...zemin] = ac[n].map((c) => c.getImageData(x, yy, en, by).data), y = liste[i].y;
    const mor = (p, j) => Math.abs(p[j] - 255) + p[j+1] + Math.abs(p[j+2] - 255), fark = (p) => mor(d, p * 4) - mor(m, p * 4), yer = [], harf = new Uint8Array(en * by);
    for (let p = 0; p < en * by; p++) { const f = fark(p); if (f > 24) harf[p] = 1; if (f >= 120) yer.push(p); }
    let olc = yer;
    if (liste[i].golge) {   // konturlu yazı: harfin (yumuşak kenarı dahil) hemen dışındaki pikseller
      olc = []; for (let p = 0; p < en * by; p++) { if (harf[p]) continue; const a = p % en, b = p / en | 0; if ((a && harf[p-1]) || (a < en - 1 && harf[p+1]) || (b && harf[p-en]) || (b < by - 1 && harf[p+en])) olc.push(p); }
    }
    if (yer.length < 4) { sonuc.push(null); continue; }
    let kotu = null; zemin.forEach((z, k) => {
      const o = olc.map((p) => { const b = [z[p*4], z[p*4+1], z[p*4+2]], a = lum([0,1,2].map((c) => y[c]*y[3] + b[c]*(1-y[3]))), l = lum(b); return [(Math.max(a, l) + .05) / (Math.min(a, l) + .05), b, ["sahne", "ak sahne", "kara sahne"][k]]; }).sort((p, q) => p[0] - q[0]);
      const r = o[Math.floor(o.length * .1)]; if (!kotu || r[0] < kotu[0]) kotu = r;
    });
    sonuc.push(kotu);
  }
  return sonuc;
}"""


class Olcum:
    def __init__(self, boy, dil, tema):
        self.dil, self.boy, self.tema, self.sorun, self.olculemeyen, self.say = dil, boy, tema, [], [], collections.Counter()
        self.ad = f"{dil} {tema} {boy[0]}x{boy[1]}"

    def olc(self, pg, ekran, en_az, sart, kok=None):
        """sart: görünür olması gereken seçici (ekran/pencere gerçekten açıldı mı). kok: yalnız bu öğenin içi sayılır (yoksa sart). en_az: en az kaç yazı."""
        kok = kok or sart; boy = self.boy
        if not pg.locator(sart).first.is_visible():
            self.sorun.append((ekran, dict(yazi="EKRAN AÇILMADI", oran=0, esik=1, renk="", zemin=sart, sinif=""))); return
        if os.environ.get("KARE"):
            pg.screenshot(path=os.path.join(os.environ["KARE"], "".join(c if c.isalnum() else "-" for c in f"{self.ad} {ekran}") + ".png"))
        s = pg.evaluate(JS, kok); sorun = s["sorun"]
        if s["piksel"]:
            def cek():
                l = []
                for c in CEKIM: pg.evaluate("c => { document.documentElement.classList.remove('okz-mor', 'okz-yok', 'okz-zemin', 'okz-ak', 'okz-kara'); document.documentElement.classList.add(...c.split(' ')) }", c); l.append(base64.b64encode(pg.screenshot()).decode())
                return l
            kalan = list(range(len(s["piksel"])))
            for zorla in (False, True):   # önce aynı kaydırma konumundakiler tek çekimi paylaşır; tutmayan tek tek ortaya kaydırılıp yeniden ölçülür
                cekim, kutular = [], []
                for i in kalan:
                    e = pg.query_selector(f'[data-okz="{i}"]'); k = e.bounding_box()
                    disarda = k["x"] < 0 or k["y"] < 0 or k["x"] + k["width"] > boy[0] or k["y"] + k["height"] > boy[1]
                    if zorla or not cekim or disarda:
                        if disarda or zorla: e.evaluate("e => e.scrollIntoView({ block: 'center', inline: 'center' })"); k = e.bounding_box()
                        if zorla and cekim and not disarda: pass   # yer değişmedi: aynı çekim
                        else: cekim.append(cek())
                    pay = 3 if s["piksel"][i]["golge"] else 0
                    x, y = max(0, int(k["x"]) - pay), max(0, int(k["y"]) - pay); en, by = min(boy[0], int(k["x"] + k["width"]) + 1 + pay) - x, min(boy[1], int(k["y"] + k["height"]) + 1 + pay) - y
                    kutular.append([len(cekim) - 1, x, y, en, by] if en >= 1 and by >= 1 else None)
                sonuc = pg.evaluate(PIKSEL, [cekim, kutular, [s["piksel"][i] for i in kalan]])
                for i, r in zip(kalan, sonuc):
                    k = s["piksel"][i]
                    if zorla and r and r[0] < k["esik"]: sorun.append({**k, "oran": round(r[0], 2), "zemin": f"{r[2]} rgb({','.join(map(str, r[1]))})"})
                kalan = [i for i, r in zip(kalan, sonuc) if not r or (not zorla and r[0] < s["piksel"][i]["esik"])]
                if not kalan: break
            for i in kalan: self.olculemeyen.append((ekran, s["piksel"][i]["yazi"]))
            pg.evaluate("document.documentElement.classList.remove('okz-mor', 'okz-yok', 'okz-zemin', 'okz-ak', 'okz-kara')")
        self.say[ekran] += s["olculen"]
        if s["olculen"] < en_az: sorun.append(dict(yazi="EKRAN ÖLÇÜLEMEDİ", oran=0, esik=en_az, renk="", zemin=f"{s['olculen']} yazı", sinif=""))
        for x in sorun: self.sorun.append((ekran, x))


# Mağaza uygulamasının kabuğu yerine geçen taklit (hiçbir şey dışarı gitmez)
MAGAZA = """window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {
  NativePurchases: { getProducts: async () => ({ products: [{ priceString: '1,99 $' }] }), restorePurchases: async () => {}, getPurchases: async () => ({ purchases: [] }), purchaseProduct: async () => ({}) },
  LocalNotifications: { getPending: async () => ({ notifications: [] }), cancel: async () => {}, addListener() {}, checkPermissions: async () => ({ display: 'denied' }), requestPermissions: async () => ({ display: 'denied' }) } } };"""
STEAM = "window.MalazgirtHost = { platform: 'steam', lang: null, load: () => localStorage.getItem('malazgirt-akincilari-v1'), save() {}, achieve() {}, stat() {}, setFullscreen() {}, quit() {}, openStore() {}, demo: %s };"
OS = "window.MRANDUVOS = 1;"   # MrAnduvOS: web kilidi yok, bütün bölümler açık
GOZLUK = "Object.defineProperty(navigator, 'xr', { value: { isSessionSupported: async () => true } });"
TOHUM = "{ let s = 1071; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }"
# Yazılımla çizilen 3B sahne ağırdır: yalnız ölçülecek kare gerçekten çizilir (oyunun kendisi her karede işler)
CIZIM = "for (const a of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const p = WebGL2RenderingContext.prototype, f = p[a]; p[a] = function (...x) { if (window.CIZ) f.apply(this, x); }; }"
# Oyunun durumuna testten ulaşmak için: olay ekle, sonucu ver, durumu değiştir
KANCA = """() => { const A = window.TEST = { G: null, olay: [], son: null }, s = MANTIK.step;
  MANTIK.step = (g, ...a) => { const r = s(g, ...a); A.G = g; g.events.push(...A.olay.splice(0)); if (A.son) { g.state = A.son; A.son = null; } return r; }; }"""


class Sayfa:
    def __init__(self, o, b, kabuk=OS, soru="", **kayit):
        """kayit: oyunun cihazdaki kaydı (yoksa ilk açılış, dil sorulur)."""
        self.o = o
        self.ctx = b.new_context(viewport={"width": o.boy[0], "height": o.boy[1]}, locale="tr-TR", timezone_id="Europe/Istanbul")
        self.ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith((ADRES, "data:", "blob:")) else r.abort())
        s = dict(lang=o.dil, tema=o.tema, sound=False, unlocked=130, stars=[3, 2, 1] * 43, coins=5000, up=dict(start=4, dmg=4, rate=4, zirh=4), tips={k: 1 for k in IPUCU}, tab="sefer")
        s.update(kayit); s.setdefault("sinir38", 1938); s.setdefault("freeLim", s["sinir38"])
        self.ctx.add_init_script(kabuk + TOHUM + CIZIM + "localStorage.setItem('mranduv_grafik', 'dusuk');" + ("" if kayit.get("ilk") else f"localStorage.setItem('malazgirt-akincilari-v1', {json.dumps(json.dumps(s))});"))
        pg = self.pg = self.ctx.new_page(); pg.clock.install(time="2026-12-24T14:10:00+03:00")
        pg.on("pageerror", lambda e: o.sorun.append(("sayfa hatası", dict(yazi=str(e)[:200], oran=0, esik=0, renk="", zemin="", sinif=""))))
        pg.goto(ADRES + "/index.html" + soru); pg.evaluate("document.fonts.ready"); pg.clock.pause_at("2026-12-24T14:10:20+03:00"); pg.evaluate(KANCA)
        pg.add_style_tag(content=GIZLE + "*, *::before, *::after { transition: none !important; animation: none !important }")   # giriş ve uçma hareketinin ortasında ölçülmesin
        self.gec(200)

    def gec(self, ms): self.pg.clock.run_for(ms); self.pg.wait_for_timeout(30)      # oyun kare kare işler
    def atla(self, ms): self.pg.clock.fast_forward(ms); self.gec(50)                # yalnız zamanlayıcılar işler
    def js(self, s): self.pg.evaluate("() => { " + s + " }"); self.gec(50)
    def tik(self, *sec):
        for s in sec: self.js(f"document.querySelector({json.dumps(s)}).click()")
    def olc(self, *a): self.pg.evaluate("window.CIZ = 1"); self.gec(17); self.o.olc(self.pg, *a); self.pg.evaluate("window.CIZ = 0")
    def bekle(self, sec, sn=12):
        for _ in range(sn * 5):
            if self.pg.locator(sec).first.is_visible(): return
            self.gec(200)
    def __enter__(self): return self
    def __exit__(self, *a): self.ctx.close()


HUD = "#hud, #weapon, #bubble"


def ilk_acilis(o, b):
    with Sayfa(o, b, ilk=1) as s:
        s.olc("dil sorusu", 5, "#scrLang"); s.tik(f'#scrLang [data-v="{o.dil}"]'); s.olc("ana menü, ilk açılış", 12, "#scrMenu")
        if o.tema == "koyu": s.tik("#setBtn", '#setTema [data-v="koyu"]', "#setOk")
        s.tik("#tSefer", "#bPlay"); s.olc("brifing, ilk bölüm", 7, "#scrBrief"); s.tik("#bStart"); s.olc("bölüm adı", 2, "#banner"); s.olc("kaydır ipucu", 1, "#hint")
        s.js("const p = (t, x) => window.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: 300 })); p('pointerdown', 100); p('pointermove', 300); p('pointerup', 300)")
        s.olc("uçan yazı, aferin", 1, ".pop.gold"); s.bekle("#coach"); s.olc("ipucu kartı", 3, "#coach")
        s.js("document.querySelector('#coachAtla').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))"); s.olc("bildirim", 1, "#toast")


def menuler(o, b):
    with Sayfa(o, b, free=dict(best=48210, n=3, last=0), tab="free") as s:
        s.olc("ana menü, serbest akın", 12, "#scrMenu"); s.tik("#tSefer"); s.olc("ana menü, sefer", 12, "#scrMenu")
        s.tik("#bShare + .vtEk"); s.olc("oyunlarımız", 20, ".vtPerde"); s.tik(".vtKapat")
        s.tik("#bLevels"); s.olc("harita, açık ve kilitli bölümler", 36, "#scrLevels"); s.tik("#tabs .tab.locked"); s.olc("harita, kilitli bölge", 25, "#scrLevels")
        s.tik("#sPrev"); s.olc("harita, önceki sefer", 36, "#scrLevels"); s.tik('#scrLevels .back')
        s.tik("#bCamp"); s.olc("ordugâh", 22, "#scrCamp"); s.tik("#cBack", "#setBtn"); s.olc("ayarlar", 35, "#scrSet")
        s.tik("#setErase"); s.olc("silme sorusu", 4, "#scrSil"); s.tik("#silHayir", "#setHelp"); s.olc("yardım ve lisanslar", 48, "#scrHelp")
        s.tik("#helpReset"); s.olc("yardım, yeni ipuçları", 48, "#scrHelp"); s.olc("bildirim, rehber", 1, "#toast")
    with Sayfa(o, b, coins=3, up=dict(start=60, dmg=60, rate=0, zirh=0)) as s:
        s.tik("#bCamp"); s.olc("ordugâh, akçe yetmiyor ve üst seviye", 22, "#scrCamp")


def oyun(o, b):
    for hava in ("ogle", "kis", "gece"):
        with Sayfa(o, b, soru="?hava=" + hava, unlocked=60, up=dict(start=10, dmg=10, rate=10, zirh=10)) as s:
            s.tik("#bLevels", ".lv.cur"); s.olc(f"brifing, dev ({hava})", 9, "#scrBrief")
            s.tik("#bStart"); s.olc(f"bölüm adı ({hava})", 2, "#banner"); s.atla(2400); s.gec(500)
            if hava != "ogle": s.olc(f"oyun içi ({hava})", 4, "#hud", HUD); continue   # ak ve kara sahne her ekranda zaten denenir; burada gerçek kar ve gece
            s.js("TEST.G.heroes = 2; TEST.G.wTier = 9; TEST.olay.push({ type: 'weapon', w: 9, x: TEST.G.x, z: TEST.G.z - 3 })"); s.olc(f"oyun içi ({hava})", 5, "#hud", HUD); s.olc(f"uçan yazı, yay ({hava})", 1, ".pop.gold")
            for ad, sec, ol in (("artı", ".pop", "{ type: 'gate', d: 24, g: null, x: G.x, z: G.z - 3 }"), ("eksi", ".pop.bad", "{ type: 'gate', d: -18, g: null, x: G.x, z: G.z - 3 }"), ("kayıp", ".pop.bad", "{ type: 'crash', v: 7, x: G.x, z: G.z - 3 }"), ("ganimet", ".pop.gold", "{ type: 'loot', v: 60, x: G.x, z: G.z - 3 }")):
                s.atla(1300); s.js(f"const G = TEST.G; TEST.olay.push({ol.replace('g: null', 'g: { idx: 0 }')})"); s.olc(f"uçan yazı, {ad} ({hava})", 1, sec)
            s.tik("#viewBtn"); s.olc(f"oyun içi, Sipahi Gözü ({hava})", 5, "#hud", HUD); s.tik("#viewBtn", "#pauseBtn"); s.olc(f"mola ({hava})", 5, "#scrPause")
            s.tik("#pResume"); s.js("TEST.son = 'win'"); s.olc(f"zafer ({hava})", 11, "#scrWin")
            s.tik("#wRetry"); s.js("TEST.son = 'lose'"); s.atla(800); s.olc(f"yenilgi ({hava})", 6, "#scrLose")
    with Sayfa(o, b, unlocked=50, stars=[3] * 49, tab="sefer") as s:
        s.tik("#bPlay", "#bStart"); s.gec(200); s.js("TEST.son = 'win'"); s.olc("zafer, sefer sonu", 9, "#scrWin"); s.tik("#wMenu", "#tFree", "#bPlay"); s.gec(200)
        s.js("TEST.G.kills = 900; TEST.son = 'win'"); s.olc("zafer, serbest akın rekoru", 10, "#scrWin"); s.tik("#wNext"); s.gec(200); s.js("TEST.son = 'lose'"); s.atla(800); s.olc("yenilgi, serbest akın", 8, "#scrLose")


def magaza(o, b):
    with Sayfa(o, b, MAGAZA, unlocked=7, stars=[3] * 6, sinir38=38) as s:
        s.olc("mağaza: ana menü", 13, "#scrMenu"); s.tik("#bFull"); s.olc("mağaza: Tam Sürüm", 6, "#scrFull"); s.tik("#fBuy"); s.olc("mağaza: satın alma tamamlanmadı", 7, "#scrFull")
        s.tik("#fLater", "#setBtn"); s.olc("mağaza: ayarlar", 42, "#scrSet"); s.tik("#setOk", "#bPlay", "#bStart"); s.gec(200); s.js("TEST.son = 'win'"); s.atla(1900); s.olc("mağaza: puan sorusu", 5, "#rateBox")
        s.tik("#rateLater"); s.js("BildirimOrtak.sor()"); s.olc("mağaza: bildirim sorusu", 4, "#bilOrtak")
    with Sayfa(o, b, MAGAZA, unlocked=39, stars=[3] * 38, sinir38=38) as s: s.tik("#bLevels"); s.olc("mağaza: harita, ücretli bölümler", 32, "#scrLevels")


def baska(o, b):
    with Sayfa(o, b, "", unlocked=39, stars=[3] * 38, sinir38=38) as s: s.tik("#bPlay"); s.olc("web: kilit penceresi", 7, ".wkPerde")
    with Sayfa(o, b, STEAM % "true", unlocked=101, stars=[3] * 100) as s: s.tik("#setBtn"); s.olc("Steam: ayarlar", 38, "#scrSet"); s.tik("#setOk", "#bPlay"); s.olc("Steam: demo sonu", 4, "#scrFull")
    with Sayfa(o, b, OS + GOZLUK, "?vr") as s: s.olc("gözlük: giriş", 5, "#vrGate"); s.js("document.querySelector('#vrGate').hidden = true"); s.olc("gözlük: ana menü", 13, "#scrMenu")
    if o.dil == "tr":   # maç modu yalnız Türkçe
        with Sayfa(o, b, OS, "?mac=1&lv=9&up=6&lig=Lig&hafta=3&ses=0") as s:
            s.olc("maç: brifing", 7, "#scrBrief"); s.tik("#bStart"); s.gec(200); s.js("TEST.son = 'win'"); s.olc("maç: zafer", 5, "#scrWin")


def kos(is_):
    o = Olcum(*is_)
    with sync_playwright() as p:
        yol = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium"); b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"], **({"executable_path": yol} if os.path.isfile(yol) else {}))
        for f in (ilk_acilis, menuler, oyun, magaza, baska):
            if f.__name__ in os.environ.get("BOLUM", f.__name__).split(): f(o, b)
        b.close()
    return o


if __name__ == "__main__":
    class Sessiz(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Sessiz, directory=WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    ADRES = f"http://127.0.0.1:{srv.server_port}"
    toplam, gorulen = 0, set()
    with ThreadPoolExecutor(2) as h:
        for o in h.map(kos, [(boy, d, t) for boy in BOYLAR for d in DILLER for t in TEMALAR]):
            for e, y in sorted(set(o.olculemeyen)): o.sorun.append((e, dict(yazi=y, oran=0, esik=1, renk="", zemin="yazının pikselleri bulunamadı", sinif="")))
            toplam += len(o.sorun); print(f"== {o.ad}: {len(o.say)} ekranda {sum(o.say.values())} yazı ölçüldü, {len(o.sorun)} bulgu", flush=True)
            for ekran, x in o.sorun:
                a = (x["yazi"], x["sinif"], x["renk"], x["zemin"], x["oran"] or ekran)
                if a not in gorulen: gorulen.add(a); print(f"   {ekran}: {x['oran']} < {x['esik']}  {x['sinif']}  \"{x['yazi']}\"  {x['renk']} / {x['zemin']}")
    print("okunurluk:", "sorun yok" if not toplam else f"{toplam} bulgu ({len(gorulen)} ayrı)")
    sys.exit(1 if toplam else 0)
