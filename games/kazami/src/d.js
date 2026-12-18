
/* ================= 旅の状態・強化 ================= */
const UPG=[
 {id:'paper',k:'紙',n:'紙質',d:'巡航の速さ +7%'},
 {id:'wing',k:'翼',n:'翼の折り',d:'旋回が鋭くなり、曲がる時の減速も減る'},
 {id:'omori',k:'錘',n:'重心',d:'急降下で速く、ぶつかった時の時間ロスが減る'},
 {id:'fuku',k:'袋',n:'風袋',d:'追い風が強く長く、溜まりも早い'},
 {id:'wa',k:'輪',n:'輪読み',d:'風の輪が大きくなり、くぐった時の加速が増す'},
];
const UCOST=[24,44,72,110];
const PERKS=[
 {id:'draft',k:'追',n:'追い風の帆',d:'好敵手の真後ろの気流（スリップストリーム）の効果が2倍'},
 {id:'uzu',k:'渦',n:'渦乗り',d:'上昇気流で持ち上がる力 +60%'},
 {id:'chain',k:'連',n:'輪の連鎖',d:'輪を5つ続けてくぐるたび、追い風がひとつ溜まる'},
 {id:'nori',k:'糊',n:'糊付け',d:'ぶつかった時の時間ロスが半分'},
 {id:'haya',k:'早',n:'早折り',d:'追い風の溜まりが40%早い'},
 {id:'kami',k:'際',n:'紙一重',d:'地面すれすれを飛ぶと追い風が溜まり、紙片ももらえる'},
 {id:'tsuru',k:'鶴',n:'鶴の舞',d:'関所の鳥居で延びる時間 +2秒'},
 {id:'tsubame',k:'燕',n:'燕返し',d:'急旋回でもまったく減速しない'},
 {id:'nimai',k:'重',n:'二枚重ね',d:'各区間で一度だけ、衝突を無かったことにする'},
 {id:'me',k:'眼',n:'風見の眼',d:'次の輪への道しるべが出て、輪に少し吸い寄せられる'},
 {id:'ochiba',k:'葉',n:'落ち葉',d:'機首を下げた時の加速 +40%'},
 {id:'kin',k:'金',n:'金の輪',d:'輪のいくつかが金色に。くぐると紙片×5と大きな加速'},
];
let RUN=null;
function newRun(daily){
  const d=new Date(),ds=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  RUN={seed:daily?ds:(Math.random()*1e9|0),daily:daily?ds:0,leg:0,paper:0,up:{paper:0,wing:0,omori:0,fuku:0,wa:0},perks:[],sheets:3,
    total:0,ranks:[],times:[],rings:0,crashes:0,picked:0,earned:0};
}
const hasP=id=>RUN&&RUN.perks.includes(id);
function stats(){
  const u=RUN.up,vC=48*(1+.075*u.paper);
  return{vC,vMax:vC*2.05,vB:vC*(1.6+.07*u.fuku),boostDur:1.5+.18*u.fuku,turn:1.2+.13*u.wing,turnDrag:hasP('tsubame')?0:.11-.018*u.wing,
    g:30,dive:(1+.13*u.omori)*(hasP('ochiba')?1.4:1),stall:vC*.42,k:.42,sink:2.4,
    ringR:6.2*(1+.12*u.wa),ringV:4.5+1.6*u.wa,gRing:.2*(1+.12*u.fuku)*(hasP('haya')?1.4:1),
    crashPen:(2.8-.35*u.omori)*(hasP('nori')?.5:1),lift:hasP('uzu')?1.6:1};
}
// 時間の目安：区間ごとの基準速度（強化が平均的に進んだ想定でインフレ）
function refSpeed(li){return 48*(1+.075*[0,.8,1.6,2.3,3,3.6][li])*1.18}
function legTime(li){const C=LEGS[li],a=W&&W.li===li?W.arc:C.L*1.1;return a/refSpeed(li)*[1.2,.985,.94,.94,.91,1.0][li]}

