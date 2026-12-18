import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:+process.env.W||1280,height:+process.env.H||760}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(500);
const N=+process.env.N||8,TH=+process.env.TH||1.6;
const res=await p.evaluate(([N,TH,SMART])=>{const g=__ng;g.FAST=true;const out=[];
  g.bot=()=>{const P=g.P;let fx=0,fy=0;for(const e of g.E){const dx=P.x-e.x,dy=P.y-e.y,d2=dx*dx+dy*dy+1;if(d2<260*260){fx+=dx/d2*900;fy+=dy/d2*900}}
    if(g.SH){const dx=g.SH.x-P.x,dy=g.SH.y-P.y,d=Math.hypot(dx,dy);fx+=dx/d*6;fy+=dy/d*6}else{const s=g.nearSoul();if(s&&s[2]<300){fx+=s[0]*.7;fy+=s[1]*.7}}
    const l=Math.hypot(fx,fy);return l>.05?[fx/l,fy/l]:[0,0]};
  for(let r=0;r<N;r++){g.start();const sh=[];let guard=0;
    while(g.state!=='end'&&guard++<60*600){
      if(g.state==='level'){const cur=document.getElementById('cards').cur;const pr=['multi','vessel','rate','dmg','orbit','regen','a1','a2','a0','pierce','chain','burst','dash','speed','magnet','heal'];let bi=0,bv=99;cur.forEach((u,i)=>{const v=pr.indexOf(u.id);if(v>=0&&v<bv){bv=v;bi=i}});g.pick(SMART?bi:Math.random()*3|0);continue}
      if(g.state==='shrine'){const btn=document.querySelector('#banBtns [data-a]');if(!btn){document.querySelector('#banBtns button').click();continue}
        const sc=g.AL.map(a=>a.gone?-1:a.cnt.steal+a.cnt.pass+a.cnt.ff*1.5+a.cnt.away*1.2+a.cnt.call*5);const ord=[...sc.keys()].sort((x,y)=>sc[y]-sc[x]);
        const pickI=(sc[ord[0]]>=3&&sc[ord[0]]>=sc[ord[1]]*TH)?ord[0]:-1;sh.push({t:g.gt|0,sc:sc.map(v=>+v.toFixed(1)),tr:g.traitor,pick:pickI});g.banish(pickI,g.SH?g.SH.i:sh.length-1);continue}
      if(g.state==='reveal'){g.afterReveal();continue}
      g.step(1/30)}
    out.push({gt:g.gt|0,win:g.gt>=419,kills:g.kills,lvl:g.lvl,res:g.shrineRes.join(''),boss:!g.boss,sh,real:g.real,syn:Object.keys(g.synGot)})}
  return out},[N,TH,+process.env.SMART||0]);
for(const r of res)console.log(JSON.stringify(r));
console.log('errors',errs.slice(0,3));await b.close();
