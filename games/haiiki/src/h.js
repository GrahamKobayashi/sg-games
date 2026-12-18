/* ================= 入力 ================= */
let MODE='title',FAST={on:false},BOT={on:false};
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));}
function toast(t){const el=$('toast');el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
function banner(big,small,cls,dur){const el=$('banner');el.className='on '+(cls||'');el.innerHTML='<b>'+big+'</b>'+(small?'<small>'+small+'</small>':'');clearTimeout(banner.t);banner.t=setTimeout(()=>el.className='',dur||2000)}
const KEY={};const INP={mx:0,my:0,down:false,aimG:false,gTarget:null,touch:false,ls:{id:null,ox:0,oy:0,x:0,y:0,on:false},rs:{id:null,ox:0,oy:0,x:0,y:0,on:false},gs:{id:null,ox:0,oy:0,x:0,y:0,on:false},aimOff:null,lastAim:0};
const invOpen=()=>$('inv').classList.contains('on');
addEventListener('keydown',e=>{KEY[e.code]=1;
  if(MODE==='play'){const P=G.player;
    if(e.code==='Tab'||e.code==='KeyI'){e.preventDefault();invOpen()?closeInv():openInv(null);return}
    if(e.code==='KeyX'&&invOpen()){if(!e.repeat){let el=INV.hover&&INV.hover.isConnected?INV.hover:null;if(!el&&INV.ptr){const h=document.elementFromPoint(INV.ptr[0],INV.ptr[1]);el=h&&h.closest('#inv .it')}if(el&&el._src)quickDrop(el._src)}return}
    if(e.code==='Escape'){if(invOpen()){closeInv();return}pauseGame();return}
    if(e.code==='KeyV'&&!e.repeat){setView(VIEW==='fps'?'tps':VIEW==='tps'?(DEFVIEW==='top'?'top':'fps'):'fps');return}
    if(invOpen())return;
    if(e.code==='KeyR'&&P)startReload(P);if((e.code==='KeyC'||e.code==='ControlLeft')&&!e.repeat&&P)toggleCrouch();if(e.code==='KeyE'&&!e.repeat)interact();
    if(e.code==='Digit1'&&P)switchW(P,'wpn');if(e.code==='Digit2'&&P)switchW(P,'side');
    if(e.code==='Digit4'&&P)useMed('stop');if(e.code==='Digit5'&&P)useMed('heal');if(e.code==='Digit6'&&P)useMed('stim');
    if((e.code==='KeyG'||e.code==='KeyQ')&&!e.repeat)INP.aimG=true;
    if(e.code==='Space')e.preventDefault()}
  else if(MODE==='pause'&&e.code==='Escape')resumeGame()});
addEventListener('keyup',e=>{KEY[e.code]=0;if((e.code==='KeyG'||e.code==='KeyQ')&&MODE==='play'&&INP.aimG){INP.aimG=false;playerThrow()}});
addEventListener('blur',()=>{for(const k in KEY)KEY[k]=0;INP.down=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{INP.mx=e.clientX;INP.my=e.clientY;if(INP.touch&&e.movementX)INP.touch=false;if(INP.locked||(INP.noLock&&MODE==='play'&&VIEW!=='top'&&!invOpen())){INP.ldx+=e.movementX||0;INP.ldy+=e.movementY||0}});
INP.ldx=0;INP.ldy=0;INP.locked=false;
// 視点の固定。失敗しても1回では諦めない（Esc の直後はブラウザが少しの間断る）。3回続けて失敗したら、固定なしでマウスの動きで回す
function lockFailed(){INP.lockFail=(INP.lockFail||0)+1;if(INP.lockFail>=3&&!INP.noLock){INP.noLock=true;toast('視点を固定できないので、そのままマウスを動かして向きを変える')}}
function lockPtr(){if(VIEW==='top'||INP.touch||MODE!=='play'||invOpen()||INP.noLock)return;try{if(!cv.requestPointerLock){INP.noLock=true;return}const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){lockFailed()}}
document.addEventListener('pointerlockerror',()=>lockFailed());
function unlockPtr(){INP.relOK=true;try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
document.addEventListener('pointerlockchange',()=>{INP.locked=document.pointerLockElement===cv;if(INP.locked)INP.lockFail=0;INP.ldx=INP.ldy=0;if(!INP.locked&&MODE==='play'&&!invOpen()&&!INP.relOK&&VIEW!=='top')pauseGame();INP.relOK=false});
const SENS=.0024;
// 構え（ADS）の倍率: 視野角と構えにかかる時間
function adsOf(u){const id=u.w&&u.w.it&&u.w.it.id;return id==='dmr77'?{fov:.3,t:.32,scope:1}:id==='br77'?{fov:.62,t:.26}:id==='p9'?{fov:.85,t:.12}:id==='sg12'?{fov:.8,t:.2}:{fov:.72,t:.18}}
cv.addEventListener('mousedown',e=>{initAudio();if(MODE!=='play')return;INP.touch=false;if(VIEW!=='top'&&!INP.locked&&!INP.noLock){lockPtr();return}if(e.button===0)INP.down=true;if(e.button===2){if(VIEW==='top')INP.aimG=true;else INP.ads=true}});
addEventListener('mouseup',e=>{if(e.button===0)INP.down=false;if(e.button===2)INP.ads=false;if(e.button===2&&INP.aimG&&MODE==='play'){INP.aimG=false;playerThrow()}});
cv.addEventListener('touchstart',e=>{initAudio();if(MODE!=='play')return;INP.touch=true;e.preventDefault();
  for(const t of e.changedTouches){const x=t.clientX,y=t.clientY;const L=x<innerWidth*.45;const s=L?INP.ls:INP.rs;if(s.on)continue;s.on=true;s.id=t.identifier;s.ox=x;s.oy=y;s.x=x;s.y=y}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)for(const s of[INP.ls,INP.rs])if(s.on&&s.id===t.identifier){s.x=t.clientX;s.y=t.clientY}},{passive:false});
const tEnd=e=>{for(const t of e.changedTouches)for(const s of[INP.ls,INP.rs])if(s.on&&s.id===t.identifier){s.on=false;s.id=null}};
cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
function setupTouchButtons(){
  const gb=$('gBtn');
  gb.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();initAudio();INP.touch=true;const t=e.changedTouches[0];const s=INP.gs;s.on=true;s.id=t.identifier;s.ox=s.x=t.clientX;s.oy=s.y=t.clientY;INP.aimG=true},{passive:false});
  gb.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===INP.gs.id){INP.gs.x=t.clientX;INP.gs.y=t.clientY}},{passive:false});
  const ge=e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===INP.gs.id){INP.gs.on=false;if(INP.aimG){INP.aimG=false;playerThrow()}}};gb.addEventListener('touchend',ge);gb.addEventListener('touchcancel',ge);
  gb.addEventListener('mousedown',e=>{e.stopPropagation();INP.aimG=true});gb.addEventListener('mouseup',e=>{e.stopPropagation();if(INP.aimG){INP.aimG=false;playerThrow()}});
  const tap=(id,f)=>{const b=$(id);b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();initAudio();f()},{passive:false});b.addEventListener('click',f)};
  tap('rBtn',()=>{if(G.player)startReload(G.player)});
  const fb=$('fBtn');fb.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();initAudio();INP.touch=true;INP.fire=true},{passive:false});const fe=e=>{e.preventDefault();INP.fire=false};fb.addEventListener('touchend',fe);fb.addEventListener('touchcancel',fe);fb.addEventListener('mousedown',e=>{e.stopPropagation();INP.fire=true});fb.addEventListener('mouseup',()=>INP.fire=false);
  tap('vB',()=>setView(VIEW==='fps'?'tps':VIEW==='tps'?(DEFVIEW==='top'?'top':'fps'):'fps'));tap('crB',()=>toggleCrouch());tap('adsB',()=>{INP.adsT=!INP.adsT;$('adsB').classList.toggle('on',INP.adsT)});tap('swB',()=>{const P=G.player;if(P)switchW(P,P.slot==='wpn'?'side':'wpn')});
  tap('medB',()=>{const P=G.player;if(P)useMed(P.bleed?'stop':'heal')});tap('actB',()=>interact());tap('invB',()=>{invOpen()?closeInv():openInv(null)});
}
function nearestVisibleEnemy(u,maxD,cone,dir){let best=null,bs=1e9;for(const v of G.units){if(!v.alive||v===u||!hostile(u,v)||v.seen<.5)continue;const d=Math.hypot(v.x-u.x,v.z-u.z);if(d>maxD)continue;
  const a=Math.atan2(v.z-u.z,v.x-u.x);const off=cone?Math.abs(wrapA(a-dir)):0;if(cone&&off>cone)continue;const s=d*.05+off;if(s<bs){bs=s;best=v}}return best}
