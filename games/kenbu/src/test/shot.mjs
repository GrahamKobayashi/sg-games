import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+process.env.W||430,H=+process.env.H||900,NI=+(process.env.NI||5),SK=(process.env.SK||'62').split(',').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(400);
await p.evaluate(([ni])=>{__kb.bot(.03,.05);__kb.startPrac(ni,1)},[NI]);
await p.waitForFunction(()=>!document.querySelector('#ncGo').disabled);await p.click('#ncGo');await p.waitForTimeout(600);
for(const s of SK){await p.evaluate(s=>__kb.skip(s),s);await p.waitForTimeout(1800);await p.screenshot({path:`/tmp/sh_${NI}_${s}_${W}.png`});}
console.log(errs);await b.close();
