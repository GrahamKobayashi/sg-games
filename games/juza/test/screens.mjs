import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+(process.env.W||1280),H=+(process.env.H||720);const tag=W>H?'l':'p';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{const J=__jz;J.SV.stars={'0-0':3,'0-1':2,'0-2':1};J.SV.medals=9;J.SV.res={belt:2,w_mortar:1};});
await p.click('text=出撃');await p.waitForTimeout(400);await p.screenshot({path:`shots/${tag}_map.png`});
await p.click('text=研究 ');await p.waitForTimeout(300);await p.screenshot({path:`shots/${tag}_res.png`});
await p.evaluate(()=>{const J=__jz;J.G.noPause=true;J.startMission(0,3);});await p.waitForTimeout(1500);
// 銃座カードを押す
await p.click('.wc >> nth=2');await p.waitForTimeout(400);await p.screenshot({path:`shots/${tag}_build.png`});
await p.evaluate(()=>{__jz.G.wall=500;__jz.G.endMission(true);});await p.waitForTimeout(2600);await p.screenshot({path:`shots/${tag}_result.png`});
console.log(errs.join('\n'));await b.close();
