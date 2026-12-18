import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [w,h,tag] of [[430,900,'p'],[1280,760,'l']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(900);
await p.evaluate(()=>localStorage.setItem('hayate_v1','{"seen":1}'));await p.click('#free');await p.waitForTimeout(200);
await p.evaluate(()=>{const g=__hy,P=g.P;let tx=P.x,cd=0;g.bot=()=>{cd-=1/60;if(cd<=0){cd=.15;let best=tx,bs=-1e9;const cx=g.PX(P.z+P.v*.6),w=g.HW(P.z+P.v*.6)-2;for(let i=0;i<=16;i++){const x=cx-w+2*w*i/16;let cl=99;for(let s=.15;s<=1.1;s+=.15){const h=g.hitTest(P.x+(x-P.x)*Math.min(1,s/.5),P.z+P.v*s,.9,g.simT+s);if(h.o)cl=Math.min(cl,h.d)}const sc=Math.min(cl,1.5)*3-Math.abs(x-P.x)*.05;if(sc>bs){bs=sc;best=x}}tx=best}const d=tx-P.x;g.IN.l=d<-.8;g.IN.r=d>.8;g.IN.b=P.gauge>.6};
 });await p.waitForTimeout(9000);await p.evaluate(()=>{__hy.P.gap=30});await p.waitForTimeout(1200);await p.evaluate(()=>console.log(1));
await p.waitForTimeout(500);await p.screenshot({path:`/tmp/hy_${tag}_play.png`});
console.log(tag,errs,await p.evaluate(()=>[__hy.mode,__hy.P.z|0,__hy.P.shield]));await p.close()}
await b.close();
