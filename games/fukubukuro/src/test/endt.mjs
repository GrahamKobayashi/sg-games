import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:430,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const g=__fk;g.newRun(false);g.targets=[1e12,1e12,1e12,1e12,1e12,1e12,1e12,1e12];g.bot=()=>{const [L,R]=g.mouth();return L+Math.random()*(R-L)};const tr=[];let k=0,last='';while(g.state!=='end'&&k++<60*400){g.tick(1/60);if(g.state!==last){tr.push(g.state+'@'+k+' r'+g.round+' d'+g.dropsLeft);last=g.state}if(g.state==='shop')g.nextRound()}return tr.join(' | ')}));
console.log(errs);await b.close();
