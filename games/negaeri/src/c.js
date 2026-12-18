
// ============ 状態 ============
let state='title',T=0,gt=0,camX=0,camY=0,shake=0,hs=0,timeScale=1,endT=0,flashHurt=0,beatT=0;
let P,S,E=[],B=[],O=[],X=[],PA=[],PB=[],FL=[],ZP=[],FF=[],AF=[],AB=[],SL=[],SG=[],lvl=1,xp=0,kills=0,spawnAcc=0,boss=null,bossDone=false,swarms=[],pending=0,ups={};
let AL=[],stage=0,SH=null,shrineI=0,shrineRes=[],traitor=-1,traitorOut=false,betrayed=false,synGot={},daily=false,dayNo=0,stolen=0,bannerT=0,pendReward=0,FAST=false;
const GAME_LEN=420,SHRINES=[100,210,320],BETRAY_T=352;
const ET={wisp:{r:12,hp:12,sp:80,dmg:7,xp:1,eye:[160,235,255]},hopper:{r:15,hp:22,sp:50,dmg:10,xp:2,eye:[255,110,60]},spitter:{r:15,hp:26,sp:62,dmg:8,xp:3,eye:[200,125,255]},brute:{r:30,hp:150,sp:42,dmg:16,xp:8,eye:[255,210,90]},oni:{r:46,hp:3400,sp:66,dmg:20,xp:0,eye:[255,50,80]}};
const AD=[
 {n:'楓',k:'剣',role:'剣士',rgb:[255,138,92],line:'斬撃の威力と範囲 +30%'},
 {n:'玄道',k:'僧',role:'僧',rgb:[127,214,176],line:'経の間隔 -20%、癒し +2'},
 {n:'小鉄',k:'弓',role:'弓取り',rgb:[140,200,255],line:'矢が 1 本増え、威力 +20%'}];
const OMEN={steal:'魂',pass:'素',ff:'誤',away:'離',call:'呼'};
const OMEN_TX={steal:'が魂を掠め取った',pass:'を鬼が素通りした',ff:'の一撃があなたを掠めた',away:'が闇へ離れていく',call:'の足元から鬼が湧いた'};
// 兆しの起きやすさ：裏切り者は段階ごと、人は一定（偶然）
const RATE={steal:[[.06,.12,.2],.035],pass:[[.3,.6,.92],.06],ff:[[.05,.11,.18],.025],away:[[.013,.025,.038],.009],call:[[0,0,.028],0]};
const rate=(a,k)=>a.traitor&&!betrayed?RATE[k][0][stage]:RATE[k][1];
const UPS=[
 {id:'rate',k:'速',n:'速札',d:'札を放つ間隔が 15% 短くなる',m:5},
 {id:'multi',k:'分',n:'分け札',d:'一度に放つ札が 1 枚増える',m:4},
 {id:'pierce',k:'貫',n:'貫く札',d:'札が鬼を 1 体多く貫く',m:3},
 {id:'dmg',k:'焔',n:'焔の墨',d:'札の威力 +30%',m:5},
 {id:'speed',k:'足',n:'軽い足',d:'移動速度 +10%',m:4},
 {id:'vessel',k:'命',n:'太い命',d:'最大の命 +25、命を全て満たす',m:4},
 {id:'orbit',k:'護',n:'護り火',d:'周囲を巡る火の玉が 1 つ増える',m:5},
 {id:'chain',k:'雷',n:'雷札',d:'命中時、近くの鬼へ雷が連鎖する',m:5},
 {id:'burst',k:'爆',n:'爆ぜ札',d:'札が当たると小さく爆ぜる',m:4},
 {id:'magnet',k:'招',n:'招き魂',d:'魂を引き寄せる範囲 +45%',m:3},
 {id:'regen',k:'残',n:'息継ぎ',d:'命が毎秒 0.6 ずつ戻る',m:3},
 {id:'dash',k:'渡',n:'影渡り',d:'ダッシュの間隔 -20%、終わりに光の波を放つ',m:3},
];
const lv=id=>ups[id]||0,alive=i=>AL[i]&&!AL[i].gone;
const SYN=[
 {id:'senmai',n:'千枚札',d:'速札と分け札が重なり、札が 2 枚増え、さらに貫く',req:()=>lv('rate')>=3&&lv('multi')>=2,ap:()=>{S.multi+=2;S.pierce++}},
 {id:'kasha',n:'火車',d:'護り火が当たるたびに爆ぜる',req:()=>lv('orbit')>=2&&lv('burst')>=1,ap:()=>{S.wheel=1}},
 {id:'shokon',n:'招魂',d:'魂を拾うたび命が戻る',req:()=>lv('magnet')>=2&&lv('regen')>=1,ap:()=>{S.soulHeal=.35}},
 {id:'raikyo',n:'雷経',d:'玄道の経が雷を呼ぶ',req:()=>lv('chain')>=1&&lv('a1')>=1,ally:1},
 {id:'kagebashiri',n:'影走り',d:'影渡りのたび、楓が隣に跳んで薙ぐ',req:()=>lv('dash')>=1&&lv('a0')>=1,ally:0},
 {id:'hamaya',n:'破魔矢',d:'小鉄の矢が爆ぜ、どこまでも貫く',req:()=>lv('pierce')>=1&&lv('a2')>=1,ally:2},
];
const syn=id=>{const s=SYN.find(q=>q.id===id);return synGot[id]&&(s.ally===undefined||alive(s.ally)&&!AL[s.ally].down)};
// 日付シードの乱数
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const today=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5)};

