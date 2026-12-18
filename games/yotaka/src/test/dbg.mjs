import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:430,height:900}});p.on('pageerror',e=>console.log(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(400);
console.log(await p.evaluate(()=>{const g=__yt;const o=[];for(let m=1;m<4;m++){g.newCampaign(false);g.startMission(m);o.push(JSON.stringify(g.route.map(r=>[r.x,r.y,r.k])),g.hum.map(h=>[h.x|0,h.y|0,h.hp]).join(' '));for(let i=0;i<60;i++)g.tick(1/60);o.push(g.state+' '+g.hum.map(h=>[h.x|0,h.y|0,h.hp|0]).join(' ')+' z near '+g.zs.filter(z=>Math.hypot(z.x-g.hum[0].x,z.y-g.hum[0].y)<20).length)}return o.join('\n')}));
await b.close();
