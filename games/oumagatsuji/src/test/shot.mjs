import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+process.env.W||430,H=+process.env.H||900;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(1500);
await p.screenshot({path:`/tmp/om_title_${W}.png`});
await p.click('#daily');await p.waitForTimeout(600);
await p.screenshot({path:`/tmp/om_w0_${W}.png`});
const ids=(process.env.IDS||'').split(',').filter(Boolean);
for(const id of ids){await p.evaluate(([id,z,y])=>{const g=__om;g.scene=g.buildWalk(12345,id);g.cam.z=g.sc.tgt!==undefined?Math.max(-1,g.sc.tgt-7):z;g.cam.yaw=y;g.prog=+(new URLSearchParams('').get('p')||0)},[id,+(process.env.Z||6),+(process.env.YAW||0)]);await p.waitForTimeout(300);await p.screenshot({path:`/tmp/om_${id}_${W}.png`})}
await p.evaluate(()=>{__om.cam.z=14});await p.waitForTimeout(400);await p.screenshot({path:`/tmp/om_w14_${W}.png`});
await p.evaluate(()=>{__om.cam.z=30;__om.cam.yaw=.8});await p.waitForTimeout(400);await p.screenshot({path:`/tmp/om_w30_${W}.png`});
console.log('errors',errs.slice(0,5));await b.close();
