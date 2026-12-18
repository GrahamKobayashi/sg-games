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
try{muted=localStorage.getItem('rakujo_mute')==='1'}catch(e){}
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
const PEN=[0,2,3,7,8];const pn=i=>57+12*Math.floor(i/5)+PEN[((i%5)+5)%5];
const sfx={
  step(){if(!ok('st',60))return;noise(.03,.02,'lowpass',900,0)},
  smash(k){if(k===3){tone('square',1400,900,.05,.03);noise(.05,.05,'highpass',3000,0)}else{noise(.12,.12,'lowpass',k===2?1400:900,120);tone('sine',k===2?140:110,50,.12,.14)}},
  crack(){noise(.06,.08,'bandpass',1800,600,{q:2})},
  clang(){tone('square',900,700,.12,.05);tone('triangle',1350,0,.2,.03,{send:.3})},
  hitE(){noise(.08,.09,'bandpass',700,200,{q:1.5});tone('sine',220,80,.1,.1)},
  stomp(c){tone('triangle',mid(pn(5+c)),0,.18,.06,{send:.3});noise(.06,.08,'lowpass',600,0)},
  hurt(){tone('sawtooth',300,90,.3,.07);noise(.2,.08,'lowpass',800,100)},
  coin(){tone('triangle',mid(88),0,.08,.035);tone('triangle',mid(93),0,.14,.035,{t:now()+.05,send:.3})},
  heal(){[0,4,7].forEach((d,i)=>tone('sine',mid(72+d),0,.25,.04,{t:now()+i*.06,send:.4}))},
  scroll(){[0,3,7,12].forEach((d,i)=>tone('triangle',mid(69+d),0,.3,.04,{t:now()+i*.05,send:.5}))},
  boom(){noise(.6,.22,'lowpass',1100,50,{send:.3});tone('sine',80,30,.5,.3)},
  fuse(){if(!ok('fu',120))return;noise(.08,.015,'highpass',6000,0)},
  land(){if(!ok('ld',80))return;tone('sine',120,60,.06,.06)},
  rock(){tone('sine',70,40,.25,.18);noise(.2,.1,'lowpass',500,60)},
  arrow(){noise(.12,.04,'bandpass',3000,6000,{q:3})},
  floor(n){if(n%10===0)[0,2,4,7].forEach((d,i)=>tone('triangle',mid(pn(7+i)),0,.4,.04,{t:now()+i*.07,send:.5}))},
  die(){[0,-3,-5,-8,-12].forEach((d,i)=>tone('triangle',mid(64+d),0,.5,.05,{t:now()+i*.16,send:.5}))},
  roar(){noise(1.2,.06,'lowpass',400,120)},
};
// 太鼓と篠笛（緊迫）
let tempo=.2;
function bgm(){if(!AC||AC.state!=='running')return;while(bgT<now()+.15){const t=bgT,s=bgS%16;
  if(s===0||s===6||s===8||s===11)tone('sine',85,45,.22,.12,{t,dest:MUS});
  if(s===4||s===12)noise(.07,.05,'bandpass',2200,0,{t,q:2,dest:MUS});
  if(s%4===2&&R()<.5)tone('triangle',mid(pn(8+(R()*6|0))),0,.3,.02,{t,send:.5,dest:MUS});
  bgT+=tempo;bgS++}}
function setMute(m){muted=m;try{localStorage.setItem('rakujo_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