function reset(){
  P={x:0,y:0,vx:0,vy:0,r:13,hp:100,max:100,inv:0,dashT:0,dashCd:0,dx:1,dy:0,aim:0,fireT:.3,walk:0,orbA:0,lr:300};
  S={rate:.38,dmg:10,multi:1,pierce:0,spd:205,life:.8,bspd:660,magnet:110,regen:0,orbit:0,chain:0,burst:0,dashCd:1.5,dashWave:0,wheel:0,soulHeal:0};
  E=[];B=[];O=[];X=[];PA=[];PB=[];FL=[];ZP=[];AF=[];AB=[];SL=[];SG=[];lvl=1;xp=0;kills=0;spawnAcc=0;boss=null;bossDone=false;gt=0;pending=0;ups={};
  swarms=[60,150,250,330];timeScale=1;flashHurt=0;camX=0;camY=0;
  stage=0;SH=null;shrineI=0;shrineRes=[];traitorOut=false;betrayed=false;synGot={};stolen=0;bannerT=0;pendReward=0;
  dayNo=today();const rr=daily?mulberry(dayNo*7919+13):R;traitor=rr()*3|0;
  AL=AD.map((d,i)=>{const a=i/3*TAU-1.57;return{d,i,x:Math.cos(a)*70,y:Math.sin(a)*70,vx:0,vy:0,hp:120,mhp:120,down:0,gone:false,leaveT:0,traitor:i===traitor,cd:R()*.5,pw:1,face:0,walk:R()*9,flash:0,eyeT:0,
    mode:'follow',awayT:0,ax:0,ay:0,cnt:{steal:0,pass:0,ff:0,away:0,call:0},real:{steal:0,pass:0,ff:0,away:0,call:0},icons:[],thr:{},hitCd:0,chkT:R(),swing:0,swA:0,revealed:false}});
}
const need=()=>Math.floor(5+lvl*2.6+lvl*lvl*.36);

// ============ 画面内判定 ============
const onScreen=(x,y,m=0)=>Math.abs(x-camX)<W/2/Z-m&&Math.abs(y-camY)<H/2/Z-m;

// ============ 粒子・光 ============
function part(arr,o){if(arr.length>1400)return;o.t=0;o.max=o.life;o.drag=o.drag??3;arr.push(o)}
function sparks(x,y,n,c,sp=220,s=5){for(let i=0;i<n;i++){const a=R()*TAU,v=sp*(.3+R());part(PB,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+R()*.35,c,s:s*(.6+R()*.8),streak:1})}}
function smoke(x,y,n,r){for(let i=0;i<n;i++){const a=R()*TAU,v=40+R()*90;part(PA,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.6+R()*.6,s:r*(.5+R()*.7),grow:1.8,drag:2.5})}}
function boom(x,y,r,dmg,v=1){FL.push({x,y,r:r*3,a:1,life:.35,max:.35});sparks(x,y,14,G_HOT,r*5,6);part(PB,{x,y,vx:0,vy:0,life:.3,ring:r,c:G_WARM,s:1});
  qry(x,y,r+50,e=>{if((e.x-x)**2+(e.y-y)**2<(r+e.r)**2)damage(e,dmg,Math.atan2(e.y-y,e.x-x),160)});sfx.boom(v);shake=Math.max(shake,4*v)}

// ============ 空間ハッシュ ============
const GS=64,GN=4096,gHead=new Int32Array(GN),gNext=new Int32Array(2048);let qs=1;
const gk=(cx,cy)=>(Math.imul(cx,73856093)^Math.imul(cy,19349663))&(GN-1);
function grid(){gHead.fill(-1);for(let i=0;i<E.length&&i<2048;i++){const e=E[i],k=gk(Math.floor(e.x/GS),Math.floor(e.y/GS));gNext[i]=gHead[k];gHead[k]=i}}
function qry(x,y,r,cb){qs++;const x0=Math.floor((x-r)/GS),x1=Math.floor((x+r)/GS),y0=Math.floor((y-r)/GS),y1=Math.floor((y+r)/GS);
  for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++)for(let i=gHead[gk(cx,cy)];i!==-1;i=gNext[i]){const e=E[i];if(e.qs===qs||e.dead)continue;e.qs=qs;cb(e)}}
function nearestE(x,y,r){let best=null,bd=r*r;qry(x,y,r,e=>{const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;best=e}});return best}

// ============ 兆し ============
function omen(a,k,force){a.real[k]++;
  const seen=onScreen(a.x,a.y,10);if(!seen&&!force)return false;
  if(k!=='away'&&a.thr[k]>gt)return false;a.thr[k]=gt+(k==='pass'?5:k==='steal'?2.5:4);
  a.cnt[k]++;a.icons.push({k,t:0});log(`<b style="color:rgb(${a.d.rgb})">${a.d.n}</b>${OMEN_TX[k]}`);sfx.omen();return true}
let logN=0;function log(h){if(FAST)return;const el=$('log'),d=document.createElement('div');d.innerHTML=h;el.prepend(d);while(el.children.length>4)el.lastChild.remove();setTimeout(()=>d.remove(),6100)}
function banner(t,s,dur=2.6){if(FAST)return;$('banner').innerHTML=t+(s?`<small>${s}</small>`:'');$('banner').classList.add('on');bannerT=dur}

