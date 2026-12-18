import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
console.log(await p.evaluate(()=>{const t=__ts,G=t.G;G.sim=true;G.newRun('ranger',1,1000+7919);__bot.install(2);const out=[];
 for(let i=0;i<30*1200;i++){G.botFrame(1/30);t.simStep(1/30);if(G.tp.state==='done'&&i%300==0){const P=G.P,g=__bot.goal;out.push([Math.round(G.runT),g&&g.kind,g&&Math.round(Math.hypot(g.x-P.x,g.z-P.z)),P.x|0,P.y|0,P.z|0,G.tp.x|0,G.tp.y|0,G.tp.z|0,G.focusInter&&G.focusInter.type, __bot.stuck.toFixed(1)].join(' '))}}
 return out.slice(0,15).join('\n')}));
await b.close();
