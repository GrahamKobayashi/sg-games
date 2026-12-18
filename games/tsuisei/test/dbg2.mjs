import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
console.log(await p.evaluate(()=>{const t=__ts,G=t.G;G.sim=true;G.newRun('ranger',1,1000);__bot.install(1);const out=[];let spawned=0;const orig=G.enemies.push.bind(G.enemies);
 G.enemies.push=(...a)=>{spawned++;return orig(...a)};
 for(let i=0;i<30*120;i++){G.botFrame(1/30);t.simStep(1/30);if(i%150==0){out.push([Math.round(G.runT),spawned,G.enemies.length,G.enemies.filter(e=>e.alive).length,G.kills,G.state, G.landing, G.P.y|0].join(' '))}}
 return out.join('\n')}));
console.log(errs);
await b.close();
