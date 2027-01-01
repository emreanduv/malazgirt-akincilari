/* Malazgirt Akıncıları — çizim, ses, ekranlar ve kayıt. Oyun kuralları js/mantik.js içinde. */
(function () {
'use strict';
const M = window.MANTIK;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* Champion Battle Manager maç modu: ?mac=1 ile lig maçı olarak açılır, sonucu ana oyuna yollar (tek başına oyunda etkisiz) */
const MQ = new URLSearchParams(location.search);
const MAC = MQ.get('mac') === '1' ? { lv: Math.max(0, Math.min(M.NL - 1, +MQ.get('lv') || 0)), up: Math.max(0, Math.min(10, +MQ.get('up') || 0)), ud: MQ.has('ud') ? +MQ.get('ud') || 0 : null, ben: MQ.get('ben') || 'Takımın', bk: MQ.get('bk') || 'EV', b1: MQ.get('b1') || '#1fa3a8', b2: MQ.get('b2') || '#f0b232',
  rakip: MQ.get('rakip') || 'Rakip', rk: MQ.get('rk') || 'DEP', r1: MQ.get('r1') || '#8e1f2a', r2: MQ.get('r2') || '#e7c56a', lig: MQ.get('lig') || 'Lig', hafta: MQ.get('hafta') || '', saha: MQ.get('saha') || 'ic', ses: MQ.get('ses') !== '0' } : null;
const hx = (c, d) => { const n = parseInt(String(c || '').replace('#', ''), 16); return isNaN(n) ? d : n; };
const dk = (n, f) => (Math.round((n >> 16 & 255) * f) << 16) | (Math.round((n >> 8 & 255) * f) << 8) | Math.round((n & 255) * f);
const ARMY1 = MAC ? hx(MAC.b1, 0x1aa3a8) : 0x1aa3a8, ARMY1D = MAC ? dk(ARMY1, .72) : 0x15727b, ARMY2 = MAC ? hx(MAC.b2, 0xe3a92b) : 0xe3a92b;
const FOE1 = MAC ? hx(MAC.r1, 0xb8323a) : 0xb8323a, FOE2 = MAC ? hx(MAC.r2, 0x9b1f27) : 0x9b1f27;
const macScore = (win, stars, prog) => win ? (stars >= 3 ? [3, 0] : stars === 2 ? [2, 1] : [1, 0]) : (prog >= .8 ? [1, 1] : prog >= .5 ? [1, 2] : [0, 3]);
function macPost(d) { try { (window.parent && window.parent !== window ? window.parent : window).postMessage(Object.assign({ ccm: 'sonuc' }, d), '*'); } catch (e) {} }
const FONT = '"Baloo 2","Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';
const NL = M.NL, NSF = M.SEFERLER.length;

/* ================= KAYIT ================= */
const SKEY = 'malazgirt-akincilari-v1';
const SURUM = '2.5.13'; window.MA_SURUM = SURUM;
const D = window.DIL, t = D.t, HOST = D.HOST;
const FREE_LIMIT = 100;   // yalnız Steam ücretsiz demosu: ilk 100 bölüm
// 38 kuralı (Emre, 19 Aralık 2026; G142): mobilde ilk 38 bölüm ücretsiz. 38'i geçmiş, satın almamış oyuncu bulunduğu yerin
// üstündeki ilk 38 katına kadar devam eder (25. bölümdeki oyuncu 46'da, 80'deki 92'de durur). Sınır bir kez belirlenir.
const ADIM38 = 38;
// İlk açılış: kayıt yoksa dil sorulur (Mr. Anduv! standardı 9: Türkçe öne seçili, İngilizce yanında; eski oyuncuya sorulmaz)
const SILINEN = JSON.stringify({ full: true });   // Verilerimi sil'den sonra kalan tek bilgi: satın alınmış Tam Sürüm (yoksa kayıt hiç kalmaz)
const ILK_ACILIS = (() => { try { return !(HOST && HOST.load && HOST.load()) && (k => !k || k === SILINEN)(localStorage.getItem(SKEY)); } catch (e) { return false; } })();
let S = { coins: 0, unlocked: 1, stars: [], up: { start: 0, dmg: 0, rate: 0, zirh: 0 }, sound: true, seen: 0, lang: D.lang, vol: { sfx: 80, mus: 80 }, q: D.platform === 'web' || D.platform === 'steam' ? 'yuksek' : 'orta', fs: 1 };
try { const raw = HOST && HOST.load ? HOST.load() : null; const s = JSON.parse(raw || localStorage.getItem(SKEY)); if (s && typeof s === 'object') { S = Object.assign(S, s); S.up = Object.assign({ start: 0, dmg: 0, rate: 0, zirh: 0 }, s.up || {}); S.vol = Object.assign({ sfx: 80, mus: 80 }, s.vol || {}); } } catch (e) {}
// G152: grafik kademesi ortak çekirdekten (Ayarlar › Grafik kalitesi: Otomatik / Düşük / Orta / Yüksek); S.q artık kaydedilmez, GrafikAyar'dan okunur
if (window.GrafikAyar) { delete S.q; Object.defineProperty(S, 'q', { get: () => GrafikAyar.seviye(), set: () => {}, enumerable: false, configurable: true }); }
if (S.lang !== D.lang) D.setLang(S.lang);
// tam sürüm: masaüstü (Steam) satın alınmış oyundur; mobilde ücretsiz sınır 38 kuralına göre (aşağıda, sürüm göçünden sonra)
const DEMO = !!(HOST && HOST.demo);   // Steam ücretsiz demosu: ilk 100 bölüm, sonra mağaza sayfası
// web (başka bilgisayar, Emre'nin kararı 19 Aralık 2026): 38 kuralı geçerli, satın alma yok; kilit ekranı mağaza ve MrAnduvOS bağlantılı (web-kilit.js).
// MrAnduvOS'ta (window.MRANDUVOS) web-kilit devre dışı: oyun tam açık.
const WEBK = D.platform === 'web' && !!(window.WebKilit && WebKilit.var());
const PAID = D.platform === 'android' || D.platform === 'ios' || D.platform === 'quest' || WEBK;   // ücretsiz sınır + Tam Sürüm (ya da web kilidi) olan yerler
if (DEMO) S.full = false;
else if (WEBK) S.full = false;   // web'de satın alma olmaz; eski sürümün "web = tam" kaydı geçersiz
else if (!PAID) S.full = true;
else try { if (localStorage.getItem('malazgirt-akincilari-tam') === '1') S.full = true; } catch (e) {}   // TAMK: öteki kayıttan gelen ya da silmeden önceki satın alma (index.html ESITLE_HAK)
// sürüm göçü: önceki sürümün son bölümünü bitirmiş oyuncu yeni seferi açık bulsun
for (let i = S.stars.length - 1; i >= 0; i--) if (S.stars[i]) { if (S.unlocked < i + 2) S.unlocked = Math.min(NL, i + 2); break; }
// mobil ücretsiz sınır bir kez belirlenir (38 kuralı); eski 100/250/500/1000 eşiklerinin yerine geçer
if (DEMO) S.freeLim = FREE_LIMIT;
else if (!S.sinir38) { S.sinir38 = ADIM38 * Math.max(1, Math.ceil((S.unlocked || 1) / ADIM38)); S.freeLim = Math.min(NL, S.sinir38); setTimeout(persist, 0); }
const freeLim = () => S.freeLim || ADIM38;
// G82 Serbest Akın: ilk sekme ve varsayılan mod serbest; rekor ve akın sayısı cihazda
if (!S.free || typeof S.free !== 'object') S.free = { best: 0, n: 0, last: 0 };
if (S.tab !== 'free' && S.tab !== 'sefer') S.tab = 'free';
// Akıncı Rehberi: hangi ipuçları gösterildi. Güncellemeyle gelen eski oyuncuya ilk bölümlerin temel ipuçları gösterilmez.
if (!S.tips || typeof S.tips !== 'object') {
  S.tips = {};
  if (S.unlocked > 5) ['move', 'gate', 'block', 'squad', 'final', 'ped_weapon', 'boss', 'ped_hero'].forEach(k => S.tips[k] = 1);
  if (S.unlocked > 10) S.tips.barricade = 1;
}
if (!S.rate || typeof S.rate !== 'object') S.rate = { done: 0, n: 0 };
let silindi = false;   // Verilerimi sil'den sonra, sayfa yenilenene kadar süren oyun ve düğmeler eski kaydı geri yazamaz
function persist() { if (silindi) return; const j = JSON.stringify(S); try { localStorage.setItem(SKEY, j); } catch (e) {} if (HOST && HOST.save) try { HOST.save(j); } catch (e) {} }
if (MAC) { const sf = M.seferOf(MAC.lv), i = MAC.lv, nom = i < 50 ? i * 0.2 : Math.min(M.upCap(sf), i < 500 ? 10 + (i - 50) * 0.09 : 50.5 + (i - 500) * 0.03);
  const u = MAC.ud === null ? MAC.up : Math.max(0, Math.min(M.upCap(sf), Math.round(nom + MAC.ud))); MAC.up = u;
  S = { coins: 0, unlocked: M.NL, stars: [], up: { start: u, dmg: u, rate: u, zirh: u }, sound: MAC.ses, seen: 0 }; persist = () => {}; }
const totalStars = () => S.stars.reduce((a, b) => a + (b || 0), 0);
const fmt = n => n >= 10000 ? D.dec((n / 1000).toFixed(n >= 100000 ? 0 : 1)) + (D.lang === 'en' ? 'K' : 'B') : String(Math.max(0, Math.ceil(n)));

/* ================= SES ================= */
// Sesler: gerçek CC0 kayıtlar (www/sesler, ornek-ses.js; kaynaklar sesler/LISANSLAR-SES.md) + yedek olarak WebAudio sentezi. İnternet yok.
let AC = null, MASTER = null, SFXG = null, MUSG = null, OUT = null, NOISE = null, drumT = 0, drumOn = false;
function audio() {
  if (AC) return AC;
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.connect(AC.destination);
  MASTER = AC.createGain(); MASTER.gain.value = 0.8; MASTER.connect(comp);
  SFXG = AC.createGain(); SFXG.connect(MASTER); MUSG = AC.createGain(); MUSG.connect(MASTER); applyVolume();
  NOISE = AC.createBuffer(1, AC.sampleRate * 1.0, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (window.OrnekSes) { OrnekSes.kur({ ac: () => AC, sfx: () => SFXG, muzik: () => MUSG, kok: 'sesler/', uzanti: '.ses', onYukle: ['muzik-col', 'muzik-savas'], takim: { kilic: ['kilic1', 'kilic2', 'kilic3'], savur: ['savur1', 'savur2', 'savur3'], kin: ['kin1', 'kin2'], vurus: ['vurus1', 'vurus2', 'vurus3', 'vurus4'], carpma: ['carpma1', 'carpma2', 'carpma3'], tahta: ['tahta1', 'tahta2', 'tahta3'], akce: ['akce1', 'akce2'], tik: ['tik1'] } }); OrnekSes.yenile(); }
  return AC;
}
function unlockAudio() {
  if (!S.sound) return; if (AC && AC.state === 'closed') AC = null;
  const a = audio(); if (a && a.state !== 'running') { try { const p = a.resume(); p && p.catch && p.catch(() => {}); } catch (e) {} }
}
// iOS ses motorunu yalnız dokunuşun bitişinde (touchend/click) açar: ilk açılışta menü müziği bu yüzden gelmiyordu
['touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, unlockAudio, { capture: true, passive: true }));
window.SesKurtarici && SesKurtarici.yenidenKur(() => { AC = null; if (S.sound) audio(); });
// Ayarlar › Müzik / Ses efektleri / Konuşmalar (ortak ses-ayar.js, G150): her biri ayrı kapanır
const sesMz = () => !window.SesAyar || SesAyar.muzik(), sesEf = () => !window.SesAyar || SesAyar.efekt(), sesKn = () => !window.SesAyar || SesAyar.konusma();
const sesIzin = () => OUT === MUSG && MUSG ? sesMz() : sesEf();
function tone(f, d = 0.12, type = 'square', v = 0.04, slide = 0, delay = 0) {
  if (!S.sound || !audio() || !sesIzin()) return; const t0 = AC.currentTime + delay; const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t0 + d);
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(OUT || SFXG); o.start(t0); o.stop(t0 + d + 0.03);
}
function noise(d = 0.15, v = 0.12, freq = 900, delay = 0, q = 0.8) {
  if (!S.sound || !audio() || !sesIzin()) return; const t0 = AC.currentTime + delay; const s = AC.createBufferSource(); s.buffer = NOISE;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q; const g = AC.createGain();
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); s.connect(f); f.connect(g); g.connect(OUT || SFXG); s.start(t0); s.stop(t0 + d + 0.02);
}
function applyVolume() { if (!SFXG) return; SFXG.gain.value = (S.vol.sfx / 100) ** 1.5; MUSG.gain.value = (S.vol.mus / 100) ** 1.5 * 1.2; }
const mus = fn => function () { const o = OUT; OUT = MUSG; try { fn.apply(this, arguments); } finally { OUT = o; } };
const davul = mus(function (delay = 0, big = false) { tone(big ? 70 : 95, big ? 0.32 : 0.16, 'sine', big ? 0.22 : 0.12, 0.5, delay); noise(0.08, big ? 0.1 : 0.05, 500, delay); });
let lastTick = 0;
const ornek = (ad, o) => !!(S.sound && audio() && window.OrnekSes && OrnekSes.cal(ad, o));
/* ---------- Konuşmalar (G127): akıncı başının kısa replikleri, geliştiricinin kendi ses klonuyla (ElevenLabs, TR + EN; kayıt araclar/replik/README.md).
   Seyrek çalar (en az 6 sn arayla, her replik bölüm başına en çok bir kez), çalarken müzik kısılır. Dosya yoksa sessiz geçer. Ayarlar → Konuşmalar. */
const VOX_ADLAR = ['basla', 'hucum', 'ok', 'bozgun', 'kale', 'serbet', 'zafer', 'ganimet'];
let voxSon = -99, voxBolum = {};
function vox(ad) {
  if (!S.sound || !sesKn() || !AC || !window.OrnekSes) return;
  const simdi = AC.currentTime; if (simdi - voxSon < 6 || voxBolum[ad]) return;
  const dosya = 'vox-' + (D.lang === 'en' ? 'en' : 'tr') + '-' + ad;
  if (!OrnekSes.cal(dosya, { ses: 1.0, perde: 0 })) return;
  voxSon = simdi; voxBolum[ad] = 1;
  if (MUSG) { const g = MUSG.gain, v = g.value; try { g.cancelScheduledValues(simdi); g.setValueAtTime(v, simdi); g.linearRampToValueAtTime(v * 0.35, simdi + 0.15); g.setTargetAtTime(v, simdi + 2.6, 0.4); } catch (e) {} }
}
function voxYukle() { if (!window.OrnekSes || !AC) return; const l = D.lang === 'en' ? 'en' : 'tr'; OrnekSes.kur({ onYukle: ['muzik-col', 'muzik-savas'].concat(VOX_ADLAR.map(a => 'vox-' + l + '-' + a)) }); }
const SFX = {
  tick() { const n = performance.now(); if (n - lastTick < 60) return; lastTick = n; if (ornek(Math.random() < .7 ? 'kilic' : 'savur', { ses: 0.22, ara: 0.07 })) return; tone(900 + Math.random() * 300, 0.04, 'triangle', 0.025); },
  gain() { if (ornek('akce', { ses: 0.2, ara: 0.09 })) return; tone(880, 0.06, 'triangle', 0.04); },
  good() { tone(660, 0.09, 'triangle', 0.05); tone(990, 0.14, 'triangle', 0.05, 0, 0.08); },
  bad() { tone(220, 0.25, 'sawtooth', 0.05, 0.5); },
  crash() { if (ornek('carpma', { ses: 0.55 })) { tone(140, 0.2, 'sawtooth', 0.025, 0.6); return; } noise(0.25, 0.18, 400); tone(140, 0.2, 'sawtooth', 0.04, 0.6); },
  break() { if (ornek('tahta', { ses: 0.6 })) return; noise(0.18, 0.12, 1400); },
  weapon() { ornek('kin', { ses: 0.5 }); [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'square', 0.04, 0, i * 0.07)); },
  hero() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.16, 'square', 0.045, 0, i * 0.09)); },
  click() { if (ornek('tik', { ses: 0.35, perde: 0.03 })) return; tone(520, 0.05, 'triangle', 0.04); },
  buy() { ornek('akce', { ses: 0.45 }); tone(660, 0.08, 'triangle', 0.05); tone(990, 0.12, 'triangle', 0.05, 0, 0.07); noise(0.1, 0.05, 3000, 0.05); },
  star(k) { tone(784 + k * 196, 0.18, 'triangle', 0.06); },
};
// Hicaz dizisi (Re): zurna havası
const HICAZ = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33];
const fanfare = mus(function () { davul(0, true); davul(0.26); davul(0.39); [0, 2, 3, 4, 3, 4, 6, 7].forEach((n, i) => tone(HICAZ[n] * 2, 0.17, 'square', 0.035, 0, 0.1 + i * 0.13)); davul(1.2, true); });
const sadHorn = mus(function () { [4, 3, 2, 1, 0].forEach((n, i) => tone(HICAZ[n], 0.24, 'sawtooth', 0.035, 0, i * 0.18)); davul(0.95, true); });
let muzikAd = null;
function muzikDurum() {   // gerçek müzik: menüde çöl havası, savaşta savaş havası (CC0, Dizzy Crow)
  if (!AC || !window.OrnekSes) return;
  if (AC.state === 'closed') { AC = null; return; }
  const ist = !S.sound || !sesMz() ? null : (mode === 'play' && drumOn ? 'muzik-savas' : 'muzik-col');
  if (ist !== muzikAd) { muzikAd = ist; OrnekSes.muzik(ist, ist === 'muzik-savas' ? 0.55 : 0.45); }
  else if (ist && OrnekSes.denetle) OrnekSes.denetle();
}
function drumLoop(dt) {   // savaş sırasında ağır mehter davulu (gerçek savaş müziği yüklenemezse)
  muzikDurum();
  if (!drumOn || !S.sound || !sesMz() || !AC || (window.OrnekSes && OrnekSes.hazir('muzik-savas')) || (window.SesKurtarici && SesKurtarici.disMuzik && SesKurtarici.disMuzik())) return; drumT -= dt;
  if (drumT <= 0) { drumT += 1.6; davul(0, true); davul(0.4); davul(0.8, true); davul(1.0); davul(1.2); }
}
const SND_ON = '<svg viewBox="0 0 24 24"><path fill="#fff" d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const SND_OFF = '<svg viewBox="0 0 24 24"><path fill="#fff" d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l6 6M22 9l-6 6" stroke="#ff8a8f" stroke-width="2.2" stroke-linecap="round"/></svg>';
function drawSnd() { $('sndBtn').innerHTML = S.sound ? SND_ON : SND_OFF; $('sndBtn').setAttribute('aria-label', S.sound ? t('Sesi kapat') : t('Sesi aç')); }
$('sndBtn').addEventListener('click', () => { S.sound = !S.sound; persist(); drawSnd(); if (S.sound) { unlockAudio(); SFX.click(); } });
drawSnd();

/* ================= THREE SAHNE ================= */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
function applyQuality(first) { const q = S.q; renderer.setPixelRatio(q === 'dusuk' ? 1 : Math.min(window.devicePixelRatio || 1, q === 'orta' ? 1.5 : 2)); renderer.shadowMap.enabled = q !== 'dusuk'; renderer.shadowMap.needsUpdate = true; if (!first) { resize(); foeGolge(); } }
applyQuality(true);
window.VRINFO = () => { let vis = 0; scene.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) vis++; }); const by = {}; const cnt = (g, k) => { let n = 0; g.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) n++; }); by[k] = (by[k] || 0) + n; }; scene.children.forEach((c, i) => cnt(c, c === world ? 'world' : c === levelGroup ? 'level' : (c.type + (c.isGroup ? i : '')))); return { by, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, shadow: renderer.shadowMap.enabled, vis, prog: renderer.info.programs.length }; };   // performans ölçümü (VR testleri)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xead09a); scene.fog = new THREE.Fog(0xead09a, 70, 200);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
const hemi = new THREE.HemisphereLight(0xfff4dc, 0x9c7a4a, 0.78); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d2, 0.82);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 26, bottom: -26, near: 1, far: 90 });
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight(0xbcd2ff, 0.2); fill.position.set(-1, .6, -.4); scene.add(fill);   // 2.2: soğuk dolgu ışığı (gölge tarafı mavimsi, hacim hissi)
function resize() { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 58 : 44; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); resize();

