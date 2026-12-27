#!/usr/bin/env python3
"""store/magaza/<urun>.json'dan Google Play yeniliklerini yazar: store/play-yenilikler/{tr,en-US}.txt.
play_tr / play_en varsa onlar (App Store metni 500'den uzun olan ürünler, ör. Champion), yoksa tr / en okunur.
Play sınırı 500: uzun metin kesilmez, iş kırmızı durur. play-yukle.py bu dosyaları ilk sırada okur; ondan önce çalıştırılır.
Google'a bağlanmaz. Kullanım: play_notlari.py <urun> [hedef klasör]"""
import json, pathlib, sys

KOK = pathlib.Path(__file__).resolve().parent.parent


def notlar(m):
    out = {}
    for dil, a in (('tr', 'tr'), ('en-US', 'en')):
        t = (m.get('play_' + a) or m.get(a) or '').strip()
        if not t: raise SystemExit(f'::error::{a} metni yok')
        if len(t) > 500: raise SystemExit(f'::error::{a} metni {len(t)} karakter, Play sınırı 500; play_{a} gerekli')
        out[dil] = t
    return out


if __name__ == '__main__':
    n = notlar(json.loads((KOK / f'store/magaza/{sys.argv[1]}.json').read_text(encoding='utf-8')))
    hedef = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else KOK
    d = hedef / 'store/play-yenilikler'; d.mkdir(parents=True, exist_ok=True)
    for dil, t in n.items():
        (d / f'{dil}.txt').write_text(t + '\n', encoding='utf-8'); print(f'{dil}: {len(t)} karakter')
