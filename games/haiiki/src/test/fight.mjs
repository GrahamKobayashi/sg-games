// 交戦の連写: node fight.mjs <file> <w> <h> <tag> [th]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [,,file,w,h,tag,th]=process.argv;const mob=Math.min(+w,+h)<500;const D='/home/claude/haiiki/shots/';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:mob?2:1,hasTouch:mob,isMobile:mob});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/haiiki/'+file+(process.env.LQ?'':'?hq'));await p.waitForTimeout(2000);
await p.evaluate(`__hk.newSave();SV.seen.tut=1;SV.th='${th||'dusk'}';SV.map='port';__hk.toHub('gear');document.getElementById('help').classList.remove('on');__hk.launchRaid(false)`);await p.waitForTimeout(800);
// 開けた場所を探して敵を正面8mに
await p.evaluate(`(()=>{const P=G.player;let best=null;for(let z=6;z<W.h-6;z++)for(let x=6;x<W.w-14;x++){let ok=true;for(let k=-1;k<=10&&ok;k++)for(let j=-1;j<=1;j++)if(cellSurf(x+k,z+j,0)===null||!losAt(x+k,z+j)===false&&0){ok=false;break}
  if(ok){for(let k=0;k<=10;k++)if(losAt(x+k,z)){ok=false;break}}if(ok){best=[x+.5,z+.5];break}}
  const U=G.units.filter(u=>!u.isPlayer);for(const u of U){u.x=-60;u.z=-60}P.x=best[0];P.z=best[1];P.y=0;P.aim=0;CAM.pf=-.02;const e=U[0];e.x=P.x+8;e.z=P.z;e.y=0;e.alive=true;e.hp=999;e.ai.react=9;e.update0=1;window.__FZ=setInterval(()=>{e.x=P.x+8;e.z=P.z;e.vx=e.vz=0},16);e.seen=1;window.__E=e;G.time=500;BOT.on=false})()`);
await p.waitForTimeout(1500);await p.screenshot({path:`${D}${tag}_0.png`});
await p.evaluate(`INP.down=true;INP.locked=true`);
for(let i=1;i<=6;i++){await p.waitForTimeout(110);await p.screenshot({path:`${D}${tag}_${i}.png`})}
await p.evaluate(`INP.down=false`);await p.waitForTimeout(400);await p.screenshot({path:`${D}${tag}_7.png`});
console.log(tag,await p.evaluate('JSON.stringify({hp:__E.hp,shots:G.player.st.shots,hits:G.player.st.hits})'),errs.join('\n'));await b.close();
