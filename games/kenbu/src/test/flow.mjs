import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+process.env.W||430,H=+process.env.H||900;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(800);
await p.screenshot({path:'/tmp/kb_title.png'});
const ni=+(process.env.NI||0),diff=+(process.env.D||1);
await p.evaluate(([ni,diff])=>{__kb.bot(.022,.01);ni?__kb.startPrac(ni,diff):__kb.startRun(diff)},[ni,diff]);
const t0=Date.now();await p.waitForFunction(()=>!document.querySelector('#ncGo').disabled,null,{timeout:60000});
console.log('render ms',Date.now()-t0);
await p.screenshot({path:'/tmp/kb_card.png'});
await p.click('#ncGo');
let last=0;for(const t of [6,20,(+process.env.T3||45)]){await p.waitForTimeout((t-last)*1000);last=t;await p.screenshot({path:`/tmp/kb_play_${t}.png`});console.log(await p.evaluate(()=>({pos:__kb.pos.toFixed(2),fps:0,score:Math.round(__kb.G.ns.score),cnt:__kb.G.ns.cnt,life:__kb.G.run.life})))}
await p.waitForFunction(()=>__kb.G.mode==='result',null,{timeout:150000});
await p.waitForTimeout(400);await p.screenshot({path:'/tmp/kb_res.png'});
console.log(await p.evaluate(()=>__kb.G.run.res));
console.log('errors',errs);await b.close();
