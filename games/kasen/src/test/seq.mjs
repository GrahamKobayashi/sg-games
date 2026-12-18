import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [vp,mob,map,out]=process.argv.slice(2);const [w,h]=vp.split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext(mob==='1'?{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:w,height:h}});
const p=await ctx.newPage();await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1200);
await p.evaluate(m=>{SEEN.tut=1;beginPlay({map:m,mode:'tdm',goal:99,time:180,en:['rifle','rush','gren','elite','shield'],k:3,pick:'hayate',allies:['kiri','iwaki','senri','temma'],title:'試験'});__ks.BOT.on=true},map);
for(let i=0;i<30;i++){await p.waitForTimeout(700);if(await p.evaluate(()=>G.units.some(u=>u.team===1&&u.seen>.5&&u.alive&&Math.hypot(u.x-G.player.x,u.z-G.player.z)<12)))break}
for(let i=0;i<6;i++){await p.screenshot({path:`${out}/s${i}.png`});await p.waitForTimeout(450)}
await b.close();
