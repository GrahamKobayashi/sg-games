import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag] of [[430,900,'p'],[1280,760,'l']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(900);
await p.screenshot({path:`/tmp/rk_${tag}_title.png`});
await p.evaluate(()=>localStorage.setItem('rakujo_v1','{"seen":1}'));await p.click('#free');await p.waitForTimeout(200);
await p.evaluate(()=>{const g=__rk;let cd=0;g.bot=()=>{cd-=1/60;if(cd>0)return;cd=.3;const P=g.pl,x=P.x,y=P.y,c=(a,b)=>g.cell(a,b).t;for(const d of[-1,1]){const e=g.enemyAt(x+d,y);if(e){g.input(d<0?'L':'R');return}}const bt=c(x,y+1);if(bt&&bt!==3&&bt!==5){g.input('D');return}g.input(x<3?'R':'L')};
 for(let i=0;i<60*16;i++){g.tick(1/60);if(g.state!=='play')break}g.bot=null;for(let i=0;i<20;i++)g.tick(1/60)});
await p.waitForTimeout(150);await p.screenshot({path:`/tmp/rk_${tag}_play.png`});
await p.evaluate(()=>{const g=__rk;let k=0;while(g.state==='play'&&k++<60*120)g.tick(1/60)});
await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/rk_${tag}_end.png`});
console.log(tag,errs);await p.close()}
await b.close();
