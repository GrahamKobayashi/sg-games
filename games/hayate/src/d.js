/* ================= 進行 ================= */
const P={};let mode='title',simT=0,daily=false,PT=[],marks=[],pops=[],SHAKE=0,FLASH=0,ghost=null,ghostRec=[];
const IN={l:0,r:0,b:0};let onEnd=()=>{};
function vBase(z){return Math.min(125,52+z*.0042)}
function newRun(d){daily=d;SEED=d?today()*3+1:(R()*1e6|0);clearChunks();simT=0;PT=[];marks=[];pops=[];
  Object.assign(P,{x:PX(0),y:2.2,z:0,vx:0,v:40,slow:0,shield:3,gauge:.5,boosting:false,inv:0,gap:50,near:0,combo:0,bestCombo:0,comboT:0,nextShield:2000,bank:0,dead:false,why:'',beamT:4,passed:new Set(),hits:0,title:false});
  ghostRec=[];ghost=loadGhost();mode='play';ensureChunks(0);pop('発進','かすめろ、振り切れ',1.6)}
const gkey=()=>daily?'hayate_g_'+today():'hayate_g_free';
function loadGhost(){if(!daily)return null;try{return JSON.parse(localStorage.getItem(gkey())||'null')}catch(e){return null}}
function pop(t,s,a=1){pops.push({t,s,a,max:a})}
function step(dt){simT+=dt;if(mode!=='play'){stepParts(dt);return}
  const steer=(IN.r?1:0)-(IN.l?1:0),boostIn=IN.b||(IN.l&&IN.r);
  // 速さ
  const vb=vBase(P.z);P.boosting=boostIn&&P.gauge>0;if(P.boosting){P.gauge=Math.max(0,P.gauge-dt*.32);if(!P.wasB)sfx.boostOn()}P.wasB=P.boosting;
  P.slow=Math.max(0,P.slow-dt*.6);const tv=vb*(P.boosting?1.5:1)*(1-P.slow*.55);P.v=lerp(P.v,tv,1-Math.exp(-dt*(P.boosting?3:1.6)));
  // 操舵：道の曲がりは自分で追う
  const lat=steer*(26+P.v*.22);P.vx=lerp(P.vx,lat,1-Math.exp(-dt*9));P.x+=P.vx*dt;P.z+=P.v*dt;P.bank=lerp(P.bank,-steer*.55-PXd(P.z)*0,1-Math.exp(-dt*8));P.y=2.2+Math.sin(simT*3)*.15;
  // 崖
  const cx=PX(P.z),w=HW(P.z)-1.2;if(Math.abs(P.x-cx)>w){P.x=cx+Math.sign(P.x-cx)*w;P.vx*=-.2;P.v*=.985;P.slow=Math.min(1,P.slow+dt*.8);sfx.scrape();if(R()<.6)spark(P.x+Math.sign(P.x-cx)*1,1.5,P.z,[1,.7,.3],4)}
  ensureChunks(P.z);
  // 当たり・かすめ
  P.inv-=dt;const h=hitTest(P.x,P.z,SHIP_R,simT);
  if(h.o&&h.d<0&&P.inv<=0){hit(h.o)}
  else if(h.o&&h.d<2.4&&!P.passed.has(h.o)&&P.inv<=0){// 通過時に判定
    h.o._near=Math.min(h.o._near??9,h.d)}
  for(const c of chunks.values())for(const o of[...c.obs,...c.sliders]){if(o._near!==undefined&&!P.passed.has(o)&&P.z>o.zc+1.2){P.passed.add(o);if(!o._hit)nearMiss(o._near)}}
  if(P.comboT>0){P.comboT-=dt;if(P.comboT<=0)P.combo=0}
  // 追手
  const pv=vb*(P.gap>90?1.06:1.012);P.gap+=(P.v-pv)*dt*.55;P.gap=Math.min(120,P.gap);
  if(P.gap<38){P.beamT-=dt*(1+(38-P.gap)/20);if(P.beamT<=0){P.beamT=2.3;const tz=P.z+P.v*1.25,tx=P.x+P.vx*.6;marks.push({x:tx,z:tz,t:1.25,r:4.2});sfx.warn()}}
  for(const m of marks){m.t-=dt;if(m.t<=0&&!m.done){m.done=1;sfx.beam();FLASH=.25;spark(m.x,1,m.z,[1,.3,.3],30);if(Math.hypot(P.x-m.x,P.z-m.z)<m.r+SHIP_R&&P.inv<=0)hit(null)}}marks=marks.filter(m=>m.t>-.4);
  if(P.gap<=0){end('caught');return}
  if(P.z>=P.nextShield){P.nextShield+=2000;if(P.shield<3){P.shield++;sfx.shield();pop('盾 回復','',1)}}
  // 幻影
  if(((P.z/5)|0)>ghostRec.length-1)ghostRec.push(+P.x.toFixed(1));
  // 噴射の粒
  const k=P.boosting?3:1;for(let i=0;i<k;i++)PT.push({x:P.x+(R()-.5)*.6,y:P.y+.1,z:P.z-1.7,vx:(R()-.5)*2,vy:(R()-.5)*1,vz:-P.v*.2,l:.25+R()*.15,c:P.boosting?[.6,.8,1]:[1,.6,.3],s:P.boosting?3:2});
  stepParts(dt);engine(true,P.v,P.boosting?1:0)}
function nearMiss(d){P.near++;P.combo++;P.bestCombo=Math.max(P.bestCombo,P.combo);P.comboT=2.2;P.gauge=Math.min(1,P.gauge+.09+(d<1?.06:0));P.gap=Math.min(120,P.gap+(d<1?3.5:2));sfx.near(P.combo);if(P.combo>1||d<1)pop(d<1?'紙一重':'かすめ',P.combo>1?`連続 ×${P.combo}`:'',.6)}
function hit(o){if(o){o._hit=1;P.passed.add(o)}P.hits++;P.shield--;P.inv=1.3;P.slow=1;P.combo=0;SHAKE=1;FLASH=.4;sfx.hit();spark(P.x,P.y,P.z+1,[1,.6,.3],40);pop('被弾',`盾 残り${Math.max(0,P.shield)}`,1);if(P.shield<0){end('wreck')}}
function end(why){if(mode!=='play')return;mode='end';P.why=why;engine(false);sfx.die();spark(P.x,P.y,P.z,[1,.5,.2],60);onEnd()}
function spark(x,y,z,c,n){for(let i=0;i<n;i++)PT.push({x,y,z,vx:(R()-.5)*20,vy:R()*12,vz:(R()-.5)*20+ (P.v||0)*.6,l:.5+R()*.6,c,s:2+R()*2,g:1})}
function stepParts(dt){for(const p of PT){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g)p.vy-=20*dt}PT=PT.filter(p=>p.l>0);if(PT.length>1500)PT.splice(0,PT.length-1500);
  for(const p of pops)p.a-=dt;pops=pops.filter(p=>p.a>0);SHAKE=Math.max(0,SHAKE-dt*2.5);FLASH=Math.max(0,FLASH-dt*1.5)}
