// 全隊員・全品目・全装置を一通り動かしてエラーを拾う
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | ')));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
for(const s of ['ranger','gren','marks','vang','eng']){
 const r=await p.evaluate((s)=>{const t=__ts,G=t.G;G.sim=true;G.newRun(s,1,777);__bot.install(1);const ks=Object.keys(t.ITEMS);const eqs=Object.keys(t.EQUIP);let k=0;
  try{for(let i=0;i<30*400;i++){
    if(i%60==0&&k<ks.length*2){t.giveItem(G.P,ks[k%ks.length]);k++;}
    if(i%300==0){G.P.equip=eqs[(i/300)%eqs.length];G.P.equipStock=1;G.P.equipCd=0;G.botFrame(1/30);__ts.IN.bot.equip=true;}
    G.botFrame(1/30);t.simStep(1/30);if(G.state!=='play'&&G.state!=='trans'){ if(G.state==='dying'){G.P.alive=true;G.P.hp=G.P.maxHp;G.state='play';} }
  }}catch(e){return 'ERR '+e.message+' '+e.stack.split('\n').slice(0,4).join(' | ');}
  return [s,G.state,G.stage,G.kills,Object.keys(G.P.items).length,G.enemies.length,G.projs.length,G.zones.length].join(' ');},s);
 console.log(r);
}
console.log(errs.slice(0,10).join('\n'));await b.close();
