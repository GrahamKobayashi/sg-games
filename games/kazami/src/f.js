
/* ================= 音 ================= */
let AC=null,MG=null,NB=null,muted=false,windF=null,windG=null;
try{muted=localStorage.getItem('kaza_mute')==='1'}catch(e){}
function initAudio(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  MG=AC.createGain();MG.gain.value=muted?0:.85;const comp=AC.createDynamicsCompressor();MG.connect(comp);comp.connect(AC.destination);
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=AC.createBufferSource();s.buffer=NB;s.loop=true;windF=AC.createBiquadFilter();windF.type='bandpass';windF.Q.value=.8;windG=AC.createGain();windG.gain.value=0;
  s.connect(windF);windF.connect(windG);windG.connect(MG);s.start();
  setInterval(bgmTick,50);
}
const now=()=>AC?AC.currentTime:0;
function tone(f,dur,type,vol,when,f2,att){if(!AC)return;const t=when||now(),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(att||.006));g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(MG);o.start(t);o.stop(t+dur+.05)}
function noise(dur,vol,f0,f1,type,when,q){if(!AC)return;const t=when||now(),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=type||'lowpass';f.Q.value=q||1;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(MG);s.start(t,Math.random());s.stop(t+dur+.05)}
const PENTA=[0,2,4,7,9];
function sfx(n,a){if(!AC||BOT.on&&mode!=='title'&&FAST.on)return;if(mode==='title'&&n!=='click')return;const t=now();
  switch(n){
  case'ring':{const k=Math.min(14,(a||1)-1),st=PENTA[k%5]+12*Math.floor(k/5),f=587*Math.pow(2,st/12);tone(f,.4,'sine',.16);tone(f*2,.25,'triangle',.04);tone(f*1.5,.3,'sine',.03,t+.04);break}
  case'cp':tone(880,1.4,'sine',.18);tone(1318,1,'sine',.07,t+.01);tone(659,1.6,'triangle',.07);tone(1760,.6,'sine',.04,t+.12);break;
  case'boost':noise(.7,.28,500,3200,'bandpass',t,.8);tone(180,.6,'sawtooth',.05,t,520);break;
  case'crash':noise(.45,.45,2400,250,'lowpass');noise(.25,.25,4000,900,'highpass',t+.05);tone(120,.35,'sine',.3,t,45);break;
  case'crow':tone(820,.16,'sawtooth',.09,t,480);tone(760,.18,'sawtooth',.08,t+.2,430);break;
  case'caw':tone(700,.14,'sawtooth',.035,t,430);tone(680,.15,'sawtooth',.03,t+.25,420);break;
  case'splash':noise(.7,.25,3000,600,'highpass');break;
  case'thunder':noise(1.8,.55,900,60,'lowpass');noise(.25,.35,5000,1500,'highpass');break;
  case'rumble':noise(1.4,.14,220,90,'lowpass');break;
  case'shield':tone(1046,.6,'sine',.14);tone(1568,.5,'sine',.06,t+.05);break;
  case'rival':noise(.5,.08,600,1800,'bandpass',t,1.5);break;
  case'count':tone(a?988:494,a?.6:.18,'triangle',.16);if(a)tone(1480,.5,'sine',.06);break;
  case'goal':[0,4,7,12,16].forEach((s,i)=>{tone(523*Math.pow(2,s/12),.9,'triangle',.12,t+i*.09);tone(523*Math.pow(2,s/12)*2,.5,'sine',.04,t+i*.09)});break;
  case'up':tone(392,.8,'sine',.05,t,784,.2);noise(.8,.05,300,1200,'bandpass',t,2);break;
  case'click':tone(1200,.05,'square',.03);break;
  case'buy':tone(784,.2,'triangle',.1);tone(1175,.3,'sine',.07,t+.06);break;
  case'fail':[0,-3,-7].forEach((s,i)=>tone(392*Math.pow(2,s/12),.6,'triangle',.1,t+i*.18));break;
  }}
function setMute(m){muted=m;try{localStorage.setItem('kaza_mute',m?'1':'0')}catch(e){}$('muteB').style.opacity=m?.45:1;$('muteB').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.85,now(),.05)}
/* 曲：区間ごとの調と速さ。琴の爪弾き＋太鼓 */
const BGM={on:false,next:0,step:0,mel:[],leg:0};
const KEYS=[[293.7,128],[261.6,136],[329.6,144],[246.9,138],[277.2,150],[220,158]];
function bgmStart(li){if(!AC)return;BGM.leg=li;BGM.on=true;BGM.next=now()+.1;BGM.step=0;const R=mulberry(li*97+7),sc=[0,2,5,7,9,12,14];
  BGM.mel=[];let p=3;for(let i=0;i<32;i++){if(R()<.42){BGM.mel.push(-1);continue}p=clamp(p+Math.floor(R()*5)-2,0,6);BGM.mel.push(sc[p])}}
