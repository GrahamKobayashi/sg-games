{
'use strict';
const $=id=>document.getElementById(id);
const cv=$('c'),g=cv.getContext('2d');
const TAU=Math.PI*2,R=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const fmtN=n=>n>=1e8?(n/1e8).toFixed(2)+'億':n>=1e5?(n/1e4).toFixed(1)+'万':Math.round(n).toLocaleString();
let W=0,H=0,DPR=1;
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);layout()}
addEventListener('resize',()=>{resize()});

// ============ 音 ============
let AC=null,MG,SFX,MUS,REV,NB,muted=false,bgT=0,bgS=0;
try{muted=localStorage.getItem('houka_mute')==='1'}catch(e){}
const now=()=>AC?AC.currentTime:0;
function initAudio(){if(AC){AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.connect(AC.destination);
  MG=AC.createGain();MG.gain.value=muted?0:.8;MG.connect(comp);
  const n=AC.sampleRate*1.4,ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,3)}
  REV=AC.createConvolver();REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.25;REV.connect(rg);rg.connect(MG);
  SFX=AC.createGain();SFX.gain.value=.9;SFX.connect(MG);MUS=AC.createGain();MUS.gain.value=.3;MUS.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
  bgT=now()+.2;setInterval(bgm,40)}
function tone(type,f0,f1,dur,vol,{t=now(),send=0,att=.003,dest=SFX}={}){if(!AC)return;const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+att);gn.gain.exponentialRampToValueAtTime(.0001,t+att+dur);o.connect(gn);gn.connect(dest);if(send){const s=AC.createGain();s.gain.value=send;gn.connect(s);s.connect(REV)}o.start(t);o.stop(t+att+dur+.05)}
function noise(dur,vol,ft,f0,f1,{q=1,t=now(),dest=SFX,send=0}={}){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=NB;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+.002);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gn);gn.connect(dest);if(send){const sg=AC.createGain();sg.gain.value=send;gn.connect(sg);sg.connect(REV)}s.start(t,R()*.5);s.stop(t+dur+.05)}
const thr={};const ok=(k,ms)=>{const n=performance.now();if((thr[k]||0)>n)return false;thr[k]=n+ms;return true};
const mid=n=>440*Math.pow(2,(n-69)/12);
const sfx={
  gun(){if(!ok('gn',60))return;noise(.045,.05,'bandpass',2200,700,{q:1.2});tone('square',220,110,.035,.025)},
  hit(){if(!ok('ht',45))return;tone('square',820,380,.035,.02)},
  crit(){if(!ok('cr',80))return;tone('triangle',mid(96),mid(100),.06,.04)},
  kill(){if(!ok('kl',40))return;noise(.12,.06,'bandpass',900,200,{q:1.5});tone('sine',300,90,.12,.05)},
  pain(){if(!ok('pn',160))return;tone('sawtooth',240,90,.16,.07);noise(.12,.07,'lowpass',900,0)},
  jump(){tone('sine',200,380,.1,.045)},
  roll(){noise(.22,.06,'bandpass',600,1800,{q:1})},
  nade(){tone('sine',500,250,.15,.04)},
  boom(){noise(.55,.2,'lowpass',1200,50,{send:.3});tone('sine',90,30,.4,.22)},
  coin(){if(!ok('cn',50))return;tone('triangle',mid(88+(R()*3|0)*2),0,.06,.02)},
  chest(){[0,4,7,12].forEach((d,i)=>tone('triangle',mid(72+d),0,.3,.05,{t:now()+i*.05,send:.4}))},
  item(r){const b=[72,76,79][r];[0,7,12,16,19].slice(0,3+r).forEach((d,i)=>tone(r===2?'sawtooth':'triangle',mid(b+d),0,.5,r===2?.03:.05,{t:now()+i*.07,send:.5}))},
  zap(){if(!ok('zp',90))return;noise(.08,.05,'highpass',3000,0);tone('square',1400,300,.07,.02)},
  msl(){if(!ok('ms',90))return;noise(.15,.035,'bandpass',1500,3000,{q:2})},
  shoot(){if(!ok('es',120))return;tone('sine',700,300,.12,.03)},
  wind(){if(!ok('wd',140))return;tone('square',140,0,.08,.025)},
  slam(){noise(.5,.2,'lowpass',700,40,{send:.3});tone('sine',60,25,.5,.3)},
  light(){[0,5,7,12,17].forEach((d,i)=>tone('triangle',mid(60+d),0,.8,.05,{t:now()+i*.1,send:.6}));noise(1.2,.08,'lowpass',400,1400)},
  boss(){[0,1,0,-5].forEach((d,i)=>tone('sawtooth',mid(40+d),0,.6,.07,{t:now()+i*.3,send:.5}))},
  win(){[0,4,7,12,16,19,24].forEach((d,i)=>tone('triangle',mid(67+d),0,.6,.05,{t:now()+i*.09,send:.6}))},
  die(){[64,60,57,52].forEach((n,i)=>tone('sawtooth',mid(n),0,.5,.04,{t:now()+i*.2,send:.5}))},
  up(){if(!ok('lv',800))return;tone('square',mid(57),0,.3,.03);tone('square',mid(58),0,.3,.03,{t:now()+.2})},
};
// 太鼓と笛。危険度が上がると拍が詰まる
const MIN=[0,3,5,7,10];const mn=i=>57+12*Math.floor(i/5)+MIN[((i%5)+5)%5];let bgDanger=0;
function bgm(){if(!AC||AC.state!=='running'||state!=='play')return;const stepL=.15-Math.min(.04,bgDanger*.006);while(bgT<now()+.15){const t=bgT,s=bgS%32;
  if(s%8===0||s%8===3||(bgDanger>3&&s%8===6))tone('sine',62,38,.3,.16,{t,dest:MUS});if(s%4===2)noise(.05,.04,'bandpass',3000,0,{t,q:3,dest:MUS});
  if(s%8===4)noise(.12,.06,'bandpass',500,200,{t,q:1,dest:MUS});
  if(s%2===0&&R()<.3)tone('triangle',mid(mn((R()*8|0))),0,.35,.014,{t,send:.5,dest:MUS});
  bgT+=stepL;bgS++}if(bgT<now())bgT=now()}
function setMute(m){muted=m;try{localStorage.setItem('houka_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
