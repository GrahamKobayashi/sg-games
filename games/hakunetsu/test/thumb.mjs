import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
setTimeout(()=>process.exit(0),60000);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1200,height:630}});
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(9000);
await p.screenshot({path:'thumb.png'});process.exit(0);
