// ============ 進行 ============
const G=1750,IN={l:0,r:0,jh:0,jq:0,rq:0,nq:0,down:0};
function newRun(d){daily=d;seed=d?today():(R()*1e9|0);stage=0;T=0;gold=0;kills=0;inv={};invOrder=[];won=false;endWhy='';dLvl=0;
  P={x:0,y:0,vx:0,vy:0,face:1,gr:false,jl:0,coyote:0,hp:100,hpMax:100,sh:0,shMax:0,noHit:9,roll:0,rollDir:1,rollCd:0,nadeCd:0,fireT:0,inv:0,aim:0,tgt:null,dblT:-1,drop:0,plat:null,run:0,dead:false};
  calcST();P.hp=P.hpMax;startStage();state='play'}
function startStage(){const st=genMap();P.x=st;P.y=groundY(st);P.vx=P.vy=0;P.face=st<WW/2?1:-1;P.inv=1.5;
  enemies=[];shots=[];eshots=[];tracers=[];parts=[];nums=[];waves=[];bolts=[];LAT=[];credits=12;evt=0;boss=null;stT=0;spawnCd=2.5;
  camX=P.x;camY=P.y-120;onPop(`第${NUMK[stage]}の地`,STAGES[stage].n+(stage===4?'　最後の地':''),2.2)}
let spawnCd=0;
// ============ 自機 ============
function jump(){if(P.gr||P.coyote>0){P.vy=-660;P.gr=false;P.coyote=0;P.jl=ST.jumps-1;P.plat=null;sfx.jump();return true}
  if(P.jl>0){P.jl--;P.vy=-610;sfx.jump();for(let i=0;i<8;i++)parts.push({x:P.x,y:P.y,vx:(R()-.5)*160,vy:R()*80,life:.35,max:.35,col:'#cfd8ff',s:2.5,g:0});return true}return false}
function updP(dt){const s=ST;P.inv-=dt;P.rollCd-=dt;P.nadeCd-=dt;P.noHit+=dt;P.drop-=dt;P.coyote-=dt;
  P.hp=Math.min(P.hpMax,P.hp+s.reg*dt);if(P.shMax>0&&P.noHit>4)P.sh=Math.min(P.shMax,P.sh+P.shMax*dt*.5);
  const dir=(IN.r?1:0)-(IN.l?1:0);
  if(IN.rq>0){IN.rq-=dt;if(P.rollCd<=0&&P.roll<=0){P.roll=.32;P.rollDir=dir||P.face;P.rollCd=2.6;IN.rq=0;sfx.roll()}}
  if(P.roll>0){P.roll-=dt;P.vx=P.rollDir*520}else{P.vx=lerp(P.vx,dir*s.sp,1-Math.exp(-dt*(P.gr?16:8)));if(dir)P.face=dir}
  if(IN.jq>0){IN.jq-=dt;if(jump())IN.jq=0}
  if(!IN.jh&&P.vy<-260)P.vy=lerp(P.vy,-260,1-Math.exp(-dt*14));
  if(IN.down&&P.gr&&P.plat){P.drop=.25;P.gr=false;P.plat=null}
  P.x=clamp(P.x+P.vx*dt,14,WW-14);P.run+=Math.abs(P.vx)*dt;
  const wasGr=P.gr;P.vy=Math.min(P.vy+G*dt,1300);let ny=P.y+P.vy*dt;
  if(wasGr&&P.vy>=0){const p=P.plat;if(p&&P.x>=p.x0-6&&P.x<=p.x1+6)ny=p.y;else if(!p){const gy=groundY(P.x);if(gy-P.y<16)ny=Math.max(ny,gy)}}
  let land=P.vy>=0?landOn(P.x,P.y,ny,8,P.drop>0):null;
  if(land!==null&&ny>=land){if(!wasGr&&P.vy>500)for(let i=0;i<6;i++)parts.push({x:P.x,y:land,vx:(R()-.5)*120,vy:-R()*60,life:.3,max:.3,col:'#8890b0',s:2,g:200});
    P.y=land;P.vy=0;P.gr=true;P.jl=ST.jumps-1;const pp=onPlat(P.x,land);P.plat=pp&&land<groundY(P.x)-1?pp:null}
  else{P.y=ny;if(wasGr)P.coyote=.1;P.gr=false;P.plat=null}
  const gy=groundY(P.x);if(P.y>gy){P.y=gy;P.vy=Math.min(P.vy,0)}
  // 射撃
  P.fireT-=dt;const tg=nearest(P.x,P.y-20,600,1);P.tgt=tg;
  if(tg){P.aim=Math.atan2(tg.y-(P.y-20),tg.x-P.x);if(!dir&&P.roll<=0)P.face=tg.x<P.x?-1:1}
  if(tg&&P.fireT<=0&&P.roll<=0){P.fireT=1/s.fr;fire(P.aim);if(s.dbl)P.dblT=.07}
  if(P.dblT>0){P.dblT-=dt;if(P.dblT<=0&&P.tgt){for(let i=0;i<s.dbl;i++)fire(P.aim+(R()-.5)*.08)}}
  if(IN.nq>0){IN.nq-=dt;if(P.nadeCd<=0){IN.nq=0;P.nadeCd=5;sfx.nade();let vx=P.face*320,vy=-420;if(tg){vx=clamp((tg.x-P.x)/.75,-460,460);vy=-380+Math.min(0,(tg.y-P.y))*.6}
    shots.push({k:'nade',x:P.x,y:P.y-24,vx,vy,t:0})}}}