/* Bölge renkleri: kum, yayla, göl, vadi, ova (gün batımı) */
const THEMES = [
  { sky: 0xead09a, ground: 0xd9b673, hill: [0xcfa765, 0xc69c5a, 0xd8b878, 0xbf9452], mt: 0xb99068, bush: 0x8a8a4a, sun: 0xfff0d2, hemiG: 0x9c7a4a },
  { sky: 0xd6dfc8, ground: 0xa9b07a, hill: [0x8f9d63, 0x9fa96f, 0x7f8f58, 0xb0b27c], mt: 0x8a8070, bush: 0x5d7a3e, sun: 0xfff6e2, hemiG: 0x6d7a4a },
  { sky: 0xcfe0e6, ground: 0xc7b68a, hill: [0xb3a479, 0xa7a07c, 0xbcae84, 0x9e9474], mt: 0x8b8f99, bush: 0x6f8450, sun: 0xfff4e6, hemiG: 0x7d8a8a, lake: 0x2f7fa8 },
  { sky: 0xdde6cf, ground: 0x9db06e, hill: [0x7f9a55, 0x8ea760, 0x718c4b, 0x9bb06b], mt: 0x7c7a6a, bush: 0x4f6e36, sun: 0xfff2d8, hemiG: 0x5f7a40, river: 0x4d9cc0 },
  { sky: 0xf0c48e, ground: 0xd8b46a, hill: [0xc99a55, 0xbd8f4e, 0xd2a660, 0xb5884a], mt: 0x9b6f5a, bush: 0x7d7a3e, sun: 0xffd9a0, hemiG: 0x8a5e3a },
  // 2. sefer: Kapadokya, Konya Ovası, Frigya, Bitinya, İznik
  { sky: 0xf1dcc0, ground: 0xd9b48a, hill: [0xd8a982, 0xe0b993, 0xcf9d78, 0xe6c4a0], mt: 0xc49a7a, bush: 0x8a8a5a, sun: 0xfff0dc, hemiG: 0x9c7a5a, peri: 1 },
  { sky: 0xe8e2c8, ground: 0xcdbb84, hill: [0xc2b077, 0xd1bf86, 0xb8a66c, 0xc9b67e], mt: 0xa89880, bush: 0x8e8a4e, sun: 0xfff4dc, hemiG: 0x8f7d50 },
  { sky: 0xdfe3d0, ground: 0xb9ad80, hill: [0xa99b6e, 0xb5a878, 0x9c8f64, 0xc0b384], mt: 0x9a8a7a, bush: 0x6d7a45, sun: 0xfff4e0, hemiG: 0x7a7050, peri: 2 },
  { sky: 0xd4e4d0, ground: 0x8fae68, hill: [0x6f9a50, 0x7fa85c, 0x628c48, 0x8cb066], mt: 0x6d7a6a, bush: 0x3f6a32, sun: 0xfff6e2, hemiG: 0x4f6a3a, forest: 1, river: 0x4a8fb5 },
  { sky: 0xcfe2ea, ground: 0xb9b884, hill: [0x9aa66e, 0xa8b07a, 0x8e9a64, 0xb4b886], mt: 0x8a8f96, bush: 0x5f7a42, sun: 0xfff4e6, hemiG: 0x6a7a5a, lake: 0x3a86b0, forest: 0.4 },
  // 3. sefer: Marmara, Sakarya, Dorylaion, Orta Anadolu, Ereğli
  { sky: 0xd2e6ee, ground: 0xc8c08e, hill: [0xa8b07a, 0xb6ba84, 0x9aa46c, 0xc0c08e], mt: 0x8a919a, bush: 0x5f7a42, sun: 0xfff6ea, hemiG: 0x6a7a62, lake: 0x2a74a8 },
  { sky: 0xd6e4d2, ground: 0x96b06c, hill: [0x739a52, 0x84a65e, 0x668e4a, 0x90b26a], mt: 0x6f7c6e, bush: 0x3f6a32, sun: 0xfff4e0, hemiG: 0x52703c, forest: 1, river: 0x4d94bb },
  { sky: 0xf3e2b0, ground: 0xd8c27a, hill: [0xccb06a, 0xd6bc74, 0xc2a462, 0xdcc480], mt: 0xa88f6a, bush: 0x8a8a44, sun: 0xffeccc, hemiG: 0x957a48, river: 0x5a9cc0 },
  { sky: 0xf2d9a8, ground: 0xdcbf80, hill: [0xcfa86c, 0xd8b478, 0xc49c62, 0xe0bf86], mt: 0xb08a68, bush: 0x9a8a4e, sun: 0xffe4b8, hemiG: 0x9a7448 },
  { sky: 0xf0c0a0, ground: 0xcfae78, hill: [0xbf9a66, 0xc8a46e, 0xb48e5c, 0xd2ae78], mt: 0x987062, bush: 0x7a7a42, sun: 0xffd6a8, hemiG: 0x8a5e44, river: 0x5a9cc0 },
  // 4. sefer: Konya, Göller, Sultan Dağları, Tzivritze, Miryokefalon
  { sky: 0xe6d6b8, ground: 0xc8b080, hill: [0xb89a6a, 0xc4a674, 0xae9060, 0xcab07e], mt: 0x8f7a68, bush: 0x8a6e3a, sun: 0xffeccc, hemiG: 0x8a6a44 },
  { sky: 0xcfe3ec, ground: 0xb3b685, hill: [0x93a26c, 0xa2ac78, 0x86965f, 0xaeb482], mt: 0x7f8a96, bush: 0x5a7440, sun: 0xfff6ea, hemiG: 0x667a62, lake: 0x2f88b8 },
  { sky: 0xdde4ea, ground: 0xa9a27e, hill: [0x8f9278, 0x9a9c82, 0x84886e, 0xa4a48a], mt: 0x8a8c94, bush: 0x5f6e48, sun: 0xfff6ee, hemiG: 0x6a6e66, mtN: 46, cliff: 1 },
  { sky: 0xd8d8d0, ground: 0x9e9474, hill: [0x8f877a, 0x9a9184, 0x847c70, 0xa49a8c], mt: 0x77726a, bush: 0x5f6a48, sun: 0xfff0e0, hemiG: 0x6a645a, mtN: 52, cliff: 2 },
  { sky: 0xf0b890, ground: 0xc9a070, hill: [0xb88e60, 0xc29868, 0xae8458, 0xcca272], mt: 0x8a6a5a, bush: 0x7a6a3a, sun: 0xffd2a0, hemiG: 0x8a5a40, cliff: 1 },
  // 5. sefer: Antalya, Sinop, Alanya, Kervan Yolları, Suğdak
  { sky: 0xd8ecf4, ground: 0xd8c08a, hill: [0xb8a870, 0xc4b27a, 0xa89a66, 0xcabc88], mt: 0x9a9488, bush: 0x5f7a3e, sun: 0xfff6e8, hemiG: 0x7a7a5a, lake: 0x2a86c0, forest: 0.4 },
  { sky: 0xd0dce0, ground: 0x8fa868, hill: [0x6f9450, 0x7ea25c, 0x628a48, 0x8aac66], mt: 0x6a786a, bush: 0x3f6a32, sun: 0xfff4e4, hemiG: 0x4f6a40, lake: 0x2a5a80, forest: 1 },
  { sky: 0xe0eef4, ground: 0xc8a878, hill: [0xb89a6a, 0xc4a474, 0xae8e60, 0xcab07e], mt: 0x9a7a62, bush: 0x5a7a3a, sun: 0xfff6ea, hemiG: 0x7a6a50, lake: 0x2a90c8, cliff: 1 },
  { sky: 0xeedcb0, ground: 0xd4bc84, hill: [0xc8ae74, 0xd2b880, 0xbea468, 0xdac288], mt: 0xae9070, bush: 0x8a8a4a, sun: 0xfff0d0, hemiG: 0x957a4a },
  { sky: 0xd4e0e8, ground: 0xa8b47a, hill: [0x96a26a, 0xa4ae76, 0x8a9660, 0xb0b882], mt: 0x84888e, bush: 0x5a7040, sun: 0xfff4e6, hemiG: 0x6a7058, lake: 0x2a6a98, cliff: 0.5 },
  // 6. sefer: Söğüt, Sakarya, Bursa Ovası, İznik Yolu, Koyunhisar
  { sky: 0xdbe8d4, ground: 0x98b06a, hill: [0x7a9c56, 0x88a862, 0x6e904c, 0x94b06c], mt: 0x7a8070, bush: 0x46703a, sun: 0xfff6e2, hemiG: 0x56723e, forest: 0.6 },
  { sky: 0xd6e4d2, ground: 0x94ae6a, hill: [0x709850, 0x80a45c, 0x648c48, 0x8cae68], mt: 0x6f7c6e, bush: 0x3f6a32, sun: 0xfff4e0, hemiG: 0x52703c, forest: 1, river: 0x4d94bb },
  { sky: 0xd8e6ee, ground: 0x9cb46c, hill: [0x7a9e58, 0x88aa62, 0x6e924e, 0x94b06e], mt: 0x8a96a0, bush: 0x46703a, sun: 0xfff6ea, hemiG: 0x5a7448, mtN: 44, forest: 0.5 },
  { sky: 0xd0e4ec, ground: 0xb4b880, hill: [0x98a46c, 0xa6ae78, 0x8c9862, 0xb0b682], mt: 0x8a9096, bush: 0x5a7440, sun: 0xfff4e8, hemiG: 0x667a5a, lake: 0x3a86b0, forest: 0.4 },
  { sky: 0xf2c896, ground: 0xd2b06c, hill: [0xc49c5c, 0xceaa66, 0xb89052, 0xd6b272], mt: 0x9a7460, bush: 0x7d7a3e, sun: 0xffdcaa, hemiG: 0x8a603e },
  // 7. sefer: Bursa, Pelekanon, İznik ve İzmit, Gelibolu, Edirne
  { sky: 0xd8e6ee, ground: 0x9cb46c, hill: [0x7a9e58, 0x88aa62, 0x6e924e, 0x94b06e], mt: 0x8a96a0, bush: 0x46703a, sun: 0xfff6ea, hemiG: 0x5a7448, mtN: 40, forest: 0.7 },
  { sky: 0xd2e6ee, ground: 0xc4be8c, hill: [0xa8b07a, 0xb4b884, 0x9aa46c, 0xbebe8e], mt: 0x8a919a, bush: 0x5f7a42, sun: 0xfff6ea, hemiG: 0x6a7a62, lake: 0x2a74a8 },
  { sky: 0xcfe2ea, ground: 0xa8b47c, hill: [0x8a9e66, 0x98a872, 0x7e925c, 0xa4ae7c], mt: 0x7f8a92, bush: 0x4f7040, sun: 0xfff4e8, hemiG: 0x5e7254, lake: 0x3580b0, forest: 0.8 },
  { sky: 0xd4e6ee, ground: 0xc8bc88, hill: [0xb0a874, 0xbcb27e, 0xa49c6a, 0xc4b888], mt: 0x8e8a86, bush: 0x6a7a44, sun: 0xfff6ea, hemiG: 0x707a5a, lake: 0x2a78b0, cliff: 0.5 },
  { sky: 0xe6e2c4, ground: 0xc4b87c, hill: [0xb0a46a, 0xbcae74, 0xa49860, 0xc4b67e], mt: 0x9a907a, bush: 0x6a7a40, sun: 0xfff2d8, hemiG: 0x7a7248, river: 0x5a9cc0 },
  // 8. sefer: Trakya, Balkan Dağları, Makedonya, Sırp Toprakları, Kosova
  { sky: 0xeee2bc, ground: 0xcab878, hill: [0xbaa868, 0xc6b272, 0xae9c60, 0xceba7c], mt: 0x9e8e72, bush: 0x7a7a40, sun: 0xfff0d0, hemiG: 0x857448, river: 0x5a9cc0 },
  { sky: 0xd6e2ea, ground: 0x8ea46c, hill: [0x6e8c56, 0x7c9860, 0x62804e, 0x88a26a], mt: 0x7a8088, bush: 0x3f6036, sun: 0xfff4e8, hemiG: 0x56684a, mtN: 52, cliff: 1, forest: 0.8 },
  { sky: 0xd2e4ec, ground: 0xa4ae7a, hill: [0x8a9a66, 0x98a672, 0x7e8e5c, 0xa2ac7c], mt: 0x84888e, bush: 0x56703e, sun: 0xfff4e8, hemiG: 0x667058, lake: 0x2f7fb0, mtN: 40 },
  { sky: 0xd8e4d4, ground: 0x92ac68, hill: [0x709850, 0x7ea45c, 0x648c48, 0x8aae66], mt: 0x6f7c6e, bush: 0x3f6a32, sun: 0xfff4e0, hemiG: 0x52703c, forest: 0.9, river: 0x4d94bb },
  { sky: 0xf0bf92, ground: 0xc8a46c, hill: [0xb8925c, 0xc29c66, 0xae8854, 0xcca670], mt: 0x8e6e5c, bush: 0x7a6e3a, sun: 0xffd4a0, hemiG: 0x8a5c40 },
  // 9. sefer: Tuna Boyu, Eflak, Haçlı Ordusu, Niğbolu Kuşatması, Niğbolu Meydanı
  { sky: 0xd6e4e8, ground: 0xa8b07c, hill: [0x8e9e68, 0x9caa74, 0x82925e, 0xa6ae7e], mt: 0x84888a, bush: 0x56703e, sun: 0xfff4e8, hemiG: 0x667058, lake: 0x4a8ab0 },
  { sky: 0xcfdcd0, ground: 0x7a9658, hill: [0x5e8044, 0x6c8c4e, 0x547840, 0x789652], mt: 0x667060, bush: 0x34582c, sun: 0xfff0dc, hemiG: 0x4a6038, forest: 1.2, river: 0x4a7a90 },
  { sky: 0xe4e0c8, ground: 0xbcb27a, hill: [0xa8a068, 0xb4aa72, 0x9c9460, 0xbcb27c], mt: 0x948a78, bush: 0x6a7240, sun: 0xfff2dc, hemiG: 0x787048 },
  { sky: 0xd8e2e6, ground: 0xb0aa7e, hill: [0x9a9a6c, 0xa6a476, 0x8e8e62, 0xaeac80], mt: 0x868684, bush: 0x5e6c42, sun: 0xfff2e4, hemiG: 0x6c6a54, river: 0x4d8cb0, cliff: 0.5 },
  { sky: 0xf2c48e, ground: 0xceaa6a, hill: [0xbe965a, 0xc8a064, 0xb28a50, 0xd0aa6e], mt: 0x94705a, bush: 0x7a6e3a, sun: 0xffd6a2, hemiG: 0x8a5e3e },
  // 10. sefer: İzladi (kış), Barış Bozuluyor (güz), Boğazlar, Karadeniz Kıyısı, Varna
  { sky: 0xe6edf4, ground: 0xeef2f6, hill: [0xdde4ec, 0xe6ecf2, 0xd2dae4, 0xeaeff4], mt: 0xc8d0dc, bush: 0x5a6a5a, sun: 0xf6f8ff, hemiG: 0xb8c2cc, mtN: 50, forest: 0.7 },
  { sky: 0xe8d8b8, ground: 0xc0a070, hill: [0xb08a58, 0xbc9662, 0xa47e4e, 0xc49e6a], mt: 0x8a7462, bush: 0x9a6a2a, sun: 0xffe8c4, hemiG: 0x8a6440, forest: 0.6 },
  { sky: 0xd2e6ee, ground: 0xc4be8c, hill: [0xa8b07a, 0xb4b884, 0x9aa46c, 0xbebe8e], mt: 0x8a919a, bush: 0x5f7a42, sun: 0xfff6ea, hemiG: 0x6a7a62, lake: 0x2a70a8, cliff: 0.4 },
  { sky: 0xd4e2ea, ground: 0xb8b47e, hill: [0x9ea46c, 0xaaae78, 0x929a62, 0xb2b482], mt: 0x868c92, bush: 0x5a7040, sun: 0xfff4e8, hemiG: 0x687058, lake: 0x2a6aa0 },
  { sky: 0xeeb08a, ground: 0xc29a6a, hill: [0xb08a5c, 0xba9466, 0xa48052, 0xc29c6e], mt: 0x86665a, bush: 0x6a5e36, sun: 0xffcc98, hemiG: 0x84563c, lake: 0x2a6098 },
  // 11. sefer: Boğazkesen, Şahi Toplar, Kara Surları, Haliç, Son Hücum
  { sky: 0xd4e8f0, ground: 0xa8b47e, hill: [0x8aa26a, 0x98ac74, 0x7e9660, 0xa4b27e], mt: 0x84909a, bush: 0x4f7040, sun: 0xfff6ea, hemiG: 0x627a5a, lake: 0x2a78b8, forest: 0.5 },
  { sky: 0xe6e0c8, ground: 0xbcb07a, hill: [0xaaa06a, 0xb6aa74, 0x9e9460, 0xbeb27e], mt: 0x948a7a, bush: 0x6a7240, sun: 0xfff2dc, hemiG: 0x787048, sur: 0.6 },
  { sky: 0xe2d8c4, ground: 0xb8a67a, hill: [0xa8966a, 0xb2a074, 0x9c8a60, 0xbaa87e], mt: 0x8e8478, bush: 0x6a6a40, sun: 0xfff0dc, hemiG: 0x76684a, sur: 1 },
  { sky: 0xd2e4ee, ground: 0xb0b07e, hill: [0x94a06c, 0xa2aa76, 0x889462, 0xaab082], mt: 0x868e96, bush: 0x56703e, sun: 0xfff4e8, hemiG: 0x667058, lake: 0x2a6aa8, sur: 0.7 },
  { sky: 0xf2c08e, ground: 0xc8a46a, hill: [0xb8945a, 0xc29e64, 0xac8852, 0xcaa66e], mt: 0x907060, bush: 0x76683a, sun: 0xffd2a0, hemiG: 0x8a5c3e, sur: 1 },
  // 12. sefer: Semendire, Mora, Trabzon, Bosna, Eğriboz ve Otranto
  { sky: 0xd6e4e8, ground: 0xa4ae7a, hill: [0x8a9c66, 0x98a872, 0x7e905c, 0xa2ac7c], mt: 0x84888a, bush: 0x56703e, sun: 0xfff4e8, hemiG: 0x667058, lake: 0x4a8ab0 },
  { sky: 0xe4e8e0, ground: 0xc4b07a, hill: [0xb49c66, 0xbea670, 0xa8905c, 0xc6ae7a], mt: 0x9a8a78, bush: 0x6a7a3a, sun: 0xfff2dc, hemiG: 0x7a6e48, mtN: 44, cliff: 0.8 },
  { sky: 0xd0dcd8, ground: 0x84a462, hill: [0x648a4a, 0x729654, 0x588042, 0x7e9e5a], mt: 0x667468, bush: 0x34602e, sun: 0xfff0e0, hemiG: 0x4a6440, lake: 0x2a5a80, forest: 1.2, mtN: 48 },
  { sky: 0xd4e0dc, ground: 0x8aa666, hill: [0x6a8e4e, 0x789a58, 0x5e8446, 0x84a260], mt: 0x6e7a70, bush: 0x3a6230, sun: 0xfff2e2, hemiG: 0x4e6842, forest: 1, river: 0x4a8aa8, cliff: 0.5 },
  { sky: 0xd8ecf4, ground: 0xd0bc88, hill: [0xb8a670, 0xc4b07a, 0xac9a66, 0xccb886], mt: 0x9a948a, bush: 0x5f7a3e, sun: 0xfff6ea, hemiG: 0x7a7a5a, lake: 0x2a8ac4 },
  // 13. sefer: Sava Kıyısı, Belgrad, Ege Yolu, Rodos Surları, Rodos
  { sky: 0xd6e4e0, ground: 0x9cae72, hill: [0x7e9a5c, 0x8ca666, 0x728e52, 0x96aa6e], mt: 0x7a8278, bush: 0x46683a, sun: 0xfff4e4, hemiG: 0x5a7048, river: 0x4d8cb0, forest: 0.5 },
  { sky: 0xe0dcc8, ground: 0xb4a87a, hill: [0xa29a6c, 0xae9f74, 0x968c60, 0xb4a87e], mt: 0x8a8478, bush: 0x626a40, sun: 0xfff0dc, hemiG: 0x726a4c, river: 0x4a86a8, sur: 0.6 },
  { sky: 0xd4ecf6, ground: 0xd4be88, hill: [0xbaa46e, 0xc6b078, 0xae9864, 0xcebc84], mt: 0x9e9688, bush: 0x6a7a3e, sun: 0xfff6ea, hemiG: 0x7e7a5a, lake: 0x2a90cc, cliff: 0.4 },
  { sky: 0xdcecf2, ground: 0xc8b484, hill: [0xb29c6c, 0xbea676, 0xa69062, 0xc4ac80], mt: 0x948a7e, bush: 0x667a3e, sun: 0xfff4e6, hemiG: 0x7a7258, lake: 0x2a88c4, sur: 1 },
  { sky: 0xe8c8a8, ground: 0xc0a478, hill: [0xae9068, 0xb89a70, 0xa28660, 0xc0a27a], mt: 0x8c7464, bush: 0x6a6a3a, sun: 0xffe0c0, hemiG: 0x806448, lake: 0x2a70a8, sur: 0.8 },
  // 14. sefer: Tuna Boyunca, Drava Köprüsü, Macar Ordugâhı, Mohaç Ovası, Mohaç
  { sky: 0xd6e4e8, ground: 0xa8b07c, hill: [0x8e9e68, 0x9caa74, 0x82925e, 0xa6ae7e], mt: 0x84888a, bush: 0x56703e, sun: 0xfff4e8, hemiG: 0x667058, lake: 0x4a8ab0, forest: 0.4 },
  { sky: 0xd4e0d4, ground: 0x8ea66a, hill: [0x6e8e52, 0x7c9a5c, 0x62844a, 0x88a264], mt: 0x6e7a6e, bush: 0x3e6634, sun: 0xfff2e2, hemiG: 0x50683e, river: 0x4a86a0, forest: 0.8 },
  { sky: 0xece2bc, ground: 0xc8b676, hill: [0xb8a666, 0xc4b070, 0xac9a5e, 0xccb87a], mt: 0x9c8e70, bush: 0x787a40, sun: 0xfff0d0, hemiG: 0x847446 },
  { sky: 0xeee4c0, ground: 0xb8b474, hill: [0xa4a466, 0xb0ae70, 0x98985e, 0xb8b47a], mt: 0x908c70, bush: 0x667a3c, sun: 0xfff2d6, hemiG: 0x7a7646, river: 0x5a8a90 },
  { sky: 0xf0b88e, ground: 0xc4a068, hill: [0xb48e58, 0xbe9862, 0xa88450, 0xc6a06c], mt: 0x8c6a58, bush: 0x6e6438, sun: 0xffd0a0, hemiG: 0x86583c, river: 0x4a7088 },
  // 15. sefer: Viyana Yolu (güz), Güns, Slavonya, Peşte, Budin
  { sky: 0xe6d6b8, ground: 0xb89c6a, hill: [0xa88a5a, 0xb49464, 0x9c7e52, 0xbc9a6c], mt: 0x8a7462, bush: 0x9a6a2a, sun: 0xffe6c0, hemiG: 0x8a6440, forest: 0.7 },
  { sky: 0xd8e2e4, ground: 0x96a26c, hill: [0x7a8c58, 0x889862, 0x6e8050, 0x929e6a], mt: 0x7a8088, bush: 0x46603a, sun: 0xfff2e4, hemiG: 0x5a6a4a, mtN: 46, forest: 0.9, cliff: 0.4 },
  { sky: 0xd6e2d6, ground: 0x8aa466, hill: [0x6a8c4e, 0x789858, 0x5e8246, 0x84a060], mt: 0x6c786e, bush: 0x3a6230, sun: 0xfff2e2, hemiG: 0x4e6842, forest: 1.1, river: 0x4a88a8 },
  { sky: 0xe2e0cc, ground: 0xb8ae7c, hill: [0xa69e6c, 0xb2a876, 0x9a9262, 0xbaae80], mt: 0x8e887a, bush: 0x626c40, sun: 0xfff2de, hemiG: 0x746c4c, river: 0x4a86b0 },
  { sky: 0xf2c494, ground: 0xc8a66c, hill: [0xb8965c, 0xc2a066, 0xac8a54, 0xcaa870], mt: 0x92725e, bush: 0x76683a, sun: 0xffd4a4, hemiG: 0x8a5e40, river: 0x4a7aa0, sur: 0.8 }
];
// 16–22. seferler: önceki paletlerden türetilir (her bölümde gün saati / hava / mevsim ayrıca değişir: MOODS)
const BATAKLIK = { sky: 0xd2dcd4, ground: 0x7e9a64, hill: [0x6a8a52, 0x76945a, 0x5e7e4a, 0x82a062], mt: 0x6a746c, bush: 0x3e5e34, sun: 0xfff0e0, hemiG: 0x4a6040, lake: 0x4a6a5e, forest: 0.6, river: 0x4a6a5e };
[[60], [66], [-1], [61], [69, { sur: 0.8 }],                       // Zigetvar
 [62], [13, { sur: 0.7 }], [56, { lake: 0x2a8ac4 }], [63], [64],     // Kıbrıs
 [65], [71, { sur: 0.5 }], [-1], [68], [69],                        // Haçova
 [62, { cliff: 0.6 }], [56], [63], [62], [64],                       // Girit
 [73], [61], [67], [18, { river: 0x4a86a8 }], [19],                  // Uyvar ve Kamaniçe
 [45], [46], [48, { river: 0x4a86a8 }], [47], [49],                  // Prut
 [30], [2], [4],                                                     // Malazgirt'e Dönüş
 [56], [63], [56, { cliff: 1 }], [59], [64],                         // Mora
 [60], [71], [61], [65], [61, { sur: 0.8 }],                         // Belgrad
 [65], [71], [67], [-1, { mood: 'gece' }], [69],                     // Şebeş
 [23], [20], [63, { lake: 0x2a8ac4 }], [22], [4, { sur: 0.8 }],      // Akka
 [45], [40], [42], [43, { sur: 0.6 }], [44],                         // Silistre
 [42], [68], [41], [43], [45],                                       // Plevne
 [56], [42], [18], [68], [19],                                       // Dömeke
 [30], [50], [54]                                                    // Fetih Yolu
].forEach(([k, o]) => THEMES.push(Object.assign({}, k < 0 ? BATAKLIK : THEMES[k], o || {})));
// 31–40. seferler (1911–1923): çöl, Trakya, Gelibolu, Mezopotamya, karlı doğu, Anadolu bozkırı, Ege
{
  const COL = { sky: 0xf0dcae, ground: 0xe2c286, hill: [0xd8b474, 0xcfa866, 0xe2c48a, 0xc89e5e], mt: 0xc4a070, bush: 0x9a8a4a, sun: 0xfff2d4, hemiG: 0xa4825a, mtN: 14 };
  const TRAKYA = { sky: 0xd8e4d8, ground: 0x9cb070, hill: [0x82985a, 0x90a664, 0x768c52, 0x9cae6e], mt: 0x7a8278, bush: 0x4e6a38, sun: 0xfff2e2, hemiG: 0x5a7046 };
  const GELIBOLU = { sky: 0xd6e6ee, ground: 0xb8aa7a, hill: [0xa49a6a, 0xb0a474, 0x988e60, 0xbcae80], mt: 0x8a8678, bush: 0x5a6a3a, sun: 0xfff4e6, hemiG: 0x747050, lake: 0x2a7ab4, cliff: 0.6 };
  const MEZO = { sky: 0xf0dcb4, ground: 0xd8bc84, hill: [0xccac70, 0xc4a266, 0xd6b87e, 0xbc9a5e], mt: 0xb89a70, bush: 0x7a8a46, sun: 0xfff0d0, hemiG: 0x9a7e56, river: 0x6a8a8a, mtN: 12 };
  const KARLI = { sky: 0xe6edf4, ground: 0xeef2f6, hill: [0xdde4ec, 0xe6ecf2, 0xd2dae4, 0xeaeff4], mt: 0xc8d0dc, bush: 0x5a6a5a, sun: 0xf6f8ff, hemiG: 0xb8c2cc, mtN: 50, forest: 0.7 };
  const BOZKIR = { sky: 0xeadcb8, ground: 0xd2b47a, hill: [0xc4a46a, 0xccac72, 0xb89a60, 0xd2b47e], mt: 0xa48a6a, bush: 0x8a8448, sun: 0xfff0d4, hemiG: 0x92784e };   // yaz: yağmur, kar yok
  const YAYLA = { sky: 0xdde2d6, ground: 0xbcb48a, hill: [0xaaa27a, 0xb4ac82, 0x9e9670, 0xc0b88c], mt: 0x8e8a7c, bush: 0x6a7448, sun: 0xfff2e0, hemiG: 0x7a7656 };
  const EGE = { sky: 0xd8e8ee, ground: 0xaab27a, hill: [0x8e9e62, 0x9ca86c, 0x82925a, 0xa6ae76], mt: 0x84887e, bush: 0x56703a, sun: 0xfff4e4, hemiG: 0x667050, forest: 0.3 };
  [[COL, { lake: 0x2a8ac4 }], [COL, { lake: 0x2a90cc }], [COL, { ground: 0xd8bc84, bush: 0x6a7a3e, cliff: 0.5, mtN: 30 }], [COL, {}], [COL, { lake: 0x2a8ac4, mood: 'sabah' }],      // Trablusgarp
   [TRAKYA, { lake: 0x3a86b0, mood: 'guz' }], [TRAKYA, { mood: 'kis', sur: 0.8 }], [TRAKYA, {}], [TRAKYA, { river: 0x4a86a8 }], [TRAKYA, { river: 0x4a86a8, sur: 1 }],  // Edirne
   [GELIBOLU, { sur: 0.5 }], [GELIBOLU, {}], [GELIBOLU, { cliff: 1 }], [GELIBOLU, { cliff: 0.9, mtN: 40 }], [GELIBOLU, { lake: 0x2a86c0 }],                              // Çanakkale
   [MEZO, { lake: 0x4a6a5e }], [MEZO, { sur: 0.4 }], [MEZO, {}], [MEZO, { lake: 0x4a6a5e }], [MEZO, { mood: 'sabah' }],                                                // Kut'ül Amare
   [KARLI, { forest: 0.3 }], [KARLI, { forest: 1.2 }], [KARLI, { cliff: 0.4 }], [KARLI, { sur: 0.8, cliff: 0.5 }], [KARLI, { forest: 0.2, river: 0x6a8aa8 }],        // Doğu Cephesi
   [KARLI, { forest: 0.9, mtN: 36 }], [KARLI, { forest: 0.8, mtN: 36 }], [YAYLA, { river: 0x4a86a8, mood: 'bulut' }], [YAYLA, { cliff: 0.6 }], [YAYLA, { mood: 'bahar' }],   // İnönü
   [BOZKIR, {}], [BOZKIR, {}], [BOZKIR, { cliff: 0.4 }], [BOZKIR, { mtN: 34 }], [BOZKIR, { river: 0x4a86a8 }],                                                       // Sakarya
   [BOZKIR, { mood: 'gece' }], [BOZKIR, { mood: 'sabah', mtN: 34 }], [BOZKIR, { sur: 0.6 }], [BOZKIR, { cliff: 0.4 }], [YAYLA, {}],                                    // Büyük Taarruz
   [EGE, {}], [EGE, { river: 0x4a86a8 }], [EGE, { cliff: 0.4 }], [EGE, { cliff: 0.6, forest: 0.6 }], [EGE, { lake: 0x2a88c4, sur: 0.6 }],                              // İzmir Yolu
   [BOZKIR, { mood: 'ikindi' }], [YAYLA, { sur: 0.7, mood: 'aksam' }]                                                                                                // 1923
  ].forEach(([b, o]) => THEMES.push(Object.assign({}, b, o)));
}

/* geometri yardımcıları: renkli parçaları tek geometriye birleştir (az çizim çağrısı) */
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function Mx(x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) { return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone().setFromEuler(_e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); }
function P(geo, color, m, leg) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); const n = g.attributes.position.count, c = new Float32Array(n * 3), col = new THREE.Color(color);
  const py = g.attributes.position.array;
  // 2.2: tepe ışığı / ayak gölgesi (ortam kapanması): yere yakın köşeler koyu, üst kısımlar aydınlık; hacim hissi verir, ek çizim maliyeti yok
  for (let i = 0; i < n; i++) { const f = 0.66 + 0.34 * Math.min(1, Math.max(0, py[i * 3 + 1] / 1.5)); c[i * 3] = col.r * f; c[i * 3 + 1] = col.g * f; c[i * 3 + 2] = col.b * f; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const lg = new Float32Array(n * 4); if (leg) for (let i = 0; i < n; i++) lg.set(leg, i * 4); g.setAttribute('leg', new THREE.BufferAttribute(lg, 4));
  return g;
}
function merge(parts) {
  let n = 0; parts.forEach(p => n += p.attributes.position.count);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), lg = new Float32Array(n * 4); let o = 0;
  parts.forEach(p => { pos.set(p.attributes.position.array, o * 3); nor.set(p.attributes.normal.array, o * 3); col.set(p.attributes.color.array, o * 3); lg.set(p.attributes.leg.array, o * 4); o += p.attributes.position.count; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('leg', new THREE.BufferAttribute(lg, 4)); g.computeBoundingSphere(); return g;
}
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d), CYL = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s), SPH = (r, a, b) => new THREE.SphereGeometry(r, a, b), CONE = (r, h, s) => new THREE.ConeGeometry(r, h, s);

/* ================= MODELLER (2.2: yuvarlak gövdeler, sarıklı miğfer, gerçek at, yürüyen bacaklar) =================
 * Bütün askerler tek "insan" gövdesinden, bütün atlılar tek "at" gövdesinden kurulur; renk, miğfer, zırh, kalkan ve silah seçenektir.
 * Bacak köşelerine "leg" niteliği yazılır (genlik, evre, kalça yüksekliği, kalça z); gölgelendirici bacakları kalçadan sallar:
 * yayalar yürür, atlar dörtnala koşar. Her örneğin evresi konumundan gelir (aynı adımı atmazlar). Çizim maliyeti değişmez. */
const _B = new THREE.Matrix4();
function Pb(geo, color, m, leg) { return P(geo, color, _B.clone().multiply(m), leg); }
const CYLo = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n, 1, true);   // kapaksız silindir (görünmeyen kapaklar çizilmez)
const LATHE = (pts, seg) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const KAFTAN_ETEK = LATHE([[.04, .34], [.235, .36], [.2, .52], [.175, .68], [.2, .85], [.13, .95], [.02, .97]], 7);
const KAFTAN_KISA = LATHE([[.04, .44], [.2, .45], [.18, .58], [.17, .7], [.2, .85], [.13, .95], [.02, .97]], 7);
const MIG_KUBBE = LATHE([[.13, 0], [.125, .07], [.09, .15], [.035, .19], [0, .2]], 7);
const MIG_SIVRI = LATHE([[.132, 0], [.125, .07], [.09, .14], [.04, .18], [.01, .22], [0, .26]], 7);   // akıncı börk-miğferi: yuvarlak gövde, kısa uç
const MIG_KONI = LATHE([[.13, 0], [.1, .1], [.05, .2], [0, .27]], 7);
function insan(o, B) {
  o = Object.assign({ ten: 0xe2b68c, kaftan: ARMY1, kaftanD: null, pantolon: 0x4a3424, cizme: 0x2a1c14, kusak: ARMY2, mig: 'akinci', migRenk: 0x9aa6b2, sarik: 0xeee2c8, sorguc: 0xc8303a,
    zirh: null, kalkan: null, silah: 'yay', sakal: 0x2a1a12, pelerin: null, sadak: false, canta: null, kisa: false, oturan: false }, o);
  _B.copy(B || new THREE.Matrix4()); const kD = o.kaftanD || dk(o.kaftan, .72), p = [];
  if (o.oturan) {   // at sırtında: uyluk öne, baldır atın yanından aşağı
    [-1, 1].forEach(s => { p.push(Pb(CYLo(.07, .065, .3, 5), o.pantolon, Mx(s * .15, .4, -.1, 1, 1, 1, Math.PI / 2 - .2, 0, 0)));
      p.push(Pb(CYLo(.06, .055, .34, 5), o.cizme, Mx(s * .22, .18, -.2, 1, 1, 1, .15, 0, s * -.15))); });
  } else {
    [[-1, 0], [1, Math.PI]].forEach(([s, ph]) => { const L = [1, ph, .44, 0];
      p.push(Pb(CYLo(.075, .06, .3, 5), o.pantolon, Mx(s * .085, .29, 0), L));
      p.push(Pb(CYLo(.062, .07, .16, 5), o.cizme, Mx(s * .085, .08, 0), L));
      p.push(Pb(BOX(.1, .05, .17), o.cizme, Mx(s * .085, .025, -.04), L)); });
  }
  p.push(Pb(o.kisa ? KAFTAN_KISA : KAFTAN_ETEK, o.kaftan, Mx(0, 0, 0)));
  p.push(Pb(CYLo(.192, .192, .06, 7), o.kusak, Mx(0, .63, 0)));
  if (o.zirh) { p.push(Pb(CYLo(.2, .19, .24, 7), o.zirh, Mx(0, .78, 0))); p.push(Pb(SPH(.09, 5, 3), o.zirh, Mx(-.2, .87, 0, 1, .8, 1))); p.push(Pb(SPH(.09, 5, 3), o.zirh, Mx(.2, .87, 0, 1, .8, 1))); }
  else [-1, 1].forEach(s => p.push(Pb(SPH(.08, 5, 3), kD, Mx(s * .2, .87, 0, 1, .85, 1))));
  if (o.pelerin) p.push(Pb(new THREE.CylinderGeometry(.21, .3, .62, 5, 1, true, -1.15, 2.3), o.pelerin, Mx(0, .6, .02)));
  // kollar: sol kol öne (yay, kalkan), sağ kol hafif öne (mızrak, kılıç)
  const kol = (s, a, len) => { const dy = -Math.cos(a), dz = -Math.sin(a), x = s * .22;
    p.push(Pb(CYLo(.055, .045, len, 5), kD, Mx(x, .87 + dy * len / 2, dz * len / 2, 1, 1, 1, a, 0, 0)));
    p.push(Pb(SPH(.045, 4, 3), o.ten, Mx(x, .87 + dy * len, dz * len))); return [x, .87 + dy * len, dz * len]; };
  const elL = kol(-1, o.silah === 'yay' ? 1.15 : o.silah === 'tufek' ? 1.0 : .6, .36), elR = kol(1, o.silah === 'tufek' ? .9 : .45, .36);
  p.push(Pb(CYLo(.055, .065, .08, 5), o.ten, Mx(0, .98, 0)));
  p.push(Pb(SPH(.115, 7, 5), o.ten, Mx(0, 1.08, 0)));
  if (o.sakal) p.push(Pb(SPH(.085, 5, 3), o.sakal, Mx(0, 1.02, -.055, 1, .9, .8)));
  // başlık
  const hy = 1.12, mr = o.migRenk;
  if (o.mig === 'akinci') { p.push(Pb(new THREE.TorusGeometry(.115, .042, 4, 8), o.sarik, Mx(0, hy + .01, 0, 1, 1, 1, Math.PI / 2, 0, 0))); p.push(Pb(MIG_SIVRI, mr, Mx(0, hy + .01, 0)));
    p.push(Pb(SPH(.025, 3, 2), ARMY2, Mx(0, hy + .27, 0))); p.push(Pb(CONE(.03, .2, 4), o.sorguc, Mx(0, hy + .32, .06, 1, 1, 1, .5, 0, 0))); }
  else if (o.mig === 'kubbe') { p.push(Pb(MIG_KUBBE, mr, Mx(0, hy - .02, 0))); if (o.tuy) p.push(Pb(BOX(.03, .1, .26), o.tuy, Mx(0, hy + .2, 0))); }
  else if (o.mig === 'koni') { p.push(Pb(MIG_KONI, mr, Mx(0, hy - .01, 0))); p.push(Pb(BOX(.025, .12, .025), mr, Mx(0, hy - .04, -.125))); }
  else if (o.mig === 'kova') { p.push(Pb(CYL(.135, .13, .26, 8), mr, Mx(0, hy + .06, 0))); p.push(Pb(BOX(.2, .025, .02), 0x1a1a1a, Mx(0, hy + .06, -.13))); }
  else if (o.mig === 'sapka') { p.push(Pb(CYL(.2, .2, .025, 10), mr, Mx(0, hy + .02, 0))); p.push(Pb(LATHE([[.12, 0], [.12, .08], [.09, .13], [0, .14]], 8), mr, Mx(0, hy + .02, 0))); }
  else if (o.mig === 'kep') { p.push(Pb(LATHE([[.125, 0], [.125, .07], [.1, .11], [0, .12]], 8), mr, Mx(0, hy - .01, 0))); p.push(Pb(BOX(.18, .02, .09), dk(mr, .7), Mx(0, hy, -.12))); }
  else if (o.mig === 'alp') { p.push(Pb(new THREE.TorusGeometry(.115, .045, 4, 8), o.sarik, Mx(0, hy + .01, 0, 1, 1, 1, Math.PI / 2, 0, 0))); p.push(Pb(MIG_SIVRI, mr, Mx(0, hy + .01, 0, 1.05, 1.15, 1.05)));
    p.push(Pb(CYLo(.02, .03, .1, 5), mr, Mx(0, hy + .32, 0))); p.push(Pb(CONE(.05, .5, 5), o.sorguc, Mx(0, hy + .5, .12, 1, 1, 1, .55, 0, 0))); p.push(Pb(SPH(.03, 4, 3), 0xc8303a, Mx(0, hy + .1, -.13))); }
  else if (o.mig === 'tac') { p.push(Pb(MIG_KUBBE, 0x8a949e, Mx(0, hy - .02, 0))); p.push(Pb(CYLo(.14, .135, .09, 8), mr, Mx(0, hy + .05, 0)));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.push(Pb(CONE(.025, .09, 3), mr, Mx(Math.sin(a) * .135, hy + .13, Math.cos(a) * .135))); }
    p.push(Pb(SPH(.025, 4, 3), 0xc8303a, Mx(0, hy + .05, -.14))); p.push(Pb(SPH(.03, 4, 3), mr, Mx(0, hy + .2, 0))); }
  else if (o.mig === 'kalpak') { p.push(Pb(CYL(.13, .125, .2, 8), mr, Mx(0, hy + .07, 0))); }
  else p.push(Pb(LATHE([[.125, 0], [.12, .06], [.08, .12], [0, .14]], 8), mr, Mx(0, hy - .02, 0)));   // börk / takke
  // sırt
  if (o.sadak) { p.push(Pb(CYLo(.05, .045, .4, 5), 0x7a4a24, Mx(.09, .82, .2, 1, 1, 1, .3, 0, 0))); [-.02, .02].forEach(x => p.push(Pb(BOX(.025, .1, .03), 0xf2efe6, Mx(.09 + x, 1.04, .27, 1, 1, 1, .3, 0, 0)))); }
  if (o.canta) p.push(Pb(BOX(.26, .26, .12), o.canta, Mx(0, .8, .19)));
  // kalkan
  const k = o.kalkan;
  if (k) { if (k.tip === 'yuvarlak') { p.push(Pb(CYL(.2, .2, .035, 9), k.renk, Mx(elL[0] - .04, elL[1] + .06, elL[2] - .05, 1, 1, 1, Math.PI / 2, 0, 0))); p.push(Pb(SPH(.05, 4, 3), k.arma || ARMY2, Mx(elL[0] - .04, elL[1] + .06, elL[2] - .08))); }
    else { const w = k.tip === 'dortgen' ? .5 : .32, h = k.tip === 'dortgen' ? .72 : .52; p.push(Pb(BOX(w, h, .04), k.renk, Mx(elL[0] + .02, elL[1] + .02, elL[2] - .06)));
      if (k.arma) { p.push(Pb(BOX(w * .8, .05, .045), k.arma, Mx(elL[0] + .02, elL[1] + .08, elL[2] - .07))); p.push(Pb(BOX(.05, h * .8, .045), k.arma, Mx(elL[0] + .02, elL[1] + .02, elL[2] - .07))); } } }
  // silah
  const s = o.silah;
  if (s === 'yay') { p.push(Pb(new THREE.TorusGeometry(.3, .018, 3, 8, Math.PI), 0x6b3e1f, Mx(elL[0], elL[1], elL[2] + .28, 1, 1, 1, 0, Math.PI / 2, -Math.PI / 2))); p.push(Pb(BOX(.01, .6, .01), 0xf2efe6, Mx(elL[0], elL[1], elL[2] + .28)));
    p.push(Pb(BOX(.03, .05, .4), 0xb8c2cc, Mx(.24, .46, .02, 1, 1, 1, .5, 0, 0))); }
  else if (s === 'mizrak') { p.push(Pb(CYL(.018, .018, 1.7, 4), 0x6b4a2b, Mx(elR[0], elR[1] + .45, elR[2]))); p.push(Pb(CONE(.035, .16, 4), 0xd5dbe0, Mx(elR[0], elR[1] + 1.38, elR[2]))); }
  else if (s === 'balta') { p.push(Pb(CYL(.02, .02, 1.2, 4), 0x5b3a1e, Mx(elR[0], elR[1] + .3, elR[2]))); p.push(Pb(BOX(.04, .26, .3), 0xb9c2cc, Mx(elR[0], elR[1] + .82, elR[2] - .12))); }
  else if (s === 'kilic') p.push(Pb(BOX(.03, .5, .05), 0xd5dbe0, Mx(elR[0], elR[1] + .25, elR[2] - .05, 1, 1, 1, -.3, 0, 0)));
  else if (s === 'tufek') { p.push(Pb(CYL(.022, .03, .95, 5), 0x3a3a40, Mx(0, elL[1] + .05, -.2, 1, 1, 1, Math.PI / 2 - .25, 0, 0))); p.push(Pb(BOX(.06, .1, .32), 0x5b3a1e, Mx(.05, elR[1] + .02, elR[2] + .05, 1, 1, 1, -.25, 0, 0))); }
  else if (s === 'arbalet') { p.push(Pb(BOX(.07, .07, .55), 0x5b3a1e, Mx(0, elL[1] + .04, -.25))); p.push(Pb(BOX(.6, .035, .04), 0x3a2a1a, Mx(0, elL[1] + .06, -.48))); }
  return p;
}
// at: oval gövde, göğüs ve sağrı, kıvrık boyun, yele, kuyruk, mafsallı bacaklar (dörtnala)
function at(o) {
  o = Object.assign({ renk: 0x6a3a1e, bacak: null, yele: 0x1e140e, ortu: null, kenar: 0xe3a92b, zirh: null, toynak: 0x241812 }, o);
  _B.identity(); const c = o.renk, cb = o.bacak || dk(c, .82), p = [];
  p.push(Pb(SPH(1, 8, 6), c, Mx(0, 1.0, 0, .25, .27, .56)));
  p.push(Pb(SPH(1, 7, 5), c, Mx(0, .99, -.36, .23, .27, .25)));
  p.push(Pb(SPH(1, 7, 5), c, Mx(0, 1.03, .36, .245, .26, .27)));
  const a = -.78, nd = [0, Math.cos(a), Math.sin(a)], nb = [0, 1.08, -.46], nc = [0, nb[1] + nd[1] * .29, nb[2] + nd[2] * .29];
  p.push(Pb(CYLo(.1, .16, .58, 6), c, Mx(0, nc[1], nc[2], 1, 1, 1, a, 0, 0)));
  p.push(Pb(BOX(.04, .56, .07), o.yele, Mx(0, nc[1] + .06, nc[2] + .09, 1, 1, 1, a, 0, 0)));
  const poll = [0, nb[1] + nd[1] * .58, nb[2] + nd[2] * .58], ha = 1.16, hd = [0, -Math.cos(ha), -Math.sin(ha)];
  p.push(Pb(CYL(.1, .065, .38, 6), c, Mx(0, poll[1] + hd[1] * .19, poll[2] + hd[2] * .19, 1, 1, 1, ha, 0, 0)));
  p.push(Pb(SPH(.07, 5, 3), dk(c, .6), Mx(0, poll[1] + hd[1] * .38, poll[2] + hd[2] * .38)));   // burun
  [-1, 1].forEach(s => { p.push(Pb(CONE(.03, .11, 4), c, Mx(s * .045, poll[1] + .07, poll[2] + .03))); p.push(Pb(SPH(.018, 3, 2), 0x101010, Mx(s * .075, poll[1] - .05, poll[2] - .09))); });
  p.push(Pb(CONE(.09, .6, 5), o.yele, Mx(0, .86, .74, 1, 1, 1, 2.55, 0, 0)));
  // bacaklar: kalça .82; ön sol 0, ön sağ .6, arka sol π, arka sağ π+.6 (dörtnala)
  [[-1, -.38, 0], [1, -.38, .6], [-1, .38, Math.PI], [1, .38, Math.PI + .6]].forEach(([s, z, ph]) => { const L = [1, ph, .82, z], x = s * .13;
    p.push(Pb(CYLo(.08, .05, .38, 5), cb, Mx(x, .63, z), L));
    p.push(Pb(CYLo(.045, .04, .36, 5), cb, Mx(x, .27, z), L));
    p.push(Pb(CYL(.05, .058, .08, 5), o.toynak, Mx(x, .04, z), L)); });
  if (o.zirh) { p.push(Pb(new THREE.CylinderGeometry(.3, .3, 1.05, 8, 1, true), o.zirh, Mx(0, .98, 0, 1, 1, 1, Math.PI / 2, 0, 0))); p.push(Pb(BOX(.2, .22, .3), o.zirh, Mx(0, poll[1] - .08, poll[2] - .12, 1, 1, 1, -.4, 0, 0))); }
  if (o.ortu) { p.push(Pb(new THREE.CylinderGeometry(.285, .285, .74, 7, 1, true, -Math.PI * .55, Math.PI * 1.1), o.ortu, Mx(0, .98, .05, 1, 1, 1, Math.PI / 2, 0, 0)));
    p.push(Pb(new THREE.CylinderGeometry(.29, .29, .05, 7, 1, true, -Math.PI * .55, Math.PI * 1.1), o.kenar, Mx(0, .98, .42, 1, 1, 1, Math.PI / 2, 0, 0))); }
  p.push(Pb(BOX(.3, .08, .34), 0x3a2416, Mx(0, 1.27, .05)));                                     // eyer
  [-.06, .06].forEach(x => p.push(Pb(BOX(.012, .012, .5), 0x2a1a10, Mx(x, 1.36, -.5, 1, 1, 1, .45, 0, 0))));   // dizgin
  return p;
}
function atli(atO, biniciO) { const B = new THREE.Matrix4().makeTranslation(0, .82, .05); return [...at(atO), ...insan(Object.assign({ oturan: true }, biniciO), B)]; }