function gadgetTarget(u){
  if(VIEW!=='top'&&!INP.gs.on){const pf=CAM.pf||0,d=pf<-.06?clamp(1.6/Math.tan(-pf),2,13):13;return[u.x+Math.cos(u.aim)*d,u.z+Math.sin(u.aim)*d]}
  if(!INP.touch)return screenToWorld(INP.mx,INP.my,.2);
  const s=INP.gs;const dx=s.x-s.ox,dy=s.y-s.oy,dl=Math.hypot(dx,dy);
  if(dl>18){const k=Math.min(1,dl/110)*13;return[u.x+dx/dl*k,u.z+dy/dl*k]}
  const e=nearestVisibleEnemy(u,13);if(e)return[e.x,e.z];return[u.x+Math.cos(u.aim)*8,u.z+Math.sin(u.aim)*8]}
function throwable(u){for(const g of kitGrids(u.kit))for(const e of g.items)if(IT[e.it.id].c==='thr')return{e,g};return null}
function playerThrow(){const u=G.player;if(!u||!u.alive||u.useT>0)return;const t=throwable(u);if(!t){sfx('click');toast('投げる物がない');return}const tg=gadgetTarget(u);gRemove(t.g,t.e);throwGadget(u,tg[0],tg[1],IT[t.e.it.id].thr);invDirty()}
function switchW(u,slot){if(u.slot===slot||!u.kit[slot]||u.useT>0)return;equipW(u,slot);sfx('reload')}
function toggleCrouch(){const P=G.player;if(!P||!P.alive)return;P.cr=!P.cr;const b=$('crB');if(b)b.classList.toggle('on',P.cr)}
// 見下ろしの時の縦の狙い: 狙っている方向の敵の胸（隠れていれば頭）
function topAim(u){const e=nearestVisibleEnemy(u,u.w.d.rng*1.6,.3,u.aim),ey=eyeY(u);u.aimPt=null;
  if(e){const d=Math.hypot(e.x-u.x,e.z-u.z);let py=e.y+e.H*.72;if(!los3(u.x,ey,u.z,e.x,py,e.z,true)){const ph=e.y+e.H*.9;if(los3(u.x,ey,u.z,e.x,ph,e.z,true))py=ph}u.pitch=Math.atan2(py-ey,Math.max(.5,d))}
  else u.pitch=Math.atan2(u.y+1.25-ey,10)}
// 画面中央の先にある点（一人称・三人称の弾はここへ飛ぶ）
function camAimPt(u){if(!CAM.fwd||!CAM.eye)return null;const e=CAM.eye,f=CAM.fwd;let best=120;
  for(const v of G.units){if(!v.alive||v===u)continue;const r=rayBody(v,e[0],e[1],e[2],f[0],f[1],f[2]);if(r&&r.t<best)best=r.t}
  const sx=Math.floor(e[0]),sz=Math.floor(e[2]);
  const t=trace3(e[0],e[1],e[2],f[0],f[1],f[2],best,(cx,cz,ta,tb)=>{const ya=e[1]+f[1]*ta,yb=e[1]+f[1]*tb;if(cx===sx&&cz===sz&&ta<.2)return false;const k=cellHit(cx,cz,ya,yb,false);if(k===1||k===2)return true;
    if(f[1]<0&&yb<0&&W.stI[cz*W.w+cx]<0)return true;return false});
  let d=Math.min(best,t);if(f[1]<0){const tg=-e[1]/f[1];if(tg<d&&u.y<.5)d=tg}
  // 自分のすぐ前（三人称で肩越しに壁が近い時）は避ける
  d=Math.max(d,VIEW==='tps'?3.4:.6);return[e[0]+f[0]*d,e[1]+f[1]*d,e[2]+f[2]*d]}
function useMed(want){const P=G.player;if(!P||!P.alive)return;const m=pickMed(P.kit,want);if(!m){toast(want==='stop'?'止血できる物がない':want==='stim'?'刺激剤がない':'回復できる物がない');return}
  if(want==='heal'&&P.hp>=P.hpMax&&!P.bleed){toast('体力は満ちている');return}startUse(P,m.e,m.g)}
function playerInput(u,dt){
  if(VIEW!=='top')return playerInputFP(u,dt);
  let mx=0,mz=0,fireWant=false;const busy=invOpen();
  if(!busy){if(KEY.KeyW||KEY.ArrowUp)mz-=1;if(KEY.KeyS||KEY.ArrowDown)mz+=1;if(KEY.KeyA||KEY.ArrowLeft)mx-=1;if(KEY.KeyD||KEY.ArrowRight)mx+=1}
  let walk=KEY.ShiftLeft||KEY.ShiftRight;
  if(INP.touch){
    const L=INP.ls;if(L.on){const dx=L.x-L.ox,dy=L.y-L.oy,dl=Math.hypot(dx,dy);if(dl>6){const k=Math.min(1,dl/60);mx=dx/dl*k;mz=dy/dl*k;if(k<.55)walk=true}}
    const R=INP.rs;if(R.on){const dx=R.x-R.ox,dy=R.y-R.oy,dl=Math.hypot(dx,dy);if(dl>8){let a=Math.atan2(dy,dx);const e=nearestVisibleEnemy(u,u.w.d.rng,.3,a);if(e)a=Math.atan2(e.z-u.z,e.x-u.x);
        u.aim+=clamp(wrapA(a-u.aim),-14*dt,14*dt);fireWant=dl>28;INP.lastAim=G.t}}
    else{const e=G.t-INP.lastAim>.4?nearestVisibleEnemy(u,u.w.d.rng*.95):null;
      if(e){const a=Math.atan2(e.z-u.z,e.x-u.x);u.aim+=clamp(wrapA(a-u.aim),-10*dt,10*dt);fireWant=Math.abs(wrapA(a-u.aim))<.12&&(u.w.d.laser?Math.hypot(u.vx,u.vz)<1.5:true)}
      else if(G.t-INP.lastAim>.6&&(mx||mz)){const a=Math.atan2(mz,mx);u.aim+=clamp(wrapA(a-u.aim),-8*dt,8*dt)}}
    INP.aimOff=[Math.cos(u.aim)*3,Math.sin(u.aim)*3];
    INP.gTarget=INP.aimG?gadgetTarget(u):null;
  }else{
    const p=screenToWorld(INP.mx,INP.my,u.y+1.15);u.aim=Math.atan2(p[1]-u.z,p[0]-u.x);fireWant=INP.down&&!busy;
    let ox=(p[0]-u.x)*.3,oz=(p[1]-u.z)*.3;const ol=Math.hypot(ox,oz);if(ol>5){ox*=5/ol;oz*=5/ol}INP.aimOff=[ox,oz];
    INP.gTarget=INP.aimG?screenToWorld(INP.mx,INP.my,u.y+.2):null;
  }
  topAim(u);
  if(fireWant&&u.w.it&&u.w.rel<=0&&u.useT<=0){if(u.w.ammo>0)fire(u);else startReload(u)}
  const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
  const A=u.kit.arm;let spd=u.d.spd*(1+(A&&IT[A.id].spd||0))*(u.stimT>0?1.15:1)*(u.w.cd>0?.82:1)*(walk?.5:1)*(u.useT>0?.45:1);
  if(G.act&&(mx||mz)&&G.act.kind!=='search')cancelAct();
  return[mx*spd,mz*spd]}

