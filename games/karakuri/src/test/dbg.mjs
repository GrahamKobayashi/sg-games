import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(600);
const r=await p.evaluate(()=>{const k=__kr;k.newGame(12345);k.dev();const L=[];
 // 本陣の左2マスに組立機（右向き→本陣の左端に入る）
 const hx=k.HX,hy=k.HY;k.stock.iplate=500;k.stock.gear=100;k.stock.stone=100;
 // 手動: 組立機を (hx-2,hy+1) 右向き、出口(hx-1,hy+1)にベルト右向き→本陣
 L.push(k.place('asm',hx-3,hy+1,1));L.push(k.place('belt',hx-2,hy+1,1));L.push(k.place('belt',hx-1,hy+1,1));
 const a=k.occAt(hx-3,hy+1);k.setRec(a,'gear');a.buf.iplate=4;
 for(let i=0;i<90;i++)k.sim(1/30);L.push(JSON.stringify(a.buf),a.outQ.length,k.made.gear||0,k.goal,k.goalN);return L});
console.log(r,errs);await b.close();
