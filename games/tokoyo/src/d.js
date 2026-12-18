// ============ 進行 ============
const IN={mx:0,my:0,atk:0,roll:0,blk:0,use:0};let drops=[],regrow=new Map(),spawnT=0;
function initRun(){P={x:CX*TS+16,y:CY*TS+16,r:10,hp:30,hpMax:30,st:50,stMax:50,face:0,atkT:0,swing:0,roll:0,rdx:0,rdy:0,blocking:0,blockT:0,inv:0,food:{},stD:0,walk:0,arm:0,wep:'axe',sh:null,combat:0};
  inv={wood:0,stone:0};gear={axe:1};E=[];parts=[];floats=[];projs=[];hazards=[];drops=[];tomb=null;bench=null;beaten=[0,0,0];deaths=0;T=30;won=false;boss=null;lastBio=-1;regrow=new Map();spawnT=3;calcP();state='play'}
function newGame(s){removed=new Set();placed=[];genMap(s);initRun()}
function calcP(){const f=P.food;P.hpMax=30+(f.cooked>0?FOOD.cooked.hp:0);P.stMax=50+(f.berry>0?FOOD.berry.st:0);P.hp=Math.min(P.hp,P.hpMax);P.st=Math.min(P.st,P.stMax);
  P.wep=WEPORD.find(k=>gear[k])||'axe';const a=ARMORD.find(k=>gear[k]);P.arm=a?GEAR[a].arm:0;P.sh=SHORD.find(k=>gear[k])||null}
const fl=(x,y,s,c='#fff')=>floats.push({x,y,s,c,life:1.3});
function addInv(k,n,x,y){inv[k]=(inv[k]||0)+n;sfx.pick();fl(x,y,`+${n} ${RES[k]}`,'#f0e8c8')}
function dropItem(k,n,x,y){drops.push({k,n,x:x+(R()-.5)*16,y:y+(R()-.5)*16,vx:(R()-.5)*80,vy:(R()-.5)*80,t:0})}
// ============ 衝突 ============
function collide(o){const r=o.r,x0=Math.floor((o.x-r)/TS),x1=Math.floor((o.x+r)/TS),y0=Math.floor((o.y-r)/TS),y1=Math.floor((o.y+r)/TS);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(!solidAt(tx,ty))continue;const cx=clamp(o.x,tx*TS,tx*TS+TS),cy=clamp(o.y,ty*TS,ty*TS+TS),dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy);if(d<r){if(d>.01){o.x=cx+dx/d*r;o.y=cy+dy/d*r}else{o.x+=(o.x<tx*TS+16?-1:1)*2}}}}
const armRed=(d,a)=>a<d/2?d-a:d*d/(4*a);
// ============ 自機 ============
function updP(dt){const f=P.food;let ch=false;for(const k in f){f[k]-=dt;if(f[k]<=0){delete f[k];ch=true;onMsg('',FOOD[k].n+'の力が切れた',1.4)}}if(ch)calcP();
  P.inv-=dt;P.atkT-=dt;P.swing-=dt;P.stD-=dt;P.combat-=dt;
  P.hp=Math.min(P.hpMax,P.hp+dt*(Object.keys(f).length?1.4:.35)*(P.combat>0?.3:1));if(P.stD<=0)P.st=Math.min(P.stMax,P.st+dt*(P.blocking?9:24));
  // 転がる
  if(IN.roll){IN.roll=0;if(P.roll<=0&&P.st>=14){P.st-=14;P.stD=.8;P.roll=.32;P.inv=.32;let dx=IN.mx,dy=IN.my,l=Math.hypot(dx,dy);if(l<.1){dx=Math.cos(P.face);dy=Math.sin(P.face);l=1}P.rdx=dx/l;P.rdy=dy/l;sfx.roll()}}
  P.blocking=IN.blk&&P.st>0&&P.roll<=0;if(P.blocking)P.blockT+=dt;else P.blockT=0;
  let sp=110*(P.blocking?.45:1)*(P.swing>0?.5:1);if(P.roll>0){P.roll-=dt;P.x+=P.rdx*300*dt;collide(P);P.y+=P.rdy*300*dt;collide(P)}
  else{const ml=Math.hypot(IN.mx,IN.my);if(ml>.1){const k=Math.min(1,ml);P.x+=IN.mx/ml*k*sp*dt;collide(P);P.y+=IN.my/ml*k*sp*dt;collide(P);P.walk+=k*dt*10;if(P.swing<=0&&!P.blocking)P.face=Math.atan2(IN.my,IN.mx)}}
  P.x=clamp(P.x,TS*1.5,TS*(MW-1.5));P.y=clamp(P.y,TS*1.5,TS*(MH-1.5));
  // 近い敵を向く
  let near=null,nd=TS*3;for(const e of E){const d=Math.hypot(e.x-P.x,e.y-P.y)-e.r;if(d<nd){nd=d;near=e}}if(near&&(P.blocking||P.swing<=0))P.face=Math.atan2(near.y-P.y,near.x-P.x);
  if(IN.atk){IN.atk=0;if(P.atkT<=0&&P.roll<=0&&P.st>=6)swingAt(near)}
  // 拾う
  for(const d of drops){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=.9;d.vy*=.9;const dd=Math.hypot(d.x-P.x,d.y-P.y);if(d.t>.4&&dd<70){d.x+=(P.x-d.x)*dt*8;d.y+=(P.y-d.y)*dt*8}if(d.t>.4&&dd<18){addInv(d.k,d.n,P.x,P.y-20-floats.length%3*12);d.dead=1}}drops=drops.filter(d=>!d.dead);
  if(tomb&&Math.hypot(tomb.x-P.x,tomb.y-P.y)<24){for(const [k,v] of Object.entries(tomb.inv))inv[k]=(inv[k]||0)+v;tomb=null;sfx.craft();onMsg('墓から持ち物を取り戻した','',1.6)}
  const ti=idx(P.x/TS|0,P.y/TS|0);if(blk[ti]===5&&!regrow.has(ti)){regrow.set(ti,T+150);addInv('berry',2,P.x,P.y-20)}
  for(const [i,t] of regrow)if(T>t)regrow.delete(i);
  const b=bioAt(P.x/TS|0,P.y/TS|0);if(b!==lastBio){if(lastBio>=0)onMsg(BIO[b].n,b===1?'木霊と骸骨の森。銅鉱は鶴嘴で掘る':b===2?'沼の屍がうろつく。鉄の泥は鶴嘴で掘る':'鹿と猪の野。始まりの地',2);lastBio=b}}
