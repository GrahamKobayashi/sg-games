import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';const B=fs.readFileSync('builder.js','utf8');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag,touch] of [[430,900,'p',true],[1280,760,'l',false]]){
const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(1200);await p.screenshot({path:`/tmp/kr_${tag}_title.png`});
await p.evaluate(()=>{localStorage.setItem('karakuri_v1','{"seen":1}')});await p.click('#new');await p.waitForTimeout(300);
await p.screenshot({path:`/tmp/kr_${tag}_start.png`});
await p.evaluate(B+`;line('iore',hub,2);k.dev();k.stock.iplate+=60;k.stock.gear+=30;k.stock.stone+=40;for(let i=0;i<30*40;i++)k.sim(1/30);`);
await p.evaluate(()=>{const k=__kr;k.tool='belt'});
await p.waitForTimeout(800);await p.screenshot({path:`/tmp/kr_${tag}_play.png`});
console.log(tag,errs);await p.close()}
await b.close();
