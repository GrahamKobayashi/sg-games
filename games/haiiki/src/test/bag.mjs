import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/haiiki/'+(process.env.F||'index.html'));await p.waitForTimeout(1200);
const ev=s=>p.evaluate(s);
await ev('__hk.newSave();writeSave()');
for(let i=0;i<3;i++){
 await ev('SV=loadSave();gAdd(SV.kit.bagG,mkItem("bolt"));writeSave()');
 console.log(i, await ev('JSON.stringify([SV.kit.bag.g===SV.kit.bagG, SV.kit.bagG.items.map(e=>e.it.id)])'));
}
await ev('SV=loadSave();__hk.toHub("gear")');await p.waitForTimeout(300);
console.log('shown in bag grid:',await ev('[...document.querySelectorAll("#hBody .it")].filter(e=>e.closest(".grid,[class*=g]")).length'), await ev('SV.kit.bagG.items.length'));
console.log(errs.join('\n'));await b.close();