/* ----- 一人称・三人称の操作 ----- */
const VKEY='haiiki_view_'+DEFVIEW;
function getView(){try{return localStorage.getItem(VKEY)||DEFVIEW}catch(e){return DEFVIEW}}
function setView(v){VIEW=v;try{localStorage.setItem(VKEY,v)}catch(e){}document.body.classList.toggle('fp',v!=='top');if(MODE==='play'){toast({top:'見下ろし',fps:'一人称',tps:'三人称'}[v]+'視点');if(v==='top')unlockPtr()}}
function playerInputFP(u,dt){
  let f=0,r=0,fireWant=false;const busy=invOpen();
  if(!busy){if(KEY.KeyW)f+=1;if(KEY.KeyS)f-=1;if(KEY.KeyA)r-=1;if(KEY.KeyD)r+=1}
  let walk=KEY.ShiftLeft||KEY.ShiftRight;let yaw=0,pit=0;
  if(KEY.ArrowLeft)yaw-=2.4*dt;if(KEY.ArrowRight)yaw+=2.4*dt;if(KEY.ArrowUp)pit+=1.5*dt;if(KEY.ArrowDown)pit-=1.5*dt;
  if(INP.touch){
    const L=INP.ls;if(L.on){const dx=L.x-L.ox,dy=L.y-L.oy,dl=Math.hypot(dx,dy);if(dl>6){const k=Math.min(1,dl/60);r=dx/dl*k;f=-dy/dl*k;if(k<.55)walk=true}}
    const R=INP.rs,tk=CAM.fov?CAM.fov/1.08:1;if(R.on){if(R.lx===undefined){R.lx=R.ox;R.ly=R.oy}yaw+=(R.x-R.lx)*.0065*tk;pit-=(R.y-R.ly)*.0055*tk;R.lx=R.x;R.ly=R.y}else R.lx=undefined;
    fireWant=INP.fire;
    // 照準の吸い付き
    const e=nearestVisibleEnemy(u,u.w.d.rng,.22,u.aim);if(e){const a=Math.atan2(e.z-u.z,e.x-u.x);u.aim+=clamp(wrapA(a-u.aim),-1.6*dt,1.6*dt);CAM.pf+=clamp(-.05-CAM.pf,-dt,dt)}
  }else{
    const sk=CAM.fov?CAM.fov/1.08:1;if(INP.locked||INP.noLock){if(!busy){yaw+=INP.ldx*SENS*sk;pit-=INP.ldy*SENS*sk}INP.ldx=INP.ldy=0}
    fireWant=INP.down&&!busy&&(INP.locked||INP.lockTried>1||true);
  }
  // 構え: 押している間（装填・治療中は解ける）
  {const want=!busy&&(INP.ads||INP.adsT)&&u.w.it&&u.w.rel<=0&&u.useT<=0;const A=adsOf(u);u.adsK=clamp((u.adsK||0)+(want?1:-1.4)*dt/A.t,0,1);u.ads=u.adsK>.5}
  u.aim=wrapA(u.aim+yaw);CAM.pf=clamp((CAM.pf||0)+pit,-1.15,.9);u.pitch=CAM.pf;u.aimPt=camAimPt(u);
  INP.gTarget=INP.aimG?gadgetTarget(u):null;
  if(fireWant&&u.w.it&&u.w.rel<=0&&u.useT<=0){if(u.w.ammo>0)fire(u);else startReload(u)}
  const fx=Math.cos(u.aim),fz=Math.sin(u.aim);let mx=fx*f-fz*r,mz=fz*f+fx*r;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
  const A=u.kit.arm;let spd=u.d.spd*(1+(A&&IT[A.id].spd||0))*(u.stimT>0?1.15:1)*(u.w.cd>0?.82:1)*(walk?.5:1)*(u.useT>0?.45:1)*(f<0?.8:1);
  return[mx*spd,mz*spd]}

/* ----- 調べる・入れる ----- */
function nearTarget(){const P=G.player;if(!P||!P.alive)return null;let best=null,bd=1e9;
  for(const L of G.lootList){if(!L.g.items.length&&L.kind==='drop')continue;if(Math.abs((L.y||0)-P.y)>1.2)continue;const d=Math.hypot(L.x-P.x,L.z-P.z);if(d<1.5&&d<bd){bd=d;best={k:'loot',L}}}
  const cx=Math.floor(P.x),cz=Math.floor(P.z);for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const x=cx+dx,z=cz+dz;if(x<0||z<0||x>=W.w||z>=W.h)continue;const i=cidx(x,z);
    const li=P.y>1.5?(W.lootUp[i]===undefined?-1:W.lootUp[i]):W.lootAt[i];if(li>=0){const L=W.loot[li];const d=Math.hypot(L.x-P.x,L.z-P.z);if(d<1.55&&d<bd){bd=d;best={k:'loot',L}}}
    if(W.t[i]===CT.SWITCH&&!G.power&&P.y<1){const d=Math.hypot(x+.5-P.x,z+.5-P.z);if(d<1.6&&d<bd){bd=d;best={k:'switch'}}}}
  return best}
function interact(){const P=G.player;if(!P||!P.alive||G.over)return;if(G.act){cancelAct();return}const t=nearTarget();if(!t)return;
  if(t.k==='switch'){G.act={kind:'switch',t:0,T:2.2};sfx('reload');return}
  const L=t.L;if(L.searched){openInv(L);return}
  G.act={kind:'search',L,t:0,T:LKIND[L.kind].t};makeNoise(P.x,P.z,4,P);sfx('rustle',P.x,P.z,true)}
function cancelAct(){G.act=null}
function updateAct(dt){const a=G.act,P=G.player;if(!a)return;if(!P.alive||G.over){G.act=null;return}
  if(a.kind==='search'&&(Math.hypot(a.L.x-P.x,a.L.z-P.z)>2||Math.abs((a.L.y||0)-P.y)>1.3)){G.act=null;return}
  a.t+=dt;if(a.t>=a.T){G.act=null;if(a.kind==='search'){a.L.searched=true;if(a.L.cx!==undefined)markDirty(a.L.cx,a.L.cz);openInv(a.L)}
    else if(a.kind==='switch'){G.power=true;W.sw.on=true;markDirty(W.sw.x,W.sw.z);sfx('switch');makeNoise(P.x,P.z,36,P);banner('配電盤が入った',MD.pw,'gold',2600);G.didPower=true}}}
