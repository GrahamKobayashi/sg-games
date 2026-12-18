// ============ 定義 ============
const SEG=30,LEG=11000,LEGS=4,G=1500;
const LEGN=['第一区','第二区','第三区','終区'];
const UPS=[
  {id:'eng',k:'機',n:'発動機',d:'最高速 +10%',max:4,c:25},
  {id:'tank',k:'缶',n:'燃料缶',d:'燃料の減りが12%遅く',max:4,c:22},
  {id:'arm',k:'甲',n:'装甲板',d:'装甲 +25、全て直す',max:4,c:28},
  {id:'gun',k:'銃',n:'機銃',d:'威力と連射 +25%',max:4,c:25},
  {id:'gyro',k:'輪',n:'回転機',d:'宙返りが15%速く',max:3,c:22},
  {id:'fix',k:'修',n:'修理',d:'装甲を半分直す',max:99,c:14},
];
// ============ 状態 ============
let state='title',T=0,seed=1,daily=false,rs=R,leg=0,time=0,scrap=0,kills=0,flipsTot=0,bestAir=0,dist=0,endWhy='',up={};
let car,pts=[],gaps=[],props=[],enemies=[],bullets=[],ebullets=[],parts=[],pops=[],shake=0,holding=false,spawnT=2,camX=0,camY=0,camS=1;
let onUI=()=>{},onEnd=()=>{},onCP=()=>{},say=()=>{};
// ============ 地形 ============
function genTerrain(){rs=rng(seed);pts=[];gaps=[];props=[];let x=0,y=0,i=0;const total=LEG*LEGS+2000;const put=yy=>{pts.push(yy);i++};
  for(let k=0;k<40;k++)put(0);
  while(pts.length*SEG<total){const lg=Math.floor(pts.length*SEG/LEG),d=Math.min(1,lg/3);const r=rs();const cpNear=(pts.length*SEG)%LEG>LEG-900||(pts.length*SEG)%LEG<500;
    const y0=pts[pts.length-1];
    if(cpNear){for(let k=0;k<10;k++)put(y0);continue}
    if(r<.3){// うねる丘
      const n=10+(rs()*20|0),A=40+rs()*90*(.6+d),f=(1+(rs()*2|0))*Math.PI/n;for(let k=1;k<=n;k++)put(y0+Math.sin(k*f)*A*(k<n/2?1:1))}
    else if(r<.48){// 踏切台＋裂け目
      const rh=50+rs()*50;for(let k=1;k<=6;k++)put(y0+rh*(k/6)**1.6);const gx=pts.length*SEG;const gw=140+rs()*160*(.5+d);gaps.push([gx,gx+gw]);for(let k=0;k<Math.ceil(gw/SEG);k++)put(y0-40);for(let k=0;k<8;k++)put(y0-30+k*3)}
    else if(r<.62){// 大きな下り坂から上り
      const n=14+(rs()*10|0),A=120+rs()*120;for(let k=1;k<=n;k++)put(y0-A*Math.sin(k/n*Math.PI/2));for(let k=1;k<=n;k++)put(y0-A+A*.8*Math.sin(k/n*Math.PI/2)**2)}
    else if(r<.76){// 跳び台
      for(let k=1;k<=5;k++)put(y0+k*14);for(let k=0;k<4;k++)put(y0-10);}
    else if(r<.88){// 台地
      const h=60+rs()*80;for(let k=1;k<=4;k++)put(y0+h*k/4);for(let k=0;k<8+(rs()*8|0);k++)put(y0+h);for(let k=1;k<=6;k++)put(y0+h-h*k/6)}
    else{for(let k=0;k<6+(rs()*8|0);k++)put(y0+(rs()-.5)*6)}}
  // ならし
  for(let p=0;p<2;p++)for(let k=1;k<pts.length-1;k++)if(!inGap(k*SEG)&&!inGap((k+1)*SEG)&&!inGap((k-1)*SEG))pts[k]=(pts[k-1]+pts[k]*2+pts[k+1])/4;
  // 飾り
  for(let x=300;x<total;x+=80+rs()*260){if(inGap(x)||inGap(x+40))continue;const q=rs();props.push({x,k:q<.3?'tree':q<.5?'sign':q<.7?'wreck':q<.85?'pole':'rock',s:.7+rs()*.6,v:rs()})}}
