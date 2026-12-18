import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | ')));
await p.goto('file:///home/claude/haiiki/index.html');await p.waitForTimeout(1500);
const ev=async c=>{const r=await p.evaluate(c);return r};
await ev('__hk.newSave();__hk.toHub("gear");document.getElementById("help").classList.remove("on")');await p.waitForTimeout(400);
// 倉庫の手榴弾を懐の空きへ引く → 懐は満杯なので背嚢へ
await p.waitForTimeout(500);console.log('n',await ev('document.querySelectorAll("#hBody .iright .it").length'),await ev('MODE'));const rect=async q=>await ev(`(()=>{const r=document.querySelectorAll("${q[0]}")[${q[1]}].getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);const it=await rect(['#hBody .iright .it',5]);const tg=await rect(['#hBody .ileft .grid',1]);
await p.mouse.move(it.x+10,it.y+10);await p.mouse.down();await p.mouse.move(it.x+40,it.y+40,{steps:4});await p.mouse.move(tg.x+tg.width-15,tg.y+tg.height-15,{steps:8});await p.mouse.up();await p.waitForTimeout(200);
console.log('bag after drag',await ev('JSON.stringify(SV.kit.bagG.items.map(e=>[e.it.id,e.x,e.y]))'));
// 1回押し→説明、2回押し→移す
const it2=await rect(['#hBody .iright .it',0]);await p.mouse.click(it2.x+10,it2.y+10);await p.waitForTimeout(150);
console.log('info',await ev('document.querySelector(".info .desc b")?.textContent'));
// 商人で買う
await ev('__hk.hubTab("shop")');await p.waitForTimeout(200);await p.locator('[data-buy=arm2]').click();await p.waitForTimeout(200);
console.log('money',await ev('SV.money'),'has arm2',await ev('gCount(SV.stash,"arm2")'));
// 潜る → 装填・治療・脱出
await ev('__hk.launchRaid(false)');await p.waitForTimeout(800);
console.log(await ev(`(()=>{const P=G.player;P.w.ammo=3;startReload(P);for(let i=0;i<150;i++){updateRaid(1/60,playerInput)}const a=P.w.ammo;P.hp=50;P.bleed=1;useMed('stop');for(let i=0;i<200;i++)updateRaid(1/60,playerInput);return {ammo:a,pock:kitCount(P.kit,'a9'),bleed:P.bleed,hp:Math.round(P.hp)}})()`));
// 脱出地点へ瞬間移動
console.log(await ev(`(()=>{const P=G.player;const e=G.ex.find(x=>x.open&&!x.cond);P.x=e.x;P.z=e.z;for(const u of G.units)if(!u.isPlayer){u.alive=false};gAdd(P.kit.bagG,mkItem('bolt'));gAdd(P.kit.bagG,mkItem('bolt'));gAdd(P.kit.bagG,mkItem('bolt'));return e.n})()`));
await p.waitForFunction('MODE==="menu"',null,{timeout:30000});
console.log('mode',await ev('MODE'),await ev('$("rTitle").textContent'),await ev('$("rSub").textContent'));
await p.screenshot({path:'/tmp/res.png'});
await p.locator('#rNext').click();await p.waitForTimeout(300);
console.log('stats',await ev('JSON.stringify(SV.stats)'),'q',await ev('JSON.stringify(SV.q)'),'bolts in bag',await ev('kitCount(SV.kit,"bolt")'));
// 死ぬ
await ev('__hk.launchRaid(false)');await p.waitForTimeout(500);
await ev('gAdd(G.player.kit.sec,mkItem("ring"));kill(G.player,null,"x")');await p.waitForFunction('MODE==="menu"',null,{timeout:30000});
console.log('after death',await ev('$("rTitle").textContent'),await ev('JSON.stringify({w:SV.kit.wpn,sec:SV.kit.sec.items.map(e=>e.it.id),inRaid:SV.inRaid})'));
// 素潜り
await ev('__hk.toHub("gear");__hk.launchRaid(true)');await p.waitForTimeout(600);
console.log('scav',await ev('JSON.stringify({team:G.player.team,time:Math.round(G.time),w:G.player.kit.wpn&&G.player.kit.wpn.id,side:G.player.kit.side&&G.player.kit.side.id})'));
await ev('(()=>{const P=G.player;const e=G.ex.find(x=>x.open&&!x.cond);P.x=e.x;P.z=e.z;for(const u of G.units)if(!u.isPlayer)u.alive=false})()');await p.waitForFunction('MODE==="menu"',null,{timeout:30000});
console.log('scav res',await ev('$("rTitle").textContent'),'stash n',await ev('SV.stash.items.length'));
console.log(errs.join('\n'));await b.close();