function nearest(x,y,rng,pb){let b=null,bd=rng;for(const e of enemies){if(e.dead)continue;let d=Math.hypot(e.x-x,e.y-y);if(d>rng)continue;if(pb&&e.boss)d-=260;if(d<bd){bd=d;b=e}}return b}
function fire(a){a+=(R()-.5)*.03;const gx=P.x+Math.cos(a)*14,gy=P.y-20+Math.sin(a)*14,cx=Math.cos(a),cy=Math.sin(a);
  const hits=[];for(const e of enemies){if(e.dead)continue;const dx=e.x-gx,dy=e.y-gy,t=dx*cx+dy*cy;if(t<0||t>640)continue;const pd=Math.abs(dx*cy-dy*cx);if(pd<e.r+4)hits.push([t,e])}
  hits.sort((a,b)=>a[0]-b[0]);const n=Math.min(hits.length,1+ST.prc);let end=640;
  for(let i=0;i<n;i++){hitE(hits[i][1],ST.dmg,'gun');end=hits[i][0]}
  tracers.push({x0:gx,y0:gy,x1:gx+cx*end,y1:gy+cy*end,life:.07});sfx.gun()}
function hitE(e,d,src){if(e.dead)return;let crit=false;if(src==='gun'&&R()<ST.crit){d*=2;crit=true;sfx.crit()}
  e.hp-=d;e.fl=.07;nums.push({x:e.x+(R()-.5)*10,y:e.y-e.r,v:Math.round(d),life:.6,crit});if(src==='gun'){sfx.hit();
    if(ST.leech)P.hp=Math.min(P.hpMax,P.hp+ST.leech);
    if(R()<ST.msl){shots.push({k:'msl',x:P.x,y:P.y-26,vx:(R()-.5)*200,vy:-260,tgt:e,dmg:ST.dmg*3,t:0});sfx.msl()}
    if(R()<ST.zap){sfx.zap();let from=e;const done=new Set([e]);for(let i=0;i<3;i++){let b=null,bd=200*200;for(const o of enemies){if(o.dead||done.has(o))continue;const dd=(o.x-from.x)**2+(o.y-from.y)**2;if(dd<bd){bd=dd;b=o}}if(!b)break;done.add(b);bolts.push({x0:from.x,y0:from.y,x1:b.x,y1:b.y,life:.18});hitE(b,ST.dmg*.9,'zap');from=b}}
    if(ST.ice)e.slow=Math.max(e.slow||0,.6+.4*ST.ice);
    if(ST.fire){e.burn=3;e.burnD=ST.dmg*.5*ST.fire}}
  if(e.hp<=0)killE(e)}
