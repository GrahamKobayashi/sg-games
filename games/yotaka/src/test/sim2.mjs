import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const N=+(process.env.N||3),RE=+(process.env.RE||.3),ACC=+(process.env.ACC||1);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:430,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(400);
const res=await p.evaluate(([N,RE,ACC])=>{const g=__yt,out=[];
 for(let run=0;run<N;run++){g.newCampaign(false);g.mouseIn=false;const log=[];
  for(let m=4;m<8;m++){g.startMission(m);let cd=0,k=0,tg=null,ff=0;
   g.bot=()=>{g.fireHeld=false;cd-=1/60;if(cd<=0){cd=RE;const L=g.leader();if(!L)return;const hs=g.hum.filter(h=>h.hp>0);let best=null,bs=0;
     for(const z of g.zs){const dL=Math.hypot(z.x-L.x,z.y-L.y);if(dL>260)continue;let n=0;for(const o of g.zs)if(Math.abs(o.x-z.x)<60&&Math.abs(o.y-z.y)<60)n++;const s=n*2+300/(dL+20);if(s>bs){bs=s;best=z}}
     tg=best;if(tg){let w=0;let n85=0;for(const o of g.zs)if(Math.hypot(o.x-tg.x,o.y-tg.y)<70)n85++;const hd=Math.min(...hs.map(h=>Math.hypot(h.x-tg.x,h.y-tg.y)));
      if(n85>=7&&g.rl[2]<=0&&hd>100)w=2;else if(n85>=2&&g.clip>0&&g.rl[1]<=0&&hd>42)w=1;else w=0;g.setW(w)}}
    if(tg){const e=(1-ACC)*30;const SP=350/60;const dx=tg.x-g.cam.x,dy=tg.y-g.cam.y,dd=Math.hypot(dx,dy);if(dd>SP){g.cam.x+=dx/dd*SP;g.cam.y+=dy/dd*SP}else{g.cam.x=tg.x+(Math.random()-.5)*e;g.cam.y=tg.y+(Math.random()-.5)*e}g.aim={x:g.cam.x,y:g.cam.y};const R_=[14,34,85][g.wsel];const safe=!g.hum.some(h=>h.hp>0&&Math.hypot(h.x-g.cam.x,h.y-g.cam.y)<R_+12);g.fireHeld=safe&&dd<25&&!(g.wsel===0&&g.over>0)&&(g.wsel!==0||true)}else g.fireHeld=false};
   while(k++<60*400){g.tick(1/60);if(g.state!=='play')break}
   g.bot=null;const sol=g.hum.filter(h=>h.sol&&h.hp>0).length;log.push((g.state!=="won"?g.msgs.map(x=>x.s).join("|"):"")+`${m+1}:${g.state}:${Math.round(k/60)}s:sol${sol}:k${g.mk}:$${g.money}`);
   if(g.state!=='won')break;
   // 改良
   for(const id of['load','armor','clip','cool','medic','load','armor']){const u={cool:60,clip:70,load:90,armor:80,medic:120}[id];const l=g.up[id]||0;const c=Math.round(u*Math.pow(1.6,l));if(g.money>=c){g.money-=c;g.up[id]=l+1}}}
  out.push(log.join(' '))}
 return out},[N,RE,ACC]);
for(const r of res)console.log(r);console.log(errs);await b.close();
