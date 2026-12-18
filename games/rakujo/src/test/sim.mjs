import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const N=+(process.env.N||8),RE=+(process.env.RE||.2);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:430,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(400);
const res=await p.evaluate(([N,RE])=>{const g=__rk,out=[];
 for(let run=0;run<N;run++){g.newRun(false);g.show(null);let cd=0,k=0;
  g.bot=()=>{cd-=1/60;if(cd>0)return;cd=RE*(.7+Math.random()*.6);const P=g.pl,x=P.x,y=P.y;
   const c=(xx,yy)=>g.cell(xx,yy).t;
   for(const d of[-1,1]){const e=g.enemyAt(x+d,y);if(e&&!(e.k==='tate'&&e.dir===-d)){g.input(d<0?'L':'R');return}}
   const bt=c(x,y+1);
   if(bt&&bt!==3&&bt!==5){g.input('D');return}
   // 近い掘れる列へ
   let best=null;for(let dx=1;dx<7;dx++)for(const s of[-1,1]){const xx=x+dx*s;if(xx<0||xx>=7)continue;const t=c(xx,y+1);if(t!==3&&t!==5){best=best??s;}}
   if(best==null)best=x<3?1:-1;const nt=c(x+best,y);if(nt===3||nt===5)best=-best;g.input(best<0?'L':'R')};
  while(k++<60*600){g.tick(1/60);if(g.state==='end')break}
  out.push({f:g.maxFloor,t:Math.round(k/60),by:g.deathBy,co:g.coins,ki:g.kills,cb:g.bestCombo})}
 return out},[N,RE]);
for(const r of res)console.log(JSON.stringify(r));console.log(errs);await b.close();