function openInv(L){unlockPtr();INV.ctx='raid';INV.other=L;INV.sel=null;$('inv').classList.add('on');renderInv()}
function closeInv(){$('inv').classList.remove('on');INV.other=null;INV.sel=null}

/* ================= HUD ================= */
let hudT=0;
const HM={t:0,k:false},HZ={t:0,z:''},DIRS=[];
function updateHud(dt){
  const P=G.player;if(!P)return;
  $('tm').textContent=fmtT(G.time);$('tm').classList.toggle('low',G.time<60&&!G.over);
  $('hpF').style.width=Math.max(0,P.hp/P.hpMax*100)+'%';$('hpN').textContent=Math.max(0,Math.ceil(P.hp));$('hpF').classList.toggle('low',P.hp<P.hpMax*.35);
  const A=P.kit.arm,Hm=P.kit.helm;$('arN').innerHTML=(Hm?`${IT[Hm.id].s} <b>${IT[Hm.id].cls}級</b> ${Math.round(Hm.dur)}/${IT[Hm.id].dur} ・ `:'兜なし ・ ')+(A?`${IT[A.id].s} <b>${IT[A.id].cls}級</b> ${Math.round(A.dur)}/${IT[A.id].dur}`:'防具なし');
  HZ.t=Math.max(0,HZ.t-dt);const hz=$('hz');hz.style.opacity=HZ.t>0?Math.min(1,HZ.t*2):0;if(HZ.t>0)hz.textContent=ZN[HZ.z]+'に被弾'+(P.limp>0?'（足を引きずる）':P.armT>0?'（狙いがぶれる）':'');
  $('stx').innerHTML=(P.bleed?'<span class="bl">出血</span>':'')+(P.stimT>0?'<span class="sm">刺激 '+Math.ceil(P.stimT)+'</span>':'')+(P.useT>0?'<span class="us">治療中 '+P.useT.toFixed(1)+'</span>':'')+(P.cr?'<span class="sm">しゃがみ</span>':'');
  const w=P.w;$('wN').textContent=w.it?IT[w.it.id].n:'素手';
  $('ammo').innerHTML=!w.it?'—':w.rel>0?'<small>装填中</small>':`${w.ammo}<small>/${w.mag}</small>`;$('relF').style.width=w.rel>0?(100-w.rel/(w.d.rel*P.mult.rel)*100)+'%':'0';
  hudT-=dt;if(hudT<=0||INV.dirty){hudT=.25;
    $('aT').textContent=w.it?IT[w.it.at].n+' ・ 予備 '+ammoAvail(P):'';
    const th=throwable(P);let tn=0;for(const g of kitGrids(P.kit))for(const e of g.items)if(IT[e.it.id].c==='thr')tn++;$('gCh').textContent=tn||'';$('gBtn').classList.toggle('empty',!tn);
    $('exl').innerHTML=G.ex.map(e=>{const d=Math.round(Math.hypot(e.x-P.x,e.z-P.z)),why=exReady(e,P);return`<div class="${!e.open?'cl':why?'cd':'ok'}"><b>${e.n}</b><span class="num">${e.open?d+'m':'閉鎖'}</span>${e.open&&why?'<small>'+why+'</small>':''}</div>`}).join('');
    if(invOpen()&&INV.dirty)renderInv();
    if(invOpen()&&INV.other&&Math.hypot(INV.other.x-P.x,INV.other.z-P.z)>2.2){INV.other=null;renderInv()}}
  // 調べる案内
  const t=G.act?null:nearTarget();const pr=$('prompt');
  if(G.act){const a=G.act;pr.innerHTML=`<b>${a.kind==='switch'?'配電盤を入れている':'調べている：'+(a.L.name||LKIND[a.L.kind].n)}</b><div class="pb"><div style="width:${a.t/a.T*100}%"></div></div>`;pr.className='on'}
  else if(t&&!invOpen()){pr.innerHTML=`<b><kbd>E</kbd> ${t.k==='switch'?'配電盤を入れる':(t.L.searched?'開ける：':'調べる：')+(t.k==='loot'?(t.L.name||LKIND[t.L.kind].n):'')}</b>`;pr.className='on'}
  else pr.className='';
  $('actB').classList.toggle('on',!!t||!!G.act);
  // 脱出の秒読み
  const xb=$('exb');if(G.extract&&!G.over){xb.className='on'+(G.extract.why?' ng':'');xb.innerHTML=G.extract.why?`<b>${G.extract.e.n}</b><small>${G.extract.why}</small>`:`<b>${G.extract.e.n}</b><span class="num">${Math.max(0,7-G.extract.t).toFixed(1)}</span><small>とどまれば脱出</small>`}else xb.className='';
  for(const e of G.events){
    if(e.t==='hit'){HM.t=.18;HM.k=e.k;HM.h=e.head;sfx('hit');if(e.head)sfx('ting')}
    else if(e.t==='armor'){HM.t=.18;HM.k=false;sfx('ting')}
    else if(e.t==='kill'){HM.t=.3;HM.k=true;if(e.boss)banner('番人を討った','錆鬼の装備を漁れ','gold',2600)}
    else if(e.t==='hurt'){DIRS.push({a:e.a,t:1});if(e.zone){HZ.z=e.zone;HZ.t=1.4}}
  }
  G.events.length=0;
}
function drawFx(dt){
  const w=cv.clientWidth,h=cv.clientHeight,dpr=fxc.width/w;fx.setTransform(dpr,0,0,dpr,0,0);fx.clearRect(0,0,w,h);
  if(MODE!=='play'&&MODE!=='pause')return;
  const P=G.player;
  fx.font='600 11px "Zen Kaku Gothic New",sans-serif';fx.textAlign='center';
  for(const u of G.units){if(!u.alive||u.isPlayer||u.seen<.5)continue;const p=worldToScreen(u.x,2.25,u.z);if(!p)continue;
    const fr=!hostile(P,u);fx.fillStyle=fr?'rgba(190,240,200,.9)':u.d.boss?'rgba(255,140,190,.95)':'rgba(255,200,170,.85)';if(u.d.boss||u.fac==='rival'||fr)fx.fillText(u.name,p[0],p[1]-4)}
  for(const u of G.units)if(!u.isPlayer&&u.alive&&u.seen<.5&&u.ghost>0){const p=worldToScreen(u.ghostX,1,u.ghostZ);if(p){fx.strokeStyle='rgba(255,80,60,'+(u.ghost/1.2*.7)+')';fx.lineWidth=2;fx.beginPath();fx.arc(p[0],p[1],10,0,TAU);fx.stroke()}}
  fx.font='800 15px "Oxanium",sans-serif';
  for(const d of DN){const p=worldToScreen(d.x,d.y+d.t*1.2,d.z);if(!p)continue;const a=1-d.t/.8;fx.fillStyle=d.k===3?`rgba(170,200,230,${a})`:d.k===2?`rgba(255,170,60,${a})`:d.k?`rgba(255,230,120,${a})`:`rgba(255,255,255,${a})`;fx.strokeStyle=`rgba(0,0,0,${a*.6})`;fx.lineWidth=3;fx.strokeText(d.v,p[0],p[1]);fx.fillText(d.v,p[0],p[1])}
  for(let i=DIRS.length-1;i>=0;i--){const d=DIRS[i];d.t-=dt*1.4;if(d.t<=0){DIRS.splice(i,1);continue}if(!P)continue;let c=worldToScreen(P.x,1,P.z),a=d.a;if(FPV()){c=[w/2,h/2];a=d.a-P.aim-Math.PI/2}if(!c)continue;
    fx.strokeStyle=`rgba(255,60,40,${d.t*.8})`;fx.lineWidth=6;fx.beginPath();fx.arc(c[0],c[1],FPV()?110:70,a-.35,a+.35);fx.stroke()}
  // 脱出地点の方向（画面外）
  if(FPV()&&P&&P.alive&&(P.adsK||0)<.3){fx.font='700 12px "Zen Kaku Gothic New",sans-serif';const fade=P.flashT>0?Math.max(0,1-P.flashT*1.4):1;for(const e of G.ex){if(!e.open)continue;const p=worldToScreen(e.x,2.4,e.z);if(!p||p[0]<0||p[0]>w||p[1]<0||p[1]>h)continue;const ok=!exReady(e,P);const dc=Math.hypot(p[0]-w/2,p[1]-h/2),al=fade*clamp((dc-60)/140,.15,1)*.85;if(al<.05)continue;fx.globalAlpha=al;fx.fillStyle=ok?'rgb(110,255,150)':'rgb(255,190,80)';fx.beginPath();fx.moveTo(p[0],p[1]-7);fx.lineTo(p[0]+6,p[1]);fx.lineTo(p[0],p[1]+7);fx.lineTo(p[0]-6,p[1]);fx.fill();fx.fillText(e.n+' '+Math.round(Math.hypot(e.x-P.x,e.z-P.z))+'m',p[0],p[1]-12)}fx.globalAlpha=1}
  else if(P&&P.alive)for(const e of G.ex){if(!e.open)continue;const p=worldToScreen(e.x,.5,e.z);if(!p||(p[0]>20&&p[0]<w-20&&p[1]>60&&p[1]<h-20))continue;const c=[w/2,h/2],a=Math.atan2(p[1]-c[1],p[0]-c[0]);
    const ca=Math.cos(a),sa=Math.sin(a),k=Math.min(Math.abs((w/2-28)/(ca||1e-6)),Math.abs((h/2-(sa<0?80:40))/(sa||1e-6)));const x=c[0]+ca*k,y=c[1]+sa*k;fx.fillStyle=exReady(e,P)?'rgba(255,190,80,.75)':'rgba(110,255,150,.85)';fx.beginPath();fx.moveTo(x+Math.cos(a)*10,y+Math.sin(a)*10);fx.lineTo(x+Math.cos(a+2.4)*7,y+Math.sin(a+2.4)*7);fx.lineTo(x+Math.cos(a-2.4)*7,y+Math.sin(a-2.4)*7);fx.fill()}
  const FP=VIEW!=='top';
  // 一人称の発砲炎（手元の銃口に、1〜2フレーム）
  if(P&&P.alive&&VIEW==='fps'&&P.fireFlash>0&&!(P.adsK>.85&&adsOf(P).scope)){const ak=P.adsK||0;const mp=VM.mz&&worldToScreen(VM.mz[0],VM.mz[1],VM.mz[2]);if(mp){const mx=mp[0],my=mp[1];const k=P.fireFlash/.06,R=(20+Math.random()*14)*(1-ak*.4)*Math.min(1.4,h/700+.4);
    fx.save();fx.globalCompositeOperation='lighter';const g=fx.createRadialGradient(mx,my,0,mx,my,R*2.2);g.addColorStop(0,`rgba(255,240,200,${.95*k})`);g.addColorStop(.25,`rgba(255,190,90,${.7*k})`);g.addColorStop(1,'rgba(255,120,40,0)');fx.fillStyle=g;fx.beginPath();fx.arc(mx,my,R*2.2,0,TAU);fx.fill();
    fx.fillStyle=`rgba(255,235,180,${.8*k})`;const a0=Math.random()*TAU,n=7+(Math.random()*4|0);fx.beginPath();for(let i=0;i<n*2;i++){const a=a0+i*Math.PI/n,rr=i%2?R*(.18+Math.random()*.15):R*(.5+Math.random()*.9);fx.lineTo(mx+Math.cos(a)*rr,my+Math.sin(a)*rr*.7)}fx.fill();fx.restore()}}
  if(P&&P.alive&&FP&&!invOpen()){drawCrossFP(P,w,h)}
  else if(P&&P.alive&&!INP.touch&&!invOpen()){const x=INP.mx,y=INP.my;const moving=Math.hypot(P.vx,P.vz)>1;const spr=((moving?P.w.d.sprM:P.w.d.spr)+P.w.bloom)*P.mult.spr;
    const pw=worldToScreen(P.x,1.15,P.z);const dist=pw?Math.hypot(x-pw[0],y-pw[1]):100;const r=clamp(dist*Math.tan(spr)*1.4+6,6,60);
    fx.strokeStyle=P.w.rel>0?'rgba(255,200,120,.9)':'rgba(255,255,255,.9)';fx.lineWidth=2;fx.beginPath();
    for(let k=0;k<4;k++){const a=k*Math.PI/2;fx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);fx.lineTo(x+Math.cos(a)*(r+7),y+Math.sin(a)*(r+7))}fx.stroke();
    fx.fillStyle='#fff';fx.fillRect(x-1,y-1,2,2);
    if(P.w.rel>0){fx.strokeStyle='rgba(255,200,120,.9)';fx.lineWidth=3;fx.beginPath();fx.arc(x,y,r+12,-Math.PI/2,-Math.PI/2+TAU*(1-P.w.rel/(P.w.d.rel*P.mult.rel)));fx.stroke()}
    if(HM.t>0){const s=8+(.18-HM.t)*20;fx.strokeStyle=HM.k?'rgba(255,70,50,.95)':HM.h?'rgba(255,210,80,.95)':'rgba(255,255,255,.95)';fx.lineWidth=2.5;fx.beginPath();for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){fx.moveTo(x+a*s*.5,y+b*s*.5);fx.lineTo(x+a*s,y+b*s)}fx.stroke()}}
  else if(P&&P.alive&&HM.t>0){const c=worldToScreen(P.x+Math.cos(P.aim)*3,1.1,P.z+Math.sin(P.aim)*3);if(c){const s=10;fx.strokeStyle=HM.k?'rgba(255,70,50,.95)':HM.h?'rgba(255,210,80,.95)':'rgba(255,255,255,.95)';fx.lineWidth=2.5;fx.beginPath();for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){fx.moveTo(c[0]+a*s*.5,c[1]+b*s*.5);fx.lineTo(c[0]+a*s,c[1]+b*s)}fx.stroke()}}
  HM.t=Math.max(0,HM.t-dt);
  if(P&&P.useT>0){const c=worldToScreen(P.x,2.4,P.z);if(c){fx.strokeStyle='rgba(120,255,160,.9)';fx.lineWidth=4;fx.beginPath();fx.arc(c[0],c[1],14,-Math.PI/2,-Math.PI/2+TAU*(1-P.useT/P.useMax));fx.stroke()}}
  if(INP.touch)for(const s of[INP.ls,INP.rs]){if(!s.on)continue;fx.strokeStyle='rgba(255,255,255,.35)';fx.lineWidth=2;fx.beginPath();fx.arc(s.ox,s.oy,60,0,TAU);fx.stroke();
    const dx=s.x-s.ox,dy=s.y-s.oy,dl=Math.hypot(dx,dy),k=Math.min(1,60/Math.max(dl,1));fx.fillStyle=s===INP.rs&&dl>28?'rgba(255,120,90,.55)':'rgba(255,255,255,.4)';fx.beginPath();fx.arc(s.ox+dx*k,s.oy+dy*k,24,0,TAU);fx.fill()}
  if(P&&P.alive&&P.hp<P.hpMax*.35){const a=(1-P.hp/(P.hpMax*.35))*.5*(.7+.3*Math.sin(G.t*6));const g=fx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,'rgba(160,0,0,0)');g.addColorStop(1,`rgba(160,0,0,${a})`);fx.fillStyle=g;fx.fillRect(0,0,w,h)}
  drawMinimap();
}
function FPV(){return VIEW!=='top'}
function drawCrossFP(P,w,h){const x=w/2,y=h/2;const ak=VIEW==='tps'?0:P.adsK||0;
  if(ak>.6&&adsOf(P).scope){drawScope(P,w,h,ak);return}
  fx.globalAlpha=1-ak;const moving=Math.hypot(P.vx,P.vz)>1;const spr=((moving?P.w.d.sprM:P.w.d.spr)+P.w.bloom)*P.mult.spr;
  const r=clamp(Math.tan(spr)/Math.tan(.54)*h/2+4,4,80);fx.beginPath();
  for(let k=0;k<4;k++){const a=k*Math.PI/2;fx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);fx.lineTo(x+Math.cos(a)*(r+8),y+Math.sin(a)*(r+8))}
  fx.strokeStyle='rgba(0,0,0,.55)';fx.lineWidth=4;fx.stroke();fx.strokeStyle=P.w.rel>0?'rgba(255,200,120,.95)':'rgba(255,255,255,.95)';fx.lineWidth=2;fx.stroke();fx.fillStyle='rgba(0,0,0,.55)';fx.fillRect(x-2,y-2,4,4);fx.fillStyle='#fff';fx.fillRect(x-1,y-1,2,2);
  if(P.w.rel>0){fx.strokeStyle='rgba(255,200,120,.9)';fx.lineWidth=3;fx.beginPath();fx.arc(x,y,r+12,-Math.PI/2,-Math.PI/2+TAU*(1-P.w.rel/(P.w.d.rel*P.mult.rel)));fx.stroke()}
  if(HM.t>0){const s=8+(.18-HM.t)*20;fx.strokeStyle=HM.k?'rgba(255,70,50,.95)':HM.h?'rgba(255,210,80,.95)':'rgba(255,255,255,.95)';fx.lineWidth=2.5;fx.beginPath();for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){fx.moveTo(x+a*s*.5,y+b*s*.5);fx.lineTo(x+a*s,y+b*s)}fx.stroke()}
  // 視点を固定する案内
  fx.globalAlpha=1;
  if(!INP.touch&&!document.body.classList.contains('touch')&&!INP.locked&&!INP.noLock&&MODE==='play'){fx.font='700 14px "Zen Kaku Gothic New",sans-serif';fx.fillStyle='rgba(255,255,255,.9)';fx.fillText('クリックで視点を固定（Esc で外す）',x,y+56)}}
