const { chromium } = require('playwright'); const path=require('path'); const fs=require('fs');
// Açıklamalı mağaza görselleri için ham oyun kareleri (iPhone 6.9", iPad 13"; TR + EN). Önce kökte: python3 -m http.server 8765
// node araclar/tanitim-ham.js '<sahneler json>'  (sahneler: store/tanitim/sahneler.json); sonra: python3 <tamga-yolu>/ortak/magaza-cerceve.py store/tanitim/tanitim.json
const ROOT=path.join(__dirname,'..');
const IPUCU = [...fs.readFileSync(path.join(ROOT,'www/js/oyun.js'),'utf8').matchAll(/^\s*\['([a-z_]+)', '[^']*', '/gm)].map(m=>m[1]).concat(['move','gate','sipahi']);
fs.mkdirSync(path.join(ROOT,'store/tanitim/ham'),{recursive:true});const scenes=JSON.parse(process.argv[2]||fs.readFileSync(path.join(ROOT,'store/tanitim/sahneler.json'),'utf8'));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
for(const [ad,u,wait] of scenes) for(const dil of ['tr','en']) for(const [dev,w,h,d] of [['iphone',440,956,3],['ipad',1032,1376,2]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:d});
 await p.addInitScript(([l,t])=>localStorage.setItem('malazgirt-akincilari-v1',JSON.stringify({lang:l,sound:false,tips:Object.fromEntries(t.map(k=>[k,1]))})),[dil,IPUCU]);
 await p.goto('http://127.0.0.1:8765'+u); await p.waitForTimeout(wait);
 await p.screenshot({path:path.join(ROOT,'store/tanitim/ham',`${dev}-${dil}-${ad}.png`)}); await p.close(); console.log(ad,dil,dev);}
await b.close();})();