function swingAt(near){const w=GEAR[P.wep];P.st-=6;P.stD=.6;P.atkT=w.spd;P.swing=.2;sfx.swing();let hit=false;
  for(const e of E){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>w.rng+e.r)continue;let a=Math.atan2(dy,dx)-P.face;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>1.15&&d>e.r+14)continue;
    hitE(e,w.dmg*(e.stag>0?2:1)*(.9+R()*.2),dx/d,dy/d);hit=true}
  if(hit){P.combat=4;return}
  // 木・岩
  const tx=Math.floor((P.x+Math.cos(P.face)*26)/TS),ty=Math.floor((P.y+Math.sin(P.face)*26)/TS);let tg=null;
  const cand=[[tx,ty]];for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)cand.push([(P.x/TS|0)+x,(P.y/TS|0)+y]);
  for(const [x,y] of cand){if(!inMap(x,y))continue;const b=blk[idx(x,y)];if(b&&BK[b].tool&&Math.hypot(x*TS+16-P.x,y*TS+16-P.y)<52){tg=[x,y];break}}
  if(!tg)return;const [x,y]=tg,i=idx(x,y),b=blk[i],K=BK[b];P.face=Math.atan2(y*TS+16-P.y,x*TS+16-P.x);
  if(K.tier>0&&!gear.pick){fl(x*TS+16,y*TS,'鶴嘴が要る','#ff9a8a');sfx.block();return}
  if(x<1||y<1||x>=MW-1||y>=MH-1)return;
  bhp[i]-=K.tool==='pick'&&gear.pick?1.5:1;K.tool==='axe'?sfx.chop():sfx.mine();for(let k=0;k<5;k++)parts.push({x:x*TS+16,y:y*TS+16,vx:(R()-.5)*120,vy:(R()-.5)*120,life:.4,col:K.tool==='axe'?'#8a6a3a':b===3?'#d08a4a':b===4?'#6a6a7a':'#9a9aa0',s:3});
  if(bhp[i]<=0){blk[i]=0;removed.add(i);const X=x*TS+16,Y=y*TS+16;if(b===1){dropItem('wood',3,X,Y);dropItem('wood',1+(R()<.5?1:0),X,Y)}else if(b===6){dropItem('wood',2,X,Y)}else if(b===2){dropItem('stone',3,X,Y)}else if(b===3){dropItem('copper',2,X,Y);dropItem('copper',1,X,Y)}else if(b===4){dropItem('iron',2,X,Y)}}}