const akinciG = merge(insan({ sadak: true, pelerin: ARMY1D }));
// Altın Alp: altın pullu zırh, kızıl pelerin, uzun sorguçlu altın miğfer, altın kalkan, kılıç
const alpG = merge(insan({ kaftan: ARMY1, zirh: 0xe8b33a, pelerin: 0xb3202a, kusak: 0xe8b33a, mig: 'alp', migRenk: 0xf0c040, sorguc: 0xc8303a, kalkan: { tip: 'yuvarlak', renk: 0xe8b33a, arma: 0xc8303a }, silah: 'kilic', cizme: 0x6a1a14 }));
// Rakip komutan (bölüm sonu alpı): kendi renginde pelerin, taçlı miğfer, altın zırh; tüfek çağında şapkalı, cumhuriyet öncesi son yıllarda kepli subay
const TUFEK_CAGI = ['rusasker', 'grenadiyer', 'avusturyapiyade', 'fransizpiyade', 'fransizsuvari', 'nisanci', 'yunanpiyade', 'kazak'], SON_CAG = ['italyan', 'italyansuvari', 'bulgar', 'ingiliz', 'anzak', 'hint', 'hintsuvari', 'dagpiyade', 'evzon', 'yunansuvari', 'mitralyoz'];
const _kom = {};
function komutanG(id) {
  if (_kom[id]) return _kom[id];
  const B = M.BOSSES[id], r = MAC ? dk(FOE1, .8) : B.renk, atliMi = !!M.FOES[B.tip].atli, son = SON_CAG.includes(B.tip), tufek = TUFEK_CAGI.includes(B.tip);
  const silah = B.tip === 'varang' ? 'balta' : son || tufek ? 'kilic' : 'mizrak';
  const kisi = son ? { kaftan: dk(r, .75), pantolon: dk(r, .55), mig: 'kep', migRenk: dk(r, .5), silah, kusak: 0x3a2a1a, sakal: 0x3a2a1a, pelerin: dk(r, .5), ten: 0xe0b08a, kisa: true }
    : tufek ? { kaftan: r, zirh: 0xe8d8a0, mig: 'sapka', migRenk: 0x1a1a1a, silah, kusak: 0xe3a92b, sakal: 0x3a2a1a, pelerin: dk(r, .55), ten: 0xe0b08a, kisa: true }
    : { kaftan: r, zirh: 0xc9a24a, mig: 'tac', migRenk: 0xe3b93a, silah, kusak: 0xe3a92b, sakal: 0x3a2a1a, pelerin: dk(r, .55), ten: 0xe0b08a, kalkan: atliMi ? { tip: 'yuvarlak', renk: r, arma: 0xe3a92b } : { tip: 'uzun', renk: r, arma: 0xe3a92b } };
  return _kom[id] = merge(atliMi ? atli({ renk: B.tip === 'katafrakt' ? 0x2a2420 : 0xe8e2d6, bacak: 0xcfc8bc, ortu: r, kenar: 0xe3a92b, zirh: B.tip === 'katafrakt' ? 0x9aa3ad : null }, kisi) : insan(kisi));
}
// Bizans piyadesi: kızıl tunik, pullu zırh, tüylü kubbe miğfer, uzun kalkan, mızrak
function piyadeG(body = FOE1, armor = 0x8e9aa3) { return merge(insan({ kaftan: body, zirh: armor, mig: 'kubbe', migRenk: 0x6f7880, tuy: 0xc8303a, kalkan: { tip: 'uzun', renk: FOE2, arma: 0xe3a92b }, silah: 'mizrak', sakal: 0x3a2a1a, ten: 0xe0b08a, kisa: true })); }
const okcuG = merge(insan({ kaftan: MAC ? FOE1 : 0x9e3a2e, mig: 'kep', migRenk: 0x6b4a2b, silah: 'yay', sadak: true, ten: 0xe0b08a, kisa: true }));
const varangG = merge(insan({ kaftan: MAC ? dk(FOE1, .8) : 0x7a2030, zirh: 0x5c6670, mig: 'koni', migRenk: 0x8d98a3, silah: 'balta', sakal: 0xc89a50, ten: 0xd9a882, pelerin: 0x3a2a24, kisa: true }));
const katafraktG = merge(atli({ renk: 0x3b2a20, zirh: 0x8a949e }, { kaftan: MAC ? FOE1 : 0x8e2a35, zirh: 0xaab3bb, mig: 'koni', migRenk: 0x8a949e, silah: 'mizrak', ten: 0xe0b08a, sakal: 0x3a2a1a }));
function hafifAtliG(c) {
  c = Object.assign({ at: 0x7a4a2a, bacak: null, tunik: 0xa83a2e, kalkan: 0xd8b040, mig: 0x8a949e }, c);
  return merge(atli({ renk: c.at, bacak: c.bacak }, { kaftan: c.tunik, mig: 'kubbe', migRenk: c.mig, kalkan: { tip: 'yuvarlak', renk: c.kalkan }, silah: 'mizrak', ten: 0xe0b08a, sakal: 0x3a2a1a }));
}
function agirAtliG(c) {
  c = Object.assign({ ortu: 0xe8e2d2, tunik: 0x2c4f8f, kalkan: 0x2c4f8f, arma: 0xf0b232 }, c);
  const p = atli({ renk: 0x4a3020, ortu: c.ortu, kenar: c.arma }, { kaftan: c.tunik, zirh: 0x9aa3ad, mig: 'kova', migRenk: 0xaab3bb, kalkan: { tip: 'uzun', renk: c.kalkan, arma: c.arma }, silah: 'mizrak', sakal: 0 });
  if (c.kanat) p.push(P(BOX(.05, 1.0, .12), 0x6b4a2b, Mx(0, 2.15, .3, 1, 1, 1, .25, 0, 0)), P(BOX(.12, .9, .26), 0xf4f0e6, Mx(0, 2.25, .4, 1, 1, 1, .25, 0, 0)));
  return merge(p);
}
// Batılı piyade: ortaçağda kalkan ve mızrak; tüfek çağında (c.tufek) tüfek ve sırt çantası
function batiPiyadeG(c) {
  c = Object.assign({ tunik: 0x2c4f8f, zirh: 0x9aa3ad, kalkan: 0xe8e2d2, arma: 0xc8303a, mig: 0x9aa3ad }, c);
  if (c.tufek) return merge(insan({ kaftan: c.tunik, kaftanD: dk(c.tunik, .8), pantolon: dk(c.zirh, .8), mig: c.sapka ? 'kep' : 'kubbe', migRenk: c.mig, silah: 'tufek', canta: c.kalkan, sakal: 0, ten: 0xe6c09a, kisa: true, kusak: dk(c.kalkan, .9) }));
  return merge(insan({ kaftan: c.tunik, zirh: c.zirh, mig: c.sapka ? 'sapka' : 'koni', migRenk: c.mig, kalkan: { tip: 'uzun', renk: c.kalkan, arma: c.arma }, silah: 'mizrak', sakal: 0x5a3a1a, ten: 0xe6c09a, kisa: true, kusak: 0x3a2a1a }));
}
function aticiG(c) {
  c = Object.assign({ tunik: 0x3a5a8a, silah: 'arbalet' }, c);
  return merge(insan({ kaftan: c.tunik, mig: 'kubbe', migRenk: 0x8a949e, silah: c.silah === 'tufek' ? 'tufek' : 'arbalet', sakal: 0, ten: 0xe6c09a, kisa: true, kusak: 0x3a2a1a }));
}
const akritG = hafifAtliG({}), sovalyeG = agirAtliG({}), frankG = batiPiyadeG({}), arbaletG = aticiG({});
// Kalkanlı ağır piyade: büyük dikdörtgen kalkan, uzun mızrak
const kalkanliG = merge(insan({ kaftan: MAC ? FOE1 : 0x8e2a35, zirh: 0xa8925a, mig: 'koni', migRenk: 0xa8925a, kalkan: { tip: 'dortgen', renk: MAC ? FOE2 : 0x9b1f27, arma: 0xe3a92b }, silah: 'mizrak', ten: 0xd9a882, sakal: 0x3a2a1a, kisa: true }));
const alanG = hafifAtliG({ at: 0x5a4030, tunik: 0x4a6a3a, kalkan: 0x8a6a3a, mig: 0x6a6a70 });
const macarG = hafifAtliG({ at: 0x3a2a20, tunik: 0x2a7a3a, kalkan: 0xc8303a, mig: 0x9aa3ad });
const sirpSovalyeG = agirAtliG({ ortu: 0xa02a2a, tunik: 0xe8e2d2, kalkan: 0xa02a2a, arma: 0xe8e2d2 });
const latinG = batiPiyadeG({ tunik: 0x8a2a2a, kalkan: 0xd8b040, arma: 0x8a2a2a, sapka: 1 });
const katalanG = batiPiyadeG({ tunik: 0xd8a020, zirh: 0x7a7a80, kalkan: 0xd8a020, arma: 0xb02020 });
const sirpPiyadeG = batiPiyadeG({ tunik: 0xb02a2a, kalkan: 0xa02a2a, arma: 0xe8e2d2, mig: 0x8a949e });
const tufekciG = aticiG({ tunik: 0x5a4a3a, silah: 'tufek' });
const cenevizG = batiPiyadeG({ tunik: 0xe8e2d2, zirh: 0x7a7a80, kalkan: 0xb02a3a, arma: 0xe8e2d2, mig: 0x7a7a80 });
const venedikG = batiPiyadeG({ tunik: 0xa0202a, kalkan: 0xd8b040, arma: 0xa0202a, sapka: 1, mig: 0x5a1a1a });
const arkebuzG = aticiG({ tunik: 0x3a4a6a, silah: 'tufek' });
const hirvatG = batiPiyadeG({ tunik: 0xb02030, zirh: 0x9aa3ad, kalkan: 0xe8e2d2, arma: 0xb02030 });
const rodosG = batiPiyadeG({ tunik: 0x8a1a24, zirh: 0xaab3bb, kalkan: 0x8a1a24, arma: 0xe8e2d2, mig: 0xaab3bb });
const landsknechtG = batiPiyadeG({ tunik: 0xd8b040, zirh: 0x2a2a2a, kalkan: 0x2a2a2a, arma: 0xd8b040, sapka: 1, mig: 0xb02030 });
const zirhliG = agirAtliG({ ortu: 0x9aa3ad, tunik: 0x2a7a3a, kalkan: 0xb02030, arma: 0xe8e2d2 });
const husarG = hafifAtliG({ at: 0x5a3a20, tunik: 0x2a6a3a, kalkan: 0xb02030, mig: 0xc8a040 });
const kirasiyerG = agirAtliG({ ortu: 0x3a3a40, tunik: 0xd8b040, kalkan: 0x1a1a1a, arma: 0xd8b040 });
const muskeciG = aticiG({ tunik: 0x2a3a5a, silah: 'tufek' });
const stradiotG = hafifAtliG({ at: 0x6a4a2a, tunik: 0xa0202a, kalkan: 0xd8b040, mig: 0x8a949e });
const kanatliG = agirAtliG({ ortu: 0xa02a2a, tunik: 0xe8e2d2, kalkan: 0xe8e2d2, arma: 0xa02a2a, kanat: 1 });
const kazakG = hafifAtliG({ at: 0x4a3020, tunik: 0x2a4a8a, kalkan: 0x6a4a2a, mig: 0x2a2a2a });
const rusaskerG = batiPiyadeG({ tufek: 1, tunik: 0x2a5a3a, zirh: 0x2a5a3a, kalkan: 0x2a5a3a, arma: 0xb02030, sapka: 1, mig: 0x1a1a1a });
const grenadiyerG = batiPiyadeG({ tufek: 1, tunik: 0x2a4a2a, zirh: 0xb02030, kalkan: 0x2a4a2a, arma: 0xd8b040, mig: 0xb02030 });
const avusturyaG = batiPiyadeG({ tufek: 1, tunik: 0xece6d6, zirh: 0xece6d6, kalkan: 0xece6d6, arma: 0xb02030, sapka: 1, mig: 0x1a1a1a });
const fransizG = batiPiyadeG({ tufek: 1, tunik: 0x2a3a9a, zirh: 0xece6d6, kalkan: 0x2a3a9a, arma: 0xb02030, sapka: 1, mig: 0x1a1a1a });
const fransizSuvariG = agirAtliG({ ortu: 0x2a3a9a, tunik: 0x2a3a9a, kalkan: 0xd8b040, arma: 0xb02030 });
const nisanciG = aticiG({ tunik: 0x3a4a3a, silah: 'tufek' });
const yunanG = batiPiyadeG({ tufek: 1, tunik: 0x2a5aa8, zirh: 0x2a5aa8, kalkan: 0x2a5aa8, arma: 0xece6d6, sapka: 1, mig: 0x2a2a3a });
// 1911–1923: haki ve gri-yeşil üniformalar (kalkan yerine sırt çantası rengi)
const italyanG = batiPiyadeG({ tufek: 1, tunik: 0x6a7258, zirh: 0x5e664c, kalkan: 0x4e5640, arma: 0x2a6a3a, sapka: 1, mig: 0x3a3e30 });
const italyanSuvariG = hafifAtliG({ at: 0x5a3a22, tunik: 0x6a7258, kalkan: 0x4e5640, mig: 0x3a3e30 });
const bulgarG = batiPiyadeG({ tufek: 1, tunik: 0x6e6450, zirh: 0x5e5644, kalkan: 0x4e4636, arma: 0xb02030, sapka: 1, mig: 0x4a4434 });
const ingilizG = batiPiyadeG({ tufek: 1, tunik: 0xa08a5a, zirh: 0x8e7a4e, kalkan: 0x7a6a44, arma: 0x8e7a4e, sapka: 1, mig: 0x6a6a4a });
const anzakG = batiPiyadeG({ tufek: 1, tunik: 0x9a8050, zirh: 0x8a7246, kalkan: 0x6e5c3a, arma: 0x8a7246, sapka: 1, mig: 0x8a7048 });
const hintG = batiPiyadeG({ tufek: 1, tunik: 0xa89060, zirh: 0x968052, kalkan: 0x7e6c46, arma: 0x968052, mig: 0xd8c8a0 });
const hintSuvariG = hafifAtliG({ at: 0x6a4a2a, tunik: 0xa89060, kalkan: 0x7e6c46, mig: 0xd8c8a0 });
const dagPiyadeG = batiPiyadeG({ tufek: 1, tunik: 0x5a5a48, zirh: 0x4e4e3e, kalkan: 0x40402f, arma: 0x8a2a2a, sapka: 1, mig: 0x3a3a2e });
const evzonG = batiPiyadeG({ tufek: 1, tunik: 0x8a8460, zirh: 0x7a7452, kalkan: 0x605a40, arma: 0xb02030, mig: 0xb02030 });
const yunanSuvariG = hafifAtliG({ at: 0x5a3a20, tunik: 0x7a7a52, kalkan: 0x5a5a3c, mig: 0x4a4a3a });
const mitralyozG = aticiG({ tunik: 0x6a6a50, silah: 'tufek' });
const FOE_GEO = { piyade: piyadeG(), okcu: okcuG, katafrakt: katafraktG, varang: varangG, akrit: akritG, frank: frankG, arbalet: arbaletG, sovalye: sovalyeG, kalkanli: kalkanliG,
  latin: latinG, alan: alanG, katalan: katalanG, sirppiyade: sirpPiyadeG, sirpsovalye: sirpSovalyeG, macar: macarG, tufekci: tufekciG,
  ceneviz: cenevizG, venedik: venedikG, arkebuz: arkebuzG, hirvat: hirvatG, rodos: rodosG, landsknecht: landsknechtG, zirhli: zirhliG, husar: husarG,
  kirasiyer: kirasiyerG, muskeci: muskeciG, stradiot: stradiotG, kanatlihusar: kanatliG, kazak: kazakG, rusasker: rusaskerG, grenadiyer: grenadiyerG,
  avusturyapiyade: avusturyaG, fransizpiyade: fransizG, fransizsuvari: fransizSuvariG, nisanci: nisanciG, yunanpiyade: yunanG,
  italyan: italyanG, italyansuvari: italyanSuvariG, bulgar: bulgarG, ingiliz: ingilizG, anzak: anzakG, hint: hintG, hintsuvari: hintSuvariG,
  dagpiyade: dagPiyadeG, evzon: evzonG, yunansuvari: yunanSuvariG, mitralyoz: mitralyozG };
const ATLI_GEO = { katafrakt: katafraktG, akrit: akritG, sovalye: sovalyeG, alan: alanG, sirpsovalye: sirpSovalyeG, macar: macarG, zirhli: zirhliG, husar: husarG,
  kirasiyer: kirasiyerG, stradiot: stradiotG, kanatlihusar: kanatliG, kazak: kazakG, fransizsuvari: fransizSuvariG,
  italyansuvari: italyanSuvariG, hintsuvari: hintSuvariG, yunansuvari: yunanSuvariG };

// Sipahi: kızıl-altın çullu doru at, firuze kaftan, sorguçlu miğfer, yuvarlak kalkan, flamalı mızrak.
// rider=false: binicisiz (Sipahi Gözü görünümünde oyuncu bu atın üstündedir; yalnızca eller ve dizginler görünür)
function sipahiParts(rider) {
  const atO = { renk: 0x6a3a1e, ortu: 0xb3202a, kenar: 0xe3a92b };
  if (!rider) { const p = at(atO); _B.identity();   // binicisiz: Sipahi Gözü'nde yalnızca eller ve dizgin görünür
    [-.13, .13].forEach(x => { p.push(P(SPH(.055, 6, 4), 0xe2b68c, Mx(x, 1.44, -.24))); p.push(P(CYL(.05, .045, .32, 6), ARMY1, Mx(x * 1.3, 1.5, -.08, 1, 1, 1, 1.15, 0, 0))); });
    return p; }
  const p = atli(atO, { sadak: true, kalkan: { tip: 'yuvarlak', renk: ARMY2, arma: 0xc8303a }, silah: 'mizrak', pelerin: ARMY1D });
  p.push(P(BOX(.01, .09, .2), 0xc8303a, Mx(.25, 2.5, -.2)));   // mızrak flaması
  return p;
}
const sipahiG = merge(sipahiParts(true)), binekG = merge(sipahiParts(false));
window.MODEL_TRIS = () => { const r = { akinci: akinciG, sipahi: sipahiG, piyade: FOE_GEO.piyade, sovalye: FOE_GEO.sovalye, italyan: FOE_GEO.italyan, akrit: FOE_GEO.akrit }; for (const k in r) r[k] = r[k].attributes.position.count / 3; return r; };
// Serdar: ordunun önünde sancak taşıyan sipahi
const serdarG = merge([...sipahiParts(true), P(BOX(.04, 2.3, .04), 0x5b3a1e, Mx(-.34, 2.3, .2)), P(BOX(.02, .6, .9), 0xb3202a, Mx(-.34, 3.05, .66)),
  P(BOX(.022, .07, .91), 0xe3a92b, Mx(-.34, 2.72, .66)), P(SPH(.07, 6, 4), 0xe3a92b, Mx(-.34, 3.48, .2))]);
