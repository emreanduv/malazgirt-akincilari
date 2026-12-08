# Reels'in sesi yalnız oyunun kendi sesleriyle kurulur (Emre, 8 Aralık 2026: başka şarkı değil, oyunun sesleri).
# Müzik: oyunun savaş havası (muzik-savas, CC0 Dizzy Crow) baştan sona, bitiş kartında menüdeki çöl havası (muzik-col).
# Efektler: çekimde oyunun çaldığı her ses (out/NN/sesler.json: kare, ad, ayar) aynı kareye konur; oyunun kendi kayıtları (www/sesler, CC0),
# kayıtsız olanlar (iyi kapı, kötü kapı, Alp) oyundaki sentezin aynısıyla. Çıktı: ses.wav
import json, os, subprocess, random
import numpy as np
SR = 48000; BAR = 2.0
KOK = '/home/claude/malazgirt-akincilari/www/sesler/'
TAKIM = {'kilic': ['kilic1', 'kilic2', 'kilic3'], 'savur': ['savur1', 'savur2', 'savur3'], 'kin': ['kin1', 'kin2'], 'vurus': ['vurus1', 'vurus2', 'vurus3', 'vurus4'],
         'carpma': ['carpma1', 'carpma2', 'carpma3'], 'tahta': ['tahta1', 'tahta2', 'tahta3'], 'akce': ['akce1', 'akce2'], 'tik': ['tik1']}
random.seed(1071)
def oku(ad):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', KOK + ad + '.ses', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).copy()
TAMPON = {}
def ornek(ad):
    if ad not in TAMPON: TAMPON[ad] = oku(ad)
    return TAMPON[ad]
def ton(f, d, tip='triangle', v=0.04, slide=0, gec=0):   # oyun.js tone() karşılığı
    n = int((d + gec) * SR); t = np.arange(int(d * SR)) / SR
    fr = f * (1 - slide * t / d) if slide else np.full_like(t, f); ph = 2 * np.pi * np.cumsum(fr) / SR
    w = {'triangle': 2 / np.pi * np.arcsin(np.sin(ph)), 'square': np.sign(np.sin(ph)), 'sawtooth': 2 * ((ph / (2 * np.pi)) % 1) - 1, 'sine': np.sin(ph)}[tip]
    env = np.minimum(1, t / 0.01) * np.exp(-3 * t / d)
    o = np.zeros(n, np.float32); o[int(gec * SR):int(gec * SR) + len(t)] = w * env * v * 6; return o
def iyi():
    a = ton(660, .09); b = ton(990, .14, gec=.08); n = max(len(a), len(b)); o = np.zeros(n, np.float32); o[:len(a)] += a; o[:len(b)] += b; return o
def kotu(): return ton(220, .25, 'sawtooth', .05, .5)
def alp():
    p = [ton(f, .16, 'square', .045, gec=i * .09) for i, f in enumerate([392, 523, 659, 784])]; n = max(map(len, p)); o = np.zeros(n, np.float32)
    for x in p: o[:len(x)] += x
    return o
SENT = {'sfx:good': iyi, 'sfx:bad': kotu, 'sfx:hero': alp}
plan = json.load(open('plan.json')); cut = [0.0]
for s in plan: cut.append(cut[-1] + s['bars'] * BAR)
L = cut[-1]; N = int(L * SR) + SR; sfx = np.zeros(N, np.float32)
def koy(x, t, v):
    i = int(t * SR); j = min(N, i + len(x));
    if i < N: sfx[i:j] += x[:j - i] * v
sayi = {}
for k, s in enumerate(plan):
    p = f'out/{k:02d}/sesler.json'
    if not os.path.exists(p): continue
    son = {}; ad_say = 0
    for ev in json.load(open(p)):
        f, ad = ev[0], ev[1]; o = ev[2] if len(ev) > 2 else {}
        t = cut[k] + f / 30
        if t >= cut[k + 1] - 0.05 or f < 0: continue
        if ad in SENT: koy(SENT[ad](), t, 1.0); sayi[ad] = sayi.get(ad, 0) + 1; continue
        if ad.startswith('sfx:'): continue
        ara = max(o.get('ara', 0), 0.06)
        if t - son.get(ad, -9) < ara: continue
        son[ad] = t; x = ornek(random.choice(TAKIM.get(ad, [ad])))
        hiz = o.get('hiz', 1)
        if hiz != 1: x = np.interp(np.arange(0, len(x), hiz), np.arange(len(x)), x).astype(np.float32)
        koy(x, t, o.get('ses', 0.5)); sayi[ad] = sayi.get(ad, 0) + 1
print('efektler', sayi)
# müzik: savaş havası döngüsü (yumuşak geçişli), bitiş kartında çöl havasına geçer
def dongu(x, n, xf=SR):   # parçayı uç uca ekler, eklerde 1 sn çapraz geçiş
    o = np.zeros(n + len(x), np.float32); i = 0; yukari = np.linspace(0, 1, xf).astype(np.float32)
    while i < n:
        seg = x.copy()
        if i > 0: seg[:xf] *= yukari; o[i:i + xf] *= yukari[::-1]
        o[i:i + len(seg)] += seg; i += len(x) - xf
    return o[:n]
savas = ornek('muzik-savas'); col = ornek('muzik-col')
# savaş havasının 26-29. saniyelerindeki sakin bölüm "Bölüm 1071" kartına (videoda 28. sn) denk gelsin: müzik parçanın son 2 saniyesinden başlar
on = int(2.0 * SR); m = np.concatenate([savas[-on:], dongu(savas, N)])[:N] * 0.55
ts = int(cut[-2] * SR); fx = int(0.8 * SR)
m[ts:] *= np.concatenate([np.linspace(1, 0, fx), np.zeros(max(0, N - ts - fx))])[:N - ts]
c = col[:N - ts] * 0.45; c[:fx] *= np.linspace(0, 1, fx)[:len(c[:fx])]; m[ts:ts + len(c)] += c
mix = m * 0.85 + sfx * 0.9
mix = mix[:int(L * SR)]
k = int(1.4 * SR); mix[-k:] *= np.linspace(1, 0, k)
mix[:int(.05 * SR)] *= np.linspace(0, 1, int(.05 * SR))
pk = np.max(np.abs(mix)); mix = np.tanh(mix / pk * 1.6) / np.tanh(1.6) * 0.89
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ac', '2', 'ses.wav'], input=mix.astype(np.float32).tobytes(), check=True)
print('ok', round(L, 2), 'sn')
