import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const W=+(process.env.W||1280),H=+(process.env.H||720),SEC=+(process.env.SEC||20),TI=+(process.env.TI||0),MI=+(process.env.MI||0),RES=process.env.RES;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(1500);
const tag=process.env.TAG||(W>H?'l':'p');
await p.screenshot({path:`shots/${tag}_title.png`});
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
await p.evaluate(([ti,mi,res])=>{const J=__jz;J.G.noPause=true;if(res){for(const k of res.split(','))J.SV.res[k.split(':')[0]]=+k.split(':')[1];}J.startMission(ti,mi);__bot(1);},[TI,MI,RES]);
for(let i=1;i<=3;i++){await p.waitForTimeout(SEC*1000/3);await p.screenshot({path:`shots/${tag}_play${i}.png`});}
console.log(JSON.stringify(await p.evaluate(()=>{const G=__jz.G;return {st:G.state,wave:G.wave,wall:G.wall|0,cash:G.cash|0,en:G.enemies.filter(e=>e.alive).length,fps:G.fps.toFixed(1),q:__jz.quality,kills:G.kills,best:G.bestLv,weps:G.weps.map(w=>w.type+':'+w.lv)}})));
console.log(errs.slice(0,10).join('\n'));
await b.close();
