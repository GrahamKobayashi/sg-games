{
'use strict';
// ============ 基盤 ============
const $=id=>document.getElementById(id);
const cv=$('c'),g=cv.getContext('2d');
const TAU=Math.PI*2,R=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,arr)=>arr[r()*arr.length|0];
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
let W=0,H=0,DPR=1,F=1;
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);if(W*H*DPR*DPR>2.4e6)DPR=Math.sqrt(2.4e6/(W*H));
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);F=Math.max(W*.62,H*.78)*DPR}
addEventListener('resize',resize);resize();

// ============ 音 ============
let AC=null,MG,SFX,AMBG,REV,NB,muted=false;
try{muted=localStorage.getItem('ouma_mute')==='1'}catch(e){}
const now=()=>AC.currentTime;
function initAudio(){
  if(AC){AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.connect(AC.destination);
  MG=AC.createGain();MG.gain.value=muted?0:.8;MG.connect(comp);
  const n=AC.sampleRate*3,ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,2.6)}
  REV=AC.createConvolver();REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.45;REV.connect(rg);rg.connect(MG);
  SFX=AC.createGain();SFX.gain.value=.9;SFX.connect(MG);AMBG=AC.createGain();AMBG.gain.value=.55;AMBG.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
  // 風：ゆっくり動く帯域ノイズ
  const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=380;f.Q.value=.6;const wg=AC.createGain();wg.gain.value=.05;s.connect(f);f.connect(wg);wg.connect(AMBG);s.start();
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.06;lg.gain.value=220;lfo.connect(lg);lg.connect(f.frequency);lfo.start();
  ambT=now()+.5;setInterval(ambient,50);
}
function tone(type,f0,f1,dur,vol,{t=now(),send=0,att=.005,dest=SFX,pan=0}={}){if(!AC)return;
  const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+att);gn.gain.exponentialRampToValueAtTime(.0001,t+att+dur);
  let out=gn;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;gn.connect(p);out=p}
  o.connect(gn);out.connect(dest);if(send){const s=AC.createGain();s.gain.value=send;out.connect(s);s.connect(REV)}o.start(t);o.stop(t+att+dur+.05)}
function noise(dur,vol,ft,f0,f1,{q=1,t=now(),send=0,dest=SFX,pan=0}={}){if(!AC)return;
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=NB;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+.004);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
  let out=gn;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;gn.connect(p);out=p}
  s.connect(f);f.connect(gn);out.connect(dest);if(send){const sg=AC.createGain();sg.gain.value=send;out.connect(sg);sg.connect(REV)}s.start(t,R()*1.4);s.stop(t+dur+.05)}
const mid=n=>440*Math.pow(2,(n-69)/12);
const sfx={
  step(v=1,pan=0){noise(.07,.05*v,'bandpass',900+R()*300,300,{q:1.4,pan});noise(.03,.03*v,'lowpass',400,0,{pan})},
  bell(){[0,1.1].forEach(d=>{const t=now()+d;tone('sine',mid(64),0,3,.06,{t,send:.8});tone('sine',mid(64)*2.76,0,1.4,.025,{t,send:.8});tone('sine',mid(64)*5.4,0,.6,.012,{t,send:.8})})},
  good(){[0,5,7,12].forEach((d,i)=>tone('triangle',mid(69+d),0,1,.045,{t:now()+i*.09,send:.6}))},
  bad(){tone('sine',mid(57),mid(45),2.2,.08,{send:.7,att:.05});tone('sine',mid(58),mid(46),2.2,.06,{send:.7,att:.05});noise(1.6,.06,'lowpass',800,90,{send:.6})},
  turn(){noise(.35,.05,'bandpass',600,1800,{q:.8})},
  crow(pan){const t=now();for(let i=0;i<2+(R()*2|0);i++){const tt=t+i*.32;tone('sawtooth',620+R()*60,420,.18,.022,{t:tt,send:.6,pan});noise(.16,.02,'bandpass',1400,900,{t:tt,q:3,send:.5,pan})}},
  clear(){[62,66,69,74,78,81,86].forEach((n,i)=>{tone('triangle',mid(n),0,3,.05,{t:now()+i*.13,att:.4,send:.8})})},
};
// 遠い祭囃子：笛と太鼓（異変で逆再生のように崩れることがある）
let ambT=0,ambStep=0,festWarp=0;const SC=[0,2,5,7,9];
function ambient(){if(!AC||AC.state!=='running')return;
  while(ambT<now()+.2){const t=ambT,s=ambStep,dark=typeof progress!=='undefined'?progress/7:0;
    if(s%4===0&&R()<.6)tone('sine',mid(45),30,.4,.03*(1-dark*.4),{t,send:.6,dest:AMBG});
    if(R()<.22){const n=69+12*(R()<.3?1:0)+SC[R()*5|0]+(festWarp?(R()<.5?1:-1):0);tone('triangle',mid(n)*(festWarp?.97:1),festWarp?mid(n)*.9:0,.4,.012,{t,send:.9,att:festWarp?.25:.02,dest:AMBG})}
    if(R()<.004)sfx.crow((R()-.5)*1.6);
    ambT+=.25;ambStep++}}
function setMute(m){muted=m;try{localStorage.setItem('ouma_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
