import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const N=+(process.env.N||5);
for(const [w,h,tag] of [[430,900,'p'],[1280,760,'l']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(900);
await p.screenshot({path:`/tmp/fk_${tag}_title.png`});
await p.click('#how');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/fk_${tag}_how.png`,fullPage:true});await p.click('#howBack');
await p.click('#endless');await p.waitForTimeout(200);
const res=await p.evaluate((N)=>{const g=__fk;const out=[];
  const bot=()=>{const t=g.next[0],r=g.radOf(t),[L,Rr]=g.mouth();let best=null,bv=-1e9;
    for(let x=L+r+2;x<=Rr-r-2;x+=8){let top=null,ty=1e9;for(const c of g.C){if(Math.abs(c.x-x)<c.r+r*.9&&c.y-c.r<ty){ty=c.y-c.r;top=c}}
      let v=top?(top.t===t?200:-(600-ty)*.6-(top.t<t?30:0)-Math.abs(top.t-t)*8):60;v+=Math.random()*2;if(v>bv){bv=v;best=x}}return best};
  for(let n=0;n<N;n++){if(n)g.newInf();g.bot=bot;let k=0;while(g.state==='play'&&k++<60*60*40)g.tick(1/60);out.push({drops:g.dropNo,score:Math.round(g.score),best:g.bestHand,fukus:g.fukus,state:g.state,max:Math.max(...g.C.map(c=>c.t))})}
  return out},tag==='l'?N:1);
for(const r of res)console.log(tag,JSON.stringify(r));
await p.waitForTimeout(1300);await p.screenshot({path:`/tmp/fk_${tag}_infend.png`});
await p.click('#again');await p.waitForTimeout(200);
await p.evaluate(()=>{const g=__fk;g.bot=()=>{const [L,R]=g.mouth();return L+Math.random()*(R-L)};for(let i=0;i<60*15;i++)g.tick(1/60);g.bot=null});
await p.waitForTimeout(300);await p.screenshot({path:`/tmp/fk_${tag}_infplay.png`});
console.log(tag,errs);await p.close()}
await b.close();