function bgmStop(){BGM.on=false}
function bgmTick(){if(!AC||!BGM.on||muted)return;const[root,tempo]=KEYS[BGM.leg],late=mode==='fly'&&T.left<10;const sp=60/(tempo*(late?1.12:1))/2;
  while(BGM.next<now()+.25){const i=BGM.step,t=BGM.next;
    if(i%16===0||i%16===6||i%16===10){tone(i%16===0?120:95,.32,'sine',.16,t,48);noise(.06,.05,1800,600,'bandpass',t,2)}
    if(BGM.leg>=2&&i%4===2)noise(.04,.02,8000,5000,'highpass',t);
    if(i%8===0)tone(root/2*(i%32<16?1:Math.pow(2,5/12)),sp*7,'sine',.06,t,0,.05);
    const m=BGM.mel[i%32];if(m>=0&&!(i%2&&BGM.leg<1)){const f=root*Math.pow(2,m/12);tone(f,.55,'triangle',.06,t);tone(f*2,.2,'sine',.015,t)}
    BGM.next+=sp;BGM.step++}}

/* ================= 入力 ================= */
const KEY={};
addEventListener('keydown',e=>{
  if(e.repeat&&(e.code==='Space'))return;KEY[e.code]=1;
  if(e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight'){useBoost();e.preventDefault()}
  if((e.code==='Escape'||e.code==='KeyP')&&mode==='fly')pause();else if(e.code==='Escape'&&mode==='pause')resume();
  if($('sShop').classList.contains('on')&&['Digit1','Digit2','Digit3'].includes(e.code)){const b=$('cards').children[+e.code.slice(-1)-1];if(b)b.click()}
  if(e.code.startsWith('Arrow'))e.preventDefault();
});
addEventListener('keyup',e=>{KEY[e.code]=0});
const PTR={id:null,sx:0,sy:0,x:0,y:0,on:false};
cv.addEventListener('pointerdown',e=>{initAudio();
  if(mode!=='fly'&&mode!=='count')return;
  if(PTR.on&&e.pointerId!==PTR.id){useBoost();return}
  PTR.on=true;PTR.id=e.pointerId;PTR.sx=PTR.x=e.clientX;PTR.sy=PTR.y=e.clientY;
  if(e.pointerType==='touch'){document.body.classList.add('touch');const s=$('stick');s.style.display='block';s.style.left=e.clientX+'px';s.style.top=e.clientY+'px'}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(PTR.on&&e.pointerId===PTR.id){PTR.x=e.clientX;PTR.y=e.clientY;const dx=clamp(PTR.x-PTR.sx,-55,55),dy=clamp(PTR.y-PTR.sy,-55,55);$('stick').firstElementChild.style.transform=`translate(${dx*.6}px,${dy*.6}px)`}});
const ptrUp=e=>{if(e.pointerId===PTR.id){PTR.on=false;PTR.id=null;$('stick').style.display='none'}};
cv.addEventListener('pointerup',ptrUp);cv.addEventListener('pointercancel',ptrUp);
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
$('boostB').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();useBoost()});
function humanInput(dt){
  let kx=(KEY.ArrowRight||KEY.KeyD?1:0)-(KEY.ArrowLeft||KEY.KeyA?1:0),ky=(KEY.ArrowUp||KEY.KeyW?1:0)-(KEY.ArrowDown||KEY.KeyS?1:0);
  IN.kx=lerp(IN.kx,kx,1-Math.exp(-(kx?7:10)*dt));IN.ky=lerp(IN.ky,ky,1-Math.exp(-(ky?6:10)*dt));
  let ix=IN.kx,iy=IN.ky;
  if(PTR.on){const R0=Math.min(90,Math.max(50,Math.min(VW,VH)*.12));ix=clamp((PTR.x-PTR.sx)/R0,-1,1);iy=clamp(-(PTR.y-PTR.sy)/R0,-1,1);
    ix=Math.sign(ix)*Math.pow(Math.abs(ix),1.3);iy=Math.sign(iy)*Math.pow(Math.abs(iy),1.3)}
  if(IN.inv)iy=-iy;
  IN.ix=ix;IN.iy=iy;
}

