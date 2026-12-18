import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{const J=__jz;J.SV.res={w_mortar:1,w_at:1,w_aa:1,w_flame:1,w_rocket:1,slots:2};J.G.noPause=true;J.startMission(0,0);J.G.inter=999;const W=J.G.weps;['mortar','at','flame','rocket'].forEach((t,i)=>{J.build(W[i+1],t);W[i+1].ammo={lv:3,n:50,max:50};});J.refreshCards();
 for(let i=0;i<12;i++)J.spawnEnemy('rifle',-10+i*2,-90+(i%3)*30);J.spawnEnemy('tank',0,-120);});
await p.waitForTimeout(8000);await p.screenshot({path:'shots/mortar.png'});
console.log(JSON.stringify(await p.evaluate(()=>__jz.G.weps.map(w=>w.type+':'+w.shots))),errs.join('|'));await b.close();
