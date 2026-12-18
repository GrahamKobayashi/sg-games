import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(1000);
await p.evaluate(()=>{const t=__ts,G=t.G;G.noPause=true;G.startRun('ranger',1);});
await p.waitForTimeout(3500);
const kinds=(process.env.K||'crawler,lantern,beetle,jelly,golem,spitter,mortar,shade,drone,brood,colossus,whale,shadelord').split(',');
for(const k of kinds){
  await p.evaluate((k)=>{const t=__ts,G=t.G;for(const e of G.enemies){e.alive=false;}G.bossList=[];
   const P=G.P;const D=t.ETYPES[k];const d=D.boss?18:7;const x=P.x+Math.sin(t.CAM.yaw)*d,z=P.z+Math.cos(t.CAM.yaw)*d;const e=t.spawnEnemy(k,x,z,{elite:window.EL||null});e.buffs.stun={t:99,n:1};e.yaw=t.CAM.yaw+Math.PI;t.CAM.pitch=D.boss?.12:-.05; if(D.boss)G.bossList=[e];},k);
  await p.waitForTimeout(900);await p.screenshot({path:`shots/g_${k}.png`});
}
console.log(errs.join('\n'));await b.close();
