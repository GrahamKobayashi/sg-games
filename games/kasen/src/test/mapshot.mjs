import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1500);
for(const m of process.argv.slice(2)){
  await p.evaluate(m=>{beginPlay({map:m,mode:'dom',goal:80,time:180,en:['rifle','rush','sniper','gren','shield'],k:2,pick:'hayate',allies:['kiri','iwaki','senri','temma'],title:'t'});__ks.BOT.on=true},m);
  await p.waitForTimeout(9000);await p.screenshot({path:`/tmp/map_${m}.png`});
  await p.evaluate(()=>{G.over=true;MODE='menu'});
}
console.log(errs.slice(0,5).join('\n'));await b.close();