// ============ 敵 ============
function spawn(type,x,y){if(E.length>=2000)return null;const d=ET[type],k=type==='oni'?1:1+gt/170;
  const e={type,x,y,vx:0,vy:0,kx:0,ky:0,r:d.r,hp:d.hp*k,mhp:d.hp*k,sp:d.sp*(.9+R()*.2),dmg:d.dmg,xp:d.xp,eye:d.eye,flash:0,ph:R()*TAU,wf:2+R()*2,st:1+R()*2,mode:0,orbCd:0,born:0,dead:false,face:0,qs:0,tg:null,tgT:0};
  E.push(e);return e}
function ringPos(extra=60,dir){const a=dir??R()*TAU,d=Math.hypot(W,H)/2/Z+extra;return[P.x+Math.cos(a)*d,P.y+Math.sin(a)*d]}
function pickType(){const w=[1,gt>35?.38:0,gt>85?.26:0,gt>125?.1+gt/2600:0],sum=w[0]+w[1]+w[2]+w[3];let r=R()*sum,t=0;while(r>w[t]){r-=w[t];t++}return['wisp','hopper','spitter','brute'][t]}
function director(dt){
  if(gt>GAME_LEN-6)return;
  const rate=(1+gt*.02)*(boss?.5:1)*(SH?.8:1);spawnAcc+=dt*rate;
  while(spawnAcc>=1){spawnAcc--;if(E.length>260)break;const[x,y]=ringPos();spawn(pickType(),x,y)}
  if(swarms.length&&gt>=swarms[0]){swarms.shift();const n=24+gt/9|0,d=Math.hypot(W,H)/2/Z+30;for(let i=0;i<n;i++){const a=i/n*TAU;spawn('wisp',P.x+Math.cos(a)*d,P.y+Math.sin(a)*d)}sfx.roar()}
}
function damage(e,d,ang,kb=90){if(e.dead)return;e.hp-=d;e.flash=.08;const m=e.type==='oni'?.06:e.type==='brute'?.4:1;e.kx+=Math.cos(ang)*kb*m;e.ky+=Math.sin(ang)*kb*m;
  if(e.hp<=0)kill(e);else sfx.hit()}
