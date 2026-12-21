#!/usr/bin/env python3
"""akicilik-denetimi.py — G155 akıcılık denetimi (21 Ara 2026; Malazgirt 2.5.5: 19 Aralık'ta 58 FPS, 21 Aralık'ta 20 FPS).

Kullanım:
  python3 ortak/akicilik-denetimi.py <www klasörü> [sayfa=index.html]
      Sayfayı tarayıcıda açar, 8 sn boşta bekler ve ölçer:
        - gözcü (MutationObserver) tetiklenmesi: saniyede 5'ten çoksa HATA (kendini tetikleyen döngü)
        - ana iş parçacığı JS süresi: saniyede 150 ms'den çoksa UYARI (ekran kartsız makinede tuval çizimi de sayılır)
      Çıkış 1 = derleme durur.
  python3 ortak/akicilik-denetimi.py --kayit <ekran kaydı.mp4>
      Oyuncunun ya da Emre'nin gönderdiği ekran kaydında gerçek kare hızını (aynı olmayan kare) 2 sn'lik dilimlerle ölçer.
      iPhone kaydında hedef: ağır sahnede de en az 50 kare/sn.
"""
import asyncio, http.server, os, socketserver, subprocess, sys, threading, functools

def kayit(yol):
    out = subprocess.run(['ffmpeg', '-i', yol, '-vf', 'crop=iw:ih*0.6:0:ih*0.3,mpdecimate,showinfo', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    t = [float(x.split(':')[1]) for x in out.split() if x.startswith('pts_time:')]
    if not t: print('kare bulunamadı'); return 1
    dil = {}
    for x in t: dil[int(x // 2) * 2] = dil.get(int(x // 2) * 2, 0) + 1
    ort = len(t) / max(1e-6, t[-1] - t[0])
    print('dilim (sn) → kare/sn:', ' '.join(f'{k}:{v/2:.0f}' for k, v in sorted(dil.items())))
    print(f'ortalama {ort:.0f} kare/sn', '✓' if ort >= 50 else '✗ (hedef ≥ 50)')
    return 0 if ort >= 50 else 1

async def sayfa(www, ad):
    from playwright.async_api import async_playwright
    class Sessiz(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    H = functools.partial(Sessiz, directory=www)
    srv = socketserver.TCPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    hata = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844})
        await pg.add_init_script("""window.__mo=0;const _MO=window.MutationObserver;window.MutationObserver=function(cb){return new _MO(function(a,o){window.__mo++;return cb(a,o)})};window.MutationObserver.prototype=_MO.prototype;""")
        cdp = await pg.context.new_cdp_session(pg); await cdp.send('Performance.enable')
        await pg.goto(f'http://127.0.0.1:{port}/{ad}?lang=tr'); await pg.wait_for_timeout(4000)
        m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; mo0 = await pg.evaluate('window.__mo')
        await pg.wait_for_timeout(8000)
        m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; mo1 = await pg.evaluate('window.__mo')
        mo = (mo1 - mo0) / 8; js = (m1['ScriptDuration'] - m0['ScriptDuration']) / 8 * 1000
        print(f'gözcü tetiklenmesi: {mo:.1f}/sn', '✓' if mo <= 5 else '✗ (kendini tetikleyen döngü: yazı değişmediyse DOM\'a yazma)')
        print(f'boşta JS: {js:.0f} ms/sn', '✓' if js <= 150 else '⚠ (uyarı: tuval çizimi ekran kartsız test makinesinde pahalı görünür; profil çıkar)')
        hata = int(mo > 5)
        await b.close()
    srv.shutdown(); return hata

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(2)
    if a[0] == '--kayit': sys.exit(kayit(a[1]))
    sys.exit(asyncio.run(sayfa(os.path.abspath(a[0]), a[1] if len(a) > 1 else 'index.html')))
