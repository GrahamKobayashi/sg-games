import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag,touch] of [[430,900,'p',true],[1280,760,'l',false]]){
const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(1200);await p.screenshot({path:`/tmp/tk_${tag}_title.png`});
await p.evaluate(()=>localStorage.setItem('tokoyo_v1','{"seen":1}'));await p.click('#new');await p.waitForTimeout(300);
await p.evaluate(()=>{const g=__tk;g.inv.wood=14;g.inv.stone=5;g.P.face=0;g.placeSt('bench');g.P.face=Math.PI/2;g.placeSt('fire');g.inv.wood=20;g.inv.hide=8;g.craftGear('club');g.craftGear('leather');g.inv.meat=2;g.inv.berry=3;for(let i=0;i<60*6;i++)g.step(1/60)});
await p.waitForTimeout(600);await p.screenshot({path:`/tmp/tk_${tag}_start.png`});
await p.evaluate(()=>{const g=__tk,TS=g.TS;const a=g.altars[1];g.P.x=a.x*TS+16+TS*1.4;g.P.y=a.y*TS+16;g.inv.core=4;g.gear.csword=1;g.gear.carmor=1;g.gear.cshield=1;g.calcP();g.useNear();g.T=200;for(let i=0;i<60*5;i++)g.step(1/60)});
await p.waitForTimeout(600);await p.screenshot({path:`/tmp/tk_${tag}_boss.png`});
console.log(tag,errs);await p.close()}
await b.close();
