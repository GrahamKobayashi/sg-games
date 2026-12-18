import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag] of [[430,900,'p'],[1280,760,'l']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(700);
await p.screenshot({path:`/tmp/fk_${tag}_title.png`});
await p.evaluate(()=>{const g=__fk;g.newRun(false);g.buy('suzu');g.buy('kinun');g.buy('maneki');
 const bot=()=>{const [L,R]=g.mouth();return L+Math.random()*(R-L)};g.bot=bot;g.FASTX=1;for(let i=0;i<60*6;i++)g.tick(1/60);g.bot=null});
await p.waitForTimeout(400);await p.screenshot({path:`/tmp/fk_${tag}_play.png`});
await p.evaluate(()=>{const g=__fk;g.bot=()=>{const [L,R]=g.mouth();return L+Math.random()*(R-L)};let k=0;while(g.state!=='shop'&&g.state!=='end'&&k++<60*200)g.tick(1/60);g.bot=null;g.coins=30;});
await p.waitForTimeout(500);await p.screenshot({path:`/tmp/fk_${tag}_shop.png`});
await p.evaluate(()=>{const g=__fk;g.newRun(false);g.targets=[1e12,1e12,1e12,1e12,1e12,1e12,1e12,1e12];g.bot=()=>{const [L,R]=g.mouth();return L+Math.random()*(R-L)};let k=0;while(g.state!=='end'&&k++<60*400){g.tick(1/60);if(g.state==='shop')g.nextRound()}});
await p.waitForTimeout(1300);await p.screenshot({path:`/tmp/fk_${tag}_end.png`});
console.log(tag,errs);await p.close()}
await b.close();
