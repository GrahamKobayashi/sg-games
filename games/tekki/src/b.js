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
try{muted=localStorage.getItem('tekki_mute')==='1'}catch(e){}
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
  gun(){if(!ok('gn',70))return;noise(.05,.06,'bandpass',1600,500,{q:1});tone('square',160,80,.04,.04)},
  ehit(){if(!ok('eh',50))return;tone('square',700,300,.04,.03)},
  pain(){if(!ok('pn',150))return;tone('sawtooth',220,90,.15,.06);noise(.1,.06,'lowpass',900,0)},
  jump(){tone('sine',180,360,.12,.06);noise(.1,.05,'lowpass',700,200)},
  land(q){tone('sine',90,45,.14,.14);noise(.1,.07,'lowpass',500,80);if(q)tone('triangle',mid(84),mid(91),.2,.05,{send:.4})},
  flip(n){[0,4,7,12].slice(0,Math.min(4,n+1)).forEach((d,i)=>tone('triangle',mid(72+d+n),0,.25,.05,{t:now()+i*.06,send:.4}))},
  crash(){noise(.7,.25,'lowpass',1200,60,{send:.3});tone('sine',70,30,.5,.3)},
  boom(){noise(.6,.2,'lowpass',1000,50,{send:.3});tone('sine',80,30,.4,.25)},
  scrap(){if(!ok('sc',60))return;tone('triangle',mid(91),0,.06,.025)},
  cp(){[0,4,7,12,16].forEach((d,i)=>tone('triangle',mid(67+d),0,.5,.05,{t:now()+i*.08,send:.5}))},
  warn(){if(!ok('wn',900))return;tone('square',660,0,.08,.03);tone('square',660,0,.08,.03,{t:now()+.14})},
  die(){[64,60,57,52].forEach((n,i)=>tone('sawtooth',mid(n),0,.5,.04,{t:now()+i*.2,send:.5}))},
};
let eng=null;function engine(on,sp=0,boost=0){if(!AC)return;if(!eng){const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),gn=AC.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=600;gn.gain.value=0;o.connect(f);o2.connect(f);f.connect(gn);gn.connect(MUS);o.start();o2.start();eng={o,o2,f,gn}}
  const t=now(),fq=40+sp*.12+boost*30;eng.o.frequency.setTargetAtTime(fq,t,.08);eng.o2.frequency.setTargetAtTime(fq*.5,t,.08);eng.f.frequency.setTargetAtTime(400+sp+boost*600,t,.1);eng.gn.gain.setTargetAtTime(on?.22:0,t,.15)}
// 荒野のギター風
const PEN=[0,3,5,7,10];const pn=i=>45+12*Math.floor(i/5)+PEN[((i%5)+5)%5];
function bgm(){if(!AC||AC.state!=='running'||state!=='play')return;while(bgT<now()+.15){const t=bgT,s=bgS%16;
  if(s%4===0)tone('sine',55,40,.25,.12,{t,dest:MUS});if(s%4===2)noise(.06,.05,'bandpass',2000,0,{t,q:2,dest:MUS});
  if(s%2===0&&R()<.45)tone('sawtooth',mid(pn(5+(R()*7|0))),0,.18,.012,{t,send:.3,dest:MUS});
  bgT+=.125;bgS++}if(bgT<now())bgT=now()}
function setMute(m){muted=m;try{localStorage.setItem('tekki_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