function dropSoul(x,y,v){while(v>0){const s=v>=5?5:1;v-=s;const a=R()*TAU,sp=40+R()*90;X.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,v:s,t:0,heal:false})}}
function kill(e,quiet){e.dead=true;if(!quiet)kills++;smoke(e.x,e.y,e.type==='oni'?30:e.r>20?10:5,e.r*.9);sparks(e.x,e.y,e.type==='oni'?60:8,G_WARM,260);
  if(quiet)return;sfx.kill();dropSoul(e.x,e.y,e.xp);
  if((e.type==='brute'&&R()<.3)||R()<.004)X.push({x:e.x,y:e.y,vx:0,vy:0,v:0,t:0,heal:true});
  if(e.type==='brute'){for(let i=0;i<3;i++){const s=spawn('wisp',e.x+(R()-.5)*30,e.y+(R()-.5)*30);if(s)s.hp*=.6}hs=Math.max(hs,.03)}
  if(e.type==='oni'){boss=null;bossDone=true;$('boss').style.display='none';hs=.2;shake=26;FL.push({x:e.x,y:e.y,r:900,a:1,life:1.2,max:1.2});sfx.boom(2);
    banner('寝返りの鬼を祓った','夜明けは近い',3.5);
    for(let i=0;i<60;i++){const a=R()*TAU,sp=80+R()*260;X.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,v:5,t:0,heal:i<5})}}
}
function enemyAI(e,dt){
  // 狙い：基本はあなた。近くに仲間がいればそちらへ（裏切り者は段階が進むと狙われにくい）
  e.tgT-=dt;if(e.tgT<=0){e.tgT=.6+R()*.5;e.tg=null;if(e.type!=='oni'){let bd=(P.x-e.x)**2+(P.y-e.y)**2;for(const a of AL){if(a.gone||a.down)continue;if(a.traitor&&!betrayed&&R()<rate(a,'pass'))continue;const d=(a.x-e.x)**2+(a.y-e.y)**2;if(d<150*150&&d<bd*.5){bd=d;e.tg=a}}}}
  const tx0=e.tg?e.tg.x:P.x,ty0=e.tg?e.tg.y:P.y;
  const dx=tx0-e.x,dy=ty0-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;let tx=ux*e.sp,ty=uy*e.sp,acc=4;
  e.face=Math.atan2(dy,dx);e.st-=dt;
  const pd=Math.hypot(P.x-e.x,P.y-e.y)||1;
  if(e.type==='wisp'){const w=Math.sin(T*2.3+e.ph)*.5,c=Math.cos(w),s=Math.sin(w);tx=(ux*c-uy*s)*e.sp;ty=(ux*s+uy*c)*e.sp}
  else if(e.type==='hopper'){
    if(e.mode===0&&e.st<=0&&d<420){e.mode=1;e.st=.55}
    else if(e.mode===1){tx=ty=0;acc=10;if(e.st<=0){e.mode=2;e.st=.36;e.lx=ux;e.ly=uy}}
    else if(e.mode===2){tx=e.lx*430;ty=e.ly*430;acc=20;if(e.st<=0){e.mode=0;e.st=1.5+R()}}}
  else if(e.type==='spitter'){
    if(d<230){tx=-ux*e.sp;ty=-uy*e.sp}else if(d<320){tx=-uy*e.sp*.8;ty=ux*e.sp*.8}
    if(e.st<=0&&pd<560){e.st=2.3+R();const lead=pd/190,ax=P.x+P.vx*lead*.5-e.x,ay=P.y+P.vy*lead*.5-e.y,l=Math.hypot(ax,ay)||1;O.push({x:e.x+ax/l*e.r,y:e.y+ay/l*e.r,vx:ax/l*190,vy:ay/l*190,life:4,r:7});sfx.spit()}}
  else if(e.type==='oni')oniAI(e,dt,ux,uy,d,o=>{tx=o[0];ty=o[1];acc=o[2]});
  const k=Math.min(1,dt*acc);e.vx+=(tx-e.vx)*k;e.vy+=(ty-e.vy)*k;
  e.x+=(e.vx+e.kx)*dt;e.y+=(e.vy+e.ky)*dt;const kd=Math.exp(-dt*9);e.kx*=kd;e.ky*=kd;
  if(e.flash>0)e.flash-=dt;if(e.orbCd>0)e.orbCd-=dt;e.born+=dt;
  qry(e.x,e.y,e.r*2,o=>{if(o===e)return;const ox=e.x-o.x,oy=e.y-o.y,m=e.r+o.r,d2=ox*ox+oy*oy;if(d2<m*m&&d2>.01){const dd=Math.sqrt(d2),p=(m-dd)*.5/dd,we=o.type==='oni'?1:e.type==='oni'?0:.5;e.x+=ox*p*we*2;e.y+=oy*p*we*2}});
  if(SH&&e.type!=='oni'){const sx=e.x-SH.x,sy=e.y-SH.y,sd=Math.hypot(sx,sy)||1,m=110+e.r;if(sd<m){e.x=SH.x+sx/sd*m;e.y=SH.y+sy/sd*m}}
  if(P.inv<=0&&pd<e.r+P.r-2&&state==='play')hurt(e.dmg,0);
  // 仲間への接触
  for(const a of AL){if(a.gone||a.down||a.hitCd>0)continue;const m=e.r+12;if((a.x-e.x)**2+(a.y-e.y)**2<m*m){a.hitCd=.5;
    if(e.type!=='oni'&&!(a.traitor&&betrayed)&&R()<rate(a,'pass')){omen(a,'pass');continue}
    a.hp-=e.dmg*.55;a.flash=.12;if(a.hp<=0){a.hp=0;a.down=12;smoke(a.x,a.y,6,12)}}}
}
// 寝返りの鬼：裏切った仲間の型を引き継ぐ
function oniAI(e,dt,ux,uy,d,set){const role=e.role;let tx=ux*e.sp,ty=uy*e.sp,acc=3;
  if(e.mode===0){if(e.st<=0){e.cyc=(e.cyc||0)+1;e.mode=e.cyc%3===0?2:1;e.st=e.mode===1?1:.8;e.k=0}}
  else if(e.mode===2){tx=ty=0;if(e.st<=0){for(let i=0;i<6;i++){const a=i/6*TAU;spawn(i%2?'hopper':'wisp',e.x+Math.cos(a)*90,e.y+Math.sin(a)*90)}sfx.roar();e.mode=0;e.st=2.6}}
  else if(role===0){ // 剣：三連の踏み込み
    if(!e.ch){tx=ty=0;shake=Math.max(shake,2);if(e.st<=0){e.ch=1;e.st=.45;const a=Math.atan2(P.y-e.y,P.x-e.x);e.lx=Math.cos(a);e.ly=Math.sin(a)}}
    else{tx=e.lx*640;ty=e.ly*640;acc=14;if(e.st<=0){e.ch=0;e.k++;SL.push({x:e.x,y:e.y,a:Math.atan2(e.ly,e.lx),r:110,life:.25,col:[190,90,255],evil:1});
      if(Math.hypot(P.x-e.x,P.y-e.y)<120&&P.inv<=0)hurt(16,0);if(e.k>=3){e.mode=0;e.st=2.2}else e.st=.35}}}
  else if(role===1){ // 僧：闇の輪
    tx=ty=0;if(e.st<=0){e.k++;bossRing(e,20,e.k*.15);if(e.k>=3){e.mode=0;e.st=2.4}else e.st=.55}}
  else{ // 弓：距離を取って斉射
    if(d<300){tx=-ux*e.sp*1.4;ty=-uy*e.sp*1.4}else{tx=-uy*e.sp;ty=ux*e.sp}
    if(e.st<=0){e.k++;const a0=Math.atan2(P.y-e.y,P.x-e.x);for(let i=-2;i<=2;i++){const a=a0+i*.16;O.push({x:e.x+Math.cos(a)*40,y:e.y+Math.sin(a)*40,vx:Math.cos(a)*330,vy:Math.sin(a)*330,life:3,r:6,arrow:1})}sfx.arrow();sfx.spit();if(e.k>=4){e.mode=0;e.st=1.8}else e.st=.5}}
  set([tx,ty,acc])}
