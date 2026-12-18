import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(500);
const N=+(process.env.N||4),SHOP=+(process.env.SHOP||1);
const res=await p.evaluate(([N,SHOP,MEAS])=>{const g=__fk;const out=[];
  const bot=()=>{const t=g.next[0],r=g.radOf(t),[L,Rr]=g.mouth();let best=null,bv=-1e9;
    for(let x=L+r+2;x<=Rr-r-2;x+=8){let top=null,ty=1e9;for(const c of g.C){if(Math.abs(c.x-x)<c.r+r*.9&&c.y-c.r<ty){ty=c.y-c.r;top=c}}
      let v=top?(top.t===t?200+ (600-ty)*.0:-(600-ty)*.6-(top.t<t?30:0)-Math.abs(top.t-t)*8):60;v+=Math.random()*2;if(v>bv){bv=v;best=x}}return best};
  for(let n=0;n<N;n++){g.newRun(false);g.measure=!!MEAS;g.bot=bot;const log=[];let guard=0;
    while(guard++<60*60*30){g.tick(1/60);if(g.state==='shop'){log.push([g.round,Math.round(g.score),g.bestHand,g.C.length]);if(SHOP){for(let k=0;k<3;k++){for(let i=0;i<3;i++)g.buyOffer(i)}}g.nextRound()}if(g.state==='end'||g.round>8){break}}
    out.push({round:g.round,score:Math.round(g.score),target:g.target,best:g.bestHand,owned:g.owned.join(','),fukus:g.fukus,log})}
  return out},[N,SHOP,+process.env.MEAS||0]);
for(const r of res)console.log(JSON.stringify(r));console.log('errors',errs.slice(0,3));await b.close();
