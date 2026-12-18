import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const N=+(process.env.N||6),SKILL=process.env.SKILL||'good';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:430,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(400);
const res=await p.evaluate(async ([N,SKILL])=>{const g=__dt,out=[];
 for(let run=0;run<N;run++){g.newRun(false);g.show(null);let k=0,acts=0,react=SKILL==='good'?.45:.9,cd=0;const log=[];
  g.bot=()=>{cd-=1/60;if(cd>0)return;cd=react;const s=g.slots,n=g.nslots();
   // 合体
   for(let lv=12;lv>=1;lv--){const ix=[];for(let i=0;i<n;i++)if(s[i]===lv)ix.push(i);if(ix.length>=2&&lv<12){g.merge(ix[0],ix[1]);return}}
   const armd=g.enemies.some(e=>e.arm>1);if(g.belt.length<(armd?2:1)){let bi=-1;for(let i=0;i<n;i++)if(s[i]&&(bi<0||(armd?s[i]>s[bi]:s[i]<s[bi])))bi=i;if(bi>=0){g.feed(bi);return}}
   if(g.money>=g.boxCost()&&s.slice(0,n).some(v=>!v)){g.buyBox();return}
   g.fireMortar()};
  while(k++<60*60*25){g.tick(1/60);
   if(g.state==='shop'){log.push([g.wave,Math.round(g.hp),Math.round(g.money),Math.max(...g.slots)].join(':'));
     // 改良
     const pr=['qual','mortar','rate','qual','belt','sand','depot','rate','mortar','qual','sand'];let any=true;let guard=0;while(any&&guard++<30){any=false;for(const id of pr){if(g.money*.6>g.upCost(g.UPS.find(u=>u.id===id))&&g.buyUp(id)){any=true;break}}}
     if(g.hp<g.hpMax*.6)g.buyUp('repair');
     if(g.wave===12){g.nextWave()}else g.nextWave()}
   if(g.wave>=12&&k%240===0)log.push("\n"+[g.wave,Math.round(g.hp),g.belt.map(b=>b.lv).join(""),g.slots.join(","),Math.round(g.money),g.boxCost(),g.enemies.map(e=>e.type[0]+e.st[0]+(e.type[0]=="h"?Math.round(e.hp)+"/"+Math.round(e.arm):"")).join("")].join(" "));if(g.state==="end")break;
   if(g.wave>18)break}
  out.push({wave:g.wave,kills:g.kills,lv:g.bestLv,t:Math.round(k/60),log:log.join(' ')})}
 return out},[N,SKILL]);
for(const r of res)console.log(JSON.stringify(r));console.log(errs);await b.close();
