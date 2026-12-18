// 描画ありで自動プレイし、一定間隔で撮影
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const W=+(process.env.W||1280),H=+(process.env.H||720), SURV=process.env.SURV||'ranger', SEC=+(process.env.SEC||40), STAGE=+(process.env.STAGE||0), FF=+(process.env.FF||0), TAG=process.env.TAG||'p', ITEMS=+(process.env.ITEMS||0), EVERY=+(process.env.EVERY||8);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const MOB=+(process.env.MOB||0);const p=await b.newPage({viewport:{width:W,height:H},hasTouch:!!MOB,isMobile:!!MOB,deviceScaleFactor:MOB?2:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(1200);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
await p.evaluate(([s,st,ff,it])=>{const t=__ts,G=t.G;G.noPause=true;G.startRun(s,1);if(st){G.stage=st;t.loadStage();}
  // 早送り(描画なし)
  if(ff){G.sim=false;__bot.install(1);for(let i=0;i<ff*30;i++){G.botFrame(1/30);t.simStep(1/30);}}
  for(let i=0;i<it;i++){const ks=Object.keys(t.ITEMS).filter(k=>t.ITEMS[k].r!=='b');t.giveItem(G.P,ks[Math.floor(Math.random()*ks.length)]);}
  __bot.install(1);},[SURV,STAGE,FF,ITEMS]);
const fps=[];
for(let s=0;s<SEC;s+=EVERY){await p.waitForTimeout(EVERY*1000);await p.screenshot({path:`shots/${TAG}_${s}.png`});fps.push(await p.evaluate(()=>__ts.G.fps.toFixed(0)));}
console.log('fps',fps.join(' '),JSON.stringify(await p.evaluate(()=>({st:__ts.G.state,stage:__ts.G.stage,hp:__ts.G.P.hp|0,en:__ts.G.enemies.length,kills:__ts.G.kills,t:__ts.G.runT|0}))));
console.log(errs.slice(0,10).join('\n'));
await b.close();
