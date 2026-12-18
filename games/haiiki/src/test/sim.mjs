import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [,,code]=process.argv;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:400,height:300}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+e.stack));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/haiiki/index.html');await p.waitForTimeout(1500);
await p.evaluate('MODE="menu"');
const t0=Date.now();const r=await p.evaluate(code);console.log(JSON.stringify(r));console.log('ms',Date.now()-t0);
console.log(errs.slice(0,5).join('\n'));await b.close();
