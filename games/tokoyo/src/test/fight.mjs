import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(600);
const SC=[
 {n:'b1 club/leather/wshield+food',boss:0,gear:['club','leather','wshield'],food:1},
 {n:'b1 axe nofood',boss:0,gear:[],food:0},
 {n:'b2 copper+food',boss:1,gear:['csword','carmor','cshield','pick'],food:1},
 {n:'b2 club/leather+food',boss:1,gear:['club','leather','wshield','pick'],food:1},
 {n:'b3 iron+food',boss:2,gear:['katana','iarmor','cshield','pick'],food:1},
 {n:'b3 copper+food',boss:2,gear:['csword','carmor','cshield','pick'],food:1},
];
const SK=process.env.SK||'good';
for(const sc of SC)for(let rep=0;rep<3;rep++){
const r=await p.evaluate(([sc,SK])=>{const g=__tk,IN=g.IN,TS=g.TS;g.newGame(1234+Math.random()*1e6|0);for(const k of sc.gear)g.gear[k]=1;if(sc.food){g.P.food={cooked:999,berry:999}}g.calcP();g.P.hp=g.P.hpMax;g.P.st=g.P.stMax;
 const a=g.altars[sc.boss];g.P.x=a.x*TS+16+TS*1.4;g.P.y=a.y*TS+16;g.inv[a.need]=a.n;g.T=50;g.useNear();if(!g.boss)return{err:'no boss'};
 let blkT=0;const good=SK==='good';
 g.bot=()=>{const P=g.P;IN.atk=0;IN.roll=0;IN.mx=0;IN.my=0;if(blkT>0){blkT-=1/60;IN.blk=1}else IN.blk=0;
  let e=null,bd=1e9;for(const q of g.E){const d=Math.hypot(q.x-P.x,q.y-P.y)-q.r;if(d<bd){bd=d;e=q}}if(!e)return;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);
  for(const h of g.hazards)if((!h.done||h.k==="cloud")&&Math.hypot(P.x-h.x,P.y-h.y)<h.r+P.r+4&&good){const ax=P.x-h.x,ay=P.y-h.y,al=Math.hypot(ax,ay)||1;IN.mx=ax/al;IN.my=ay/al;if(!h.done&&h.t<.35&&P.st>=14)IN.roll=1;return}
  if(good&&e.wind>0&&d<e.r+P.r+60){if(e.act==='charge0'){IN.mx=-dy/d;IN.my=dx/d;if(e.wind<.25&&P.st>=14)IN.roll=1;return}if(e.wind<.2){blkT=.25;IN.blk=1;return}IN.mx=-dx/d*.3;IN.my=-dy/d*.3;return}
  if(bd<52-6&&P.st>18){IN.atk=1;return}if(P.st<15&&good){IN.mx=-dx/d;IN.my=-dy/d;return}IN.mx=dx/d;IN.my=dy/d};
 let t=0;const dmg0=g.deaths;while(t<240&&g.boss&&g.deaths===dmg0){g.step(1/60);t+=1/60}
 return{t:Math.round(t),win:!g.boss,died:g.deaths>dmg0,bossHp:g.boss?Math.round(g.boss.hp):0,hp:Math.round(g.P.hp)}},[sc,SK]);
console.log(sc.n,JSON.stringify(r))}
console.log(errs.slice(0,3));await b.close();
