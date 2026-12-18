// 地図巡り撮影（高画質）: node maptour.mjs <file> <w> <h> <tag> [map] [th]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [,,file,w,h,tag,map,th]=process.argv;const mob=Math.min(+w,+h)<500;const D='/home/claude/haiiki/shots/';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:mob?2:1,hasTouch:mob,isMobile:mob});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/haiiki/'+file+'?hq');await p.waitForTimeout(2000);
await p.evaluate(`__hk.newSave();SV.seen.tut=1;SV.th='${th||'dusk'}';SV.map='${map||'port'}';__hk.toHub('gear');document.getElementById('help').classList.remove('on');__hk.launchRaid(false)`);await p.waitForTimeout(800);
const pts=await p.evaluate(`(()=>{const L=W.loot.filter(l=>!l.y);const out=[];const pick=[];for(let i=0;i<${process.env.N||6};i++){let best=null,bd=-1;for(const l of L){let d=1e9;for(const q of pick)d=Math.min(d,Math.hypot(l.x-q.x,l.z-q.z));if(pick.length===0)d=Math.hypot(l.x-W.w/2,l.z-W.h/2)*-1+1e6;if(d>bd){bd=d;best=l}}pick.push(best)}return pick.map(l=>[l.x,l.z])})()`);
let i=0;for(const [x,z] of pts){
 await p.evaluate(`(()=>{const P=G.player;for(const u of G.units)if(!u.isPlayer){u.x=-50;u.z=-50}P.x=${x}+.9;P.z=${z}+.4;P.y=0;P.aim=Math.atan2(W.h/2-P.z,W.w/2-P.x);G.time=500;BOT.on=false})()`);
 await p.waitForTimeout(1800);await p.screenshot({path:`${D}${tag}_${i++}.png`});}
console.log(tag,pts.length,errs.join('\n'));await b.close();
