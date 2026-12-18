{
'use strict';
const $=id=>document.getElementById(id);
const cv=$('c'),g=cv.getContext('2d');
const TAU=Math.PI*2,R=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
let W=0,H=0,DPR=1,PX=60;
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);if(W*H*DPR*DPR>2.6e6)DPR=Math.sqrt(2.6e6/(W*H));cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  PX=Math.min(H/7.2,W/7.5)*DPR;BG=null}
let BG=null;addEventListener('resize',resize);resize();

// ============ 音 ============
let AC=null,MG,SFX,AMB,REV,NB,muted=false,rainG=null,windG=null;
try{muted=localStorage.getItem('katsu_mute')==='1'}catch(e){}
const now=()=>AC.currentTime;
function initAudio(){if(AC){AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.connect(AC.destination);
  MG=AC.createGain();MG.gain.value=muted?0:.85;MG.connect(comp);
  const n=AC.sampleRate*2.2,ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,3)}
  REV=AC.createConvolver();REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.35;REV.connect(rg);rg.connect(MG);
  SFX=AC.createGain();SFX.gain.value=.9;SFX.connect(MG);AMB=AC.createGain();AMB.gain.value=.5;AMB.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
  const mk=(type,f,q,v)=>{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=AC.createGain();gn.gain.value=v;s.connect(fl);fl.connect(gn);gn.connect(AMB);s.start();return gn};
  rainG=mk('highpass',2500,.5,0);windG=mk('bandpass',300,.7,.02);
  setInterval(insects,120)}
function tone(type,f0,f1,dur,vol,{t=now(),send=0,att=.004,dest=SFX}={}){if(!AC)return;const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+att);gn.gain.exponentialRampToValueAtTime(.0001,t+att+dur);o.connect(gn);gn.connect(dest);if(send){const s=AC.createGain();s.gain.value=send;gn.connect(s);s.connect(REV)}o.start(t);o.stop(t+att+dur+.05)}
function noise(dur,vol,ft,f0,f1,{q=1,t=now(),send=0,dest=SFX}={}){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=NB;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+.003);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gn);gn.connect(dest);if(send){const sg=AC.createGain();sg.gain.value=send;gn.connect(sg);sg.connect(REV)}s.start(t,R()*1.4);s.stop(t+dur+.05)}
const thr={};const ok=(k,ms)=>{const n=performance.now();if((thr[k]||0)>n)return false;thr[k]=n+ms;return true};
const mid=n=>440*Math.pow(2,(n-69)/12);
const sfx={
  step(){if(!ok('st',120))return;noise(.06,.04,'bandpass',700+R()*400,250,{q:1.2})},
  creak(v){if(!ok('cr',260))return;tone('sawtooth',90+R()*40,70,.18,.012*v,{att:.04});noise(.16,.01*v,'bandpass',500,300,{q:6})},
  clink(v){if(!ok('cl',90))return;const f=1800+R()*1600;tone('sine',f,0,.25,.04*v,{send:.3});tone('sine',f*1.51,0,.12,.02*v)},
  crack(v){if(!ok('ck',110))return;noise(.08,.12*v,'highpass',2600,0,{q:.8});tone('square',2400+R()*1200,900,.05,.03*v)},
  shatter(){for(let i=0;i<9;i++){const t=now()+i*.025+R()*.03;tone('sine',2600+R()*3200,0,.18+R()*.2,.035,{t,send:.4})}noise(.35,.16,'highpass',3000,1200,{send:.3})},
  thud(v){if(!ok('th',90))return;tone('sine',110,50,.16,.15*v);noise(.1,.08*v,'lowpass',700,100)},
  scrape(){if(!ok('sc',160))return;noise(.15,.03,'bandpass',1200,800,{q:3})},
  fall(){noise(.5,.14,'lowpass',900,80);tone('sawtooth',160,60,.4,.05)},
  coin(){[0,1,2,3,4].forEach(i=>{const t=now()+i*.07;tone('triangle',mid(88+i%3*2),0,.25,.03,{t,send:.4});tone('sine',mid(95),0,.1,.015,{t})})},
  bell(){[0,.8].forEach(d=>tone('sine',mid(69),0,2,.05,{t:now()+d,send:.7}))},
  owl(){const t=now();tone('sine',420,380,.35,.02,{t,send:.6,dest:AMB});tone('sine',400,360,.5,.02,{t:t+.5,send:.6,dest:AMB})},
};
function insects(){if(!AC||AC.state!=='running'||typeof state==='undefined')return;if(state!=='play')return;const night=SEGI>=2;
  if(R()<(night?.25:.12)){const t=now();const f=night?4200:3600;for(let k=0;k<3;k++)tone('sine',f+R()*300,0,.03,.004,{t:t+k*.045,dest:AMB})}
  if(night&&R()<.004)sfx.owl()}
function setMute(m){muted=m;try{localStorage.setItem('katsu_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.85,now(),.05)}
setMute(muted);
let SEGI=0;
