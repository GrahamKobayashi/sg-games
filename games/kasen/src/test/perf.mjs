// 使い方: node test/perf.mjs WxH [mobile] [map] [secs]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [vp,mob,map,secs]=process.argv.slice(2);const [w,h]=vp.split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext(mob==='1'?{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:w,height:h}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1500);
await p.evaluate(m=>{const of=window.frame;window.__ft=[];window.frame=function(ts){const t0=performance.now();of(ts);window.__ft.push(performance.now()-t0)};
  beginPlay({map:m||'harbor',mode:'tdm',goal:99,time:999,en:['rifle','rush','sniper','gren','heavy'],k:3,pick:'hayate',allies:['kiri','iwaki','senri','temma'],title:'perf'});__ks.BOT.on=true},map);
if(process.env.FULL)await p.evaluate('GLQ=1;resize();setInterval(()=>{fpsA=60},30)');
await p.waitForTimeout(3000);await p.evaluate(()=>{window.__ft=[];window.__t0=performance.now()});
await p.waitForTimeout((+secs||10)*1000);
const r=await p.evaluate(()=>{const a=window.__ft.slice().sort((x,y)=>x-y);const n=a.length,dur=(performance.now()-window.__t0)/1000;return{frames:n,fps:+(n/dur).toFixed(1),jsAvg:+(a.reduce((s,x)=>s+x,0)/n).toFixed(2),jsP95:+a[Math.floor(n*.95)].toFixed(2),glq:GLQ,pt:PT.length,cv:[cv.width,cv.height]}});
console.log(JSON.stringify({vp,mob:mob==='1',map:map||'harbor',...r}));console.log(errs.join('\n'));await b.close();