/* ================= 飛行 ================= */
const P={};const IN={ix:0,iy:0,boost:0,kx:0,ky:0,inv:0};
let RIV=[],T={},FL=[],PT=[],BIRDS=[],mode='title',simT=0;
function resetLeg(){
  const S=stats(),w=W;
  Object.assign(P,{x:w.PX(0),y:w.PY(0)+2,z:0,yaw:Math.atan2(w.PXd(0),1),pitch:0,roll:0,v:S.vC*.9,vy:0,boostT:0,gauge:0,crashT:0,inv:0,combo:0,
    ringsGot:0,ringsAll:w.rings.length,crashes:0,shield:hasP('nimai')?1:0,lowT:0,slip:0,windX:0,windZ:0,cpN:0,done:0,finishT:0,stallT:0,nearT:0,kamiPaper:0,legPaper:0,ceilT:0,trail:[],clog:[],boosts:0,birdHits:0,crashWhy:'',ups:0});
  RIV=RIVALS.map((r,i)=>({...r,z:-8-i*6,x:0,y:0,v:0,ph:Math.random()*TAU,off:(i-1)*10,fin:0,trail:[]}));
  const tl=legTime(w.li);
  T={left:tl*.42,cpAdd:tl*.2+(hasP('tsuru')?2:0),el:0,total:tl};
  BIRDS=[];PT=[];FL=[];
}
function nextRing(){for(const r of W.rings){if(!r.got&&!r.miss&&r.z>P.z-1)return r}return null}
function stepPlayer(dt){
  const S=stats(),w=W,C=w.C;
  if(P.crashT>0){P.crashT-=dt;if(P.crashT<=0)respawn();return}
  if(P.inv>0)P.inv-=dt;
  const ix=IN.ix,iy=IN.iy;
  P.yaw-=ix*S.turn*dt;
  P.roll=lerp(P.roll,ix*.85+(P.windX?0:0),1-Math.exp(-6*dt));
  let tp=iy*.55-.05;
  if(P.v<S.stall){tp=Math.min(tp,-.4);P.stallT+=dt}else P.stallT=0;
  const ceil=w.PY(P.z)+50;
  if(P.y>ceil){tp=Math.min(tp,-.12-(P.y-ceil)*.03);P.ceilT+=dt}else P.ceilT=Math.max(0,P.ceilT-dt);
  P.pitch=lerp(P.pitch,tp,1-Math.exp(-3.5*dt));
  let gacc=-S.g*Math.sin(P.pitch);if(gacc>0)gacc*=S.dive;
  let acc=gacc-S.k*(P.v-S.vC)-Math.abs(ix)*S.turnDrag*P.v;
  if(P.boostT>0){P.boostT-=dt;acc+=Math.max(0,S.vB-P.v)*2.6}
  // スリップストリーム
  P.slip=0;
  for(const r of RIV){const dz=r.z-P.z;if(dz>2&&dz<18&&Math.abs(r.x-P.x)<5&&Math.abs(r.y-P.y)<5){P.slip=1;break}}
  if(P.slip){const k=hasP('draft')?2:1;acc+=Math.max(0,S.vC*1.25-P.v)*1.2*k;P.gauge=Math.min(3,P.gauge+.12*k*dt)}
  // 地面すれすれ
  const g=groundAt(P.x,P.z),alt=P.y-g;
  if(alt<7&&P.inv<=0){P.nearT+=dt;if(hasP('kami')){P.gauge=Math.min(3,P.gauge+.22*dt);P.kamiPaper+=dt}}
  P.v=clamp(P.v+acc*dt,6,S.vMax);
  // 風
  let lift=-S.sink,wx=0,wz=0,drag=0;
  for(const u of w.ups){const dx=P.x-u.x,dz=P.z-u.z;if(Math.abs(dz)<u.r&&Math.abs(dx)<u.r){const q=Math.hypot(dx,dz)/u.r;if(q<1){lift+=u.str*S.lift*(1-q*q)*sstep(w.PY(u.z)+62,w.PY(u.z)+40,P.y);if(!u.seen){u.seen=1;onUpdraft()}}}}
  for(const u of w.downs){const dx=P.x-u.x,dz=P.z-u.z;if(Math.abs(dz)<u.r&&Math.abs(dx)<u.r){const q=Math.hypot(dx,dz)/u.r;if(q<1)lift-=u.str*(1-q*q)}}
  for(const f of w.falls){const dx=P.x-f.x,dz=P.z-f.z;if(Math.abs(dz)<f.r&&Math.abs(dx)<f.r&&Math.hypot(dx,dz)<f.r&&P.y<f.top){lift-=32;drag=.55;if(!f.hit){f.hit=1;sfx('splash');pop('滝に打たれた','r s')}}}
  for(const gst of w.gusts){if(P.z>gst.z0&&P.z<gst.z1){const t=V.nm([w.PXd(P.z),0,1]);const k=gst.str*sstep(gst.z0,gst.z0+30,P.z)*(1-sstep(gst.z1-30,gst.z1,P.z));wx+=t[2]*gst.dir*k;wz+=-t[0]*gst.dir*k}}
  if(drag)P.v-=P.v*drag*dt;
  P.vy=lerp(P.vy,lift,1-Math.exp(-2.2*dt));
  // 道から大きく外れたら押し戻す
  const off=P.x-w.PX(P.z),lim=C.valW+C.wallW*.5;
  if(Math.abs(off)>lim){wx+=-Math.sign(off)*(Math.abs(off)-lim)*1.5}
  P.windX=lerp(P.windX,wx,1-Math.exp(-2*dt));P.windZ=lerp(P.windZ,wz,1-Math.exp(-2*dt));
  const cp=Math.cos(P.pitch),pz0=P.z,px0=P.x,py0=P.y;
  P.x+=(Math.sin(P.yaw)*cp*P.v+P.windX)*dt;
  P.z+=(Math.cos(P.yaw)*cp*P.v+P.windZ)*dt;
  P.y+=(Math.sin(P.pitch)*P.v+P.vy)*dt;
  if(P.z<-40){P.z=-40}
  // 輪
  const nr=hasP('me')?nextRing():null;
  if(nr&&Math.abs(nr.z-P.z)<40){const k=1-Math.abs(nr.z-P.z)/40;P.x+=(nr.x-P.x)*k*1.2*dt;P.y+=(nr.y-P.y)*k*1.2*dt}
  for(const r of w.rings){
    if(r.got||r.miss)continue;if(r.z>P.z+30)break;
    const s0=(px0-r.x)*r.n[0]+(pz0-r.z)*r.n[2],s1=(P.x-r.x)*r.n[0]+(P.z-r.z)*r.n[2];
    if(s0<0&&s1>=0){const t=s0/(s0-s1),cx=lerp(px0,P.x,t)-r.x,cy=lerp(py0,P.y,t)-r.y,cz=lerp(pz0,P.z,t)-r.z;const dd=Math.hypot(cx,cy,cz);
      if(dd<S.ringR*(r.gold?1.15:1))gotRing(r);else{r.miss=1;P.combo=0}}
    else if(s1>8&&!r.got){r.miss=1;P.combo=0}
  }
  // 関所
  if(P.cpN<3&&P.z>=w.cps[P.cpN]){P.cpN++;T.left+=T.cpAdd;onCheckpoint()}
  if(P.z>=w.L&&!P.done){finishLeg();return}
  // 当たり判定
  collide(g);
}
function gotRing(r){
  const S=stats();r.got=1;r.a=0;P.combo++;P.ringsGot++;
  P.v=Math.min(S.vMax,P.v+S.ringV*(r.gold?2:1));P.gauge=Math.min(3,P.gauge+S.gRing*(r.gold?2:1));
  P.legPaper+=r.gold?5:1;if(P.combo%5===0){P.legPaper+=1;if(hasP('chain'))P.gauge=Math.min(3,P.gauge+1)}
  sfx('ring',P.combo);burst(r.x,r.y,r.z,r.gold?[1,.85,.4]:[.9,1,1],14,10);
  if(P.combo>=3)pop('風の輪 ×'+P.combo,'c s');
  hint('gauge',P.gauge>=1);
}
function collide(g){
  const w=W;
  if(P.inv>0)return;
  if(P.y<g+.7){crash(w.C.cloud&&w.CY&&g<w.CY(P.z)+1?'雲海に沈んだ':'地面に落ちた');return}
  if(w.CY&&P.y<w.CY(P.z)+1.4){crash('雲海に沈んだ');return}
  const b=w.obs[Math.floor(P.z/50)];
  if(b)for(const o of b){const dx=P.x-o.x,dz=P.z-o.z;if(dx*dx+dz*dz<(o.r+.8)*(o.r+.8)&&P.y>o.y0&&P.y<o.y1){crash('ぶつかった');return}}
  const bx=w.boxes[Math.floor(P.z/50)];
  if(bx)for(const o of bx){const dx=P.x-o.cx,dz=P.z-o.cz,al=dx*o.ux+dz*o.uz,ac=-dx*o.uz+dz*o.ux;if(Math.abs(al)<o.hl&&Math.abs(ac)<o.hw&&P.y>o.y0&&P.y<o.y1){crash(o.kind+'にぶつかった');return}}
  for(const k of w.kites){if(Math.abs(k.cz-P.z)>40)continue;
    const dx=P.x-k.cx,dy=P.y-k.cy,dz=P.z-k.cz;if(dx*dx+dy*dy+dz*dz<3.2*3.2){crash('凧にぶつかった');return}
    if(segDist([P.x,P.y,P.z],[k.cx,k.cy,k.cz],[k.ax,k.ay,k.az])<1.0){crash('凧糸に絡まった');return}}
  for(const bd of BIRDS){if(bd.hit)continue;const dx=P.x-bd.x,dy=P.y-bd.y,dz=P.z-bd.z;if(dx*dx+dy*dy+dz*dz<2.6*2.6){bd.hit=1;birdHit(bd)}}
  for(const bl of w.bolts){if(bl.t>0&&bl.st==='strike'&&Math.hypot(P.x-bl.x,P.z-bl.z)<8.5){crash('雷に打たれた');return}}
}
function segDist(p,a,b){const ab=V.sub(b,a),t=clamp(V.dot(V.sub(p,a),ab)/V.dot(ab,ab),0,1);return V.len(V.sub(p,V.add(a,V.sc(ab,t))))}
function birdHit(bd){P.v*=.6;P.vy-=4;P.roll+=(Math.random()-.5)*2;P.combo=0;sfx('crow');burst(bd.x,bd.y,bd.z,[.12,.12,.15],12,7);pop('烏とぶつかった','r s');shake(.35);P.birdHits=(P.birdHits||0)+1}
function crash(why){
  if(P.shield){P.shield=0;P.inv=1.6;P.v=Math.max(P.v,stats().vC*.8);P.y=Math.max(P.y,groundAt(P.x,P.z)+5);P.pitch=.25;pop('二枚重ね：身代わり','y');sfx('shield');return}
  const S=stats();P.crashT=.95;P.crashes++;(P.clog=P.clog||[]).push(why+'@'+Math.round(P.z)+'/'+Math.round(P.x-W.PX(P.z))+','+Math.round(P.y-W.PY(P.z)));P.combo=0;P.boostT=0;T.left-=S.crashPen;P.crashWhy=why;
  sfx('crash');burst(P.x,P.y,P.z,[1,.98,.92],26,12);shake(.7);pop(why,'r');addT(-S.crashPen);
  if(why.includes('糸')||why.includes('凧'))hint('kite',1);
}
function respawn(){
  const S=stats(),w=W,z=Math.max(0,P.z-30);
  let y=w.PY(z)+2;const g=groundAt(w.PX(z),z);y=Math.max(y,g+12);
  Object.assign(P,{x:w.PX(z),z,y,yaw:Math.atan2(w.PXd(z),1),pitch:0,roll:0,v:S.vC*.85,vy:0,inv:1.6,windX:0,windZ:0});
  for(const r of w.rings)if(!r.got&&r.z>z-1&&r.z<z+60)r.miss=0;
}
function useBoost(){
  if(mode!=='fly'||P.crashT>0||P.gauge<1||P.boostT>0.3)return;
  const S=stats();P.gauge-=1;P.boostT=S.boostDur;P.v=Math.max(P.v,S.vC*1.1);sfx('boost');shake(.15);P.boosts=(P.boosts||0)+1;
}

