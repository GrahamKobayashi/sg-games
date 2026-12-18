import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const N=+(process.env.N||6),RE=+(process.env.RE||.15),LA=+(process.env.LA||1);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:400,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(800);
const res=await p.evaluate(([N,RE,LA])=>{const g=__hy,P=g.P,out=[];
 for(let run=0;run<N;run++){g.newRun(false);g.show(null);let cd=0,tx=P.x,k=0;
  g.bot=()=>{cd-=1/60;if(cd<=0){cd=RE*(.6+Math.random()*.8);let best=tx,bs=-1e9;const cx=g.PX(P.z+P.v*.6),w=g.HW(P.z+P.v*.6)-2;
    for(let i=0;i<=16;i++){const x=cx-w+2*w*i/16;let cl=99;for(let s=.15;s<=1.1*LA;s+=.15){const zz=P.z+P.v*s;const xx=P.x+(x-P.x)*Math.min(1,s/.5);const h=g.hitTest(xx,zz,.9,g.simT+s);if(h.o)cl=Math.min(cl,h.d)}
      const sc=Math.min(cl,4)*3-Math.abs(x-P.x)*.05-Math.abs(x-cx)*.03;if(sc>bs){bs=sc;best=x}}tx=best}
   const d=tx-P.x;P.boosting;g.IN.l=d<-.8;g.IN.r=d>.8;g.IN.b=P.gauge>.4&&P.gap<70};
  while(k++<60*400){g.step(1/60);if(g.mode!=='play')break}
  out.push({d:Math.floor(P.z),why:P.why,t:Math.round(k/60),near:P.near,hits:P.hits,gap:Math.round(P.gap)})}
 return out},[N,RE,LA]);
for(const r of res)console.log(JSON.stringify(r));console.log(errs);await b.close();