// 狙撃銃のスコープ
function drawScope(P,w,h,ak){const x=w/2,y=h/2,r=Math.min(w,h)*.42;fx.save();fx.globalAlpha=Math.min(1,(ak-.6)*2.5);
  fx.fillStyle='#000';fx.beginPath();fx.rect(0,0,w,h);fx.arc(x,y,r,0,TAU,true);fx.fill();
  fx.strokeStyle='rgba(0,0,0,.85)';fx.lineWidth=1.5;fx.beginPath();fx.moveTo(x-r,y);fx.lineTo(x+r,y);fx.moveTo(x,y-r);fx.lineTo(x,y+r);fx.stroke();
  fx.lineWidth=4;fx.beginPath();fx.moveTo(x-r,y);fx.lineTo(x-r*.12,y);fx.moveTo(x+r*.12,y);fx.lineTo(x+r,y);fx.moveTo(x,y+r*.12);fx.lineTo(x,y+r);fx.stroke();
  fx.fillStyle='rgba(255,60,40,.95)';fx.fillRect(x-1.5,y-1.5,3,3);
  const g=fx.createRadialGradient(x,y,r*.8,x,y,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.8)');fx.fillStyle=g;fx.beginPath();fx.arc(x,y,r,0,TAU);fx.fill();
  if(HM.t>0){fx.strokeStyle=HM.k?'rgba(255,70,50,.95)':'rgba(255,255,255,.95)';fx.lineWidth=2.5;fx.beginPath();for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){fx.moveTo(x+a*6,y+b*6);fx.lineTo(x+a*12,y+b*12)}fx.stroke()}
  fx.restore()}