function killE(e){if(e.dead)return;e.dead=true;kills++;sfx.kill();const v=e.gold;gold+=v;
  for(let i=0;i<12+(e.boss?40:0);i++)parts.push({x:e.x,y:e.y,vx:(R()-.5)*(e.boss?500:260),vy:(R()-.8)*(e.boss?500:260),life:.5+R()*.4,max:.9,col:R()<.5?e.col:'#1a1420',s:2+R()*3,g:500});
  for(let i=0;i<Math.min(8,2+v/8);i++)parts.push({x:e.x,y:e.y,vx:(R()-.5)*120,vy:-120-R()*120,life:.7,max:.7,col:'#ffd870',s:2.5,g:600,coin:1});
  if(ST.boom)explode(e.x,e.y,55+18*ST.boom,ST.dmg*(1.4+.7*(ST.boom-1)),false);
  if(e.boss){boss=null;shake=14;sfx.boom();const it=rollItem(false,true);later(.6,()=>give(it));onPop('烽火の主を討った',evt&&beacon.lit<1?'あとは火が満ちるまで耐えろ':'',1.8)}}
function explode(x,y,rad,d,mine){sfx.boom();shake=Math.max(shake,mine?8:4);for(let i=0;i<18;i++){const a=R()*TAU,s=R()*rad*3;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.35+R()*.25,max:.6,col:R()<.5?'#ffb050':'#ff6030',s:3+R()*4,g:0})}
  parts.push({x,y,vx:0,vy:0,life:.25,max:.25,ring:rad,col:'#ffd8a0',g:0});
  for(const e of enemies)if(!e.dead&&Math.hypot(e.x-x,e.y-y)<rad+e.r)hitE(e,d,'boom')}
const dmgLog={};function hurtP(d,src="?"){if(P.inv>0||P.roll>0||P.dead)return;dmgLog[src]=(dmgLog[src]||0)+d;P.noHit=0;if(P.sh>0){const a=Math.min(P.sh,d);P.sh-=a;d-=a}P.hp-=d;P.inv=.45;shake=Math.max(shake,6);flash=.25;sfx.pain();
  if(P.hp<=0){if(inv.life>0){inv.life--;if(!inv.life)invOrder=invOrder.filter(i=>i!=='life');P.hp=P.hpMax*.6;P.inv=2.5;onPop('身代わり地蔵が砕けた','もう一度立ち上がる',1.8);sfx.item(2);
      for(const e of enemies)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<260&&!e.boss)hitE(e,9999,'boom')}
    else{P.dead=true;P.hp=0;endWhy='dead';sfx.die();for(let i=0;i<30;i++)parts.push({x:P.x,y:P.y-15,vx:(R()-.5)*300,vy:-R()*300,life:1,max:1,col:'#ff9a40',s:3,g:600});state='over';onEnd(false)}}}
function give(it){inv[it.id]=(inv[it.id]||0)+1;if(!invOrder.includes(it.id))invOrder.push(it.id);calcST();sfx.item(it.r);onPop(`<span style="color:${RAR[it.r]}">${it.k}</span> ${it.n}${inv[it.id]>1?' ×'+inv[it.id]:''}`,it.d,2);
  for(let i=0;i<20;i++){const a=i/20*TAU;parts.push({x:P.x,y:P.y-20,vx:Math.cos(a)*200,vy:Math.sin(a)*200,life:.5,max:.5,col:RAR[it.r],s:3,g:0})}}
// ============ 敵 ============
function spawn(t,x,y,elite){const b=EN[t],hm=1+(coef-1)*.85,dm=1+(coef-1)*.3;
  const e={t,kind:b.kind,x,y,vx:0,vy:0,r:b.r*(elite?1.3:1),hp:b.hp*hm*(elite?3.5:1),sp:b.sp,dmg:b.dmg*dm*(elite?1.6:1),col:b.col,elite,cd:1+R(),wind:0,fl:0,ph:R()*TAU,gr:false,slow:0,burn:0,boss:t==='boss',
    gold:Math.round(b.cost*.8*(1+(coef-1)*.45)*ST.gold*(elite?3:1)),st:0,face:1,chg:0};
  if(e.boss){e.gold=Math.round(120*(1+(coef-1)*.5)*ST.gold);e.atk=3;e.mode='hover';e.n=0}
  e.hpMax=e.hp;enemies.push(e);return e}
function spawnAt(t,elite){const vw=W/SC,side=R()<.5?-1:1;let x=P.x+side*(vw/2+60+R()*260);if(x<40||x>WW-40)x=P.x-side*(vw/2+60+R()*260);x=clamp(x,40,WW-40);
  const b=EN[t];if(b.kind==='fly')return spawn(t,x,Math.min(P.y,groundY(x))-160-R()*160,elite);
  const cand=[groundY(x)];for(const p of plats)if(x>=p.x0&&x<=p.x1)cand.push(p.y);const sy=cand[R()*cand.length|0];return spawn(t,x,sy-b.r*(elite?1.3:1),elite)}
