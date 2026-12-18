import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+process.env.W||430,H=+process.env.H||900;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H},hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(500);
await p.click('#goRun');await p.waitForFunction(()=>!document.querySelector('#ncGo').disabled);await p.click('#ncGo');
await p.waitForTimeout(5000);
// タップで斬る（左右上下）
const st=await p.evaluate(()=>({cx:innerWidth/2,cy:innerHeight*.57}));
for(const [dx,dy] of [[-150,0],[0,-150],[150,0],[0,150]]){await p.touchscreen.tap(st.cx+dx,st.cy+dy);await p.waitForTimeout(120)}
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(100);
console.log('gateT',await p.evaluate(()=>__kb.G.ns.gateT.map(v=>v>0)));
await p.click('#pauseB');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ui_pause.png'});
const p1=await p.evaluate(()=>__kb.pos);await p.waitForTimeout(800);const p2=await p.evaluate(()=>__kb.pos);console.log('paused pos stable',p1===p2,p1);
await p.click('#pzGo');await p.waitForTimeout(2000);console.log('resumed',await p.evaluate(()=>[__kb.G.paused,__kb.pos]));
await p.evaluate(()=>__kb.finish());await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/ui_res.png'});
await p.click('#rNext');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ui_bless.png'});
await p.click('.bc');await p.waitForFunction(()=>!document.querySelector('#ncGo').disabled);await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ui_card2.png'});
await p.keyboard.press('Space');await p.waitForTimeout(3000);
// 力尽きる
await p.evaluate(()=>{__kb.G.run.life=1});await p.waitForFunction(()=>__kb.G.mode==='result',null,{timeout:60000});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ui_dead.png'});
await p.click('#rFin');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ui_final.png'});
await p.click('#fTitle');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ui_title2.png'});
await p.click('#goPrac');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/ui_prac.png'});
await p.click('#prac [data-back]');await p.click('#goSet');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/ui_set.png'});
await p.click('#sets [data-back]');await p.click('#goHow');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/ui_how.png',fullPage:true});
console.log('errors',errs);await b.close();
