import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const W=+(process.env.W||1280),H=+(process.env.H||720),SEC=+(process.env.SEC||12),R=+(process.env.R||0),M=+(process.env.M||0),MODE=process.env.MODE||'campaign',PAL=+(process.env.PAL||0),BOT=process.env.BOT;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H},hasTouch:!!process.env.TOUCH,isMobile:!!process.env.TOUCH});await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
const tag=process.env.TAG||(W>H?'l':'p');
await p.screenshot({path:`shots/${tag}_title.png`});
await p.evaluate(l=>window.__LOAD=l,process.env.LOAD||'g25,c40');if(BOT) await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
await p.evaluate(([r,m,mode,pal,bot,zi])=>{const J=__hk;J.G.noPause=true;J.G.noLock=true;J.SV.opt.pal=pal;const L=(window.__LOAD||'g25,c40').split(',');for(const id of L)J.SV.wl[id]=J.SV.wl[id]||1;J.SV.load[J.SV.cur]=L;J.startMission(r,m,mode);if(zi)J.G.zi=zi;if(bot)__bot(+bot);},[R,M,MODE,PAL,BOT,+(process.env.ZI||0)]);
for(let i=1;i<=3;i++){await p.waitForTimeout(SEC*1000/3);await p.screenshot({path:`shots/${tag}_play${i}.png`});}
console.log(JSON.stringify(await p.evaluate(()=>{const G=__hk.G;return {st:G.state,ph:G.ph,t:G.t|0,z:__hk.Z.alive,kills:G.kills,fps:(G.fps||0).toFixed(1),h:__hk.H.map(h=>h.dead?'X':h.down?'d':Math.round(h.hp)).join(',')}})));
console.log(errs.slice(0,10).join('\n'));
process.exit(0);
