import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:800,height:600}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(500);
const cfg=JSON.parse(process.env.CFG||'[[1,0.045,0.03,20]]');
for(const [diff,sd,miss,K] of cfg){const out=await p.evaluate(([d,sd,m,K])=>{const R=[];for(let i=0;i<K;i++)R.push(__kb.simRun(d,sd,m));return R},[diff,sd,miss,K]);
 const reach=[0,0,0,0,0,0,0];let clear=0;for(const r of out){reach[r.n]++;if(!r.dead&&r.n===6)clear++}
 console.log(`diff ${diff} sd ${sd} miss ${miss}: clear ${clear}/${K}, ended at night counts ${reach.slice(1).join(',')}, avg score ${Math.round(out.reduce((a,r)=>a+r.score,0)/K)}`);console.log(out.slice(0,5).map(r=>r.ranks+' '+r.score+(r.dead?' 死':'')).join(' | '))}
console.log('errors',errs);await b.close();
