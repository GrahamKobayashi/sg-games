/* ================= 音 ================= */
let AC=null,MG=null,NB=null,muted=false,AMB=null,BGMG=null;
try{muted=localStorage.getItem('kasen_mute')==='1'}catch(e){}
function initAudio(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  MG=AC.createGain();MG.gain.value=muted?0:.8;const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;MG.connect(comp);comp.connect(AC.destination);
  BGMG=AC.createGain();BGMG.gain.value=.55;BGMG.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1200;AMB={g:AC.createGain(),f};AMB.g.gain.value=0;s.connect(f);f.connect(AMB.g);AMB.g.connect(MG);s.start();
  setInterval(bgmTick,50);
}
const now=()=>AC?AC.currentTime:0;
function outNode(pan){if(!AC)return null;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(MG);return p}return MG}
function tone(f,dur,type,vol,when,f2,att,out){if(!AC)return;const t=when||now(),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(att||.004));g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(out||MG);o.start(t);o.stop(t+dur+.05)}
function noise(dur,vol,f0,f1,type,when,q,out){if(!AC)return;const t=when||now(),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=type||'lowpass';f.Q.value=q||1;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(out||MG);s.start(t,Math.random()*1.5);s.stop(t+dur+.05)}
let sfxCount=0,sfxT=0;
function sfx(n,x,z,own){
  if(!AC||FAST.on)return;if(MODE==='title'&&!['click','start'].includes(n)&&Math.random()<.6)return;
  const t=now();if(t-sfxT>.05){sfxT=t;sfxCount=0}if(++sfxCount>(own?99:6))return;
  let v=1,out=MG;if(x!==undefined&&!own){const d=Math.hypot(x-CAM.x,z-CAM.z);v=clamp(1.15-d/30,0,1);if(v<=.02)return;v*=v;out=outNode((x-CAM.x)/16)}
  if(MODE==='title')v*=.35;
  switch(n){
  case'ar':noise(.13,.32*v,3000,500,'lowpass',t,1,out);tone(110,.09,'triangle',.28*v,t,45,0,out);noise(.03,.12*v,6000,3000,'highpass',t,1,out);break;
  case'ear':noise(.12,.28*v,2200,400,'lowpass',t,1,out);tone(95,.09,'triangle',.24*v,t,40,0,out);break;
  case'smg':noise(.08,.24*v,3400,900,'lowpass',t,1,out);tone(150,.06,'triangle',.18*v,t,70,0,out);break;
  case'sg':noise(.32,.5*v,2400,180,'lowpass',t,1,out);tone(75,.22,'sine',.45*v,t,35,0,out);noise(.05,.2*v,5000,2000,'highpass',t,1,out);tone(900,.05,'square',.03*v,t+.22,500);break;
  case'sr':noise(.55,.55*v,4200,260,'lowpass',t,1,out);tone(62,.35,'sine',.5*v,t,30,0,out);noise(.9,.12*v,700,90,'lowpass',t+.09,1,out);break;
  case'lmg':noise(.14,.34*v,2600,420,'lowpass',t,1,out);tone(90,.1,'triangle',.3*v,t,40,0,out);break;
  case'pis':noise(.08,.22*v,3200,900,'lowpass',t,1,out);tone(220,.06,'triangle',.14*v,t,110,0,out);break;
  case'mini':noise(.06,.24*v,2000,700,'lowpass',t,1,out);tone(140,.05,'square',.06*v,t,90,0,out);break;
  case'boom':noise(1.3,.95*v,1400,55,'lowpass',t,1,out);tone(58,.7,'sine',.8*v,t,24,0,out);noise(.35,.35*v,6000,1500,'highpass',t+.02,1,out);noise(1.6,.18*v,400,60,'lowpass',t+.25,1,out);break;
  case'droneboom':noise(.7,.6*v,1800,80,'lowpass',t,1,out);tone(80,.4,'sine',.5*v,t,30,0,out);break;
  case'glass':noise(.3,.3*v,7000,3500,'highpass',t,1,out);for(let i=0;i<5;i++)tone(2400+Math.random()*3000,.18,'sine',.05*v,t+i*.03+Math.random()*.03,0,0,out);break;
  case'crumble':noise(.9,.5*v,900,70,'lowpass',t,1,out);tone(70,.4,'sine',.35*v,t,35,0,out);for(let i=0;i<4;i++)noise(.08,.15*v,1500,400,'lowpass',t+.1+i*.09,1,out);break;
  case'break':noise(.35,.35*v,1800,200,'lowpass',t,1,out);tone(160,.15,'triangle',.15*v,t,80,0,out);break;
  case'crack':noise(.14,.2*v,1600,500,'bandpass',t,2,out);break;
  case'ting':tone(2300,.16,'triangle',.08*v,t,0,0,out);tone(3400,.1,'sine',.05*v,t,0,0,out);break;
  case'whiz':noise(.16,.12,3200,800,'bandpass',t,4);break;
  case'hurt':tone(190,.14,'square',.06,t,90);noise(.12,.2,900,200,'lowpass');break;
  case'hit':tone(2700,.035,'square',.04);break;
  case'kill':tone(1320,.09,'square',.06);tone(1980,.18,'sine',.1,t+.06);break;
  case'reload':noise(.04,.15,3000,1500,'bandpass',t,3);noise(.05,.18,2000,900,'bandpass',t+.35,3);break;
  case'reloaded':noise(.05,.2,2600,1200,'bandpass',t,3);tone(800,.04,'square',.03,t);break;
  case'shell':noise(.05,.14,2000,800,'bandpass',t,3);break;
  case'throw':noise(.22,.18*v,700,1800,'bandpass',t,2,out);break;
  case'bounce':tone(520+Math.random()*200,.05,'triangle',.06*v,t,0,0,out);break;
  case'smoke':noise(1.4,.25*v,5000,1500,'highpass',t,1,out);break;
  case'heal':[0,4,7,12].forEach((s,i)=>tone(660*Math.pow(2,s/12),.4,'sine',.07*v,t+i*.06,0,0,out));break;
  case'sensor':tone(1500,.5,'sine',.1*v,t,0,0,out);tone(2250,.4,'sine',.05*v,t+.1,0,0,out);break;
  case'deploy':tone(300,.12,'square',.08*v,t,200,0,out);noise(.2,.3*v,2500,600,'bandpass',t,2,out);tone(240,.15,'square',.06*v,t+.12,150,0,out);break;
  case'stick':tone(1800,.05,'square',.05*v,t,0,0,out);tone(1800,.05,'square',.05*v,t+.25,0,0,out);break;
  case'spawn':tone(440,.25,'sine',.08,t,880);break;
  case'zone':[0,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),.35,'triangle',.08,t+i*.08));break;
  case'capture':tone(880,.2,'triangle',.08);tone(1320,.3,'sine',.06,t+.08);break;
  case'pickup':tone(990,.12,'sine',.1);tone(1480,.2,'sine',.08,t+.07);break;
  case'death':tone(120,.25,'sine',.2*v,t,50,0,out);break;
  case'summon':tone(700,.25,'sawtooth',.05*v,t,1400,0,out);tone(700,.25,'sawtooth',.05*v,t+.3,1400,0,out);break;
  case'click':tone(1300,.04,'square',.03);break;
  case'start':noise(.8,.2,300,2000,'bandpass',t,2);tone(110,.9,'sawtooth',.08,t,220);break;
  case'win':[0,4,7,12,16].forEach((s,i)=>{tone(392*Math.pow(2,s/12),1,'triangle',.11,t+i*.1);tone(392*Math.pow(2,s/12)*2,.6,'sine',.04,t+i*.1)});break;
  case'lose':[0,-3,-7,-12].forEach((s,i)=>tone(330*Math.pow(2,s/12),.8,'triangle',.1,t+i*.2));break;
  }}