const MMC=document.createElement('canvas');let mmT=0;
function drawMinimap(){
  const c=$('mm'),x=c.getContext('2d'),s=2;c.classList.toggle('big',W.w>100);if(c.width!==W.w*s){c.width=W.w*s;c.height=W.h*s}
  mmT-=1;if(mmT<=0||MMC.width!==W.w*s){mmT=15;MMC.width=W.w*s;MMC.height=W.h*s;const m=MMC.getContext('2d');m.clearRect(0,0,MMC.width,MMC.height);
    for(let z=0;z<W.h;z++)for(let i=0;i<W.w;i++){const k=z*W.w+i;if(!W.seen[k])continue;const t=W.t[k],P=CP[t];
      m.fillStyle=t===CT.WATER?'rgba(40,90,130,.85)':t===CT.INDOOR?'rgba(120,120,110,.55)':t===CT.BUSH||t===CT.TREE?'rgba(60,90,50,.75)':P.los?'rgba(200,205,210,.85)':P.solid?'rgba(150,150,150,.55)':W.flr[k]===1?'rgba(70,72,78,.7)':'rgba(95,95,90,.55)';m.fillRect(i*s,z*s,s,s)}}
  x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(10,12,14,.78)';x.fillRect(0,0,c.width,c.height);x.drawImage(MMC,0,0);
  const P=G.player;
  if(SV&&SV.hide.intel>=1)for(const L of W.loot){if(L.searched)continue;if(L.kind==='$'&&SV.hide.intel<2)continue;x.fillStyle=L.kind==='$'?'#ffd34a':L.kind==='w'?'#c9a46a':'rgba(220,200,150,.6)';x.fillRect(L.x*s-1,L.z*s-1,2,2)}
  for(const e of G.ex){x.strokeStyle=!e.open?'rgba(150,150,150,.6)':P&&!exReady(e,P)?'#5dff8a':'#ffb84a';x.lineWidth=1.5;x.beginPath();x.arc(e.x*s,e.z*s,4,0,TAU);x.stroke()}
  if(SV&&SV.hide.intel>=2&&G.t<40)for(const u of G.units)if(u.alive&&u.d.boss){x.fillStyle='#ff4aa0';x.beginPath();x.arc(u.x*s,u.z*s,3,0,TAU);x.fill()}
  for(const n of G.noise)if(G.t-n.t<2.5){x.strokeStyle=`rgba(255,90,70,${.8-(G.t-n.t)/3})`;x.lineWidth=1;x.beginPath();x.arc(n.x*s,n.z*s,5,0,TAU);x.stroke()}
  if(G.noise.length>30)G.noise.splice(0,10);
  for(const u of G.units){if(!u.alive||u.isPlayer||u.seen<.5)continue;x.fillStyle=hostile(P,u)?'#ff5a4a':'#8be08b';x.beginPath();x.arc(u.x*s,u.z*s,2,0,TAU);x.fill()}
  if(P&&P.alive){x.fillStyle='#ffd66b';x.beginPath();x.arc(P.x*s,P.z*s,2.6,0,TAU);x.fill();x.strokeStyle='#ffd66b';x.lineWidth=1.2;x.beginPath();x.moveTo(P.x*s,P.z*s);x.lineTo((P.x+Math.cos(P.aim)*4)*s,(P.z+Math.sin(P.aim)*4)*s);x.stroke()}
}

