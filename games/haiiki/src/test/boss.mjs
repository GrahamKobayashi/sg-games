import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/haiiki/fps.html');await p.waitForTimeout(1200);
const ev=s=>p.evaluate(s);
await ev('__hk.newSave();__hk.toHub("raid");document.getElementById("help").classList.remove("on")');await ev('__hk.launchRaid(false)');await p.waitForTimeout(600);
console.log(await ev(`(()=>{const B=G.units.find(u=>u.d.boss);if(!B)return 'no boss';const o={x:B.x-5,y:B.y,z:B.z};const r=[];for(const h of [.5,1.2,1.6,1.9,2.15,2.35]){const q=rayBody(B,o.x,o.y+h,o.z,1,0,0);r.push(h+':'+(q?q.z:'miss'))}return B.H.toFixed(2)+' '+r.join(' ')})()`));
console.log(errs.join('\n'));await b.close();