function setMute(m){muted=m;try{localStorage.setItem('kasen_mute',m?'1':'0')}catch(e){}document.querySelectorAll('.muteB').forEach(b=>{b.textContent=m?'🔇':'🔊'});if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
/* 曲: 地図ごとの調。低音の脈＋太鼓＋和音のパッド。終盤で厚くなる */
const BGM={on:false,next:0,step:0,key:0,int:0};
const BKEYS={harbor:[55,0],alley:[49,1],lab:[61.7,2],station:[58.3,3],quarry:[52,2],market:[65.4,1],plant:[46.2,0],title:[55,0]};
function bgmStart(k){if(!AC)return;BGM.key=BKEYS[k]||BKEYS.title;BGM.on=true;BGM.next=now()+.1;BGM.step=0}
function bgmStop(){BGM.on=false}
function bgmTick(){if(!AC||!BGM.on||muted||FAST.on)return;const[root,var_]=BGM.key;const tempo=MODE==='title'?96:122;const sp=60/tempo/4;
  const late=MODE==='play'&&(G.time<35||Math.max(G.score[0],G.score[1])>=G.goal-4);const it=MODE==='title'?0:late?2:1;
  const prog=[[0,3,7],[ -4,0,3],[-2,2,5],[-5,-1,2]][var_];
  while(BGM.next<now()+.25){const i=BGM.step,t=BGM.next,bar=Math.floor(i/16)%4,ch=[0,-4,-2,-5][(bar+var_)%4];
    const b=root*Math.pow(2,ch/12);const out=BGMG;
    if(i%16===0||i%16===10||(it>=1&&i%16===7))tone(58,.3,'sine',.22,t,32,0,out);
    if(it>=1&&i%8===4)noise(.12,.07,2600,900,'bandpass',t,1,out);
    if(i%2===1)noise(.03,it?.03:.015,9000,6000,'highpass',t,1,out);
    if(i%4!==3||it>=2){tone(b*(i%8<4?1:2),sp*.9,'sawtooth',.035*(it?1:.6),t,0,.005,out)}
    if(i%16===0){prog.forEach(s=>tone(b*2*Math.pow(2,s/12),sp*15,'triangle',.018,t,0,.3,out))}
    if(it>=2&&i%2===0)tone(b*4*Math.pow(2,[0,7,12,7][(i/2)%4]/12),.12,'square',.012,t,0,0,out);
    BGM.next+=sp;BGM.step++}}
function ambSet(k){if(!AMB)return;const g=k==='harbor'?.09:k==='lab'?.05:k==='alley'?.03:.02;AMB.f.frequency.value=k==='harbor'?2600:k==='lab'?500:700;AMB.g.gain.setTargetAtTime(muted?0:g,now(),.5)}

/* ================= 入力 ================= */
const KEY={};const INP={mx:0,my:0,down:false,aimG:false,gTarget:null,touch:false,ls:{id:null,ox:0,oy:0,x:0,y:0,on:false},rs:{id:null,ox:0,oy:0,x:0,y:0,on:false},gs:{id:null,ox:0,oy:0,x:0,y:0,on:false},aimOff:null,lastAim:0};
addEventListener('keydown',e=>{KEY[e.code]=1;
  if(MODE==='play'){if(e.code==='KeyR'&&G.player)startReload(G.player);if((e.code==='KeyG'||e.code==='KeyQ'||e.code==='KeyE')&&!e.repeat)INP.aimG=true;
    if(e.code==='Escape'||e.code==='KeyP')pauseGame();if(e.code==='Space')e.preventDefault()}
  else if(MODE==='pause'&&(e.code==='Escape'||e.code==='KeyP'))resumeGame()});
addEventListener('keyup',e=>{KEY[e.code]=0;if((e.code==='KeyG'||e.code==='KeyQ'||e.code==='KeyE')&&MODE==='play'&&INP.aimG){INP.aimG=false;playerThrow()}});
addEventListener('blur',()=>{for(const k in KEY)KEY[k]=0;INP.down=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{INP.mx=e.clientX;INP.my=e.clientY;if(INP.touch&&e.movementX)INP.touch=false});
cv.addEventListener('mousedown',e=>{initAudio();if(MODE!=='play')return;INP.touch=false;if(e.button===0)INP.down=true;if(e.button===2)INP.aimG=true});
addEventListener('mouseup',e=>{if(e.button===0)INP.down=false;if(e.button===2&&INP.aimG&&MODE==='play'){INP.aimG=false;playerThrow()}});
// タッチ: 左=移動、右=照準(倒すと射撃)、装備ボタン=引いて投擲
function tbtn(id){return $(id).getBoundingClientRect()}
cv.addEventListener('touchstart',e=>{initAudio();if(MODE!=='play')return;INP.touch=true;e.preventDefault();
  for(const t of e.changedTouches){const x=t.clientX,y=t.clientY;const L=x<innerWidth*.45;const s=L?INP.ls:INP.rs;if(s.on)continue;s.on=true;s.id=t.identifier;s.ox=x;s.oy=y;s.x=x;s.y=y}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)for(const s of[INP.ls,INP.rs])if(s.on&&s.id===t.identifier){s.x=t.clientX;s.y=t.clientY}},{passive:false});
const tEnd=e=>{for(const t of e.changedTouches)for(const s of[INP.ls,INP.rs])if(s.on&&s.id===t.identifier){s.on=false;s.id=null}};
cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
function setupTouchButtons(){
  const gb=$('gBtn'),rb=$('rBtn');
  gb.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();initAudio();INP.touch=true;const t=e.changedTouches[0];const s=INP.gs;s.on=true;s.id=t.identifier;s.ox=s.x=t.clientX;s.oy=s.y=t.clientY;INP.aimG=true},{passive:false});
  gb.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===INP.gs.id){INP.gs.x=t.clientX;INP.gs.y=t.clientY}},{passive:false});
  const ge=e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===INP.gs.id){INP.gs.on=false;if(INP.aimG){INP.aimG=false;playerThrow()}}};gb.addEventListener('touchend',ge);gb.addEventListener('touchcancel',ge);
  gb.addEventListener('mousedown',e=>{e.stopPropagation();INP.aimG=true});gb.addEventListener('mouseup',e=>{e.stopPropagation();if(INP.aimG){INP.aimG=false;playerThrow()}});
  rb.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(G.player)startReload(G.player)},{passive:false});rb.addEventListener('click',()=>{if(G.player)startReload(G.player)});
}
function nearestVisibleEnemy(u,maxD,cone,dir){let best=null,bs=1e9;for(const v of G.units){if(!v.alive||v.team===u.team||v.seen<.5)continue;const d=Math.hypot(v.x-u.x,v.z-u.z);if(d>maxD)continue;
  const a=Math.atan2(v.z-u.z,v.x-u.x);const off=cone?Math.abs(wrapA(a-dir)):0;if(cone&&off>cone)continue;const s=d*.05+off;if(s<bs){bs=s;best=v}}return best}