// bacak gölgelendiricisi: leg = (genlik, evre, kalça y, kalça z). Örnek evresi örneğin konumundan; uLeg.x genlik (0: duruş), uLeg.y adım hızı
const legT = { value: 0 };
function bacakli(mat, u) {
  mat.onBeforeCompile = sh => { sh.uniforms.legT = legT; sh.uniforms.uLeg = u;
    sh.vertexShader = 'uniform float legT; uniform vec2 uLeg; attribute vec4 leg;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      if (leg.x != 0.0) {
        #ifdef USE_INSTANCING
          float iph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;
        #else
          float iph = 0.0;
        #endif
        float an = sin(legT * uLeg.y + iph + leg.y) * uLeg.x * leg.x, ca = cos(an), sa = sin(an);
        float yy = transformed.y - leg.z, zz = transformed.z - leg.w;
        transformed.y = leg.z + yy * ca - zz * sa; transformed.z = leg.w + yy * sa + zz * ca;
      }`); };
  mat.customProgramCacheKey = () => 'bacak';
  return mat;
}
const armyLeg = { value: new THREE.Vector2(0, 11) }, foeLeg = { value: new THREE.Vector2(.35, 9) }, heroLeg = { value: new THREE.Vector2(0, 10) };
const armyMat = bacakli(new THREE.MeshLambertMaterial({ vertexColors: true }), armyLeg);
const foeMat = bacakli(new THREE.MeshLambertMaterial({ vertexColors: true }), foeLeg);
const deadMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const goldMat = bacakli(new THREE.MeshPhongMaterial({ color: 0xe8b33a, specular: 0xfff2b0, shininess: 90, emissive: 0x3d2800 }), heroLeg);
const dummy = new THREE.Object3D();
function inst(g, m, n) { const im = new THREE.InstancedMesh(g, m, n); im.castShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.count = 0; scene.add(im); return im; }
const MAXC = 220, MAXE = 500, MAXA = 280;
const crowdMesh = inst(akinciG, armyMat, MAXC);
const heroMat = bacakli(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x6a5a30, shininess: 60, emissive: 0x140e00 }), heroLeg);
const heroMesh = inst(alpG, heroMat, M.MAX_HERO);
const MAXS = 36, sipahiMesh = inst(sipahiG, armyMat, MAXS);   // ordunun dış halkasında atlı sipahiler
const serdar = new THREE.Mesh(serdarG, armyMat), binek = new THREE.Mesh(binekG, armyMat);   // önde sancaklı serdar; Sipahi Gözü'nde oyuncunun atı
serdar.castShadow = binek.castShadow = true; binek.visible = false; scene.add(serdar); scene.add(binek);
const foeMesh = {}; for (const k in FOE_GEO) foeMesh[k] = inst(FOE_GEO[k], foeMat, MAXE);
const foeGolge = () => { for (const k in foeMesh) foeMesh[k].castShadow = S.q === 'yuksek'; }; foeGolge();   // kalabalık düşman gölgesi yalnız yüksek kalitede (telefonda üçgen yükü yarıya iner)
const arrowMat = new THREE.MeshBasicMaterial({ color: M.WEAPONS[0].c });
const OK_GEO = merge([P(BOX(.045, .045, .7), 0xffffff, Mx(0, 0, 0)), P(CONE(.05, .16, 4), 0xd8dde2, Mx(0, 0, -.42, 1, 1, 1, -Math.PI / 2, 0, 0)), P(BOX(.012, .1, .16), 0xffffff, Mx(0, 0, .3)), P(BOX(.1, .012, .16), 0xffffff, Mx(0, 0, .3))]);
arrowMat.vertexColors = true;
const arrowMesh = new THREE.InstancedMesh(OK_GEO, arrowMat, MAXA); arrowMesh.frustumCulled = false; arrowMesh.count = 0; scene.add(arrowMesh);
const foeArrowMesh = new THREE.InstancedMesh(OK_GEO, new THREE.MeshBasicMaterial({ color: 0x8a2a1c, vertexColors: true }), 60); foeArrowMesh.frustumCulled = false; foeArrowMesh.count = 0; scene.add(foeArrowMesh);
const OFF = []; for (let i = 0; i < MAXC; i++) OFF.push({ x: 0, z: 0, ph: (i * 1.7) % 6.28, yeni: true });   // kol nizamı: yerler M.dizilisYeri'nden, yumuşak geçişle
let dizT = 0, hilal = 0;
// Hilal (Turan taktiği): yolda kol nizamı; öndeki düşmana yaklaşınca kanatlar öne açılır, ordu hilal olur
function hilalHedef() {
  if (!G || G.count < 8 || G.state !== 'play') return 0;
  const on = G.z - G.Rz;
  for (const o of G.objs) if (o.alive && (o.t === 'squad' || o.t === 'boss') && o.z < G.z && on - (o.z + (o.d || 1) / 2) < 7) return 1;
  return 0;
}
function hilalYeri(D, i, p, h) {
  if (h <= 0.001) return p;
  // hilal: yayalar öne dönük iç içe yaylara dizilir (ortası geride, uçları önde); atlılar boynuzların ucunda
  const R0 = 2.4 + Math.sqrt(D.na) * 0.28, zc = -D.boy / 2 - 0.4, TH = 1.15;
  let th, k;
  if (i < D.na) {
    k = 0; let j = i, cap = 9;
    while (j >= cap) { j -= cap; k++; cap = 9 + 4 * k; }
    const kalan = D.na - (i - j), say = Math.min(cap, kalan);
    th = say > 1 ? (j / (say - 1) * 2 - 1) * TH * Math.min(1, 0.45 + say / cap * 0.55) : 0;
  } else { const a = i - D.na, yan = a % 2 ? 1 : -1, r = Math.floor(a / 2); k = r % 3; th = yan * (TH + 0.16 + Math.floor(r / 3) * 0.11); }
  const Rr = R0 + k * 0.6;
  const q = { x: Math.sin(th) * Rr, z: zc + R0 * (Math.cos(th) - Math.cos(TH)) + k * 0.6 * Math.cos(th) };
  if (G) { const yl = G.road - 0.7; q.x = Math.max(-yl - G.x, Math.min(yl - G.x, q.x)); }   // boynuzlar yoldan taşmasın
  return { x: p.x + (q.x - p.x) * h, z: p.z + (q.z - p.z) * h };
}
function dizilisGuncelle(m, t) {
  const dt = Math.min(0.1, Math.max(0, t - dizT)); dizT = t;
  const D = M.dizilis(m), k = Math.min(1, dt * 5), hh = hilalHedef();
  hilal += (hh - hilal) * Math.min(1, dt * (hh ? 3 : 1.5));
  if (hh && S.tips && !S.tips.hilal && mode === 'play') coach('hilal');
  for (let i = 0; i < m; i++) { const o = OFF[i], p = hilalYeri(D, i, M.dizilisYeri(D, i), hilal);
    if (o.yeni) { o.x = p.x; o.z = p.z + 1.2; o.yeni = false; }   // yeni katılan arkadan yetişir
    o.x += (p.x - o.x) * k; o.z += (p.z - o.z) * k; }
  for (let i = m; i < MAXC; i++) OFF[i].yeni = true;
}

/* tuval dokuları */
function makeLabel(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; return { c, ctx: c.getContext('2d'), tex }; }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawBig(L, text, fill = '#fff', stroke = '#16202e', size = 96) {
  const { ctx, c } = L; ctx.clearRect(0, 0, c.width, c.height); let s = size; ctx.font = `800 ${s}px ${FONT}`;
  while (ctx.measureText(text).width > c.width - 30 && s > 30) { s -= 6; ctx.font = `800 ${s}px ${FONT}`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = stroke; ctx.strokeText(text, c.width / 2, c.height / 2 + 8); ctx.fillStyle = fill; ctx.fillText(text, c.width / 2, c.height / 2 + 8); L.tex.needsUpdate = true;
}
function drawCount(L, n) {
  const { ctx, c } = L; ctx.clearRect(0, 0, c.width, c.height); ctx.fillStyle = 'rgba(14,14,20,.86)'; rr(ctx, 8, 22, 240, 84, 20); ctx.fill();
  ctx.fillStyle = '#d8323c'; rr(ctx, 24, 44, 40, 40, 8); ctx.fill(); ctx.font = `800 62px ${FONT}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(fmt(n), 152, 70); L.tex.needsUpdate = true;
}
function drawBossBar(L, name, hp, max) {
  const { ctx, c } = L; ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(14,14,20,.88)'; rr(ctx, 6, 6, c.width - 12, c.height - 12, 22); ctx.fill();
  ctx.font = `800 40px ${FONT}`; ctx.fillStyle = '#ffd36b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, c.width / 2, 40);
  ctx.fillStyle = '#3a1418'; rr(ctx, 24, 70, c.width - 48, 34, 12); ctx.fill();
  ctx.fillStyle = '#e0343f'; rr(ctx, 24, 70, Math.max(0, (c.width - 48) * hp / max), 34, 12); ctx.fill();
  ctx.font = `800 28px ${FONT}`; ctx.fillStyle = '#fff'; ctx.fillText(fmt(hp), c.width / 2, 89); L.tex.needsUpdate = true;
}
const texCache = {};
function cachedText(text) { if (!texCache[text]) { const L = makeLabel(256, 128); drawBig(L, text); texCache[text] = L.tex; } return texCache[text]; }
function tileTexture() {   // 2.2: aşınmış Selçuklu taş döşemesi (her taş ayrı ton, derz, ışık-gölge, ortada çini yıldız)
  const N = 512, L = makeLabel(N, N), { ctx } = L, r = mulberry(1071);
  ctx.fillStyle = '#948a7a'; ctx.fillRect(0, 0, N, N);                       // derz
  const rows = 8, rh = N / rows;
  for (let y = 0; y < rows; y++) {
    let x = (y % 2) * -rh * .55; while (x < N) {
      const w = rh * (0.9 + r() * 0.8), g = 2 + r() * 2, v = 186 + r() * 26 | 0, wm = r() * 14 - 7;
      const x0 = x + g, y0 = y * rh + g, ww = w - g * 2, hh = rh - g * 2;
      [[0, 0], [-N, 0], [N, 0]].forEach(([dx]) => {
        const gr = ctx.createLinearGradient(x0 + dx, y0, x0 + dx + ww * .4, y0 + hh);
        gr.addColorStop(0, `rgb(${v + 14},${v + 10 + wm},${v - 2})`); gr.addColorStop(1, `rgb(${v - 8},${v - 13 + wm},${v - 26})`);
        ctx.fillStyle = gr; rr(ctx, x0 + dx, y0, ww, hh, 7 + r() * 6); ctx.fill();
        ctx.strokeStyle = 'rgba(255,248,230,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + dx + 6, y0 + 3); ctx.lineTo(x0 + dx + ww - 8, y0 + 3); ctx.stroke();
      });
      x += w;
    }
  }
  for (let i = 0; i < 2600; i++) { const a = r() * .12; ctx.fillStyle = r() < .5 ? `rgba(60,48,34,${a})` : `rgba(255,246,226,${a})`; ctx.fillRect(r() * N, r() * N, 1 + r() * 3, 1 + r() * 3); }
  for (let i = 0; i < 14; i++) { ctx.strokeStyle = 'rgba(70,58,44,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); let px = r() * N, py = r() * N; ctx.moveTo(px, py); for (let k = 0; k < 4; k++) { px += r() * 22 - 11; py += r() * 22 - 11; ctx.lineTo(px, py); } ctx.stroke(); }
  // ortada sekiz köşeli Selçuklu yıldızı: firuze çini kakma
  ctx.save(); ctx.translate(N / 2, N / 2);
  ctx.fillStyle = 'rgba(16,96,104,.75)'; for (let k = 0; k < 2; k++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-46, -46, 92, 92); }
  ctx.rotate(-Math.PI / 2); ctx.fillStyle = 'rgba(46,170,176,.9)'; for (let k = 0; k < 2; k++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-38, -38, 76, 76); }
  ctx.fillStyle = 'rgba(232,180,64,.95)'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.restore();
  const gr = ctx.createLinearGradient(0, 0, N, 0); gr.addColorStop(0, 'rgba(40,30,20,.22)'); gr.addColorStop(.12, 'rgba(40,30,20,0)'); gr.addColorStop(.88, 'rgba(40,30,20,0)'); gr.addColorStop(1, 'rgba(40,30,20,.22)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, N, N);
  L.tex.wrapS = L.tex.wrapT = THREE.RepeatWrapping; L.tex.generateMipmaps = true; L.tex.minFilter = THREE.LinearMipmapLinearFilter; L.tex.anisotropy = 8; L.tex.needsUpdate = true; return L.tex;
}
// arazi dokusu: beyaza yakın, bölge rengiyle çarpılır (toprak lekeleri, çimen tutamları, çakıl)
function groundTexture() {
  const N = 256, L = makeLabel(N, N), { ctx } = L, r = mulberry(1923); ctx.fillStyle = '#e6e6e6'; ctx.fillRect(0, 0, N, N);
  for (let i = 0; i < 60; i++) { const x = r() * N, y = r() * N, rad = 10 + r() * 34, g = ctx.createRadialGradient(x, y, 1, x, y, rad), d = r() < .5;
    g.addColorStop(0, d ? 'rgba(150,135,110,.35)' : 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]].forEach(([dx, dy]) => { ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); ctx.restore(); }); }
  for (let i = 0; i < 900; i++) { const x = r() * N, y = r() * N; ctx.strokeStyle = r() < .6 ? `rgba(70,90,40,${.15 + r() * .2})` : `rgba(255,250,220,${.2 + r() * .2})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r() * 4 - 2, y - 3 - r() * 4); ctx.stroke(); }
  for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(${120 + r() * 60 | 0},${110 + r() * 50 | 0},${95 + r() * 40 | 0},.6)`; ctx.beginPath(); ctx.arc(r() * N, r() * N, .8 + r() * 1.6, 0, 7); ctx.fill(); }
  L.tex.wrapS = L.tex.wrapT = THREE.RepeatWrapping; L.tex.generateMipmaps = true; L.tex.minFilter = THREE.LinearMipmapLinearFilter; L.tex.anisotropy = 4; L.tex.needsUpdate = true; return L.tex;
}
// kesme taş dokusu: kenar taşları, surlar, kale (rengi malzemeden gelir)
function blockTexture() {
  const N = 256, L = makeLabel(N, N), { ctx } = L, r = mulberry(1453); ctx.fillStyle = '#8a8478'; ctx.fillRect(0, 0, N, N);
  const rh = N / 4; for (let y = 0; y < 4; y++) { let x = (y % 2) * -40; while (x < N) { const w = 60 + r() * 50, v = 205 + r() * 40 | 0;
    [0, -N, N].forEach(dx => { ctx.fillStyle = `rgb(${v},${v - 6},${v - 18})`; ctx.fillRect(x + dx + 2, y * rh + 2, w - 4, rh - 4);
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x + dx + 2, y * rh + 2, w - 4, 3); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x + dx + 2, y * rh + rh - 6, w - 4, 4); }); x += w; } }
  for (let i = 0; i < 1500; i++) { ctx.fillStyle = r() < .5 ? `rgba(0,0,0,${r() * .1})` : `rgba(255,255,255,${r() * .1})`; ctx.fillRect(r() * N, r() * N, 2, 2); }
  L.tex.wrapS = L.tex.wrapT = THREE.RepeatWrapping; L.tex.generateMipmaps = true; L.tex.minFilter = THREE.LinearMipmapLinearFilter; L.tex.needsUpdate = true; return L.tex;
}
function glowTexture() { const L = makeLabel(128, 128), { ctx } = L; const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,170,1)'); g.addColorStop(.35, 'rgba(255,200,80,.6)'); g.addColorStop(1, 'rgba(255,180,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); L.tex.needsUpdate = true; return L.tex; }
function puffTexture() { const L = makeLabel(64, 64), { ctx } = L; const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,250,235,.95)'); g.addColorStop(1, 'rgba(230,210,170,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); L.tex.needsUpdate = true; return L.tex; }
const roadTex = tileTexture(), groundTex = groundTexture(), blockTex = blockTexture(), glowTex = glowTexture(), puffTex = puffTexture();
// sancak dokusu: firuze zemin, altın hilal; altında Kınık boyunun damgası (Selçuklular Kınık boyundandır;
// Oğuz damgaları Kaşgarlı Mahmud'un Dîvânu Lugâti't-Türk'ünde, 1072–74, Malazgirt'le aynı yıllar). Maç kipinde (MAC) damga yok.
function flagTexture(bg, fg, damga = true) {
  const L = makeLabel(128, 192), { ctx } = L; ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 192);
  const hy = damga ? 58 : 80, hr = damga ? 28 : 36;
  ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(60, hy, hr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(60 + hr * .39, hy - hr * .17, hr * .86, 0, Math.PI * 2); ctx.fill();
  if (damga) {   // dik gövde, üstünden sağa uzanan kol, ucunda geriye kıvrılan kanca
    ctx.strokeStyle = fg; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    ctx.moveTo(52, 98); ctx.lineTo(52, 140); ctx.moveTo(52, 106); ctx.lineTo(80, 98); ctx.quadraticCurveTo(90, 94, 86, 88); ctx.quadraticCurveTo(82, 84, 78, 90); ctx.stroke();
  }
  ctx.fillStyle = fg; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 150 + i * 14); ctx.lineTo(128, 150 + i * 14); ctx.lineTo(128, 156 + i * 14); ctx.lineTo(0, 156 + i * 14); ctx.fill(); }
  L.tex.needsUpdate = true; return L.tex;
}
// düşman sancağı: hilalsiz; Bizans kızıl-altın baklava, Haçlı mavi-beyaz bölümlü
function enemyFlag(bg, fg, kind) {
  const L = makeLabel(128, 192), { ctx } = L; ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 192);
  ctx.fillStyle = fg;
  if (kind === 'parti') { ctx.fillRect(0, 0, 64, 96); ctx.fillRect(64, 96, 64, 96); }
  else if (kind === 'serit') { for (let k = 0; k < 4; k++) ctx.fillRect(0, 24 + k * 44, 128, 22); }
  else { ctx.beginPath(); ctx.moveTo(64, 34); ctx.lineTo(100, 84); ctx.lineTo(64, 134); ctx.lineTo(28, 84); ctx.closePath(); ctx.fill(); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(64, 58); ctx.lineTo(82, 84); ctx.lineTo(64, 110); ctx.lineTo(46, 84); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = fg; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 120, 184); L.tex.needsUpdate = true; return L.tex;
}
const flagTex = MAC ? flagTexture(MAC.b1, MAC.b2, false) : flagTexture('#1fa3a8', '#f0b232');
// rüzgârda dalgalanan sancak: direğe bağlı kenar (uv.x = 1) sabit, uç serbest
const windU = { value: 0 };
function wavyMat(map, lit = true) {
  const m = new (lit ? THREE.MeshLambertMaterial : THREE.MeshBasicMaterial)({ map, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { sh.uniforms.wT = windU; sh.vertexShader = 'uniform float wT;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n float fr = 1.0 - uv.x; transformed.z += sin(uv.x * 7.0 - wT * 5.0 + position.y) * 0.16 * fr; transformed.y -= fr * fr * 0.08;'); };
  return m;
}
const flagMat = wavyMat(flagTex), FLAG_GEO = new THREE.PlaneGeometry(1.1, 1.6, 8, 2);
const ENEMY_FLAG_ASIL = () => [enemyFlag('#8e1f2a', '#e7c56a'), enemyFlag('#6a1b5a', '#e7c56a'), enemyFlag('#2c4f8f', '#ece6d6', 'parti'), enemyFlag('#7a1b2a', '#e7c56a'),
  enemyFlag('#8a2a2a', '#d8b040', 'parti'), enemyFlag('#8e1f2a', '#e7c56a'), enemyFlag('#5a1b4a', '#e7c56a'), enemyFlag('#a02a2a', '#ece6d6', 'serit'),
  enemyFlag('#2c4f8f', '#ece6d6', 'parti'), enemyFlag('#b02030', '#ece6d6', 'serit'),
  enemyFlag('#7a1b2a', '#e7c56a'), enemyFlag('#2a4a8a', '#e7c56a', 'parti'), enemyFlag('#a01a24', '#ece6d6', 'serit'),
  enemyFlag('#2a6a3a', '#ece6d6', 'serit'), enemyFlag('#e0c040', '#1a1a1a', 'parti'),
  enemyFlag('#e0c040', '#1a1a1a', 'parti'), enemyFlag('#a01a24', '#e7c56a'), enemyFlag('#1a1a1a', '#e0c040', 'serit'), enemyFlag('#a01a24', '#e7c56a', 'parti'),
  enemyFlag('#b02030', '#ece6d6', 'serit'), enemyFlag('#2a5a3a', '#ece6d6', 'parti'), enemyFlag('#6a1b5a', '#e7c56a'),
  enemyFlag('#a01a24', '#e7c56a'), enemyFlag('#1a1a1a', '#e0c040', 'serit'), enemyFlag('#e0c040', '#1a1a1a', 'parti'), enemyFlag('#2a3a9a', '#ece6d6', 'serit'),
  enemyFlag('#ece6d6', '#2a4a9a', 'serit'), enemyFlag('#2a5a3a', '#ece6d6', 'parti'), enemyFlag('#2a5aa8', '#ece6d6', 'serit'), enemyFlag('#6a1b5a', '#e7c56a'),
  enemyFlag('#2a7a3a', '#ece6d6', 'serit'), enemyFlag('#2a6a3a', '#ece6d6', 'parti'), enemyFlag('#1a2a6a', '#ece6d6', 'parti'), enemyFlag('#8a2a2a', '#ece6d6', 'serit'),
  enemyFlag('#7a3a2a', '#e0c040', 'parti'), enemyFlag('#2a5aa8', '#ece6d6', 'serit'), enemyFlag('#2a5aa8', '#ece6d6', 'parti'), enemyFlag('#1a3a7a', '#ece6d6', 'serit'),
  enemyFlag('#2a5aa8', '#ece6d6'), enemyFlag('#3a3a4a', '#e7c56a')];
const _efm = {}; const enemyFlagMat = i => _efm[i] || (_efm[i] = wavyMat(ENEMY_FLAG[i]));
const ENEMY_FLAG = MAC ? ENEMY_FLAG_ASIL().map(() => enemyFlag(MAC.r1, MAC.r2)) : ENEMY_FLAG_ASIL();

/* ================= HAVA, GÜN SAATİ, MEVSİM ================= */
const MOODS = {
  ogle: {},
  sabah: { sky: 0xf4d8c4, tint: 0xffe2cc, t: .2, sun: 0xffd6b0, light: .9, fog: [55, 175] },
  ikindi: { sky: 0xf2d6a2, tint: 0xffe4a8, t: .18, sun: 0xffe2a0, light: .95 },
  aksam: { sky: 0xf0a474, tint: 0xff9a60, t: .3, sun: 0xff9a58, light: .82, fog: [50, 165] },
  gece: { sky: 0x22305a, tint: 0x2a3a6a, t: .55, sun: 0x9ab0f0, light: .5, hemi: .5, fog: [40, 140], torch: 1 },
  bulut: { sky: 0xbcc2c8, tint: 0xa0a6ae, t: .22, sun: 0xe0e6ec, light: .66, fog: [50, 155] },
  yagmur: { sky: 0x939ba4, tint: 0x6a7480, t: .32, sun: 0xc8d0d8, light: .55, hemi: .7, fog: [35, 125], rain: 1 },
  sis: { sky: 0xd8dcdc, tint: 0xd4d8d8, t: .3, sun: 0xf0f0f0, light: .7, fog: [14, 85] },
  bahar: { tint: 0x7ac050, t: .16, bush: 0x5aa03a, crown: 0x3a7a2e, flower: 1 },
  guz: { tint: 0xd08a3a, t: .24, bush: 0xc0702a, crown: 0xb8601e, sky: 0xeedcc0 },
  kis: { sky: 0xdfe6ee, tint: 0xf2f5f8, t: .62, sun: 0xf4f8ff, light: .9, bush: 0x6a7a6a, crown: 0x3a5a4a, snow: 1, fog: [45, 160] }
};
const MOOD_W = [['ogle', 3], ['sabah', 1.1], ['ikindi', 1.1], ['aksam', 1], ['gece', .8, 25], ['bulut', 1, 15], ['yagmur', .8, 20], ['sis', .6, 40], ['bahar', .9, 10], ['guz', .9, 40], ['kis', .7, 60]];
function moodOf(i, T) {
  if (Q.get('hava')) return Q.get('hava');
  if (i === 1452) return 'sabah';           // fetih şafakta
  if (i === M.NL - 1) return 'aksam';       // 29 Ekim 1923 akşamı
  if (i === 1070) return 'aksam';            // Malazgirt'e dönüş gün batımında
  if (T.mood) return T.mood;
  if (i < 8) return 'ogle';
  if (T.ground === 0xeef2f6) return 'kis';                     // karlı bölgeler
  const kum = ((T.ground >> 16) & 255) - ((T.ground >> 8) & 255) > 22;   // kumlu, sıcak bölgeler: kar yok
  const opts = MOOD_W.filter(o => i >= (o[2] || 0) && !(kum && (o[0] === 'kis' || o[0] === 'yagmur')));
  const r = mulberry(i * 9973 + 5)() * opts.reduce((a, o) => a + o[1], 0);
  let x = r; for (const o of opts) { x -= o[1]; if (x <= 0) return o[0]; }
  return 'ogle';
}
const _ca = new THREE.Color(), _cb = new THREE.Color();
const mix = (a, b, t) => b === undefined || !t ? a : _ca.set(a).lerp(_cb.set(b), t).getHex();
// yağmur çizgileri ve kar taneleri: kameranın etrafında döner
const PN = 900, precipPos = new Float32Array(PN * 6), precipSeed = [];
for (let k = 0; k < PN; k++) precipSeed.push({ x: (Math.random() - .5) * 60, y: Math.random() * 26, z: -Math.random() * 80 + 14, v: .8 + Math.random() * .4, ph: Math.random() * 6 });
const precipGeo = new THREE.BufferGeometry(); precipGeo.setAttribute('position', new THREE.BufferAttribute(precipPos, 3));
const rainLines = new THREE.LineSegments(precipGeo, new THREE.LineBasicMaterial({ color: 0xb8c8dc, transparent: true, opacity: .55 }));
const snowPts = new THREE.Points(precipGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .32, transparent: true, opacity: .9, depthWrite: false }));
[rainLines, snowPts].forEach(o => { o.frustumCulled = false; o.visible = false; scene.add(o); });
let curMood = 'ogle';
// görüş: 'kus' (kuşbakışı) ya da 'sipahi' (Sipahi Gözü); yalnız bölüm oynanırken at sırtına geçilir
// Sipahi darbesi: at sırtındayken önündeki düşmana kılıç / mızrak vurur (VR'da kumandayı savurarak, ekranda Boşluk / A tuşu / dokunarak).
// Okların yanında ek hasar: bir darbe aşağı yukarı beş ok yaylımı kadardır. Hedef: ordunun önünde, menzildeki en yakın düşman ya da engel.
let darbeT = 0, darbeK = 0;
function darbe(guc) {
  if (!G || mode !== 'play' || paused || darbeT > 0) return null;
  const front = G.z - G.Rz; let best = null, bd = 1e9;
  for (const o of G.objs) {
    if (!o.alive || o.t === 'gecit' || o.t === 'gulle' || o.t === 'tas' || o.t === 'serbet' || o.t === 'pedestal') continue;
    const dz = front - (o.z + (o.d || 1) / 2), dx = Math.abs(o.x - G.x) - (o.w || 1) / 2;
    if (dz < -1.5 || dz > 9 || dx > 3.5) continue;
    if (dz < bd) { bd = dz; best = o; }
  }
  darbeT = 0.3; darbeK = 1;
  if (!best) { noise(0.06, 0.05, 1400); return false; }
  M.hitObj(G, best, M.totalPow(G) * 0.5 * (guc || 1));
  const hx = best.t === 'squad' ? best.x : G.x, hz = Math.min(front - 1, best.z + (best.d || 1) / 2);
  puff(hx, 1.2, hz, 1.6); SFX.tick(); noise(0.09, 0.09, 420); if (window.His && !(window.VR && VR.on)) His.olay('kucuk');
  return true;
}
const sipahiGozu = () => window.VR && VR.on ? !!VR.ride : S.view === 'sipahi' && (mode === 'play' || mode === 'dying');
function updatePrecip(dt, cx, cz) {
  const rain = rainLines.visible, snow = snowPts.visible; if (!rain && !snow) return;
  for (let k = 0; k < PN; k++) {
    const p = precipSeed[k]; p.y -= (rain ? 34 : 2.6) * p.v * dt; if (p.y < 0) p.y += 26;
    if (snow) p.ph += dt;
    const x = cx + p.x + (snow ? Math.sin(p.ph) * .6 : 0), z = cz + p.z, o = k * 6;
    precipPos[o] = x; precipPos[o + 1] = p.y; precipPos[o + 2] = z;
    precipPos[o + 3] = x + (rain ? .15 : 0); precipPos[o + 4] = p.y + (rain ? .9 : .01); precipPos[o + 5] = z + (rain ? .3 : 0);
  }
  precipGeo.attributes.position.needsUpdate = true;
}

/* ================= GÖK (2.2) =================
 * Düz renk yerine gök kubbesi: tepede koyu, ufukta sisle aynı renk (yol ufukta göğe karışır), güneş tarafında sıcak ışıma.
 * Kubbe kamerayla gezer, sisten etkilenmez. Bulutlar uzak, yavaş süzülen yumuşak katmanlar; gece yıldızlar. */