/* ================= 流れ ================= */
function demoRaid(){RND=Math.random;const th=MAPKEYS[Math.floor(Math.random()*3)];startRaid({th,kit:rivalKit(RND)});const me=G.player;me.isPlayer=false;me.ai.home=[me.x,me.z];me.ai.lootQ=[];me.ai.leaveT=1e9;G.demoCam={t:0,f:null};G.time=1e9}
function toTitle(){MODE='title';SV=loadSave();show('title');closeInv();$('contB').style.display=SV?'':'none';$('newB').textContent=SV?'はじめから':'はじめる';demoRaid();bgmStart('title');ambSet(G.th)}
function toHub(tab){unlockPtr();MODE='hub';if(tab)HUBTAB=tab;show('hub');closeInv();bgmStart('hub');ambSet('');
  if(SV.lostNote){SV.lostNote=false;writeSave();setTimeout(()=>banner('前回の潜りは途中で閉じられた','戦死として扱った','',3000),300)}
  // 背景はゆっくり流れる地図
  if(!G.units.length||G.over){demoRaid()}renderInv()}
function launchRaid(scav){INP.ads=false;INP.adsT=false;{const b=$('adsB');if(b)b.classList.remove('on')}
  let th=SV.th&&SV.th!=='rand'?SV.th:MAPKEYS[Math.floor(Math.random()*3)];
  let kit=SV.kit;if(scav){kit=scavKit(Math.random,1);kitAdd(kit,mkItem('band'),true)}
  const hpMax=100+10*SV.hide.med;
  SV.inRaid=true;SV.scavRun=scav;SV.stats.raids++;
  // 工房の稼ぎ
  if(SV.hide.work>=1){const g=SV.hide.work>=2?20000:8000;SV.money+=g;SV.workNote=g}
  writeSave();
  RND=Math.random;startRaid({th,kit,scav,hpMax,map:SV.map||'port'});G.startValue=kitValue(kit);G.startKit=new Set(kitAll(kit).map(i=>i.uid));
  MODE='play';show('hud');bgmStart(th);ambSet(th);sfx('start');INP.down=false;INP.aimG=false;G.didPower=false;
  banner(scav?'素潜り':'灰域へ',MD.n+' ・ '+THEMES[th].name+' ・ 残り '+fmtT(G.time),'',3000);
  const touchy='ontouchstart' in window;document.body.classList.toggle('touch',touchy);VIEW=getView();document.body.classList.toggle('fp',VIEW!=='top');CAM.pf=-.08;INP.lockTried=0;
  if(!SV.seen.tut){if(document.body.classList.contains('touch'))$('tut').innerHTML='光る輪＝<b>脱出地点</b>に7秒とどまれば帰れる ／ 入れ物に近づいて <b>調べる</b> ／ <b>持物</b> で持ち物';$('tut').classList.add('on');setTimeout(()=>{$('tut').classList.remove('on')},16000);SV.seen.tut=1}
}
function pauseGame(){if(MODE!=='play')return;unlockPtr();MODE='pause';$('pause').classList.add('on')}
function resumeGame(){MODE='play';$('pause').classList.remove('on');INP.down=false;lockPtr()}
function giveUp(){$('pause').classList.remove('on');MODE='play';const P=G.player;if(P.alive){P.hp=0;kill(P,null,'quit')}}
// 襲撃の終わり → 結果
function raidOver(){
  MODE='menu';closeInv();unlockPtr();INP.down=false;INP.ads=false;const r=G.res,P=G.player,scav=G.scavMode;const kit=P.kit;
  const kinds={out:'脱出成功',dead:'戦死',mia:'行方不明'};
  let lost=0,gained=0,newItems=[];
  if(r.kind==='out'){const all=kitAll(kit);for(const it of all)if(!G.startKit.has(it.uid))newItems.push(it);gained=newItems.reduce((a,i)=>a+itemValue(i),0);
    if(scav){// 寄せ集めの装備ごと倉庫へ
      let sold=0;for(const it of all){if(it.g)delete it.g;if(!gAdd(SV.stash,it)){const p=sellPrice(it);sold+=p;SV.money+=p}}if(sold)r.sold=sold}
    SV.stats.out++;questEvent('out');questEvent('exit',G.ex.find(e=>e.n===r.by)?.id);questEvent('haul',gained)}
  else{if(!scav){lost=kitValue(kit,true);const sec=kit.sec;SV.kit=mkKit();SV.kit.sec=sec;const[w,h]=SEC_SZ[SV.hide.sec];sec.w=w;sec.h=h}
    if(r.kind==='dead')SV.stats.dead++;else SV.stats.mia++}
  for(const f of G.kills){SV.stats.kills++;questEvent('kill',f)}if(G.didPower)questEvent('power');
  SV.stats.best=Math.max(SV.stats.best,gained);SV.stats.earned+=gained;SV.inRaid=false;SV.scavRun=false;writeSave();
  const kc={};G.kills.forEach(f=>kc[f]=(kc[f]||0)+1);
  $('rTitle').textContent=kinds[r.kind];$('rTitle').className=r.kind;
  $('rSub').textContent=(scav?'素潜り ・ ':'')+(r.kind==='out'?r.by+'から帰還':r.kind==='dead'?(r.by?r.by+' に倒された':'力尽きた'):'時間内に脱出できなかった')+' ・ '+fmtT(r.t);
  $('rBody').innerHTML=`<div class="rs"><div><small>倒した数</small><b class="num">${G.kills.length}</b><span>${Object.entries(kc).map(([f,n])=>FACT[f].n+'×'+n).join(' ')||'—'}</span></div>
    <div><small>持ち帰った品</small><b class="num">${r.kind==='out'?yen(gained):'—'}</b><span>${r.kind==='out'?newItems.length+'点':''}</span></div>
    <div><small>失った装備</small><b class="num">${lost?yen(lost):'—'}</b><span>${r.kind!=='out'&&!scav?'隠し袋の中身は無事':scav?'素潜りなので失う物はない':''}</span></div></div>
    ${newItems.length?'<div class="got">'+newItems.slice(0,40).map(it=>itemHTML(it)).join('')+'</div>':''}
    ${r.sold?'<p class="hint">倉庫に入りきらない品は '+yen(r.sold)+' で売った。</p>':''}${SV.workNote?'<p class="hint">工房の稼ぎ '+yen(SV.workNote)+'</p>':''}`;
  SV.workNote=0;show('result');sfx(r.kind==='out'?'exit':'lose');bgmStop()}