function bossRing(e,n,off){for(let i=0;i<n;i++){const a=off+i/n*TAU;O.push({x:e.x+Math.cos(a)*50,y:e.y+Math.sin(a)*50,vx:Math.cos(a)*170,vy:Math.sin(a)*170,life:5,r:9})}sfx.spit();shake=Math.max(shake,5)}
function hurt(d,ang){P.hp-=d;P.inv=.9;shake=Math.max(shake,11);hs=.06;flashHurt=1;sfx.hurt();
  for(let i=0;i<10;i++){const a=R()*TAU;part(PB,{x:P.x,y:P.y,vx:Math.cos(a)*200,vy:Math.sin(a)*200,life:.5,c:G_RED,s:7})}
  qry(P.x,P.y,120,e=>{if(e.type!=='oni'){const a=Math.atan2(e.y-P.y,e.x-P.x);e.kx+=Math.cos(a)*380;e.ky+=Math.sin(a)*380}});
  if(P.hp<=0){P.hp=0;state='dying';endT=2;timeScale=.3;sfx.roar()}}

// ============ 仲間 ============
function allyAI(a,dt){
  if(a.gone){if(a.leaveT>0){a.leaveT-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.walk+=dt*8}return}
  a.hitCd-=dt;a.atkT=(a.atkT||0)-dt;if(a.flash>0)a.flash-=dt;if(a.eyeT>0)a.eyeT-=dt;a.swing=Math.max(0,a.swing-dt*4);
  for(const ic of a.icons)ic.t+=dt;a.icons=a.icons.filter(i=>i.t<2.2);
  if(a.down>0){const near=Math.hypot(P.x-a.x,P.y-a.y)<70;a.down-=dt*(near?4:1);if(a.down<=0){a.hp=a.mhp*.5;sparks(a.x,a.y,14,glow(...a.d.rgb),200)}return}
  if(state==='play')a.hp=Math.min(a.mhp,a.hp+dt*1.2);
  // 兆しの判定（1秒ごと）
  a.chkT-=dt;if(a.chkT<=0&&state==='play'){a.chkT+=1;
    if(a.mode==='follow'&&R()<rate(a,'away')){a.mode='away';a.awayT=5;const an=Math.atan2(a.y-P.y,a.x-P.x)+(R()-.5)*1.2;a.ax=P.x+Math.cos(an)*700;a.ay=P.y+Math.sin(an)*700;a.awayDir=an;a.awaySeen=false}
    if(R()<rate(a,'steal')){let best=null,bd=170*170;for(const x of X){if(x.heal||x.t<.3)continue;const d=(x.x-a.x)**2+(x.y-a.y)**2;if(d<bd){bd=d;best=x}}if(best){best.thief=a;omen(a,'steal')}}
    if(a.traitor&&!betrayed&&stage>=1&&R()<.06*stage)a.eyeT=.5;
    rollFF(a);
    if(a.traitor&&!betrayed&&R()<rate(a,'call')){SG.push({x:a.x,y:a.y,t:0,a});omen(a,'call')}
  }
  // 移動
  let tx,ty,sp=235;const n=AL.length,ang=gt*.25+a.i/n*TAU,offR=a.i===2?120:a.i===1?70:90;
  let foe=null;
  if(a.mode==='away'){tx=a.ax;ty=a.ay;sp=200;a.awayT-=dt;
    if(!a.awaySeen&&!onScreen(a.x,a.y,-20)){a.awaySeen=true;omen(a,'away',true)}
    if(a.awayT<=0){a.mode='back';if(a.traitor&&stage>=1){a.ambush=gt+2.5}}}
  else{tx=P.x+Math.cos(ang)*offR;ty=P.y+Math.sin(ang)*offR;
    if(a.mode==='back'&&Math.hypot(P.x-a.x,P.y-a.y)<160)a.mode='follow';if(a.mode==='back')sp=300;
    if(a.i===0){foe=nearestE(a.x,a.y,240);if(foe&&Math.hypot(foe.x-P.x,foe.y-P.y)<300){tx=foe.x-Math.cos(foe.face)*0;ty=foe.y}}
    else foe=nearestE(a.x,a.y,a.i===2?520:170)}
  if(a.ambush&&gt>=a.ambush){a.ambush=0;const n=8+stage*3;for(let i=0;i<n;i++){const[x,y]=ringPos(40,a.awayDir+(R()-.5)*.6);spawn(i%3?'wisp':'hopper',x,y)}}
  const dx=tx-a.x,dy=ty-a.y,dd=Math.hypot(dx,dy);let vx=0,vy=0;
  if(dd>8){const s=Math.min(sp,dd*4);vx=dx/dd*s;vy=dy/dd*s}
  const k=Math.min(1,dt*8);a.vx+=(vx-a.vx)*k;a.vy+=(vy-a.vy)*k;a.x+=a.vx*dt;a.y+=a.vy*dt;treePush(a,11);
  // 遠く離れすぎたら寄せる
  if(a.mode!=='away'&&Math.hypot(P.x-a.x,P.y-a.y)>900){const an=R()*TAU;a.x=P.x+Math.cos(an)*200;a.y=P.y+Math.sin(an)*200}
  a.walk+=Math.hypot(a.vx,a.vy)*dt*.06;
  if(foe)a.face=Math.atan2(foe.y-a.y,foe.x-a.x);else if(Math.hypot(a.vx,a.vy)>20)a.face=Math.atan2(a.vy,a.vx);
  // 攻撃
  a.cd-=dt;if(a.cd>0||a.mode==='away'||state!=='play')return;
  const pw=a.pw;
  if(a.i===0){if(foe&&Math.hypot(foe.x-a.x,foe.y-a.y)<70){a.cd=.72;slash(a,a.face,80*(1+.3*lv('a0'))**.5,20*pw)}}
  else if(a.i===1){if(foe){a.cd=3.6*Math.pow(.8,lv('a1'));const r=150;FL.push({x:a.x,y:a.y,r:300,a:.5,life:.4,max:.4});part(PB,{x:a.x,y:a.y,vx:0,vy:0,life:.5,ring:r,c:G_GREEN,s:1,col:'160,255,200'});sfx.sutra();
    qry(a.x,a.y,r+40,e=>{const d=Math.hypot(e.x-a.x,e.y-a.y);if(d<r+e.r){damage(e,14*pw,Math.atan2(e.y-a.y,e.x-a.x),260);if(syn('raikyo')&&R()<.35)chain(e,12*pw)}});
    const hl=3+2*lv('a1');if(Math.hypot(P.x-a.x,P.y-a.y)<r+30)P.hp=Math.min(P.max,P.hp+hl);for(const b of AL)if(!b.gone&&!b.down&&Math.hypot(b.x-a.x,b.y-a.y)<r+30)b.hp=Math.min(b.mhp,b.hp+hl*2);
    maybeFF(a,r+10)}}
  else{if(foe){a.cd=.62;const nArr=1+lv('a2'),dmg=13*pw*(1+.2*lv('a2'));for(let i=0;i<nArr;i++){const an=a.face+(i-(nArr-1)/2)*.12;AB.push({x:a.x,y:a.y-6,vx:Math.cos(an)*820,vy:Math.sin(an)*820,life:.75,dmg,pierce:syn('hamaya')?6:1,hits:[],a})}sfx.arrow();maybeFF(a,520)}}
}
function slash(a,ang,r,dmg){a.swing=1;a.swA=ang;SL.push({x:a.x,y:a.y,a:ang,r,life:.18,col:a.d.rgb});sfx.slash();
  qry(a.x,a.y,r+40,e=>{const dx=e.x-a.x,dy=e.y-a.y,d=Math.hypot(dx,dy);if(d>r+e.r)return;let da=Math.abs(((Math.atan2(dy,dx)-ang+Math.PI*3)%TAU)-Math.PI);if(da<1.15||d<e.r+10)damage(e,dmg,Math.atan2(dy,dx),180)});
  maybeFF(a,230)}
