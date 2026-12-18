import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+process.env.W||430,H=+process.env.H||900;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(400);
for(const ni of (process.env.NS||'0,1,2,3,4,5').split(',').map(Number)){await p.evaluate(ni=>{const G=__kb.G;G.titleNight=ni;document.querySelectorAll('.ov').forEach(o=>o.classList.remove('on'));window.dispatchEvent(new Event('resize'))},ni);await p.waitForTimeout(500);await p.screenshot({path:`/tmp/kb_bg${ni}_${W}.png`})}
console.log(errs);await b.close();