function inGap(x){for(const g of gaps)if(x>g[0]&&x<g[1])return true;return false}
function gapAt(x){for(const g of gaps)if(x>g[0]&&x<g[1])return g;return null}
function hRaw(x){const i=Math.floor(x/SEG),f=x/SEG-i;const a=pts[clamp(i,0,pts.length-1)],b=pts[clamp(i+1,0,pts.length-1)];const t=(1-Math.cos(f*Math.PI))/2;return a+(b-a)*t}
function h(x){return inGap(x)?-1e5:hRaw(x)}
const slope=x=>Math.atan2(hRaw(x+6)-hRaw(x-6),12);
// ============ 開始 ============
function newRun(d){daily=d;seed=d?today()*13+7:(R()*1e9|0);genTerrain();state='play';T=0;leg=0;time=0;scrap=0;kills=0;flipsTot=0;bestAir=0;dist=0;endWhy='';up={};
  enemies=[];bullets=[];ebullets=[];parts=[];pops=[];spawnT=3;
  car={x:200,y:hRaw(200),vx:250,vy:0,a:0,w:0,gr:true,fuel:100,armor:100,armMax:100,boost:0,rot:0,crash:0,inv:0,gunT:0,flash:0,air:0};camX=car.x;camY=car.y;pop('第一区','燃料が尽きる前に、関門まで',2);onUI()}
const vmax=()=>430*(1+.1*(up.eng||0)),flipW=()=>7.6*(1+.15*(up.gyro||0)),burn=()=>3.0*Math.pow(.88,up.tank||0),gunK=()=>1+.25*(up.gun||0);
// ============ 車 ============
function press(){holding=true;if(state!=='play')return;if(car.gr&&car.crash<=0)jump()}
function release(){holding=false}
function jump(){const s=slope(car.x);const sp=car.vx*Math.cos(s)+car.vy*Math.sin(s);car.vx=sp*Math.cos(s)-Math.sin(s)*700;car.vy=sp*Math.sin(s)+Math.cos(s)*700;car.gr=false;car.rot=0;car.air=0;car.y+=2;sfx.jump();dust(car.x,car.y,8)}
function stepCar(dt){const c=car;c.inv-=dt;c.flash-=dt;
  if(c.crash>0){c.crash-=dt;c.a+=c.w*dt;c.w*=.97;c.vx*=.985;c.x+=c.vx*dt;c.vy-=G*dt;c.y+=c.vy*dt;const gy=h(c.x);if(c.y<gy){c.y=gy;c.vy=Math.abs(c.vy)*.3;c.vx*=.8}
    if(c.crash<=0){c.a=slope(c.x);c.y=Math.max(c.y,hRaw(c.x));c.gr=true;c.w=0;c.vx=Math.max(160,c.vx);c.vy=0;c.inv=1.2}return}
  if(c.boost>0)c.boost-=dt;
  if(c.gr){const gp=gapAt(c.x+2);if(gp){c.gr=false;c.rot=0;c.air=0}else{
    const s=slope(c.x);let sp=c.vx*Math.cos(s)+c.vy*Math.sin(s);const vm=vmax()*(c.boost>0?1.4:1)*(c.fuel>0?1:.25);
    sp+=((sp<vm?560:-200)-G*Math.sin(s)*.75)*dt;if(c.boost>0&&sp<vm)sp+=900*dt;sp=Math.max(sp,c.fuel>0?90:0);
    const nx=c.x+sp*Math.cos(s)*dt;const vx=sp*Math.cos(s),vy=sp*Math.sin(s);
    // 稜線で浮く
    const by=c.y+vy*dt-.5*G*dt*dt;if(by>h(nx)+1.2&&sp>200){c.gr=false;c.vx=vx;c.vy=vy;c.rot=0;c.air=0}
    else{c.x=nx;c.y=hRaw(nx);c.vx=vx;c.vy=vy;c.a+=(s-c.a)*Math.min(1,dt*18);c.w=0}
    if(c.fuel<=0&&sp<5)return out('fuel')}}
  if(!c.gr){c.air+=dt;c.vy-=G*dt;c.vx*=Math.exp(-dt*.05);c.x+=c.vx*dt;c.y+=c.vy*dt;
    if(holding)c.w=lerp(c.w,flipW(),Math.min(1,dt*14));else{const da=wrapA(slope(c.x+c.vx*.25)-c.a);c.w=lerp(c.w,clamp(da*5,-5,5),Math.min(1,dt*7))}c.a+=c.w*dt;c.rot+=c.w*dt;
    const gy=h(c.x);if(gy>-1e4&&c.y<=gy){land(gy)}
    else if(c.y<hRaw(c.x)-500){// 裂け目に落ちた
      const g=gaps.find(g=>c.x>g[0]-50&&c.x<g[1]+400)||[c.x,c.x];c.x=g[1]+40;c.y=hRaw(c.x)+40;c.vx=200;c.vy=0;c.a=0;c.w=0;c.gr=false;damage(18,'gap');pop('転落','装甲 -18',1.2)}}
  if(Math.abs(c.vx)<30&&c.fuel>0&&c.crash<=0){c.stuck=(c.stuck||0)+dt;if(c.stuck>2){c.stuck=0;let nx=c.x+80;while(inGap(nx))nx+=40;c.x=nx;c.y=hRaw(nx)+20;c.vx=200;c.vy=0;c.gr=false;c.a=0;c.w=0}}else c.stuck=0;
  // 燃料
  c.fuel-=burn()*dt;if(c.fuel<0)c.fuel=0;if(c.fuel<20)sfx.warn()}