// 誤射：仲間の攻撃があなたを掠める
function maybeFF(a,range){a.atkT=1.2;a.atkR=range}
function rollFF(a){if(P.inv>0||state!=='play'||!(a.atkT>0))return;const range=a.atkR,d=Math.hypot(P.x-a.x,P.y-a.y);if(d>range)return;if(R()<rate(a,'ff')){
  O.push({x:a.x,y:a.y,vx:(P.x-a.x)/Math.max(d,1)*520,vy:(P.y-a.y)/Math.max(d,1)*520,life:d/520+.1,r:5,ff:a});omen(a,'ff')}}

// ============ 祠 ============
function spawnShrine(){const a=R()*TAU,d=240;const o={x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d};for(let i=0;i<8;i++)treePush(o,40);SH={x:o.x,y:o.y,t:30,i:shrineI};sfx.bell();
  banner(['一','二','三'][shrineI]+'の祠が灯った',traitorOut?'祈れば命が満ちる':'近づけば、一人を追放できる',3)}

// ============ プレイヤー ============
function dash(){if(P.dashCd>0||state!=='play')return;let dx=0,dy=0;const mv=moveVec();if(mv[0]||mv[1]){dx=mv[0];dy=mv[1]}else{dx=Math.cos(P.aim);dy=Math.sin(P.aim)}const l=Math.hypot(dx,dy)||1;
  P.dx=dx/l;P.dy=dy/l;P.dashT=.2;P.dashCd=S.dashCd;P.inv=Math.max(P.inv,.3);sfx.dash();
  if(syn('kagebashiri')){const a=AL[0];a.x=P.x+P.dx*130+P.dy*30;a.y=P.y+P.dy*130-P.dx*30;sparks(a.x,a.y,10,G_WARM,200);slash(a,Math.atan2(P.dy,P.dx),130,34*a.pw)}}
let botMove=null;
function moveVec(){if(botMove)return botMove();let x=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),y=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);
  if(joy.id!==null){const jx=(joy.x-joy.ox)/48,jy=(joy.y-joy.oy)/48,l=Math.hypot(jx,jy);if(l>.15){x=jx/Math.max(1,l);y=jy/Math.max(1,l)}}
  const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y]}
function fire(){const n=S.multi,sp=.13;for(let i=0;i<n;i++){const a=P.aim+(i-(n-1)/2)*sp+(R()-.5)*.03,lx=P.x+Math.cos(P.aim)*16,ly=P.y+Math.sin(P.aim)*12;
  B.push({x:lx,y:ly,vx:Math.cos(a)*S.bspd,vy:Math.sin(a)*S.bspd,life:S.life,pierce:S.pierce,hits:[],a})}
  sparks(P.x+Math.cos(P.aim)*18,P.y+Math.sin(P.aim)*14,2,G_HOT,120,4);sfx.shoot()}
