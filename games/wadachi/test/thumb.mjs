import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1200,height:630}});await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>__wd.G.ready);
await p.evaluate(process_R=>{const w=__wd;w.G.demoR=w.G0.roadById[process_R];w.UI.UI.hooks.title();w.G.t=6;document.querySelectorAll('#ttl .row,#ttl p').forEach((e,i)=>{if(i)e.style.visibility='hidden'})},process.env.R||'r8');await p.waitForTimeout(5000);await p.screenshot({path:process.env.O||'thumb.png'});process.exit(0);
