// ============ 定義 ============
const LV_NAME=['小銃弾','強装弾','重機弾','徹甲弾','炸裂弾','焼夷弾','高速徹甲','榴弾','特殊榴弾','雷鳴弾','金剛弾','天弾'];
const MAXLV=LV_NAME.length;
const DMG=[1,2.2,5,11,24,52,115,250,550,1200,2600,5600];
const LVC=['#6f7a4a','#8a8f3a','#3f7f6e','#46619a','#74509a','#ad4430','#c66a1c','#b8921e','#a9b3b8','#e4c048','#e8e2d0','#ff6a30'];
const ROUNDS=40;
const RANGE_Y=110,FW=400,LINE=600,GUNX=200,GUNY=660;
const ET={
  inf:{n:'歩兵',hp:3,spd:24,arm:0,r:7,rew:3,atk:2,cost:1},
  run:{n:'突撃兵',hp:2,spd:48,arm:0,r:6,rew:3,atk:2,cost:1.2},
  bike:{n:'側車',hp:9,spd:66,arm:0,r:11,rew:7,atk:4,cost:3},
  truck:{n:'輸送車',hp:42,spd:24,arm:1,r:18,rew:14,atk:0,ram:14,cost:6},
  apc:{n:'装甲車',hp:100,spd:17,arm:4,r:17,rew:30,atk:6,cost:12},
  tank:{n:'戦車',hp:260,spd:11,arm:10,r:23,rew:90,atk:0,shell:9,stop:330,rof:3.4,cost:30},
  heavy:{n:'重戦車',hp:650,spd:7,arm:20,r:31,rew:420,atk:0,shell:15,stop:270,rof:2.6,cost:150},
};
const UPS=[
  {id:'rate',k:'銃',n:'銃身',d:'連射が15%速くなる',max:8,c:28},
  {id:'belt',k:'帯',n:'弾帯',d:'弾帯に積める箱 +1',max:4,c:24},
  {id:'depot',k:'庫',n:'弾薬庫',d:'弾薬庫の棚 +4',max:2,c:55},
  {id:'qual',k:'質',n:'補給の質',d:'補給で届く箱が上の数字になりやすい',max:6,c:30},
  {id:'sand',k:'嚢',n:'砂嚢',d:'陣地の耐久 +30、全て直す',max:6,c:32},
  {id:'mortar',k:'砲',n:'砲撃',d:'',max:5,c:45},
];
// ============ 状態 ============
let state='title',T=0,wave=1,hp=100,hpMax=100,money=0,kills=0,bestLv=1,daily=false,dayNo=0,overtime=false,wonOnce=false;
let slots=[],belt=[],up={},enemies=[],bullets=[],shells=[],fx=[],corpses=[],floats=[];
let spawnQ=[],waveT=0,waveDur=0,gun={a:-Math.PI/2,cd:0,recoil:0,flash:0,tgt:null},mortar={cd:0,pend:0,x:0,y:0};
let emergT=0,shake=0,speedX=1,rs=R,banner={t:'',s:'',a:0},buys=0,waveKills=0,lastDmg=0,flyBoxes=[];
let onUI=()=>{},onEnd=()=>{},onShop=()=>{};
const rows=()=>2+(up.depot||0),nslots=()=>rows()*4,beltCap=()=>3+(up.belt||0);
const fireRate=()=>5*Math.pow(1.15,up.rate||0);
const qualBase=()=>1+Math.floor((up.qual||0)/2),qualP=()=>((up.qual||0)%2)*.5;
const boxCost=()=>Math.round(6*Math.pow(1.16,wave-1)*Math.pow(1.55,qualBase()-1));
const mortarMax=()=>24-(up.mortar||0)*2.5;
const mortarDmg=()=>50*Math.pow(1.7,(up.mortar||1)-1)*Math.pow(1.2,wave-1);
const upCost=u=>Math.round(u.c*Math.pow(1.75,up[u.id]||0)*Math.pow(1.08,wave-1));
const hpMul=w=>Math.pow(1.24,w-1),armMul=w=>1+.07*(w-1),rewMul=w=>Math.pow(1.17,w-1);
const repairCost=()=>Math.round(14*Math.pow(1.15,wave-1));

