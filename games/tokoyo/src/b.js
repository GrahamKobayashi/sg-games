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
try{muted=localStorage.getItem('tokoyo_mute')==='1'}catch(e){}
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
  swing(){if(!ok('sw',100))return;noise(.1,.06,'bandpass',1200,400,{q:1.5})},
  hit(){if(!ok('ht',60))return;noise(.07,.09,'bandpass',800,300,{q:2});tone('square',220,120,.05,.04)},
  chop(){if(!ok('ch',100))return;noise(.06,.1,'bandpass',700,300,{q:3});tone('triangle',170,110,.06,.05)},
  mine(){if(!ok('mn',100))return;noise(.05,.08,'highpass',2600,0);tone('square',520,380,.04,.03)},
  block(){tone('square',700,500,.05,.05);noise(.06,.06,'highpass',3000,0)},
  parry(){[0,7,12].forEach((d,i)=>tone('triangle',mid(84+d),0,.2,.05,{t:now()+i*.03,send:.4}))},
  roll(){noise(.2,.05,'bandpass',500,1400,{q:1})},
  pain(){if(!ok('pn',200))return;tone('sawtooth',230,100,.18,.07)},
  ehurt(){if(!ok('eh',80))return;tone('sawtooth',300,150,.1,.04)},
  die(){if(!ok('ed',80))return;noise(.3,.08,'lowpass',800,100);tone('sine',200,60,.3,.06)},
  pick(){if(!ok('pk',60))return;tone('triangle',mid(84+(R()*4|0)*2),0,.06,.03)},
  craft(){[0,4,7].forEach((d,i)=>tone('triangle',mid(67+d),0,.3,.05,{t:now()+i*.06,send:.4}))},
  eat(){noise(.15,.05,'bandpass',1200,600,{q:2});tone('sine',mid(72),0,.2,.03)},
  wind(){if(!ok('wd',150))return;tone('square',160,0,.1,.03)},
  boss(){[0,1,0,-5].forEach((d,i)=>tone('sawtooth',mid(38+d),0,.7,.08,{t:now()+i*.35,send:.5}))},
  bossdie(){[0,4,7,12,16,19].forEach((d,i)=>tone('triangle',mid(60+d),0,.9,.05,{t:now()+i*.12,send:.7}))},
  thunder(){noise(.9,.2,'lowpass',2000,60,{send:.4})},
  death(){[64,60,57,52].forEach((n,i)=>tone('sawtooth',mid(n),0,.5,.04,{t:now()+i*.2,send:.5}))},
};
let bgDanger=0;
function bgm(){if(!AC||AC.state!=='running'||state!=='play')return;while(bgT<now()+.2){const t=bgT;
  if(bgDanger){if(bgS%4===0)tone('sine',55,40,.35,.13,{t,dest:MUS});if(bgS%4===2)tone('sine',55,40,.2,.08,{t,dest:MUS});if(R()<.25)tone('sawtooth',mid([45,48,50,52,55][R()*5|0]),0,.3,.012,{t,dest:MUS})}
  else{if(bgS%16===0)tone('sine',mid(38),0,3,.05,{t,dest:MUS,send:.4});if(R()<.1)tone('triangle',mid([62,64,67,69,71,74][R()*6|0]),0,1.6,.014,{t,send:.7,dest:MUS})}
  bgT+=.25;bgS++}if(bgT<now())bgT=now()}
function setMute(m){muted=m;try{localStorage.setItem('tokoyo_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
