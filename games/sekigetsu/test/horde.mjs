// 赤い月の夜の試算: 砦の中で撃つ (描画なし)
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const WALL=process.env.WALL||'cobble',GUN=process.env.GUN||'pistol',AMMO=+(process.env.AMMO||200),DAY=+(process.env.DAY||7),SKILL=+(process.env.SKILL||1),LV=+(process.env.LV||8),N=+(process.env.N||1),DIFF=+(process.env.DIFF||1),THICK=+(process.env.THICK||1),WH=+(process.env.WH||2);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:360}});
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const errs=[];p.on('console',m=>{if(m.type()==='log')console.log(m.text())});p.on('pageerror',e=>errs.push(e.message+' '+e.stack));
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
await p.addScriptTag({content:fs.readFileSync('test/bot.js','utf8')});
for(let n=0;n<N;n++){
await p.evaluate(([diff])=>{const S=__sg;S.G.noLock=true;S.G.noPause=true;localStorage.clear();S.newGame(1+Math.floor(Math.random()*99),1,diff);},[DIFF]);
await p.waitForTimeout(2500);
const r=await p.evaluate(([WALL,GUN,AMMO,DAY,SKILL,LV,THICK,WH])=>{const S=__sg,G=S.G,P=S.P,B=S.B;G.state='x';
  const tc=S.townCenter();const cx=Math.floor(tc.e.x0-22),cz=Math.floor(tc.z+24);const y=S.WD.ground[cx+cz*256];for(let dz=-12;dz<=12;dz++)for(let dx=-12;dx<=12;dx++)for(let yy=y;yy<y+14;yy++)S.set(cx+dx,yy,cz+dz,0);
  for(let dz=-7;dz<=7;dz++)for(let dx=-7;dx<=7;dx++){for(let yy=y;yy<y+8;yy++)S.set(cx+dx,yy,cz+dz,0);S.set(cx+dx,y-1,cz+dz,B.dirt);}
  const R=3;for(let dz=-R-THICK+1;dz<=R+THICK-1;dz++)for(let dx=-R-THICK+1;dx<=R+THICK-1;dx++){const m=Math.max(Math.abs(dx),Math.abs(dz));if(m>=R)for(let yy=y;yy<y+WH;yy++)S.set(cx+dx,yy,cz+dz,B[WALL]);}
  S.set(cx,y,cz,B[WALL]);S.set(cx,y+1,cz,B[WALL]);
  P.x=cx+.5;P.z=cz+.5;P.y=y+2;P.lv=LV;P.perks={gun:3,tough:2};S.applyPerks();P.hp=P.maxHp;
  P.belt=new Array(9).fill(null);P.bag=new Array(40).fill(null);S.add(GUN,1);const g=S.held()||P.belt[0];P.sel=0;const d=S.IT[GUN];g.a=d.mag;g.q=3;S.add(d.ammo,AMMO);S.add('bandage',5);
  G.day=DAY;G.nextBlood=DAY;G.tod=21.9;G.bloodN=Math.floor(DAY/7)-1;S.Z.length=0;
  __bot(SKILL);
  const dt=1/30;let t=0;let hpMin=P.hp;const ammo0=S.count(d.ammo)+g.a;
  while(t<900){S.step(dt);t+=dt;if(P.dead)break;hpMin=Math.min(hpMin,P.hp);if(!G.blood&&G.tod>4&&G.tod<5&&t>30)break;
    // 包帯
    if(Math.floor(t/20)!==Math.floor((t-dt)/20)){const zs=S.Z.filter(e=>!e.dead);console.log(t|0,'tod',G.tod.toFixed(1),'z',zs.length,'d',zs.map(e=>[(e.x-cx).toFixed(1),(e.y-y).toFixed(1),(e.z-cz).toFixed(1)].join('/')+(e.hz?'h':'')).join(' '),'pf',S.PF.n,'ammo',S.count(d.ammo));}
    if(P.hp<P.maxHp*.45&&S.count('bandage')>0&&t%3<dt){S.take('bandage',1);P.hp=Math.min(P.maxHp,P.hp+18);}
  }
  let br=0,tot=0;for(let dz=-R-THICK+1;dz<=R+THICK-1;dz++)for(let dx=-R-THICK+1;dx<=R+THICK-1;dx++){const m=Math.max(Math.abs(dx),Math.abs(dz));if(m>=R)for(let yy=y;yy<y+WH;yy++){tot++;if(S.get(cx+dx,yy,cz+dz)!==B[WALL])br++;}}
  G.bot=null;G.state='play';
  return {dead:P.dead,t:t|0,hpMin:hpMin|0,kills:G.stats.kills,total:G.hordeTotal,left:G.hordeLeft,alive:S.Z.filter(e=>!e.dead).length,broken:br+'/'+tot,ammoUsed:ammo0-S.count(d.ammo)-(g.a||0)};
},[WALL,GUN,AMMO,DAY,SKILL,LV,THICK,WH]);
console.log(JSON.stringify(r));
}
console.log(errs.slice(0,6).join('\n'));process.exit(0);
