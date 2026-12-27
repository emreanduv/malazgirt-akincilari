# Bütün Mr. Anduv! ürünlerinin ortak aracı (kurt-yolu #22'de denetlenen betikten). App Store'da yeni sürümü gönderime hazırlar: sürümü açar (yoksa), "Yenilikler" metnini yazar, verilen derlemeyi bağlar.
# Ad, alt başlık, açıklama, anahtar kelime, görsel, fiyat, yaş ve içerik beyanlarına DOKUNMAZ (Apple bunları yayındaki sürümden taşır).
# İncelemeye göndermez; o iş asc_gonder.py'nin (ONAY=EVET). Metin: store/magaza/<URUN>.json {paket, surum, tr, en}; surum tutmazsa durur (eski metin yeni sürüme gitmesin). Ortam: URUN, SURUM, DERLEME, ASC_KEY_ID, ASC_ISSUER_ID.
import jwt, time, json, os, sys, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']; SURUM=os.environ['SURUM'].strip(); DERLEME=os.environ['DERLEME'].strip()
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
DUZENLENIR=('PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED','INVALID_BINARY')
def dur(s): print('::error::'+s); open('/tmp/rapor.txt','w').write(s+'\n'); sys.exit(1)
def api(m,p,b=None):
    t=jwt.encode({'iss':ISS,'exp':int(time.time())+600,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/v1/'+p,method=m,data=json.dumps(b).encode() if b else None,headers={'Authorization':'Bearer '+t,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: x=f.read(); return json.loads(x) if x else {}
    except urllib.error.HTTPError as e: dur(f'{m} {p.split("?")[0]} {e.code} {e.read().decode()[:600]}')
if not SURUM or not DERLEME.isdecimal(): dur('SURUM ve yalnız rakamdan oluşan DERLEME gerekli')
yeni=json.load(open(f"store/magaza/{os.environ['URUN']}.json"))
if not (yeni.get('tr') and yeni.get('en')): dur('store/magaza: tr ve en metni gerekli')
if yeni.get('surum')!=SURUM: dur(f'metin {yeni.get("surum")} için yazılmış, gönderilen {SURUM}')
A=[x for x in api('GET','apps?filter[bundleId]='+yeni['paket'])['data'] if x['attributes']['bundleId']==yeni['paket']]
if len(A)!=1: dur('uygulama bulunamadı: '+yeni['paket'])
print('uygulama:',A[0]['attributes'].get('name'),yeni['paket']); A=A[0]['id']
# derleme gerçekten bu sürümün mü
b=[x for x in api('GET',f'builds?filter[app]={A}&filter[version]={DERLEME}&filter[preReleaseVersion.version]={SURUM}&limit=5')['data'] if not x['attributes'].get('expired')]
if len(b)!=1 or b[0]['attributes']['processingState']!='VALID': dur(f'{SURUM} ({DERLEME}) geçerli derleme değil: {[x["attributes"]["processingState"] for x in b]}')
v=api('GET',f'apps/{A}/appStoreVersions?filter[platform]=IOS&limit=20')['data']
ayni=[x for x in v if x['attributes']['versionString']==SURUM]
# Sürüm taslak başvuruda bekliyorsa (önceki gönderim yarıda kaldıysa) hiçbir şey yazılmaz; metin ve derleme istenenle aynıysa gönderime geçilir, değilse durulur
if ayni and ayni[0]['attributes']['appStoreState']=='READY_FOR_REVIEW':
    V=ayni[0]['id']; bagli=(api('GET',f'appStoreVersions/{V}/build') or {}).get('data')
    L=api('GET',f'appStoreVersions/{V}/appStoreVersionLocalizations?limit=50')['data']
    fark=[] if bagli and bagli['id']==b[0]['id'] else ['derleme']
    fark+=[l['attributes']['locale'] for l in L if (l['attributes'].get('whatsNew') or '').strip()!=yeni['tr' if l['attributes']['locale'].startswith('tr') else 'en'].strip()]
    if fark or not L: dur(f'{SURUM} taslak başvuruda ve içindeki {", ".join(fark) or "dil"} istenenden farklı; önce taslaktan çıkarılmalı')
    print(f'{SURUM} ({DERLEME}) taslak başvuruda, metin ve derleme aynı; yazılmadı'); sys.exit(0)
acik=[x for x in v if x['attributes']['appStoreState'] in DUZENLENIR]
if ayni and ayni[0] not in acik: dur(f'{SURUM} düzenlenemez: {ayni[0]["attributes"]["appStoreState"]}')
if acik and not ayni: dur(f'başka bir sürüm açık: {[x["attributes"]["versionString"] for x in acik]}; elle bakılmalı')
if ayni: V=ayni[0]['id']; print('sürüm zaten açık',SURUM)
else:
    V=api('POST','appStoreVersions',{'data':{'type':'appStoreVersions','attributes':{'platform':'IOS','versionString':SURUM,'releaseType':'AFTER_APPROVAL'},'relationships':{'app':{'data':{'type':'apps','id':A}}}}})['data']['id']; print('sürüm açıldı',SURUM)
L=api('GET',f'appStoreVersions/{V}/appStoreVersionLocalizations?limit=50')['data']
if not L: dur('sürümde dil yok')
for l in L:
    d=l['attributes']['locale']
    if not l['attributes'].get('description'): dur(f'{d}: açıklama yayındaki sürümden taşınmamış')
    api('PATCH',f'appStoreVersionLocalizations/{l["id"]}',{'data':{'type':'appStoreVersionLocalizations','id':l['id'],'attributes':{'whatsNew':yeni['tr' if d.startswith('tr') else 'en']}}})
    print('yenilikler',d)
api('PATCH',f'appStoreVersions/{V}/relationships/build',{'data':{'type':'builds','id':b[0]['id']}})
print(f'hazır: {SURUM} ({DERLEME})')
