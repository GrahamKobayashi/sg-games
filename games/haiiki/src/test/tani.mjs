import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const F=process.env.F||'fps.html';
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/haiiki/'+F);await p.waitForTimeout(1200);
const ev=s=>p.evaluate(s);
await ev('__hk.newSave();__hk.toHub("raid");document.getElementById("help").classList.remove("on")');await p.waitForTimeout(300);
await p.click('input[name=mp][value=tani]');await p.waitForTimeout(300);
await p.screenshot({path:'/tmp/t_hub.png'});console.log('SV.map',await ev('__hk.SV().map'));
await ev('__hk.launchRaid(false)');await p.waitForTimeout(1500);
console.log('mid',await ev('G.mid+" "+W.w+"x"+W.h+" time "+G.time+" ex "+G.ex.map(e=>e.n+(e.open?"":"(閉)")).join(",")'));
await ev('for(const u of G.units)if(!u.isPlayer)u.ai.react=99');
const shots=[['dam',36,12,40,0.3],['crest',80,7.6,1.6,-0.25],['town',66,41,0,0],['hosp',110,51,0,0],['river',70,66,0,0],['hwy',60,98,0,0]];
for(const [n,x,z,a,pt] of shots){await ev(`(()=>{const P=G.player;P.x=${x}+.5;P.z=${z}+.5;P.y=${n==='crest'?'UPY':0};P.face=P.aim=${a};P.pitch=${pt};G.time=800})()`);await p.waitForTimeout(900);await p.screenshot({path:`/tmp/t_${n}.png`})}
const t0=await ev('G.t');await p.waitForTimeout(3000);console.log('game dt in 3s',(await ev('G.t'))-t0);
console.log(errs.join('\n'));await b.close();
