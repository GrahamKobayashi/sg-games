import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const N=+(process.env.N||5),GREED=+(process.env.GREED||1),NOISE=+(process.env.NOISE||.15);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:900,height:500}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(400);
const res=await p.evaluate(([N,GREED,NOISE])=>{const g=__tk,out=[];
 for(let run=0;run<N;run++){g.newRun(false);for(const k in g.dmgLog)delete g.dmgLog[k];g.show(null);let k=0,hold=false,jcd=0,tgt=null,err=0;
  g.bot=()=>{const c=g.car;jcd-=1/60;
   if(c.gr){tgt=null;if(hold){g.release();hold=false}
     let gapAhead=false;for(let d=60;d<220;d+=20)if(g.inGap(c.x+d))gapAhead=true;
     const enAhead=g.enemies.some(e=>e.k!=='drone'&&e.x-c.x>40&&e.x-c.x<150);const randomJ=jcd<=0&&Math.random()<.01;if((gapAhead||randomJ||enAhead)&&c.crash<=0){g.press();hold=true;jcd=1.5;err=(Math.random()-.5)*NOISE*2}}
   else{// 着地までの時間
     let x=c.x,y=c.y,vx=c.vx,vy=c.vy,t=0;while(t<4){vy-=1500/60;x+=vx/60;y+=vy/60;t+=1/60;const gy=g.h(x);if(gy>-1e4&&y<=gy)break}
     const W_=7.6*(1+.15*(g.up.gyro||0));const sl=g.slope(x);
     if(tgt===null){const k=Math.floor((c.rot+W_*Math.max(0,t-.25)*GREED)/6.283);tgt=k*6.283+sl}
     const need=tgt+err-(c.rot+.9);if(need>0.05&&c.crash<=0){if(!hold){g.press();hold=true}}else if(hold){g.release();hold=false}}};
  while(k++<60*400){g.tick(1/60);if(g.state==='shop'){for(const id of['fix','eng','tank','gun','arm','gyro','fix'])g.buy(id);g.next()}if(g.state==='end')break}
  if(g.state==="play")out.push(JSON.stringify({x:g.car.x,y:g.car.y,vx:g.car.vx,vy:g.car.vy,gr:g.car.gr,cr:g.car.crash,h:g.hRaw(g.car.x),gap:g.inGap(g.car.x),gp:g.gapAt(g.car.x+50)}));out.push({why:g.endWhy,leg:g.leg,t:+g.time.toFixed(0),d:Math.round(g.dist),k:g.kills,f:g.flips,air:g.bestAir,dl:JSON.stringify(g.dmgLog)})}
 return out},[N,GREED,NOISE]);
for(const r of res)console.log(JSON.stringify(r));console.log(errs);await b.close();
