import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [,,w,h,out,script]=process.argv;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});
const errs=[];p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text())});p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(2500);
if(script){const r=await p.evaluate(script);if(r!==undefined)console.log('R',JSON.stringify(r).slice(0,2000));await p.waitForTimeout(+(process.env.WAIT||3000))}
await p.screenshot({path:out});console.log(errs.slice(0,10).join('\n'));
const fps=await p.evaluate('typeof fpsA!=="undefined"?fpsA:0');console.log('fps',fps);
await b.close();