function hitE(e,d,nx,ny){d=Math.max(1,d-(ET[e.t].arm||0));e.hp-=d;e.fl=.1;e.aggro=1;if(!e.boss){e.kx=nx*160;e.ky=ny*160;if(e.wind>0&&R()<.3)e.wind=0}sfx.hit();fl(e.x,e.y-e.r,Math.round(d),e.stag>0?'#ffd860':'#fff');
  for(let i=0;i<4;i++)parts.push({x:e.x,y:e.y,vx:(R()-.5)*100+nx*60,vy:(R()-.5)*100+ny*60,life:.35,col:e.boss?'#c8e0ff':'#8a2a2a',s:3});if(e.hp<=0)killE(e)}
function killE(e){if(e.dead)return;e.dead=1;sfx.die();for(const [k,p,n] of ET[e.t].drop)if(R()<p)dropItem(k,n,e.x,e.y);for(let i=0;i<14;i++)parts.push({x:e.x,y:e.y,vx:(R()-.5)*200,vy:(R()-.5)*200,life:.6,col:e.col,s:3});
  if(e.boss){const k=ET[e.t].boss-1;beaten[k]=1;boss=null;sfx.bossdie();shake=12;hazards=[];if(k===0)onMsg('蒼角の主を討った','硬い角を拾い、作業台で「角の鶴嘴」を作れ',3.5);if(k===1)onMsg('老樹の主を討った','沼へ。鉄の泥を掘り、鉄の刀と鎧を',3.5);if(k===2){won=true;state='won';saveGame();onWin()}saveGame()}}
function hurtP(d,src){if(P.inv>0||state!=='play')return;P.combat=4;
  if(P.blocking){const fa=Math.atan2(src.y-P.y,src.x-P.x);let a=fa-P.face;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<1.6){
    if(P.blockT<.26&&src.e){src.e.stag=2.2;src.e.wind=0;sfx.parry();fl(P.x,P.y-24,'弾いた！','#ffd860');P.inv=.2;return}
    const bp=6+(P.sh?GEAR[P.sh].blk:0),ab=Math.min(d,bp);P.st-=ab*1.2;P.stD=.8;d-=ab;sfx.block();if(P.st<0){P.st=0;P.blocking=0;fl(P.x,P.y-24,'崩された','#ff9a8a');d+=ab*.5}if(d<=0)return}}
  d=armRed(d,P.arm);P.hp-=d;P.inv=.4;hurtF=.3;shake=Math.max(shake,5);sfx.pain();if(P.hp<=0)die()}
function die(){deaths++;sfx.death();const keep={};for(const [k,v] of Object.entries(inv))if(v>0)keep[k]=v;if(Object.keys(keep).length)tomb={x:P.x,y:P.y,inv:keep};inv={};
  const s=bench||{x:CX*TS+16,y:CY*TS+16};P.x=s.x;P.y=s.y+28;P.food={};calcP();P.hp=P.hpMax;P.st=P.stMax;P.inv=2;for(const e of E)if(!e.boss)e.dead=1;E=E.filter(e=>!e.dead);projs=[];hazards=[];
  onMsg('倒れた…',(bench?'作業台':'始まりの石')+'で目覚めた。持ち物は墓に残っている',3);saveGame()}
