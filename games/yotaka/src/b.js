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
try{muted=localStorage.getItem('yotaka_mute')==='1'}catch(e){}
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
  g25(){tone('square',95,60,.05,.07);noise(.05,.09,'lowpass',1400,200)},
  g40(){tone('sine',80,40,.16,.22);noise(.12,.14,'lowpass',900,100)},
  g105(){tone('sine',55,25,.5,.35);noise(.5,.25,'lowpass',600,40,{send:.3})},
  imp(w,d){const v=clamp(1.4-d/700,.2,1);if(w===0){if(!ok('i0',45))return;noise(.08,.05*v,'lowpass',900,150)}else if(w===1){noise(.3,.12*v,'lowpass',1100,80,{send:.2});tone('sine',90,35,.25,.12*v)}else{noise(1.2,.3*v,'lowpass',900,30,{send:.4});tone('sine',60,22,.9,.35*v)}},
  heat(){if(!ok('ht',800))return;tone('square',1200,0,.06,.03);tone('square',900,0,.08,.03,{t:now()+.09})},
  reload(){tone('square',300,0,.04,.03);tone('square',420,0,.04,.03,{t:now()+.08})},
  ready(){tone('triangle',880,0,.06,.025);tone('triangle',1320,0,.08,.025,{t:now()+.07})},
  radio(){if(!ok('rd',300))return;noise(.12,.04,'bandpass',1800,0,{q:3});tone('square',1600,0,.03,.015,{t:now()+.12})},
  rifle(d){if(!ok('rf',70))return;const v=clamp(1-d/600,.05,.5);noise(.03,.03*v,'highpass',2500,0)},
  hurt(){if(!ok('hu',400))return;tone('sawtooth',500,200,.2,.03)},
  down(){tone('sawtooth',300,80,.6,.06);noise(.3,.05,'bandpass',1200,300)},
  win(){[0,5,7,12].forEach((d,i)=>tone('triangle',mid(62+d),0,.6,.05,{t:now()+i*.12,send:.5}))},
  lose(){[60,57,53,48].forEach((n,i)=>tone('sawtooth',mid(n),0,.5,.03,{t:now()+i*.24,send:.5}))},
  heli(){noise(2.5,.05,'lowpass',200,0)},
};
let eng=null;function engine(on){if(!AC)return;if(!eng){const o1=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),gn=AC.createGain();o1.type='sawtooth';o2.type='sawtooth';o1.frequency.value=54;o2.frequency.value=55.7;f.type='lowpass';f.frequency.value=220;gn.gain.value=0;o1.connect(f);o2.connect(f);f.connect(gn);gn.connect(MUS);o1.start();o2.start();
  const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const nf=AC.createBiquadFilter();nf.type='lowpass';nf.frequency.value=380;const ng=AC.createGain();ng.gain.value=.25;s.connect(nf);nf.connect(ng);ng.connect(gn);s.start();eng=gn}
  eng.gain.setTargetAtTime(on?.35:0,now(),.4)}
function bgm(){}
function setMute(m){muted=m;try{localStorage.setItem('yotaka_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