function director(dt){const active=evt&&!beacon.done;credits+=dt*(.9+.55*coef)*(active?1.4:1);spawnCd-=dt;if(spawnCd>0)return;spawnCd=.45+R()*.8;
  const cap=Math.min(40,7+coef*4);if(enemies.length>=cap)return;
  const opts=[['oni',4],['fly',3],['spit',coef>1.15?2:0],['brute',coef>1.45?1.4:0]];let tot=0;for(const o of opts)tot+=o[1];let x=R()*tot,t='oni';for(const o of opts){x-=o[1];if(x<=0){t=o[0];break}}
  const elite=coef>2.2&&R()<Math.min(.3,(coef-2)*.1),cost=EN[t].cost*(elite?3:1);if(credits<cost)return;credits-=cost;spawnAt(t,elite)}
function updE(dt){for(const e of enemies){if(e.dead)continue;e.fl-=dt;e.slow-=dt;e.cd-=dt;
    if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.5;hitE(e,e.burnD*.5,'burn');parts.push({x:e.x,y:e.y,vx:0,vy:-60,life:.4,max:.4,col:'#ff7030',s:3,g:0})}if(e.dead)continue}
    const sp=e.sp*(e.slow>0?.5:1),dx=P.x-e.x,dy=(P.y-20)-e.y,dist=Math.hypot(dx,dy);e.face=dx<0?-1:1;
    if(e.kind==='walk'){
      if(e.wind>0){e.vx*=.85;e.wind-=dt;if(e.wind<=0){if(Math.hypot(dx,(P.y-15)-e.y)<e.r+26)hurtP(e.dmg,e.t);e.cd=1.1;for(let i=0;i<5;i++)parts.push({x:e.x+e.face*e.r,y:e.y,vx:e.face*160,vy:(R()-.5)*120,life:.2,max:.2,col:'#fff',s:2,g:0})}}
      else if(e.chg>0){e.chg-=dt;e.vx=e.cdir*390;if(Math.abs(dx)<e.r+12&&Math.abs((P.y-15)-e.y)<e.r+18&&!e.hitC){e.hitC=1;hurtP(e.dmg,'charge')}}
      else if(e.t==='spit'){const ad=Math.abs(dx);e.vx=lerp(e.vx,ad<190?-Math.sign(dx)*sp:ad>330?Math.sign(dx)*sp:0,.1);
        if(e.cd<=0&&dist<480){e.cd=2.6;const tt=.9,vx=dx/tt,vy=(dy-.5*600*tt*tt)/tt;eshots.push({x:e.x,y:e.y-6,vx,vy,g:600,dmg:e.dmg,r:7,col:'#ffa040',life:3});sfx.shoot()}}
      else{e.vx=lerp(e.vx,Math.abs(dx)>e.r+8?Math.sign(dx)*sp:0,.12);
        if(e.t==='brute'&&e.cd<=0&&Math.abs(dx)<280&&Math.abs(dy)<60){e.wind=0;e.chg=.75;e.cdir=Math.sign(dx);e.hitC=0;e.cd=3.2;sfx.wind()}
        else if(e.t!=='brute'&&e.cd<=0&&dist<e.r+22){e.wind=.38;sfx.wind()}}
      if(e.gr&&dy<-70&&Math.abs(dx)<170&&e.t!=='brute'&&R()<dt*1.4){e.vy=-690;e.gr=false}
      e.x=clamp(e.x+e.vx*dt,20,WW-20);const wasGr=e.gr;e.vy=Math.min(e.vy+G*dt,1300);const feet=e.y+e.r;let nf=feet+e.vy*dt;
      if(wasGr&&e.vy>=0){const gy=groundY(e.x);if(e.plat&&e.x>=e.plat.x0-4&&e.x<=e.plat.x1+4)nf=e.plat.y;else if(!e.plat&&gy-feet<16)nf=Math.max(nf,gy)}
      const land=e.vy>=0?landOn(e.x,feet,nf,e.r*.5):null;
      if(land!==null&&nf>=land){e.y=land-e.r;e.vy=0;e.gr=true;const pp=onPlat(e.x,land);e.plat=pp&&land<groundY(e.x)-1?pp:null}else{e.y=nf-e.r;e.gr=false;e.plat=null}
      const g2=groundY(e.x);if(e.y+e.r>g2)e.y=g2-e.r}
    else if(e.kind==='fly'){const tx=P.x+Math.sin(T*.8+e.ph)*130,ty=P.y-130+Math.cos(T*1.1+e.ph)*40;const ax=tx-e.x,ay=ty-e.y,al=Math.hypot(ax,ay)||1;
      e.vx=lerp(e.vx,ax/al*sp,.04);e.vy=lerp(e.vy,ay/al*sp,.04);e.x+=e.vx*dt;e.y+=e.vy*dt;
      if(e.cd<=0&&dist<460){e.cd=2.8;const s=230;eshots.push({x:e.x,y:e.y,vx:dx/dist*s,vy:dy/dist*s,g:0,dmg:e.dmg,r:6,col:'#d0a0ff',life:3});sfx.shoot()}}
    else if(e.boss)updBoss(e,dt,dx,dy,dist);
  }
  // 押し合い
  for(let i=0;i<enemies.length;i++){const a=enemies[i];if(a.dead||a.boss)continue;for(let j=i+1;j<enemies.length;j++){const b=enemies[j];if(b.dead||b.boss||a.kind!==b.kind)continue;const dx=b.x-a.x;if(Math.abs(dx)<a.r+b.r&&Math.abs(b.y-a.y)<a.r+b.r){const p=(a.r+b.r-Math.abs(dx))*.25*(dx<0?-1:1);a.x-=p;b.x+=p}}}
  enemies=enemies.filter(e=>!e.dead)}
