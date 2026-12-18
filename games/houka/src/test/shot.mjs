import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag,touch] of [[430,900,'p',true],[1280,760,'l',false]]){
const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(1200);
await p.screenshot({path:`/tmp/hk_${tag}_title.png`});
await p.evaluate(()=>localStorage.setItem('houka_v1','{"seen":1}'));await p.click('#free');await p.waitForTimeout(300);
await p.evaluate(()=>{const g=__hk,IN=g.IN;g.bot=()=>{const P=g.P;const c=g.chests.find(c=>!c.open);const tx=c?c.x:g.beacon.x;IN.l=tx<P.x-10;IN.r=tx>P.x+10;if(Math.random()<.01)IN.jq=.1};
 for(let i=0;i<60*30;i++)g.step(1/60);for(const id of ['spd','dmg','dmg','zap','boom','crit','fire'])g.give(id);g.gold+=300});
await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/hk_${tag}_play.png`});
await p.evaluate(()=>{const g=__hk;g.P.x=g.beacon.x;g.P.y=g.beacon.y;for(let i=0;i<60*9;i++)g.step(1/60)});
await p.waitForTimeout(400);await p.screenshot({path:`/tmp/hk_${tag}_evt.png`});
console.log(tag,errs,await p.evaluate(()=>[__hk.state,__hk.P.hp|0]));await p.close()}
await b.close();
