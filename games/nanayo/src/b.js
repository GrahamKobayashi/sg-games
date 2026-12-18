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
try{muted=localStorage.getItem('nanayo_mute')==='1'}catch(e){}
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
  swing(){if(!ok('sw',120))return;noise(.08,.05,'bandpass',1400,500,{q:1.5})},
  chop(){if(!ok('ch',120))return;noise(.06,.09,'bandpass',700,300,{q:3});tone('triangle',180,120,.06,.05)},
  rock(){if(!ok('rk',120))return;noise(.05,.08,'highpass',2500,0);tone('square',300,200,.03,.03)},
  pistol(){if(!ok('ps',60))return;noise(.12,.12,'lowpass',2500,300);tone('square',140,60,.06,.06)},
  shotgun(){noise(.3,.22,'lowpass',1800,100,{send:.2});tone('sine',90,40,.2,.2)},
  rifle(){noise(.25,.18,'lowpass',3500,200,{send:.3});tone('square',120,50,.1,.08)},
  click(){tone('square',1200,0,.02,.02)},
  zhit(){if(!ok('zh',50))return;noise(.06,.06,'bandpass',600,200,{q:2})},
  zdie(){if(!ok('zd',80))return;tone('sawtooth',160,60,.25,.05);noise(.2,.05,'lowpass',600,100)},
  groan(){if(!ok('gr',1400))return;const f=70+R()*40;tone('sawtooth',f,f*.7,.9,.035,{send:.4})},
  pain(){if(!ok('pn',200))return;tone('sawtooth',260,110,.18,.07)},
  build(){tone('triangle',mid(60),mid(67),.08,.05);noise(.06,.06,'bandpass',1000,0,{q:2})},
  wallhit(){if(!ok('wh',140))return;noise(.08,.07,'bandpass',500,200,{q:2})},
  wallbrk(){noise(.4,.15,'lowpass',900,80);tone('sine',90,40,.3,.1)},
  loot(){[0,7].forEach((d,i)=>tone('triangle',mid(79+d),0,.12,.04,{t:now()+i*.06}))},
  eat(){noise(.15,.05,'bandpass',1200,600,{q:2})},
  dusk(){[0,-3,-7].forEach((d,i)=>tone('sine',mid(57+d),0,1.2,.06,{t:now()+i*.4,send:.6}))},
  dawn(){[0,4,7,12].forEach((d,i)=>tone('triangle',mid(64+d),0,1,.05,{t:now()+i*.15,send:.6}))},
  horde(){[0,1,0,1,0].forEach((d,i)=>tone('sawtooth',mid(38+d),0,.6,.08,{t:now()+i*.5,send:.5}))},
  die(){[64,60,57,52].forEach((n,i)=>tone('sawtooth',mid(n),0,.5,.04,{t:now()+i*.2,send:.5}))},
};
let bgNight=0;
function bgm(){if(!AC||AC.state!=='running'||state!=='play')return;while(bgT<now()+.2){const t=bgT;if(bgNight){if(bgS%8===0)tone('sine',bgNight>1?49:55,0,1.2,.09,{t,dest:MUS});if(bgS%4===2&&bgNight>1)tone('sine',49,0,.4,.07,{t,dest:MUS});if(R()<.08)tone('triangle',mid(69+[0,1,6][R()*3|0]),0,1.4,.012,{t,send:.7,dest:MUS})}else{if(R()<.12)tone('triangle',mid([60,62,65,67,69,72][R()*6|0]),0,1.2,.012,{t,send:.6,dest:MUS})}bgT+=.25;bgS++}if(bgT<now())bgT=now()}
function setMute(m){muted=m;try{localStorage.setItem('nanayo_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