function updBoss(e,dt,dx,dy,dist){e.atk-=dt;
  if(e.mode==='hover'){const tx=P.x+Math.sin(T*.5)*160,ty=Math.min(P.y,groundY(P.x))-210;e.vx=lerp(e.vx,clamp(tx-e.x,-1,1)*e.sp*(e.slow>0?.5:1)*Math.min(1,Math.abs(tx-e.x)/60),.05);e.vy=lerp(e.vy,(ty-e.y)*1.5,.05);e.x+=e.vx*dt;e.y+=e.vy*dt;
    if(e.atk<=0){e.n++;if(e.n%3===0){e.mode='rise';e.mt=.6;sfx.wind()}else{e.atk=3.4;const n=10,o=R()*TAU;for(let i=0;i<n;i++){const a=o+i/n*TAU;eshots.push({x:e.x,y:e.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,g:0,dmg:e.dmg*.55,r:8,col:'#ff6040',life:4})}sfx.shoot()}}}
  else if(e.mode==='rise'){e.mt-=dt;e.y-=60*dt;e.fl=.05*(e.mt*10%2|0);if(e.mt<=0){e.mode='drop';e.vy=200}}
  else if(e.mode==='drop'){e.vy+=2600*dt;e.y+=e.vy*dt;const gy=groundY(e.x);if(e.y+e.r>=gy){e.y=gy-e.r;e.mode='land';e.mt=.8;sfx.slam();shake=16;waves.push({x:e.x-e.r,dir:-1,life:2.2},{x:e.x+e.r,dir:1,life:2.2});
      if(Math.abs(P.x-e.x)<e.r+14&&P.y>gy-e.r*2)hurtP(e.dmg*1.3,'slam')}}
  else if(e.mode==='land'){e.mt-=dt;if(e.mt<=0){e.mode='hover';e.atk=2.4}}}
