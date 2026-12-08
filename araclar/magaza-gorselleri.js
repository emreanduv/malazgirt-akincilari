// Mağaza görsellerini üretir: ikon, açılış ekranı, Google Play öne çıkan görsel ve ekran görüntüleri.
// Gerekenler: npm i -D playwright && npx playwright install chromium
// Önce proje kökünde yerel sunucu aç:  npx http-server . -p 8765 -c-1
// Sonra:  node araclar/magaza-gorselleri.js [ikon|ekran]
const { chromium } = require(process.env.PW || 'playwright');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const URL = 'http://localhost:8765';
const which = process.argv[2] || 'hepsi';
// mağaza görüntülerinde ipucu kartı çıkmasın: oyunun bütün ipucu anahtarları görülmüş sayılır
const IPUCU = [...require('fs').readFileSync(path.join(ROOT, 'www/js/oyun.js'), 'utf8').matchAll(/^\s*\['([a-z_]+)', '[^']*', '/gm)].map(m => m[1]).concat(['move', 'gate', 'sipahi']);

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  if (which === 'hepsi' || which === 'ikon') {
    const out = { ikon: 'assets/icon-only.png', 'ikon-on': 'assets/icon-foreground.png', splash: 'assets/splash.png', feature: 'assets/feature-graphic.png' };
    for (const [tur, w, h] of [['ikon', 1024, 1024], ['ikon-on', 1024, 1024], ['splash', 2732, 2732], ['feature', 1024, 500]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } });
      await p.goto(`${URL}/araclar/ikon.html?tur=${tur}`); await p.waitForFunction(() => document.title === 'hazir'); await p.waitForTimeout(400);
      await p.locator('#w').screenshot({ path: path.join(ROOT, out[tur]), omitBackground: tur === 'ikon-on' });
      await p.close(); console.log('✓', out[tur]);
    }
  }
  if (which === 'hepsi' || which === 'ekran') {
    // [ad, adres, bekleme(ms)]
    const scenes = [
      ['01-sefer', '/www/index.html?kare=7&ileri=130', 3500],
      ['02-dev', '/www/index.html?kare=19&ileri=40&yay=2', 4000],
      ['03-gece', '/www/index.html?kare=720&ileri=330&hava=gece&yay=10', 3500],
      ['04-harita', '/www/index.html?kare=1452&ekran=levels&bolge=131', 2500],
      ['05-menu', '/www/index.html?kare=0&ekran=menu', 3000],
      ['06-fetih-yolu', '/www/index.html?kare=1452&ileri=45&hava=sabah&yay=15', 4000]
    ];
    const devices = [
      ['store/screenshots-ios/iphone', 430, 932, 3],   // 1290 × 2796 (6.7"/6.9")
      ['store/screenshots-ios/ipad', 1024, 1366, 2],   // 2048 × 2732 (12.9"/13")
      ['store/screenshots/android', 360, 640, 3]       // 1080 × 1920
    ];
    // Türkçe: store/screenshots(-ios)/ · İngilizce: store/en/screenshots(-ios)/
    for (const dil of ['tr', 'en']) for (const [pre0, w, h, dpr] of devices) {
      const pre = dil === 'tr' ? pre0 : pre0.replace('store/', 'store/en/');
      require('fs').mkdirSync(path.dirname(path.join(ROOT, pre)), { recursive: true });
      for (const [ad, u, wait] of scenes) {
        const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
        await p.addInitScript(([l, t]) => localStorage.setItem('malazgirt-akincilari-v1', JSON.stringify({ lang: l, sound: false, tips: Object.fromEntries(t.map(k => [k, 1])) })), [dil, IPUCU]);
        await p.goto(URL + u); await p.waitForTimeout(wait);
        await p.screenshot({ path: path.join(ROOT, `${pre}-${ad}.png`) });
        await p.close(); console.log('✓', `${pre}-${ad}.png`);
      }
    }
  }
  await b.close();
})();
