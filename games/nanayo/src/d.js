// ============ 進行 ============
const IN={mx:0,my:0,act:0,tap:null};let buildOn=false,bsel=4;
function newRun(d){daily=d;genMap(d?today()*7+3:(R()*1e9|0));P={x:31*TS,y:31*TS,r:10,hp:100,food:100,face:0,cd:0,inv:0,actT:0,actP:0,actTg:null,walk:0,wepK:'blade'};
  inv={wood:4,stone:0,iron:0,ammo:0,food:1,band:1};weps={blade:1};Z=[];bul=[];parts=[];floats=[];corpses=[];T=0;day=1;isNight=false;kills=0;built=0;spawnT=2;hordeLeft=0;flowT=0;shake=0;hurtF=0;endWhy='';won=false;buildOn=false;
  flow();state='play';onMsg('第一日','昼のうちに漁り、備えろ。七日目の夜、群れが来る。',3)}
const fl=(x,y,s,c='#fff')=>floats.push({x,y,s,c,life:1.2});
function addInv(k,n,x,y){inv[k]=(inv[k]||0)+n;fl(x,y,`+${n} ${RES[k]}`,k==='ammo'?'#ffd870':k==='food'?'#ffb080':k==='band'?'#ff9aa0':'#e8f0d8')}
// ============ 衝突 ============
function collide(o,ax){const r=o.r,x0=Math.floor((o.x-r)/TS),x1=Math.floor((o.x+r)/TS),y0=Math.floor((o.y-r)/TS),y1=Math.floor((o.y+r)/TS);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(!solidAt(tx,ty))continue;const cx=clamp(o.x,tx*TS,tx*TS+TS),cy=clamp(o.y,ty*TS,ty*TS+TS),dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy);
    if(d<r){if(d>0.001){o.x=cx+dx/d*r;o.y=cy+dy/d*r}else if(ax==='x')o.x+=o.x<tx*TS+TS/2?-1:1;else o.y+=o.y<ty*TS+TS/2?-1:1}}}
// 自分で建てた壁は弾が越える（上から撃つ）
const shotBlk=(x,y)=>{if(!inMap(x,y))return true;const b=blk[idx(x,y)];return b===1||b===2||b===3};
function los(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/10);for(let i=1;i<n;i++){const t=i/n,tx=Math.floor(lerp(x0,x1,t)/TS),ty=Math.floor(lerp(y0,y1,t)/TS);if(shotBlk(tx,ty))return false}return true}
// ============ 自機 ============
function curWep(){for(const k of WORDER)if(weps[k]&&inv.ammo>0)return k;return'blade'}
function updP(dt){P.inv-=dt;P.cd-=dt;P.food=Math.max(0,P.food-dt*100/280);if(P.food<=0)hurtP(dt*1.6,true);else if(P.food>45&&P.hp<100)P.hp=Math.min(100,P.hp+dt*.45);
  const ml=Math.hypot(IN.mx,IN.my);const sp=120;if(ml>.1){const k=Math.min(1,ml);P.x+=IN.mx/ml*k*sp*dt;collide(P,'x');P.y+=IN.my/ml*k*sp*dt;collide(P,'y');P.walk+=k*dt*10;if(!P.tgt)P.face=Math.atan2(IN.my,IN.mx)}
  P.x=clamp(P.x,TS*2,TS*(MW-2));P.y=clamp(P.y,TS*2,TS*(MH-2));
  // 攻撃
  const wk=curWep(),w=WEP[wk];P.wepK=wk;let tg=null,bd=w.rng+(w.melee?14:0);for(const z of Z){const d=Math.hypot(z.x-P.x,z.y-P.y)-z.r;if(d<bd&&(w.melee||los(P.x,P.y,z.x,z.y))){bd=d;tg=z}}
  P.tgt=tg;if(tg){P.face=Math.atan2(tg.y-P.y,tg.x-P.x);if(P.cd<=0){P.cd=1/w.rate;attack(wk,w,tg)}}
  // 作業
  if(IN.act&&!tg){const t=actTarget();if(t!==P.actTg){P.actTg=t;P.actP=0;P.actT=0}if(t){P.face=Math.atan2(t.y*TS+16-P.y,t.x*TS+16-P.x);
      if(t.c){t.c.prog+=dt/1.1;if(t.c.prog>=1){t.c.done=1;loot(t.c);P.actTg=null}}
      else{P.actT-=dt;if(P.actT<=0){P.actT=.42;const i=idx(t.x,t.y),b=blk[i];bhp[i]--;b===1?sfx.chop():sfx.rock();for(let k=0;k<5;k++)parts.push({x:t.x*TS+16,y:t.y*TS+16,vx:(R()-.5)*120,vy:(R()-.5)*120,life:.4,col:b===1?'#8a6a3a':'#9a9aa0',s:3});
        if(bhp[i]<=0){blk[i]=0;if(b===1)addInv('wood',3+(R()*2|0),t.x*TS+16,t.y*TS);else{addInv('stone',3,t.x*TS+16,t.y*TS);addInv('iron',1+(R()<.4?1:0),t.x*TS+16,t.y*TS-14)}P.actTg=null;flowT=0}}}}}
  else{P.actTg=null}}