function newRun(d){daily=d;dayNo=today();rs=d?rng(dayNo*7919+31):rng(R()*1e9|0);
  state='play';T=0;wave=1;hpMax=100;hp=100;money=0;kills=0;bestLv=1;overtime=false;wonOnce=false;buys=0;
  up={rate:0,belt:0,depot:0,qual:0,sand:0,mortar:0};slots=Array(16).fill(0);belt=[];enemies=[];bullets=[];shells=[];fx=[];corpses=[];floats=[];flyBoxes=[];
  for(let i=0;i<6;i++)slots[i]=1;slots[6]=2;
  gun={a:-Math.PI/2,cd:0,recoil:0,flash:0,tgt:null};mortar={cd:0,pend:0,x:0,y:0};
  layout();startWave()}
function startWave(){state='play';waveT=0;waveKills=0;spawnQ=buildWave(wave);waveDur=spawnQ.length?spawnQ[spawnQ.length-1].t:10;waveTotal=spawnQ.length;
  // 波の頭に無料の補給2箱
  for(let k=0;k<2;k++)addBox(qualBase());
  ban(wave===12?'最終波':`第${wave}波`,waveNote(wave),2.4);sfx.horn();onUI()}
function waveNote(w){if(w===12)return'重戦車が来る。いちばん大きな箱を用意しろ';if(w===6)return'戦車が来る。装甲は細い弾を弾く';if(w===5)return'装甲車が来る';if(w===3)return'側車は速い';if(w>12&&w%4===0)return'重戦車、再び';return overtime?'延長戦':''}
function buildWave(w){const q=[];const budget=16*Math.pow(1.3,w-1);let b=budget;const dur=16+Math.min(w,16)*1.4;
  const pool=['inf','inf','inf'];if(w>=2)pool.push('run','run');if(w>=3)pool.push('bike');if(w>=4)pool.push('truck');if(w>=5)pool.push('apc');if(w>=8)pool.push('tank');
  const boss=w===6?'tank':(w===12||(w>12&&w%4===0))?'heavy':null;
  if(boss){q.push({t:dur*.55,type:boss,x:200});b-=ET[boss].cost*(boss==='heavy'?.6:.6)}
  if(w===5)q.push({t:dur*.4,type:'apc',x:140},{t:dur*.42,type:'apc',x:260}),b-=18;
  let t=1.2,tries=0;
  while(b>0&&tries++<500){let ty=pool[rs()*pool.length|0];const c=ET[ty].cost;if(c>b&&ty!=='inf')continue;
    if(ty==='inf'||ty==='run'){const n=3+(rs()*4|0),cx=40+rs()*320;for(let i=0;i<n;i++)q.push({t:t+i*.25,type:ty,x:clamp(cx+(rs()-.5)*70,25,375)});b-=c*n}
    else{q.push({t,type:ty,x:50+rs()*300});b-=c}
    t+=dur/Math.max(6,budget/2.5)*(.6+rs()*.8)}
  const tm=q.reduce((m,e)=>Math.max(m,e.t),0)||1;for(const e of q)if(e.type!=='heavy'&&e.type!=='tank'||!boss)e.t=e.t/tm*dur;
  q.sort((a,b)=>a.t-b.t);return q}
function spawn(type,x,y=-10){const d=ET[type],w=wave;const e={type,x,y,hp:d.hp*hpMul(w),max:d.hp*hpMul(w),arm:d.arm*armMul(w),spd:d.spd*(.9+rs()*.2),r:d.r,rew:Math.max(1,Math.round(d.rew*1.3*rewMul(w))),
  st:'move',t:rs()*10,ph:rs()*TAU,fire:1+rs()*2,hitT:0,stopY:d.stop?d.stop+(rs()-.5)*40:LINE-4-rs()*6};enemies.push(e);return e}
