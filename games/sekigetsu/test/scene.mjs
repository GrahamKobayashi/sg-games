// 場面ごとの撮影: SC=night,house,inv,blood,build ...
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+(process.env.W||1280),H=+(process.env.H||720);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H}});
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
await p.evaluate(()=>{const S=__sg;S.G.noLock=true;S.G.noPause=true;localStorage.clear();S.newGame(1,1,1);});
await p.waitForTimeout(3500);
const scenes=(process.env.SC||'night').split(',');
for(const sc of scenes){
  await p.evaluate((sc)=>{const S=__sg,G=S.G,P=S.P,B=S.B;const tc=S.townCenter();
    const tp=(x,z,yaw,pitch=0)=>{P.x=x+.5;P.z=z+.5;P.y=S.surface(x,z);P.yaw=yaw;P.pitch=pitch;S.updateChunks(P.x,P.z,0,true);};
    S.Z.length=0;
    if(sc==='night'){G.tod=23;tp(tc.e.x0-12,tc.z,-Math.PI/2);P.flash=true;for(let i=0;i<6;i++){const x=P.x+6+i*1.5,z=P.z+(i-3)*1.6;const e=S.spawnZ(['walker','woman','fat','crawler','feral','dog'][i],x,S.surface(x,z),z);e.yaw=-Math.PI/2;e.st='chase';e.aware=true;}}
    if(sc==='day'){G.tod=10;S.add('rifle',1);P.sel=4;tp(tc.e.x0-12,tc.z,-Math.PI/2);for(let i=0;i<5;i++){const x=P.x+5+i*1.2,z=P.z+(i-2)*1.8;const e=S.spawnZ(['walker','woman','fat','soldier','spitter'][i],x,S.surface(x,z),z);e.yaw=Math.PI/2+.3;}}
    if(sc==='house'){G.tod=14;const h=S.WD.pois.find(p=>p.k==='house');tp(Math.floor(h.box[0]+2),Math.floor(h.box[1]+2),-Math.PI*.75,-.1);P.y=h.y;}
    if(sc==='shop'){G.tod=15;const h=S.WD.pois.find(p=>p.n==='銃砲店');tp(Math.floor(h.box[0]+3),Math.floor(h.box[3]-2),Math.PI*.9,-.05);P.y=h.y;P.flash=true;}
    if(sc==='inv'){G.tod=12;for(const [id,n] of [['wood',40],['stone',30],['fiber',20],['scrap',12],['pistol',1],['b9',40],['hammer',1],['frame',20],['stoneaxe',1],['pickaxe',1],['shotgun',1]])S.add(id,n);S.openInv('bag');}
    if(sc==='map'){S.openInv('map');}
    if(sc==='dusk'){G.tod=19.5;G.day=7;G.nextBlood=7;tp(tc.e.x0-4,tc.z-30,-Math.PI*.6,.15);}
    if(sc==='fort'){const cx=Math.floor(tc.e.x0-22),cz=Math.floor(tc.z+24);const y=S.WD.ground[cx+cz*256];for(let dz=-12;dz<=12;dz++)for(let dx=-12;dx<=12;dx++){for(let yy=y;yy<y+14;yy++)S.set(cx+dx,yy,cz+dz,0);S.set(cx+dx,y-1,cz+dz,B.grass);}
      for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){const m=Math.max(Math.abs(dx),Math.abs(dz));if(m===3)for(let yy=y;yy<y+2;yy++)S.set(cx+dx,yy,cz+dz,(dx+dz)%2?B.cobble:B.woodblk);}
      S.set(cx,y,cz,B.cobble);S.set(cx,y+1,cz,B.cobble);S.set(cx+2,y,cz+2,B.torch);S.set(cx-2,y,cz-2,B.campfire);S.set(cx+4,y,cz,B.spikes);S.set(cx+4,y,cz+1,B.spikes);
      P.x=cx+.5;P.z=cz+.5;P.y=y+2;P.yaw=-Math.PI/2;P.pitch=-.45;G.day=7;G.nextBlood=7;G.tod=21.99;G.god=1;P.flash=true;S.add('rifle',1);P.sel=4;S.updateChunks(P.x,P.z,0,true);}
    if(sc==='blood'){G.day=7;G.nextBlood=7;G.tod=21.99;tp(tc.e.x0-12,tc.z,-Math.PI/2,-.05);P.flash=true;G.god=1;}
  },sc);
  if(sc==='inv'||sc==='map'){await p.waitForTimeout(800);await p.screenshot({path:`shots/sc_${sc}.png`});await p.evaluate(()=>__sg.closeInv());continue;}
  await p.waitForTimeout(sc==='blood'?14000:sc==='fort'?+(process.env.FW||30000):2500);
  await p.screenshot({path:`shots/sc_${sc}.png`});
  console.log(sc,JSON.stringify(await p.evaluate(()=>{const S=__sg;return {fps:S.G.fps.toFixed(1),z:S.Z.filter(e=>!e.dead).length,pf:S.PF.n,tod:S.G.tod.toFixed(2),hp:S.P.hp|0,blood:S.G.blood}})));
}
console.log(errs.slice(0,8).join('\n'));
process.exit(0);
