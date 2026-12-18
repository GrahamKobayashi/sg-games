import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:600}});
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
console.log(await p.evaluate(([s,seed])=>{const t=__ts,G=t.G;G.sim=true;G.newRun(s,1,1000+seed*7919);__bot.install(0);const out=[];
 const oh=G.onHurt;G.onHurt=(d,info)=>{out.push(G.runT.toFixed(1)+' '+(info.src?info.src.kind+(info.src.elite||''):'env')+' '+d.toFixed(0)+' hp'+G.P.hp.toFixed(0)+' en'+G.enemies.filter(e=>e.alive&&!e.idle).length);};
 for(let i=0;i<30*80&&G.state==='play';i++){G.botFrame(1/30);t.simStep(1/30);}
 return out.join('\n')},['ranger',1]));
await b.close();