function addBox(lv){const n=nslots();for(let i=0;i<n;i++)if(!slots[i]){slots[i]=lv;return i}return -1}
function buyBox(){if(state!=='play')return false;const c=boxCost();if(money<c){sfx.deny();return false}const lv=qualBase()+(rs()<qualP()?1:0);const i=addBox(lv);if(i<0){sfx.deny();return false}money-=c;buys++;sfx.buy();bestLv=Math.max(bestLv,lv);onUI();flyBoxes.push({from:'buy',to:i,t:0});return true}
function feed(i){if(state!=='play'&&state!=='shop')return false;if(!slots[i])return false;if(belt.length>=beltCap()){sfx.deny();return false}belt.push({lv:slots[i],n:ROUNDS});flyBoxes.push({from:i,to:'belt',lv:slots[i],t:0});slots[i]=0;sfx.feed();return true}
function merge(i,j){if(i===j||!slots[i]||slots[i]!==slots[j]||slots[i]>=MAXLV)return false;slots[j]=slots[i]+1;slots[i]=0;bestLv=Math.max(bestLv,slots[j]);sfx.merge(slots[j]);mergeFx(j);return true}
function moveBox(i,j){if(slots[j]||!slots[i])return false;slots[j]=slots[i];slots[i]=0;return true}
let mergeFx=()=>{};
function fireMortar(){if(state!=='play'||mortar.cd>0||!up.mortar||mortar.pend>0)return false;let best=null,bs=0;
  for(const e of enemies){if(e.hp<=0)continue;let s=0;for(const o of enemies)if(o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<60)s+=Math.min(o.hp,mortarDmg())+(o.type==='tank'||o.type==='heavy'?200:0)+o.y*.05;if(s>bs){bs=s;best=e}}
  if(!best){sfx.deny();return false}mortar.x=best.x;mortar.y=best.y+best.spd*1.1;mortar.pend=1.1;mortar.cd=mortarMax();sfx.whistle();return true}
// ============ 進行 ============
function dmgEnemy(e,raw,kind){if(e.hp<=0)return 0;const d=kind==='mortar'?Math.max(raw*.5,raw-e.arm*.5):Math.max(raw*.08,raw-e.arm);e.hp-=d;e.hitT=.08;lastDmg=d;
  if(e.hp<=0)killEnemy(e);return d}
function killEnemy(e){kills++;waveKills++;money+=e.rew;floats.push({x:e.x,y:e.y,t:0,s:'+'+e.rew});
  const big=e.type==='truck'||e.type==='apc'||e.type==='tank'||e.type==='heavy'||e.type==='bike';
  if(big){explode(e.x,e.y,e.r*1.4,e.type==='heavy'?2.2:e.type==='tank'?1.6:1);if(e.type==='truck'&&e.y<LINE-40)for(let k=0;k<3;k++)spawn('inf',e.x+(k-1)*14,e.y+6).hp=ET.inf.hp*hpMul(wave)}
  else sfx.die();corpses.push({type:e.type,x:e.x,y:e.y,t:0,ph:e.ph,big});onUI()}
function explode(x,y,r,s){fx.push({k:'boom',x,y,r,t:0,life:.55+s*.15});for(let i=0;i<10+s*8;i++){const a=R()*TAU,v=40+R()*120*s;fx.push({k:'deb',x,y,z:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5,vz:80+R()*200*s,t:0,life:1+R()*.6})}
  for(let i=0;i<4+s*3;i++)fx.push({k:'smoke',x:x+(R()-.5)*r,y:y+(R()-.5)*r*.5,t:0,life:1.6+R()*1.4,r:r*(.5+R()*.6)});sfx.boom(s);shake=Math.max(shake,4*s)}
