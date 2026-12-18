import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag] of [[430,900,'p'],[1280,760,'l']]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(900);
const S=async n=>{await p.waitForTimeout(350);await p.screenshot({path:`/tmp/sk_${tag}_${n}.png`})};
await S('title');
await p.evaluate(()=>{__sk.newRun(true)});await S('brief1');
await p.evaluate(()=>{const g=__sk;g.startDay();for(let i=0;i<70;i++)g.tick(1/30)});await S('play1');
// 五日目へ
await p.evaluate(()=>{const g=__sk;g.setDay(5);g.endDay();g.nextDay()});await S('brief5');
await p.evaluate(()=>{const g=__sk;g.startDay();for(let i=0;i<40;i++)g.tick(1/30);g.inspect();for(let i=0;i<50;i++)g.tick(1/30);g.ask('home');for(let i=0;i<20;i++)g.tick(1/30);g.mark('exp')});await S('play5');
await p.evaluate(()=>{const g=__sk;for(let i=0;i<40;i++)g.tick(1/30);g.stamp(false);for(let i=0;i<4;i++)g.tick(1/30)});await S('stamp');
await p.evaluate(()=>__sk.toggleBook(true));await S('book');
await p.evaluate(()=>__sk.toggleBook(false));
await p.evaluate(()=>{const g=__sk;g.town.shops.push({type:'薬屋',sk:'薬',lvl:3,at:90,owner:'与吉'},{type:'寺',sk:'寺',lvl:1,at:91,owner:'了念'},{type:'茶屋',sk:'茶',lvl:2,at:92,owner:'おはる'});g.coins=900;g.endDay()});await S('night');
await p.evaluate(()=>{const g=__sk;g.setDay(7);g.nextDay()});await p.waitForTimeout(300);await S('end');
console.log(tag,errs);await p.close()}
await b.close();
