# Bütün bölümler açılıyor mu? (8 Aralık 2026: KERVAN_AT yanlışlıkla silinmiş, 1923 bölümün 696'sı açılmıyordu.)
# Oyun tarayıcıda (yazılım çizici) açılır; her bölüm için önizleme (previewLevel) ve sahne (startGame) kurulur, hata olursa sayılır.
# Kullanım: python3 araclar/bolum-denetimi.py [adım]   (adım 1 = hepsi; varsayılan 1). Hata varsa çıkış kodu 1.
import asyncio, os, sys, http.server, threading, functools
from playwright.async_api import async_playwright
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ADIM = int(sys.argv[1]) if len(sys.argv) > 1 else 1
KOPRU = "\nwindow.__O={get G(){return G},startGame,previewLevel,NL};\n"
def sunucu():
    class Sessiz(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Sessiz, directory=KOK)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
async def main():
    s = sunucu(); hatalar = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844})
        async def oyunjs(route):
            r = await route.fetch(); t = await r.text(); i = t.find('\n})();', t.find('function startGame')) + 1   # oyunun kendi bloğunun sonu (21 Ara'dan beri dosyanın sonunda ayrı bir tanı bloğu var)
            await route.fulfill(response=r, body=t[:i] + KOPRU + t[i:])
        await pg.route('**/js/oyun.js', oyunjs)
        await pg.add_init_script("localStorage.setItem('malazgirt-akincilari-v1', JSON.stringify({lang:'tr',sound:false,unlocked:1923}))")
        pg.on('pageerror', lambda e: hatalar.append(('sayfa', str(e)[:160])))
        await pg.goto(f'http://127.0.0.1:{s.server_port}/www/index.html'); await pg.wait_for_timeout(2500)
        sonuc = await pg.evaluate("""(adim) => { const O = __O, h = []; let n = 0;
          for (let i = 0; i < O.NL; i += adim) { n++; for (const f of ['previewLevel', 'startGame']) { try { O[f](i); } catch (e) { h.push([i + 1, f, String(e).slice(0, 120)]); break; } } }
          return { n, h }; }""", ADIM)
        await b.close()
    s.shutdown()
    for i, f, e in sonuc['h'][:12]: print('  bölüm', i, f, e)
    for k, e in hatalar[:5]: print('  ', k, e)
    bad = len(sonuc['h']) + len(hatalar)
    print(f"bölüm denetimi: {sonuc['n']} bölüm, {len(sonuc['h'])} hatalı" + ('' if not hatalar else f", {len(hatalar)} sayfa hatası"))
    sys.exit(1 if bad else 0)
asyncio.run(main())