const skyU = { top: { value: new THREE.Color(0x5f8fc0) }, hor: { value: new THREE.Color(0xead09a) }, glow: { value: new THREE.Color(0xfff0c8) }, sdir: { value: new THREE.Vector3(.4, .25, -1).normalize() }, gs: { value: 1 } };
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(460, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 top, hor, glow, sdir; uniform float gs; varying vec3 vD;
    void main(){ float h = clamp(vD.y, 0.0, 1.0); vec3 c = mix(hor, top, pow(h, 0.55));
      float s = max(dot(normalize(vD), sdir), 0.0); c += glow * (pow(s, 8.0) * 0.35 + pow(s, 600.0) * 1.2) * gs;
      c = mix(c, hor, smoothstep(0.02, -0.08, vD.y)); gl_FragColor = vec4(c, 1.0); }` }));
skyDome.renderOrder = -10; skyDome.frustumCulled = false; scene.add(skyDome);
function cloudTexture() {
  const L = makeLabel(256, 128), { ctx } = L, r = mulberry(29);
  for (let i = 0; i < 22; i++) { const x = 40 + r() * 176, y = 52 + r() * 40 - Math.abs(x - 128) * .15, rad = 18 + r() * 26, g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.6, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  L.tex.needsUpdate = true; return L.tex;
}
const cloudTex = cloudTexture(), clouds = new THREE.Group(); scene.add(clouds);
for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: .8 }));
  const r = mulberry(i * 31 + 7); sp.scale.set(90 + r() * 90, 30 + r() * 26, 1); sp.userData = { a: r() * Math.PI * 2, d: 300 + r() * 110, y: 70 + r() * 70, v: .004 + r() * .006 }; sp.renderOrder = -9; clouds.add(sp); }
const starGeo = new THREE.BufferGeometry(); { const n = 500, a = new Float32Array(n * 3), r = mulberry(5); for (let i = 0; i < n; i++) { const th = r() * Math.PI * 2, ph = Math.acos(.15 + r() * .85); a[i * 3] = Math.sin(ph) * Math.cos(th) * 440; a[i * 3 + 1] = Math.cos(ph) * 440; a[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * 440; } starGeo.setAttribute('position', new THREE.BufferAttribute(a, 3)); }
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: .85, fog: false, depthWrite: false })); stars.renderOrder = -9; stars.frustumCulled = false; scene.add(stars);
const skyOn = { c: true, s: false };
function setSky(sky, mood) {
  const c = new THREE.Color(sky), hsl = {}; c.getHSL(hsl);
  const gece = mood === 'gece', kapali = mood === 'bulut' || mood === 'yagmur' || mood === 'sis';
  skyU.hor.value.set(sky);
  skyU.top.value.setHSL(gece ? .64 : kapali ? hsl.h : .58, gece ? .5 : kapali ? hsl.s * .5 : .55, gece ? .1 : kapali ? hsl.l * .82 : .58);
  skyU.glow.value.set(gece ? 0x8090c0 : mood === 'aksam' ? 0xff8a40 : mood === 'sabah' ? 0xffb080 : 0xfff2c8); skyU.gs.value = kapali ? .15 : gece ? .35 : 1;
  skyU.sdir.value.set(mood === 'aksam' ? .55 : mood === 'sabah' ? -.55 : .35, mood === 'aksam' || mood === 'sabah' ? .06 : .32, -1).normalize();
  skyOn.s = gece; skyOn.c = mood !== 'sis';
  const cc = new THREE.Color(gece ? 0x3a4670 : kapali ? 0xc8ccd2 : mood === 'aksam' ? 0xffc8a0 : 0xffffff);
  clouds.children.forEach(sp => { sp.material.color.copy(cc); sp.material.opacity = kapali ? .95 : gece ? .4 : .78; });
}
function updateSky(dt) {
  const mini = !!(window.VR && VR.on && !VR.ride);   // VR harp masasında gök kubbesi yok (oda görünür)
  skyDome.visible = !mini; clouds.visible = !mini && skyOn.c; stars.visible = !mini && skyOn.s;
  if (mini) return;
  skyDome.position.copy(camera.position); stars.position.copy(camera.position); clouds.position.set(camera.position.x, 0, camera.position.z);
  for (const sp of clouds.children) { const u = sp.userData; u.a += u.v * dt; sp.position.set(Math.cos(u.a) * u.d, u.y, -Math.abs(Math.sin(u.a)) * u.d - 60); }
}

/* ================= DÜNYA ================= */
const world = new THREE.Group(); scene.add(world);
const levelGroup = new THREE.Group(); scene.add(levelGroup);
let curTheme = -1;
function buildWorld(ti, mood, road) {
  const key = ti + '|' + mood + '|' + road; if (key === curTheme) return; curTheme = key; curMood = mood;
  while (world.children.length) { const c = world.children.pop(); if (c.geometry) c.geometry.dispose(); }
  const B = THEMES[ti], Mo = MOODS[mood] || {}, tt = Mo.t || 0, ro = road - 6;
  const T = Object.assign({}, B, { sky: Mo.sky ? mix(B.sky, Mo.sky, .8) : B.sky, ground: mix(B.ground, Mo.tint, tt), hill: B.hill.map(c => mix(c, Mo.tint, tt)),
    mt: mix(B.mt, Mo.tint, tt * .8), bush: Mo.bush !== undefined ? Mo.bush : mix(B.bush, Mo.tint, tt * .6), sun: Mo.sun || B.sun, hemiG: mix(B.hemiG, Mo.tint, tt) });
  scene.background.set(T.sky); scene.fog.color.set(T.sky); setSky(T.sky, mood); tozRenk = Mo.snow ? 0xffffff : mix(T.ground, 0xffffff, .35); sun.color.set(T.sun); hemi.groundColor.set(T.hemiG);
  const fg = Mo.fog || [70, 200]; scene.fog.near = fg[0]; scene.fog.far = fg[1];
  sun.intensity = 1.0 * (Mo.light || 1); hemi.intensity = 0.64 * (Mo.hemi || Mo.light || 1); fill.intensity = Mo.torch ? .12 : .2;
  rainLines.visible = !!Mo.rain; snowPts.visible = !!Mo.snow;
  groundTex.repeat.set(90, 200); const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 1600), new THREE.MeshLambertMaterial({ color: T.ground, map: groundTex })); ground.receiveShadow = true;
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.05, -650); world.add(ground);
  if (T.lake) { const lake = new THREE.Mesh(new THREE.PlaneGeometry(260, 1500), new THREE.MeshPhongMaterial({ color: T.lake, shininess: 80, specular: 0x9fd8ff })); lake.rotation.x = -Math.PI / 2; lake.position.set(-170, 0, -650); world.add(lake); }
  if (T.river) { const riv = new THREE.Mesh(new THREE.PlaneGeometry(14, 1500), new THREE.MeshPhongMaterial({ color: T.river, shininess: 60 })); riv.rotation.x = -Math.PI / 2; riv.position.set(24 + ro, 0, -650); world.add(riv); }
  const rnd = mulberry(42 + ti * 11);
  const hillGeo = SPH(1, 12, 8);
  for (let i = 0; i < 70; i++) {
    const side = rnd() < .5 ? -1 : 1; if (T.lake && side < 0 && rnd() < .8) continue; const r = 8 + rnd() * 22;
    const h = new THREE.Mesh(hillGeo, new THREE.MeshLambertMaterial({ color: T.hill[i % 4] })); h.scale.set(r, r * (0.18 + rnd() * 0.22), r * (0.8 + rnd() * 0.6)); h.position.set(side * (30 + rnd() * 120), 0, 40 - rnd() * 1300); world.add(h);
  }
  // dağlar: tek malzeme, yüksek olanlarda karlı doruk (kumlu sıcak bölgelerde kar yok); yamaçta ikinci tepe
  const mtGeo = MT_GEO, mtM = new THREE.MeshLambertMaterial({ color: T.mt, flatShading: true }), karM = new THREE.MeshLambertMaterial({ color: 0xf4f6fa, flatShading: true }), sicak = ((T.ground >> 16) & 255) - ((T.ground >> 8) & 255) > 22;
  for (let i = 0; i < (T.mtN || 26); i++) { const side = rnd() < .5 ? -1 : 1; const r = 40 + rnd() * 50, hk = 0.5 + rnd() * 0.6, x = side * (160 + rnd() * 160), z = -100 - rnd() * 1300, ry = rnd() * 6, R = r * .62, H = r * hk * .6;
    const m = new THREE.Mesh(mtGeo, mtM); m.scale.set(R, H, R); m.rotation.y = ry; m.position.set(x, 0, z); world.add(m);
    if (!sicak && hk > .75) { const k = new THREE.Mesh(mtGeo, karM); k.scale.set(R * .3, H * .3, R * .3); k.rotation.y = ry; k.position.set(x, H * .7 + .2, z); world.add(k); }
    if (rnd() < .5) { const m2 = new THREE.Mesh(mtGeo, mtM); m2.scale.set(R * .6, H * .6, R * .6); m2.position.set(x + side * R * .6, 0, z + (rnd() - .5) * r); world.add(m2); } }
  if (T.peri) {   // peri bacaları / kaya kuleleri
    const coneM = new THREE.MeshLambertMaterial({ color: T.hill[3] }), capM = new THREE.MeshLambertMaterial({ color: T.mt });
    for (let i = 0; i < 46 * T.peri; i++) { const side = rnd() < .5 ? -1 : 1, h = 5 + rnd() * 9, x = side * (14 + ro + rnd() * 60), z = 20 - rnd() * 1300;
      const c = new THREE.Mesh(CONE(1.6 + rnd(), h, 8), coneM); c.position.set(x, h / 2, z); world.add(c);
      const k = new THREE.Mesh(CONE(1.3, 1.4, 8), capM); k.position.set(x, h + 0.3, z); world.add(k); }
  }
  if (T.forest) {   // çam ormanı
    const n = Math.round(260 * T.forest), trunk = new THREE.InstancedMesh(CYL(.18, .22, 1.4, 5), new THREE.MeshLambertMaterial({ color: 0x5a3a22 }), n);
    const crown = new THREE.InstancedMesh(CAM_GEO, new THREE.MeshLambertMaterial({ vertexColors: true, color: Mo.crown || mix(0x2f5a2c, Mo.tint, tt * .5) }), n);
    for (let i = 0; i < n; i++) { const side = rnd() < .5 ? -1 : 1; if (T.lake && side < 0) continue; const x = side * (10 + ro + rnd() * 70), z = 30 - rnd() * 1300, s = 0.8 + rnd() * 0.9;
      dummy.position.set(x, .7 * s, z); dummy.scale.set(s, s, s); dummy.updateMatrix(); trunk.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 2.6 * s, z); dummy.updateMatrix(); crown.setMatrixAt(i, dummy.matrix); }
    world.add(trunk); world.add(crown); dummy.scale.set(1, 1, 1);
  }
  if (T.cliff) {   // yol kenarında kayalıklar
    const rockM = new THREE.MeshLambertMaterial({ color: T.mt });
    for (let i = 0; i < 70 * T.cliff; i++) { const side = rnd() < .5 ? -1 : 1, s = 3 + rnd() * 7; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockM);
      r.scale.set(s, s * (0.8 + rnd() * 1.2), s); r.rotation.set(rnd(), rnd() * 6, rnd()); r.position.set(side * (11 + ro + s * 0.6 + rnd() * 30), s * 0.4, 20 - rnd() * 1300); world.add(r); }
  }
  if (T.sur) {   // uzakta şehir surları ve burçlar
    const wm = new THREE.MeshLambertMaterial({ color: 0xb8a88a }), tm = new THREE.MeshLambertMaterial({ color: 0xa8987a });
    const sx = -(17 + ro + 12 * (1 - T.sur)), n = 26;
    const w = new THREE.Mesh(BOX(2.5, 9, 1300), wm); w.position.set(sx, 4.5, -630); w.receiveShadow = true; world.add(w);
    const w2 = new THREE.Mesh(BOX(2, 6, 1300), wm); w2.position.set(sx + 5, 3, -630); world.add(w2);
    for (let k = 0; k < n; k++) { const z = 30 - k * 50 - rnd() * 8, t = new THREE.Mesh(BOX(5, 14, 5), tm); t.position.set(sx, 7, z); t.castShadow = true; world.add(t);
      for (let c = -1; c <= 1; c += 2) { const m = new THREE.Mesh(BOX(1.2, 1.2, 1.2), tm); m.position.set(sx + c * 1.9, 14.6, z); world.add(m); } }
  }
  const bush = new THREE.InstancedMesh(SPH(.6, 6, 4), new THREE.MeshLambertMaterial({ color: T.bush }), 220);
  for (let i = 0; i < 220; i++) { const side = rnd() < .5 ? -1 : 1; dummy.position.set(side * (8 + ro + rnd() * 26), 0.15, 30 - rnd() * 1300); const s = 0.5 + rnd() * 1.1; dummy.scale.set(s * 1.3, s * 0.6, s); dummy.rotation.set(0, rnd() * 6, 0); dummy.updateMatrix(); bush.setMatrixAt(i, dummy.matrix); }
  world.add(bush); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, 0, 0);
  if (Mo.flower) {   // bahar çiçekleri
    const fl = new THREE.InstancedMesh(SPH(.18, 5, 3), new THREE.MeshLambertMaterial({ color: 0xffffff }), 260), cols = [0xf2d23a, 0xe8505a, 0xf4f0f6, 0xb070e0];
    for (let i = 0; i < 260; i++) { const side = rnd() < .5 ? -1 : 1; dummy.position.set(side * (7.5 + ro + rnd() * 20), .12, 30 - rnd() * 1300); dummy.updateMatrix(); fl.setMatrixAt(i, dummy.matrix); fl.setColorAt(i, new THREE.Color(cols[i % 4])); }
    world.add(fl);
  }
}
const MT_GEO = (() => { const g = new THREE.ConeGeometry(1, 1, 9, 3), p = g.attributes.position, r = mulberry(77); for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < .49) { const k = 1 + (r() - .5) * .28; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y + (r() - .5) * .06); } } g.translate(0, .5, 0); g.computeVertexNormals(); return g; })();
// kale kapısı kanatları: menteşe x=0'da; sol kanat +x'e, sağ kanat -x'e uzanır, üstte kemer çeyreği
function kanatGeo(sd) {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(sd * 2.2, 0); sh.lineTo(sd * 2.2, 5.2); sh.absarc(sd * 2.2, 3, 2.2, Math.PI / 2, sd > 0 ? Math.PI : 0, sd < 0); sh.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }); g.translate(0, 0, -.15);
  return merge([P(g, 0x4a3424, Mx(0, 0, 0)), ...[.6, 1.6, 2.6, 3.6].map(y => P(BOX(2.1, .12, .34), 0x2a2a2e, Mx(sd * 1.1, y, 0))),
    P(new THREE.TorusGeometry(.18, .035, 4, 8), 0x9a9aa4, Mx(sd * 1.85, 1.5, .2)), ...[.9, 2.0, 3.1].map(y => P(SPH(.05, 4, 3), 0x9a9aa4, Mx(sd * 1.95, y, .17)))]);
}
const KANAT_L = kanatGeo(1), KANAT_R = kanatGeo(-1);
const KERVAN_AT = merge(at({ renk: 0x8a6a4a, ortu: 0x7a1b2a, kenar: 0xe3a92b }));   // ganimet arabasını çeken at (fa9fd2d'de yanlışlıkla silinmişti)
// sur duvarının kemer üstü: dikdörtgenden kemer oyuğu çıkarılmış taş
const KEMER_UST = (() => { const sh = new THREE.Shape(); sh.moveTo(-2.2, 3); sh.lineTo(-2.2, 6); sh.lineTo(2.2, 6); sh.lineTo(2.2, 3); sh.absarc(0, 3, 2.2, 0, Math.PI, false);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false }); g.translate(0, 0, -1.1); return g; })();
const CAM_GEO = merge([P(CONE(1.35, 2.0, 7), 0xb0b0b0, Mx(0, -.7, 0)), P(CONE(1.05, 1.8, 7), 0xd8d8d8, Mx(0, .2, 0)), P(CONE(.7, 1.4, 7), 0xffffff, Mx(0, 1.0, 0))]);
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 2.2: ganimet sandığı (ahşap, firuze çini kapaklar, altın kuşaklar, kubbeli kapak) ve mermer kaide (basamaklı, altın kuşaklı)
const vcMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const blockGeo = merge([
  P(BOX(1.6, .9, 1.0), 0x7a4a26, Mx(0, .45, 0)),
  P(BOX(1.36, .62, .04), 0x1fa3a8, Mx(0, .46, .5)), P(BOX(1.36, .62, .04), 0x1fa3a8, Mx(0, .46, -.5)),
  ...[-.72, .72].map(x => P(BOX(.1, .94, 1.04), 0xe3a92b, Mx(x, .45, 0))), P(BOX(1.64, .08, 1.04), 0xe3a92b, Mx(0, .88, 0)),
  P(new THREE.CylinderGeometry(.5, .5, 1.6, 10, 1, false, -Math.PI / 2, Math.PI), 0x8a5630, Mx(0, .9, 0, 1, .45, 1, 0, 0, Math.PI / 2)),
  ...[-.4, .4].map(x => P(new THREE.CylinderGeometry(.52, .52, .08, 10, 1, true, -Math.PI / 2, Math.PI), 0xe3a92b, Mx(x, .9, 0, 1, .45, 1, 0, 0, Math.PI / 2))),
  P(BOX(.2, .24, .06), 0xe3a92b, Mx(0, .85, .52))
]);
const pedGeo = merge([
  P(BOX(2.7, .22, 1.8), 0x9a948a, Mx(0, .11, 0)), P(BOX(2.3, 1.06, 1.42), 0xd8d2c4, Mx(0, .75, 0)),
  P(BOX(2.34, .08, 1.46), 0xe3a92b, Mx(0, .34, 0)), P(BOX(2.34, .08, 1.46), 0xe3a92b, Mx(0, 1.18, 0)),
  P(BOX(2.6, .2, 1.7), 0xc4beb0, Mx(0, 1.36, 0)), ...[-1.05, 1.05].map(x => P(CYLo(.1, .1, 1.0, 7), 0xeae4d6, Mx(x, .75, .72)))
]);
const blockMat = vcMat, pedMat = vcMat;
const postGeo = CYL(.16, .2, 3.2, 8), postMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2b }), capGeo = SPH(.26, 8, 6);
const capMat = new THREE.MeshPhongMaterial({ color: 0xe8b33a, specular: 0xfff2b0, shininess: 80 });
const hilalGeo = new THREE.TorusGeometry(.32, .07, 6, 14, Math.PI * 1.35);
const stoneMat = new THREE.MeshLambertMaterial({ color: 0xb8a88c, map: blockTex }), stoneDark = new THREE.MeshLambertMaterial({ color: 0x9a8a72, map: blockTex });
const curbTex = blockTex.clone(); curbTex.needsUpdate = true; const curbMat = new THREE.MeshLambertMaterial({ color: 0xc4b498, map: curbTex });
const woodMat = new THREE.MeshLambertMaterial({ color: 0x7a5232 }), stakeGeo = CONE(.13, 1.5, 5);
const shoulderMat = new THREE.MeshLambertMaterial({ map: groundTex, color: 0xb8a684, transparent: true, opacity: .9 });   // yol kenarı: sıkışmış toprak
const tuftGeo = (() => { const parts = []; for (let k = 0; k < 5; k++) parts.push(P(CONE(.07, .5, 3), 0xffffff, Mx(Math.cos(k * 1.3) * .1, .22, Math.sin(k * 1.3) * .1, 1, 1, 1, Math.cos(k * 2.1) * .35, 0, Math.sin(k * 2.1) * .35))); const g = merge(parts); g.deleteAttribute('color'); return g; })();
const pebGeo = new THREE.DodecahedronGeometry(1, 0);

function labelPlane(L, w, h) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: L.tex, transparent: true, depthWrite: false })); }
function labelSprite(L, sx, sy) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: L.tex, transparent: true, depthWrite: false })); s.scale.set(sx, sy, 1); s.renderOrder = 5; return s; }
function hilalPost(x) {
  const g = new THREE.Group(); const p = new THREE.Mesh(postGeo, postMat); p.position.y = 1.6; p.castShadow = true; g.add(p);
  const c = new THREE.Mesh(capGeo, capMat); c.position.y = 3.3; g.add(c);
  const h = new THREE.Mesh(hilalGeo, capMat); h.position.y = 3.85; h.rotation.z = Math.PI * 0.82; g.add(h);
  g.position.x = x; return g;
}

const VIEW = { objs: new Map(), gates: [] };
function buildLevelView(G) {
  while (levelGroup.children.length) levelGroup.remove(levelGroup.children[0]);
  VIEW.objs.clear(); VIEW.gates = [];
  const mood = moodOf(G.L.i, THEMES[G.L.reg]); buildWorld(G.L.reg, mood, G.road);
  for (const o of G.objs) {
    if (o.t === 'block') {
      const g = new THREE.Group(); const b = new THREE.Mesh(blockGeo, blockMat); b.castShadow = true; b.receiveShadow = true; g.add(b);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .7), new THREE.MeshBasicMaterial({ map: cachedText('+' + o.reward), transparent: true, depthWrite: false })); lab.position.set(0, .6, .51); g.add(lab);
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g });
    } else if (o.t === 'pedestal') {
      const g = new THREE.Group(); const b = new THREE.Mesh(pedGeo, pedMat); b.castShadow = true; b.receiveShadow = true; g.add(b);
      const L = makeLabel(256, 128); drawBig(L, fmt(o.hp)); const lab = labelPlane(L, 2.0, 1.0); lab.position.set(0, .72, .76); g.add(lab);
      const item = new THREE.Group(); item.position.y = 1.5; g.add(item);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 })); glow.scale.set(3.2, 3.2, 1); glow.position.y = o.kind === 'hero' ? 1.6 : 1.0; item.add(glow);
      if (o.kind === 'hero') { const s = new THREE.Mesh(alpG, heroMat); s.scale.set(2.1, 2.1, 2.1); s.rotation.y = Math.PI; s.castShadow = true; item.add(s); }
      else if (o.kind === 'weapon') {
        const bow = new THREE.Group(); const arc = new THREE.Mesh(new THREE.TorusGeometry(.6, .07, 6, 16, Math.PI), capMat); arc.rotation.z = Math.PI / 2; bow.add(arc);
        bow.add(new THREE.Mesh(BOX(.03, 1.2, .03), new THREE.MeshBasicMaterial({ color: 0xfff6d8 })));
        const ar = new THREE.Mesh(BOX(1.3, .06, .06), new THREE.MeshBasicMaterial({ color: M.WEAPONS[Math.min(o.val, M.WEAPONS.length - 1)].c })); ar.position.x = -.2; bow.add(ar); bow.position.y = 1.0; item.add(bow);
      } else {
        const pole = new THREE.Mesh(CYL(.06, .06, 2.4, 6), postMat); pole.position.y = 1.2; item.add(pole);
        const hair = new THREE.Mesh(CONE(.35, 1.0, 8), new THREE.MeshLambertMaterial({ color: 0x2a1a12 })); hair.position.y = 2.0; hair.rotation.x = Math.PI; item.add(hair);
        const h = new THREE.Mesh(hilalGeo, capMat); h.position.y = 2.7; h.rotation.z = Math.PI * 0.82; item.add(h);
      }
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, L, item, shown: o.hp });
    } else if (o.t === 'barricade' && o.araba) {     // araba tabyası
      const g = new THREE.Group(), tente = new THREE.MeshLambertMaterial({ color: 0x8a7a5a }), teker = new THREE.MeshLambertMaterial({ color: 0x3a2a1a });
      for (let k = 0; k < 3; k++) { const x = -o.w / 2 + 1 + k * 2;
        const body = new THREE.Mesh(BOX(1.8, .8, 1.1), woodMat); body.position.set(x, .85, 0); body.castShadow = true; g.add(body);
        const kalkan = new THREE.Mesh(BOX(1.9, .7, .12), tente); kalkan.position.set(x, 1.5, .5); g.add(kalkan);
        [-.65, .65].forEach(dx => { const w = new THREE.Mesh(CYL(.4, .4, .14, 10), teker); w.rotation.x = Math.PI / 2; w.position.set(x + dx, .42, .58); g.add(w); }); }
      const ch = new THREE.Mesh(BOX(o.w, .06, .06), new THREE.MeshLambertMaterial({ color: 0x55585e })); ch.position.set(0, .6, .6); g.add(ch);
      const L = makeLabel(256, 128); drawBig(L, fmt(o.hp), '#ffd9a0'); const lab = labelSprite(L, 2.2, 1.1); lab.position.set(0, 2.6, 0); g.add(lab);
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, L, shown: o.hp });
    } else if (o.t === 'hendek') {      // hendek ve köprü
      const g = new THREE.Group(), hm = new THREE.MeshLambertMaterial({ color: 0x3a2e22 });
      const l = o.bx - o.bw, r = o.bx + o.bw;
      [[-G.road - .2, l], [r, G.road + .2]].forEach(([a, b]) => { if (b - a < .05) return; const t = new THREE.Mesh(BOX(b - a, .08, 2.6), hm); t.position.set((a + b) / 2, .03, 0); g.add(t);
        const su = new THREE.Mesh(BOX(b - a, .02, 2.2), new THREE.MeshPhongMaterial({ color: 0x3a6a80, shininess: 60 })); su.position.set((a + b) / 2, .09, 0); g.add(su); });
      const kopru = new THREE.Mesh(BOX(o.bw * 2, .18, 3.0), woodMat); kopru.position.set(o.bx, .12, 0); kopru.receiveShadow = true; g.add(kopru);
      [-1, 1].forEach(sd => { const rl = new THREE.Mesh(BOX(.1, .5, 3.0), woodMat); rl.position.set(o.bx + sd * o.bw, .4, 0); g.add(rl); });
      const L = makeLabel(256, 128); drawBig(L, t('KÖPRÜ'), '#ffe08a', '#16202e', 80); const lab = labelSprite(L, 2.0, 1.0); lab.position.set(o.bx, 1.6, 0); g.add(lab);
      g.position.set(0, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g });
    } else if (o.t === 'barricade') {
      const g = new THREE.Group(); const beam = new THREE.Mesh(BOX(o.w, .35, .35), woodMat); beam.position.y = .5; beam.castShadow = true; g.add(beam);
      for (let x = -o.w / 2 + .3; x <= o.w / 2 - .2; x += .55) {
        const a = new THREE.Mesh(stakeGeo, woodMat); a.position.set(x, .7, -.1); a.rotation.x = -1.0; a.castShadow = true; g.add(a);
        const b = new THREE.Mesh(stakeGeo, woodMat); b.position.set(x + .27, .7, .1); b.rotation.x = 1.0; g.add(b);
      }
      const L = makeLabel(256, 128); drawBig(L, fmt(o.hp), '#ffd9a0'); const lab = labelSprite(L, 2.2, 1.1); lab.position.set(0, 2.2, 0); g.add(lab);
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, L, shown: o.hp });
    } else if (o.t === 'kervan') {     // ganimet arabası
      const g = new THREE.Group(), body = new THREE.Mesh(BOX(1.9, .9, 2.8), woodMat); body.position.y = 1.0; body.castShadow = true; g.add(body);
      const tent = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.6, 10, 1, false, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0xe8dcc0 })); tent.rotation.set(Math.PI / 2, 0, Math.PI / 2); tent.position.y = 1.45; g.add(tent);
      [[-1, .9], [1, .9], [-1, -.9], [1, -.9]].forEach(([x, z]) => { const w = new THREE.Mesh(CYL(.45, .45, .16, 10), new THREE.MeshLambertMaterial({ color: 0x3a2a1a })); w.rotation.z = Math.PI / 2; w.position.set(x, .45, z); g.add(w); });
      const chest = new THREE.Mesh(BOX(.9, .5, .7), capMat); chest.position.set(0, 1.7, -1.6); g.add(chest);
      const ckr = new THREE.Mesh(KERVAN_AT, foeMat); ckr.position.set(0, 0, -2.9); ckr.castShadow = true; g.add(ckr);   // arabayı çeken at
      const L = makeLabel(256, 128); drawBig(L, fmt(o.hp), '#ffe08a'); const lab = labelSprite(L, 2.2, 1.1); lab.position.set(0, 3.4, 0); g.add(lab);
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, L, shown: o.hp });
    } else if (o.t === 'serbet') {     // şerbet testisi: bakır ibrik, kilim üstünde, çevresinde ışık
      const g = new THREE.Group();
      const kilim = new THREE.Mesh(BOX(1.9, .06, 1.3), new THREE.MeshLambertMaterial({ color: 0x9c2b2b })); kilim.position.y = .03; kilim.receiveShadow = true; g.add(kilim);
      const kenar = new THREE.Mesh(BOX(2.05, .04, 1.45), new THREE.MeshLambertMaterial({ color: 0xd9a441 })); kenar.position.y = .02; g.add(kenar);
      const bakir = new THREE.MeshPhongMaterial({ color: 0xc8743a, specular: 0xffd8a8, shininess: 70, emissive: 0x2a1004 });
      const pr = [[0, 0], [.26, 0], [.34, .1], [.44, .38], [.42, .62], [.24, .86], [.14, 1.02], [.16, 1.22], [.2, 1.3], [0, 1.3]].map(([x, y]) => new THREE.Vector2(x, y));
      const ibrik = new THREE.Group(); ibrik.add(new THREE.Mesh(new THREE.LatheGeometry(pr, 16), bakir));
      const emzik = new THREE.Mesh(new THREE.CylinderGeometry(.035, .07, .62, 8), bakir); emzik.position.set(.42, .78, 0); emzik.rotation.z = -.95; ibrik.add(emzik);
      const kulp = new THREE.Mesh(new THREE.TorusGeometry(.26, .035, 6, 14, Math.PI * 1.2), bakir); kulp.position.set(-.34, .78, 0); kulp.rotation.z = Math.PI * .45; ibrik.add(kulp);
      const kapak = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), capMat); kapak.position.y = 1.36; ibrik.add(kapak);
      ibrik.position.y = .06; ibrik.scale.setScalar(1.25); ibrik.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.add(ibrik);
      [[-.62, .34], [.62, .3], [.5, -.4], [-.5, -.36]].forEach(([x, z]) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(.11, .08, .16, 10), bakir); k.position.set(x, .14, z); g.add(k); });
      const isik = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.45, 32), new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: .55, depthWrite: false }));
      isik.rotation.x = -Math.PI / 2; isik.position.y = .07; g.add(isik);
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, ibrik, isik });
    } else if (o.t === 'tas') {        // mancınık halkası ve düşen taş
      const g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.RingGeometry(o.r - .25, o.r, 28), new THREE.MeshBasicMaterial({ color: 0xe0343f, transparent: true, opacity: .85, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = .05; g.add(ring);
      const fill = new THREE.Mesh(new THREE.CircleGeometry(o.r - .25, 28), new THREE.MeshBasicMaterial({ color: 0xe0343f, transparent: true, opacity: .18, depthWrite: false }));
      fill.rotation.x = -Math.PI / 2; fill.position.y = .04; g.add(fill);
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), stoneDark); rock.castShadow = true; rock.visible = false; g.add(rock);
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, ring, fill, rock });
    } else if (o.t === 'sur') {        // yolu kesen sur duvarı
      const g = new THREE.Group(); const w = new THREE.Mesh(BOX(o.w + .8, 3.2, 1.4), stoneMat); w.position.y = 1.6; w.castShadow = true; w.receiveShadow = true; g.add(w);
      for (let x = -o.w / 2; x <= o.w / 2 + .01; x += 1.2) { const c = new THREE.Mesh(BOX(.7, .7, 1.45), stoneMat); c.position.set(x, 3.55, 0); g.add(c); }
      const kapi = new THREE.Mesh(BOX(2.2, 2.4, .2), new THREE.MeshLambertMaterial({ color: 0x3a2a20 })); kapi.position.set(0, 1.2, .72); g.add(kapi);
      [-1, 1].forEach(sd => { const t = new THREE.Mesh(CYL(1.0, 1.1, 4.6, 8), stoneDark); t.position.set(sd * (o.w / 2 + .6), 2.3, 0); t.castShadow = true; g.add(t); });
      const L = makeLabel(256, 128); drawBig(L, fmt(o.hp), '#ffd9a0'); const lab = labelSprite(L, 2.6, 1.3); lab.position.set(0, 5.0, 0); g.add(lab);
      g.position.set(0, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, L, shown: o.hp });
    } else if (o.t === 'gulle') {      // top güllesi ve uyarı şeridi
      const g = new THREE.Group();
      const lane = new THREE.Mesh(new THREE.PlaneGeometry(o.r * 2, 34), new THREE.MeshBasicMaterial({ color: 0xe0343f, transparent: true, opacity: 0, depthWrite: false }));
      lane.rotation.x = -Math.PI / 2; lane.position.set(o.x, .05, o.z + 17); levelGroup.add(lane);
      const ball = new THREE.Mesh(SPH(o.r * .75, 12, 9), new THREE.MeshPhongMaterial({ color: 0x2a2a30, shininess: 70, specular: 0x777777 })); ball.position.y = o.r * .75; ball.castShadow = true; g.add(ball);
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, lane, ball });
    } else if (o.t === 'gecit') {      // dar geçit: iki yanda kaya duvarı
      const g = new THREE.Group(), rockM = new THREE.MeshLambertMaterial({ color: 0xa89a86, map: blockTex });
      const ww = G.road - o.w + 2.5; [-1, 1].forEach(sd => { const w = new THREE.Mesh(BOX(ww, 4.5, o.len), rockM); w.position.set(sd * (o.w + ww / 2), 2.25, -o.len / 2); w.castShadow = true; w.receiveShadow = true; g.add(w);
        for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + (k % 2) * .5, 0), stoneDark); r.position.set(sd * (o.w + .9 + (k % 2) * .5), 4.6 + (k % 3) * .3, -k * o.len / 4.5); g.add(r); } });
      const L = makeLabel(512, 128); drawBig(L, t('DAR GEÇİT · {n} kişi sığar', { n: M.gecitCap(o.w) }), '#ffd9a0', '#16202e', 64); const lab = labelSprite(L, 5.4, 1.35); lab.position.set(0, 5.2, 0); g.add(lab);
      g.position.set(0, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g });
    } else if (o.t === 'squad') {
      const L = makeLabel(256, 128); drawCount(L, o.n); const spr = labelSprite(L, o.final ? 3.2 : 2.4, o.final ? 1.6 : 1.2); levelGroup.add(spr);
      VIEW.objs.set(o, { spr, L, shown: o.n, seed: Math.random() * 100 });
    } else if (o.t === 'boss') {
      const B = M.BOSSES[o.id];
      const atli = !!M.FOES[B.tip].atli;
      const geo = komutanG(o.id);
      const m = new THREE.Mesh(geo, foeMat); const sc = atli ? 2.6 : 3.4; m.scale.set(sc, sc, sc); m.rotation.y = Math.PI; m.castShadow = true;
      const g = new THREE.Group(); g.add(m);
      const aura = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 32), new THREE.MeshBasicMaterial({ color: 0xe0343f, transparent: true, opacity: .45, depthWrite: false })); aura.rotation.x = -Math.PI / 2; aura.position.y = .04; g.add(aura);   // komutanın ayağında kızıl halka
      const L = makeLabel(512, 128); drawBossBar(L, B.ad, o.hp, o.max); const spr = labelSprite(L, 5.2, 1.3); spr.position.y = (atli ? 2.3 : 1.6) * sc + 1.6; g.add(spr);
      g.position.set(o.x, 0, o.z); levelGroup.add(g); VIEW.objs.set(o, { g, L, shown: o.hp, m, base: sc });
    }
  }
  for (const gt of G.gates) {
    const g = new THREE.Group(); const panels = [];
    const n = gt.opts.length, lw = 2 * G.road / n;
    gt.opts.forEach((op, k) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(lw - .4, 2.6 * 160 / 128 * .85), new THREE.MeshBasicMaterial({ map: gateTex(op), transparent: true, depthWrite: false, side: THREE.DoubleSide })); p.position.set(-G.road + (k + .5) * lw, 1.7, 0); g.add(p); panels.push(p); });
    for (let k = 0; k <= n; k++) g.add(hilalPost(-G.road + k * lw));
    const lento = new THREE.Mesh(BOX(2 * G.road + .3, .16, .16), postMat); lento.position.y = 3.05; g.add(lento); const zr = new THREE.Mesh(BOX(2 * G.road + .32, .05, .17), capMat); zr.position.y = 2.95; g.add(zr);
    g.position.z = gt.z; levelGroup.add(g); VIEW.gates.push({ gt, panels, anim: -1, t: 0 });
  }
  // Bizans kalesi (bölüm sonu)
  const fz = G.L.endZ - 12, f = new THREE.Group();
  [-1, 1].forEach(sd => { const w = new THREE.Mesh(BOX(14.8, 6, 2.2), stoneMat); w.position.set(sd * 9.6, 3, 0); w.castShadow = true; w.receiveShadow = true; f.add(w); });   // kapı açıklığı bırakan sur
  const ust = new THREE.Mesh(KEMER_UST, stoneMat); ust.castShadow = true; f.add(ust);
  const esik = new THREE.Mesh(BOX(4.4, .08, 2.4), stoneDark); esik.position.set(0, .04, 0); f.add(esik);
  const cg = BOX(.8, .8, 2.3); for (let x = -16.5; x <= 16.6; x += 1.5) { const c = new THREE.Mesh(cg, stoneMat); c.position.set(x, 6.4, 0); f.add(c); }
  [-8, 8].forEach(x => { const t = new THREE.Mesh(CYL(2.4, 2.6, 9, 10), stoneDark); t.position.set(x, 4.5, 0); t.castShadow = true; f.add(t); for (let a = 0; a < 10; a++) { const c = new THREE.Mesh(BOX(.7, .8, .7), stoneDark); const an = a / 10 * Math.PI * 2; c.position.set(x + Math.cos(an) * 2.2, 9.4, Math.sin(an) * 2.2); f.add(c); } });
  // kemerli kale kapısı: taş kemer, demir kuşaklı ahşap kanatlar; zaferde kanatlar açılır (gizlenir), kemer kalır
  const kL = new THREE.Mesh(KANAT_L, vcMat), kR = new THREE.Mesh(KANAT_R, vcMat); kL.position.set(-2.2, 0, .9); kR.position.set(2.2, 0, .9); f.add(kL); f.add(kR);
  const gate = { kL, kR, acik: -1 };
  const kemer = new THREE.Mesh(new THREE.TorusGeometry(2.42, .32, 5, 14, Math.PI), stoneDark); kemer.position.set(0, 3.0, 1.2); f.add(kemer);
  [-1, 1].forEach(sd => { const ay = new THREE.Mesh(BOX(.62, 3.0, .7), stoneDark); ay.position.set(sd * 2.42, 1.5, 1.2); f.add(ay);
    [-8, 8].forEach(x => { for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(BOX(.22, .9, .1), new THREE.MeshBasicMaterial({ color: 0x1a140e })); m.position.set(x + sd * 1.2, 4.2 + k * 2.4, 2.62); f.add(m); } }); });
  const banners = [];[-4, 4, -12.5, 12.5].forEach(x => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.6, 8, 2), enemyFlagMat(G.L.sf)); b.position.set(x, 4.2, 1.15); f.add(b); banners.push(b); });
  f.position.z = fz; levelGroup.add(f); VIEW.fort = { gate, banners };
  // yol ve kenar taşları
  const len = G.L.len + 60, cz = 20 - len / 2;
  roadTex.repeat.set(3, len / 4);
  roadTex.repeat.set(Math.max(1, G.lanes * .75), len / 7.5);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(G.road * 2, len), new THREE.MeshLambertMaterial({ map: roadTex, color: mood === 'gece' ? 0x7a86a4 : mood === 'yagmur' ? 0xa4a8b0 : mood === 'kis' ? 0xe8ecf0 : 0xd6cdbf })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, cz); road.receiveShadow = true; levelGroup.add(road);
  curbTex.repeat.set(len / 3, 1); [-1, 1].forEach(s => { const w = new THREE.Mesh(BOX(.6, .7, len), curbMat); w.position.set(s * (G.road + .3), .35, cz); w.receiveShadow = true; w.castShadow = true; levelGroup.add(w);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, len), shoulderMat); sh.rotation.x = -Math.PI / 2; sh.position.set(s * (G.road + 1.7), .02, cz); sh.receiveShadow = true; levelGroup.add(sh); });
  if (S.q !== 'dusuk') { const n = Math.min(600, Math.round(len * .9)), rnd = mulberry(G.L.i * 17 + 3), T0 = THEMES[G.L.reg], Mo = MOODS[mood] || {};   // yol kenarında çimen tutamları ve çakıl
    const tuft = new THREE.InstancedMesh(tuftGeo, new THREE.MeshLambertMaterial({ color: Mo.bush !== undefined ? Mo.bush : mix(T0.bush, 0xc8c070, .25) }), n);
    for (let i = 0; i < n; i++) { const s = rnd() < .5 ? -1 : 1; dummy.position.set(s * (G.road + .75 + rnd() * 3.2), 0, 20 - rnd() * len); const k = .5 + rnd() * .9; dummy.scale.set(k, k * (.7 + rnd() * .7), k); dummy.rotation.set(0, rnd() * 6, 0); dummy.updateMatrix(); tuft.setMatrixAt(i, dummy.matrix); }
    const peb = new THREE.InstancedMesh(pebGeo, stoneDark, n >> 1);
    for (let i = 0; i < n >> 1; i++) { const s = rnd() < .5 ? -1 : 1; dummy.position.set(s * (G.road + .8 + rnd() * 2.6), .05, 20 - rnd() * len); const k = .12 + rnd() * .3; dummy.scale.set(k, k * .6, k); dummy.rotation.set(rnd(), rnd() * 6, 0); dummy.updateMatrix(); peb.setMatrixAt(i, dummy.matrix); }
    levelGroup.add(tuft); levelGroup.add(peb); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, 0, 0); }
  // yol boyu sancaklar
  for (let z = -10; z > G.L.endZ; z -= 40) [-1, 1].forEach(s => { const p = new THREE.Group(); const pole = new THREE.Mesh(CYL(.07, .07, 4, 6), postMat); pole.position.y = 2; p.add(pole); const fl = new THREE.Mesh(FLAG_GEO, flagMat); fl.position.set(s * -.6, 3.1, 0); if (s < 0) fl.rotation.y = Math.PI; p.add(fl);
    if ((MOODS[mood] || {}).torch && S.q !== 'dusuk') { const fire = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fire.scale.set(2.4, 2.4, 1); fire.position.y = 4.2; p.add(fire); }
    p.position.set(s * (G.road + 1.4), 0, z); levelGroup.add(p); });
  arrowMat.color.set(M.WEAPONS[0].c);
  DEAD.length = 0; lostSeen = G.lost; lossPop = 0;
}
const GULLE_SPIN = 14;
const SYM = { '+': '+', 'x': '×', '-': '−', '/': '÷' };
const gateCache = {};
function gateTex(o) {   // 2.2: çini çerçeveli kapı levhası (iyi: firuze, kötü: kızıl), içte parıltı
  const key = o.op + o.v; if (gateCache[key]) return gateCache[key];
  const good = o.op === '+' || o.op === 'x'; const L = makeLabel(256, 160), { ctx } = L;
  const g = ctx.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, good ? 'rgba(70,210,214,.78)' : 'rgba(236,84,84,.78)'); g.addColorStop(1, good ? 'rgba(16,120,126,.66)' : 'rgba(150,24,36,.66)');
  ctx.fillStyle = g; rr(ctx, 6, 6, 244, 148, 18); ctx.fill();
  const sh = ctx.createLinearGradient(0, 0, 256, 160); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(.45, 'rgba(255,255,255,0)'); ctx.fillStyle = sh; rr(ctx, 6, 6, 244, 148, 18); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(240,196,90,.95)'; rr(ctx, 8, 8, 240, 144, 16); ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,248,220,.8)'; rr(ctx, 17, 17, 222, 126, 10); ctx.stroke();
  ctx.fillStyle = 'rgba(240,196,90,.95)'; [[20, 20], [236, 20], [20, 140], [236, 140]].forEach(([x, y]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); });
  ctx.font = `800 88px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeStyle = good ? 'rgba(6,50,56,.85)' : 'rgba(70,10,16,.85)'; const t = SYM[o.op] + o.v;
  ctx.strokeText(t, 128, 86); ctx.fillStyle = '#fff'; ctx.fillText(t, 128, 86); L.tex.needsUpdate = true;
  return gateCache[key] = L.tex;
}

