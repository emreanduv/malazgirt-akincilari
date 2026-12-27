#!/usr/bin/env python3
"""Ortak App Store aracını sahte Apple yanıtlarıyla dener; Apple'a bağlanmaz, anahtar istemez.
Çalıştır: python3 araclar/testler/magaza-gonder-denetimi.py"""
import contextlib, io, json, os, pathlib, runpy, sys, tempfile, types, urllib.error, urllib.request
KOK = pathlib.Path(__file__).resolve().parents[2]
os.chdir(KOK)
ev = tempfile.mkdtemp(); os.makedirs(ev + '/private_keys'); open(ev + '/private_keys/AuthKey_K.p8', 'w').write('x')
sys.modules['jwt'] = types.SimpleNamespace(encode=lambda *a, **k: 't')
M = json.load(open('store/magaza/nutuk-akisi.json', encoding='utf-8'))
os.environ.update(HOME=ev, ASC_KEY_ID='K', ASC_ISSUER_ID='I', URUN='nutuk-akisi', SURUM=M['surum'], DERLEME='7', ONAY='EVET')


class Apple:
    def __init__(s, durum='PREPARE_FOR_SUBMISSION', taslak=None, iap='APPROVED', metin=None, derleme='B1', hata=''):
        s.durum, s.taslak, s.iap, s.derleme, s.hata = durum, taslak, iap, derleme, hata
        s.metin = metin or {'tr': M['tr'], 'en-US': M['en']}; s.istek = []

    def yanit(s, m, yol):
        q = yol.split('?')[0]
        if s.hata and s.hata in f'{m} {q}':
            return None
        if m != 'GET':
            return {'data': {'id': 'S9', 'attributes': {'state': 'WAITING_FOR_REVIEW'}}}
        if q == 'apps': return {'data': [{'id': 'A', 'attributes': {'name': 'D', 'bundleId': M['paket']}}]}
        if q == 'builds': return {'data': [{'id': 'B1', 'attributes': {'processingState': 'VALID', 'version': '7'}}]}
        if q.endswith('/appStoreVersions'): return {'data': [{'id': 'V1', 'attributes': {'versionString': M['surum'], 'appStoreState': s.durum}}]}
        if q.endswith('/build'): return {'data': {'id': s.derleme, 'attributes': {'version': '7'}}}
        if q.endswith('Localizations'): return {'data': [{'id': d, 'attributes': {'locale': d, 'whatsNew': t, 'description': 'a'}} for d, t in s.metin.items()]}
        if q.endswith('inAppPurchasesV2'): return {'data': [{'id': 'I1', 'attributes': {'productId': 'tam', 'state': s.iap}}]}
        if q == 'reviewSubmissions': return {'data': [] if s.taslak is None else [{'id': 'S1', 'attributes': {'state': 'READY_FOR_REVIEW'}}]}
        if q.endswith('/items'):
            return {'data': [{'id': 'i' + str(n), 'attributes': {'state': 'REMOVED' if x == 'cikarilmis' else 'READY_FOR_REVIEW'},
                              'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': x}}} if x != 'baska' else {}} for n, x in enumerate(s.taslak)]}
        raise AssertionError('beklenmeyen istek: ' + yol)

    def ac(s, r, *a, **k):
        m, yol = r.get_method(), r.full_url.split('apple.com/v1/')[1]; s.istek.append((m, yol.split('?')[0], json.loads(r.data) if r.data else {}))
        y = s.yanit(m, yol)
        if y is None:
            raise urllib.error.HTTPError(r.full_url, 409, 'x', {}, io.BytesIO(b'{"errors":"sahte"}'))
        return contextlib.nullcontext(io.BytesIO(json.dumps(y).encode()))


def kos(betik, apple):
    urllib.request.urlopen = apple.ac
    with contextlib.redirect_stdout(io.StringIO()):
        try: runpy.run_path('araclar/' + betik, run_name='__main__'); kod = 0
        except SystemExit as e: kod = 0 if e.code in (None, 0) else 1
    yaz = [i for i in apple.istek if i[0] != 'GET']
    return kod, sum('submitted' in json.dumps(i[2]) for i in yaz), sum(i[1] == 'reviewSubmissionItems' for i in yaz), len(yaz)


