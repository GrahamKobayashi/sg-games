// 計測+撮影: node perf.mjs <file> <w> <h> <tag> [view] [map] [secs]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [,,file,w,h,tag,view,map,secs]=process.argv;const mob=Math.min(+w,+h)<500;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:mob?2:1,hasTouch:mob,isMobile:mob});
const p=await ctx.newPage();if(process.env.THR){const c=await ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:+process.env.THR})}const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(0,2).join('|')));
await p.goto('file:///home/claude/haiiki/'+file);await p.waitForTimeout(1500);
await p.evaluate(`__hk.newSave();${view?`localStorage.setItem('haiiki_view_'+DEFVIEW,'${view}');`:''}SV.map='${map||'port'}';SV.th='${process.env.TH||'dusk'}';__hk.toHub('gear');document.getElementById('help').classList.remove('on')`);
await p.evaluate(`BOT.on=true;__hk.launchRaid(false);${view?`setView&&setView('${view}')`:''}`);await p.waitForTimeout(800);
await p.evaluate(`(()=>{const me=G.player;if(me.ai){me.ai.home=[me.x,me.z];me.ai.leaveT=300;me.ai.lootQ=W.loot.slice().sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z)).slice(0,8)}
${process.env.PRE||''};window.__pf={dt:[],cpu:[]};const of=frame;let lt=0;window.frame=function(ts){const t0=performance.now();of(ts);const t1=performance.now();if(lt)__pf.dt.push(ts-lt);lt=ts;__pf.cpu.push(t1-t0)}})()`);
const S=+(secs||12);for(let i=0;i<3;i++){await p.waitForTimeout(S*1000/3);await p.screenshot({path:`/home/claude/haiiki/shots/${tag}_${i}.png`})}
const r=await p.evaluate(`(()=>{const q=(a,k)=>{const s=a.slice().sort((x,y)=>x-y);return +s[Math.floor(s.length*k)].toFixed(1)};const d=__pf.dt.slice(5),c=__pf.cpu.slice(5);const e=d.slice(Math.floor(d.length*.55));return{fps:+(1000*d.length/d.reduce((a,b)=>a+b,0)).toFixed(1),late:+(1000*e.length/e.reduce((a,b)=>a+b,0)).toFixed(1),p95dt:q(d,.95),cpuMed:q(c,.5),cpu95:q(c,.95),GLQ,mode:MODE,view:VIEW,cv:[cv.width,cv.height],alive:G.player&&G.player.alive}})()`);
r.th=process.env.TH||"dusk";console.log(tag,JSON.stringify(r));if(errs.length)console.log(errs.slice(0,5).join('\n'));await b.close();