function actTarget(){const px=P.x/TS|0,py=P.y/TS|0;let best=null,bd=1e9;
  for(const c of crates){if(c.done)continue;const d=Math.hypot(c.x*TS+16-P.x,c.y*TS+16-P.y);if(d<52&&d<bd){bd=d;best={x:c.x,y:c.y,c}}}if(best)return best;
  for(let y=py-1;y<=py+1;y++)for(let x=px-1;x<=px+1;x++){if(!inMap(x,y))continue;const b=blk[idx(x,y)];if(b!==1&&b!==2)continue;if(x<2||y<2||x>=MW-2||y>=MH-2)continue;const d=Math.hypot(x*TS+16-P.x,y*TS+16-P.y);if(d<54&&d<bd){bd=d;best={x,y}}}return best}
function loot(c){sfx.loot();const n=1+(R()<.45?1:0);const X=c.x*TS+16,Y=c.y*TS;for(let k=0;k<n;k++){const r=R(),y=Y-k*16;
  if(r<.27)addInv('food',1,X,y);else if(r<.53)addInv('ammo',6+(R()*7|0),X,y);else if(r<.71)addInv('iron',2+(R()*3|0),X,y);else if(r<.85)addInv('band',1,X,y);else if(r<.91)addInv('wood',3,X,y);
  else{const w=!weps.pistol?'pistol':!weps.shotgun&&(R()<.5||weps.rifle)?'shotgun':!weps.rifle?'rifle':null;if(w){weps[w]=1;addInv('ammo',8,X,y-14);fl(X,y,`${WEP[w].n}を拾った`,'#ffd870');onMsg(WEP[w].n+'を拾った',w==='pistol'?'弾があれば勝手に撃つ。弾は棚や鉄屑から':'弾があれば強い銃から使う',2.2)}else addInv('ammo',12,X,y)}}}