function wrapA(a){while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a}
function land(gy){const c=car,s=slope(c.x),diff=wrapA(c.a-s);c.y=gy;
  const flips=Math.floor((c.rot+.9)/TAU);
  if(Math.abs(diff)<.95){c.gr=true;let sp=Math.max(140,c.vx*Math.cos(s)+c.vy*Math.sin(s));const clean=Math.abs(diff)<.22;
    if(flips>0){flipsTot+=flips;bestAir=Math.max(bestAir,flips);c.fuel=Math.min(100,c.fuel+9*flips*flips);c.boost=Math.max(c.boost,.8+.7*flips);scrap+=2*flips;sfx.flip(flips);pop(flips===1?'宙返り':`宙返り ×${flips}`,`燃料 +${9*flips*flips}`+(clean?'　見事な着地':''),1.2)}
    if(clean){c.boost=Math.max(c.boost,.6);sp*=1.05;if(!flips)pop('見事な着地','',.7)}
    sfx.land(clean);c.vx=sp*Math.cos(s);c.vy=sp*Math.sin(s);c.a=s;c.w=0;dust(c.x,c.y,clean?6:14);shake=Math.max(shake,clean?2:5)}
  else{crash()}}
function crash(){const c=car;c.crash=1.1;c.w=(R()<.5?-1:1)*8;c.vy=380;damage(16,'crash');sfx.crash();shake=12;pop('横転','装甲 -16',1);for(let i=0;i<20;i++)parts.push({x:c.x,y:c.y+10,vx:(R()-.5)*300,vy:R()*300,t:0,life:.8+R()*.6,c:R()<.5?'#3a3a32':'#7a3a1c',s:3+R()*4,g:1})}
let dmgLog={};function damage(d,why){if(car.inv>0&&why!=='gap')return;dmgLog[why]=(dmgLog[why]||0)+d;car.armor-=d;car.flash=.15;sfx.pain();if(car.armor<=0){car.armor=0;out('armor')}onUI()}
function out(why){if(state!=='play')return;state='end';endWhy=why;engine(false);sfx.die();onEnd(false)}
function dust(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+(R()-.5)*30,y:y+4,vx:-80+(R()-.5)*120,vy:30+R()*80,t:0,life:.6+R()*.6,c:'#c89058',s:6+R()*8,g:-.1,dust:1})}
function pop(t,s,a=1){pops.push({t,s,a})}
// ============ 敵 ============
function spawnEnemy(){const lg=leg,r=R(),c=car;let k='raider';if(lg>=1&&r<.25)k='drone';else if(lg>=2&&r<.4)k='truck';else if(r<.12&&lg>=1)k='drone';
  const ahead=R()<.7||k==='truck';let x=ahead?c.x+700+R()*400:c.x-500;if(inGap(x))x+=300;
  const hpm=1+lg*.35;const e={k,x,y:hRaw(x),vx:0,hp:(k==='truck'?130:k==='drone'?16:32)*hpm,max:0,t:R()*9,sh:1.5+R(),hit:0,ph:R()*TAU};e.max=e.hp;
  if(k==='raider')e.sp=ahead?vmax()*(.55+R()*.2):vmax()*1.15;if(k==='truck')e.sp=vmax()*.45;if(k==='drone'){e.dx=300+R()*250;e.y=hRaw(x)+240}
  enemies.push(e)}
