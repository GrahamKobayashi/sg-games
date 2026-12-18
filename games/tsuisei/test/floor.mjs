// 岩・きのこの傘・噴気口の上に立って、足が沈まないか／カメラが物の中に入らないか撮る
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(1200);
const cases=[[0,'rock',0],[0,'rock',.7],[1,'shroom',0],[1,'shroom',.75],[3,'vent',.3]];
for(const [st,kind,off] of cases){
  const info=await p.evaluate(([st,kind,off])=>{const t=__ts,G=t.G;G.noPause=true;if(G.state!=='play')G.startRun('ranger',1);G.stage=st;t.loadStage();
    for(const e of G.enemies)e.alive=false;G.director=null;
    const W=G.W;let c=W.obs.filter(o=>o.dome&&(kind==='rock'?!o.half&&o.sr>3:kind==='shroom'?o.half&&o.sr>4:o.half&&o.sr<3));
    c.sort((a,b)=>Math.hypot(a.x-W.start.x,a.z-W.start.z)-Math.hypot(b.x-W.start.x,b.z-W.start.z));const o=c[0];if(!o)return 'none';
    const P=G.P;P.x=o.x+o.r*off;P.z=o.z;P.y=o.top+2;P.vy=0;P.yaw=Math.PI/2;t.CAM.yaw=-Math.PI/2;t.CAM.pitch=-.25;G.P.invuln=99;
    G._o=o;return {sr:o.sr,top:o.top};},[st,kind,off]);
  await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>{const G=__ts.G,o=G._o,P=G.P;for(const e of G.enemies)e.alive=false;return {py:+P.y.toFixed(2),top:+o.top.toFixed(2),d:+Math.hypot(P.x-o.x,P.z-o.z).toFixed(2),r:+o.r.toFixed(2)}});
  console.log(kind,off,JSON.stringify(info),JSON.stringify(r));
  await p.screenshot({path:`shots/floor_${kind}_${off}.png`});
}
console.log(errs.join('\n'));await b.close();
