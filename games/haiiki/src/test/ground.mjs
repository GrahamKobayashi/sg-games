import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join('|')));
await p.goto('file:///home/claude/haiiki/'+(process.env.F||'fps.html'));await p.waitForTimeout(1500);
const ev=s=>p.evaluate(s);
await ev('__hk.newSave();__hk.toHub("raid");document.getElementById("help").classList.remove("on")');
await ev('__hk.launchRaid(false)');await p.waitForTimeout(800);
await ev('for(const u of G.units)if(!u.isPlayer)u.alive=false;gAdd(G.player.kit.bagG||G.player.kit.pock,mkItem("bolt"))');
await p.keyboard.press('Tab');await p.waitForTimeout(300);
console.log('ground panel:',await ev('!!document.querySelector("#inv .ipanel.ground")'), await ev('document.querySelector("#inv .ipanel.ground")?.textContent.slice(0,80)'));
await p.screenshot({path:'/tmp/g1.png'});
// drag first item in my grids onto the ground panel
const pos=await ev(`(()=>{const its=[...document.querySelectorAll('#inv .it')].filter(e=>!e.closest('.ground')&&!e.closest('.slot'));const e=its[its.length-1];const r=e.getBoundingClientRect();const g=document.querySelector('#inv .ipanel.ground').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,g.x+g.width/2,g.y+g.height/2,e.textContent]})()`);
console.log('drag',pos);
await p.mouse.move(pos[0],pos[1]);await p.mouse.down();await p.mouse.move(pos[0]+20,pos[1]+20,{steps:3});await p.mouse.move(pos[2],pos[3],{steps:8});await p.mouse.up();await p.waitForTimeout(300);
console.log('piles',await ev('JSON.stringify(G.lootList.filter(l=>l.kind==="drop").map(l=>l.g.items.map(e=>e.it.id)))'));
await p.screenshot({path:'/tmp/g2.png'});
// drop via action: select an item and use action
const r2=await ev(`(()=>{const its=[...document.querySelectorAll('#inv .it')].filter(e=>!e.closest('.ground'));const e=its[its.length-1];const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,e.textContent]})()`);
await p.mouse.click(r2[0],r2[1]);await p.waitForTimeout(200);
const acts=await ev('[...document.querySelectorAll("#inv button")].map(b=>b.textContent).join(",")');console.log('buttons',acts);
await ev('(()=>{const b=[...document.querySelectorAll("#inv button")].find(b=>b.textContent==="捨てる"||b.textContent==="地面に置く");if(b)b.click()})()');await p.waitForTimeout(200);
console.log('piles2',await ev('JSON.stringify(G.lootList.filter(l=>l.kind==="drop").map(l=>l.g.items.map(e=>e.it.id)))'));
// close, check E prompt
await p.keyboard.press('Tab');await p.waitForTimeout(300);
console.log('near',await ev('(()=>{const t=nearTarget();return t&&(t.kind||t.type)})()'));
await p.keyboard.press('KeyE');await p.waitForTimeout(300);
console.log('inv open',await ev('invOpen()'),'other is pile',await ev('INV.other&&INV.other.kind'));
await p.screenshot({path:'/tmp/g3.png'});
// double-tap pickup of first ground item in other panel
const r3=await ev(`(()=>{const e=document.querySelector('#inv .ipanel.other .it');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,e.textContent]})()`);console.log('pick',r3);
if(r3){await p.mouse.click(r3[0],r3[1]);await p.waitForTimeout(100);await p.mouse.click(r3[0],r3[1]);await p.waitForTimeout(300)}
console.log('piles3',await ev('JSON.stringify(G.lootList.filter(l=>l.kind==="drop").map(l=>l.g.items.map(e=>e.it.id)))'));
await p.screenshot({path:'/tmp/g4.png'});
console.log(errs.join('\n'));await b.close();