function gadgetTarget(u){
  if(!INP.touch)return screenToWorld(INP.mx,INP.my,.2);
  const s=INP.gs;const dx=s.x-s.ox,dy=s.y-s.oy,dl=Math.hypot(dx,dy);
  if(dl>18){const k=Math.min(1,dl/110)*13;const v=s2w(dx/dl,dy/dl);return[u.x+v[0]*k,u.z+v[1]*k]}
  const e=nearestVisibleEnemy(u,13);if(e)return[e.x,e.z];return[u.x+Math.cos(u.aim)*8,u.z+Math.sin(u.aim)*8]}
function playerThrow(){const u=G.player;if(!u||!u.alive||!u.gad)return;if(u.gad.ch<=0){sfx('click');return}const tg=gadgetTarget(u);if(u.gad.t==='deploy')u.aim=Math.atan2(tg[1]-u.z,tg[0]-u.x);throwGadget(u,tg[0],tg[1])}
function playerInput(u,dt){
  let mx=0,mz=0,fireWant=false;
  if(KEY.KeyW||KEY.ArrowUp)mz-=1;if(KEY.KeyS||KEY.ArrowDown)mz+=1;if(KEY.KeyA||KEY.ArrowLeft)mx-=1;if(KEY.KeyD||KEY.ArrowRight)mx+=1;
  {const v=s2w(mx,mz);mx=v[0];mz=v[1]}
  if(INP.touch){
    const L=INP.ls;if(L.on){const dx=L.x-L.ox,dy=L.y-L.oy,dl=Math.hypot(dx,dy);if(dl>6){const k=Math.min(1,dl/60);const v=s2w(dx/dl*k,dy/dl*k);mx=v[0];mz=v[1]}}
    const R=INP.rs;if(R.on){const dx=R.x-R.ox,dy=R.y-R.oy,dl=Math.hypot(dx,dy);if(dl>8){const sv=s2w(dx,dy);let a=Math.atan2(sv[1],sv[0]);const e=nearestVisibleEnemy(u,u.w.d.rng,.3,a);if(e)a=Math.atan2(e.z-u.z,e.x-u.x);
        u.aim+=clamp(wrapA(a-u.aim),-14*dt,14*dt);fireWant=dl>28;INP.lastAim=G.t}}
    else{const e=G.t-INP.lastAim>.4?nearestVisibleEnemy(u,u.w.d.rng*.95):null;
      if(e){const a=Math.atan2(e.z-u.z,e.x-u.x);u.aim+=clamp(wrapA(a-u.aim),-10*dt,10*dt);fireWant=Math.abs(wrapA(a-u.aim))<.12&&(u.w.d.laser?Math.hypot(u.vx,u.vz)<1.5:true)}
      else if(G.t-INP.lastAim>.6&&(mx||mz)){const a=Math.atan2(mz,mx);u.aim+=clamp(wrapA(a-u.aim),-8*dt,8*dt)}}
    INP.aimOff=[Math.cos(u.aim)*2.2,Math.sin(u.aim)*2.2];
    INP.gTarget=INP.aimG?gadgetTarget(u):null;
  }else{
    const p=screenToWorld(INP.mx,INP.my,1.15);u.aim=Math.atan2(p[1]-u.z,p[0]-u.x);fireWant=INP.down;
    let ox=(p[0]-u.x)*.22,oz=(p[1]-u.z)*.22;const ol=Math.hypot(ox,oz);if(ol>3.6){ox*=3.6/ol;oz*=3.6/ol}INP.aimOff=[ox,oz];
    INP.gTarget=INP.aimG?screenToWorld(INP.mx,INP.my,.2):null;
  }
  if(fireWant&&u.w.rel<=0){if(u.w.ammo>0)fire(u);else startReload(u)}
  const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
  const firing=u.w.cd>0&&!hasPerk('light');let spd=u.d.spd*u.mult.spd*(firing?.8:1);
  return[mx*spd,mz*spd]}

/* ================= 保存 ================= */
const SAVEK='kasen_save_v1';let SV=null;
function newSave(ci){ci=ci||0;setCamp(ci);return{camp:ci,op:0,res:3,cr:CAMPS[ci].cr||0,upg:{fire:0,armor:0,move:0,gear:0,squad:0},perks:{},unl:CAMPS[ci].unl.slice(),pick:'hayate',hist:[],k:0,d:0,started:Date.now()}}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVEK)||'null');if(s&&typeof s.op==='number'){setCamp(CAMPS[s.camp]?s.camp:0);return s}}catch(e){}return null}
function writeSave(){try{if(SV)localStorage.setItem(SAVEK,JSON.stringify(SV));else localStorage.removeItem(SAVEK)}catch(e){}}
let SEEN={};try{SEEN=JSON.parse(localStorage.getItem('kasen_seen')||'{}')}catch(e){}
function markSeen(k){SEEN[k]=1;try{localStorage.setItem('kasen_seen',JSON.stringify(SEEN))}catch(e){}}

/* ================= 画面 ================= */
let MODE='title',FAST={on:false},BOT={on:false};
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));}
function toast(t){const el=$('toast');el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
function banner(big,small,cls,dur){const el=$('banner');el.className='on '+(cls||'');el.innerHTML='<b>'+big+'</b>'+(small?'<small>'+small+'</small>':'');clearTimeout(banner.t);banner.t=setTimeout(()=>el.className='',dur||2600)}
function dots(n,m){let s='';for(let i=0;i<m;i++)s+=i<n?'●':'○';return s}
const todayKey=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};

// タイトル（背景で味方AIと敵AIが戦う）
function demoMatch(){const k=MAPKEYS[Math.floor(Math.random()*MAPKEYS.length)];RND=Math.random;
  startMatch({map:k,mode:Math.random()<.5?'tdm':'dom',goal:999,time:9999,pick:'hayate',en:['rifle','rush','sniper','gren','shield'],k:2});G.player.isPlayer=false;G.perks={};G.upg={};
  G.demoCam={a:Math.random()*TAU,t:0}}
function toTitle(){MODE='title';SV=loadSave();show('title');$('contB').style.display=SV?'':'none';$('newB').textContent=SV?'新しい戦役':'作戦を始める';$('contB').querySelector('small').textContent=SV?('戦役「'+CAMPS[CAMPI].n+'」作戦'+(SV.op+1)):'';demoMatch();bgmStart('title');ambSet('');
  const dk=todayKey(),best=JSON.parse(localStorage.getItem('kasen_daily')||'{}');$('dailyInfo').textContent=best.k===dk?('今日の結果: '+(best.win?'勝利':'敗北')+' / 撃破'+best.kills):'毎日かわる一戦';}

