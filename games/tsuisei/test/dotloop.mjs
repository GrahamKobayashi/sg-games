// 火の精鋭に一度殴られた後、燃焼が自然に切れるか(以前は継続ダメージが精鋭効果を再付与して永久に続いた)
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const t=__ts,G=t.G;G.sim=true;G.state='x';G.newRun('ranger',1,5);
  const P=G.P;t.giveItem(P,'knurl',20);t.giveItem(P,'medkit',5);
  const e=t.spawnEnemy?t.spawnEnemy('crawler',P.x+90,P.z,{elite:'fire'}):null;
  const out={hasHooks:!!t.spawnEnemy};
  if(!e)return out;
  e.idle=true;e.spd=0;e.update=null;t.hurt(P,{dmg:5,src:e});out.after0=P.dots.length;
  const log=[];for(let s=0;s<8*30;s++){t.simStep(1/30);if(s%30==0)log.push(P.dots.length);}
  out.log=log;out.alive=P.alive;return out;});
console.log(JSON.stringify(r),errs.join('\n'));await b.close();