/* ================= 好敵手 ================= */
function stepRivals(dt){
  const w=W,ref=refSpeed(w.li);
  for(const r of RIV){
    if(r.fin){r.z+=r.v*dt*.6;r.y=w.PY(r.z)+6;r.x=w.PX(r.z)+r.off;continue}
    const gap=r.z-P.z;
    let rb=1;if(gap>140)rb=.93;else if(gap<-140)rb=1.06;
    if(T.el<2)rb*=.8;
    const tv=ref*r.k*[.99,1.03,1.06,1.06,1.07,1.08][w.li]*rb*(1+.05*Math.sin(simT*.4+r.ph));
    r.v=lerp(r.v||tv*.8,tv,1-Math.exp(-.8*dt));
    const ox=r.x,oz=r.z;
    const slope=Math.hypot(w.PXd(r.z),1);
    r.z+=r.v/slope*dt;
    const t=simT*.5+r.ph;
    r.x=w.PX(r.z)+r.off*Math.cos(t*.7)+Math.sin(t*1.3)*6;
    r.y=w.PY(r.z)+Math.sin(t)*5+2;
    // 橋は避ける
    for(const b of w.bridges){if(Math.abs(b.z-r.z)<40)r.y=b.y>w.PY(b.z)?b.y-7:b.y+7}
    if(w.CY)r.y=Math.max(r.y,w.CY(r.z)+6);
    r.y=Math.max(r.y,groundAt(r.x,r.z)+5);
    if(r.z-oz>1e-3)r.hd=Math.atan2(r.x-ox,r.z-oz);
    if(r.z>=w.L){r.fin=T.el;sfx('rival')}
  }
}
function rankNow(){let n=1;for(const r of RIV){if(r.fin||r.z>P.z)n++}return n}

