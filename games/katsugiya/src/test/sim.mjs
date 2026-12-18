import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(500);
const CI=+(process.env.CI||1),N=+(process.env.N||3),WALK=+(process.env.WALK||.7);
const res=await p.evaluate(([CI,N,WALK])=>{const g=__kg;g.FAST=true;const out=[];
  for(let r=0;r<N;r++){g.chooseCargo(false);g.startRun(g.CARGO[CI]);
    g.bot=()=>{const P=g.P,po=g.POLE;// 低い方の籠を上げる
      const cl=g.B.map(b=>b.y-b.r-g.ground(b.x));let t=0;const want=clamp2((cl[1]-cl[0])*1.2,-.5,.5);t=clamp2((want-po.tt)*4,-1,1);
      const sl=(g.ground(P.x+1)-g.ground(P.x-0.2))/1.2;let w=WALK;if(P.vx>1.6)w=-1;if(sl<-.5&&P.vx>1)w=-.6;return{walk:w,tilt:t,slow:false}};
    let segLog=[];let guard=0;
    while(guard++<120*900){const s=g.state;if(s==='inn'){segLog.push([g.SEGI+1,Math.round(g.total),g.breaks]);if(g.SEGI+1>=4){break}g.onward();continue}if(s==='end'||s==='title')break;g.tick(1/120)}
    out.push({state:g.state,x:Math.round(g.P.x),seg:g.SEGI,total:Math.round(g.total),breaks:g.breaks,segLog,earned:g.earned,t:(guard/120|0)})}
  return out;function clamp2(v,a,b){return v<a?a:v>b?b:v}},[CI,N,WALK]);
for(const r of res)console.log(JSON.stringify(r));console.log('errors',errs.slice(0,3));await b.close();
