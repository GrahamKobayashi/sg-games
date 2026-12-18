import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage();await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const k=__kr;const out=[];for(const s of [1,2,3,4,5]){k.newGame(s);const near={};for(let i=0;i<k.MW*k.MH;i++){const o=k.ore[i];if(!o)continue;const x=i%k.MW,y=i/k.MW|0,d=Math.hypot(x-k.HX-1,y-k.HY-1);near[o]=Math.min(near[o]||99,Math.round(d))}out.push(JSON.stringify(near))}return out}));await b.close();