function attack(k,w,tg){if(w.melee){sfx.swing();for(const z of Z){const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<w.rng+z.r+6){let a=Math.atan2(z.y-P.y,z.x-P.x)-P.face;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<1.1)hitZ(z,w.dmg,Math.cos(P.face)*90,Math.sin(P.face)*90)}}
    parts.push({x:P.x+Math.cos(P.face)*24,y:P.y+Math.sin(P.face)*24,vx:0,vy:0,life:.15,arc:P.face,col:'#e8f0ff',s:0});return}
  inv.ammo--;sfx[w.snd]();shake=Math.max(shake,k==='pistol'?1.5:3.5);const n=w.pel||1;
  for(let i=0;i<n;i++){const a=P.face+(w.spr?(R()-.5)*w.spr:(R()-.5)*.04),cx=Math.cos(a),cy=Math.sin(a);let hits=[];for(const z of Z){const dx=z.x-P.x,dy=z.y-P.y,t=dx*cx+dy*cy;if(t<0||t>w.rng)continue;if(Math.abs(dx*cy-dy*cx)<z.r+2)hits.push([t,z])}
    hits.sort((a,b)=>a[0]-b[0]);let end=w.rng;// 壁で止まる
    for(let s=12;s<w.rng;s+=10){if(shotBlk(Math.floor((P.x+cx*s)/TS),Math.floor((P.y+cy*s)/TS))){end=s;break}}
    let m=0;for(const [t,z] of hits){if(t>end)break;hitZ(z,w.dmg*(1-t/w.rng*.3),cx*140,cy*140);m++;if(m>=(w.prc||1)){end=t;break}}
    bul.push({x0:P.x+cx*14,y0:P.y+cy*14,x1:P.x+cx*end,y1:P.y+cy*end,life:.06})}
  parts.push({x:P.x+Math.cos(P.face)*16,y:P.y+Math.sin(P.face)*16,vx:0,vy:0,life:.05,col:'#ffe0a0',s:9})}
function hitZ(z,d,kx,ky){z.hp-=d;z.fl=.08;z.kx=(z.kx||0)+kx*(z.t==='tank'?.2:1);z.ky=(z.ky||0)+ky*(z.t==='tank'?.2:1);sfx.zhit();for(let i=0;i<3;i++)parts.push({x:z.x,y:z.y,vx:(R()-.5)*80+kx*.3,vy:(R()-.5)*80+ky*.3,life:.35,col:'#5a2020',s:3});if(z.hp<=0)killZ(z)}
function killZ(z){if(z.dead)return;z.dead=1;kills++;sfx.zdie();corpses.push({x:z.x,y:z.y,a:R()*TAU,r:z.r,life:20});if(corpses.length>80)corpses.shift();
  const r=R();if(r<.12)addInv('ammo',2+(R()*3|0),z.x,z.y);else if(r<.22)addInv('iron',1,z.x,z.y);else if(r<.22)addInv('food',1,z.x,z.y);if(z.t==='tank'){addInv('iron',3,z.x,z.y-14);addInv('ammo',6,z.x,z.y-28)}}
function hurtP(d,starve){if(P.inv>0&&!starve)return;P.hp-=d;if(!starve){P.inv=.35;hurtF=.3;shake=Math.max(shake,5);sfx.pain()}if(P.hp<=0&&state==='play'){P.hp=0;state='over';endWhy=starve?'starve':'dead';sfx.die();onEnd(false)}}
function useItem(k){if(state!=='play')return;if(k==='food'){if(inv.food>0&&P.food<95){inv.food--;P.food=Math.min(100,P.food+45);P.hp=Math.min(100,P.hp+5);sfx.eat();fl(P.x,P.y-20,'満腹 +45','#ffb080')}}
  else if(k==='band'){if(inv.band>0&&P.hp<100){inv.band--;P.hp=Math.min(100,P.hp+40);sfx.eat();fl(P.x,P.y-20,'体力 +40','#ff9aa0')}}}
// ============ 建てる ============
const canPay=c=>Object.entries(c).every(([k,v])=>(inv[k]||0)>=v);const pay=c=>{for(const [k,v] of Object.entries(c))inv[k]-=v};
function buildAt(tx,ty){if(!inMap(tx,ty))return'';const d=Math.hypot(tx*TS+16-P.x,ty*TS+16-P.y);if(d>TS*4.2)return'遠すぎる';const i=idx(tx,ty),b=blk[i];
  if(b===4||b===5||b===6){const mx=BK[b].hp;if(bhp[i]>=mx)return'';const c=b===5?{stone:1}:{wood:1};if(!canPay(c))return'直す材料が無い';pay(c);bhp[i]=mx;sfx.build();fl(tx*TS+16,ty*TS,'直した','#c8f0a0');return'ok'}
  if(b)return'塞がっている';if(crates.some(c=>c.x===tx&&c.y===ty&&!c.done))return'棚がある';
  const it=BUILD.find(q=>q.id===bsel);if(!canPay(it.cost))return'材料が足りない';
  if(bsel!==6){if(Math.hypot(tx*TS+16-P.x,ty*TS+16-P.y)<P.r+18)return'自分の上には建てられない';if(Z.some(z=>Math.hypot(tx*TS+16-z.x,ty*TS+16-z.y)<z.r+16))return'屍がいる'}
  pay(it.cost);built++;blk[i]=bsel;bhp[i]=BK[bsel].hp;sfx.build();flowT=0;for(let k=0;k<6;k++)parts.push({x:tx*TS+16,y:ty*TS+16,vx:(R()-.5)*100,vy:(R()-.5)*100,life:.3,col:'#c8a878',s:3});return'ok'}