/* ----- 戦役の選択 ----- */
function toCamps(){MODE='menu';show('camps');const cl=JSON.parse(localStorage.getItem('kasen_clear')||'{}');const cur=loadSave();
  $('cWarn').style.display=cur?'':'none';
  $('cList').innerHTML=CAMPS.map((c,i)=>{const maps=[...new Set(c.ops.map(o=>THEMES[o.map].name))].join('・');
    return`<button class="cpc" data-i="${i}"><div class="cph"><b>${c.n}</b><em>${'★'.repeat(c.star)}${'☆'.repeat(3-c.star)}</em>${cl[c.id]?'<strong>完了</strong>':''}</div>
    <span>${c.tx}</span><small>${c.ops.length}作戦 ・ ${maps}<br>最初の隊員: ${c.unl.map(id=>OPS.find(o=>o.id===id).n).join('・')}</small>
    <div class="cpp">${c.ops.map(o=>`<i title="${o.t}">${MODES[o.mode].n[0]}</i>`).join('')}</div></button>`}).join('');
  document.querySelectorAll('.cpc').forEach(b=>b.onclick=()=>{initAudio();sfx('click');SV=newSave(+b.dataset.i);writeSave();toPrep()});
}
/* ----- 作戦準備 ----- */
function opDef(i){const c=CAMP[i];return{map:c.map,mode:c.mode,goal:c.goal,time:180,en:c.en,k:c.k!=null?c.k:i,title:c.t,intro:c.intro||[]}}
function toPrep(){
  MODE='menu';show('prep');const s=SV,c=CAMP[s.op];
  $('pOp').textContent=CAMPS[CAMPI].n+' ・ 作戦 '+(s.op+1)+' / '+CAMP.length;$('pRes').textContent=dots(s.res,3);$('pCr').textContent=s.cr;
  $('pTitle').textContent=c.t;$('pMap').textContent=THEMES[c.map].name+' ・ '+MODES[c.mode].n+(c.mode==='tdm'?' 先取'+c.goal:' '+c.goal+'点');
  $('pRule').textContent=MODES[c.mode].tx;
  const cnt={};c.en.forEach(e=>cnt[e]=(cnt[e]||0)+1);
  $('pEnemy').innerHTML=Object.keys(cnt).map(e=>{const t=ETYPES[e],nw=(c.intro||[]).includes(e);return`<div class="en${nw?' new':''}"><i style="color:${t.col}">${t.ic}</i><div><b>${t.n}${cnt[e]>1?' ×'+cnt[e]:''}${nw?' <em>NEW</em>':''}</b><span>${t.tx}</span></div></div>`}).join('');
  // 作戦の道のり
  $('pPath').innerHTML=CAMP.map((o,i)=>`<span class="${i<s.op?'done':i===s.op?'cur':''}" title="${o.t}">${i<s.op?'✓':i+1}</span>`).join('');
  // 隊員
  $('pOps').innerHTML=OPS.map(o=>{const un=s.unl.includes(o.id),w=WEAP[o.w],g=GADS[o.gad];const need=(CAMPS[CAMPI].unlockAt[o.id]||0)+'';
    return`<button class="opc${s.pick===o.id?' sel':''}${un?'':' lock'}" data-id="${o.id}" ${un?'':'disabled'}><i style="background:${o.col}"></i><b>${o.n}<small>${o.en}</small></b><em>${o.role}</em>
    ${un?`<span>${w.n}<br>${g.ic} ${g.n}</span><div class="bars"><u style="--v:${o.hp/120}">体</u><u style="--v:${(o.ar+20)/100}">防</u><u style="--v:${(o.spd-3.4)/1.6}">速</u></div>`:`<span>作戦${need}を越えると加入</span>`}</button>`}).join('');
  document.querySelectorAll('.opc').forEach(b=>b.onclick=()=>{s.pick=b.dataset.id;writeSave();sfx('click');toPrep()});
  const me=OPS.find(o=>o.id===s.pick);$('pOpTx').innerHTML=`<b>${me.n}</b> ${me.tx}<br><small>${GADS[me.gad].ic} ${GADS[me.gad].n}: ${GADS[me.gad].d}</small>`;
  // 強化
  $('pUpg').innerHTML=UPG.map(u=>{const lv=s.upg[u.id]||0,cost=UPCOST[lv];return`<button class="upc" data-id="${u.id}" ${lv>=4||s.cr<cost?'disabled':''}><i>${u.ic}</i><b>${u.n}</b><span>${u.tx}</span><em>${dots(lv,4)}</em><strong>${lv>=4?'最大':cost+' 戦功'}</strong></button>`}).join('');
  document.querySelectorAll('.upc').forEach(b=>b.onclick=()=>{const id=b.dataset.id,lv=s.upg[id]||0;if(lv>=4||s.cr<UPCOST[lv])return;s.cr-=UPCOST[lv];s.upg[id]=lv+1;writeSave();sfx('pickup');toPrep()});
  const pk=Object.keys(s.perks);$('pPerks').innerHTML=pk.length?pk.map(id=>{const p=PERKS.find(q=>q.id===id);return`<span title="${p.tx}">${p.n}</span>`}).join(''):'<small>作戦に勝つと強化札を1枚選べる</small>';
}
function launchOp(){
  const s=SV,od=opDef(s.op);od.pick=s.pick;G.perks=s.perks;G.upg=s.upg;
  // 味方: 選んだ隊員以外から4人（加入済みを優先）
  const others=OPS.map(o=>o.id).filter(id=>id!==s.pick);others.sort((a,b)=>(s.unl.includes(b)?1:0)-(s.unl.includes(a)?1:0));od.allies=others.slice(0,4);
  beginPlay(od);
}
function beginPlay(od){
  RND=Math.random;startMatch(od);MODE='play';show('hud');$('hud').classList.add('on');bgmStart(od.map);ambSet(od.map);sfx('start');
  INP.down=false;INP.aimG=false;
  const th=THEMES[od.map];banner(od.title||'今日の作戦',th.name+' ・ '+MODES[od.mode].n+(od.mode==='tdm'?' 先取'+od.goal:' '+od.goal+'点'),'','ontouchstart' in window?2200:3200);
  G.introQ=(od.intro||[]).filter(e=>!SEEN['en_'+e]);G.introT=3.6;
  G.tutT=SEEN.tut?0:14;
  $('tut').innerHTML=INP.touch||('ontouchstart' in window&&matchMedia('(pointer:coarse)').matches)?'左で移動 ／ 敵が見えると自動で撃つ ／ 右を倒すと狙いを選べる ／ 装備ボタンを引いて離すと投擲':'<b>WASD</b> 移動 ／ <b>マウス</b> 照準・左クリックで射撃 ／ <b>R</b> 装填 ／ <b>右クリック・G</b> 長押しで狙い、離して投擲 ／ <b>Esc</b> 一時停止';
  $('tut').classList.toggle('on',G.tutT>0);
  const touchy='ontouchstart' in window;$('tBtns').style.display=touchy?'':'none';$('hud').classList.toggle('tch',touchy);
  if(touchy){G.tutT=SEEN.tut?0:9;$('tut').classList.toggle('on',G.tutT>0)}
}
function pauseGame(){if(MODE!=='play')return;MODE='pause';$('pause').classList.add('on')}
function resumeGame(){MODE='play';$('pause').classList.remove('on');INP.down=false}
function quitMatch(){$('pause').classList.remove('on');$('hud').classList.remove('on');if(G.od&&G.od.daily){toTitle();return}
  // 作戦の放棄は敗北扱い
  matchOver(false,true)}

