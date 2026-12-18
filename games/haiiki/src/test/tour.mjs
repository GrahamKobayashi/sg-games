// 画面巡り撮影: node tour.mjs <file> <w> <h> <tag>
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [,,file,w,h,tag]=process.argv;const mob=Math.min(+w,+h)<500;const D='/home/claude/haiiki/shots/';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:mob?2:1,hasTouch:mob,isMobile:mob});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(0,2).join('|')));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const ev=s=>p.evaluate(s);const shot=async n=>{await p.screenshot({path:D+tag+'_'+n+'.png'})};const wt=t=>p.waitForTimeout(t);
await p.goto('file:///home/claude/haiiki/'+file+(process.env.HQ?'?hq':''));await wt(2500);await shot('01title');
await ev(`__hk.newSave();SV.th='${process.env.TH||'dusk'}';__hk.toHub('gear')`);await wt(600);await shot('02help');
await ev(`document.getElementById('help').classList.remove('on')`);await wt(300);await shot('03gear');
for(const t of ['shop','quest','hide','raid']){await ev(`__hk.hubTab('${t}')`);await wt(400);await shot('04'+t)}
await ev(`__hk.launchRaid(false)`);await wt(1500);await shot('05start');
if(mob){await p.touchscreen.tap(+w*.7,+h*.5);await wt(300)}
await ev(`(()=>{const P=G.player;let best=null,bd=1e9;for(const L of W.loot){const d=Math.hypot(L.x-P.x,L.z-P.z);if(d<bd&&!L.y){bd=d;best=L}}if(best){P.x=best.x+.8;P.z=best.z;best.searched=true;openInv(best)}return !!best})()`);await wt(700);await shot('06loot');
await ev(`closeInv()`);await wt(200);
// 交戦: 近くに漁りを1人呼ぶ
await ev(`(()=>{const P=G.player;const e=G.units.find(u=>!u.isPlayer&&u.alive);if(e){e.x=P.x+Math.cos(P.aim)*7;e.z=P.z+Math.sin(P.aim)*7;e.y=P.y}})()`);
await ev(`(()=>{BOT.on=true})()`);await wt(1200);await shot('07fight');await wt(1200);await shot('08fight2');
await ev(`BOT.on=false;(()=>{const P=G.player;P.alive=true;P.hp=Math.max(P.hp,60);for(const u of G.units)if(!u.isPlayer)u.alive=false;const e=G.ex.find(x=>x.open&&!x.cond);P.x=e.x;P.z=e.z;P.y=0})()`);await wt(2500);await shot('09extract');
await p.waitForFunction('MODE==="menu"',null,{timeout:40000}).catch(()=>{});await wt(600);await shot('10result');
await ev(`$('rNext').click()`);await wt(500);await ev(`__hk.launchRaid(false)`);await wt(1000);await ev(`kill(G.player,G.units.find(u=>!u.isPlayer),'head')`);await wt(1500);await shot('11dying');
await p.waitForFunction('MODE==="menu"',null,{timeout:40000}).catch(()=>{});await wt(600);await shot('12dead');
console.log(tag,'errors:',errs.slice(0,6).join('\n'));await b.close();
