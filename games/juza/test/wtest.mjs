import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const t of ['mortar','at','aa','flame','rocket','hmg','cannon']){
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{const J=__jz;J.SV.res={w_mortar:1,w_at:1,w_aa:1,w_flame:1,w_rocket:1};J.G.noPause=true;J.startMission(0,0);J.G.cash=9999;J.G.inter=.1;});
await p.waitForTimeout(500);
await p.click('.wc >> nth=2');await p.waitForTimeout(200);
await p.click(`#pop button[data-b="${t}"]`);await p.waitForTimeout(4000);
const r=await p.evaluate(()=>({t:__jz.G.t.toFixed(1),w:__jz.G.weps[2].type}));
console.log(t,JSON.stringify(r),errs.slice(0,3).join(' | '));await p.close();}
await b.close();
