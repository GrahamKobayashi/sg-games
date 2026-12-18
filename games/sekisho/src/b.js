{
'use strict';
const $=id=>document.getElementById(id);
const cv=$('c'),g=cv.getContext('2d');
const TAU=Math.PI*2,R=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const fmtN=n=>n>=1e8?(n/1e8).toFixed(2)+'億':n>=1e5?(n/1e4).toFixed(1)+'万':Math.round(n).toLocaleString();
const KN=['〇','一','二','三','四','五','六','七','八','九','十'];
const kan=n=>n<=10?KN[n]:n<20?'十'+KN[n-10]:n%10===0?KN[n/10]+'十':KN[Math.floor(n/10)]+'十'+KN[n%10];
let W=0,H=0,DPR=1,PORT=true,SC={x:0,y:0,w:0,h:0};
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);PORT=W<H*1.05;
  if(PORT){SC={x:0,y:0,w:W,h:Math.round(Math.min(H*.38,W*.9))}}else{SC={x:0,y:0,w:Math.round(W*.46),h:H}}
  cv.width=Math.round(SC.w*DPR);cv.height=Math.round(SC.h*DPR);cv.style.width=SC.w+'px';cv.style.height=SC.h+'px';
  const d=$('desk').style;if(PORT){d.left='0';d.top=SC.h+'px';d.width=W+'px';d.height=(H-SC.h)+'px'}else{d.left=SC.w+'px';d.top='0';d.width=(W-SC.w)+'px';d.height=H+'px'}
  const s=$('sun').style;s.left='10px';s.width=(SC.w-20)+'px';s.top=(PORT?SC.h-12:SC.h-14)+'px';
  bgDirty=true}
let bgDirty=true;
addEventListener('resize',resize);

// ============ 音 ============
let AC=null,MG,SFX,MUS,REV,NB,muted=false,bgT=0,bgS=0;
try{muted=localStorage.getItem('seki_mute')==='1'}catch(e){}
const now=()=>AC?AC.currentTime:0;
function initAudio(){if(AC){AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(AC.destination);
  MG=AC.createGain();MG.gain.value=muted?0:.8;MG.connect(comp);
  const n=AC.sampleRate*2.2,ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,2.6)}
  REV=AC.createConvolver();REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.35;REV.connect(rg);rg.connect(MG);
  SFX=AC.createGain();SFX.gain.value=.9;SFX.connect(MG);MUS=AC.createGain();MUS.gain.value=.3;MUS.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
  bgT=now()+.3;setInterval(bgm,50)}
function tone(type,f0,f1,dur,vol,{t=now(),send=0,att=.004,dest=SFX,vib=0}={}){if(!AC)return;const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  if(vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f0*vib,t+dur*.6);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+att+dur+.05)}
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+att);gn.gain.exponentialRampToValueAtTime(.0001,t+att+dur);o.connect(gn);gn.connect(dest);if(send){const s=AC.createGain();s.gain.value=send;gn.connect(s);s.connect(REV)}o.start(t);o.stop(t+att+dur+.05)}
function noise(dur,vol,ft,f0,f1,{q=1,t=now(),dest=SFX,att=.003}={}){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=NB;s.loop=true;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+att);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gn);gn.connect(dest);s.start(t,R()*.5);s.stop(t+dur+.05)}
const thr={};const ok=(k,ms)=>{const n=performance.now();if((thr[k]||0)>n)return false;thr[k]=n+ms;return true};
const mid=n=>440*Math.pow(2,(n-69)/12);
const MIYAKO=[0,1,5,7,8];const mn=i=>57+12*Math.floor(i/5)+MIYAKO[((i%5)+5)%5];
const sfx={
  paper(){noise(.12,.05,'bandpass',2400,1200,{q:.8})},
  stamp(ok){tone('sine',120,45,.22,.4);noise(.12,.2,'lowpass',900,120);tone('triangle',ok?mid(69):mid(57),0,.25,.03,{t:now()+.06,send:.4})},
  ask(){tone('triangle',mid(mn(7)),0,.12,.03,{send:.3})},
  coin(){[0,1].forEach(i=>tone('triangle',mid(88+i*5),0,.16,.03,{t:now()+i*.06,send:.3}))},
  scold(){tone('sine',80,50,.5,.3);noise(.3,.1,'lowpass',400,80);tone('sawtooth',mid(50),0,.6,.025,{t:now()+.1});tone('sawtooth',mid(51),0,.6,.025,{t:now()+.1})},
  bark(){[0,.22].forEach(d=>{tone('square',520,260,.09,.05,{t:now()+d});noise(.08,.05,'bandpass',900,500,{t:now()+d,q:3})})},
  gate(){noise(.8,.05,'bandpass',300,180,{q:6,att:.1})},
  bell(){[0,.02].forEach((d,i)=>tone('sine',mid(45+i*12),0,4,.12/(i+1),{t:now()+d,send:.7,att:.01}))},
  good(){[0,5,7].forEach((d,i)=>tone('triangle',mid(69+d),0,.3,.035,{t:now()+i*.07,send:.4}))},
  spy(){[0,1,0,-4].forEach((d,i)=>tone('triangle',mid(64+d),0,.3,.04,{t:now()+i*.1,send:.5}))},
};
// 尺八風の旋律と風（控えめ）
function bgm(){if(!AC||AC.state!=='running'||!musicOn)return;while(bgT<now()+.2){const t=bgT;
  if(R()<.5){const i=bgS=clamp(bgS+((R()*5|0)-2),2,11);const d=.6+R()*1.4;tone('sine',mid(mn(i)),0,d,.035,{t,att:.25,send:.6,dest:MUS,vib:.012});tone('triangle',mid(mn(i)),0,d*.6,.006,{t,att:.3,dest:MUS})}
  if(R()<.12)noise(2.5,.012,'bandpass',500+R()*500,300,{q:2,t,att:.8,dest:MUS});
  bgT+=.7+R()*.8}}
let musicOn=false;
function setMute(m){muted=m;try{localStorage.setItem('seki_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
