import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag] of [[430,900,'p'],[1280,760,'l']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(900);
await p.screenshot({path:`/tmp/dt_${tag}_title.png`});
await p.evaluate(()=>{localStorage.setItem('dantai_v1','{"seen":1}')});
await p.click('#free');await p.waitForTimeout(300);
await p.evaluate(()=>{const g=__dt;let cd=0;g.bot=()=>{cd-=1/60;if(cd>0)return;cd=.4;const s=g.slots,n=g.nslots();for(let lv=11;lv>=1;lv--){const ix=[];for(let i=0;i<n;i++)if(s[i]===lv)ix.push(i);if(ix.length>=2){g.merge(ix[0],ix[1]);return}}if(g.belt.length<2){let bi=-1;for(let i=0;i<n;i++)if(s[i]&&(bi<0||s[i]<s[bi]))bi=i;if(bi>=0){g.feed(bi);return}}if(g.money>=g.boxCost())g.buyBox()};
 let k=0;while(k++<60*400){g.tick(1/60);if(g.state==='shop'){if(g.wave>=4)break;g.buyUp('mortar');g.buyUp('belt');g.nextWave()}}
 g.nextWave();g.show(null);for(let i=0;i<60*14;i++)g.tick(1/60);g.bot=null});
await p.waitForTimeout(80);await p.screenshot({path:`/tmp/dt_${tag}_play.png`});
await p.evaluate(()=>{const g=__dt;g.bot=null;let k=0;g.money=5000;while(g.state==='play'&&k++<60*200){g.tick(1/60);if(g.belt.length<1){const i=g.slots.findIndex(v=>v);if(i>=0)g.feed(i);else g.buyBox()}}});
await p.waitForTimeout(300);await p.screenshot({path:`/tmp/dt_${tag}_shop.png`});
await p.evaluate(()=>{const g=__dt;g.nextWave();g.show(null);let k=0;while(g.state==='play'&&k++<60*300)g.tick(1/60)});
await p.waitForTimeout(1800);await p.screenshot({path:`/tmp/dt_${tag}_end.png`});
console.log(tag,errs);await p.close()}
await b.close();