function craftAmmo(){const c=BUILD[3].cost;if(!canPay(c))return false;pay(c);inv.ammo+=10;sfx.build();fl(P.x,P.y-20,'+10 弾','#ffd870');return true}
// ============ 屍 ============
function spawnZ(t){const dmul=1+(day-1)*.12;for(let k=0;k<40;k++){const a=R()*TAU,d=(13+R()*10)*TS,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d,tx=x/TS|0,ty=y/TS|0;if(!inMap(tx,ty)||tx<2||ty<2||tx>=MW-2||ty>=MH-2||solidAt(tx,ty))continue;
    const b=ZT[t];Z.push({t,x:tx*TS+16,y:ty*TS+16,hp:b.hp*dmul,hpMax:b.hp*dmul,r:b.r,dmg:b.dmg*(1+(day-1)*.06),wd:b.wd,cd:0,wind:0,fl:0,ph:R()*TAU,wx:0,wy:0,wt:0,kx:0,ky:0});return}}
function director(dt){spawnT-=dt;if(spawnT>0)return;const tod=T%DAYLEN;
  const target=isNight?Math.min(26,Math.round(3+day*2.6)):Math.min(7,1+day);spawnT=isNight?1.4:3;
  if(day===7&&isNight&&hordeLeft>0){hordeLeft--;spawnT=.55;const r=R();spawnZ(r<.09?'tank':r<.4?'run':'walk');return}
  if(Z.length>=target)return;const r=R();const runP=isNight?.06+day*.035:.03,tankP=isNight&&day>=4?.03*(day-3):0;spawnZ(r<tankP?'tank':r<tankP+runP?'run':'walk')}
