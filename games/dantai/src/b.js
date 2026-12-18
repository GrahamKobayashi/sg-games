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
try{muted=localStorage.getItem('dantai_mute')==='1'}catch(e){}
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
  shot(lv){const k=lv/10;noise(.06+k*.12,.09+k*.08,'bandpass',2400-k*1700,300,{q:.7,send:.1});tone('sine',150-k*80,40,.07+k*.15,.12+k*.1);if(lv>=5)noise(.25,.06,'lowpass',600,80)},
  hit(big){if(!ok('h',35))return;if(big)tone('square',260,120,.05,.03);else noise(.03,.03,'highpass',3000,0)},
  ping(){if(!ok('pg',70))return;tone('triangle',1800+R()*400,1400,.06,.025);tone('triangle',2900,0,.04,.012)},
  tink(){if(!ok('tk',45))return;tone('triangle',3200+R()*900,0,.05,.012)},
  boom(s=1){noise(.5*s+.2,.18*Math.min(s,1.6),'lowpass',900,50,{send:.3});tone('sine',90,30,.4*s,.25)},
  die(){if(!ok('dd',50))return;noise(.08,.04,'bandpass',900,300,{q:2})},
  feed(){tone('square',300,0,.03,.02);tone('square',220,0,.03,.02,{t:now()+.05})},
  merge(lv){const n=55+lv*2;tone('triangle',mid(n),mid(n+12),.12,.05,{send:.3});tone('sine',mid(n+19),0,.25,.03,{t:now()+.06,send:.4});noise(.04,.05,'highpass',4000,0)},
  buy(){tone('triangle',mid(79),0,.08,.03);tone('triangle',mid(84),0,.1,.03,{t:now()+.06})},
  deny(){tone('square',140,0,.12,.03)},
  dry(){if(!ok('dr',350))return;tone('square',900,0,.02,.02);noise(.03,.03,'highpass',5000,0,{t:now()+.04})},
  thud(){if(!ok('th',140))return;tone('sine',70,40,.15,.12);noise(.12,.05,'lowpass',400,0)},
  whistle(){tone('sine',1600,500,.9,.03)},
  horn(){[0,5,7,12].forEach((d,i)=>tone('sawtooth',mid(55+d),0,.28,.025,{t:now()+i*.14,send:.4}))},
  win(){[0,4,7,12,16].forEach((d,i)=>tone('triangle',mid(62+d),0,.6,.05,{t:now()+i*.1,send:.5}))},
  lose(){[60,57,53,48].forEach((n,i)=>tone('sawtooth',mid(n),0,.5,.03,{t:now()+i*.24,send:.5}))},
};
// 行進太鼓（控えめ）
function bgm(){if(!AC||AC.state!=='running')return;while(bgT<now()+.15){const t=bgT,s=bgS%16;
  if(s===0||s===8||s===10)tone('sine',80,45,.2,.1,{t,dest:MUS});
  if(s===4||s===12)noise(.09,.05,'bandpass',1800,0,{t,q:1.5,dest:MUS});
  if(s%2===1&&R()<.35)noise(.03,.02,'bandpass',2600,0,{t,q:3,dest:MUS});
  bgT+=.15;bgS++}}
function setMute(m){muted=m;try{localStorage.setItem('dantai_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
