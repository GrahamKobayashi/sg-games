import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const [w,h]=(process.argv[2]||'390x844').split('x').map(Number);
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{localStorage.clear()});await p.reload();await p.waitForTimeout(1500);
await p.tap('#newB');await p.waitForTimeout(400);await p.tap('.cpc[data-i="'+(process.env.CAMP||0)+'"]');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/ms_prep.png'});
if(process.env.OP)await p.evaluate(`SV.op=${process.env.OP};toPrep()`);
await p.evaluate(()=>document.getElementById('goB').click());
for(const t of [600,2000,4500,6000]){await p.waitForTimeout(t===600?600:t-600);await p.screenshot({path:`/tmp/ms_${w}_${t}.png`})}
console.log(errs.join('\n'));await b.close();
