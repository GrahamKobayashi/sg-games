import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(1000);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
await p.evaluate(()=>{const J=__jz;J.SV.res={s_arty:1,s_air:1,s_repair:1,s_drop:1,w_at:1,w_aa:1,w_flame:1,w_rocket:1,w_mortar:1,slots:2,he:1,inc:1,ap:1,loader:1,sorter:1,base:3};J.G.noPause=true;J.startMission(3,5);J.G.inter=.1;J.G.cash=5000;
 const W=J.G.weps;J.build(W[1],'at');J.build(W[2],'aa');J.build(W[3],'flame');J.build(W[4],'rocket');J.refreshCards();__bot(2);
 setTimeout(()=>{J.spawnEnemy('b_ship',0,-238);J.spawnEnemy('b_hawk',10,-150);for(let i=0;i<8;i++)J.spawnEnemy('drone',-20+i*5,-120);J.spawnEnemy('tank',5,-60);for(let i=0;i<10;i++)J.spawnEnemy('rifle',-15+i*3,-40);J.G.fever=100;J.G.startFever();},500);});
await p.waitForTimeout(4000);await p.screenshot({path:'shots/f1.png'});
await p.evaluate(()=>{const J=__jz;J.G.supCd={};J.G.useSupport('s_arty');});
await p.mouse.click(400,330);await p.waitForTimeout(300);
await p.evaluate(()=>{const J=__jz;J.G.useSupport('s_air');});await p.mouse.click(400,300);
await p.waitForTimeout(2600);await p.screenshot({path:'shots/f2.png'});
await p.waitForTimeout(3000);await p.screenshot({path:'shots/f3.png'});
// 手動照準
await p.mouse.move(300,300);await p.mouse.down();await p.waitForTimeout(800);await p.screenshot({path:'shots/f4.png'});await p.mouse.up();
console.log(JSON.stringify(await p.evaluate(()=>{const G=__jz.G;return {st:G.state,wall:G.wall|0,boss:G.boss&&G.boss.type,en:G.enemies.filter(e=>e.alive).length,fps:G.fps|0}})));
console.log(errs.join('\n'));await b.close();