const N8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function updZ(dt){for(const z of Z){if(z.dead)continue;z.fl-=dt;z.cd-=dt;const b=ZT[z.t];let sp=isNight?b.nsp:b.sp;const tx=z.x/TS|0,ty=z.y/TS|0,ti=idx(tx,ty);
    if(blk[ti]===6){z.hp-=22*dt;bhp[ti]-=5*dt;sp*=.5;if(R()<dt*6)parts.push({x:z.x,y:z.y,vx:(R()-.5)*50,vy:(R()-.5)*50,life:.3,col:'#6a1a1a',s:2});if(bhp[ti]<=0){blk[ti]=0;flowT=0;sfx.wallbrk()}if(z.hp<=0){killZ(z);continue}}
    const dx=P.x-z.x,dy=P.y-z.y,dp=Math.hypot(dx,dy);
    if(z.wind>0){z.wind-=dt;if(z.wind<=0){if(dp<z.r+P.r+16)hurtP(z.dmg);z.cd=.9}z.x+=z.kx*dt;z.y+=z.ky*dt;z.kx*=.85;z.ky*=.85;continue}
    if(dp<z.r+P.r+6&&z.cd<=0){z.wind=.45;continue}
    let vx=0,vy=0;const aware=isNight||dp<TS*9;
    if(aware&&dp<TS*3&&los(z.x,z.y,P.x,P.y)){vx=dx/dp;vy=dy/dp}
    else if(aware&&dist[ti]<1e8){let best=null,bv=dist[ti];for(const [ox,oy] of N8){const nx=tx+ox,ny=ty+oy;if(!inMap(nx,ny))continue;if(ox&&oy&&(solidAt(tx+ox,ty)||solidAt(tx,ty+oy)))continue;const v=dist[idx(nx,ny)]+(ox&&oy?.4:0);if(v<bv){bv=v;best=[nx,ny]}}
      if(best){const bi=idx(best[0],best[1]),bb=blk[bi];if(bb>=3&&bb<=5){// 壁を叩く
          const ax=best[0]*TS+16-z.x,ay=best[1]*TS+16-z.y,al=Math.hypot(ax,ay);if(al>TS*.5+z.r){vx=ax/al;vy=ay/al}else{bhp[bi]-=z.wd*dt;if(R()<dt*2){sfx.wallhit();parts.push({x:best[0]*TS+16-ax*.4,y:best[1]*TS+16-ay*.4,vx:(R()-.5)*60,vy:(R()-.5)*60,life:.3,col:'#a08060',s:3})}if(bhp[bi]<=0){blk[bi]=0;sfx.wallbrk();flowT=0;for(let k=0;k<10;k++)parts.push({x:best[0]*TS+16,y:best[1]*TS+16,vx:(R()-.5)*160,vy:(R()-.5)*160,life:.5,col:'#8a6a4a',s:4})}}}
        else{const ax=best[0]*TS+16-z.x,ay=best[1]*TS+16-z.y,al=Math.hypot(ax,ay)||1;vx=ax/al;vy=ay/al}}}
    else{z.wt-=dt;if(z.wt<=0){z.wt=2+R()*3;const a=R()*TAU;z.wx=Math.cos(a)*.4;z.wy=Math.sin(a)*.4}vx=z.wx;vy=z.wy}
    z.x+=(vx*sp+z.kx)*dt;collide(z,'x');z.y+=(vy*sp+z.ky)*dt;collide(z,'y');z.kx*=Math.pow(.02,dt);z.ky*=Math.pow(.02,dt);if(vx||vy)z.face=Math.atan2(vy,vx);
    if(dp<TS*8&&R()<dt*.15)sfx.groan()}
  // 押し合い
  for(let i=0;i<Z.length;i++){const a=Z[i];for(let j=i+1;j<Z.length;j++){const b=Z[j];const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;if(d<m&&d>.01){const p=(m-d)*.5;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p}}}
  Z=Z.filter(z=>!z.dead)}
// ============ 一日 ============
function tick(dt){if(state!=='play')return;T+=dt;const nd=Math.floor(T/DAYLEN)+1,tod=T%DAYLEN,nn=tod>=NIGHT0;
  if(nd!==day){day=nd;if(day>7){won=true;state='over';endWhy='win';sfx.dawn();onEnd(true);return}sfx.dawn();onMsg(`第${KN[day]}日`,day===7?'今夜、群れが来る。壁を固めろ':`血の夜まであと${7-day}日`,2.6);for(const z of Z)if(R()<.5)z.dead=1}
  if(nn!==isNight){isNight=nn;if(nn){if(day===7){hordeLeft=62;sfx.horde();onMsg('七日目の夜','群れが来る。夜明けまで生き延びろ',3)}else{sfx.dusk();onMsg('夜が来る','屍は速く、多くなる',2)}}}
  bgNight=isNight?(day===7?2:1):0;
  flowT-=dt;if(flowT<=0){flowT=.45;flow()}
  updP(dt);if(state!=='play')return;updZ(dt);director(dt);
  for(const p of parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92}parts=parts.filter(p=>p.life>0);
  for(const f of floats){f.life-=dt;f.y-=24*dt}floats=floats.filter(f=>f.life>0);for(const b of bul)b.life-=dt;bul=bul.filter(b=>b.life>0);
  for(const c of corpses)c.life-=dt;corpses=corpses.filter(c=>c.life>0);shake=Math.max(0,shake-dt*25);hurtF=Math.max(0,hurtF-dt)}
const KN=['〇','一','二','三','四','五','六','七','八'];
