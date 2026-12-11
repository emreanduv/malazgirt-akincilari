# Reels kartları (1080x1920 saydam PNG). Oyunun kendi yazı tipi (Baloo 2, OFL) ve renkleri (lapis, altın, firuze).
import os, asyncio
from playwright.async_api import async_playwright
F = 'file:///home/claude/malazgirt-akincilari/www/fonts/'
LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
CSS = f'''<style>
@font-face{{font-family:B;font-weight:600;src:url({F}baloo-2-latin-600-normal.woff2);unicode-range:{LAT}}}
@font-face{{font-family:B;font-weight:600;src:url({F}baloo-2-latin-ext-600-normal.woff2);unicode-range:{EXT}}}
@font-face{{font-family:B;font-weight:800;src:url({F}baloo-2-latin-800-normal.woff2);unicode-range:{LAT}}}
@font-face{{font-family:B;font-weight:800;src:url({F}baloo-2-latin-ext-800-normal.woff2);unicode-range:{EXT}}}
html,body{{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden;font-family:B}}
.c{{position:absolute;left:60px;right:60px;text-align:center;color:#fff8ea}}
.sh{{text-shadow:0 4px 0 #0c1c34,0 0 22px #0c1c34cc}}
.etk{{font-weight:800;font-size:38px;letter-spacing:.2em;color:#f0b232;text-shadow:0 3px 0 #0c1c34}}
.a{{font-weight:800;font-size:112px;line-height:1;color:#f0b232;text-shadow:0 7px 0 #7a1a20,0 12px 28px #000b}}
.b{{font-weight:800;font-size:58px;line-height:1.15}}.d{{font-weight:600;font-size:42px;line-height:1.3;color:#fff8eadd}}
.ust{{position:absolute;left:0;right:0;top:0;height:560px;background:linear-gradient(#0c1c34f2 0%,#0c1c34b0 60%,#0c1c3400)}}
.alt{{position:absolute;left:0;right:0;bottom:0;height:520px;background:linear-gradient(#0c1c3400,#0c1c34b8 40%,#0c1c34f2)}}
.yil{{display:inline-block;padding:6px 30px 2px;border:4px solid #f0b232;border-radius:18px;background:#1d3f6ecc;font-weight:800;font-size:46px;letter-spacing:.12em;color:#fff8ea}}
</style>'''
NOTE = '<span style="font-family:sans-serif;font-weight:700">&#9834;&#xFE0E;</span> '
def kart(etk, a, b='', d='', ust_ek=''):
    return f'''<div class="ust"></div><div class="alt"></div>
<div class="c" style="top:120px">{etk}</div>
<div class="c a" style="top:200px">{a}</div>{ust_ek}
<div class="c b sh" style="top:1530px">{b}</div><div class="c d sh" style="top:1610px">{d}</div>'''
E = lambda s: f'<div class="etk">{s}</div>'
Y = lambda s: f'<span class="yil">{s}</span>'
P = {}
P['kanca'] = f'''<div class="ust" style="height:640px"></div><div class="alt"></div>
<div class="c" style="top:110px"><span class="yil">1071</span><span style="font-weight:800;font-size:46px;color:#f0b232;margin:0 22px">&#8594;</span><span class="yil">1923</span></div>
<div class="c a" style="top:210px;font-size:118px">Malazgirt<br>Akıncıları</div>
<div class="c b sh" style="top:470px;font-size:52px">1923 bölümlük akın</div>
<div class="c b sh" style="top:1540px">Ordunu büyüt, seferi bitir</div>
<div class="c d sh" style="top:1625px">Bir avuç akıncıyla yola çık</div>'''
P['kapi'] = kart(E('NASIL OYNANIR'), 'Doğru kapıyı<br>seç', 'Çarpı katlar, eksi eritir', 'Parmağını sağa sola kaydır')
P['buyu'] = kart(E('YENİ: KOL NİZAMI'), 'Akıncı<br>kolu', 'Ordu büyüdükçe geriye uzar', 'Önde dar cephe, atlılar iki yanda')
P['yakin'] = kart(E('YENİ GÖRÜNÜM'), 'Dörtnala<br>atlar', 'Sarıklı miğferli akıncılar', 'Baştan çizilen askerler ve atlar')
P['sipahi'] = kart(E('YENİ GÖRÜŞ'), 'Sipahi<br>Gözü', 'Atın sırtından savaşa gir', 'Tek dokunuşla kuşbakışından ata geç')
P['kale'] = kart(E('YENİ: HİLAL'), 'Düşmanı<br>sar', 'Kanatlar açılır, ordu hilale döner', 'Sonra kalenin kapısı açılır')
P['1071'] = kart(Y('BÖLÜM 1071'), 'Malazgirt', 'Her şeyin başladığı ova', 'Gün batımında dönüş')
P['1453'] = kart(Y('BÖLÜM 1453'), 'İstanbul’un<br>Fethi', 'Şafakta surlara', '')
P['gece'] = kart(E('DOKUZ ASIRLIK AKIN'), 'Gece, kar,<br>yağmur, sis', 'İznik’ten Çanakkale’ye 40 sefer', '')
P['final'] = kart(Y('BÖLÜM 1923'), 'Büyük<br>final', '29 Ekim 1923', '')
P['son'] = f'''<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,#1d3f6e,#0c1c34 70%)"></div>
<div class="c etk" style="top:400px">MR. ANDUV!</div>
<div class="c a" style="top:470px;font-size:124px">Malazgirt<br>Akıncıları</div>
<div class="c" style="top:770px"><span class="yil">1071</span><span style="font-weight:800;font-size:46px;color:#f0b232;margin:0 22px">&#8594;</span><span class="yil">1923</span></div>
<div class="c" style="top:880px"><span style="display:inline-block;padding:20px 40px 14px;border:4px solid #f0b232;border-radius:999px;font-weight:800;font-size:48px;background:#1d3f6e">App Store · Google Play · Meta Quest</span></div>
<div class="c b" style="top:1000px;font-size:50px;color:#f0b232">İlk 100 bölüm ücretsiz</div>
<div class="c d" style="top:1075px">Telefonda, tablette ve VR’da “Malazgirt” diye arat</div>
<div class="c d" style="top:1130px">40 sefer · 1923 bölüm · Reklamsız</div>
<div class="c d" style="top:1200px">Türkçe ve İngilizce</div>
<div class="c" style="top:1360px;font-weight:800;font-size:56px;color:#f0b232">Bir Mr. Anduv! yapımıdır.</div>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files']); pg = await b.new_page(viewport={'width': 1080, 'height': 1920})
        for k, h in P.items():
            open('o.html', 'w').write('<!doctype html><html lang=tr><meta charset=utf-8>' + CSS + h)
            await pg.goto('file://' + os.path.abspath('o.html')); await pg.evaluate("document.fonts.load('800 40px B','ıİşŞğĞçÇöÖüÜ')"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(250)
            await pg.screenshot(path=f'ov-{k}.png', omit_background=True)
        await b.close()
asyncio.run(main()); print('ok')