/* ----- 試合後 ----- */
function matchOver(win,quit){
  MODE='menu';$('hud').classList.remove('on');const od=G.od,P=G.player;
  const rows=G.units.filter(u=>!u.summon).sort((a,b)=>a.team-b.team||b.st.k-a.st.k||b.st.dmg-a.st.dmg);
  const mvp=rows.reduce((m,u)=>!m||u.st.k*100+u.st.dmg>m.st.k*100+m.st.dmg?u:m,null);
  const acc=P.st.shots?Math.round(P.st.hits/P.st.shots*100):0;
  let reward=0;
  if(od.daily){const dk=todayKey();const best=JSON.parse(localStorage.getItem('kasen_daily')||'{}');const rec={k:dk,win,kills:P.st.k,sc:G.score.slice()};
    if(best.k!==dk||(!best.win&&win)||(best.win===win&&P.st.k>best.kills))localStorage.setItem('kasen_daily',JSON.stringify(rec));}
  else{const s=SV;reward=(win?260:110)+P.st.k*12+Math.round(P.st.dmg/25)+(win&&mvp===P?60:0);s.cr+=reward;s.k+=P.st.k;s.d+=P.st.d;s.hist.push({op:s.op,win,k:P.st.k,d:P.st.d});if(!win)s.res--;writeSave()}
  $('rTitle').textContent=quit?'撤退':win?'勝利':'敗北';$('rTitle').className=win?'win':'lose';
  $('rSub').textContent=(od.title||'今日の作戦')+' ・ '+THEMES[od.map].name;
  $('rScore').innerHTML=`<b class="a">${G.score[0]}</b><i>${MODES[od.mode].n}</i><b class="e">${G.score[1]}</b>`;
  $('rTable').innerHTML='<tr><th></th><th>撃破</th><th>倒れた</th><th>与ダメ</th>'+(od.mode==='dom'?'<th>制圧</th>':'')+'</tr>'+rows.map(u=>`<tr class="${u.team?'e':'a'}${u.isPlayer?' me':''}"><td>${u===mvp?'<em>MVP</em>':''}${u.name}${u.isPlayer?' (あなた)':''}</td><td>${u.st.k}</td><td>${u.st.d}</td><td>${Math.round(u.st.dmg)}</td>${od.mode==='dom'?`<td>${u.st.cap}</td>`:''}</tr>`).join('');
  $('rMine').innerHTML=`命中率 ${acc}% ・ 撃破 ${P.st.k} ・ 与ダメージ ${Math.round(P.st.dmg)}`+(od.daily?'':`<br>戦功 <b>+${reward}</b>`+(win?'':` ・ 予備 ${dots(SV.res,3)}`));
  $('rNext').textContent=od.daily?'結果をコピー':'次へ';$('rNext2').style.display=od.daily?'':'none';
  show('result');sfx(win?'win':'lose');bgmStop();
}
function afterResult(){
  const od=G.od;if(od.daily){copyDaily();return}
  const s=SV;
  if(!G.win){if(s.res<=0){campaignEnd(false);return}toPrep();return}
  // 加入
  s.op++;for(const[id,at]of Object.entries(CAMPS[CAMPI].unlockAt))if(s.op>=at&&!s.unl.includes(id)){s.unl.push(id);s.newOp=id}
  writeSave();
  if(s.op>=CAMP.length){campaignEnd(true);return}
  perkPick();
}
function perkPick(){
  const s=SV;const pool=PERKS.filter(p=>!s.perks[p.id]);const R=mulberry(s.op*131+s.started%1000);const pick=[];while(pick.length<3&&pool.length){pick.push(pool.splice(Math.floor(R()*pool.length),1)[0])}
  $('kList').innerHTML=pick.map(p=>`<button class="pk" data-id="${p.id}"><b>${p.n}</b><span>${p.tx}</span></button>`).join('');
  $('kNew').innerHTML=s.newOp?`新しい隊員が加わった: <b>${OPS.find(o=>o.id===s.newOp).n}</b>（${OPS.find(o=>o.id===s.newOp).role}）`:'';
  document.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{s.perks[b.dataset.id]=1;delete s.newOp;writeSave();sfx('pickup');toPrep()});
  show('perk');
}
function campaignEnd(win){
  const s=SV;const cn=CAMPS[CAMPI];if(win){const cl=JSON.parse(localStorage.getItem('kasen_clear')||'{}');cl[cn.id]=1;localStorage.setItem('kasen_clear',JSON.stringify(cl))}
  $('eTitle').textContent=win?'戦役完了':'作戦失敗';$('eTitle').className=win?'win':'lose';
  const hs=s.hist;$('eBody').innerHTML=`<small style="color:var(--dim)">戦役「${cn.n}」</small><br>越えた作戦 <b>${win?CAMP.length:s.op} / ${CAMP.length}</b><br>撃破 ${s.k} ・ 倒れた ${s.d}<br><span class="trail">${hs.map(h=>h.win?'🟦':'🟥').join('')}</span>`;
  G.endText=`火線 KASEN「${cn.n}」${win?'戦役完了':'作戦'+(s.op+1)+'で力尽きた'}\n${hs.map(h=>h.win?'🟦':'🟥').join('')}\n撃破${s.k} 倒れた${s.d}`;
  SV=null;writeSave();show('end');bgmStop();
}
function copyText(t){try{navigator.clipboard.writeText(t);toast2('結果をコピーした')}catch(e){toast2('コピーできなかった')}}
function toast2(t){const el=$('mtoast');el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
function copyDaily(){const P=G.player;const d=new Date();copyText(`火線 KASEN 今日の作戦 ${d.getMonth()+1}/${d.getDate()}\n${G.win?'🟦 勝利':'🟥 敗北'} ${G.score[0]}-${G.score[1]}\n撃破${P.st.k} 与ダメ${Math.round(P.st.dmg)}\n${THEMES[G.od.map].name}・${MODES[G.od.mode].n}`)}
function dailyOp(){const dk=todayKey(),R=mulberry(dk);const map=MAPKEYS[Math.floor(R()*MAPKEYS.length)],mode=R()<.5?'tdm':'dom';
  const pool=['rifle','rush','sniper','gren','shield','drone','heavy'];const en=[];for(let i=0;i<5;i++)en.push(pool[Math.floor(R()*pool.length)]);
  const pk=PERKS.slice();const perks={};for(let i=0;i<2;i++)perks[pk.splice(Math.floor(R()*pk.length),1)[0].id]=1;
  return{map,mode,goal:mode==='tdm'?20:80,time:180,en,k:4,title:'今日の作戦',daily:true,perks,intro:[]}}
function toDaily(){const od=dailyOp();show('daily');MODE='menu';
  $('dInfo').innerHTML=`<b>${THEMES[od.map].name}</b> ・ ${MODES[od.mode].n}<br>敵: ${(()=>{const c={};od.en.forEach(e=>c[e]=(c[e]||0)+1);return Object.keys(c).map(e=>ETYPES[e].ic+ETYPES[e].n+(c[e]>1?'×'+c[e]:'')).join('・')})()}<br>今日の強化札: ${Object.keys(od.perks).map(id=>PERKS.find(p=>p.id===id).n).join('・')}`;
  $('dOps').innerHTML=OPS.map(o=>`<button class="opc mini${(G.dPick||'hayate')===o.id?' sel':''}" data-id="${o.id}"><i style="background:${o.col}"></i><b>${o.n}</b><em>${o.role}</em></button>`).join('');
  document.querySelectorAll('#dOps .opc').forEach(b=>b.onclick=()=>{G.dPick=b.dataset.id;sfx('click');toDaily()});
  $('dGo').onclick=()=>{const od2=dailyOp();od2.pick=G.dPick||'hayate';G.perks=od2.perks;G.upg={fire:2,armor:2,move:2,gear:2,squad:2};od2.allies=OPS.map(o=>o.id).filter(i=>i!==od2.pick).slice(0,4);beginPlay(od2)}}

/* ================= HUD ================= */
let hudT=0;
function updateHud(dt){
  const P=G.player;if(!P)return;
  $('sA').textContent=G.score[0];$('sE').textContent=G.score[1];$('tm').textContent=fmtT(G.time);$('tm').classList.toggle('low',G.time<30&&!G.over);
  const gl_=G.goal;$('barA').style.width=Math.min(100,G.score[0]/gl_*100)+'%';$('barE').style.width=Math.min(100,G.score[1]/gl_*100)+'%';
  $('modeL').textContent=G.ot?'延長戦 ― 次の1点で決着':G.mode==='tdm'?'殲滅戦 ・ 先取 '+gl_:'制圧戦 ・ 拠点'+'甲乙丙'[G.zoneI]+' 残り'+Math.ceil(G.zoneT)+'秒';
  $('hpF').style.width=(P.hp/P.hpMax*100)+'%';$('arF').style.width=(P.arMax?P.ar/P.arMax*100:0)+'%';$('hpN').textContent=Math.ceil(P.hp);$('opN').textContent=P.name+' ・ '+P.d.role;
  $('hpF').classList.toggle('low',P.hp<P.hpMax*.35);
  const w=P.w;$('ammo').innerHTML=w.rel>0?'<small>装填中</small>':`${w.ammo}<small>/${w.mag}</small>`;$('relF').style.width=w.rel>0?(100-w.rel/(w.d.rel*P.mult.rel)*100)+'%':'0';
  $('wN').textContent=w.d.n;
  if(P.gad){const g=GADS[P.gad.t];$('gIc').textContent=g.ic;$('gCh').textContent=dots(P.gad.ch,P.gad.max);$('gBtn').classList.toggle('empty',P.gad.ch<=0);
    $('gCd').style.height=P.gad.ch<P.gad.max&&P.gad.cd>0?(P.gad.cd/(GADS[P.gad.t].cd*gadCdMul(P))*100)+'%':'0';$('gN').textContent=g.n}
  // 倒されたとき
  const dd=$('dead');if(!P.alive&&!G.over){dd.classList.add('on');$('deadT').textContent=Math.max(0,P.rsp).toFixed(1);const K=G.spec;$('deadCam').textContent=K&&K.alive?'▼ '+K.name+' の視点':K?K.name+' は倒れた ・ 味方の視点':'味方の視点'}else dd.classList.remove('on');
  // 撃破の記録
  hudT-=dt;if(hudT<=0){hudT=.2;$('feed').innerHTML=G.feed.filter(f=>G.t-f.t<6).map(f=>`<div><b class="${f.k?f.k.team?'e':'a':''}">${f.k?f.k.name:''}</b><i>${f.kind==='ex'?'✹':'▸'}</i><b class="${f.v.team?'e':'a'}">${f.v.name}</b></div>`).join('')}
  // 出来事
  for(const e of G.events){
    if(e.t==='hit'){HM.t=.18;HM.k=e.k;sfx('hit')}
    else if(e.t==='kill'){HM.t=.3;HM.k=true;KS.n++;KS.t=2.2;if(e.boss)banner('将を討ち取った','大きく点が入った','gold',2600);else if(KS.n>=2)banner(['','','連続撃破 ×2','連続撃破 ×3','連続撃破 ×4','鬼神'][Math.min(5,KS.n)]||'鬼神','','gold',1300)}
    else if(e.t==='hurt'){DIRS.push({a:e.a,t:1})}
    else if(e.t==='dead'){$('deadBy').textContent=e.by?e.by+' に倒された':'倒された';KS.n=0}
    else if(e.t==='zone')banner('拠点が移った','拠点'+'甲乙丙'[G.zoneI]+'へ向かえ','',2000);
    else if(e.t==='ot')banner('延長戦','次の1点で決着','gold',2200);
    else if(e.t==='end'){banner(e.win?'勝利':'敗北','',e.win?'gold win':'lose',2800)}
  }
  G.events.length=0;KS.t-=dt;if(KS.t<=0)KS.n=0;
  // 新しい敵の紹介
  if(G.introQ&&G.introQ.length){G.introT-=dt;if(G.introT<=0){const e=G.introQ.shift();markSeen('en_'+e);const t=ETYPES[e];const el=$('intro');el.innerHTML=`<i style="color:${t.col}">${t.ic}</i><div><small>新たな敵</small><b>${t.n}</b><span>${t.tx}</span></div>`;el.classList.add('on');const tc=$('hud').classList.contains('tch');clearTimeout(el.tt);el.tt=setTimeout(()=>el.classList.remove('on'),tc?4500:6500);G.introT=tc?5:7}}
  if(G.tutT>0){G.tutT-=dt;if(G.tutT<=0){$('tut').classList.remove('on');markSeen('tut')}}
}
const HM={t:0,k:false},KS={n:0,t:0},DIRS=[];
function drawFx(dt){
  const w=cv.clientWidth,h=cv.clientHeight,dpr=fxc.width/w;fx.setTransform(dpr,0,0,dpr,0,0);fx.clearRect(0,0,w,h);
  if(MODE!=='play'&&MODE!=='pause'){return}
  const P=G.player;
  // 頭上の体力
  fx.font='600 11px "Zen Kaku Gothic New",sans-serif';fx.textAlign='center';
  for(const u of G.units){if(!u.alive||u.isPlayer)continue;if(u.team===1&&u.seen<.5)continue;const p=worldToScreen(u.x,u.d.boss?2.7:2.25,u.z);if(!p)continue;
    const bw=u.d.boss?70:u.d.beh==='heavy'?46:32;fx.fillStyle='rgba(0,0,0,.55)';fx.fillRect(p[0]-bw/2-1,p[1]-1,bw+2,5);fx.fillStyle=u.team?'#ff5a4a':'#45d9ee';fx.fillRect(p[0]-bw/2,p[1],bw*u.hp/u.hpMax,3);
    if(u.ar>0){fx.fillStyle='#e8eef5';fx.fillRect(p[0]-bw/2,p[1]-3,bw*u.ar/Math.max(1,u.arMax),2)}
    if(u.team===0||u.d.boss||u.d.beh==='heavy'){fx.fillStyle=u.team?'rgba(255,160,150,.95)':'rgba(190,240,255,.9)';fx.fillText(u.name,p[0],p[1]-6)}}
  // 撃破した敵の目印（倒されている間）
  if(P&&!P.alive&&G.spec&&G.spec.alive){const K=G.spec,p=worldToScreen(K.x,K.d.boss?3.3:2.85,K.z);if(p){const y=p[1]-8+Math.sin(G.t*6)*3;fx.fillStyle='#ff5a4a';fx.strokeStyle='rgba(0,0,0,.6)';fx.lineWidth=2;fx.beginPath();fx.moveTo(p[0]-9,y-12);fx.lineTo(p[0]+9,y-12);fx.lineTo(p[0],y);fx.closePath();fx.stroke();fx.fill()}}
  // 見失った敵の残像
  for(const u of G.units)if(u.team===1&&u.alive&&u.seen<.5&&u.ghost>0){const p=worldToScreen(u.ghostX,1,u.ghostZ);if(p){fx.strokeStyle='rgba(255,80,60,'+(u.ghost/2*.8)+')';fx.lineWidth=2;fx.beginPath();fx.arc(p[0],p[1],10,0,TAU);fx.stroke()}}
  // 味方の位置（画面外）
  // ダメージ数字
  fx.font='800 15px "Oxanium",sans-serif';
  for(const d of DN){const p=worldToScreen(d.x,d.y+d.t*1.2,d.z);if(!p)continue;const a=1-d.t/.8;fx.fillStyle=d.k===2?`rgba(255,170,60,${a})`:d.k?`rgba(255,230,120,${a})`:`rgba(255,255,255,${a})`;fx.strokeStyle=`rgba(0,0,0,${a*.6})`;fx.lineWidth=3;fx.strokeText(d.v,p[0],p[1]);fx.fillText(d.v,p[0],p[1])}
  // 被弾方向
  for(let i=DIRS.length-1;i>=0;i--){const d=DIRS[i];d.t-=dt*1.4;if(d.t<=0){DIRS.splice(i,1);continue}if(!P)continue;const c=worldToScreen(P.x,1,P.z);if(!c)continue;
    fx.strokeStyle=`rgba(255,60,40,${d.t*.8})`;fx.lineWidth=6;fx.beginPath();fx.arc(c[0],c[1],70,w2sA(d.a)-.35,w2sA(d.a)+.35);fx.stroke()}
  // 拠点の方向
  if(G.mode==='dom'&&P&&P.alive){const z=zoneP();const p=worldToScreen(z.x,.5,z.z);if(p&&(p[0]<20||p[0]>w-20||p[1]<60||p[1]>h-20)){const c=[w/2,h/2],a=Math.atan2(p[1]-c[1],p[0]-c[0]);
    const r=Math.min(w,h)*.42;const x=c[0]+Math.cos(a)*r,y=c[1]+Math.sin(a)*r;fx.fillStyle=G.zoneHold===0?'#45d9ee':G.zoneHold===1?'#ff5a4a':'#fff';fx.beginPath();fx.moveTo(x+Math.cos(a)*12,y+Math.sin(a)*12);fx.lineTo(x+Math.cos(a+2.4)*9,y+Math.sin(a+2.4)*9);fx.lineTo(x+Math.cos(a-2.4)*9,y+Math.sin(a-2.4)*9);fx.fill();
    fx.font='700 12px "Zen Kaku Gothic New"';fx.fillText('拠点'+'甲乙丙'[G.zoneI],x-Math.cos(a)*18,y-Math.sin(a)*18+4)}}
  // 照準
  if(P&&P.alive&&!INP.touch){const x=INP.mx,y=INP.my;const moving=Math.hypot(P.vx,P.vz)>1;const spr=((moving?P.w.d.sprM:P.w.d.spr)+P.w.bloom)*P.mult.spr;
    const pw=worldToScreen(P.x,1.15,P.z);const dist=pw?Math.hypot(x-pw[0],y-pw[1]):100;const r=clamp(dist*Math.tan(spr)*1.4+6,6,60);
    fx.strokeStyle=P.w.rel>0?'rgba(255,200,120,.9)':'rgba(255,255,255,.9)';fx.lineWidth=2;fx.beginPath();
    for(let k=0;k<4;k++){const a=k*Math.PI/2;fx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);fx.lineTo(x+Math.cos(a)*(r+7),y+Math.sin(a)*(r+7))}fx.stroke();
    fx.fillStyle='#fff';fx.fillRect(x-1,y-1,2,2);
    if(P.w.rel>0){fx.strokeStyle='rgba(255,200,120,.9)';fx.lineWidth=3;fx.beginPath();fx.arc(x,y,r+12,-Math.PI/2,-Math.PI/2+TAU*(1-P.w.rel/(P.w.d.rel*P.mult.rel)));fx.stroke()}
    if(HM.t>0){const s=8+(.18-HM.t)*20;fx.strokeStyle=HM.k?'rgba(255,70,50,.95)':'rgba(255,255,255,.95)';fx.lineWidth=2.5;fx.beginPath();for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){fx.moveTo(x+a*s*.5,y+b*s*.5);fx.lineTo(x+a*s,y+b*s)}fx.stroke()}}
  else if(P&&P.alive&&HM.t>0){const c=worldToScreen(P.x+Math.cos(P.aim)*3,1.1,P.z+Math.sin(P.aim)*3);if(c){const s=10;fx.strokeStyle=HM.k?'rgba(255,70,50,.95)':'rgba(255,255,255,.95)';fx.lineWidth=2.5;fx.beginPath();for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){fx.moveTo(c[0]+a*s*.5,c[1]+b*s*.5);fx.lineTo(c[0]+a*s,c[1]+b*s)}fx.stroke()}}
  HM.t=Math.max(0,HM.t-dt);
  // タッチの棒
  if(INP.touch)for(const s of[INP.ls,INP.rs]){if(!s.on)continue;fx.strokeStyle='rgba(255,255,255,.35)';fx.lineWidth=2;fx.beginPath();fx.arc(s.ox,s.oy,60,0,TAU);fx.stroke();
    const dx=s.x-s.ox,dy=s.y-s.oy,dl=Math.hypot(dx,dy),k=Math.min(1,60/Math.max(dl,1));fx.fillStyle=s===INP.rs&&dl>28?'rgba(255,120,90,.55)':'rgba(255,255,255,.4)';fx.beginPath();fx.arc(s.ox+dx*k,s.oy+dy*k,24,0,TAU);fx.fill()}
  // 低体力の縁
  if(P&&P.alive&&P.hp<P.hpMax*.35){const a=(1-P.hp/(P.hpMax*.35))*.5*(.7+.3*Math.sin(G.t*6));const g=fx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,'rgba(160,0,0,0)');g.addColorStop(1,`rgba(160,0,0,${a})`);fx.fillStyle=g;fx.fillRect(0,0,w,h)}
  drawMinimap();
}
function drawMinimap(){
  const c=$('mm'),x=c.getContext('2d'),s=3,R=CAM.rot;const cw=(R?W.h:W.w)*s,ch=(R?W.w:W.h)*s;if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(10,14,20,.72)';x.fillRect(0,0,c.width,c.height);if(R)x.setTransform(0,-1,1,0,0,W.w*s);
  if(!drawMinimap.cache||drawMinimap.key!==W.key+drawMinimap.ver){}
  for(let z=0;z<W.h;z++)for(let i=0;i<W.w;i++){const t=W.t[z*W.w+i],P=CP[t];if(t===CT.FLOOR||t===CT.RUBBLE)continue;
    x.fillStyle=t===CT.WATER?'rgba(40,90,130,.8)':t===CT.INDOOR?'rgba(255,255,255,.07)':P.los?'rgba(200,210,220,.75)':P.solid?'rgba(160,170,180,.4)':'';if(x.fillStyle)x.fillRect(i*s,z*s,s,s)}
  if(G.mode==='dom'){W.zones.forEach((zn,i)=>{x.strokeStyle=i===G.zoneI?(G.zoneHold===0?'#45d9ee':G.zoneHold===1?'#ff5a4a':'#fff'):'rgba(255,255,255,.25)';x.lineWidth=1.5;x.beginPath();x.arc(zn.x*s,zn.z*s,zn.r*s,0,TAU);x.stroke()})}
  for(const e of G.intel[0])if(G.t-e.t<2.5){x.strokeStyle=`rgba(255,90,70,${.8-(G.t-e.t)/3})`;x.lineWidth=1;x.beginPath();x.arc(e.x*s,e.z*s,4,0,TAU);x.stroke()}
  for(const u of G.units){if(!u.alive)continue;if(u.team===1&&u.seen<.5)continue;x.fillStyle=u.isPlayer?'#ffd66b':u.team?'#ff5a4a':'#45d9ee';x.beginPath();x.arc(u.x*s,u.z*s,u.isPlayer?3:2.2,0,TAU);x.fill()}
  const P=G.player;if(P&&P.alive){x.strokeStyle='#ffd66b';x.lineWidth=1.2;x.beginPath();x.moveTo(P.x*s,P.z*s);x.lineTo((P.x+Math.cos(P.aim)*3)*s,(P.z+Math.sin(P.aim)*3)*s);x.stroke()}
}

