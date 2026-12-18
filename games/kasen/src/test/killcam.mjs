import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1500);
await p.click('#newB');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/camps.png'});
await p.click('.cpc[data-i="2"]');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/prep3.png'});
await p.click('#goB');await p.evaluate(()=>{__ks.BOT.on=true});
// wait until player is killed by an enemy
let r=null;for(let i=0;i<60;i++){await p.waitForTimeout(1000);r=await p.evaluate(()=>{const P=G.player;return P.alive?null:{spec:G.spec&&G.spec.name,alive:G.spec&&G.spec.alive,cam:[CAM.x|0,CAM.z|0],k:G.spec?[G.spec.x|0,G.spec.z|0]:null}});if(r&&r.spec)break}
await p.waitForTimeout(700);
console.log(JSON.stringify(r),JSON.stringify(await p.evaluate(()=>({cam:[CAM.x|0,CAM.z|0],k:G.spec?[G.spec.x|0,G.spec.z|0]:null,txt:document.getElementById('deadCam').textContent}))));
await p.screenshot({path:'/tmp/killcam.png'});
console.log(errs.slice(0,5).join('\n'));await b.close();
