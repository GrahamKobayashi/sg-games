import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:430,height:900},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(500);
await p.evaluate(()=>localStorage.setItem('dantai_v1','{"seen":1}'));await p.click('#free');await p.waitForTimeout(300);
const info=await p.evaluate(()=>({s:[...__dt.slots],c:__dt.cells.slice(0,8),b:__dt.btn.buy}));
const c=info.c;const ctr=i=>[c[i].x+c[i].w/2,c[i].y+c[i].h/2];
// drag 0 -> 1 (both lv1)
await p.mouse.move(...ctr(0));await p.mouse.down();await p.mouse.move(ctr(1)[0]-10,ctr(1)[1],{steps:6});await p.mouse.move(...ctr(1),{steps:3});await p.mouse.up();
const after=await p.evaluate(()=>[...__dt.slots]);
// tap 2 => feed
await p.mouse.click(...ctr(2));const belt=await p.evaluate(()=>__dt.belt.map(b=>b.lv));
await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/dt_in.png'});
console.log(info.s.slice(0,8).join(),'->',after.slice(0,8).join(),'belt',belt,errs);await b.close();