// ============ 弾・波 ============
function updShots(dt){for(const s of shots){s.t+=dt;
    if(s.k==='nade'){s.vy+=900*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;let boom=s.t>1.5||s.y>=groundY(s.x)-4;for(const e of enemies)if(!e.dead&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+6)boom=true;
      if(boom){s.dead=1;explode(s.x,s.y,95,ST.dmg*5,true)}}
    else if(s.k==='msl'){if(!s.tgt||s.tgt.dead)s.tgt=nearest(s.x,s.y,500);const sp=520;if(s.tgt){const dx=s.tgt.x-s.x,dy=s.tgt.y-s.y,d=Math.hypot(dx,dy)||1;s.vx=lerp(s.vx,dx/d*sp,.12);s.vy=lerp(s.vy,dy/d*sp,.12);if(d<s.tgt.r+6){s.dead=1;hitE(s.tgt,s.dmg,'msl');parts.push({x:s.x,y:s.y,vx:0,vy:0,life:.2,max:.2,ring:22,col:'#ffe0a0',g:0})}}
      s.x+=s.vx*dt;s.y+=s.vy*dt;if(R()<.7)parts.push({x:s.x,y:s.y,vx:0,vy:0,life:.25,max:.25,col:'#ffb070',s:2,g:0});if(s.t>3)s.dead=1}}
  shots=shots.filter(s=>!s.dead);
  for(const s of eshots){s.life-=dt;s.vy+=s.g*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(Math.hypot(s.x-P.x,s.y-(P.y-15))<s.r+10&&P.roll<=0&&P.inv<=0){hurtP(s.dmg,'shot');s.life=0}
    if(s.y>groundY(s.x)){s.life=0;for(let i=0;i<4;i++)parts.push({x:s.x,y:s.y,vx:(R()-.5)*100,vy:-R()*100,life:.25,max:.25,col:s.col,s:2,g:400})}}
  eshots=eshots.filter(s=>s.life>0);
  for(const w of waves){w.life-=dt;w.x+=w.dir*330*dt;w.y=groundY(w.x);if(Math.abs(P.x-w.x)<16&&P.y>w.y-26&&P.roll<=0)hurtP(boss?boss.dmg*.8:15,'wave');if(w.x<0||w.x>WW)w.life=0}
  waves=waves.filter(w=>w.life>0)}
// ============ 箱・烽火台 ============
function updWorld(dt){for(const c of chests){c.t-=dt;if(c.open)continue;if(Math.abs(P.x-c.x)<24&&Math.abs(P.y-c.y)<30){const cost=chestCost(c.big);if(gold>=cost){gold-=cost;c.open=true;sfx.chest();const it=rollItem(c.big);later(.25,()=>give(it));for(let i=0;i<16;i++)parts.push({x:c.x,y:c.y-10,vx:(R()-.5)*200,vy:-R()*300,life:.6,max:.6,col:'#ffd870',s:2.5,g:600})}else c.t=.6}}
  const b=beacon;b.glow+=dt;const near=Math.abs(P.x-b.x)<34&&Math.abs(P.y-b.y)<50;
  if(!b.on&&near){b.on=true;evt=1;sfx.light();boss=spawn('boss',b.x+(P.x<b.x?-1:1)*-200,b.y-260,false);later(.5,()=>sfx.boss());onPop('烽火台に火が入った','輪の中にいれば火が育つ。主が来る',2.4)}
  if(b.on&&!b.done){const inZ=Math.abs(P.x-b.x)<ZONE&&P.y>b.y-320;if(inZ)b.lit=Math.min(1,b.lit+dt/40);if(b.lit>=1&&!boss){b.done=true;sfx.win();onPop('烽火が上がった',stage===4?'台に触れて帰還せよ':'台に触れて次の地へ',2.4)}}
  if(b.done&&near&&b.ready){if(stage===4){won=true;endWhy='win';state='over';onEnd(true)}else{stage++;P.hp=Math.min(P.hpMax,P.hp+P.hpMax*.3);startStage()}}
  if(b.done&&!near)b.ready=true}
const ZONE=270;
function tick(dt){if(state!=='play')return;T+=dt;runLater(dt);stT+=dt;coef=coefNow();const dl=Math.min(DANG.length-1,Math.floor((coef-1)/.7));if(dl>dLvl){dLvl=dl;sfx.up()}bgDanger=dLvl;
  updP(dt);if(state!=='play')return;updE(dt);updShots(dt);director(dt);updWorld(dt);
  for(const p of parts){p.life-=dt;p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.life>0);if(parts.length>600)parts.splice(0,parts.length-600);
  for(const n of nums){n.life-=dt;n.y-=40*dt}nums=nums.filter(n=>n.life>0);if(nums.length>60)nums.splice(0,nums.length-60);
  for(const t of tracers)t.life-=dt;tracers=tracers.filter(t=>t.life>0);for(const t of bolts)t.life-=dt;bolts=bolts.filter(t=>t.life>0);
  shake=Math.max(0,shake-dt*30);flash=Math.max(0,flash-dt)}
let LAT=[];function later(t,f){LAT.push({t,f})}
function runLater(dt){if(!LAT.length)return;const due=[];for(const l of LAT){l.t-=dt;if(l.t<=0)due.push(l)}LAT=LAT.filter(l=>l.t>0);for(const l of due)l.f()}