/* ================= ループ ================= */
let lastT=0,fpsA=60;
function resize(){const dpr=Math.min(devicePixelRatio||1,2);const q=GLQ;cv.width=Math.round(innerWidth*dpr*q);cv.height=Math.round(innerHeight*dpr*q);fxc.width=Math.round(innerWidth*dpr);fxc.height=Math.round(innerHeight*dpr)}
let GLQ=1;addEventListener('resize',resize);
function frame(ts){
  requestAnimationFrame(frame);let dt=Math.min(.05,(ts-lastT)/1000||.016);lastT=ts;fpsA=lerp(fpsA,1/Math.max(dt,.001),.05);
  // 遅い端末は解像度を下げる
  if(fpsA<34&&GLQ>.6&&ts>4000){GLQ=Math.max(.6,GLQ-.15);fpsA=50;resize()}
  if(MODE==='play'||MODE==='title'||(MODE==='menu'&&G.over&&G.overT<3)){
    let sdt=dt;if(G.slowmo>0){G.slowmo-=dt;sdt*=.3}
    if(MODE==='title'){demoTick(sdt)}else{const n=Math.ceil(sdt/.02);for(let i=0;i<n;i++)updateMatch(sdt/n,BOT.on?null:playerInput)}
    if(MODE==='play'&&G.over&&G.overT>2.6)matchOver(G.win);
    updateFx(sdt);
  }
  if(MODE==='play'||MODE==='pause')updateHud(dt);
  render(dt);drawFx(dt);
}
function demoTick(dt){const n=Math.ceil(dt/.025);for(let i=0;i<n;i++)updateMatch(dt/n,null);
  // カメラ: 戦っている場所をゆっくり追う
  const dc=G.demoCam;dc.t-=dt;if(dc.t<=0||!dc.f||!dc.f.alive){const al=G.units.filter(u=>u.alive&&u.ai.tgt);dc.f=al.length?al[Math.floor(Math.random()*al.length)]:G.units[0];dc.t=7}
  G.player=dc.f;INP.aimOff=[0,0];
  if(G.t>150)demoMatch();}

