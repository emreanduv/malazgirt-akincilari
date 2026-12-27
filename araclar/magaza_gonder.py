# Hazırlanmış App Store sürümünü incelemeye gönderir. Elle tetiklenir (ONAY=EVET). Emre'nin kuralı (26 Aralık 2026): denetimden geçen her ürün mağazalarda en son sürümüyle yer alır.
import jwt, time, json, os, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']; SURUM=os.environ['SURUM']; MAG=json.load(open(f"store/magaza/{os.environ['URUN']}.json")); PAKET=MAG['paket']; BEKLENEN=MAG.get('urunler')
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
out=[]
def api(m,p,b=None):
    t=jwt.encode({'iss':ISS,'exp':int(time.time())+600,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,method=m,data=json.dumps(b).encode() if b else None,headers={'Authorization':'Bearer '+t,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: x=f.read(); return json.loads(x) if x else {}
    except urllib.error.HTTPError as e: out.append(f'HATA {m} {p.split("?")[0]} {e.code} {e.read().decode()[:600]}'); return None
def bitir(): open('/tmp/rapor.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
if os.environ.get('ONAY')!='EVET': out.append('ONAY=EVET verilmedi, gönderilmedi'); bitir(); raise SystemExit(1)
A=[x for x in api('GET','v1/apps?filter[bundleId]='+PAKET)['data'] if x['attributes']['bundleId']==PAKET]
if len(A)!=1: out.append('uygulama bulunamadı: '+PAKET); bitir(); raise SystemExit(1)
out.append(f"uygulama: {A[0]['attributes'].get('name')} ({PAKET})"); A=A[0]['id']
v=[x for x in api('GET',f'v1/apps/{A}/appStoreVersions?filter[platform]=IOS')['data'] if x['attributes']['versionString']==SURUM]
if not v or v[0]['attributes']['appStoreState'] not in ('PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED','READY_FOR_REVIEW'):   # READY_FOR_REVIEW: taslak başvuruya eklenmiş, gönderilmemiş
    out.append(f'{SURUM} gönderilmeye hazır değil: {[x["attributes"]["appStoreState"] for x in v]}'); bitir(); raise SystemExit(1)
V=v[0]['id']
b=api('GET',f'v1/appStoreVersions/{V}/build')
if not (b and b.get('data')): out.append('sürüme build bağlı değil'); bitir(); raise SystemExit(1)
out.append(f"sürüm {SURUM}, build {b['data']['attributes']['version']}")
# Uygulama içi ürünler başvuru açılmadan önce okunur: bilgisi eksik ürün varsa hiçbir şey yazılmadan durulur
urunler=api('GET',f'v1/apps/{A}/inAppPurchasesV2?limit=50')
if urunler is None: out.append('satın alma listesi okunamadı, GÖNDERİLMEDİ'); bitir(); raise SystemExit(1)
# Yalnız store/magaza/<urun>.json'daki "urunler" gönderilir (satın alımı olmayan uygulamada boş liste). Beklenen ürün yoksa ya da
# gönderilebilir veya onaylı durumda değilse, listede olmayan hazır bir ürün varsa hiçbir şey yazılmadan durulur
HAZIR=('READY_TO_SUBMIT','DEVELOPER_ACTION_NEEDED','REJECTED'); TAMAM=('APPROVED','WAITING_FOR_REVIEW','IN_REVIEW','PENDING_BINARY_APPROVAL')
durumlar={x['attributes']['productId']:x['attributes'].get('state') for x in urunler.get('data',[])}
uymayan=['ürün listesi yok (urunler)'] if not isinstance(BEKLENEN,list) else \
    [f'{k}: '+('mağazada yok' if k not in durumlar else str(durumlar[k])) for k in BEKLENEN if durumlar.get(k) not in HAZIR+TAMAM]+\
    [f'{k}: listede yok ama gönderime hazır' for k,d in durumlar.items() if k not in BEKLENEN and d in HAZIR]
if uymayan: out.append('satın alım beklenenle uyuşmuyor, GÖNDERİLMEDİ: '+', '.join(uymayan)); bitir(); raise SystemExit(1)
r=api('GET',f'v1/reviewSubmissions?filter[app]={A}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW')
if r is None: out.append('açık başvurular okunamadı, GÖNDERİLMEDİ'); bitir(); raise SystemExit(1)
acik=r['data']; ekli=False
if acik:
    S=acik[0]['id']; out.append('açık başvuru kullanıldı')
    # Taslakta bu sürüm zaten ekliyse yeniden eklenmez; başka bir şey varsa o da gideceği için durulur
    r=api('GET',f'v1/reviewSubmissions/{S}/items?include=appStoreVersion&limit=50')
    if r is None: out.append('taslak başvurunun içi okunamadı, GÖNDERİLMEDİ'); bitir(); raise SystemExit(1)
    surumler=[((x.get('relationships') or {}).get('appStoreVersion') or {}).get('data') for x in r['data'] if (x.get('attributes') or {}).get('state')!='REMOVED']
    if any(not x or x['id']!=V for x in surumler): out.append('taslak başvuruda bu sürümden başka öğe var, GÖNDERİLMEDİ; App Store Connect\'te bakılmalı'); bitir(); raise SystemExit(1)
    ekli=bool(surumler)
    if ekli: out.append('sürüm taslak başvuruda zaten ekli')
else:
    r=api('POST','v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':A}}}}})
    if not r: bitir(); raise SystemExit(1)
    S=r['data']['id']
if not ekli:
    r=api('POST','v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':S}},'appStoreVersion':{'data':{'type':'appStoreVersions','id':V}}}}})
    if r is None: out.append('sürüm başvuruya eklenemedi, GÖNDERİLMEDİ; başvuru taslak olarak bekliyor'); bitir(); raise SystemExit(1)
IAP_EKSIK=[]
# Uygulama içi ürün (Tam Sürüm) hazırsa sürümle birlikte incelemeye
for x in urunler.get('data',[]):
    if x['attributes']['productId'] in BEKLENEN and x['attributes'].get('state') in HAZIR:
        r=api('POST','v1/inAppPurchaseSubmissions',{'data':{'type':'inAppPurchaseSubmissions','relationships':{'inAppPurchaseV2':{'data':{'type':'inAppPurchases','id':x['id']}}}}})
        out.append(('ürün incelemeye eklendi: ' if r is not None else 'ürün eklenemedi: ')+x['attributes']['productId'])
        if r is None: IAP_EKSIK.append(x['attributes']['productId'])
if IAP_EKSIK:
    out.append('Tam Sürüm eklenemediği için GÖNDERİLMEDİ; başvuru taslak olarak bekliyor'); bitir(); raise SystemExit(1)
r=api('PATCH',f'v1/reviewSubmissions/{S}',{'data':{'type':'reviewSubmissions','id':S,'attributes':{'submitted':True}}})
if r: out.append('İNCELEMEYE GÖNDERİLDİ: '+str(r['data']['attributes'].get('state')))
else: out.append('GÖNDERİLEMEDİ; başvuru taslak olarak bekliyor')
bitir()
if not r: raise SystemExit(1)
