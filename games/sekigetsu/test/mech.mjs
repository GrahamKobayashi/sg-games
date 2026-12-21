// 仕組みの確認 (描画を止めて step を回す)
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack));p.on('console',m=>{if(m.type()==='error'||m.type()==='log')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{const S=__sg;S.G.noLock=true;S.G.noPause=true;localStorage.clear();S.newGame(1,1,1);});
await p.waitForTimeout(3000);
const T=process.env.T||'tree,fort,pillar';
for(const t of T.split(',')){
const r=await p.evaluate((t)=>{const S=__sg,G=S.G,P=S.P,IN=S.IN,B=S.B;G.state='paused_test';
  const run=(sec,f)=>{const dt=1/30;for(let i=0;i<sec*30;i++){if(f)f(i*dt);S.step(dt);}};
  const look=(x,y,z)=>{const ex=P.x,ey=P.y+1.6,ez=P.z;const dx=x-ex,dy=y-ey,dz=z-ez;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));};
  const out={};
  if(t==='tree'){ // 木を探して切る
    let tr=null;for(let r=3;r<30&&!tr;r++)for(let dz=-r;dz<=r&&!tr;dz++)for(let dx=-r;dx<=r&&!tr;dx++){const x=Math.floor(P.x)+dx,z=Math.floor(P.z)+dz;const y=S.surface(x,z);for(let yy=y-12;yy<y;yy++)if(S.get(x,yy,z)===B.log&&S.get(x,yy-1,z)!==B.log&&S.get(x,yy+3,z)===B.log){tr=[x,yy,z];break;}}
    if(!tr)return {err:'no tree'};
    P.x=tr[0]+2.5;P.z=tr[2]+.5;P.y=S.surface(tr[0]+2,tr[2]);S.add('stoneaxe',1);P.sel=S.P.belt.findIndex(s=>s&&s.id==='stoneaxe');
    const w0=S.count('wood');let logs0=0;for(let y=tr[1];y<tr[1]+10;y++)if(S.get(tr[0],y,tr[2])===B.log)logs0++;
    look(tr[0]+.5,tr[1]+.5,tr[2]+.5);IN.lmb=true;run(25,()=>look(tr[0]+.5,tr[1]+.5,tr[2]+.5));IN.lmb=false;run(.5);
    let logs1=0;for(let y=tr[1];y<tr[1]+10;y++)if(S.get(tr[0],y,tr[2])===B.log)logs1++;
    out.wood=S.count('wood')-w0;out.logs=[logs0,logs1];out.dur=S.held()?S.held().d:null;
  }
  if(t==='fort'){ // 石の壁の囲いに屍
    const tc=S.townCenter();const cx=Math.floor(tc.e.x0-20),cz=Math.floor(tc.z+20);const y=S.surface(cx,cz);
    for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){for(let yy=y;yy<y+5;yy++)S.set(cx+dx,yy,cz+dz,0);S.set(cx+dx,y-1,cz+dz,B.dirt);}
    for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))===3)for(let yy=y;yy<y+3;yy++)S.set(cx+dx,yy,cz+dz,B.cobble);}
    P.x=cx+.5;P.z=cz+.5;P.y=y;G.tod=23;S.Z.length=0;G.god=1;
    for(let i=0;i<10;i++){const a=i/10*6.28,x=cx+Math.cos(a)*14,z=cz+Math.sin(a)*14;const e=S.spawnZ('walker',x,S.surface(x,z),z);e.aware=true;e.st='chase';}
    S.computeField(P.x,P.y,P.z);out.field=S.PF.n;
    run(40);
    let dm=0,br=0;for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(Math.max(Math.abs(dx),Math.abs(dz))===3)for(let yy=y;yy<y+3;yy++){const i=S.idx(cx+dx,yy,cz+dz);if(S.get(cx+dx,yy,cz+dz)!==B.cobble)br++;else if(S.WD.dmg.get(i))dm++;}
    out.damaged=dm;out.broken=br;out.near=S.Z.filter(e=>!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<5).length;out.alive=S.Z.filter(e=>!e.dead).length;out.hp=P.hp;
    run(120);
    br=0;for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(Math.max(Math.abs(dx),Math.abs(dz))===3)for(let yy=y;yy<y+3;yy++)if(S.get(cx+dx,yy,cz+dz)!==B.cobble)br++;
    out.broken2=br;out.inside=S.Z.filter(e=>!e.dead&&Math.abs(e.x-cx-.5)<2.6&&Math.abs(e.z-cz-.5)<2.6).length;G.god=0;
  }
  if(t==='build'){
    const tc=S.townCenter();const cx=Math.floor(tc.e.x0-30),cz=Math.floor(tc.z-20);const y=S.surface(cx,cz);P.x=cx+.5;P.z=cz+.5;P.y=y;
    for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){for(let yy=y;yy<y+8;yy++)S.set(cx+dx,yy,cz+dz,0);S.set(cx+dx,y-1,cz+dz,B.dirt);}
    P.belt=new Array(9).fill(null);S.add('frame',5);S.add('hammer',1);S.add('wood',20);S.add('door',1);
    P.sel=0;look(cx+2.5,y-.5,cz+.5);const t0=S.get(cx+2,y,cz);IN.rmbP=true;S.step(1/30);IN.rmbP=false;out.placed=S.BL[S.get(cx+2,y,cz)].n+' (was '+S.BL[t0].n+')';
    P.sel=P.belt.findIndex(s=>s&&s.id==='hammer');look(cx+2.5,y+.5,cz+.5);IN.lmb=true;run(3,()=>look(cx+2.5,y+.5,cz+.5));IN.lmb=false;run(.3);out.upg=S.BL[S.get(cx+2,y,cz)].n;out.wood=S.count('wood');
    // 扉
    run(1);P.sel=P.belt.findIndex(s=>s&&s.id==='door');look(cx+.5,y-.5,cz+2.5);IN.rmbP=true;S.step(1/30);IN.rmbP=false;out.dbg=JSON.stringify({sel:P.sel,h:S.held(),cd:S.ACT.cd,ui:G.uiOpen});out.door=[S.get(cx,y,cz+2),S.get(cx,y+1,cz+2)].map(i=>S.BL[i].n).join('+');
    look(cx+.5,y+1,cz+2.5);IN.pressed.KeyE=true;S.step(1/30);IN.pressed={};out.open=(S.WD.m[S.idx(cx,y,cz+2)]&2)?'open':'closed';
  }
  if(t==='pillar'){ // 柱の上
    const tc=S.townCenter();const cx=Math.floor(tc.e.x0-30),cz=Math.floor(tc.z-20);const y=S.surface(cx,cz);
    for(let yy=y;yy<y+4;yy++)S.set(cx,yy,cz,B.woodblk);
    P.x=cx+.5;P.z=cz+.5;P.y=y+4;P.vy=0;G.tod=23;S.Z.length=0;G.god=1;
    for(let i=0;i<4;i++){const x=cx+6+i,z=cz+3;const e=S.spawnZ('walker',x,S.surface(x,z),z);e.aware=true;e.st='chase';}
    const y0=P.y;run(60);out.pillar=[0,1,2,3].map(k=>S.get(cx,y+k,cz));out.py=[y0,P.y.toFixed(1)];G.god=0;
  }
  G.state='play';return out;},t);
console.log(t,JSON.stringify(r));
}
console.log(errs.slice(0,10).join('\n'));
process.exit(0);
