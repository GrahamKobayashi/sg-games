import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1000,height:600}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1500);
await p.click('#newB');await p.waitForTimeout(300);await p.click('.cpc[data-i="'+(process.env.CAMP||0)+'"]');await p.waitForTimeout(300);
for(let op=0;op<3;op++){
  await p.evaluate(()=>{document.getElementById('goB').click();__ks.BOT.on=true});
  await p.waitForTimeout(8000);
  const s=await p.evaluate('({sc:G.score,t:G.t|0,mode:MODE,units:G.units.length,pt:PT.length,db:DB.length})');console.log(JSON.stringify(s));
  await p.evaluate(()=>{G.score[0]=G.goal;});await p.waitForTimeout(4500);
  console.log(await p.evaluate('MODE+" "+document.querySelector(".scr.on").id'));
  await p.click('#rNext');await p.waitForTimeout(400);console.log(await p.evaluate('document.querySelector(".scr.on").id'));
  const pk=await p.$('.pk');if(pk){await pk.click();await p.waitForTimeout(300)}
  console.log(await p.evaluate('document.querySelector(".scr.on").id+" op="+__ks.SV().op+" cr="+__ks.SV().cr'));
}
console.log(errs.slice(0,8).join('\n'));await b.close();