/* ================= HUD ・ 表示 ================= */
let hudCache={};
function setT(id,v){if(hudCache[id]!==v){hudCache[id]=v;$(id).innerHTML=v}}
function hudBuild(){
  const pg=$('prog');pg.innerHTML='<div class="ln"></div>';
  W.cps.forEach(z=>{const d=document.createElement('div');d.className='cp';d.style.left=(z/W.L*100)+'%';pg.appendChild(d)});
  const g=document.createElement('div');g.className='cp';g.style.left='100%';g.style.background='#ffd34a';pg.appendChild(g);
  RIV.forEach((r,i)=>{const d=document.createElement('div');d.className='dot';d.id='rd'+i;d.style.background=r.c;pg.appendChild(d)});
  const me=document.createElement('div');me.className='dot me';me.id='rdme';pg.appendChild(me);
  hudCache={};
}
function hud(){
  if(mode!=='fly'&&mode!=='count'&&mode!=='goal')return;
  const tl=T.left;setT('timer',fmtT(tl));$('timer').classList.toggle('low',tl<10&&mode==='fly');
  const rk=rankNow();setT('rank',rk+'<small>位/4</small>');
  setT('sheets','予備の紙 <b>'+'◆'.repeat(RUN.sheets)+'</b>');
  setT('paperH','紙片 '+(RUN.paper+P.legPaper));
  setT('spd',Math.round(P.v*3.6)+'<small>km/h</small>');
  const gs=$('gauge').children;for(let i=0;i<3;i++){const f=clamp(P.gauge-i,0,1);gs[i+1].firstChild.style.width=(f*100)+'%';gs[i+1].classList.toggle('full',f>=1)}
  $('boostB').classList.toggle('ok',P.gauge>=1);
  $('rdme').style.left=clamp(P.z/W.L*100,0,100)+'%';RIV.forEach((r,i)=>{$('rd'+i).style.left=clamp(r.z/W.L*100,0,100)+'%'});
}
function pop(t,c){if(mode!=='fly'||BOT.on&&FAST.on)return;const d=document.createElement('div');d.className='pop '+(c||'');d.textContent=t;$('pops').appendChild(d);setTimeout(()=>d.remove(),1150);while($('pops').children.length>3)$('pops').firstChild.remove()}
let taddT=0;
function addT(v){if(FAST.on)return;const e=$('tadd');e.textContent=(v>0?'+':'−')+Math.abs(v).toFixed(1)+'秒';e.className='on'+(v<0?' bad':'');clearTimeout(taddT);taddT=setTimeout(()=>e.className='',1600)}
let warnS='';function warn(s){if(s===warnS)return;warnS=s;$('warn').textContent=s;$('warn').classList.toggle('on',!!s)}
function big(s){const e=$('big');e.textContent=s;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
/* ヒント */
const HINTS={
  steer:'<b>ドラッグ</b>か<b>矢印キー</b>で舵を切る。上で上昇、下で降下。',
  dive:'機首を下げると<b>加速</b>、上げると減速。高さと速さを交換しながら飛ぼう。',
  ring:'白い<b>風の輪</b>をくぐると加速する。続けてくぐるほど紙片も増える。',
  up:'光の粒が昇る柱は<b>上昇気流</b>。中を抜けると紙が持ち上がる。',
  gauge:'<b>追い風</b>が溜まった！ <b>Space</b> か右下のボタンで一気に加速。',
  cp:'朱色の<b>関所の鳥居</b>をくぐると、残り時間が延びる。',
  slip:'好敵手の<b>真後ろ</b>は気流に引っぱられて速い。',
  ceil:'これより上は風が重い。谷に沿って飛ぼう。',
  stall:'<b>失速</b>！ 機首を下げて速さを取り戻そう。',
  crow:'<b>烏の群れ</b>が来る！ 隙間を抜けよう。',
  kite:'<b>凧の糸</b>は見えにくい。凧と地面の間を通ると絡まる。',
  gust:'<b>横風</b>！ 矢印の向きに流される。逆へ舵を当てよう。',
  bolt:'<b>金色の柱</b>に雷が落ちる！ 横へ逃げろ。',
  bridge:'<b>吊り橋</b>だ。上か下をくぐり抜けよう。',
  down:'青い粒が落ちる柱は<b>吹き下ろし</b>。地面へ押し付けられる。',
};
let seenH={};try{seenH=JSON.parse(localStorage.getItem('kaza_hints')||'{}')}catch(e){}
const hintQ=[];let hintT=0;
function hint(k,cond){if(cond===false||cond===0&&false)return;if(BOT.on||mode!=='fly'||seenH[k])return;seenH[k]=1;try{localStorage.setItem('kaza_hints',JSON.stringify(seenH))}catch(e){}hintQ.push(HINTS[k]);if(hintT<=0)nextHint()}
function nextHint(){const h=hintQ.shift();if(!h){$('hint').classList.remove('on');hintT=0;return}$('hint').innerHTML=h;$('hint').classList.add('on');hintT=3.6}
function hintStep(dt){if(hintT>0){hintT-=dt;if(hintT<=0)nextHint()}
  if(mode!=='fly'||BOT.on)return;const w=W;
  if(T.el>.5)hint('steer');if(T.el>7)hint('dive');
  const r=nextRing();if(r&&r.z-P.z<130)hint('ring');
  for(const u of w.ups)if(u.z-P.z<140&&u.z>P.z){hint('up');break}
  for(const u of w.downs)if(u.z-P.z<140&&u.z>P.z){hint('down');break}
  for(const b of w.bridges)if(b.z-P.z<160&&b.z>P.z){hint('bridge');break}
  if(w.cps[0]-P.z<200&&P.cpN===0)hint('cp');
  if(P.slip)hint('slip');if(P.ceilT>1.2)hint('ceil');if(P.stallT>.6)hint('stall');
}
function onUpdraft(){sfx('up');P.ups=(P.ups||0)+1}
function onCheckpoint(){sfx('cp');addT(T.cpAdd);pop('関所 通過','y');big(['一','二','三'][P.cpN-1]+'の関')}

/* ================= 画面と流れ ================= */
const FAST={on:false};
function scr(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));}
function save(){try{localStorage.setItem('kaza_save',JSON.stringify(RUN))}catch(e){}}
function loadSave(){try{return JSON.parse(localStorage.getItem('kaza_save')||'null')}catch(e){return null}}
function clearSave(){try{localStorage.removeItem('kaza_save')}catch(e){}}
function bestText(){try{const b=JSON.parse(localStorage.getItem('kaza_best')||'null');return b?`最高記録　${b.n}区間${b.win?'・社に到着　総タイム '+fmtT(b.t):''}`:''}catch(e){return''}}
function saveBest(n,win){try{const b=JSON.parse(localStorage.getItem('kaza_best')||'null');if(!b||n>b.n||n===b.n&&win&&RUN.total<b.t)localStorage.setItem('kaza_best',JSON.stringify({n,t:RUN.total,win}))}catch(e){}}
function legLabel(li){return'第'+JNUM[li+1]+'区・'+LEGS[li].name}
let attract=null;
function toTitle(){
  mode='title';BOT.on=false;bgmStop();$('hud').classList.remove('on');scr('sTitle');
  $('contB').style.display=loadSave()?'':'none';$('bestT').textContent=bestText();
  if(!RUN)newRun(false);
  const keep=RUN;RUN={...keep,up:{paper:2,wing:2,omori:1,fuku:1,wa:1},perks:[]};
  freeWorld(W);makeWorld(0,4242);uploadWorld(W);resetLeg();RUN=keep;
  attract={up:{paper:2,wing:2,omori:1,fuku:1,wa:1}};
  CAM.p=[P.x,P.y+3,P.z-10];CAM.l=[P.x,P.y,P.z+10];
}
function withAttract(f){if(mode==='title'&&attract){const k=RUN;RUN={...k,up:attract.up,perks:[]};const r=f();RUN=k;return r}return f()}
function startJourney(daily){initAudio();sfx('click');newRun(daily);clearSave();showBrief()}
function showBrief(){
  const li=RUN.leg,C=LEGS[li];mode='brief';bgmStop();$('hud').classList.remove('on');
  $('brNo').textContent='第'+JNUM[li+1]+'区　'+C.time;$('brName').textContent=C.name;$('brText').textContent=C.text;
  const it=C.intro;$('brNew').innerHTML=it?`<div class="newwind"><div class="ic">${it.k}</div><div><b>${li?'新しい風：':''}${it.n}</b><div>${it.d}</div></div></div>`:'';
  const facts=()=>{const tl=legTime(li);$('brFacts').innerHTML=`<span>道のり <b>${(C.L/1000).toFixed(1)}km</b></span><span>持ち時間 <b>${fmtT(tl*.42)}</b> ＋関所ごとに <b>${(tl*.2+(hasP('tsuru')?2:0)).toFixed(1)}秒</b></span><span>予備の紙 <b>${'◆'.repeat(RUN.sheets)}</b></span>`;};facts();
  $('brShop').style.display='none';
  $('brGo').disabled=true;$('brGo').textContent='風を読んでいる…';
  scr('sBrief');save();
  setTimeout(()=>{if(!W||W.li!==li||W.seed!==RUN.seed||!W.full){freeWorld(W);makeWorld(li,RUN.seed);W.full=1;uploadWorld(W)}
    resetLeg();facts();CAM.p=[P.x,P.y+3,P.z-10];CAM.l=[P.x,P.y,P.z+10];$('brGo').disabled=false;$('brGo').textContent='出発'},30);
}
let countT=0;
function startLeg(){
  initAudio();sfx('click');resetLeg();hudBuild();
  setT('legN',legLabel(W.li));scr(null);$('hud').classList.add('on');
  mode='count';countT=3.2;bgmStart(W.li);
  if(AC)AC.resume();
}
function finishLeg(){
  P.done=1;P.finishT=T.el;
  if(mode==='title'){resetLeg();return}
  if(mode!=='fly')return;
  mode='goal';
  const rk=rankNow(),li=W.li,tl=Math.max(0,T.left);
  const rew={rings:P.legPaper,rank:[30,20,12,6][rk-1],time:Math.floor(tl),clean:P.crashes?0:10,kami:Math.floor(P.kamiPaper*2)};
  const sum=rew.rings+rew.rank+rew.time+rew.clean+rew.kami;
  RUN.paper+=sum;RUN.earned+=sum;RUN.total+=T.el;RUN.ranks.push(rk);RUN.times.push(T.el);RUN.rings+=P.ringsGot;RUN.crashes+=P.crashes;
  LASTGOAL={rk,rew,sum,li,el:T.el,tl};
  sfx('goal');big(rk===1?'一着！':rk+'着');
  if(!FAST.on)setTimeout(showGoal,1700);
}
let LASTGOAL=null;
function showGoal(){
  const g=LASTGOAL,li=g.li;$('hud').classList.remove('on');
  $('glT').textContent=(li===5?'社に到着　':'到着　')+(g.rk===1?'一着':g.rk+'着');
  $('glS').textContent=legLabel(li)+(g.rk===1?'　好敵手たちを振り切った。':'　まだ速くなれる。');
  $('glStats').innerHTML=`<div><b>${fmtT(g.el)}</b><span>タイム</span></div><div><b>${P.ringsGot}/${P.ringsAll}</b><span>風の輪</span></div><div><b>${P.crashes}</b><span>衝突</span></div>`;
  const R=g.rew;
  $('ledger').innerHTML=`<div><span>風の輪</span><b>+${R.rings}</b></div><div><span>${g.rk}着の賞</span><b>+${R.rank}</b></div><div><span>残り時間 ${fmtT(g.tl)}</span><b>+${R.time}</b></div>`+
    (R.clean?`<div><span>無傷</span><b>+${R.clean}</b></div>`:'')+(R.kami?`<div><span>紙一重</span><b>+${R.kami}</b></div>`:'')+`<div class="t"><span>紙片</span><b>+${g.sum}</b></div>`;
  $('glGo').textContent=li===5?'旅の終わりへ':'紙屋へ';
  scr('sGoal');
}
function afterGoal(){sfx('click');if(LASTGOAL.li===5){ending(true);return}RUN.leg++;RUN.picked=0;save();showShop()}
let shopPerks=[];
function showShop(){
  mode='shop';scr('sShop');
  const R=mulberry(RUN.seed+RUN.leg*31+RUN.perks.length);const pool=PERKS.filter(p=>!RUN.perks.includes(p.id));shopPerks=[];
  while(shopPerks.length<3&&pool.length)shopPerks.push(pool.splice(Math.floor(R()*pool.length),1)[0]);
  renderShop();
}
function renderShop(){
  $('purse').textContent=RUN.paper+' 紙片';
  $('pkHead').style.display=RUN.picked?'none':'';
  $('cards').style.display=RUN.picked?'none':'';
  $('cards').innerHTML='';
  shopPerks.forEach((p,i)=>{const b=document.createElement('button');b.className='card';b.innerHTML=`<div class="k">${p.k}</div><div class="n">${p.n}</div><div class="d">${p.d}</div>`;
    b.onclick=()=>{if(RUN.picked)return;RUN.perks.push(p.id);RUN.picked=1;sfx('buy');save();renderShop()};$('cards').appendChild(b)});
  const sh=$('shop');sh.innerHTML='';
  UPG.forEach(u=>{const lv=RUN.up[u.id],c=UCOST[lv],b=document.createElement('button');b.className='it';
    b.innerHTML=`<div class="k">${u.k}</div><div><div class="n">${u.n} <span class="lv">${'●'.repeat(lv)}${'○'.repeat(4-lv)}</span></div><div class="d">${u.d}</div></div><div class="c">${lv>=4?'極':c+' 片'}</div>`;
    b.disabled=lv>=4||RUN.paper<c;b.onclick=()=>{if(lv>=4||RUN.paper<c)return;RUN.paper-=c;RUN.up[u.id]++;sfx('buy');save();renderShop()};sh.appendChild(b)});
  const sc=60,b=document.createElement('button');b.className='it';b.innerHTML=`<div class="k">◆</div><div><div class="n">予備の紙</div><div class="d">時間切れの時、もう一度その区間に挑める（最大4枚）</div></div><div class="c">${RUN.sheets>=4?'満':sc+' 片'}</div>`;
  b.disabled=RUN.sheets>=4||RUN.paper<sc;b.onclick=()=>{if(RUN.sheets>=4||RUN.paper<sc)return;RUN.paper-=sc;RUN.sheets++;sfx('buy');save();renderShop()};sh.appendChild(b);
  if(RUN.perks.length){const d=document.createElement('div');d.style.gridColumn='1/-1';d.style.fontSize='12.5px';d.style.color='var(--dim)';d.textContent='身につけた折り技：'+RUN.perks.map(id=>PERKS.find(p=>p.id===id).n).join('・');sh.appendChild(d)}
}
function timeUp(){
  if(mode!=='fly')return;mode='over';T.left=0;sfx('fail');bgmStop();
  RUN.sheets--;const keep=Math.floor(P.legPaper/2);RUN.paper+=keep;RUN.crashes+=P.crashes;
  LASTFAIL={li:W.li,keep,prog:P.z/W.L};
  if(FAST.on)return;
  setTimeout(()=>{$('hud').classList.remove('on');
    if(RUN.sheets>0){$('ovT').textContent='時間切れ';$('ovS').textContent=`${legLabel(W.li)}、道のりの ${Math.round(LASTFAIL.prog*100)}% で風が止んだ。予備の紙を一枚使って、もう一度飛ぼう。`;
      $('ovBody').innerHTML=`<div class="facts"><span>拾った紙片の半分 <b>+${keep}</b></span><span>予備の紙 残り <b>${'◆'.repeat(RUN.sheets)}</b></span></div>`;
      $('ovGo').textContent='もう一度飛ぶ';$('ovGo').onclick=()=>{sfx('click');showBrief()};$('ovCopy').style.display='none';$('bestO').textContent='';save();scr('sOver')}
    else ending(false)},1200);
}
let LASTFAIL=null;
function ending(win){
  mode='over';clearSave();bgmStop();$('hud').classList.remove('on');
  const n=win?6:RUN.leg;saveBest(n,win);
  if(RUN.daily){try{localStorage.setItem('kaza_daily_'+RUN.daily,JSON.stringify({n,t:RUN.total,win}))}catch(e){}}
  $('ovT').textContent=win?'風見の旅、成就':'旅の終わり';
  $('ovS').textContent=win?'紙飛行機は雲海を越え、山頂の社の鈴を鳴らした。三機の好敵手も、あなたの風に一目置いている。':`${legLabel(RUN.leg)}で予備の紙が尽きた。紙屋の主人いわく「風はまた吹く」。`;
  const md=RUN.ranks.map(r=>['🥇','🥈','🥉','🎐'][r-1]).join('');
  $('ovBody').innerHTML=`<div class="medals">${md||'—'}</div><div class="stats"><div><b>${n}/6</b><span>抜けた区間</span></div><div><b>${fmtT(RUN.total)}</b><span>総タイム</span></div><div><b>${RUN.rings}</b><span>くぐった輪</span></div></div>`;
  $('ovGo').textContent='新しい旅へ';$('ovGo').onclick=()=>startJourney(false);$('ovCopy').style.display='';$('bestO').textContent=bestText();
  scr('sOver');
}
function shareText(){const d=RUN.daily?` 今日の空 ${Math.floor(RUN.daily/100)%100}/${RUN.daily%100}`:'';const md=RUN.ranks.map(r=>['🥇','🥈','🥉','🎐'][r-1]).join('');
  return `風見 KAZAMI${d}\n${md}${'✖️'.repeat(Math.max(0,6-RUN.ranks.length)).slice(0,RUN.ranks.length<6?2:0)}\n${RUN.ranks.length}/6区間　総タイム ${fmtT(RUN.total)}　輪 ${RUN.rings}`}