function chain(e,dmg){const pts=[[e.x,e.y]],hit=[e];let cur=e;for(let j=0;j<3;j++){let best=null,bd=180*180;
  qry(cur.x,cur.y,180,o=>{if(hit.includes(o))return;const d2=(o.x-cur.x)**2+(o.y-cur.y)**2;if(d2<bd){bd=d2;best=o}});if(!best)break;hit.push(best);pts.push([best.x,best.y]);damage(best,dmg,Math.atan2(best.y-cur.y,best.x-cur.x),60);cur=best}
  if(pts.length>1){ZP.push({pts,life:.18});FL.push({x:e.x,y:e.y,r:140,a:.8,life:.15,max:.15});sfx.zap()}}

// ============ 更新 ============
function update(dt){
  T+=dt;if(state==='play')gt+=dt;
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('on')}
  const mv=state==='play'?moveVec():[0,0];
  if(P.dashT>0){P.dashT-=dt;P.vx=P.dx*640;P.vy=P.dy*640;if(R()<.4)AF.push({x:P.x,y:P.y,life:.25,aim:P.aim});
    if(P.dashT<=0&&S.dashWave){const r=90+S.dashWave*25;boom(P.x,P.y,r,S.dmg*1.4*S.dashWave,.6)}}
  else{const k=Math.min(1,dt*12);P.vx+=(mv[0]*S.spd-P.vx)*k;P.vy+=(mv[1]*S.spd-P.vy)*k}
  P.x+=P.vx*dt;P.y+=P.vy*dt;treePush(P,P.r);
  const spd=Math.hypot(P.vx,P.vy);P.walk+=spd*dt*.06;
  if(P.inv>0)P.inv-=dt;if(P.dashCd>0)P.dashCd-=dt;
  if(state==='play')P.hp=Math.min(P.max,P.hp+S.regen*dt);
  // 照準
  let near=null,nd=560*560;for(const e of E){const d2=(e.x-P.x)**2+(e.y-P.y)**2;if(d2<nd){nd=d2;near=e}}
  let ta=P.aim;
  if(!touchMode&&!botMove&&T-mouseT<4){ta=Math.atan2(camY+(my-H/2)/Z-P.y,camX+(mx-W/2)/Z-P.x)}else if(near)ta=Math.atan2(near.y-P.y,near.x-P.x);else if(spd>20)ta=Math.atan2(P.vy,P.vx);
  let da=((ta-P.aim+Math.PI*3)%TAU)-Math.PI;P.aim+=da*Math.min(1,dt*18);
  if(state==='play'){P.fireT-=dt;while(P.fireT<=0){fire();P.fireT+=S.rate}}
  grid();
  // 札
  for(const b of B){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
    if(treeHit(b.x,b.y)){b.life=0;sparks(b.x,b.y,5,G_WARM,150,4);continue}
    qry(b.x,b.y,70,e=>{if(b.life<=0||b.hits.includes(e))return;if((e.x-b.x)**2+(e.y-b.y)**2<(e.r+5)**2){b.hits.push(e);const a=Math.atan2(b.vy,b.vx);
      sparks(b.x,b.y,4,G_HOT,200,4);damage(e,S.dmg,a);
      if(S.chain&&R()<.12+.08*S.chain)chain(e,S.dmg*.7);
      if(S.burst)boom(b.x,b.y,30+S.burst*10,S.dmg*(.3+.15*S.burst),.35);
      if(--b.pierce<0)b.life=0}})}
  B=B.filter(b=>b.life>0);
  // 矢
  for(const b of AB){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(treeHit(b.x,b.y)){b.life=0;continue}
    qry(b.x,b.y,60,e=>{if(b.life<=0||b.hits.includes(e))return;if((e.x-b.x)**2+(e.y-b.y)**2<(e.r+4)**2){b.hits.push(e);damage(e,b.dmg,Math.atan2(b.vy,b.vx),120);sparks(b.x,b.y,3,G_BLUE,180,4);
      if(syn('hamaya')&&R()<.4)boom(b.x,b.y,40,b.dmg*.5,.3);if(--b.pierce<0)b.life=0}})}
  AB=AB.filter(b=>b.life>0);
  for(const s of SL)s.life-=dt;SL=SL.filter(s=>s.life>0);
  // 呼び声の陣
  for(const s of SG){s.t+=dt;if(s.t>=1.2&&!s.done){s.done=1;for(let i=0;i<6;i++){const a=i/6*TAU;spawn(i%2?'hopper':'wisp',s.x+Math.cos(a)*60,s.y+Math.sin(a)*60)}sfx.roar()}}SG=SG.filter(s=>s.t<1.8);
  // 護り火
  P.orbA+=dt*3.2;for(let i=0;i<S.orbit;i++){const a=P.orbA+i/S.orbit*TAU,ox=P.x+Math.cos(a)*72,oy=P.y+Math.sin(a)*72;
    qry(ox,oy,60,e=>{if(e.orbCd<=0&&(e.x-ox)**2+(e.y-oy)**2<(e.r+12)**2){e.orbCd=.35;damage(e,S.dmg*.9,a+1.57,140);sparks(ox,oy,4,G_WARM,180,4);if(syn('kasha')&&R()<.5)boom(ox,oy,46,S.dmg*.6,.3)}})}
  for(const e of E)if(!e.dead)enemyAI(e,dt);
  for(const a of AL)allyAI(a,dt);
  // 敵弾
  for(const o of O){o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;if(state==='play'&&P.inv<=0&&(o.x-P.x)**2+(o.y-P.y)**2<(o.r+P.r-3)**2){o.life=0;hurt(o.ff?5:o.r>8?14:9,0)}}
  O=O.filter(o=>o.life>0);
  // 魂
  const mg=S.magnet;for(const x of X){x.t+=dt;
    if(x.thief&&!x.thief.gone&&!x.thief.down){const a=x.thief,dx=a.x-x.x,dy=a.y-x.y,d=Math.hypot(dx,dy)||1;x.vx=dx/d*520;x.vy=dy/d*520;x.x+=x.vx*dt;x.y+=x.vy*dt;
      if(d<14){x.dead=true;sfx.steal();if(a.traitor)stolen+=x.v;else{xp+=x.v}}continue}
    const dx=P.x-x.x,dy=P.y-x.y,d=Math.hypot(dx,dy)||1;
    if(d<mg&&x.t>.25){const s=Math.max(300,900-d*3);x.vx+=(dx/d*s-x.vx)*Math.min(1,dt*8);x.vy+=(dy/d*s-x.vy)*Math.min(1,dt*8)}else{x.vx*=Math.exp(-dt*4);x.vy*=Math.exp(-dt*4)}
    x.x+=x.vx*dt;x.y+=x.vy*dt;
    if(d<P.r+8&&state==='play'){x.dead=true;if(x.heal){P.hp=Math.min(P.max,P.hp+30);sfx.oil();FL.push({x:P.x,y:P.y,r:300,a:.6,life:.4,max:.4})}else{xp+=x.v;if(S.soulHeal)P.hp=Math.min(P.max,P.hp+S.soulHeal*x.v);sfx.pick()}}}
  X=X.filter(x=>!x.dead);if(X.length>500){const a=X.shift();X[0].v+=a.v}
  while(xp>=need()){xp-=need();lvl++;pending++}
  // 演出
  for(const arr of[PA,PB])for(const p of arr){p.t+=dt;const k=Math.exp(-dt*p.drag);p.vx*=k;p.vy*=k;p.x+=p.vx*dt;p.y+=p.vy*dt}
  PA=PA.filter(p=>p.t<p.max);PB=PB.filter(p=>p.t<p.max);
  for(const f of FL)f.life-=dt;FL=FL.filter(f=>f.life>0);for(const z of ZP)z.life-=dt;ZP=ZP.filter(z=>z.life>0);for(const a of AF)a.life-=dt;AF=AF.filter(a=>a.life>0);
  E=E.filter(e=>!e.dead);
  if(state==='play'){director(dt);timeline(dt)}
  if(state==='play'&&pending>0)levelUp();
  if(state==='play'&&gt>=GAME_LEN){state='dawn';endT=4;sfx.dawn();for(const e of E)kill(e,true);E=[];O=[];boss=null;$('boss').style.display='none'}
  if(state==='dying'||state==='dawn'){endT-=dt/timeScale;if(endT<=0)finish(state==='dawn')}
  if(state==='play'&&P.hp<P.max*.28){beatT-=dt;if(beatT<=0){beatT=.85;sfx.beat();flashHurt=Math.max(flashHurt,.35)}}
  flashHurt=Math.max(0,flashHurt-dt*2.2);
  intensity=lerp(intensity,state==='play'?(boss?1:clamp(E.length/110,0,1)):0,Math.min(1,dt*.8));
}
// 時間の流れ：祠、段階、裏切り
function timeline(dt){
  if(shrineI<SHRINES.length&&gt>=SHRINES[shrineI]&&!SH)spawnShrine();
  if(SH){SH.t-=dt;if(Math.hypot(P.x-SH.x,P.y-SH.y)<48){openShrine();return}
    if(SH.t<=0){shrineRes[SH.i]=traitorOut?'・':'⬛';banner('祠の灯が消えた','',2);SH=null;shrineI++;stage=Math.max(stage,Math.min(2,shrineI))}}
  if(!betrayed&&gt>=BETRAY_T)betray();
}
function betray(){betrayed=true;const t=AL[traitor];let x,y;if(SH){shrineRes[SH.i]='⬛';SH=null}shrineI=SHRINES.length;
  if(!t.gone){x=t.x;y=t.y;t.gone=true;t.leaveT=0;t.revealed=true;banner(`${t.d.n}「……ここまでだ」`,'仲間の一人が、夜に寝返った',4);}
  else{[x,y]=ringPos(20);banner(`${t.d.n}が戻ってきた`,'追放された者が、鬼となって',4)}
  const e=spawn('oni',x,y);e.role=traitor;e.hp=e.mhp=(3000+stolen*22)*(1+.22*lv('a'+traitor))*(t.banished?.55:1)*(1+.12*AL.filter(a=>!a.gone).length);e.st=2.5;e.ally=t;boss=e;
  $('bn').textContent=`寝返りの鬼・${t.d.n}`;$('boss').style.display='block';sfx.betray();shake=18;hs=.25;FL.push({x,y,r:700,a:1,life:1,max:1});
  for(let i=0;i<50;i++){const a=R()*TAU;part(PB,{x,y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,life:.9,c:G_VIO,s:14})}}