function eat(k){if(!(inv[k]>0))return false;if(P.food[k]>FOOD[k].t*.5){onMsg('',FOOD[k].n+'はまだ腹に残っている',1.2);return false}inv[k]--;P.food[k]=FOOD[k].t;calcP();P.hp=Math.min(P.hpMax,P.hp+15);P.st=P.stMax;sfx.eat();fl(P.x,P.y-24,FOOD[k].n+(FOOD[k].hp?' 体力+'+FOOD[k].hp:' 気力+'+FOOD[k].st),'#ffd8a0');return true}
function quickEat(){if(!eat(!P.food.cooked&&inv.cooked>0?'cooked':!P.food.berry&&inv.berry>0?'berry':inv.cooked>0?'cooked':'berry'))sfx.block()}
// ============ 作る ============
const canPay=c=>Object.entries(c).every(([k,v])=>(inv[k]||0)>=v);const pay=c=>{for(const [k,v] of Object.entries(c))inv[k]-=v};
const nearB=(b,r)=>{const px=P.x/TS|0,py=P.y/TS|0;for(let y=py-r;y<=py+r;y++)for(let x=px-r;x<=px+r;x++)if(inMap(x,y)&&blk[idx(x,y)]===b)return true;return false};
function craftGear(k){const G=GEAR[k];if(gear[k]||!canPay(G.cost))return false;if(!nearB(8,5))return false;pay(G.cost);gear[k]=1;calcP();sfx.craft();onMsg(G.n+'を作った',G.k==='w'?`威力 ${G.dmg}`:G.k==='a'?`守り ${G.arm}`:G.k==='s'?`受け ${G.blk}`:'銅鉱と鉄の泥が掘れる',1.8);saveGame();return true}
function placeSt(k){const S=PLACE[k];if(!canPay(S.cost))return false;const tx=Math.floor((P.x+Math.cos(P.face)*34)/TS),ty=Math.floor((P.y+Math.sin(P.face)*34)/TS);const i=idx(tx,ty);if(!inMap(tx,ty)||blk[i]||Math.hypot(tx*TS+16-P.x,ty*TS+16-P.y)<P.r+14){onMsg('','前に空いた地面が要る',1.2);return false}
  pay(S.cost);blk[i]=S.b;placed.push([i,S.b]);if(k==='bench')bench={x:tx*TS+16,y:ty*TS+16};sfx.craft();onMsg(S.n+'を置いた',S.d,2);saveGame();return true}
function cook(){if(!(inv.meat>0)||!nearB(9,3))return false;inv.meat--;inv.cooked=(inv.cooked||0)+1;sfx.craft();fl(P.x,P.y-24,'焼き肉 +1','#ffb080');return true}
function useNear(){for(const a of altars){if(Math.hypot(a.x*TS+16-P.x,a.y*TS+16-P.y)<TS*1.8){offer(a);return true}}return false}
function offer(a){const k=ALTARS.indexOf(ALTARS.find(q=>q.boss===a.boss));if(beaten[k]){onMsg('','この主はもう討った',1.4);return}if(boss){onMsg('','主がもう来ている',1.2);return}
  if((inv[a.need]||0)<a.n){onMsg(`祭壇: ${RES[a.need]}を${a.n}つ捧げよ`,`今 ${inv[a.need]||0}つ`,2);return}inv[a.need]-=a.n;sfx.boss();sfx.thunder();shake=10;
  boss=spawnE(a.boss,a.x*TS+16+(P.x<a.x*TS?1:-1)*TS*3,a.y*TS+16);boss.aggro=1;onMsg(ET[a.boss].n,'が現れた',2.4)}
// ============ 敵 ============
function spawnE(t,x,y){const b=ET[t];const e={t,x,y,hp:b.hp,hpMax:b.hp,r:b.r,col:b.col,boss:!!b.boss,cd:1+R(),wind:0,act:null,fl:0,stag:0,kx:0,ky:0,ph:R()*TAU,wt:0,wx:0,wy:0,aggro:0,face:0,n:0};E.push(e);return e}
function director(dt){spawnT-=dt;if(spawnT>0)return;spawnT=2.2;const night=T%DAY>DUSK;const cap=night?9:6;if(E.filter(e=>!e.boss).length>=cap)return;
  for(let k=0;k<20;k++){const a=R()*TAU,d=(11+R()*6)*TS,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d,tx=x/TS|0,ty=y/TS|0;if(!inMap(tx,ty)||tx<2||ty<2||tx>MW-3||ty>MH-3||solidAt(tx,ty))continue;const b=bio[idx(tx,ty)];
    if(Math.hypot(tx-CX,ty-CY)<5)continue;if(bench&&Math.hypot(tx*TS-bench.x,ty*TS-bench.y)<TS*5)continue;
    const opts=b===0?(night?['boar','boar','deer']:['deer','deer','boar']):b===1?['kodama','kodama','bones']:['drown','drown','blob'];spawnE(opts[R()*opts.length|0],tx*TS+16,ty*TS+16);return}}