function pause(){if(mode!=='fly')return;mode='pause';$('retryB').disabled=RUN.sheets<=1;$('invChk').checked=!!IN.inv;scr('sPause');if(AC)AC.suspend()}
function resume(){if(mode!=='pause')return;if(AC)AC.resume();scr(null);mode='fly';last=performance.now()}

$('startB').onclick=()=>startJourney(false);
$('dailyB').onclick=()=>startJourney(true);
$('contB').onclick=()=>{initAudio();const s=loadSave();if(!s)return;RUN=s;if(RUN.picked===0&&RUN.leg>0&&!s.briefed){showShop()}else showBrief()};
$('brGo').onclick=()=>{RUN.briefed=1;save();startLeg()};
$('glGo').onclick=afterGoal;
$('shopGo').onclick=()=>{sfx('click');RUN.briefed=0;showBrief()};
$('resumeB').onclick=resume;
$('quitB').onclick=()=>{if(AC)AC.resume();save();toTitle()};
$('retryB').onclick=()=>{if(RUN.sheets<=1)return;if(AC)AC.resume();RUN.sheets--;RUN.paper+=Math.floor(P.legPaper/2);showBrief()};
$('invChk').onchange=e=>{IN.inv=e.target.checked?1:0;try{localStorage.setItem('kaza_inv',IN.inv)}catch(_){}};
try{IN.inv=+(localStorage.getItem('kaza_inv')||0)}catch(e){}
$('ovTitle').onclick=()=>{sfx('click');toTitle()};
$('ovCopy').onclick=()=>{const t=shareText();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('ovCopy').textContent='コピーしました'},()=>{const b=$('bestO');b.style.whiteSpace='pre-wrap';b.style.userSelect='text';b.textContent=t})};
$('pauseB').onclick=()=>pause();
$('muteB').onclick=()=>{initAudio();setMute(!muted)};
setMute(muted);
addEventListener('blur',()=>{if(mode==='fly'&&!BOT.on)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='fly'&&!BOT.on)pause()});

