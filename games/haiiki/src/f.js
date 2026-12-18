/* ================= 音 ================= */
let AC=null,MG=null,NB=null,muted=false,AMB=null,BGMG=null;
try{muted=localStorage.getItem('haiiki_mute')==='1'}catch(e){}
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
  if(!AC||FAST.on)return;const ui=['click','start','coin','win','lose','exit','pickup','heal','reload','reloaded'].includes(n);if(MODE==='title'&&!ui&&Math.random()<.6)return;if((MODE==='hub'||MODE==='menu')&&!ui)return;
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
  case'coin':tone(1568,.08,'square',.04);tone(2093,.16,'sine',.06,t+.06);break;
  case'rustle':noise(.25,.1*v,1800,700,'bandpass',t,2,out);noise(.2,.08*v,2400,900,'bandpass',t+.3,2,out);break;
  case'switch':tone(120,.5,'sawtooth',.12,t,60);noise(.6,.25,800,200,'lowpass',t,1);tone(60,1.2,'sine',.15,t+.2,58);break;
  case'exit':[0,5,9,12].forEach((s,i)=>tone(440*Math.pow(2,s/12),.5,'triangle',.08,t+i*.12));break;
  case'step':noise(.05,.04*v,900,300,'lowpass',t,1,out);break;
  case'start':noise(.8,.2,300,2000,'bandpass',t,2);tone(110,.9,'sawtooth',.08,t,220);break;
  case'win':[0,4,7,12,16].forEach((s,i)=>{tone(392*Math.pow(2,s/12),1,'triangle',.11,t+i*.1);tone(392*Math.pow(2,s/12)*2,.6,'sine',.04,t+i*.1)});break;
  case'lose':[0,-3,-7,-12].forEach((s,i)=>tone(330*Math.pow(2,s/12),.8,'triangle',.1,t+i*.2));break;
  }}
function setMute(m){muted=m;try{localStorage.setItem('haiiki_mute',m?'1':'0')}catch(e){}document.querySelectorAll('.muteB').forEach(b=>{b.textContent=m?'🔇':'🔊'});if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
/* 曲: 地図ごとの調。低音の脈＋太鼓＋和音のパッド。終盤で厚くなる */
const BGM={on:false,next:0,step:0,key:0,int:0};
const BKEYS={dusk:[58.3,3],night:[49,1],fog:[55,2],title:[55,0],hub:[49,2]};
function bgmStart(k){if(!AC)return;BGM.key=BKEYS[k]||BKEYS.title;BGM.on=true;BGM.next=now()+.1;BGM.step=0}
function bgmStop(){BGM.on=false}
function bgmTick(){if(!AC||!BGM.on||muted||FAST.on)return;const[root,var_]=BGM.key;const tempo=MODE==='title'?96:122;const sp=60/tempo/4;
  const late=MODE==='play'&&(G.time<60||(G.player&&G.units.some(u=>u.alive&&u.ai&&u.ai.tgt===G.player)));const it=MODE==='title'||MODE==='hub'?0:late?2:1;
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
function ambSet(k){if(!AMB)return;const g=k==='night'?.09:k==='fog'?.04:k==='dusk'?.03:.015;AMB.f.frequency.value=k==='night'?2600:k==='fog'?500:700;AMB.g.gain.setTargetAtTime(muted?0:g,now(),.5)}

/* ================= 入力 ================= */
