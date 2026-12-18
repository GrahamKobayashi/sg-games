import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+process.env.W||430,H=+process.env.H||900;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(1200);
await p.screenshot({path:`/tmp/ng_title_${W}.png`});
await p.click('#start');
// bot: kite away from enemies, go to shrine, pick souls
await p.evaluate(()=>{const g=__ng;g.bot=()=>{const P=g.P;let fx=0,fy=0;for(const e of g.E){const dx=P.x-e.x,dy=P.y-e.y,d2=dx*dx+dy*dy+1;if(d2<260*260){fx+=dx/d2*900;fy+=dy/d2*900}}
  if(g.SH){const dx=g.SH.x-P.x,dy=g.SH.y-P.y,d=Math.hypot(dx,dy);fx+=dx/d*2;fy+=dy/d*2}else{const s=g.nearSoul();if(s&&s[2]<300){fx+=s[0]*.7;fy+=s[1]*.7}}
  const l=Math.hypot(fx,fy);return l>.05?[fx/l,fy/l]:[0,0]}});
const T=[8,40];let last=0;
for(const t of T){await p.waitForTimeout((t-last)*1000);last=t;await p.screenshot({path:`/tmp/ng_play${t}_${W}.png`});console.log(await p.evaluate(()=>({st:__ng.state,gt:__ng.gt|0,hp:__ng.P.hp|0,E:__ng.E.length,lvl:__ng.lvl,al:__ng.AL.map(a=>[a.hp|0,JSON.stringify(a.cnt)])})))}
console.log('errors',errs);await b.close();