function stepEnemies(dt){const c=car;spawnT-=dt;if(spawnT<=0){spawnT=(3.2-leg*.45)*(.6+R()*.8);if(enemies.length<6)spawnEnemy()}
  for(const e of enemies){e.t+=dt;e.hit-=dt;
    if(e.k==='drone'){const tx=c.x+e.dx,ty=hRaw(c.x+e.dx)+230+Math.sin(e.t*1.3)*40;e.x+=(tx-e.x)*dt*1.2;e.y+=(ty-e.y)*dt*1.5;e.sh-=dt;if(e.sh<=0&&Math.abs(e.x-c.x)<600){e.sh=2.2-leg*.25;ebullets.push({x:e.x,y:e.y-10,vx:-c.vx*.2,vy:-50,bomb:1,t:0})}}
    else{let nx=e.x+e.sp*dt;if(inGap(nx+20)){e.y-=0;e.gap=1}if(e.gap){e.y-=600*dt;e.x=nx;if(e.y<hRaw(e.x)-400)e.dead=1;continue}e.x=nx;e.y=hRaw(e.x);e.a=slope(e.x);
      e.sh-=dt;if(e.k==='raider'&&e.sh<=0&&Math.abs(e.x-c.x)<520){e.sh=1.9-leg*.2+R()*.6;const dx=c.x-e.x,dy=(c.y+12)-(e.y+18),d=Math.hypot(dx,dy);ebullets.push({x:e.x,y:e.y+18,vx:dx/d*620+c.vx*.6,vy:dy/d*620,t:0})}
      // 体当たり
      if(Math.abs(e.x-c.x)<(e.k==='truck'?46:34)&&Math.abs(e.y-c.y)<30&&c.crash<=0){if(!c.gr&&c.vy<0&&c.y>e.y+10){hurtE(e,60);c.vy=420;c.gr=false;pop('踏み潰し','',.7)}else if(c.inv<=0){damage(e.k==='truck'?15:5,'ram');c.inv=.6;hurtE(e,e.k==='truck'?10:25);if(e.k==='truck'){c.vx*=.6}else e.x+=(c.x<e.x?60:-60);shake=Math.max(shake,5)}}}
    if(e.x<c.x-900||e.x>c.x+2400)e.dead=1}
  enemies=enemies.filter(e=>!e.dead&&e.hp>0)}
function hurtE(e,d){e.hp-=d;e.hit=.08;sfx.ehit();if(e.hp<=0){kills++;const g=e.k==='truck'?10:e.k==='drone'?4:5;scrap+=g;car.fuel=Math.min(100,car.fuel+(e.k==='truck'?18:9));car.boost=Math.max(car.boost,.5);sfx.boom();shake=Math.max(shake,6);
    for(let i=0;i<26;i++)parts.push({x:e.x,y:e.y+15,vx:(R()-.5)*420,vy:R()*380,t:0,life:.6+R()*.8,c:R()<.4?'#ffb040':R()<.5?'#ff6020':'#3a302a',s:3+R()*5,g:1,glow:R()<.5});pop('撃破',`燃料 +${e.k==='truck'?18:9}`,.7);onUI()}}
