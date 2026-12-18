import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const [W,H]=(process.env.VP||'1280x760').split('x').map(Number);
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(2000);
const tag=process.env.TAG||'u';
await p.click('#newB');await p.waitForTimeout(700);await p.screenshot({path:`/tmp/${tag}_prep.png`});
await p.click('#goB');await p.waitForTimeout(1500);
// 操作: 右へ歩きながら撃つ
await p.mouse.move(W*.75,H*.4);await p.keyboard.down('KeyD');await p.mouse.down();await p.waitForTimeout(1500);await p.mouse.up();await p.keyboard.up('KeyD');
await p.keyboard.down('KeyG');await p.mouse.move(W*.7,H*.3);await p.waitForTimeout(600);await p.screenshot({path:`/tmp/${tag}_aim.png`});await p.keyboard.up('KeyG');await p.waitForTimeout(1900);
await p.screenshot({path:`/tmp/${tag}_boom.png`});
const st=await p.evaluate('({x:G.player.x,z:G.player.z,ammo:G.player.w.ammo,g:G.player.gad.ch,proj:G.proj.length})');console.log(JSON.stringify(st));
await p.keyboard.press('Escape');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/${tag}_pause.png`});
await p.click('#quitB');await p.waitForTimeout(800);await p.screenshot({path:`/tmp/${tag}_result.png`});
await p.click('#rNext');await p.waitForTimeout(600);await p.screenshot({path:`/tmp/${tag}_prep2.png`});
console.log(errs.join('\n'));await b.close();