/* toz bulutları */
const puffs = []; for (let i = 0; i < 110; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); puffs.push({ s, life: 0, size: 1 }); }
let puffI = 0;
function puff(x, y, z, size = 1.2, toz) { const p = puffs[puffI++ % puffs.length]; p.s.position.set(x, y, z); p.max = p.life = toz ? 0.9 : 0.45; p.size = size; p.toz = !!toz; p.s.material.color.setHex(toz ? tozRenk : 0xffffff); p.s.visible = true; }
let tozRenk = 0xd8c8a8;

/* 2.2 kıvılcımlar: kapı geçişi, kırılan engel, çarpışma, Alp ve yay kazanımı, zafer (katkılı parıltı, yerçekimiyle düşer) */
const SPK = []; for (let i = 0; i < 120; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.visible = false; scene.add(sp); SPK.push({ sp, life: 0, vx: 0, vy: 0, vz: 0, max: 1 }); }
let spkI = 0;
function kivilcim(x, y, z, color, n, hiz) {
  if (S.q === 'dusuk') n = Math.ceil(n / 2);
  for (let k = 0; k < n; k++) { const p = SPK[spkI++ % SPK.length], a = Math.random() * Math.PI * 2, v = hiz * (.4 + Math.random() * .8);
    p.sp.position.set(x, y, z); p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v * .6; p.vy = 2 + Math.random() * hiz; p.life = p.max = .5 + Math.random() * .5; p.sp.material.color.setHex(color); p.sp.visible = true; }
}
function zafer(x, z) { for (let k = 0; k < 4; k++) setTimeout(() => { if (mode === 'menu') return; kivilcim(x + (Math.random() - .5) * 8, 4 + Math.random() * 3, z - 6 - Math.random() * 6, k % 2 ? 0xffd060 : 0x7af0f0, 22, 7); }, k * 260); }
let tozT = 0;
function updateFx(dt) {
  for (const p of SPK) if (p.life > 0) { p.life -= dt; p.vy -= 9 * dt; p.sp.position.x += p.vx * dt; p.sp.position.y = Math.max(.05, p.sp.position.y + p.vy * dt); p.sp.position.z += p.vz * dt;
    const k = p.life / p.max; p.sp.scale.setScalar(.25 + .45 * k); p.sp.material.opacity = k; if (p.life <= 0) p.sp.visible = false; }
  // ordunun ardında toz: yürürken kenarlardan ve arkadan kalkar (kar, yağmur ve taş yolda azalır)
  if (G && (mode === 'play' && !paused || G.state === 'march') && G.count > 0 && S.q !== 'dusuk') {
    tozT -= dt; if (tozT <= 0) { tozT = G.serbetT > 0 ? .03 : .07; const w = Math.min(4.5, 1 + Math.sqrt(G.count) * .16);
      puff(G.x + (Math.random() - .5) * w * 2, .35, G.z + w * .9 + Math.random(), .9 + Math.random() * .8, true); }
  }
}

/* ================= EKRAN YARDIMCILARI ================= */
const pops = $('pops'); const _v = new THREE.Vector3();
function toScreen(x, y, z) { _v.set(x, y, z).project(camera); return { x: (_v.x * 0.5 + 0.5) * window.innerWidth, y: (-_v.y * 0.5 + 0.5) * window.innerHeight, vis: _v.z < 1 }; }
function popup(text, x, y, z, cls = '') { if (text === '+0' || (pops.childElementCount >= 8 && !/gold/.test(cls))) return; const p = toScreen(x, y, z);   // 2.5.7: tavanda '+0' gösterilmez; ekranda en çok 8 yazı (iPhone'da akıcılık)
  const d = document.createElement('div'); d.className = 'pop ' + cls; d.textContent = text; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; pops.appendChild(d); setTimeout(() => d.remove(), 1150); }
function banner(text, sub) { const old = $('banner'); if (old) old.remove(); const d = document.createElement('div'); d.id = 'banner'; d.innerHTML = text + (sub ? '<small>' + sub + '</small>' : ''); document.body.appendChild(d); setTimeout(() => d.remove(), 2300); }
const starHtml = (n, total = 3) => { let s = ''; for (let k = 0; k < total; k++) s += '<i class="star' + (k < n ? '' : ' off') + '" style="animation-delay:' + (0.25 + k * 0.25) + 's"></i>'; return s; };

/* ================= OYUN DURUMU ================= */
let G = null, mode = 'menu', paused = false, hintT = 0, camX = 0, camZ = 0, lastRes = null, firstWin = false;
let FREE = false;   // G82 Serbest Akın: 1923 bölümün herhangi birinden rastgele bir akın, ilerlemeye dokunmaz, puan ve akçe kazandırır
function freeUp(i) { const n = M.nominalUp(i), u = {}; for (const k in n) u[k] = Math.max(S.up[k] || 0, Math.round(n[k])); return u; }
function startFree(i) {
  if (i == null) { let k = 0; do { i = Math.floor(Math.random() * NL); k++; } while (k < 20 && S.free.last && Math.abs(i - S.free.last) < 50); }
  S.free.last = i; startGame(i, true);
}
function startGame(i, free) {
  FREE = !!free && !MAC;
  G = M.newGame(i, FREE ? freeUp(i) : S.up); buildLevelView(G); camX = 0; camZ = 0;
  mode = 'play'; paused = false; hintT = (i === 0 || FREE) && !S.tips.move ? 99 : 0; dragSum = 0; coachHide();
  show(null); $('hLvl').textContent = t('Bölüm {n}', { n: i + 1 }); updateWeapon();
  drumOn = true; drumT = 0.3; unlockAudio();
  voxBolum = {}; voxYukle(); setTimeout(() => { if (mode === 'play' && G) vox('basla'); }, 900);
  if (MAC) { $('hLvl').textContent = MAC.bk + ' – ' + MAC.rk; banner(MAC.bk + ' ordusu', MAC.rk + ' kalesine'); } else if (FREE) { const SF = M.SEFERLER[M.seferOf(i)]; $('hLvl').textContent = t('Serbest Akın'); banner(t('Serbest Akın'), SF.ad + ' · ' + SF.yil); } else banner(G.L.ad, M.REGIONS[G.L.reg].ad);
}
function previewLevel(i) { G = M.newGame(i, S.up); buildLevelView(G); camX = 0; camZ = 0; mode = 'menu'; drumOn = false; }
function updateWeapon() { const w = M.WEAPONS[G.wTier]; $('weapon').innerHTML = w.ad + '<small>×' + D.dec(w.m) + '</small>'; arrowMat.color.set(w.c); }

/* girdi: parmağını kaydır */
let drag = false, lx = 0, keyDir = 0, dragSum = 0;
let tapT = 0, tapX = 0;
window.addEventListener('pointerdown', e => { unlockAudio(); if (mode !== 'play' || paused) return; drag = true; lx = e.clientX; tapT = performance.now(); tapX = e.clientX; });
// Sipahi Gözü'nde kısa dokunuş (kaydırmadan) = darbe
window.addEventListener('pointerup', e => { if (sipahiGozu() && performance.now() - tapT < 220 && Math.abs(e.clientX - tapX) < 10 && e.target.tagName !== 'BUTTON') darbe(); });
window.addEventListener('pointermove', e => { if (!drag || !G) return; const dx = e.clientX - lx; lx = e.clientX; dragSum += Math.abs(dx); G.tx += dx / Math.min(window.innerWidth, 520) * 13; });
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, () => drag = false));
window.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.code === 'KeyA') keyDir = -1; if (e.key === 'ArrowRight' || e.code === 'KeyD') keyDir = 1; if (e.key === 'Escape') { if (mode === 'play' && !paused) pause(true); else if (curScr && curScr !== 'menu') padBack(); } if (e.key === 'F11' && HOST) { e.preventDefault(); S.fs = S.fs ? 0 : 1; persist(); applyFullscreen(); } });
window.addEventListener('keyup', e => { if (['ArrowLeft', 'ArrowRight'].includes(e.key) || e.code === 'KeyA' || e.code === 'KeyD') keyDir = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play' && !paused) pause(true); });

const HIS = (k) => { if (window.His && !(window.VR && VR.on)) His.olay(k); };   // G117 oyun hissi: sarsıntı + vuruş duraklaması + titreşim (VR'da kapalı)
function handleEvents() {
  for (const e of G.events) {
    switch (e.type) {
      case 'gain': popup('+' + e.v, e.x, 1.8, e.z); SFX.gain(); break;
      case 'loot': if (e.v >= 50) vox('ganimet'); popup(t('+{n} akçe', { n: e.v }), e.x, 3, e.z, 'gold'); SFX.buy(); break;
      case 'serbet': { setTimeout(() => vox('serbet'), 700); const v = VIEW.objs.get(e.o); if (v) v.die = 0.3; popup(t('Şerbet! Akıncılar coştu'), G.x, 3.4, G.z - G.Rz, 'gold');
        kivilcim(e.o.x, 1.2, e.o.z, 0xffc860, 18, 5); if (!ornek('kin', { ses: 0.8, hiz: 1.15 })) SFX.buy(); tone(520, 0.12, 'sine', 0.08, 0.3); setTimeout(() => tone(780, 0.16, 'sine', 0.07, 0.3), 110);
        if (window.Titresim && Titresim.hafif) Titresim.hafif(); break; }
      case 'serbetKacti': { const v = VIEW.objs.get(e.o); if (v) v.die = 0.3; break; }
      case 'tas': { const v = VIEW.objs.get(e.o); if (v) { v.g.visible = false; } puff(e.o.x, .8, e.o.z, 3.4); puff(e.o.x + 1, 1.2, e.o.z, 2.4); if (!ornek('carpma', { ses: 0.7, hiz: 0.7 })) noise(0.3, 0.2, 300); tone(90, 0.3, 'sine', 0.15, 0.5);
        HIS('buyuk'); if (e.v) { lossShown += e.v; popup('−' + e.v, G.x, 2.6, G.z, 'bad'); } break; }
      case 'gate': { popup((e.d >= 0 ? '+' : '') + e.d, e.x, 2.5, e.z - 1, e.d >= 0 ? '' : 'bad'); e.d >= 0 ? SFX.good() : (SFX.bad(), HIS('kucuk')); const v = VIEW.gates.find(v => v.gt === e.g); if (v) { v.anim = e.g.idx; v.t = 0; } kivilcim(e.x, 1.7, e.z, e.d >= 0 ? 0x7af0f0 : 0xff6a5a, 18, 5); break; }
      case 'weapon': kivilcim(e.x, 2, e.z, 0xffd060, 20, 6); popup(M.WEAPONS[e.w].ad + '!', e.x, 3, e.z, 'gold'); SFX.weapon(); updateWeapon(); break;
      case 'hero': kivilcim(e.x, 2, e.z, 0xffd060, 24, 6); popup(t('Altın Alp katıldı!'), e.x, 3.2, e.z, 'gold'); if (G.heroes >= 3) achieve('ALP3'); SFX.hero(); break;
      case 'troops': popup(t('+{n} akıncı', { n: e.v }), e.x, 3, e.z, 'gold'); SFX.good(); break;
      case 'gulleWarn': tone(70, 0.25, 'sine', 0.12, 0.4); noise(0.2, 0.12, 200); break;
      case 'crash': if (G.peak > 20 && G.count < G.peak * 0.35) vox('bozgun'); lossShown += e.v; popup((e.gecit ? t('Sıkıştı −') : e.hendek ? t('Hendek −') : e.gulle ? t('Gülle −') : '−') + e.v, e.x, 2.4, e.z, 'bad'); SFX.crash(); HIS(e.v >= 20 || e.gulle ? 'buyuk' : 'orta'); break;
      case 'break': { const v = VIEW.objs.get(e.o); if (v) v.die = 0.3; puff(e.o.x, 1, e.o.z, 2.4); puff(e.o.x + .6, 1.4, e.o.z, 1.8); kivilcim(e.o.x, 1.2, e.o.z, 0xffc070, 14, 7); SFX.break(); HIS('orta'); break; }
      case 'hit': SFX.tick(); if (Math.random() < .4) puff(e.x + (Math.random() - .5) * 2, .8, e.z, .9); break;
      case 'clash': vox('hucum'); SFX.tick(); if (Math.random() < .5) puff(e.x + (Math.random() - .5) * 2.5, .9, e.z, 1.4); if (Math.random() < .35) kivilcim(e.x + (Math.random() - .5) * 2.5, 1.1, e.z, 0xffe0a0, 4, 4); break;
      case 'bossHit': vox('ok'); if (Math.random() < .3) { puff(e.x + (Math.random() - .5) * 2, 1, e.z, 1.6); if (!ornek('vurus', { ses: 0.4, ara: 0.12 })) noise(0.1, 0.06, 600); } break;
      case 'win': vox('zafer'); HIS('buyuk'); VIEW.fort.banners.forEach(b => { b.material = flagMat; }); zafer(G.x, G.z); VIEW.fort.gate.acik = 0; davul(0, true); break;
    }
  }
}

function macFinish(win) {
  mode = 'over'; drumOn = false;
  const stars = win ? M.starsOf(G) : 0, prog = win ? 1 : M.progress(G), [f, a] = macScore(win, stars, prog);
  const line = '<b>' + MAC.bk + ' ' + f + ' - ' + a + ' ' + MAC.rk + '</b>';
  MAC.res = { win, stars, prog };
  if (win) {
    $('wTitle').textContent = 'ZAFER!'; $('wStars').innerHTML = starHtml(stars);
    $('wStats').innerHTML = line + '<br>' + MAC.rakip + ' kalesi düştü.<br>Sağ kalan akıncı: <b>' + G.count + '</b> · Dağıtılan rakip askeri: <b>' + fmt(G.kills) + '</b>';
    show('win'); fanfare(); for (let k = 0; k < stars; k++) setTimeout(() => SFX.star(k), 300 + k * 250);
  } else {
    $('lTip').innerHTML = line + '<br>Kaleye %' + Math.round(prog * 100) + ' yaklaştın. ' + (prog >= .8 ? 'Kıl payı: maç berabere yazıldı.' : 'Bir dahaki hafta takım konuşmasıyla odağı yükselt.');
    show('lose'); sadHorn();
  }
}
function freeFinish(win) {
  mode = 'over'; drumOn = false;
  const score = Math.round(G.kills + G.count * 5 + (win ? 500 + G.loot : 0)), gain = Math.round(M.rewardOf(G, win, false) * 0.5);
  const rekor = score > (S.free.best || 0); if (rekor) S.free.best = score; S.free.n = (S.free.n || 0) + 1; S.coins += gain; persist();
  lastRes = { i: G.i, win, stars: 0, gain, free: true };
  const SF = M.SEFERLER[M.seferOf(G.i)], yer = SF.ad + ' · ' + SF.yil + '<br>' + G.L.ad;
  const sat = t('Akın puanı') + ': <b>' + fmt(score) + '</b>' + (rekor ? ' · <span class="hint">' + t('Yeni rekor!') + '</span>' : '<br>' + t('Rekorun') + ': <b>' + fmt(S.free.best) + '</b>');
  if (win) {
    $('wTitle').textContent = t('ZAFER!'); $('wStars').innerHTML = ''; $('wEpi').hidden = true;
    $('wStats').innerHTML = yer + '<br>' + sat + '<br>' + t('Dağıtılan düşman askeri') + ': <b>' + fmt(G.kills) + '</b>';
    $('wGain').textContent = gain; $('wNext').textContent = t('YENİ AKIN');
    show('win'); fanfare();
    if (window.BildirimOrtak) (BildirimOrtak.basari(), window.Titresim && Titresim.basari());
  } else {
    $('lTip').innerHTML = yer + '<br>' + sat; $('lGain').textContent = gain;
    show('lose'); sadHorn();
  }
}
function finish(win) {
  if (MAC) { macFinish(win); return; }
  if (FREE) { freeFinish(win); return; }
  mode = 'over'; drumOn = false;
  const i = G.i, before = S.stars[i] || 0;
  firstWin = win && !before;
  const gain = M.rewardOf(G, win, firstWin);
  S.coins += gain;
  let stars = 0;
  if (win) { stars = M.starsOf(G); S.stars[i] = Math.max(before, stars); if (S.unlocked < i + 2) S.unlocked = Math.min(NL, i + 2); }
  persist();
  lastRes = { i, win, stars, gain };
  if (win) {
    const sfi = M.seferOf(i), SF = M.SEFERLER[sfi], last = i === M.SEF0[sfi] + SF.n - 1;
    $('wTitle').textContent = last ? SF.zafer : t('ZAFER!');
    $('wStars').innerHTML = starHtml(stars);
    $('wStats').innerHTML = (last ? '' : t('{a} geçildi.', { a: G.L.ad }) + '<br>') + t('Sağ kalan akıncı') + ': <b>' + G.count + '</b>' + (G.heroes ? ' · ' + t('Altın Alp') + ': <b>' + G.heroes + '</b>' : '') + '<br>' + t('Dağıtılan düşman askeri') + ': <b>' + fmt(G.kills) + '</b>' + (G.loot ? '<br>' + t('Kervan ganimeti') + ': <b>' + G.loot + ' ' + t('akçe') + '</b>' : '') + (!last && canUpgrade() ? '<br><span class="hint">' + t('Ordugâh\'ta yeni geliştirme alabilirsin!') + '</span>' : '');
    winAchievements(i, stars, last, sfi);
    $('wEpi').hidden = !last;
    if (last) $('wEpi').textContent = SF.epilog + (i < NL - 1 ? t(' Sıradaki sefer: {a}!', { a: M.SEFERLER[sfi + 1].ad }) : t(' Bütün seferleri tamamladın: 1923 bölümün hepsi senin.'));
    $('wGain').textContent = gain;
    $('wNext').textContent = t(i === NL - 1 ? 'SEFER HARİTASI' : last ? 'YENİ SEFER' : 'DEVAM');
    show('win'); fanfare(); for (let k = 0; k < stars; k++) setTimeout(() => SFX.star(k), 300 + k * 250);
    if (firstWin) maybeAskRate(i);
    if (window.BildirimOrtak) (BildirimOrtak.basari(), window.Titresim && Titresim.basari());
  } else {
    let tip;
    if (G.wTier === 0 && G.L.objs.some(o => o.t === 'pedestal')) tip = t('Kaideleri okla sıfırla: daha güçlü bir yay, ordunun gücünü katlar.');
    else if (G.peak < 30) tip = t('Kapılarda doğru tarafı seç. Ordun büyük olmadan bölüm sonuna varma.');
    else if (G.L.boss) tip = t('Dev, ok gücünle eriyor. Ordugâh\'ta Ok Ucu ve Kemankeşhane\'yi geliştir.');
    else tip = t('Ordugâh\'ta akıncılarını güçlendir ya da eski bölümleri yıldızlayıp akçe topla.');
    $('lTip').textContent = tip; $('lGain').textContent = gain;
    show('lose'); sadHorn();
  }
}

/* ================= EKRANLAR ================= */
const SCR = { help: 'scrHelp', menu: 'scrMenu', levels: 'scrLevels', camp: 'scrCamp', brief: 'scrBrief', pause: 'scrPause', win: 'scrWin', lose: 'scrLose', set: 'scrSet', sil: 'scrSil', full: 'scrFull' };
let curScr = 'menu';
function show(n) {
  if (n) coachHide();   // açık kalan ipucu kartı zafer/yenilgi yazısının altında kalmasın
  for (const k in SCR) $(SCR[k]).hidden = k !== n;
  const sorudan = n === 'set' && curScr === 'sil';   // silme sorusundan dönüş: odak yeniden "Verilerimi sil"de
  curScr = n;
  const playing = n === null || n === 'pause';
  $('hud').hidden = !playing; $('weapon').hidden = !playing; $('sndBtn').hidden = !(n === 'menu' || n === 'pause'); $('setBtn').hidden = !(n === 'menu' || n === 'pause') || !!MAC;
  if (n === 'set') renderSet();
  if (sorudan) $('setErase').focus();
  setTimeout(() => { const sc = n && $(SCR[n]); if (sc && padActive && !sorudan && n !== 'sil') {   // sil: seçim silHayir'da kalır
    const b = sc.querySelector('.big:not([hidden]),button:not([disabled]):not([hidden])'); if (b) b.focus(); } }, 30);
  if (n === 'menu') renderMenu(); if (n === 'levels') renderLevels(); if (n === 'camp') renderCamp();
}
const upCapNow = () => M.upCap(M.seferOf(Math.min(NL, S.unlocked) - 1));
const canUpgrade = () => M.UPG.some(u => S.up[u.k] < upCapNow() && S.coins >= M.upCost(u, S.up[u.k]));
let campFrom = 'menu';
function openCamp(from) { campFrom = from; show('camp'); }
const nextLevel = () => Math.min(NL - 1, S.unlocked - 1);
function renderMenu() {
  const i = nextLevel(); $('mCoins').textContent = S.coins; $('mStars').textContent = t('{a} / {b} yıldız', { a: totalStars(), b: NL * 3 });
  const fr = S.tab === 'free' && !MAC; $('tFree').setAttribute('aria-selected', fr); $('tSefer').setAttribute('aria-selected', !fr); $('tFree').parentNode.hidden = !!MAC;
  $('bPlayTxt').textContent = fr ? t('AKINA ÇIK') : t('SEFERE ÇIK');
  $('bPlaySub').textContent = fr ? (S.free.best ? t('Rekor: {n}', { n: fmt(S.free.best) }) : t('1071\'den 1923\'e rastgele bir akın')) : t('Bölüm {n}', { n: i + 1 }) + ' · ' + M.LEVELS[i].ad; $('creditEn').textContent = D.lang === 'en' ? 'A Mr. Anduv! production.' : '';
  $('bCamp').classList.toggle('notify', canUpgrade());
}
let regionSel = -1, seferSel = -1;
const sefOfReg = r => M.seferOf(M.REG0[r]);
function renderLevels() {
  if (regionSel < 0) regionSel = M.regionOf(nextLevel());
  if (seferSel < 0) seferSel = sefOfReg(regionSel);
  $('lStars').textContent = totalStars() + ' / ' + NL * 3;
  if (seferSel >= NSF) seferSel = NSF - 1;   // 1923 bölüm: son sefer 1923, sonrası yok
  $('sPrev').disabled = seferSel === 0; $('sNext').disabled = seferSel >= NSF - 1;
  const grid = $('grid'), tabs = $('tabs'); grid.innerHTML = ''; tabs.innerHTML = '';
  const SF = M.SEFERLER[seferSel];
  $('sName').textContent = t('{n}. Sefer: {a}', { n: seferSel + 1, a: SF.ad }); $('sSub').textContent = SF.yil + ' · ' + SF.alt;
  if (sefOfReg(regionSel) !== seferSel) regionSel = M.SEFR0[seferSel];
  for (let r = M.SEFR0[seferSel]; r < M.SEFR0[seferSel] + SF.nb; r++) {
    const R = M.REGIONS[r], r0 = M.REG0[r], rn = M.regLen(r), lock = r0 + 1 > S.unlocked; let st = 0; for (let k = 0; k < rn; k++) st += S.stars[r0 + k] || 0;
    const b = document.createElement('button'); b.className = 'tab' + (lock ? ' locked' : ''); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', r === regionSel);
    b.innerHTML = R.ad + '<small>' + (lock ? t('Kilitli') : t('{a} / {b} yıldız', { a: st, b: rn * 3 })) + '</small>';
    b.addEventListener('click', () => { SFX.click(); regionSel = r; renderLevels(); });
    tabs.appendChild(b);
  }
  $('regionHead').textContent = M.REGIONS[regionSel].alt;
  const selTab = tabs.querySelector('[aria-selected="true"]'); if (selTab) tabs.scrollLeft = Math.max(0, selTab.offsetLeft - (tabs.clientWidth - selTab.offsetWidth) / 2);
  for (let k = 0; k < M.regLen(regionSel); k++) {
    const i = M.REG0[regionSel] + k, L = M.LEVELS[i], lock = i + 1 > S.unlocked;
    const b = document.createElement('button'); b.className = 'lv' + (lock ? ' lock' : '') + (i === nextLevel() && !lock ? ' cur' : '');
    let inner = '';
    if (L.boss) { const bo = L.objs.find(o => o.t === 'boss'); inner += '<span class="tag">' + M.BOSSES[bo.id].ad.toLocaleUpperCase(D.lang) + '</span>'; }
    inner += '<span class="n">' + (lock ? '<svg width="22" height="26" viewBox="0 0 22 26" aria-label="' + t('kilitli') + '"><rect x="2" y="11" width="18" height="14" rx="3" fill="currentColor"/><path d="M6 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" stroke-width="3" fill="none"/></svg>' : (i + 1)) + '</span><span class="nm">' + L.ad + '</span><span class="st">' + starHtml(S.stars[i] || 0).replace(/ style="[^"]*"/g, '') + '</span>';
    b.innerHTML = inner; b.disabled = lock; b.setAttribute('aria-label', t('Bölüm {n}', { n: i + 1 }) + ', ' + L.ad + (lock ? ', ' + t('kilitli') : '')); if (!lock && !canPlay(i)) b.classList.add('pay');
    if (!lock) b.addEventListener('click', () => { SFX.click(); openBrief(i); });
    grid.appendChild(b);
  }
}
function renderCamp() {
  $('cCoins').textContent = S.coins;
  const camp = $('camp'); camp.innerHTML = '';
  M.UPG.forEach(u => {
    const cap = upCapNow(), l = S.up[u.k], max = l >= cap, cost = max ? 0 : M.upCost(u, l);
    const card = document.createElement('div'); card.className = 'card';
    let pips = ''; for (let k = 0; k < cap; k++) pips += '<i' + (k < l ? ' class="on"' : '') + '></i>';
    card.innerHTML = '<h3>' + u.ad + '</h3><div class="lvl">' + t('SEVİYE {a} / {b}', { a: l, b: cap }) + '</div><div class="pips">' + pips + '</div><div class="d">' + u.desc(l) + (max ? '' : '<br><b>' + t('Sonraki: ') + u.desc(l + 1) + '</b>') + '</div>';
    const b = document.createElement('button'); b.className = 'buy'; b.disabled = max || S.coins < cost;
    const capTxt = t(cap < M.UPMAX ? 'YENİ SEFERDE AÇILIR' : 'EN ÜST SEVİYE');
    b.innerHTML = max ? capTxt : '<b class="akce"></b>' + fmt(cost); b.setAttribute('aria-label', max ? u.ad + ': ' + capTxt.toLocaleLowerCase(D.lang) : t('{a} geliştir, {b} akçe', { a: u.ad, b: cost }));
    b.addEventListener('click', () => { if (max || S.coins < cost) return; S.coins -= cost; S.up[u.k]++; if (S.up[u.k] >= M.UPMAX) achieve('ORDUGAH'); persist(); SFX.buy(); renderCamp(); if (mode === 'menu') previewLevel(nextLevel()); });
    card.appendChild(b); camp.appendChild(card);
  });
}
let briefI = 0;
function canPlay(i) { return S.full || i < freeLim() || !!MAC; }
function openBrief(i) {
  if (!canPlay(i)) { openFull(); return; }
  briefI = i; const L = M.LEVELS[i], R = M.REGIONS[L.reg];
  $('scrBrief').querySelector('.topbar h2').textContent = t('Bölüm {a} / {b}', { a: i + 1, b: NL });
  $('brReg').textContent = M.SEFERLER[L.sf].ad + ' · ' + R.ad; $('brName').textContent = L.ad; $('brText').textContent = L.brief;
  $('brStars').innerHTML = starHtml(S.stars[i] || 0).replace(/ style="[^"]*"/g, '');
  const kinds = new Set(); let boss = null; L.objs.forEach(o => { if (o.t === 'squad') kinds.add(o.ft); if (o.t === 'boss') boss = o; });
  let chips = ''; kinds.forEach(k => chips += '<span class="chip">' + M.FOES[k].ad + '</span>'); if (boss) chips += '<span class="chip boss">' + M.BOSSES[boss.id].ad + '</span>';
  $('brFoes').innerHTML = chips;
  $('brCamp').hidden = !canUpgrade();
  previewLevel(i); show('brief');
}
function pause(on) { if (mode !== 'play') return; paused = on; drag = false; if (on) coachHide(); show(on ? 'pause' : null); drumOn = !on; }

document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { SFX.click(); const g = b.dataset.go; if (g === 'menu') { previewLevel(nextLevel()); } show(g); }));
$('bPlay').addEventListener('click', () => { unlockAudio(); SFX.click(); if (S.tab === 'free' && !MAC) startFree(); else openBrief(nextLevel()); });
['tFree', 'tSefer'].forEach(id => $(id).addEventListener('click', () => { SFX.click(); S.tab = id === 'tFree' ? 'free' : 'sefer'; persist(); renderMenu(); }));
$('bLevels').addEventListener('click', () => { SFX.click(); regionSel = -1; seferSel = -1; show('levels'); });
$('sPrev').addEventListener('click', () => { SFX.click(); seferSel = Math.max(0, seferSel - 1); regionSel = M.SEFR0[seferSel]; renderLevels(); });
$('sNext').addEventListener('click', () => { SFX.click(); seferSel = Math.min(NSF - 1, seferSel + 1); regionSel = M.SEFR0[seferSel]; renderLevels(); });
$('bCamp').addEventListener('click', () => { SFX.click(); openCamp('menu'); });
$('brCamp').addEventListener('click', () => { SFX.click(); openCamp('brief'); });
$('cBack').addEventListener('click', () => { SFX.click(); if (campFrom === 'brief') openBrief(briefI); else { previewLevel(nextLevel()); show('menu'); } });
$('bStart').addEventListener('click', () => { unlockAudio(); startGame(briefI); });
$('pauseBtn').addEventListener('click', () => { SFX.click(); pause(true); });
// görüş değiştir: Kuşbakışı ⇄ Sipahi Gözü (oyun sırasında da)
function setView(v) { S.view = v; persist(); drawViewBtn(); if (curScr === 'set') renderSet(); }
function drawViewBtn() { const fp = S.view === 'sipahi'; $('viewBtn').textContent = fp ? '🦅' : '🐎'; $('viewBtn').setAttribute('aria-label', t(fp ? 'Kuşbakışı görüş' : 'Sipahi Gözü')); }
$('viewBtn').addEventListener('click', e => { e.stopPropagation(); SFX.click(); setView(S.view === 'sipahi' ? 'kus' : 'sipahi'); });
$('viewBtn').addEventListener('pointerdown', e => e.stopPropagation());
$('setView').addEventListener('click', e => { const v = e.target.dataset && e.target.dataset.v; if (!v) return; SFX.click(); setView(v); });
window.addEventListener('keydown', e => { if (e.code === 'KeyV' && mode === 'play') setView(S.view === 'sipahi' ? 'kus' : 'sipahi'); if (e.key === ' ' && sipahiGozu()) { e.preventDefault(); darbe(); } });
drawViewBtn();
$('pResume').addEventListener('click', () => { SFX.click(); pause(false); });
$('pRestart').addEventListener('click', () => { SFX.click(); startGame(G.i, FREE); });
$('pMenu').addEventListener('click', () => { SFX.click(); previewLevel(nextLevel()); show('menu'); });
$('wNext').addEventListener('click', () => { SFX.click(); if (lastRes.free) { startFree(); return; } if (lastRes.i >= NL - 1) { seferSel = NSF - 1; regionSel = M.SEFR0[NSF - 1]; show('levels'); } else openBrief(lastRes.i + 1); });
$('wRetry').addEventListener('click', () => { SFX.click(); startGame(lastRes.i, lastRes.free); });
$('wMenu').addEventListener('click', () => { SFX.click(); previewLevel(nextLevel()); show('menu'); });
$('lRetry').addEventListener('click', () => { SFX.click(); if (lastRes.free) startFree(); else startGame(lastRes.i); });
$('lCamp').addEventListener('click', () => { SFX.click(); briefI = lastRes.i; openCamp('brief'); });
$('lMenu').addEventListener('click', () => { SFX.click(); previewLevel(nextLevel()); show('menu'); });

