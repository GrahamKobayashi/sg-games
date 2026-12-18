import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag] of [[430,900,'p'],[1280,760,'l']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(900);
await p.screenshot({path:`/tmp/tk_${tag}_title.png`});
await p.evaluate(()=>localStorage.setItem('tekki_v1','{"seen":1}'));await p.click('#free');await p.waitForTimeout(200);
await p.evaluate(()=>{const g=__tk;let hold=false;g.bot=()=>{const c=g.car;if(c.gr){if(hold){g.release();hold=false}if(g.enemies.some(e=>e.x-c.x>40&&e.x-c.x<150)||Math.random()<.01){g.press();hold=true}}else{if(c.rot>5.2&&hold){g.release();hold=false}}};
 for(let i=0;i<60*14;i++)g.tick(1/60);let k=0;while(k++<600&&(g.car.gr||g.enemies.length===0))g.tick(1/60);for(let i=0;i<14;i++)g.tick(1/60);g.bot=null});
await p.waitForTimeout(100);await p.screenshot({path:`/tmp/tk_${tag}_play.png`});
await p.evaluate(()=>{const g=__tk;let k=0;while(g.state==='play'&&k++<60*60)g.tick(1/60)});await p.waitForTimeout(300);await p.screenshot({path:`/tmp/tk_${tag}_shop.png`});
console.log(tag,errs);await p.close()}
await b.close();
