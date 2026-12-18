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
try{muted=localStorage.getItem('karakuri_mute')==='1'}catch(e){}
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
  put(){tone('triangle',mid(67),mid(72),.06,.05);noise(.04,.04,'bandpass',1800,0,{q:2})},
  belt(){if(!ok('bl',45))return;tone('triangle',mid(79),0,.03,.025)},
  del(){tone('square',mid(60),mid(48),.08,.03)},
  rot(){tone('triangle',mid(74),0,.04,.03)},
  no(){if(!ok('no',200))return;tone('square',200,150,.1,.035)},
  mine(){if(!ok('mn',60))return;noise(.06,.06,'bandpass',900,300,{q:2});tone('triangle',mid(84),0,.05,.02)},
  got(){if(!ok('gt',90))return;tone('sine',mid(88),0,.08,.02,{send:.3})},
  goal(){[0,4,7,12,16].forEach((d,i)=>tone('triangle',mid(67+d),0,.6,.05,{t:now()+i*.09,send:.6}))},
  win(){[0,4,7,12,16,19,24].forEach((d,i)=>tone('triangle',mid(64+d),0,.8,.05,{t:now()+i*.11,send:.6}))},
  tap(){tone('sine',mid(76),0,.04,.03)},
};
// 琴の音を間遠に
const YO=[0,2,5,7,9];const yn=i=>60+12*Math.floor(i/5)+YO[((i%5)+5)%5];
function bgm(){if(!AC||AC.state!=='running'||state!=='play')return;while(bgT<now()+.2){const t=bgT;if(R()<.22)tone('triangle',mid(yn(R()*9|0)),0,1.2,.018,{t,send:.6,dest:MUS});if(bgS%16===0)tone('sine',mid(43),0,2,.04,{t,dest:MUS});bgT+=.3;bgS++}if(bgT<now())bgT=now()}
function setMute(m){muted=m;try{localStorage.setItem('karakuri_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
