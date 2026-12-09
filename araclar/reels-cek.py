# Malazgirt Akıncıları · Reels çekimi (8 Aralık 2026). Oyun sanal zamanla kare kare (30 fps), dik ekran 1080×1920.
# Oyunun kendi sahne modu kullanılır (?kare=N&ileri=..&hava=..&gorus=sipahi&yay=..): ordu kendiliğinden iyi kapıyı seçer.
# Plan: [{ad, q:'kare=0&ileri=40', nk, once, bubble:true, js:'..', kare_js:'..'}]
# Kullanım: proje kökünde  python3 -m http.server 8765 &  sonra  python3 araclar/reels-cek.py plan.json <çıktı>  (SEC=0,2  HIZLI=1)
import asyncio, os, sys, json, re, time
from playwright.async_api import async_playwright
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAN = json.load(open(sys.argv[1])); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
W, H, DSF = 540, 960, float(os.environ.get('DSF', '2'))
URL = os.environ.get('URL', 'http://localhost:8765/www/index.html?')
IPUCU = re.findall(r"^\s*\['([a-z_]+)', '[^']*', '", open(os.path.join(KOK, 'www/js/oyun.js'), encoding='utf-8').read(), re.M) + ['move', 'gate', 'sipahi']
INIT = """(()=>{const t=__IPUCU__;let T=0;const q=[];window.requestAnimationFrame=cb=>{q.push(cb);return q.length};window.cancelAnimationFrame=()=>{};
const p0=performance.now.bind(performance);performance.now=()=>T;window.__tick=(ms,n)=>{for(let k=0;k<(n||1);k++){T+=ms;const c=q.splice(0);for(const f of c){try{f(T)}catch(e){console.error(e)}}}};
localStorage.setItem('malazgirt-akincilari-v1',JSON.stringify({lang:'tr',sound:true,tips:Object.fromEntries(t.map(k=>[k,1]))}));
const _st=window.setTimeout;window.setTimeout=(f,ms,...a)=>{const due=T+(ms||0);const w=()=>{if(T>=due)f(...a);else q.push(w)};q.push(w);return 0}})();"""
BOT = open(os.path.join(KOK, 'araclar/bot.js'), encoding='utf-8').read().replace("const M = require('../www/js/mantik.js');", 'var M = window.MANTIK;').replace('module.exports = { bot };', '')
# lv: bölümü güçlü orduyla yeniden başlatır, araclar/bot.js ile (kapı, kaide, gülle bilen sürücü) sonuna 'ileri' kala ileri sarar
# oyun.js bir IIFE: çekimde iç değişkenlere erişmek için dosya yalnız bu tarayıcıda, sonuna bir köprü eklenerek verilir (oyun dosyası değişmez)
KOPRU = "\nwindow.__O={M,get G(){return G},get mode(){return mode},S:()=>S,SFX,startGame,handleEvents,updateWeapon,show,steer:f=>{autoSteer=f},hint0:()=>{hintT=0}};\n"
KUR = """([lv, ileri, guc, yay, BOT]) => { (0, eval)(BOT); window.__bot = bot; const O = __O, M = O.M, S = O.S();
  const n = M.nominalUp(lv), u = {}; for (const k in n) u[k] = Math.round(n[k] * (guc || 1.3) + 2); S.up = u;
  O.startGame(lv); const bn = document.getElementById('banner'); bn && bn.remove(); O.hint0();
  O.steer(() => { if (O.G && O.mode === 'play') __bot(O.G); });
  const G = O.G;
  if (yay != null) { G.wTier = Math.min(M.WEAPONS.length - 1, yay); O.updateWeapon(); }
  if (ileri != null) { const stopZ = G.L.endZ + ileri; let k = 0; while (G.z > stopZ && G.state === 'play' && k++ < 40000) { M.step(G, 1 / 30); O.handleEvents(); } }
  document.getElementById('pops').innerHTML = ''; return [G.state, Math.round(G.count), Math.round(G.z), G.L.endZ]; }"""
SESLOG = """() => { window.__sesler = []; window.__kare = -1; const O = __O; O.S().sound = true;
  for (const k of Object.keys(O.SFX)) { const f = O.SFX[k]; O.SFX[k] = function (...a) { __sesler.push([__kare, 'sfx:' + k]); return f.apply(this, a); }; }
  if (window.OrnekSes) OrnekSes.cal = (ad, o) => { __sesler.push([__kare, ad, o || {}]); return true; }; }"""
async def main():
    sec = set(int(x) for x in os.environ.get('SEC', '').split(',') if x)
    async with async_playwright() as p:
        for i, s in enumerate(PLAN):
            if sec and i not in sec: continue
            b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            pg = await b.new_page(viewport={'width': s.get('w', W), 'height': s.get('h', H)}, device_scale_factor=s.get('dsf', DSF))
            await pg.add_init_script(INIT.replace('__IPUCU__', json.dumps(IPUCU)))
            async def oyunjs(route):
                r = await route.fetch(); t = await r.text(); i = t.rstrip().rfind('})();')
                await route.fulfill(response=r, body=t[:i] + KOPRU + t[i:])
            await pg.route('**/js/oyun.js', oyunjs)
            pg.on('pageerror', lambda e: print('HATA', str(e)[:200]))
            await pg.goto(URL + 'temiz&' + s['q'])
            await pg.wait_for_timeout(1500)
            css = '#coach,#toast,#hint,#banner,#pops{display:none!important}' + ('body.temiz #bubble{display:block!important}' if s.get('bubble') else '') + s.get('css', '')
            await pg.add_style_tag(content=css)
            for _ in range(s.get('once', 30)): await pg.evaluate("__tick(33.333)")
            if 'lv' in s:
                r = await pg.evaluate(KUR, [s['lv'], s.get('ileri'), s.get('guc'), s.get('yay'), BOT]); print('  kur', r, flush=True)
            if s.get('js'): await pg.evaluate(s['js'])
            # kur ordunun yerini bir anda değiştirir; kamera yetişsin diye kayıttan önce biraz oynatılır (2.3 kol nizamında ilk kare ordusuz kalıyordu)
            for _ in range(s.get('sonra', 30 if 'lv' in s else 0)): await pg.evaluate("__tick(33.333)")
            # ses günlüğü: oyunun çaldığı her ses (gerçek kayıt adı ya da SFX adı) kare numarasıyla yazılır; videonun sesi bundan kurulur
            await pg.evaluate(SESLOG)
            d = os.path.join(OUT, f"{i:02d}"); os.makedirs(d, exist_ok=True); t0 = time.time()
            for f in range(s['nk']):
                if s.get('kare_js'): await pg.evaluate(s['kare_js'], f)
                await pg.evaluate("(f)=>{window.__kare=f;__tick(33.333)}", f)
                if not os.environ.get('HIZLI') or f % int(os.environ['HIZLI']) == 0 or f == s['nk'] - 1:
                    await pg.screenshot(path=os.path.join(d, f"{f:04d}.jpg"), type='jpeg', quality=92)
            json.dump(await pg.evaluate("window.__sesler"), open(os.path.join(d, 'sesler.json'), 'w'))
            print(i, s.get('ad'), s['nk'], 'kare', round(time.time() - t0, 1), 'sn', flush=True)
            await b.close()
asyncio.run(main())
