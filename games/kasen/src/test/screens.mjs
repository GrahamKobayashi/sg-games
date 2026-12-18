import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [vp,mob,out]=process.argv.slice(2);const [w,h]=vp.split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext(mob==='1'?{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:w,height:h}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(2500);
await p.screenshot({path:`${out}/1title.png`});
await p.evaluate(()=>{__ks.newSave(1);SV.op=3;SV.cr=700;SV.unl.push('temma');__ks.toPrep()});await p.waitForTimeout(500);await p.screenshot({path:`${out}/2prep.png`});
await p.evaluate(()=>document.getElementById('goB').click());await p.evaluate(()=>{__ks.BOT.on=true});
let ok=false;for(let i=0;i<50;i++){await p.waitForTimeout(800);ok=await p.evaluate(()=>!G.player.alive&&G.spec&&G.spec.alive);if(ok)break}
await p.waitForTimeout(600);await p.screenshot({path:`${out}/3dead.png`});
await p.evaluate(()=>{G.score[0]=G.goal});await p.waitForTimeout(5000);await p.screenshot({path:`${out}/4result.png`});
await p.click('#rNext');await p.waitForTimeout(500);await p.screenshot({path:`${out}/5perk.png`});
await p.evaluate(()=>{__ks.campaignEnd(true)});await p.waitForTimeout(400);await p.screenshot({path:`${out}/6end.png`});
console.log(vp,ok,errs.join('\n'));await b.close();