/* ================= AYARLAR ================= */
let setFrom = 'menu';
$('setBtn').addEventListener('click', () => { SFX.click(); setFrom = curScr || 'menu'; show('set'); });
function segOn(id, v) { $(id).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === String(v))); }
function renderSet() {
  segOn('setMuzAK', sesMz() ? 1 : 0); segOn('setSfxAK', sesEf() ? 1 : 0); segOn('setVox', sesKn() ? 1 : 0); segOn('setTema', S.tema || 'aydinlik'); segOn('setLang', D.lang); segOn('setView', S.view === 'sipahi' ? 'sipahi' : 'kus'); segOn('setQ', window.GrafikAyar ? GrafikAyar.secim() : S.q); segOn('setFs', S.fs ? 1 : 0);
  $('setSfx').value = S.vol.sfx; $('setMus').value = S.vol.mus;
  $('setFsRow').hidden = !(HOST || document.fullscreenEnabled) || D.platform === 'android' || D.platform === 'ios';
  $('setFullRow').hidden = !PAID || WEBK;
  $('setBuy').hidden = !!S.full;
  $('setQuit').hidden = !(HOST && HOST.quit);
}
$('setLang').addEventListener('click', e => { const v = e.target.dataset && e.target.dataset.v; if (!v) return; SFX.click(); S.lang = v; D.setLang(v); persist(); drawSnd(); renderSet(); if (G && mode === 'menu') previewLevel(nextLevel()); });
// Tema: Sistem / Aydınlık / Koyu (varsayılan Aydınlık; Sistem cihazın açık/koyu ayarını izler; G125)
const temaMq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function temaUygula() { const v = S.tema || 'aydinlik'; document.documentElement.classList.toggle('koyu', v === 'koyu' || (v === 'sistem' && !!temaMq && temaMq.matches)); }
if (temaMq && temaMq.addEventListener) temaMq.addEventListener('change', temaUygula); temaUygula();
$('setTema').addEventListener('click', e => { const v = e.target.dataset && e.target.dataset.v; if (!v) return; SFX.click(); S.tema = v; persist(); temaUygula(); renderSet(); });
// Müzik / Ses efektleri / Konuşmalar aç-kapa (G150): Spotify dinlemek isteyen müziği kapatır; efekt ve konuşmalar sürer
const sesAK = (id, k) => $(id).addEventListener('click', e => { const v = e.target.dataset && e.target.dataset.v; if (!v || !window.SesAyar) return; SesAyar.ayarla(k, v === '1'); SFX.click(); renderSet(); });
sesAK('setMuzAK', 'muzik'); sesAK('setSfxAK', 'efekt'); sesAK('setVox', 'konusma');
// Eski "Konuşmalar: Kapalı" kaydı ortak ayara taşınır (bir kez)
if (S.vox === false && window.SesAyar) { SesAyar.ayarla('konusma', false); S.vox = true; persist(); }
addEventListener('mranduv-dismuzik', () => { if (window.SesKurtarici && SesKurtarici.disMuzik() && !S.tips.muzik && mode === 'play') setTimeout(() => coach('muzik'), 400); });
const kaliteDegisti = () => { applyQuality(); renderSet(); curTheme = -1; if (G && mode === 'menu') previewLevel(nextLevel()); };
$('setQ').addEventListener('click', e => { const v = e.target.dataset && e.target.dataset.v; if (!v) return; SFX.click(); if (window.GrafikAyar) GrafikAyar.ayarla(v); else { S.q = v === 'oto' ? 'orta' : v; persist(); kaliteDegisti(); } });
window.addEventListener('mranduv-grafik', kaliteDegisti);   // elle seçimde ve Otomatik takılıp bir kademe inince
$('setFs').addEventListener('click', e => { const v = e.target.dataset && e.target.dataset.v; if (v === undefined) return; SFX.click(); S.fs = +v; persist(); applyFullscreen(); renderSet(); });
$('setSfx').addEventListener('input', e => { S.vol.sfx = +e.target.value; applyVolume(); });
$('setMus').addEventListener('input', e => { S.vol.mus = +e.target.value; applyVolume(); });
['setSfx', 'setMus'].forEach(id => $(id).addEventListener('change', () => { persist(); unlockAudio(); id === 'setSfx' ? SFX.good() : davul(0, true); }));
$('setOk').addEventListener('click', () => { SFX.click(); persist(); if (setFrom === 'pause') show('pause'); else { previewLevel(nextLevel()); show('menu'); } });
$('setBack').addEventListener('click', () => $('setOk').click());
$('setQuit').addEventListener('click', () => { persist(); HOST && HOST.quit && HOST.quit(); });
// Verilerimi sil: cihazdaki bütün ilerleme ve ayarları siler (gizlilik politikası, Meta VRC.Quest.Privacy). Satın alınmış Tam Sürüm kalır.
// Ayrı soru ekranı: "Vazgeç" tam dokunulan yere gelir ve "Evet, sil" ilk 0,6 sn işlemez; art arda dokunuş silemez (VR panelinde de öyle).
let silAn = 0;
function silSoruldu() { silAn = Date.now(); }
function eraseData() {
  if (silindi || Date.now() - silAn < 600) return false;
  silindi = true; const tam = PAID && !!S.full;
  try { [SKEY, SKEY + '·eski', 'mranduv_ses_ayar', 'mranduv_grafik', 'mranduv_grafik_oto', 'mranduv_yazi', 'mrAnduvTitresim', 'mrAnduvHis', 'mrAnduvFM'].forEach(k => localStorage.removeItem(k)); if (tam) localStorage.setItem(SKEY, SILINEN); } catch (e) {}
  if (HOST && HOST.save) try { HOST.save(''); } catch (e) {}
  setTimeout(() => location.reload(), 150); return true;
}
$('setErase').addEventListener('click', () => {
  SFX.click(); const r = $('setErase').getBoundingClientRect(), k = $('silKutu'); show('sil'); silSoruldu(); k.style.transform = '';
  const q = k.getBoundingClientRect(), v = $('silHayir').getBoundingClientRect();
  const kay = (a, b, m, v0, v1) => Math.max(8 - a, Math.min(m - 8 - b, v0 - v1));
  k.style.transform = `translate(${kay(q.left, q.right, innerWidth, r.left + r.width / 2, v.left + v.width / 2)}px,${kay(q.top, q.bottom, innerHeight, r.top + r.height / 2, v.top + v.height / 2)}px)`; $('silHayir').focus();
});
window.addEventListener('keydown', e => {   // Tab sorunun iki düğmesinde kalır; arkadaki düğmelere geçmez
  if (e.key !== 'Tab' || curScr !== 'sil') return;
  e.preventDefault(); $(document.activeElement === $('silHayir') ? 'silEvet' : 'silHayir').focus();
});
$('silHayir').addEventListener('click', () => { SFX.click(); show('set'); });
$('silEvet').addEventListener('click', () => { if (eraseData()) SFX.click(); });
$('setRestore').addEventListener('click', () => restorePurchases(true));
function applyFullscreen() {
  if (HOST && HOST.setFullscreen) { HOST.setFullscreen(!!S.fs); return; }
  try { if (S.fs && !document.fullscreenElement && document.fullscreenEnabled) document.documentElement.requestFullscreen(); else if (!S.fs && document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
}
if (HOST) applyFullscreen();

/* ================= TAM SÜRÜM (mobil: tek seferlik 1,99 $ · Steam demo: mağaza sayfası) ================= */
const PRODUCT = 'com.anduv.malazgirt.tamsurum';
const IAP = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.NativePurchases;
// Meta Quest (Horizon Store PWA): Digital Goods API + PaymentRequest; ürün (SKU) Meta panelinde kalıcı (durable) eklenti
const MQ_BILL = 'https://quest.meta.com/billing', MQ_SKU = 'tamsurum';
const QIAP = () => D.platform === 'quest' && 'getDigitalGoodsService' in window;
const mqSvc = () => window.getDigitalGoodsService(MQ_BILL);
let fullFrom = 'menu';
function openFull() {
  if (WEBK) { WebKilit.ac({ n: freeLim(), dil: D.lang, ios: '6822718671', play: 'com.anduv.malazgirt' }); return; }
  fullFrom = curScr || 'menu'; $('fMsg').textContent = '';
  if (!DEMO) $('fInfo').textContent = t('İlk {n} bölüm ücretsiz. Tam sürümle 1923 bölümün, 40 seferin hepsi tek seferlik ödemeyle açılır. Reklam yok, abonelik yok.', { n: freeLim() });
  if (DEMO) {
    $('fInfo').textContent = t('Bu ücretsiz demo ilk iki seferi, yani 100 bölümü içerir. Tam sürümde 1923 bölüm ve 40 sefer seni bekliyor. İlerlemen tam sürüme aktarılır.');
    $('fBuy').firstElementChild.textContent = t("STEAM'DE TAM SÜRÜM"); $('fRestore').hidden = true;
  }
  show('full'); loadPrice();
}
async function loadPrice() {
  if (QIAP()) { try { const d = (await (await mqSvc()).getDetails([MQ_SKU])).find(x => x.itemId === MQ_SKU); if (d && d.price) $('fPrice').textContent = new Intl.NumberFormat(D.lang === 'en' ? 'en-US' : 'tr-TR', { style: 'currency', currency: d.price.currency }).format(+d.price.value); } catch (e) {} return; }
  const P = IAP(); if (!P) return;
  try { const r = await P.getProducts({ productIdentifiers: [PRODUCT], productType: 'inapp' }); const pr = r && r.products && r.products[0]; if (pr) $('fPrice').textContent = pr.priceString || ''; } catch (e) {}
}
function unlockFull(msg) { S.full = true; persist(); drawFullChip(); if (msg) $('fMsg').textContent = t('Tam sürüm açıldı. Hayırlı seferler!'); SFX.weapon(); setTimeout(() => { if (curScr === 'full') { previewLevel(nextLevel()); show(fullFrom === 'levels' ? 'levels' : 'menu'); } }, 1400); }
$('fBuy').addEventListener('click', async () => {
  if (DEMO) { SFX.click(); if (HOST.openStore) HOST.openStore(); return; }
  SFX.click(); $('fBuy').disabled = true;
  const ok = await buyFull(); if (!ok && !$('fMsg').textContent) $('fMsg').textContent = t('Satın alma tamamlanamadı. Bağlantını kontrol edip yeniden dene.');
  else if (ok) unlockFull(true);
  $('fBuy').disabled = false;
});
// satın alma: başarılıysa true (tam sürümü açmak çağırana kalır)
async function buyFull() {
  $('fMsg').textContent = '';
  if (D.platform === 'quest') {
    if (!QIAP()) { $('fMsg').textContent = t('Tam Sürüm\'ü Quest\'te Meta Horizon Store uygulamasından alabilirsin.'); return false; }
    try {
      const req = new PaymentRequest([{ supportedMethods: MQ_BILL, data: { sku: MQ_SKU } }], { total: { label: 'Total', amount: { currency: 'USD', value: '0' } } });
      const res = await req.show(); const tok = res.details && res.details.purchaseToken; await res.complete(tok ? 'success' : 'fail'); return !!tok;
    } catch (e) { return false; }
  }
  const P = IAP(); if (!P) return false;
  try { const r = await P.purchaseProduct({ productIdentifier: PRODUCT, productType: 'inapp', quantity: 1 }); return !!(r && r.transactionId); }
  catch (e) { return false; }
}
async function restorePurchases(loud) {
  if (QIAP()) { try { const ok = (await (await mqSvc()).listPurchases()).some(p => p.itemId === MQ_SKU); if (ok) { if (!S.full) unlockFull(curScr === 'full'); } else if (loud) $('fMsg').textContent = t('Geri yüklenecek satın alım bulunamadı.'); } catch (e) {} return; }
  const P = IAP(); if (!P) return;
  try {
    try { await P.restorePurchases(); } catch (e) {}
    const r = await P.getPurchases({ productType: 'inapp' });
    const ok = (r && r.purchases || []).some(p => p.productIdentifier === PRODUCT && (p.purchaseState === undefined || p.purchaseState === 'PURCHASED' || p.purchaseState === '1'));
    if (ok) { if (!S.full) unlockFull(curScr === 'full'); }
    else if (loud) $(curScr === 'full' ? 'fMsg' : 'fMsg').textContent = t('Geri yüklenecek satın alım bulunamadı.');
  } catch (e) {}
}
$('fRestore').addEventListener('click', () => { SFX.click(); restorePurchases(true); });
$('fLater').addEventListener('click', () => { SFX.click(); if (fullFrom === 'set') { show('set'); return; } previewLevel(nextLevel()); show(fullFrom === 'levels' ? 'levels' : 'menu'); });
// tam sürüm her zaman bulunabilsin: ana menüde ★ Tam Sürüm, Ayarlar'da Satın al (mobil, henüz alınmadıysa)
$('setBuy').addEventListener('click', () => { SFX.click(); openFull(); });
$('bFull').addEventListener('click', () => { SFX.click(); openFull(); });
// Satın alma iCloud'daki kayıtta bulundu: yeniden açmadan açılır; soru kapanınca kayda da işlenir ki eski sürümlü cihaz da görsün
if (window.ESITLE_HAK) ESITLE_HAK.geldi = () => { if (!PAID || WEBK || DEMO || S.full) return; S.full = true; drawFullChip(); $('setBuy').hidden = true; if (curScr === 'full') { previewLevel(nextLevel()); show(fullFrom === 'levels' ? 'levels' : 'menu'); } };
window.addEventListener('mranduv-esitle-soru', e => { if (!e.detail.acik) setTimeout(() => { if (PAID && S.full) persist(); }, 1200); });
function drawFullChip() { $('bFull').hidden = !PAID || WEBK || !!S.full || freeLim() >= NL; }
drawFullChip();
if (!S.full && (IAP() || QIAP())) setTimeout(() => restorePurchases(false), 2500);

/* ================= BAŞARIMLAR (Steam) ================= */
function achieve(id) { if (MAC || !HOST || !HOST.achieve) return; try { HOST.achieve(id); } catch (e) {} }
function winAchievements(i, stars, last, sfi) {
  achieve('ILK_ZAFER');
  if (last) achieve('SEFER_' + (sfi + 1));
  const ts = totalStars(); [100, 500, 1000, 2000, 3000].forEach(n => { if (ts >= n) achieve('YILDIZ_' + n); });
  if (ts >= NL * 3) achieve('YILDIZ_TUM');
  if (G.peak >= 999) achieve('ORDU_999');
  if (G.wTier >= 15) achieve('CIHAN_YAYI');   // 16. yay: Cihan Yayı (2.0'da üç yay daha geldi)
  if (stars >= 3 && G.L.boss) achieve('DEV_3YILDIZ');
  if (HOST && HOST.stat) try { HOST.stat('BOLUM', S.stars.filter(Boolean).length); } catch (e) {}
}

/* ================= OYUN KOLU ================= */
let padActive = false, padPrev = {};
function focusables() { const sc = curScr ? $(SCR[curScr]) : null; return sc ? [...sc.querySelectorAll('button:not([disabled]),input')].filter(b => b.offsetParent && !b.closest('[hidden]')) : []; }
function moveFocus(dir) {
  const els = focusables(); if (!els.length) return; const cur = document.activeElement, i = els.indexOf(cur);
  if (i < 0) { els[0].focus(); return; }
  const r0 = cur.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2; let best = null, bd = 1e9;
  for (const e of els) { if (e === cur) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dx = x - cx, dy = y - cy;
    const ok = dir === 'l' ? dx < -4 : dir === 'r' ? dx > 4 : dir === 'u' ? dy < -4 : dy > 4; if (!ok) continue;
    const d = (dir === 'l' || dir === 'r' ? Math.abs(dx) + Math.abs(dy) * 2.5 : Math.abs(dy) + Math.abs(dx) * 2.5); if (d < bd) { bd = d; best = e; } }
  if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); }
}
function padBack() {
  if (mode === 'play' && !paused) { pause(true); return; }
  const back = { levels: () => $('scrLevels').querySelector('.back').click(), camp: () => $('cBack').click(), brief: () => $('scrBrief').querySelector('.back').click(), pause: () => $('pResume').click(), set: () => $('setOk').click(), sil: () => $('silHayir').click(), help: () => $('helpBack').click(), full: () => $('fLater').click(), win: () => $('wMenu').click(), lose: () => $('lMenu').click() }[curScr];
  if (back) back();
}
/* Kol akında koparsa (oyun-kolu.js bildirir) mola açılır. Dönen kolu uyandıran basış molada seçim yapmaz: bütün düğmeler bırakılana kadar kol okunmaz. */
let kolBekle = false;
window.kolKoptu = () => { kolBekle = true; if (mode === 'play' && !paused) pause(true); };
function pollPad(dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; let p = null; for (const g of pads) if (g && g.connected) { p = g; break; }
  if (!p) return;
  if (kolBekle) { if (p.buttons.some(x => x.pressed) || p.axes.slice(0, 2).some(x => Math.abs(x) > 0.5)) return; kolBekle = false; padPrev = {}; }
  const b = k => !!(p.buttons[k] && p.buttons[k].pressed), edge = k => { const v = b(k), was = padPrev[k]; padPrev[k] = v; return v && !was; };
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  const stick = { l: ax < -0.6 || b(14), r: ax > 0.6 || b(15), u: ay < -0.6 || b(12), d: ay > 0.6 || b(13) };
  if (!padActive && (Math.abs(ax) > 0.5 || p.buttons.some(x => x.pressed))) { padActive = true; }
  if (mode === 'play' && !paused && G) {
    const v = Math.abs(ax) > 0.15 ? ax : b(14) ? -1 : b(15) ? 1 : 0; G.tx += v * 14 * dt; dragSum += Math.abs(v) * 400 * dt;
    if (edge(9) || edge(1)) pause(true);
    if (edge(3)) setView(S.view === 'sipahi' ? 'kus' : 'sipahi');   // Y / △: görüş
    if (edge(0) && sipahiGozu()) darbe();   // A / ✕: sipahi darbesi
    return;
  }
  for (const k of ['l', 'r', 'u', 'd']) { const v = stick[k], was = padPrev['s' + k]; padPrev['s' + k] = v; if (v && !was) {
    const el = document.activeElement; if (el && el.type === 'range' && (k === 'l' || k === 'r')) { el.value = +el.value + (k === 'l' ? -10 : 10); el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); } else moveFocus(k); } }
  if (edge(0)) { const el = document.activeElement; if (el && el.tagName === 'BUTTON' && !el.closest('[hidden]')) el.click(); else { const f = focusables()[0]; if (f) f.focus(); } }
  if (edge(1)) padBack();
  if (edge(9)) { if (curScr === 'menu') $('bPlay').click(); else if (curScr === 'pause') $('pResume').click(); }
  if (curScr === 'levels') { if (edge(4)) $('sPrev').click(); if (edge(5)) $('sNext').click(); } else { edge(4); edge(5); }
}
window.addEventListener('gamepadconnected', () => { padActive = true; setTimeout(() => { const f = focusables()[0]; if (f) f.focus(); }, 50); });

/* ================= DÜŞEN AKINCILAR ================= */
const MAXD = 70, deadMesh = inst(akinciG, deadMat, MAXD), DEAD = [];
let lostSeen = 0, lossPop = 0, lossShown = 0, lossT = 0;
function updateDead(dt) {
  if (!G) return;
  const nw = G.lost - lostSeen; lostSeen = G.lost;
  if (nw > 0 && mode !== 'menu') {
    lossPop += nw;
    const m = Math.min(G.count + nw, MAXC);
    for (let k = 0; k < Math.min(nw, 5); k++) { if (DEAD.length >= MAXD) DEAD.shift(); const o = OFF[Math.max(0, m - 1 - Math.floor(Math.random() * Math.min(m, 25)))];
      DEAD.push({ x: G.x + o.x, z: G.z + o.z, t: 0, ry: (Math.random() - .5) * 1.2, side: Math.random() < .5 ? -1 : 1 }); }
  }
  lossT += dt;
  if (lossT > 0.7) { const v = lossPop - lossShown; if (v >= 2 && G.state === 'play') popup('−' + v, G.x + (Math.random() - .5) * 2, 2.2, G.z - G.Rz, 'bad small'); lossPop = 0; lossShown = 0; lossT = 0; }
  let n = 0;
  for (let k = DEAD.length - 1; k >= 0; k--) { const d = DEAD[k]; d.t += dt; if (d.t > 1.6) { DEAD.splice(k, 1); continue; } }
  for (const d of DEAD) { const f = Math.min(1, d.t / .35), sink = Math.max(0, d.t - 1.0) * .8;
    dummy.position.set(d.x, -sink, d.z); dummy.rotation.set(0, d.ry, d.side * f * 1.45); dummy.updateMatrix(); deadMesh.setMatrixAt(n++, dummy.matrix); }
  deadMesh.count = n; deadMesh.instanceMatrix.needsUpdate = true; dummy.rotation.set(0, 0, 0);
}

/* ================= ÇİZİM ================= */
function renderCrowd(t) {
  const m = Math.min(G.count, MAXC), moving = mode === 'play' && !paused || G.state === 'march';
  // her 7 askerden biri atlı sipahidir; kol nizamında atlılar iki yanda birer kol olur
  const ns = m < 8 ? 0 : Math.min(MAXS, Math.floor(m / 7)), na = m - ns;
  dizilisGuncelle(m, t);
  for (let i = 0; i < m; i++) {
    const o = OFF[i], atli = i >= na; const bob = moving ? Math.abs(Math.sin(t * (atli ? 9 : 11) + o.ph)) * (atli ? 0.16 : 0.12) : Math.sin(t * 2 + o.ph) * 0.02;
    dummy.position.set(G.x + o.x, bob, G.z + o.z); dummy.rotation.set(moving ? (atli ? Math.sin(t * 9 + o.ph) * 0.07 : -0.1) : 0, 0, moving && !atli ? Math.sin(t * 11 + o.ph) * 0.06 : 0);
    const k = atli ? 0.82 : 1; dummy.scale.set(k, k, k); dummy.updateMatrix();
    if (atli) sipahiMesh.setMatrixAt(i - na, dummy.matrix); else crowdMesh.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.set(1, 1, 1);
  crowdMesh.count = na; crowdMesh.instanceMatrix.needsUpdate = true; sipahiMesh.count = ns; sipahiMesh.instanceMatrix.needsUpdate = true;
  // serdar (ya da Sipahi Gözü'nde oyuncunun bineği) ordunun önünde
  const fp = sipahiGozu(), lead = fp ? binek : serdar; serdar.visible = !fp && G.count > 0; binek.visible = fp && G.count > 0;
  const gal = moving ? Math.sin(t * 9) : 0; lead.position.set(G.x, moving ? Math.abs(gal) * 0.12 : 0, G.z - G.Rz - (fp ? 0.7 : -0.1)); lead.rotation.set(gal * 0.05, 0, (G.tx - G.x) * -0.02);
  const h = G.heroes; for (let i = 0; i < h; i++) { dummy.position.set(G.x + (fp ? (i % 2 ? 1 : -1) * (1.7 + Math.floor(i / 2) * 1.4) : (i - (h - 1) / 2) * 1.4), moving ? Math.abs(Math.sin(t * 8 + i)) * 0.15 : 0, G.z - G.Rz - 1.0); dummy.rotation.set(0, 0, 0); dummy.scale.set(2, 2, 2); dummy.updateMatrix(); heroMesh.setMatrixAt(i, dummy.matrix); }
  heroMesh.count = h; heroMesh.instanceMatrix.needsUpdate = true; dummy.scale.set(1, 1, 1);
}
function renderFoes(t) {
  const idx = {}; for (const k in foeMesh) idx[k] = 0;
  for (const o of G.objs) {
    if (o.t !== 'squad') continue; const v = VIEW.objs.get(o);
    if (!o.alive || o.z < G.z - 110 || o.z > G.z + 14) { v.spr.visible = false; continue; }
    if (!o.cols) { o.cols = 1; o.rows = 1; o.w = 1; o.d = 1; }
    const atli = !!M.FOES[o.ft].atli, cap = atli ? 90 : 160, m = Math.min(o.n, cap), mesh = foeMesh[o.ft];
    const sx = atli ? 0.8 : 0.55, sz = atli ? 1.1 : 0.6;
    const cols = Math.max(1, Math.min(atli ? 8 : 12, Math.ceil(Math.sqrt(m * 1.3)))), rows = Math.ceil(m / cols);
    const moving = M.FOES[o.ft].v > 0 && (G.z - o.z) < 42;
    for (let j = 0; j < m && idx[o.ft] < MAXE; j++) {
      const r = Math.floor(j / cols), c = j % cols; const jx = Math.sin(j * 12.9898 + v.seed) * 0.12, jz = Math.cos(j * 78.233 + v.seed) * 0.12;
      dummy.position.set(o.x + (c - (cols - 1) / 2) * sx + jx, moving ? Math.abs(Math.sin(t * 10 + j)) * 0.1 : 0, o.z + (r - (rows - 1) / 2) * sz + jz); dummy.rotation.set(0, Math.PI, 0); dummy.updateMatrix(); mesh.setMatrixAt(idx[o.ft]++, dummy.matrix);
    }
    v.spr.visible = true; v.spr.position.set(o.x, atli ? 3.3 : 2.5, o.z + rows * sz / 2);
    if (o.n !== v.shown) { v.shown = o.n; drawCount(v.L, o.n); }
  }
  for (const k in foeMesh) { foeMesh[k].count = idx[k]; foeMesh[k].instanceMatrix.needsUpdate = true; }
}
function renderArrows() {
  const fpz = sipahiGozu() ? binek.position.z - 5.5 : 1e9; let i = 0; for (const a of G.arrows) { if (i >= MAXA) break; if (a.z > fpz) continue; dummy.position.set(a.x, a.y, a.z); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); arrowMesh.setMatrixAt(i++, dummy.matrix); }
  arrowMesh.count = i; arrowMesh.instanceMatrix.needsUpdate = true;
  let j = 0; for (const s of G.foeShots) { if (j >= 60) break; const x = s.x + (s.tx - s.x) * s.t, z = s.z + (s.tz - s.z) * s.t, y = 1 + Math.sin(s.t * Math.PI) * 3;
    dummy.position.set(x, y, z); dummy.rotation.set(Math.cos(s.t * Math.PI) * -0.9, 0, 0); dummy.updateMatrix(); foeArrowMesh.setMatrixAt(j++, dummy.matrix); }
  foeArrowMesh.count = j; foeArrowMesh.instanceMatrix.needsUpdate = true;
}
function renderObjs(dt, t) {
  for (const [o, v] of VIEW.objs) {
    if (o.t === 'squad') continue;
    if (o.alive) {
      if (v.L && Math.ceil(o.hp) !== v.shown) { v.shown = Math.ceil(o.hp); if (o.t === 'boss') drawBossBar(v.L, M.BOSSES[o.id].ad, o.hp, o.max); else drawBig(v.L, fmt(o.hp), (o.t === 'barricade' || o.t === 'sur') ? '#ffd9a0' : '#fff'); }
      if (o.flash !== undefined) { const s = 1 + o.flash * 1.2; v.g.scale.set(s, s, s); }
      if (v.item) v.item.rotation.y += dt * 1.6;
      if (o.t === 'boss') { v.g.position.z = o.z; v.m.rotation.z = Math.sin(t * 6) * 0.04; }
      if (o.t === 'kervan') { v.g.position.x = o.x; v.g.rotation.z = Math.sin(t * 9) * 0.02; }
      if (o.t === 'serbet') { v.ibrik.rotation.y += dt * 1.4; v.ibrik.position.y = .06 + Math.abs(Math.sin(t * 2.4)) * .12; v.isik.material.opacity = .35 + .3 * Math.abs(Math.sin(t * 3)); }
      if (o.t === 'gulle') { v.g.position.z = o.z; v.ball.rotation.x += dt * GULLE_SPIN; v.lane.material.opacity = o.warn && !o.done ? .25 + .25 * Math.abs(Math.sin(t * 7)) : 0; if (o.done) v.lane.visible = false; }
      if (o.t === 'tas') { const dz = G.z - o.z; v.ring.material.opacity = .5 + .4 * Math.abs(Math.sin(t * 6)); if (dz < 16) { v.rock.visible = true; v.rock.position.y = Math.max(.6, 18 * dz / 16); v.rock.rotation.x += dt * 4; } }
    } else if (v.die !== undefined && v.die > 0) { v.die -= dt; const s = Math.max(0.01, v.die / 0.3); v.g.scale.set(s, s, s); if (v.die <= 0) v.g.visible = false; }
    else if (v.g && !o.alive && v.die === undefined) { v.g.visible = false; if (v.lane) v.lane.visible = false; }
  }
  if (VIEW.fort && VIEW.fort.gate.acik >= 0 && VIEW.fort.gate.acik < 1) { const k = VIEW.fort.gate; k.acik = Math.min(1, k.acik + dt * 1.1); const e = 1 - Math.pow(1 - k.acik, 3); k.kL.rotation.y = e * 1.75; k.kR.rotation.y = -e * 1.75; }   // zaferde kale kapısı içeri açılır
  for (const gv of VIEW.gates) if (gv.anim >= 0 && gv.t < 1) { gv.t = Math.min(1, gv.t + dt * 3); const p = gv.panels[gv.anim]; p.scale.set(1 + gv.t * .3, Math.max(.01, 1 - gv.t), 1); p.material.opacity = 1 - gv.t; }
  for (const p of puffs) if (p.life > 0) { p.life -= dt; const k = 1 - p.life / p.max; p.s.scale.setScalar(p.size * (0.6 + k * (p.toz ? 2.2 : 1.2))); p.s.material.opacity = Math.max(0, (p.toz ? 0.42 : 0.85) * (1 - k)); p.s.position.y += dt * (p.toz ? .5 : 1.2); if (p.life <= 0) p.s.visible = false; }
}

