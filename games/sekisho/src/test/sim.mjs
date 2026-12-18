import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(500);
const N=+(process.env.N||4),ACC=+(process.env.ACC||.9),BUY=+(process.env.BUY||1);
const res=await p.evaluate(([N,ACC,BUY])=>{const g=__sk;const out=[];
 for(let n=0;n<N;n++){g.newRun(false);const days=[];let guard=0;
  while(guard++<200000){
   if(g.state==='brief')g.startDay();
   else if(g.state==='play'){const t=g.trv;
     if(t&&t.mode==='desk'&&g.busy<=0){const c=g.cur;const st=t._s||(t._s={a:0});
       // 人の手順：落ち着かない者には問う、三日目以降は荷を見る
       if(g.day>=3&&!st.i){st.i=1;g.inspect()}
       else if(g.day>=4&&c.nervous&&st.a<3){g.ask(['home','dest','use'][st.a++])}
       else{let f=g.truth();const visible=f.filter(x=>x!=='lie'||st.a>=3);let bad=visible.length>0;if(Math.random()>ACC)bad=!bad;g.stamp(!bad)}}
     g.tick(1/30)}
   else if(g.state==='night'){days.push([g.day,g.coins,g.strikes,g.town.shops.length,Math.round(g.time)]);
     if(BUY){for(const id of ['hidokei','cha','mushi','inei','inu','matsuri','tsuke'])g.buy(id)}g.nextDay()}
   else if(g.state==='end'){break}
   else g.tick(1/30)}
  out.push({end:document.getElementById('eT').textContent,pop:document.getElementById('eP').textContent,stats:JSON.stringify(g.stats),days:JSON.stringify(days),share:document.getElementById('shareTx').textContent})}
 return out},[N,ACC,BUY]);
for(const r of res)console.log(JSON.stringify(r));console.log('errors',errs.slice(0,3));await b.close();