function pickTarget(){let best=null,bs=-1e9;for(const e of enemies){if(e.hp<=0||e.y<RANGE_Y)continue;let s=e.y-Math.abs(e.x-GUNX)*.15;if(e.st==='atk')s+=200;if(gun.tgt===e)s+=25;if(s>bs){bs=s;best=e}}return best}
function stepGun(dt){gun.recoil*=Math.exp(-dt*18);gun.flash-=dt;gun.cd-=dt;
  if(!gun.tgt||gun.tgt.hp<=0||(T*10|0)%3===0)gun.tgt=pickTarget();const e=gun.tgt;if(!e)return;
  const dx=e.x-GUNX,dy=e.y-GUNY,dist=Math.hypot(dx,dy),tt=dist/1300;const ly=e.st==='move'?e.y+e.spd*tt:e.y;
  const want=Math.atan2(ly-GUNY,e.x-GUNX);let da=want-gun.a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;const turn=7*dt;gun.a+=clamp(da,-turn,turn);
  if(Math.abs(da)<.12&&gun.cd<=0){if(!belt.length){sfx.dry();gun.cd=.3;return}
    const b=belt[0];const sp=(R()-.5)*.016;const a=gun.a+sp;const mx=GUNX+Math.cos(a)*34,my=GUNY+Math.sin(a)*34;
    bullets.push({x:mx,y:my,px:mx,py:my,vx:Math.cos(a)*1300,vy:Math.sin(a)*1300,lv:b.lv,d:DMG[b.lv-1],life:.8,pierce:b.lv>=7?1:0,hit:null});
    b.n--;if(b.n<=0)belt.shift();gun.cd+=1/fireRate();if(gun.cd<0)gun.cd=0;gun.recoil=1;gun.flash=.05;sfx.shot(b.lv);
    fx.push({k:'case',x:GUNX+14,y:GUNY+4,z:6,vx:60+R()*70,vy:20+R()*30,vz:120+R()*80,t:0,life:1.4,lv:b.lv})}}
function stepBullets(dt){for(const b of bullets){b.px=b.x;b.py=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  for(const e of enemies){if(e.hp<=0||e===b.hit)continue;const ex=e.x-b.px,ey=e.y-b.py,lx=b.x-b.px,ly=b.y-b.py,L2=lx*lx+ly*ly;const t=clamp((ex*lx+ey*ly)/L2,0,1);const cx=b.px+lx*t-e.x,cy=b.py+ly*t-e.y;
    if(cx*cx+cy*cy<(e.r+2+b.lv*.4)**2){const d=dmgEnemy(e,b.d,'gun');const pierced=d<b.d*.35;
      fx.push({k:pierced?'ping':'spark',x:b.px+lx*t,y:b.py+ly*t,t:0,life:.18,lv:b.lv});if(pierced)sfx.ping();else sfx.hit(b.lv>=4);
      if(b.lv>=5){const sr=14+b.lv*3;for(const o of enemies)if(o!==e&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<sr+o.r)dmgEnemy(o,b.d*.4,'gun');fx.push({k:'pop',x:e.x,y:e.y,r:sr,t:0,life:.25,lv:b.lv})}
      if(b.pierce>0&&!pierced){b.pierce--;b.hit=e}else{b.life=0;break}}}
  if(b.y<-40||b.x<-60||b.x>FW+60)b.life=0}
  bullets=bullets.filter(b=>b.life>0)}
function stepEnemies(dt){for(const e of enemies){if(e.hp<=0)continue;e.t+=dt;e.hitT-=dt;const d=ET[e.type];
  if(e.st==='move'){e.y+=e.spd*dt;if(e.type==='inf'||e.type==='run')e.x+=Math.sin(e.t*1.3+e.ph)*10*dt;e.x=clamp(e.x,20,380);
    if(d.stop&&e.y>=e.stopY){e.st='siege'}else if(e.y>=e.stopY){e.y=e.stopY;e.st='atk';if(d.ram){hitBase(d.ram*Math.sqrt(hpMul(wave)));explode(e.x,e.y,20,1);e.hp=0;continue}}}
  else if(e.st==='atk'){hitBase(d.atk*Math.sqrt(hpMul(wave))*dt,true);if(R()<dt*3)fx.push({k:'mflash',x:e.x,y:e.y-6,t:0,life:.06})}
  else if(e.st==='siege'){e.fire-=dt;if(e.fire<=0){e.fire=d.rof*(.85+R()*.3);shells.push({x:e.x,y:e.y,tx:80+R()*240,ty:LINE+6,t:0,dur:1.1,dmg:d.shell*Math.sqrt(hpMul(wave))});fx.push({k:'mflash',x:e.x,y:e.y+e.r*.6,t:0,life:.12,big:1});sfx.thud()}}}
  enemies=enemies.filter(e=>e.hp>0);
  for(const s of shells){s.t+=dt;if(s.t>=s.dur){hitBase(s.dmg);explode(s.tx,s.ty,22,.9);s.done=1}}shells=shells.filter(s=>!s.done)}