let last = performance.now(), T = 0;
function voxKale() { if (!G || mode !== 'play' || voxBolum.kale) return; const son = G.objs.find(o => o.final); if (son && son.alive && G.z - son.z < 38 && G.z > son.z) vox('kale'); }
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  pollPad(dt); muzikDurum(); voxKale();
  if (G) {
    if (darbeT > 0) darbeT -= dt; darbeK = Math.max(0, darbeK - dt * 5);
    if (mode === 'play' && !paused) {
      G.tx += keyDir * 12 * dt;
      M.step(G, dt * coachSlow() * (window.His ? His.olcek() : 1)); handleEvents(); coachTick(dt); drumLoop(dt);
      if (hintT > 50 && (dragSum > 140 || keyDir)) { hintT = 0; S.tips.move = 1; persist(); popup(t('Harika!'), G.x, 3, G.z, 'gold'); }   // ilk bölüm: kaydırmayı öğrenene kadar ipucu kalır
      if (hintT > 0 && hintT < 50) { hintT -= dt; } $('hint').hidden = !(hintT > 0);
      if (G.state === 'win' && mode === 'play') finish(true);
      else if (G.state === 'lose' && mode === 'play') { mode = 'dying'; setTimeout(() => finish(false), 700); }
    } else $('hint').hidden = true;
    renderCrowd(T); renderFoes(T); renderArrows(); renderObjs(dt, T); updateDead(dt);
    const tx = G.x * 0.55, tz = G.z - Math.max(0, G.Rz - 3) * 0.55;   // uzun kolda kamera ordunun önüne bakar
    camX += (tx - camX) * Math.min(1, dt * 5); camZ += (tz - camZ) * Math.min(1, dt * 8);
    if (window.VR && VR.on) { VR.update(dt); if (VR.test) VR.testCam(); }   // VR: savaş alanı harp masasının üstünde (js/vr.js)
    else if (sipahiGozu()) {   // Sipahi Gözü: ordunun önündeki atın sırtından
      const b = binek.position, sw = (G.tx - G.x) * 0.012 + darbeK * 0.05;
      camera.fov = window.innerWidth / window.innerHeight < 0.8 ? 84 : 70; camera.updateProjectionMatrix();
      camera.position.set(b.x, 2.2 + b.y * 0.8 - darbeK * 0.12, b.z + 0.3 - darbeK * 0.6);   // darbede öne atılış camera.up.set(Math.sin(sw), 1, 0); camera.lookAt(b.x + sw * 6, 0.7, b.z - 14);
    }
    else {
      if (camera.fov > 60 && window.innerWidth / window.innerHeight >= 0.8 || camera.fov > 80) { camera.up.set(0, 1, 0); resize(); }
      const far = mode === 'menu' ? 1 : 0, ck = (1 + (G.road - 6) * 0.075) * (1 + Math.max(0, G.Rz - 4) * 0.025);   // geniş yolda kamera geri çekilir
      camera.position.set(camX + (far ? Math.sin(T * 0.25) * 1.5 : 0), (12.5 + far * 1.5) * ck, camZ + (12.5 + far * 2) * ck); camera.lookAt(camX * 0.7, 0, camZ - 12 * ck);
    }
    updatePrecip(dt, camX, camZ - 20);
    sun.position.set(G.x + 8, 24, G.z + 8); sun.target.position.set(G.x, 0, G.z - 8);
    const showBubble = !(window.VR && VR.on) && (mode === 'play' || mode === 'menu' || mode === 'dying') && G.count + G.heroes > 0 && $('scrLevels').hidden && $('scrCamp').hidden;
    const b = $('bubble');
    if (showBubble) { const p = sipahiGozu() ? { vis: true, x: window.innerWidth * 0.3, y: window.innerHeight * 0.88 } : toScreen(G.x, 2.4 + (G.heroes ? 2.6 : 0), G.z); b.hidden = !p.vis; b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; const label = fmt(G.count) + (G.heroes ? '<small>+' + G.heroes + ' Alp</small>' : ''); if (b.innerHTML !== label) b.innerHTML = label; } else b.hidden = true;
    $('progFill').style.width = (M.progress(G) * 100).toFixed(1) + '%';
  }
  if (window.GALERI) GALERI();
  if (G && Q.has('yakin')) { const k = +Q.get('yakin') || 0, ang = k * .9; camera.fov = 40; camera.updateProjectionMatrix();   // ekran görüntüsü: modellere yakından bak (?kare=N&yakin=0..6)
    const fx = k >= 4 ? G.x : G.x, fz = k >= 4 ? (G.objs.filter(o => (o.t === 'squad' || o.t === 'boss') && o.alive && o.z < G.z).sort((a, b) => b.z - a.z)[0] || { z: G.z - 20 }).z : G.z - G.Rz;
    camera.position.set(fx + Math.sin(ang) * 5, 2.4, fz + (k >= 4 ? 6 : -Math.cos(ang) * 5)); camera.lookAt(fx, .9, fz); }
  const sk = window.His && !(window.VR && VR.on) && G && (mode === 'play' || mode === 'dying') ? His.ofset(0.35) : null;
  if (sk) { camera.position.x += sk.x; camera.position.y += sk.y; }
  windU.value = T; legT.value = T; updateSky(dt); updateFx(dt);
  { const run = G && (mode === 'play' && !paused || G.state === 'march') ? 1 : 0; armyLeg.value.x += ((run ? .5 : 0) - armyLeg.value.x) * Math.min(1, dt * 6); heroLeg.value.x = armyLeg.value.x * .8; }
  renderer.render(scene, camera);
  if (!renderer.xr.isPresenting) requestAnimationFrame(frame);
}
// VR (Harp Masası) modülüne oyunun sahnesini ve durumunu ver
if (window.VR_KUR) window.VR_KUR({ scene, renderer, camera, $, t, fmt, D, SFX, NL, canPlay, startGame, previewLevel, show, unlockAudio, nextLevel, resize, frame,
  binek: () => binek, levelGroup, world, sun, paused: () => paused, eraseData, silSoruldu, darbe, S: () => S, persist, upCapNow, totalStars: () => totalStars(), setView, achieve: id => achieve(id), pause, fmtN: fmt, buyFull: PAID ? () => buyFull().then(ok => { if (ok) { S.full = true; persist(); drawFullChip(); } return ok; }) : null, G: () => G, mode: () => mode, mood: () => curMood, MOODS, precip: [rainLines, snowPts], lastRes: () => lastRes, setMode: v => { mode = v; }, setPaused: v => { paused = v; }, setLast: v => { last = v; } });

// Mağaza görselleri için sahne modu: ?kare=BÖLÜM&hiz=2 (araclar/magaza-gorselleri.js kullanır)
const Q = new URLSearchParams(location.search);
function autoSteer() {
  if (!G || mode !== 'play') return;
  const g = G.gates.find(g => !g.passed && G.z - g.z < 30 && G.z - g.z > -1);
  if (g) { const v = g.opts.map(o => M.applyOp(G.count, o)); G.tx = M.laneX(G, v.indexOf(Math.max(...v)), v.length); return; }
  const o = G.objs.filter(o => o.alive && o.z < G.z && G.z - o.z < 30 && o.t !== 'barricade' && o.t !== 'block').sort((a, b) => b.z - a.z)[0];
  G.tx = o ? o.x : 0;
}
function macBoot() {
  document.body.classList.add('mac');
  const st = document.createElement('style');
  st.textContent = '.mac #wNext,.mac #wRetry,.mac #wMenu,.mac #lRetry,.mac #lCamp,.mac #lMenu,.mac .gain,.mac #scrBrief .back,.mac #brStars,.mac #pRestart,.mac #wEpi,.mac #brCamp{display:none!important}.mac .vs{display:flex;align-items:center;justify-content:center;gap:10px;margin:2px 0 4px}.mac .vs i{width:26px;height:26px;border-radius:50%;border:3px solid #fff;display:inline-block;box-shadow:0 2px 0 rgba(0,0,0,.25)}';
  document.head.appendChild(st);
  [['scrWin', 'wNext'], ['scrLose', 'lRetry']].forEach(([sc, ref]) => {
    const b = document.createElement('button'); b.className = 'big'; b.textContent = 'MAÇ MERKEZİNE DÖN';
    b.addEventListener('click', () => { SFX.click(); macPost(MAC.res); });
    $(ref).parentNode.insertBefore(b, $(ref));
  });
  const pm = $('pMenu'), nb = pm.cloneNode(true); pm.replaceWith(nb); nb.textContent = 'Maçtan çekil';
  nb.addEventListener('click', () => { SFX.click(); macPost({ win: false, stars: 0, prog: 0, quit: true }); });
  openBrief(MAC.lv);
  $('scrBrief').querySelector('.topbar h2').textContent = MAC.lig + (MAC.hafta ? ' · ' + MAC.hafta + '. hafta' : '');
  $('brReg').textContent = (MAC.saha === 'ic' ? 'İç saha' : 'Deplasman') + ' · ' + M.SEFERLER[M.seferOf(MAC.lv)].ad + ' cephesi';
  $('brName').innerHTML = '<span class="vs"><i style="background:' + MAC.b1 + '"></i>' + MAC.bk + ' → ' + MAC.rk + '<i style="background:' + MAC.r1 + '"></i></span>';
  $('brText').textContent = MAC.ben + ' akıncıları ' + MAC.rakip + ' kalesine yürüyor. Kapılardan doğru tarafı seç, ordunu büyüt, sondaki ' + MAC.rakip + ' birliğini dağıt. Zafer yıldızı skoru belirler: ★★★ 3-0, ★★ 2-1, ★ 1-0. Yenilsen bile kaleye ne kadar yaklaştığın sayılır.';
  $('bStart').textContent = 'MAÇA BAŞLA';
}
function boot() {
  if (MAC) { macBoot(); requestAnimationFrame(t => { last = t; frame(t); }); return; }
  if (Q.has('temiz')) document.body.classList.add('temiz');
  if (D.platform === 'steam') $('hint').textContent = t('← → ya da A / D ile yönlendir');
  if (Q.has('kare')) {
    if (Q.get('gorus')) S.view = Q.get('gorus');
    S.sound = false; S.unlocked = NL; const kq = +Q.get('kare') || 0, uq = Math.round(kq < 50 ? Math.max(8, kq * 0.2 + 2) : Math.min(M.upCap(M.seferOf(kq)), 12 + (kq - 50) * 0.1)); S.up = { start: uq, dmg: uq, rate: uq, zirh: uq }; S.coins = 1840;
    S.stars = [3, 3, 3, 2, 3, 3, 3, 3, 2, 3, 3, 3, 2, 3, 3, 1, 3, 3]; persist = () => {};
    const sc = +Q.get('hiz') || 1, ekran = Q.get('ekran');
    if (ekran) { previewLevel(+Q.get('kare') || 0); if (ekran === 'brief') openBrief(+Q.get('kare')); else { regionSel = +(Q.get('bolge') || 0); seferSel = sefOfReg(regionSel); show(ekran); } }
    else {
      startGame(+Q.get('kare')); $('banner') && $('banner').remove(); hintT = 0;
      if (Q.has('ileri')) { const stopZ = G.L.endZ + (+Q.get('ileri')); let n = 0; while (G.z > stopZ && G.state === 'play' && n++ < 20000) { autoSteer(); M.step(G, 1 / 30); handleEvents(); } $('pops').innerHTML = ''; }
      if (Q.has('yay')) G.wTier = Math.min(M.WEAPONS.length - 1, +Q.get('yay')); updateWeapon();
    }
    const step0 = M.step; M.step = (g, dt) => { autoSteer(); for (let k = 0; k < sc; k++) step0(g, dt); };
    requestAnimationFrame(t => { last = t; frame(t); });
    return;
  }
  if (Q.has('galeri')) {   // model galerisi (yalnız geliştirme ekran görüntüsü): ?galeri=0|1
    previewLevel(+Q.get('galeri') ? 1500 : 4); S.sound = false; document.body.classList.add('temiz'); show(null); mode = 'galeri';
    const ids = Object.keys(M.BOSSES), sec = +Q.get('galeri') ? ids.slice(-6) : ids.slice(0, 6), row = [[alpG, heroMat, 2], [akinciG, armyMat, 2], [sipahiG, armyMat, 1.6]];
    sec.forEach(id => row.push([komutanG(id), foeMat, M.FOES[M.BOSSES[id].tip].atli ? 1.6 : 2]));
    row.forEach(([g, m, k], i) => { const o = new THREE.Mesh(g, m); o.scale.setScalar(k); o.position.set((i % 5 - 2) * 3.2, 0, G.z - 8 - Math.floor(i / 5) * 6); o.rotation.y = i > 2 ? Math.PI * .85 : Math.PI * 1.15 - Math.PI; levelGroup.add(o); });
    window.GALERI = () => { camera.fov = 50; camera.updateProjectionMatrix(); camera.position.set(0, 5, G.z + 4); camera.lookAt(0, 1.6, G.z - 11); };
  } else previewLevel(nextLevel());
  if (!Q.has('galeri')) show('menu');
  if (ILK_ACILIS && !MAC && !Q.has('galeri')) dilSor();
  requestAnimationFrame(t => { last = t; frame(t); });
}
function dilSor() {
  const d = document.createElement('section'); d.id = 'scrLang'; d.className = 'screen solid'; $('scrMenu').hidden = true; $('setBtn').hidden = true; $('sndBtn').hidden = true;
  d.style.cssText = 'z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;overflow:auto';
  d.innerHTML = '<div class="logo"><h1>MALAZGİRT</h1><div class="ribbon">AKINCILARI</div></div>'
    + '<div class="stack" style="max-width:360px;width:86%"><p style="text-align:center;font-weight:800;letter-spacing:.08em;margin:6px 0">DİL · LANGUAGE</p>'
    + '<button class="big" data-v="tr">Türkçe</button><button class="alt dark" data-v="en">English</button>'
    + '<p class="credit">Bir Mr. Anduv! yapımıdır.</p></div>';
  d.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button[data-v]'); if (!b) return;
    try { SFX.click(); } catch (er) {}
    S.lang = b.dataset.v; D.setLang(S.lang); persist(); d.remove(); try { previewLevel(nextLevel()); show('menu'); } catch (er) {}
  });
  document.body.appendChild(d);
  setTimeout(() => { const b = d.querySelector('button[data-v="tr"]'); if (b) b.focus(); }, 30);
}
// yazı tipi yüklenince başla (tuval etiketleri doğru yazı tipiyle çizilsin)
const ready = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('800 64px "Baloo 2"'), document.fonts.load('600 16px "Baloo 2"')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();


/* ================= AKINCI REHBERİ, PUAN, PAYLAŞ, GÖRÜŞ (1.6) =================
   Test kullanıcılarının önerileri: yeni oyuncuya adım adım rehber, her an açılabilen "Nasıl Oynanır",
   uygulama içi puan verme, oyunu ve zaferi paylaşma, oyun içinden görüş bildirme. */
const TIPS = [
  ['move', '👆', 'Ordunu yönet', 'Parmağını sağa sola kaydır (klavyede ← → ya da A / D). Akıncıların kendiliğinden ilerler ve durmadan ok atar.'],
  ['gate', '🚪', 'Kapıyı seç', 'Her kapının iki yüzü var: + ve × ordunu büyütür, − ve ÷ eritir. Büyüten tarafa geç.'],
  ['block', '🧰', 'Ganimet sandığı', 'Okla kır, üstündeki sayı kadar akıncı katılır. Çarpma: birkaç akıncı kaybedersin.'],
  ['squad', '⚔️', 'Düşman birliği', 'Okların onu uzaktan eritir; çarpışınca iki taraf da asker kaybeder. Önce ordunu büyüt.'],
  ['final', '🚩', 'Kale önündeki ordu', 'Bölümün sonu. Kalabalık bir orduyla var, kale düşsün.'],
  ['ped_weapon', '🏹', 'Yay kaidesi', 'Üstündeki sayıyı okla sıfırla: daha güçlü bir yay kazanırsın, ordunun gücü katlanır.'],
  ['ped_hero', '🌟', 'Altın Alp kaidesi', 'Sıfırla, Altın Alp ordunun önüne geçsin. Altın Alp güçlü bir kahramandır.'],
  ['ped_troops', '🐎', 'Akıncı kaidesi', 'Sıfırla, yeni akıncılar ordunu büyütsün.'],
  ['boss', '🛡️', 'Dev!', 'Can çubuğu bitene kadar ok yağdır. Ordun ve yayın ne kadar güçlüyse dev o kadar çabuk düşer.'],
  ['barricade', '🪵', 'Barikat', 'Okla kır ya da yanından geç. Üstüne sürersen akıncı kaybedersin.'],
  ['kervan', '💰', 'Ganimet kervanı', 'Okla vur, akçe kazan. Çarparsan ganimet dağılır. Akçeyle Ordugâh\'ta kalıcı geliştirme alırsın.'],
  ['tas', '🪨', 'Mancınık taşı', 'Kırmızı halkaya taş düşecek: halkanın dışına çekil.'],
  ['gecit', '⛰️', 'Dar geçit', 'Sığmayan akıncılar sıkışıp kaybolur. Ortadan geç; tabelada kaç kişi sığdığı yazar.'],
  ['hendek', '🌉', 'Hendek', 'Yalnızca köprünün üstünden kayıpsız geçilir.'],
  ['serbet', '🏺', 'Şerbet testisi', 'Ordunu testinin üstünden geçir: akıncılar şerbeti içer, birkaç saniye coşar; daha hızlı yürür, daha sık ok atar.'],
  ['hilal', '🌙', 'Hilal', 'Yolda ordun kol hâlinde ilerler; düşmana yaklaşınca kanatlar öne açılır ve ordu hilal olur. Kanatlar düşmanı sarar, çarpışmada daha az akıncı kaybedersin.'],
  ['sur', '🏰', 'Sur duvarı', 'Yolu kapatıyor: oklarla yık, sonra geç.'],
  ['gulle', '💣', 'Top güllesi!', 'Kırmızı şerit güllenin yolu: şeritten çekil.'],
  ['sipahi', '🗡️', 'Sipahi Gözü', 'Atın sırtındasın: kısa dokunarak (Boşluk / A) önündeki düşmana kılıç vur. 🐎 / 🦅 düğmesiyle görüşü değiştir.'],
  ['muzik', '🎧', 'Kendi müziğin', 'Spotify, YouTube ya da başka bir uygulamada müzik dinlerken oyna: Ayarlar › Müzik › Kapalı. Mehter susar; ok, kılıç ve at sesleri müziğinle birlikte çalar.'],
  ['camp', '⛺', 'Ordugâh', 'Bölümlerden kazandığın akçeyle başlangıç ordusunu, ok gücünü, atış hızını ve zırhı kalıcı olarak geliştir.'],
  ['stars', '⭐', 'Yıldızlar', 'Bölümü ne kadar büyük bir orduyla bitirirsen o kadar yıldız. Eski bölümleri yeniden oynayıp yıldız ve akçe topla.'],
];
const TIP = Object.fromEntries(TIPS.map(r => [r[0], r]));
let coachT = 0, slowT = 0;
const coachSlow = () => (slowT > 0 ? 0.35 : 1);
function tipKey(o) {
  if (o.t === 'squad') return o.final ? 'final' : 'squad';
  if (o.t === 'pedestal') return 'ped_' + (o.kind || 'weapon');
  return TIP[o.t] ? o.t : null;
}
function coach(k) {
  const r = TIP[k]; if (!r) return;
  S.tips[k] = 1; persist();
  $('coachIc').textContent = r[1]; $('coachH').textContent = t(r[2]); $('coachT').textContent = t(r[3]);
  $('coach').hidden = false; coachT = 4.6; slowT = k === 'final' || k === 'sipahi' ? 0 : 1.5;   // bir an ağır çekim: oyuncu okuyup karar verebilsin
}
function coachHide() { coachT = 0; slowT = 0; $('coach').hidden = true; }
function coachTick(dt) {
  if (slowT > 0) slowT -= dt;
  if (coachT > 0) { coachT -= dt; if (coachT <= 0) coachHide(); return; }
  if (!G || MAC || (window.VR && VR.on) || hintT > 50) return;
  if (sipahiGozu() && !S.tips.sipahi) return coach('sipahi');
  const ahead = z => G.z - z > -1 && G.z - z < 24;
  if (!S.tips.gate) for (const g of G.gates) if (!g.passed && ahead(g.z)) return coach('gate');
  for (const o of G.objs) { if (!o.alive) continue; const k = tipKey(o); if (k && !S.tips[k] && ahead(o.z + (o.d || 0) / 2)) return coach(k); }
}
$('coach').addEventListener('pointerdown', e => { e.stopPropagation(); coachHide(); });
// test ekibi (Testers Community, Kervan Yolu raporu, 9 Aralık 2026; G124): "Rehberi atla" bütün ipuçlarını görülmüş sayar; Nasıl Oynanır → "Rehberi baştan göster" geri açar
$('coachAtla').addEventListener('pointerdown', e => { e.stopPropagation(); TIPS.forEach(r => S.tips[r[0]] = 1); persist(); coachHide(); toast(t('Rehber kapatıldı. Nasıl Oynanır ekranından baştan açabilirsin.')); });

let helpFrom = 'menu';
function openHelp(from) {
  helpFrom = from;
  $('helpList').innerHTML = TIPS.map(r => '<div class="tip' + (S.tips[r[0]] ? '' : ' new') + '"><b aria-hidden="true">' + r[1] + '</b><div><strong>' + t(r[2]) + '</strong><span>' + t(r[3]) + '</span></div></div>').join('');
  show('help'); $('scrHelp').scrollTop = 0;
}
function closeHelp() { SFX.click(); show(helpFrom); }
$('bHelp').addEventListener('click', () => { SFX.click(); openHelp('menu'); });
$('pHelp').addEventListener('click', () => { SFX.click(); openHelp('pause'); });
$('setHelp').addEventListener('click', () => { SFX.click(); openHelp('set'); });
$('helpBack').addEventListener('click', closeHelp);
$('helpOk').addEventListener('click', closeHelp);
$('helpReset').addEventListener('click', () => { SFX.click(); S.tips = {}; persist(); openHelp(helpFrom); toast(t('Rehber, sıradaki bölümlerde baştan gösterilecek.')); });

let toastTm = 0;
function toast(msg) { $('toast').textContent = msg; $('toast').hidden = false; clearTimeout(toastTm); toastTm = setTimeout(() => { $('toast').hidden = true; }, 2600); }

// mağaza bağlantısı: paylaşırken ve puan sayfası için
const STORE_URL = D.platform === 'ios' ? 'https://apps.apple.com/app/id6822718671' : 'https://play.google.com/store/apps/details?id=com.anduv.malazgirt';
const CANRATE = D.platform === 'android' || D.platform === 'ios';
function openUrl(u) { if (u.startsWith('mailto:')) { location.href = u; return; } try { window.open(u, '_blank'); } catch (e) { location.href = u; } }
async function shareGame(text) {
  text = text || t('Malazgirt Akıncıları: akıncılarını büyüt, doğru kapıyı seç! 1071 Malazgirt\'ten 1923\'e 1923 bölüm, ilk 38 bölüm ücretsiz.');
  const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
  try {
    if (P && P.share) { await P.share({ title: 'Malazgirt Akıncıları', text, url: STORE_URL, dialogTitle: t('Arkadaşına öner') }); return; }
    if (navigator.share) { await navigator.share({ title: 'Malazgirt Akıncıları', text, url: STORE_URL }); return; }
  } catch (e) { if (/cancel|abort/i.test((e && (e.message || e.name)) || '')) return; }
  try { await navigator.clipboard.writeText(text + ' ' + STORE_URL); toast(t('Bağlantı kopyalandı, istediğin yere yapıştır.')); } catch (e) { toast(STORE_URL); }
}
$('bShare').addEventListener('click', () => { SFX.click(); shareGame(); });
$('setShare').addEventListener('click', () => { SFX.click(); shareGame(); });
$('wShare').addEventListener('click', () => { SFX.click(); if (!lastRes) return shareGame();
  shareGame(t('Malazgirt Akıncıları\'nda {n}. bölümü {s} yıldızla geçtim! Sen de akına katıl:', { n: lastRes.i + 1, s: lastRes.stars })); });

function feedback() {
  const sub = 'Malazgirt Akıncıları – ' + t('Görüş ve öneri') + ' (' + SURUM + ', ' + D.platform + ')';
  const body = t('Merhaba, oyunla ilgili görüşüm:') + '\n\n\n— ' + t('Bölüm') + ' ' + Math.min(NL, S.unlocked) + ' · ' + SURUM + ' · ' + D.platform;
  openUrl('mailto:emreanduvart@gmail.com?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body));
}
$('setFeed').addEventListener('click', () => { SFX.click(); feedback(); });

// puan: 7., 25. ve 60. bölümler ilk kez geçilince, en çok iki kez sorulur; yenilgide asla sorulmaz
const RATE_AT = [6, 24, 59];
function maybeAskRate(i) {
  if (!CANRATE || S.rate.done || S.rate.n >= 2 || !RATE_AT.includes(i)) return;
  setTimeout(() => { if (curScr === 'win') { $('rateBox').hidden = false; $('rateYes').focus(); } }, 1800);
}
async function rateNow() {
  S.rate.done = 1; persist();
  const R = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.InAppReview;
  try { if (R && R.requestReview) { await R.requestReview(); return; } } catch (e) {}
  openUrl(STORE_URL);
}
function rateClose() { $('rateBox').hidden = true; }
$('rateYes').addEventListener('click', () => { SFX.click(); rateClose(); rateNow(); });
$('rateNo').addEventListener('click', () => { SFX.click(); rateClose(); S.rate.n++; persist(); feedback(); });
$('rateLater').addEventListener('click', () => { SFX.click(); rateClose(); S.rate.n++; persist(); });
$('setRate').addEventListener('click', () => { SFX.click(); rateNow(); });
$('setRateRow').hidden = !CANRATE;

ready.then(boot, boot);
})();

/* ===== Akıcılık tanısı (2.5.9, G155): Ayarlar başlığına art arda 5 dokunuş açar/kapatır, ?tani=1 ile de açılır.
 * Sol üstte saniyede kare, ses motorunun durumu ve ses koruyucunun uyandırma/dürtme/kurma sayaçları görünür.
 * Oyuncuya kapalı gelir; yalnız ölçüm için. */
(function () {
  let acik = false, el = null, n = 0, t0 = 0, dok = 0, sonDok = 0;
  try { acik = new URLSearchParams(location.search).get('tani') === '1' || localStorage.getItem('mranduv_tani') === '1'; } catch (e) {}
  function kur() {
    if (el) return; el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:6px;top:calc(env(safe-area-inset-top,0px) + 70px);z-index:99999;background:rgba(0,0,0,.72);color:#fff;font:600 11px/1.35 ui-monospace,Menlo,monospace;padding:4px 7px;border-radius:6px;pointer-events:none;white-space:pre';
    document.body.appendChild(el);
    const kare = ts => { if (!el) return; n++; if (!t0) t0 = ts; if (ts - t0 >= 1000) {
      const k = Math.round(n * 1000 / (ts - t0)); n = 0; t0 = ts;
      let s = ''; try { const d = window.SesKurtarici && SesKurtarici.tani ? SesKurtarici.tani() : null; if (d) s = '\nses ' + d.durum.join(',') + '\nuyan ' + d.uyandirma + ' dürt ' + d.durtme + ' kur ' + d.kurma; } catch (e) {}
      const yaz = k + ' kare/sn' + s + '\n' + window.MA_SURUM; if (el.textContent !== yaz) el.textContent = yaz; }
      requestAnimationFrame(kare); };
    requestAnimationFrame(kare);
  }
  function kaldir() { if (el) { el.remove(); el = null; } }
  if (acik) (document.body ? kur() : addEventListener('DOMContentLoaded', kur));
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('.topbar h2')) return;
    const s = Date.now(); dok = s - sonDok < 600 ? dok + 1 : 1; sonDok = s;
    if (dok >= 5) { dok = 0; acik = !acik; try { localStorage.setItem('mranduv_tani', acik ? '1' : '0'); } catch (x) {} acik ? kur() : kaldir(); }
  });
})();