R = 'READY_FOR_REVIEW'
# ad, betik, yanıtlar, (çıkış, gönderme, sürüm ekleme, yazma isteği); None = bakılmaz
D = [
    ('yeni başvuru gönderilir', 'magaza_gonder.py', {}, (0, 1, 1, 3)),
    ('boş taslağa eklenir, gönderilir', 'magaza_gonder.py', {'taslak': []}, (0, 1, 1, 2)),
    ('sürüm taslakta ekli: yeniden eklenmez, gönderilir', 'magaza_gonder.py', {'durum': R, 'taslak': ['V1']}, (0, 1, 0, 1)),
    ('taslaktan çıkarılmış öğe sayılmaz', 'magaza_gonder.py', {'taslak': ['cikarilmis']}, (0, 1, 1, 2)),
    ('taslakta başka sürüm: durur', 'magaza_gonder.py', {'taslak': ['V2']}, (1, 0, 0, 0)),
    ('taslakta başka tür öğe: durur', 'magaza_gonder.py', {'durum': R, 'taslak': ['V1', 'baska']}, (1, 0, 0, 0)),
    ('taslağın içi okunamadı: durur', 'magaza_gonder.py', {'taslak': ['V1'], 'hata': '/items'}, (1, 0, 0, 0)),
    ('başvurular okunamadı: durur', 'magaza_gonder.py', {'hata': 'GET reviewSubmissions'}, (1, 0, 0, 0)),
    ('Tam Sürüm bilgisi eksik: hiçbir şey yazmadan durur', 'magaza_gonder.py', {'iap': 'MISSING_METADATA'}, (1, 0, 0, 0)),
    ('Tam Sürüm hazır: birlikte gider', 'magaza_gonder.py', {'iap': 'READY_TO_SUBMIT'}, (0, 1, 1, 4)),
    ('Tam Sürüm eklenemedi: gönderilmez', 'magaza_gonder.py', {'iap': 'READY_TO_SUBMIT', 'hata': 'POST inAppPurchaseSubmissions'}, (1, 0, 1, None)),
    ('sürüm eklenemedi: gönderilmez', 'magaza_gonder.py', {'hata': 'POST reviewSubmissionItems'}, (1, 0, 1, None)),
    ('gönderme hatası kırmızı', 'magaza_gonder.py', {'hata': 'PATCH reviewSubmissions'}, (1, 1, 1, None)),
    ('incelemedeki sürüm: durur', 'magaza_gonder.py', {'durum': 'WAITING_FOR_REVIEW'}, (1, 0, 0, 0)),
    ('hazırlık: metin ve derleme yazılır', 'magaza_surum.py', {}, (0, 0, 0, 3)),
    ('hazırlık: taslakta ve aynı, yazmadan geçer', 'magaza_surum.py', {'durum': R}, (0, 0, 0, 0)),
    ('hazırlık: taslakta, metin farklı: durur', 'magaza_surum.py', {'durum': R, 'metin': {'tr': 'eski', 'en-US': M['en']}}, (1, 0, 0, 0)),
    ('hazırlık: taslakta, derleme farklı: durur', 'magaza_surum.py', {'durum': R, 'derleme': 'B0'}, (1, 0, 0, 0)),
    ('hazırlık: yayındaki sürüm: durur', 'magaza_surum.py', {'durum': 'READY_FOR_SALE'}, (1, 0, 0, 0)),
]
kotu = 0
for ad, betik, y, bek in D:
    son = kos(betik, Apple(**y)); iyi = all(b is None or a == b for a, b in zip(son, bek)); kotu += not iyi
    print('✓' if iyi else '✗', ad, '' if iyi else f'beklenen {bek}, çıkan {son}')

# Google Play yenilikleri: her ürünün metni 500'e sığar, Champion'da kısa hâl okunur
sys.path.insert(0, 'araclar'); sys.dont_write_bytecode = True
from play_notlari import notlar


def durur(m):
    try: notlar(m); return False
    except SystemExit: return True


C = json.load(open('store/magaza/champion-battle.json', encoding='utf-8'))
P = [('Champion: Play kısa metni okunur', notlar(C) == {'tr': C['play_tr'].strip(), 'en-US': C['play_en'].strip()}),
     ('kısa hâli olmayan ürün: tr ve en okunur', notlar(M) == {'tr': M['tr'].strip(), 'en-US': M['en'].strip()}),
     ('500 üstü ve kısa hâli yok: kesilmez, durur', durur({'tr': 'a' * 501, 'en': 'b'})),
     ('metin yok: durur', durur({'tr': 'a'})),
     ('bütün ürünler sığar', not any(durur(json.load(open(f, encoding='utf-8'))) for f in pathlib.Path('store/magaza').glob('*.json')))]
for ad, iyi in P:
    kotu += not iyi; print('✓' if iyi else '✗', ad)
top = len(D) + len(P)
print(f'{top - kotu}/{top} geçti'); sys.exit(1 if kotu else 0)