/* ================= ループ ================= */
let lastT=0,fpsA=60;
// 描画解像度: 端末の画素比(最大2)×画質GLQ。画素数に上限を置く（大画面・高精細スマホで塗りが重くなりすぎない）
const PXCAP=2.2e6;
function resize(){const dpr=Math.min(devicePixelRatio||1,2);let q=GLQ*dpr;const px=innerWidth*innerHeight*q*q;if(px>PXCAP)q*=Math.sqrt(PXCAP/px);cv.width=Math.round(innerWidth*q);cv.height=Math.round(innerHeight*q);fxc.width=Math.round(innerWidth*dpr);fxc.height=Math.round(innerHeight*dpr);
  const narrow=innerWidth<720;document.documentElement.style.setProperty('--cs',(narrow?Math.max(26,Math.min(34,Math.floor((innerWidth-28)/10))):innerWidth>=1200&&innerHeight>=700?46:innerWidth>=1000&&innerHeight>=560?40:36)+'px');if(MODE==='hub'||invOpen())invDirty()}
// 自動画質: 1.5秒ごとの平均fpsで上げ下げ（下限 0.5）。ソフト描画なら最初から控えめ
let GLQ=SOFTGL?.7:1;addEventListener('resize',resize);
const AQ={t:0,n:0,s:0,up:0,low:0,sh:0};let NOSH=false;
function autoQ(dt,ts){if(FORCEHQ||ts<3000||document.hidden)return;AQ.n++;AQ.s+=dt;if(AQ.s<1.5)return;const f=AQ.n/AQ.s;AQ.n=0;AQ.s=0;
  const qmin=.5/Math.min(devicePixelRatio||1,2);// 画面の画素の半分より粗くはしない
  if(GLQ<=qmin+.001){if(f<30&&PM!==PML){if(++AQ.low>=2)PM=PML}else if(f<24&&PM===PML&&!NOSH){if(++AQ.sh>=2)NOSH=true}}
  if(f<40&&GLQ>qmin){GLQ=Math.max(qmin,+(GLQ-(f<25?.15:.1)).toFixed(2));AQ.up=0;resize()}
  else if(f>57&&GLQ<1){AQ.up++;if(AQ.up>=4){GLQ=Math.min(1,+(GLQ+.1).toFixed(2));AQ.up=0;resize()}}else AQ.up=0}
function frame(ts){
  requestAnimationFrame(frame);let dt=Math.min(.05,(ts-lastT)/1000||.016);lastT=ts;fpsA=lerp(fpsA,1/Math.max(dt,.001),.05);
  autoQ(dt,ts);
  if(MODE==='play'||MODE==='title'||MODE==='hub'){
    let sdt=dt;if(G.slowmo>0){G.slowmo-=dt;sdt*=.35}
    if(MODE!=='play'){demoTick(sdt)}else{const n=Math.ceil(sdt/.02);for(let i=0;i<n;i++){updateRaid(sdt/n,BOT.on?null:playerInput);updateAct(sdt/n)}}
    if(MODE==='play'&&G.over&&G.overT>(G.res.kind==='dead'?2.2:.8))raidOver();
    updateFx(sdt);
  }
  if(MODE==='play'||MODE==='pause')updateHud(dt);
  if(MODE==='hub'&&INV.dirty)renderInv();
  frame.n=(frame.n||0)+1;if(MODE!=='hub'||frame.n%2===0)render(MODE==='hub'?dt*2:dt);drawFx(dt);
}
function demoTick(dt){const n=Math.ceil(dt/.03);for(let i=0;i<n;i++)updateRaid(dt/n,null);
  const dc=G.demoCam;dc.t-=dt;if(dc.t<=0||!dc.f||!dc.f.alive){const al=G.units.filter(u=>u.alive&&u.ai.tgt);const any=G.units.filter(u=>u.alive);dc.f=al.length?al[Math.floor(Math.random()*al.length)]:any[Math.floor(Math.random()*any.length)];dc.t=9}
  G.player=dc.f;INP.aimOff=[0,0];
  if(G.t>200)demoRaid()}

/* ================= テスト用 ================= */
window.__hk={G,W,IT,SV:()=>SV,FAST,BOT,INV,
  setRnd(seed){RND=mulberry(seed)},
  // 描画なしで1回潜る。プレイヤーもAIが動かす（潜りと同じ考え）
  sim(opts){opts=opts||{};FAST.on=true;BOT.on=true;const R=mulberry(opts.seed||1);RND=R;const kit=opts.kit||rivalKit(R);
    startRaid({th:opts.th||'dusk',kit,scav:!!opts.scav,seed:opts.seed||1,map:opts.map});const me=G.player;me.ai.home=[me.x,me.z];me.ai.leaveT=opts.leave||220;me.ai.lootQ=W.loot.slice().sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z)).slice(0,6);me.meds=2;
    let steps=0;while(!G.over&&steps<30*900){updateRaid(1/30,null);if(me.extracted)endRaid('out','bot');steps++}
    const al=G.units.filter(u=>!u.isPlayer);return{res:G.res&&G.res.kind,t:Math.round(G.t),k:me.st.k,kills:G.kills.slice(),dmg:Math.round(me.st.dmg),val:kitValue(me.kit),alive:al.filter(u=>u.alive).length,dead:al.filter(u=>!u.alive).length,bodies:G.lootList.length}},
  newSave:()=>{SV=newSave();writeSave();return SV},toHub,toTitle,launchRaid,raidOver,openInv,closeInv,renderInv,
  hubTab:t=>{HUBTAB=t;renderInv()}};

/* ================= 起動 ================= */
function boot(){
  resize();buildShared();setupTouchButtons();
  $('newB').onclick=()=>{initAudio();sfx('click');if(SV&&!confirm2())return;SV=newSave();writeSave();toHub('gear');setTimeout(()=>$('help').classList.add('on'),200)};
  $('contB').onclick=()=>{initAudio();sfx('click');SV=loadSave();if(SV)toHub('gear')};
  $('helpB').onclick=()=>{initAudio();sfx('click');$('help').classList.add('on')};
  document.querySelectorAll('.closeH').forEach(b=>b.onclick=()=>{$('help').classList.remove('on');sfx('click')});
  document.querySelectorAll('#hTabs button').forEach(b=>b.onclick=()=>{sfx('click');HUBTAB=b.dataset.t;INV.sel=null;renderInv()});
  $('hTitle').onclick=()=>{sfx('click');toTitle()};$('hHelp').onclick=()=>{sfx('click');$('help').classList.add('on')};
  $('rNext').onclick=()=>{sfx('click');toHub('gear')};
  $('resB').onclick=resumeGame;$('quitB').onclick=giveUp;$('pauseB').onclick=pauseGame;$('invX').onclick=closeInv;
  document.querySelectorAll('.muteB').forEach(b=>b.onclick=()=>{initAudio();setMute(!muted)});setMute(muted);
  if(!GLOK){$('nogl').classList.add('on')}
  toTitle();requestAnimationFrame(frame);
}
let newConfirmT=0;function confirm2(){if(performance.now()-newConfirmT<3000)return true;newConfirmT=performance.now();toast('もう一度押すと、今のデータを消してはじめから');return false}
boot();
