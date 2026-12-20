import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
setTimeout(()=>process.exit(0),120000);
const W=+(process.env.W||1280),H=+(process.env.H||720),tag=process.env.TAG||(W>H?'l':'p');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H}});await p.route(/fonts/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{const SV=__hk.SV;SV.sup=3200;SV.surv=24;SV.prog[0]=[3,2,1,3,0,0];SV.wl.h105=2;SV.fac.hangar=2;SV.fac.radio=1;});
await p.click('#tStart');await p.waitForTimeout(500);await p.screenshot({path:`shots/${tag}_base_ops.png`});
for(const t of ['fac','air','opt']){await p.click(`.tabs button[data-t=${t}]`);await p.waitForTimeout(300);await p.screenshot({path:`shots/${tag}_base_${t}.png`});}
await p.click('.tabs button[data-t=ops]');await p.click('.mc[data-r="0"][data-m="3"]');await p.waitForTimeout(300);await p.screenshot({path:`shots/${tag}_brief.png`});
await p.evaluate(()=>{__hk.G.noLock=true;__hk.G.noPause=true;});
await p.click('#bbGo');await p.waitForTimeout(4000);
await p.evaluate(()=>__hk.G.endMission(true));await p.waitForTimeout(500);await p.screenshot({path:`shots/${tag}_result.png`});
console.log(errs.join('\n'));process.exit(0);
