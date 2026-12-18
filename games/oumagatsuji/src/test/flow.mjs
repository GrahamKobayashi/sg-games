import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+process.env.W||430,H=+process.env.H||900;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(800);
await p.click('#daily');
// fps
const fps=await p.evaluate(()=>new Promise(res=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else res(n/2)};requestAnimationFrame(f)}));console.log('fps',fps);
await p.evaluate(()=>{const g=__om;g.bot=()=>{if(g.curId&&g.cam.z>8){g.turnBack();return false}return true}});
for(let k=0;k<40;k++){await p.waitForTimeout(1500);const s=await p.evaluate(()=>[__om.state,__om.walkIdx,__om.progress,__om.curId]);if(k%3==0)console.log(s);if(s[0]==='end')break;if(k===3)await p.screenshot({path:`/tmp/om_flow_${W}.png`})}
await p.waitForTimeout(500);await p.screenshot({path:`/tmp/om_end_${W}.png`});
console.log('errors',errs);await b.close();
