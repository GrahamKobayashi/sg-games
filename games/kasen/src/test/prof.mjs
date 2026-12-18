import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [vp,mob,map]=process.argv.slice(2);const [w,h]=vp.split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext(mob==='1'?{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:w,height:h}});
const p=await ctx.newPage();
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1500);
await p.evaluate(m=>{window.__P={};for(const fn of ['updateMatch','render','drawFx','updateHud','updateFx','computeVis','drawVisTex','rebuildChunks','weatherP']){const of=window[fn];if(!of){continue}window[fn]=function(...a){const t=performance.now();const r=of.apply(this,a);const P=window.__P[fn]=window.__P[fn]||{n:0,t:0,mx:0};const d=performance.now()-t;P.n++;P.t+=d;P.mx=Math.max(P.mx,d);return r}}
  beginPlay({map:m||'harbor',mode:'tdm',goal:99,time:999,en:['rifle','rush','sniper','gren','heavy'],k:3,pick:'hayate',allies:['kiri','iwaki','senri','temma'],title:'perf'});__ks.BOT.on=true},map);
await p.waitForTimeout(3000);await p.evaluate(()=>{window.__P={}});await p.waitForTimeout(8000);
console.log(JSON.stringify(await p.evaluate(()=>{const o={};for(const k in __P)o[k]=[__P[k].n,+(__P[k].t/__P[k].n).toFixed(2),+__P[k].mx.toFixed(1)];return o})));await b.close();