/* ================= 障害（烏・雷・凧） ================= */
function stepHazards(dt){
  const w=W;
  for(const f of w.flocks){
    if(!f.trig&&P.z>f.z-240){f.trig=1;const sd=Math.random()<.5?-1:1,t=V.nm([w.PXd(f.z),0,1]),ac=[t[2],0,-t[0]];
      const tArr=Math.max(1.5,(f.z-P.z)/Math.max(30,P.v)),n=5+Math.floor(Math.random()*4)+w.li,dist=w.C.valW+30,sp=dist/tArr;
      const yc=P.y+(Math.random()-.5)*6;
      for(let i=0;i<n;i++){const lag=(i%3)*9+Math.random()*4,zz=f.z+(Math.random()-.5)*36;
        BIRDS.push({x:w.PX(zz)+ac[0]*sd*(dist+lag),z:zz+ac[2]*sd*(dist+lag),y:yc+(Math.random()-.5)*16,vx:-ac[0]*sd*sp,vz:-ac[2]*sd*sp,ph:Math.random()*TAU,life:9,hit:0})}
      hint('crow',1);sfx('caw')}
  }
  for(let i=BIRDS.length-1;i>=0;i--){const b=BIRDS[i];b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=Math.sin(simT*2+b.ph)*dt*2;b.life-=dt;if(b.hit){b.y-=10*dt}if(b.life<0)BIRDS.splice(i,1)}
  for(const k of w.kites){const t=simT;k.cx=k.x+Math.sin(t*.7+k.ph)*4;k.cy=k.y+Math.sin(t*1.1+k.ph)*2.5;k.cz=k.z+Math.cos(t*.5+k.ph)*2;
    if(!k.seen&&P.z>k.z-200){k.seen=1;hint('kite',0)}}
  for(const b of w.bolts){
    if(!b.trig&&P.z>b.z-Math.max(160,P.v*2.2)){b.trig=1;b.st='warn';b.t=1.75;b.x=w.PX(b.z)+(P.x-w.PX(P.z))*.8;b.y=w.PY(b.z);hint('bolt',1);sfx('rumble')}
    if(b.t>0){b.t-=dt;if(b.t<=0){if(b.st==='warn'){b.st='strike';b.t=.35;sfx('thunder');FLASH=1;const d=Math.hypot(P.x-b.x,P.z-b.z);if(d<30)shake(.6)}else b.st='done'}}
  }
  if(w.gusts.length){let g=null;for(const gs of w.gusts)if(P.z>gs.z0-90&&P.z<gs.z1)g=gs;
    if(g){const ttl=P.z<g.z0?'横風 注意':'横風';warn((g.dir>0?'← ':'')+ttl+(g.dir<0?' →':''));hint('gust',1)}else warn('')}
}
let FLASH=0,SHAKE=0;const shake=a=>{SHAKE=Math.max(SHAKE,a)};

