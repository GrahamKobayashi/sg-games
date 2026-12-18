// 描画なしで自動プレイを回し、ステージ時間・死亡・品目を集計する
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const N=+(process.env.N||4), SURV=(process.env.SURV||'ranger').split(','), SKILL=+(process.env.SKILL||1), DIFF=+(process.env.DIFF||1), MAXT=+(process.env.MAXT||2700);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(800);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
const res=[];
for(const s of SURV)for(let i=0;i<N;i++){
  const r=await p.evaluate(([s,i,SK,D,MAXT])=>{const t=__ts,G=t.G;G.sim=true;G.state='x';
    G.newRun(s,D,1000+i*7919);__bot.install(SK);const stages=[];let lastStage=0,st0=0,dt=1/30;
    const t0=performance.now();let en=0,enN=0;
    while(G.runT<MAXT&&(G.state==='play'||G.state==='trans')){G.botFrame(dt);t.simStep(dt);if((enN++)%30==0)en+=G.enemies.filter(e=>e.alive).length;if(G.stage!==lastStage){stages.push({en:+(en/(enN/30)).toFixed(1),tk:Math.round(G.stats.taken),t:Math.round(G.runT-st0),items:Object.values(G.P.items).reduce((a,b)=>a+b,0),lv:G.P.level,c:+G.coeff.toFixed(2)});st0=G.runT;lastStage=G.stage;}
      if(G.state==='dying'){break} if(G.state==='win')break;}
    const P=G.P;return {s,seed:i,end:G.state,stage:G.stage+1,t:Math.round(G.runT),kills:G.kills,lv:P.level,items:Object.values(P.items).reduce((a,b)=>a+b,0),gold:G.stats.gold|0,chests:G.stats.chests,stages,by:G.deathBy||'',ms:Math.round(performance.now()-t0),tp:G.tp?G.tp.state:'-',ch:G.tp?+G.tp.charge.toFixed(2):0,boss:G.bossList.filter(b=>b.alive).map(b=>b.kind+':'+Math.round(b.hp)).join(',')};
  },[s,i,SKILL,DIFF,MAXT]);
  res.push(r);console.log(JSON.stringify(r));
}
console.log(errs.slice(0,5).join('\n'));
await b.close();
