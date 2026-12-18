import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+process.env.W||430,H=+process.env.H||900;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(1200);
await p.screenshot({path:`/tmp/kg_title_${W}.png`});
await p.click('#daily');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/kg_cargo_${W}.png`});
await p.evaluate(()=>{const g=__kg;g.startRun(g.CARGO[1]);g.bot=()=>{const P=g.P,po=g.POLE;const cl=g.B.map(b=>b.y-b.r-g.ground(b.x));const want=Math.max(-.5,Math.min(.5,(cl[1]-cl[0])*1.2));let w=.7;if(P.vx>1.6)w=-1;return{walk:w,tilt:Math.max(-1,Math.min(1,(want-po.tt)*4)),slow:false}}});
await p.waitForTimeout(9000);await p.screenshot({path:`/tmp/kg_play1_${W}.png`});
for(const k of [1,2,3]){await p.evaluate(k=>{const g=__kg;g.P.x=k*130+20;g.P.y=g.hAt(g.P.x);for(const b of g.B){b.x=g.P.x+(b.i?1:-1);b.y=g.P.y+1;b.vx=b.vy=0}if(g.state==='inn')g.onward();},k);
  await p.evaluate(k=>{const g=__kg;if(g.state==='inn')g.onward()},k);
  await p.waitForTimeout(400);await p.evaluate(()=>{if(__kg.state==='inn')__kg.onward()});
  await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/kg_seg${k}_${W}.png`})}
console.log(await p.evaluate(()=>[__kg.state,__kg.SEGI]),'errors',errs);await b.close();
