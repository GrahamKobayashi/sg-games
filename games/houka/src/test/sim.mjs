import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const FARM=process.env.FARM||7,FARMT=process.env.FARMT||200;const N=+(process.env.N||4),MAXT=+(process.env.MAXT||1500),SK=process.env.SK||'good';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(600);
for(let run=0;run<N;run++){
const r=await p.evaluate(()=>{for(const k in __hk.dmgLog)delete __hk.dmgLog[k]});const r2=await p.evaluate(([MAXT,SK,FARM,FARMT])=>{let st0=0,lastStage=0;const stT2=()=>{if(__hk.stage!==lastStage){lastStage=__hk.stage;st0=__hk.T}return __hk.T-st0};const g=__hk;g.newRun(false);const IN=g.IN;let stuckX=0,stuckT=0,log=[];const good=SK==='good';
 g.bot=()=>{const P=g.P,b=g.beacon;IN.jq=0;IN.rq=0;IN.nq=0;IN.jh=0;IN.down=0;
  let tx=b.x,ty=b.y;const chs=g.chests.filter(c=>!c.open&&g.gold>=g.chestCost(c.big));let best=null,bd=1e9;for(const c of chs){const d=Math.abs(c.x-P.x)+Math.abs(c.y-P.y)*1.5;if(d<bd){bd=d;best=c}}
  const lim=b.on&&!b.done?0:b.done?700:1400;if(best&&bd<lim&&(b.done||stT2()<(+FARMT))){tx=best.x;ty=best.y}
  else if(!b.on){const op=g.chests.filter(c=>c.open).length;if(op<(+FARM)&&stT2()<(+FARMT)){const un=g.chests.filter(c=>!c.open).sort((a,c)=>Math.abs(a.x-P.x)-Math.abs(c.x-P.x));if(un.length){tx=un[0].x+Math.sin(g.T)*120;ty=un[0].y}}}
  if(b.on&&!b.done){tx=b.x+Math.sin(g.T*.7)*180;ty=g.groundY(tx)}
  const dx=tx-P.x;IN.l=dx<-10;IN.r=dx>10;
  if(ty<P.y-40&&Math.abs(dx)<140){IN.jh=1;if(P.gr||P.vy>-100)IN.jq=.1}
  if(ty>P.y+40&&Math.abs(dx)<60)IN.down=1;
  if(Math.abs(P.x-stuckX)<2){stuckT+=1/60;if(stuckT>.6){IN.jq=.1;IN.jh=1;stuckT=0}}else{stuckX=P.x;stuckT=0}
  for(const e of g.enemies){const d=Math.hypot(e.x-P.x,e.y-P.y+15);if(good&&((e.wind>0&&d<e.r+40)||(e.chg>0&&d<120))){IN.rq=.1;IN.l=e.x>P.x;IN.r=e.x<P.x}if(d<300)IN.nq=.1}
  if(good){for(const s of g.eshots){let hit=false;for(let k=1;k<=4;k++){const t=k*.08,x=s.x+s.vx*t,y=s.y+s.vy*t+.5*s.g*t*t;if(Math.hypot(x-P.x,y-P.y+15)<s.r+14){hit=true;break}}if(hit){if(s.vy>80&&P.gr){IN.rq=.1;IN.r=s.vx<0;IN.l=s.vx>=0}else if(P.gr){IN.jq=.1;IN.jh=1}else IN.rq=.1;break}}}
  if(good&&g.boss&&g.boss.mode==='land'&&P.gr)IN.jq=.1,IN.jh=1;
 };
 let onT=0,t=0,lastSt=0,stT=[];while(g.state==='play'&&t<MAXT){g.step(1/60);t+=1/60;if(g.beacon.on&&!onT)onT=Math.round(g.T);if(g.stage!==lastSt){onT=0;stT.push(Math.round(g.T));lastSt=g.stage}}
 return{st:g.stage,T:Math.round(g.T),why:g.endWhy||'timeout',kills:g.kills,dl:g.dLvl,items:Object.values(g.inv).reduce((a,b)=>a+b,0),stT,lit:g.beacon.lit.toFixed(2),boss:!!g.boss,hp:Math.round(g.P.hp),onT,px:Math.round(g.P.x),bx:Math.round(g.beacon.x),dmg:Object.fromEntries(Object.entries(g.dmgLog).map(([k,v])=>[k,Math.round(v)]))}},[MAXT,SK,FARM,FARMT]);
console.log(JSON.stringify(r2));}
console.log('errs',errs.slice(0,3));await b.close();