/* ================= ループ ================= */
let last=performance.now(),accT=0;
function step(dt){
  simT+=dt;FLASH=Math.max(0,FLASH-dt*3);SHAKE=Math.max(0,SHAKE-dt*1.6);
  if(!W)return;
  if(mode==='count'){
    const prev=Math.ceil(countT);countT-=dt;const c=Math.ceil(countT);
    if(c!==prev&&c>=1&&c<=3){big(String(c));sfx('count',0)}
    if(countT<=0){mode='fly';big('飛べ！');sfx('count',1)}
    P.y=W.PY(0)+2+Math.sin(simT*2)*.3;
    updateCamera(dt);return;
  }
  if(mode==='fly'||mode==='title'||mode==='goal'){
    if(BOT.on||mode!=='fly')botInput(dt);else humanInput(dt);
    if(mode==='goal'&&P.z>W.L+500){}else stepPlayer(dt);
    stepRivals(dt);stepHazards(dt);
    if(mode==='fly'){T.left-=dt;T.el+=dt;hintStep(dt);if(T.left<=0)timeUp()}
    // 飛行機雲
    if(Math.floor(simT*30)!==Math.floor((simT-dt)*30)){
      if(P.crashT<=0&&P.v>stats().vC*1.05){const b=planeBasis(P.yaw,P.pitch,P.roll);P.trail.unshift([V.add([P.x,P.y,P.z],V.add(V.sc(b.X,1.1),V.sc(b.F,-1))),V.add([P.x,P.y,P.z],V.add(V.sc(b.X,-1.1),V.sc(b.F,-1)))])}else if(P.trail.length)P.trail.pop();
      if(P.trail.length>16)P.trail.pop();
      for(const r of RIV){r.trail.unshift([r.x,r.y,r.z]);if(r.trail.length>12)r.trail.pop()}
    }
    for(const r of W.rings)if(r.got&&r.a<1)r.a+=dt;
  }
  stepParticles(dt);
  if(mode!=='brief'&&mode!=='shop'&&mode!=='pause')updateCamera(dt);
}
function frame(t){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(t-last)/1000);last=t;
  if(mode==='pause')return;
  accT+=dt;let n=0;withAttract(()=>{while(accT>=1/60&&n<4){step(1/60);accT-=1/60;n++}});if(n>=4)accT=0;
  if(AC&&windG){const v=W?P.v:0;windF.frequency.setTargetAtTime(220+v*8,now(),.1);windG.gain.setTargetAtTime(mode==='fly'&&P.crashT<=0?.035+.1*clamp(v/130,0,1)+(P.boostT>0?.05:0):0,now(),.15)}
  withAttract(()=>render(dt));hud();
}
/* ================= 検証用フック ================= */
window.__kz={
  get state(){return{mode,P,T,RUN,W,RIV,CAM}},
  preview(li,frac,seed){FAST.on=false;BOT.on=true;BOT.noise=0;newRun(false);RUN.seed=seed||1;RUN.up={paper:2,wing:2,omori:1,fuku:1,wa:1};freeWorld(W);makeWorld(li,RUN.seed);W.full=1;uploadWorld(W);resetLeg();
    const z=W.L*frac;Object.assign(P,{z,x:W.PX(z),y:W.PY(z),yaw:Math.atan2(W.PXd(z),1)});RIV.forEach((r,i)=>r.z=z+20+i*15);CAM.p=[P.x,P.y+3,z-9];CAM.l=[P.x,P.y,z+10];
    scr(null);hudBuild();setT('legN',legLabel(li));$('hud').classList.add('on');mode='fly';T.left=99},
  // 1区間を即時に最後まで回す（描画なし）
  simLeg(li,noise){FAST.on=true;BOT.on=true;BOT.noise=noise||0;freeWorld(W);makeWorld(li,RUN.seed);W.full=1;resetLeg();mode='fly';hudBuild();
    let n=0,vs=0,st=0,lowv=0;window.TR=[];while(mode==='fly'&&n<60*400){step(1/60);n++;if(n%60===0)TR.push([Math.round(T.el),Math.round(P.z),Math.round(P.x-W.PX(P.z)),Math.round(P.y-W.PY(P.z)),+wrapA(P.yaw-Math.atan2(W.PXd(P.z),1)).toFixed(2),Math.round(P.v),+P.gauge.toFixed(1),Math.round(P.vy),+P.pitch.toFixed(2)].join(','));vs+=P.v;if(P.stallT>0)st++;if(P.v<stats().vC*.8)lowv++}
    const r={li,mode,el:T.el,left:T.left,rank:mode==='goal'?LASTGOAL.rk:0,rings:P.ringsGot+'/'+P.ringsAll,crashes:P.crashes,why:P.crashWhy,clog:P.clog.join(' '),birds:P.birdHits||0,boosts:P.boosts||0,prog:+(P.z/W.L).toFixed(2),paper:RUN.paper,avgv:+(vs/n).toFixed(1),vC:+stats().vC.toFixed(1),stall:+(st/60).toFixed(1),lowv:+(lowv/60).toFixed(1)};
    return r},
  newRun(d,seed){newRun(d);if(seed!==undefined)RUN.seed=seed;return RUN},
  shopAuto(){ // 貪欲に強化（安いものから均等に）
    const pool=PERKS.filter(p=>!RUN.perks.includes(p.id));if(pool.length)RUN.perks.push(pool[Math.floor(Math.random()*pool.length)].id);
    let ok=true;while(ok){ok=false;const c=UPG.map(u=>u.id).filter(id=>RUN.up[id]<4).sort((a,b)=>RUN.up[a]-RUN.up[b]);for(const id of c){if(RUN.paper>=UCOST[RUN.up[id]]){RUN.paper-=UCOST[RUN.up[id]];RUN.up[id]++;ok=true;break}}}},
  bot(on,noise){BOT.on=on;BOT.noise=noise||0},
  fast(on){FAST.on=on},
  norender(on){NORENDER=on},
  showBrief,startLeg,toTitle,showShop,ending,
};
if(GLOK){buildShared();toTitle();requestAnimationFrame(frame)}
else{document.querySelector('#sTitle .story').textContent='この端末では WebGL が使えないため、風見を表示できません。別のブラウザでお試しください。'}
</script>
</body>
</html>
