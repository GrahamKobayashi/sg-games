import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag,touch] of [[430,900,'p',true],[1280,760,'l',false]]){
const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(1200);await p.screenshot({path:`/tmp/ny_${tag}_title.png`});
await p.evaluate(()=>localStorage.setItem('nanayo_v1','{"seen":1}'));await p.click('#free');await p.waitForTimeout(300);
await p.evaluate(()=>{const g=__ny,TS=g.TS;g.weps.pistol=1;g.inv.ammo=30;g.inv.wood=40;g.bsel=4;for(const [x,y] of [[29,29],[30,29],[31,29],[32,29]])g.buildAt(x,y);g.bsel=6;g.inv.iron=5;g.buildAt(33,30);g.buildAt(33,31);for(let i=0;i<60*20;i++)g.step(1/60)});
await p.waitForTimeout(600);await p.screenshot({path:`/tmp/ny_${tag}_day.png`});
await p.evaluate(()=>{const g=__ny;g.T=80;for(let i=0;i<60*12;i++)g.step(1/60)});
await p.waitForTimeout(600);await p.screenshot({path:`/tmp/ny_${tag}_night.png`});
console.log(tag,errs,await p.evaluate(()=>[__ny.state,__ny.P.hp|0,__ny.Z.length]));await p.close()}
await b.close();