function updE(dt){const night=T%DAY>DUSK;for(const e of E){if(e.dead)continue;const b=ET[e.t];e.fl-=dt;e.cd-=dt;e.stag-=dt;const dx=P.x-e.x,dy=P.y-e.y,dp=Math.hypot(dx,dy)||1;
    if(!e.boss&&dp>TS*24){e.dead=1;continue}
    e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=Math.pow(.01,dt);e.ky*=Math.pow(.01,dt);
    if(e.stag>0){collide(e);continue}
    if(e.boss){updBoss(e,dt,dx,dy,dp);collide(e);continue}
    let vx=0,vy=0,sp=b.sp;
    if(b.flee){if(dp<TS*6||e.aggro){vx=-dx/dp;vy=-dy/dp;sp*=1.6}else{wander(e,dt);vx=e.wx;vy=e.wy}}
    else{const sees=e.aggro||dp<TS*(night?11:8)*(e.t==='boar'?.4:1);if(sees)e.aggro=1;
      if(e.wind>0){e.wind-=dt;if(e.wind<=0){if(e.act==='throw'){const s=230;projs.push({x:e.x,y:e.y,vx:dx/dp*s,vy:dy/dp*s,dmg:b.dmg*.8,r:6,life:2.5,e,col:'#9a9a8a'})}else if(dp<e.r+P.r+22)hurtP(b.dmg,{x:e.x,y:e.y,e});e.cd=1.3;e.act=null}}
      else if(e.aggro){if(b.throw&&dp>TS*3&&dp<TS*7&&e.cd<=0){e.wind=.65;e.act='throw';sfx.wind()}else if(dp<e.r+P.r+14&&e.cd<=0){e.wind=.5;e.act='melee';sfx.wind()}else if(dp>e.r+P.r+8){vx=dx/dp;vy=dy/dp}}
      else{wander(e,dt);vx=e.wx;vy=e.wy}}
    if(vx||vy){e.face=Math.atan2(vy,vx);const ox=e.x,oy=e.y;e.x+=vx*sp*dt;collide(e);e.y+=vy*sp*dt;collide(e);if(Math.hypot(e.x-ox,e.y-oy)<sp*dt*.3){e.ph+=dt*3;e.x+=Math.cos(e.ph)*sp*dt;e.y+=Math.sin(e.ph)*sp*dt;collide(e)}}}
  for(let i=0;i<E.length;i++){const a=E[i];for(let j=i+1;j<E.length;j++){const c=E[j];const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy),m=a.r+c.r;if(d<m&&d>.01){const p=(m-d)*.5,wa=a.boss?.1:1,wc=c.boss?.1:1;a.x-=dx/d*p*wa;a.y-=dy/d*p*wa;c.x+=dx/d*p*wc;c.y+=dy/d*p*wc}}}
  E=E.filter(e=>!e.dead);
  for(const p of projs){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(solidAt(p.x/TS|0,p.y/TS|0))p.life=0;if(Math.hypot(p.x-P.x,p.y-P.y)<p.r+P.r){hurtP(p.dmg,{x:p.x-p.vx*.1,y:p.y-p.vy*.1,e:null});p.life=0}}projs=projs.filter(p=>p.life>0);
  for(const h of hazards){h.t-=dt;if(h.t<=0&&!h.done){h.done=1;if(h.k==='ring'||h.k==='spike'){if(Math.hypot(P.x-h.x,P.y-h.y)<h.r+P.r&&P.roll<=0)hurtP(h.dmg,{x:h.x,y:h.y,e:h.e});shake=Math.max(shake,h.k==='ring'?8:3);for(let i=0;i<10;i++)parts.push({x:h.x+(R()-.5)*h.r,y:h.y+(R()-.5)*h.r,vx:(R()-.5)*80,vy:(R()-.5)*80,life:.4,col:h.col,s:4});h.life=.25}else{h.life=h.dur}}
    if(h.done){h.life-=dt;if(h.k==='cloud'&&Math.hypot(P.x-h.x,P.y-h.y)<h.r){P.hp-=h.dmg*dt*(P.arm>20?.6:1);P.combat=4;if(P.hp<=0)die()}}}hazards=hazards.filter(h=>!h.done||h.life>0)}
