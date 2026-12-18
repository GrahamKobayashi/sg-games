// 作戦を自動で最後まで: TI MI SKILL RES TURBO
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const TI=+(process.env.TI||0),MI=+(process.env.MI||0),SKILL=+(process.env.SKILL||1),TURBO=+(process.env.TURBO||6),RES=process.env.RES||'',N=+(process.env.N||1),MODE=process.env.MODE||'campaign';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(let r=0;r<N;r++){
const p=await b.newPage({viewport:{width:800,height:500}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
await p.evaluate(([ti,mi,res,sk,tb,mode])=>{const J=__jz;J.G.noPause=true;J.SV.res={};if(res){for(const k of res.split(','))J.SV.res[k.split(':')[0]]=+k.split(':')[1];}J.G.setQuality(0);J.startMission(ti,mi,mode);J.G.turbo=tb;__bot(sk);
 window.__log=[];let lw=0,lt=0;setInterval(()=>{const G=J.G;if(G.wave!==lw||G.t-lt>20){lw=G.wave;lt=G.t;__log.push(`w${G.wave} t${G.t|0} wall${G.wall|0} cash${G.cash|0} best${G.bestLv} en${G.enemies.filter(e=>e.alive).map(e=>e.type[0]+(e.z|0)).join(' ')} ammo:${G.weps.map(w=>w.type?(w.ammo?w.ammo.lv+':'+w.ammo.n:'X')+'+'+w.queue.length:'-').join(',')} crates:${G.crates.filter(Boolean).map(c=>c.lv).join('')}`);}},200);},[TI,MI,RES,SKILL,TURBO,MODE]);
const t0=Date.now();let res;
while(Date.now()-t0<600000){await p.waitForTimeout(2000);res=await p.evaluate(()=>{const G=__jz.G;return {st:G.state,wave:G.wave,t:G.t|0,wall:G.wall|0,frac:+(G.wall/G.wallMax).toFixed(2),kills:G.kills,best:G.bestLv,merges:G.merges,fps:G.fps|0,en:G.enemies.filter(e=>e.alive).length}});if(res.st!=='play')break;}
const log=await p.evaluate(()=>__log);
console.log(JSON.stringify(res));if(process.env.V)console.log(log.join('\n'));if(errs.length)console.log(errs.slice(0,5).join('\n'));
await p.close();}
await b.close();