/* ================= テスト用 ================= */
window.__ks={G,W,get CAMP(){return CAMP},OPS,SV:()=>SV,FAST,BOT,
  setRnd(seed){RND=mulberry(seed)},
  // 描画なしで1試合を回す。pick=操作する隊員。プレイヤーもAIが動かす
  sim(i,pick,opts){opts=opts||{};FAST.on=true;BOT.on=true;const od=opts.od||opDef(i);od.pick=pick||'hayate';G.perks=opts.perks||{};G.upg=opts.upg||{};
    od.allies=OPS.map(o=>o.id).filter(id=>id!==od.pick).slice(0,4);startMatch(od);G.player.botHuman=true;
    let steps=0;while(!G.over&&steps<30*400){updateMatch(1/30,null);steps++}
    const P=G.player;return{win:G.win,sc:G.score.slice(),t:Math.round(G.t),k:P.st.k,d:P.st.d,dmg:Math.round(P.st.dmg),ally:G.units.filter(u=>u.team===0).reduce((a,u)=>a+u.st.k,0)}},
  start(i,pick){SV=SV||newSave(CAMPI);SV.op=i||0;SV.pick=pick||'hayate';launchOp()},
  toTitle,toPrep:()=>{SV=SV||newSave();toPrep()},matchOver,perkPick,campaignEnd:w=>campaignEnd(w),toDaily,
  newSave:(ci)=>{SV=newSave(ci);writeSave();return SV},setCamp,CAMPS,toCamps,opDef:i=>opDef(i)};

