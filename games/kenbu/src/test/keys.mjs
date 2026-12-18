// ホームポジション4列の割り当て確認 + PCでのスクショ
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(400);
await p.evaluate(()=>__kb.startPrac(0,1));
await p.waitForFunction(()=>!document.querySelector('#ncGo').disabled);await p.click('#ncGo');await p.waitForTimeout(1500);
const want={KeyA:0,KeyJ:0,KeyS:1,KeyK:1,KeyD:3,KeyL:3,KeyF:2,Semicolon:2,ArrowLeft:0,ArrowUp:1,ArrowDown:3,ArrowRight:2,KeyW:-1};
const bad=[];
for(const [k,l] of Object.entries(want)){
 await p.keyboard.down(k);const kd=await p.evaluate(()=>G.ns.keyDown.slice());await p.keyboard.up(k);await p.waitForTimeout(120);
 const got=kd.indexOf(1);if(got!==l)bad.push(`${k}: want ${l} got ${got}`);}
await p.evaluate(()=>__kb.skip(30));await p.waitForTimeout(1500);
await p.screenshot({path:'/tmp/kenbu_keys.png'});
console.log('bad',bad,'errs',errs);await b.close();
