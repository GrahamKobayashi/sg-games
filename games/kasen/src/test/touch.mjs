import {chromium,devices} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(2000);await p.screenshot({path:'/tmp/m_title.png'});
await p.tap('#newB');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/m_prep.png',fullPage:false});
await p.evaluate(()=>document.getElementById('goB').click());await p.waitForTimeout(1200);
// 左スティックで右へ、右スティックで上を狙う
const cdp=await ctx.newCDPSession(p);
const tp=(id,x,y)=>({x,y,id});
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[tp(1,80,650),tp(2,300,650)]});
for(let i=0;i<10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[tp(1,80+i*5,650),tp(2,300,650-i*6)]});await p.waitForTimeout(60)}
await p.waitForTimeout(800);await p.screenshot({path:'/tmp/m_play.png'});
const st=await p.evaluate('({x:G.player.x,z:G.player.z,ammo:G.player.w.ammo,touch:INP.touch})');console.log(JSON.stringify(st));
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
console.log(errs.join('\n'));await b.close();