/* ================= 起動 ================= */
function boot(){
  resize();buildShared();setupTouchButtons();
  $('newB').onclick=()=>{initAudio();sfx('click');toCamps()};$('cBack').onclick=()=>{sfx('click');toTitle()};
  $('contB').onclick=()=>{initAudio();sfx('click');SV=loadSave();if(SV)toPrep()};
  $('dailyB').onclick=()=>{initAudio();sfx('click');G.dPick=G.dPick||'hayate';toDaily()};
  $('helpB').onclick=()=>{initAudio();sfx('click');$('help').classList.add('on')};
  document.querySelectorAll('.closeH').forEach(b=>b.onclick=()=>{$('help').classList.remove('on');sfx('click')});
  $('goB').onclick=()=>{initAudio();sfx('click');launchOp()};
  $('backB').onclick=()=>{sfx('click');toTitle()};$('dBack').onclick=()=>{sfx('click');toTitle()};
  $('rNext').onclick=()=>{sfx('click');afterResult()};$('rNext2').onclick=()=>{sfx('click');toTitle()};
  $('eCopy').onclick=()=>copyText(G.endText||'');$('eBack').onclick=()=>{sfx('click');toTitle()};
  $('resB').onclick=resumeGame;$('quitB').onclick=quitMatch;$('pauseB').onclick=pauseGame;
  document.querySelectorAll('.muteB').forEach(b=>b.onclick=()=>{initAudio();setMute(!muted)});setMute(muted);
  if(!GLOK){$('nogl').classList.add('on')}
  toTitle();requestAnimationFrame(frame);
}
boot();
