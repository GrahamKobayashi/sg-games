// 作戦を自動で最後まで: R M SKILL TURBO N MODE FAC(全施設Lv) WL(武器Lv) LOAD(g25,c40,...) AIR
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const R=+(process.env.R||0),M=+(process.env.M||0),SKILL=+(process.env.SKILL||1),TURBO=+(process.env.TURBO||4),N=+(process.env.N||1),MODE=process.env.MODE||'campaign',FAC=+(process.env.FAC||0),WL=+(process.env.WL||1),LOAD=process.env.LOAD||'g25,c40',AIRID=process.env.AIR||'karasu',MAXT=+(process.env.MAXT||900);
setTimeout(()=>{console.log('HARD EXIT');process.exit(0)},(+(process.env.LIMIT||500))*1000);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(let r=0;r<N;r++){
const p=await b.newPage({viewport:{width:640,height:400}});await p.route(/fonts/,x=>x.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(800);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});await p.evaluate(([li,bl])=>{window.__LI=li;window.__BDLV=bl},[+(process.env.LI||30),+(process.env.BDLV||1)]);
await p.evaluate(([r,m,sk,tb,mode,fac,wl,load,air])=>{const J=__hk,SV=J.SV;J.G.noPause=true;J.G.noLock=true;for(const k in SV.fac)SV.fac[k]=fac;for(const id of load.split(','))SV.wl[id]=wl;SV.air[air]=1;SV.cur=air;SV.load[air]=load.split(',');if(mode==='basedef'){const L=[];for(let k=3;k<=9;k++){L.push({t:'wall',x:k,y:2},{t:'wall',x:k,y:10},{t:'wall',x:2,y:k},{t:'wall',x:10,y:k});}L.push({t:'tower',x:4,y:4},{t:'tower',x:8,y:8},{t:'tower',x:4,y:8},{t:'mg',x:8,y:4},{t:'mine',x:6,y:1},{t:'mine',x:1,y:6},{t:'fac',k:'barracks',x:3,y:6},{t:'fac',k:'radio',x:8,y:6});SV.lay=L;SV.bd.lv=+(window.__BDLV||1);}J.G.setQuality(0);J.startMission(r,m,mode);J.G.turbo=tb;if(sk>=0)__bot(sk);
 window.__log=[];let lt=-99;setInterval(()=>{const G=J.G;if(G.t-lt>(+(window.__LI||30))){lt=G.t;__log.push(`t${G.t|0} ph${G.ph} z${J.Z.alive} k${G.kills} h:${J.H.map(h=>h.dead?'X':h.hidden?'_':h.down?'d':Math.round(h.hp)).join(',')} tr:${J.T.map(t=>t.gone?'o':Math.round(t.hp)).join(',')} fps${(G.fps||0)|0}`);}},300);},[R,M,SKILL,TURBO,MODE,FAC,WL,LOAD,AIRID]);
await p.addScriptTag({content:fs.readFileSync('/tmp/ev.js','utf8')});const t0=Date.now();let res;
await p.evaluate(()=>{const G=__hk.G;setInterval(()=>{if(G.hq&&G.t-(window.__lw||-99)>20){window.__lw=G.t;__log.push(`hq${G.hq.hp|0} wave${G.M.wave} st:${__hk.ST?'':''}`)}},500)});
while(true){await p.waitForTimeout(2000);res=await p.evaluate(()=>{const G=__hk.G,U=__hk.U2;return {st:G.state,ph:G.ph,t:G.t|0,kills:G.kills,ff:U.ff,lost:U.solLost,civ:U.civLost,z:__hk.Z.alive,fps:G.fps|0,obj:G.objSub,res:document.querySelector('#resBox')?.innerText.split('\n').slice(0,3).join(' ')}});if(res.st!=='play'||res.t>MAXT)break;}
const log=await p.evaluate(()=>__log);
console.log(JSON.stringify(res));if(process.env.V)console.log(log.join('\n'));if(process.env.EV)console.log((await p.evaluate(()=>__ev)).join(' | '));if(errs.length)console.log(errs.slice(0,5).join('\n'));
await p.close();}
process.exit(0);