function wander(e,dt){e.wt-=dt;if(e.wt<=0){e.wt=2+R()*3;const a=R()*TAU,m=R()<.4?0:.5;e.wx=Math.cos(a)*m;e.wy=Math.sin(a)*m}}
function updBoss(e,dt,dx,dy,dp){const b=ET[e.t],k=b.boss;e.face=Math.atan2(dy,dx);
  if(e.act==='charge'){e.ct-=dt;e.x+=e.cx*(k===3?360:400)*dt;e.y+=e.cy*(k===3?360:400)*dt;if(dp<e.r+P.r+6&&!e.hitC){e.hitC=1;hurtP(b.dmg,{x:e.x,y:e.y,e})}if(e.ct<=0||solidAt(e.x/TS|0,e.y/TS|0)){e.act=null;e.cd=1.4}return}
  if(e.wind>0){e.wind-=dt;if(e.wind<=0)bossAct(e,b,k,dx,dy,dp);return}
  if(e.cd<=0){e.n++;const r=e.n%3;
    if(k===1){if(r===2&&dp<TS*3.5){e.wind=.85;e.act='stomp';hazards.push({k:'ring',x:e.x,y:e.y,r:95,t:.85,dmg:b.dmg*1.2,col:'#a8d0ff',e})}else{e.wind=.7;e.act='charge0'}}
    else if(k===2){if(r===0){e.wind=.6;e.act='roots'}else if(r===1&&E.length<6){e.wind=.8;e.act='summon'}else{e.wind=.7;e.act='slam';hazards.push({k:'ring',x:e.x,y:e.y,r:80,t:.7,dmg:b.dmg,col:'#a08050',e})}}
    else{if(r===0){e.wind=.6;e.act='cloud'}else if(r===1){e.wind=.7;e.act='charge0'}else{e.wind=.6;e.act='sweep';hazards.push({k:'ring',x:e.x,y:e.y,r:100,t:.6,dmg:b.dmg,col:'#c0e070',e})}}
    sfx.wind();return}
  const sp=b.sp*(k===2?1:1);if(dp>e.r+P.r+10){e.x+=dx/dp*sp*dt;e.y+=dy/dp*sp*dt}}
function bossAct(e,b,k,dx,dy,dp){e.cd=k===1?1.2:k===2?1.6:1.1;
  if(e.act==='charge0'){e.act='charge';e.ct=.55;e.cx=dx/dp;e.cy=dy/dp;e.hitC=0;sfx.roll();return}
  if(e.act==='roots'){for(let i=1;i<=7;i++)hazards.push({k:'spike',x:e.x+dx/dp*i*36,y:e.y+dy/dp*i*36,r:22,t:.35+i*.09,dmg:b.dmg*.8,col:'#8a6a3a',e})}
  if(e.act==='summon'){for(let i=0;i<2;i++){const a=R()*TAU;const m=spawnE('kodama',e.x+Math.cos(a)*60,e.y+Math.sin(a)*60);m.aggro=1}}
  if(e.act==='cloud'){for(let i=0;i<3;i++){const a=R()*TAU,r=i?60+R()*60:0;hazards.push({k:'cloud',x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,r:56,t:.8,dur:4,dmg:7,col:'#9ac050'})}}
  e.act=null}
function tick(dt){if(state!=='play')return;T+=dt;updP(dt);if(state!=='play')return;director(dt);updE(dt);bgDanger=boss||E.some(e=>e.aggro&&!ET[e.t].flee&&Math.hypot(e.x-P.x,e.y-P.y)<TS*7)?1:0;
  for(const p of parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92}parts=parts.filter(p=>p.life>0);if(parts.length>400)parts.splice(0,parts.length-400);
  for(const f of floats){f.life-=dt;f.y-=24*dt}floats=floats.filter(f=>f.life>0);shake=Math.max(0,shake-dt*25);hurtF=Math.max(0,hurtF-dt)}