function stepGun(dt){const c=car;c.gunT-=dt;if(c.crash>0)return;const nx=Math.cos(c.a),ny=Math.sin(c.a);let best=null,bd=1e9;
  for(const e of enemies){const dx=e.x-c.x,dy=(e.y+(e.k==='drone'?0:16))-(c.y+20),d=Math.hypot(dx,dy);if(d>650||d<10)continue;const cos=(dx*nx+dy*ny)/d;if(cos<.965)continue;if(d<bd){bd=d;best=e}}
  if(best&&c.gunT<=0){c.gunT=.12/gunK();const ox=c.x+nx*26-ny*24,oy=c.y+ny*26+nx*24;const dx=best.x-ox,dy=best.y+(best.k==='drone'?0:16)-oy,d=Math.hypot(dx,dy);bullets.push({x:ox,y:oy,vx:dx/d*1600,vy:dy/d*1600,t:0});sfx.gun()}}
function stepBullets(dt){for(const b of bullets){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;for(const e of enemies){const ey=e.y+(e.k==='drone'?0:16);if(Math.abs(b.x-e.x)<(e.k==='truck'?40:24)&&Math.abs(b.y-ey)<22){hurtE(e,6*gunK());b.t=9;parts.push({x:b.x,y:b.y,vx:0,vy:0,t:0,life:.12,c:'#ffd070',s:6,g:0,glow:1});break}}if(b.y<hRaw(b.x)-4)b.t=9}
  bullets=bullets.filter(b=>b.t<.6);
  for(const b of ebullets){b.t+=dt;if(b.bomb)b.vy-=600*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(Math.abs(b.x-car.x)<30&&Math.abs(b.y-(car.y+14))<22&&car.crash<=0){damage(b.bomb?14:7,'shot');b.t=9;parts.push({x:b.x,y:b.y,vx:0,vy:0,t:0,life:.2,c:'#ff8040',s:12,g:0,glow:1})}
    if(b.y<hRaw(b.x)){b.t=9;if(b.bomb){parts.push({x:b.x,y:b.y,vx:0,vy:0,t:0,life:.35,c:'#ffa040',s:30,g:0,glow:1});sfx.boom();if(Math.abs(b.x-car.x)<60&&car.gr)damage(10,'bomb')}}}
  ebullets=ebullets.filter(b=>b.t<3)}
function stepParts(dt){for(const p of parts){p.t+=dt;p.vy-=p.g*900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.t<p.life);if(parts.length>500)parts.splice(0,parts.length-500);for(const p of pops)p.a-=dt;pops=pops.filter(p=>p.a>0);shake*=Math.exp(-dt*9)}
function gameTick(dt){stepParts(dt);if(state!=='play')return;T+=dt;time+=dt;stepCar(dt);if(state!=='play')return;stepEnemies(dt);stepGun(dt);stepBullets(dt);dist=car.x;
  if(car.boost>0&&R()<.6)parts.push({x:car.x-Math.cos(car.a)*34,y:car.y+12-Math.sin(car.a)*34,vx:-Math.cos(car.a)*200,vy:-Math.sin(car.a)*200,t:0,life:.2,c:'#ffa040',s:7,g:0,glow:1});
  if(car.gr&&R()<.4)parts.push({x:car.x-30,y:car.y+3,vx:-60,vy:40+R()*40,t:0,life:.7,c:'#c89058',s:5+R()*6,g:-.05,dust:1});
  engine(true,Math.hypot(car.vx,car.vy),car.boost>0?1:0);
  // 関門
  if(car.x>=(leg+1)*LEG&&car.gr){leg++;if(leg>=LEGS){state='end';endWhy='goal';engine(false);sfx.cp();onEnd(true);return}state='shop';engine(false);sfx.cp();car.fuel=100;enemies=[];ebullets=[];onCP()}}