function hitBase(d,cont){hp-=d;if(!cont){shake=Math.max(shake,6)}if(hp<=0&&state==='play'){hp=0;lose()}}
function stepFx(dt){for(const f of fx){f.t+=dt;if(f.k==='deb'||f.k==='case'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=600*dt;if(f.z<0){f.z=0;f.vz*=-.35;f.vx*=.5;f.vy*=.5;if(f.k==='case'&&Math.abs(f.vz)>20)sfx.tink()}}if(f.k==='smoke'){f.y-=8*dt;f.x+=6*dt}}
  fx=fx.filter(f=>f.t<f.life);for(const c of corpses)c.t+=dt;corpses=corpses.filter(c=>c.t<(c.big?14:8));if(corpses.length>140)corpses.splice(0,corpses.length-140);
  for(const f of floats)f.t+=dt;floats=floats.filter(f=>f.t<1);for(const f of flyBoxes)f.t+=dt*4;flyBoxes=flyBoxes.filter(f=>f.t<1);banner.a-=dt*.45;shake*=Math.exp(-dt*9)}
function ban(t,s,a=2){banner={t,s,a}}
function gameTick(dt){if(state!=='play'){stepFx(dt);return}T+=dt;waveT+=dt;
  while(spawnQ.length&&spawnQ[0].t<=waveT){const s=spawnQ.shift();spawn(s.type,s.x)}
  stepGun(dt);stepBullets(dt);stepEnemies(dt);stepFx(dt);
  if(mortar.cd>0)mortar.cd-=dt;if(mortar.pend>0){mortar.pend-=dt;if(mortar.pend<=0){const r=60;for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-mortar.x,e.y-mortar.y)<r+e.r)dmgEnemy(e,mortarDmg(),'mortar');explode(mortar.x,mortar.y,40,1.8)}}
  // 弾切れ救済
  const any=belt.length||slots.some(v=>v);if(!any&&money<boxCost()){emergT+=dt;if(emergT>4){emergT=0;addBox(1);ban('緊急補給','小銃弾がひと箱届いた',1.6)}}else emergT=0;
  if(state==='play'&&!spawnQ.length&&!enemies.length&&!shells.length)waveClear()}
function waveClear(){state='shop';const bonus=Math.round(16*rewMul(wave));money+=bonus;
  if(wave===12&&!wonOnce){wonOnce=true;sfx.win();onEnd(true);return}
  sfx.win();onShop(bonus)}
function lose(){state='end';sfx.lose();explode(200,LINE,50,2);onEnd(false)}
function nextWave(){wave++;if(wave>12)overtime=true;startWave()}
function buyUp(id){if(id==='repair'){const c=repairCost();if(money<c||hp>=hpMax)return false;money-=c;hp=Math.min(hpMax,hp+hpMax*.5);return true}
  const u=UPS.find(u=>u.id===id);if(!u||(up[id]||0)>=u.max)return false;const c=upCost(u);if(money<c)return false;money-=c;up[id]=(up[id]||0)+1;
  if(id==='sand'){hpMax+=30;hp=hpMax}if(id==='depot')layout();if(id==='belt')layout();if(id==='mortar'&&up.mortar===1)mortar.cd=0;return true}