/* ================= 粒子 ================= */
function burst(x,y,z,c,n,sp){for(let i=0;i<n;i++){const a=Math.random()*TAU,b=Math.random()*2-1,s=sp*(.4+Math.random()*.8);
  PT.push({x,y,z,vx:Math.cos(a)*Math.sqrt(1-b*b)*s,vy:b*s,vz:Math.sin(a)*Math.sqrt(1-b*b)*s,l:.7+Math.random()*.5,L:1.2,c,s:1.4+Math.random()*1.4,g:-6})}}
function stepParticles(dt){
  for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.l-=dt;if(p.l<=0){PT.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const d=1-1.5*dt;p.vx*=d;p.vz*=d}
}

/* ================= 自動操縦（テスト・表題の背景） ================= */
const BOT={on:false,skill:1,lag:0,err:0,noise:0};
function botInput(dt){
  const w=W,S=stats();
  if(P.crashT>0){IN.ix=0;IN.iy=0;return}
  const look=clamp(P.v*1.0,30,80);
  let tz=P.z+look,tx=w.PX(tz),ty=w.PY(tz)+2;
  const r=nextRing();
  if(r&&r.z-P.z<130&&r.z-P.z>3){tz=r.z;tx=r.x;ty=r.y}
  // 上昇気流が近く、低ければ寄る
  for(const u of w.ups){const dz=u.z-P.z;if(dz>10&&dz<90&&P.y<w.PY(P.z)+6&&!(r&&r.z-P.z<dz)){tx=u.x;tz=u.z;ty=P.y}}
  for(const b of w.bridges){const dz=b.z-P.z;if(dz>-3&&dz<110){ty=b.y>w.PY(b.z)?b.y-6:b.y+7.5;if(dz<50)tz=b.z+8}}
  // 危険を避ける
  let avoid=0;
  for(const bd of BIRDS){const dz=bd.z-P.z;if(dz>0&&dz<45&&!bd.hit){const tt=dz/Math.max(20,P.v);const bx=bd.x+bd.vx*tt,by=bd.y;if(Math.abs(bx-P.x)<6&&Math.abs(by-P.y)<6){avoid+=(P.x>bx?-1:1)*1;ty+=(P.y>by?6:-6)}}}
  for(const k of w.kites){const dz=k.cz-P.z;if(dz>-2&&dz<70){if(Math.abs(k.cx-tx)<9){tx=k.cx+(k.ax>k.cx?-12:12)}if(Math.abs(k.cy-ty)<6&&Math.abs(k.cx-tx)<12)ty=k.cy+8}}
  for(const bl of w.bolts){if(bl.t>0&&bl.st==='warn'&&Math.abs(bl.z-P.z)<120){if(Math.abs(tx-bl.x)<14)tx=bl.x+(P.x>bl.x?16:-16)}}
  for(const f of w.falls){const dz=f.z-P.z;if(dz>-5&&dz<90&&Math.abs(tx-f.x)<20)tx=f.x+(w.PX(f.z)>f.x?22:-22)}
  for(const s of w.spires){const dz=s.z-P.z;if(dz>-5&&dz<90){const hh=groundAt(s.x,s.z);if(hh>ty-8&&Math.abs(tx-s.x)<s.r*1.3+4)tx=s.x+(tx>s.x?1:-1)*(s.r*1.3+6)}}
  const dx=tx-P.x,dz=Math.max(4,tz-P.z);
  let want=Math.atan2(dx,dz);
  // 目で見て避ける：進路の候補を左右に振り、地形と障害物に当たらない向きを選ぶ
  const yl=Math.max(ty,P.y)-2;
  const clear=(yw)=>{for(const a of[12,24,36,50,64]){const x=P.x+Math.sin(yw)*a,z=P.z+Math.cos(yw)*a,yy=lerp(P.y,yl,a/64);if(groundAt(x,z)>yy-3)return false;
      const b=w.obs[Math.floor(z/50)];if(b)for(const o of b){const ex=x-o.x,ez=z-o.z;if(ex*ex+ez*ez<(o.r+2.5)*(o.r+2.5)&&yy>o.y0-2&&yy<o.y1+2)return false}}return true};
  if(!clear(want)){for(const o of[.15,-.15,.3,-.3,.45,-.45,.6,-.6]){if(clear(want+o)){want+=o;break}}}
  {const cw=P.windX*Math.cos(want)-P.windZ*Math.sin(want);want+=Math.asin(clamp(-cw/Math.max(20,P.v),-.6,.6))}
  let dyaw=wrapA(want-P.yaw);
  let ix=clamp(-dyaw*3.2,-1,1)+avoid*.8;
  const dist=Math.hypot(dx,dz);
  let dp=Math.atan2(ty-P.y,dist);
  let iy=clamp((dp+.05)/.55*1.6,-1,1);
  // 地面の先読み
  for(const a of[12,24,40]){const fx2=P.x+Math.sin(P.yaw)*a,fz2=P.z+Math.cos(P.yaw)*a,hh=groundAt(fx2,fz2);if(P.y+Math.sin(P.pitch)*a<hh+5){iy=1;break}}
  if(w.CY&&P.y<w.CY(P.z)+7)iy=1;
  if(P.v<S.stall*1.25&&iy>0)iy*=.3;
  // 人間らしさ：遅れと揺らぎ
  BOT.lag-=dt;if(BOT.lag<=0){BOT.lag=.08+Math.random()*.1*BOT.noise;BOT.ex=(Math.random()-.5)*.6*BOT.noise;BOT.ey=(Math.random()-.5)*.6*BOT.noise;BOT.tix=ix;BOT.tiy=iy}
  IN.ix=clamp(lerp(IN.ix,BOT.tix+BOT.ex,1-Math.exp(-10*dt)),-1,1);IN.iy=clamp(lerp(IN.iy,BOT.tiy+BOT.ey,1-Math.exp(-10*dt)),-1,1);
  if(P.gauge>=1&&Math.abs(dyaw)<.25&&P.boostT<=0&&(P.gauge>=2.2||P.z>w.L-400||T.left<8))useBoost();
}
