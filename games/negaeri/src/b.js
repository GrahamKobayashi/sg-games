{
'use strict';
// ============ 基盤 ============
const $=id=>document.getElementById(id);
const cv=$('c'),g=cv.getContext('2d');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const dk=mk(4,4),dg=dk.getContext('2d');
const TAU=Math.PI*2,R=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const hash=(x,y,s)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296};
let W=0,H=0,DPR=1,Z=1,VIG=null;
const KANJI=['零','壱','弐','参','肆','伍','陸','漆','捌','玖','拾'];
const kn=n=>n<=10?KANJI[n]:n<20?'拾'+(n>10?KANJI[n-10]:''):String(n);

// ============ 手続き生成アセット ============
function valueNoise(f,seed){const v=new Float32Array(f*f);for(let i=0;i<v.length;i++)v[i]=hash(i,seed,7);
  return (x,y)=>{x*=f;y*=f;const xi=Math.floor(x),yi=Math.floor(y),tx=x-xi,ty=y-yi,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
    const a=v[((yi%f+f)%f)*f+((xi%f+f)%f)],b=v[((yi%f+f)%f)*f+(((xi+1)%f+f)%f)],c=v[(((yi+1)%f+f)%f)*f+((xi%f+f)%f)],d=v[(((yi+1)%f+f)%f)*f+(((xi+1)%f+f)%f)];
    return lerp(lerp(a,b,sx),lerp(c,d,sx),sy)}}
function makeGround(){
  const S=512,c=mk(S,S),x=c.getContext('2d'),id=x.createImageData(S,S),d=id.data;
  const n1=valueNoise(6,1),n2=valueNoise(16,2),n3=valueNoise(48,3),m=valueNoise(4,4);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=i/S,v=j/S,n=.5*n1(u,v)+.3*n2(u,v)+.2*n3(u,v),mm=clamp((m(u,v)-.35)*2.2,0,1),b=.62+.7*n,o=(j*S+i)*4;
    d[o]=(lerp(34,52,mm))*b;d[o+1]=(lerp(50,42,mm))*b;d[o+2]=(lerp(34,32,mm))*b;d[o+3]=255}
  x.putImageData(id,0,0);
  const wrap=(fn)=>{for(const ox of[-S,0,S])for(const oy of[-S,0,S]){x.save();x.translate(ox,oy);fn();x.restore()}};
  const P=[];for(let i=0;i<1400;i++)P.push({t:'g',x:R()*S,y:R()*S,a:-1.57+(R()-.5)*1.1,l:5+R()*9,c:`hsl(${85+R()*40},${30+R()*25}%,${16+R()*16}%)`});
  for(let i=0;i<160;i++)P.push({t:'l',x:R()*S,y:R()*S,a:R()*TAU,l:3+R()*4,c:`hsl(${15+R()*30},${40+R()*30}%,${18+R()*14}%)`});
  for(let i=0;i<70;i++)P.push({t:'p',x:R()*S,y:R()*S,a:R()*TAU,l:2+R()*5});
  wrap(()=>{for(const p of P){
    if(p.t==='g'){x.strokeStyle=p.c;x.lineWidth=1.1;x.beginPath();x.moveTo(p.x,p.y);x.quadraticCurveTo(p.x+Math.cos(p.a+.4)*p.l*.5,p.y+Math.sin(p.a+.4)*p.l*.5,p.x+Math.cos(p.a)*p.l,p.y+Math.sin(p.a)*p.l);x.stroke()}
    else if(p.t==='l'){x.fillStyle=p.c;x.beginPath();x.ellipse(p.x,p.y,p.l,p.l*.45,p.a,0,TAU);x.fill()}
    else{x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(p.x+1,p.y+1.5,p.l,p.l*.7,p.a,0,TAU);x.fill();x.fillStyle='#4a4a44';x.beginPath();x.ellipse(p.x,p.y,p.l,p.l*.7,p.a,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.ellipse(p.x-p.l*.3,p.y-p.l*.25,p.l*.4,p.l*.25,p.a,0,TAU);x.fill()}}});
  return c}
function makeCanopy(seed){const S=320,c=mk(S,S),x=c.getContext('2d');
  for(let i=0;i<30;i++){const a=hash(i,seed,1)*TAU,dd=Math.sqrt(hash(i,seed,2))*92,r=38+hash(i,seed,3)*46,cx=160+Math.cos(a)*dd,cy=160+Math.sin(a)*dd;
    const gr=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);gr.addColorStop(0,i%3?'#33522f':'#3d5e33');gr.addColorStop(.65,'#172a1a');gr.addColorStop(1,'rgba(10,20,13,0)');
    x.fillStyle=gr;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill()}
  for(let i=0;i<900;i++){const a=R()*TAU,dd=Math.sqrt(R())*128;x.fillStyle=`rgba(${120+R()*60},${170+R()*50},${90+R()*40},${.05+R()*.12})`;x.beginPath();x.ellipse(160+Math.cos(a)*dd,160+Math.sin(a)*dd,2+R()*3,1+R()*1.5,R()*TAU,0,TAU);x.fill()}
  return c}
function radial(stops,size=128){const c=mk(size,size),x=c.getContext('2d'),gr=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);for(const[o,col]of stops)gr.addColorStop(o,col);x.fillStyle=gr;x.fillRect(0,0,size,size);return c}
const LS=radial([[0,'rgba(0,0,0,1)'],[.3,'rgba(0,0,0,.92)'],[.62,'rgba(0,0,0,.45)'],[1,'rgba(0,0,0,0)']]);
const GLOW={};const glow=(r,g_,b)=>{const k=r+','+g_+','+b;return GLOW[k]||(GLOW[k]=radial([[0,`rgba(${r},${g_},${b},1)`],[.25,`rgba(${r},${g_},${b},.45)`],[1,`rgba(${r},${g_},${b},0)`]],64))};
const G_WARM=glow(255,170,80),G_HOT=glow(255,225,170),G_BLUE=glow(90,200,255),G_GREEN=glow(190,255,110),G_PURP=glow(170,80,255),G_RED=glow(255,70,60),G_WHITE=glow(255,255,255),G_LILY=glow(255,60,50),G_VIO=glow(200,110,255);
let GROUND=null,GPAT=null;const CAN=[];
function makeVignette(){const c=mk(256,256),x=c.getContext('2d'),gr=x.createRadialGradient(128,128,60,128,128,182);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.75)');x.fillStyle=gr;x.fillRect(0,0,256,256);return c}

function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);if(W*H*DPR*DPR>2.6e6)DPR=Math.sqrt(2.6e6/(W*H));
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);dk.width=Math.ceil(cv.width/2);dk.height=Math.ceil(cv.height/2);
  Z=clamp(Math.min(W,H)/640,.66,1.25);if(!VIG)VIG=makeVignette()}
addEventListener('resize',resize);resize();

// ============ 音（Web Audio で全て合成） ============
let AC=null,MG,SFX,MUS,REV,NB,muted=false,mT=0,intensity=0;
try{muted=localStorage.getItem('negaeri_mute')==='1'}catch(e){}
const now=()=>AC.currentTime;
function initAudio(){
  if(AC){AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.connect(AC.destination);
  MG=AC.createGain();MG.gain.value=muted?0:.85;MG.connect(comp);
  const n=AC.sampleRate*2.6,ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,3.2)}
  REV=AC.createConvolver();REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.4;REV.connect(rg);rg.connect(MG);
  SFX=AC.createGain();SFX.gain.value=.9;SFX.connect(MG);MUS=AC.createGain();MUS.gain.value=.6;MUS.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
  // ドローン：デチューンしたノコギリ波 + ゆっくり動くローパス
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.Q.value=2;const dgn=AC.createGain();dgn.gain.value=.05;lp.connect(dgn);dgn.connect(MUS);
  for(const f of[36.7,36.9,55.1,73.3]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start()}
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.07;lg.gain.value=180;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
  mT=now()+.1;setInterval(sched,25);
}
function tone(type,f0,f1,dur,vol,{t=now(),send=0,att=.005,dest=SFX}={}){if(!AC)return;
  const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+att);gn.gain.exponentialRampToValueAtTime(.0001,t+att+dur);
  o.connect(gn);gn.connect(dest);if(send){const s=AC.createGain();s.gain.value=send;gn.connect(s);s.connect(REV)}o.start(t);o.stop(t+att+dur+.05)}
function noise(dur,vol,ft,f0,f1,{q=1,t=now(),send=0,dest=SFX}={}){if(!AC)return;
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=NB;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+.004);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(gn);gn.connect(dest);if(send){const sg=AC.createGain();sg.gain.value=send;gn.connect(sg);sg.connect(REV)}s.start(t,R()*1.4);s.stop(t+dur+.05)}
const thr={};const ok=(k,ms)=>{const n=performance.now();if((thr[k]||0)>n)return false;thr[k]=n+ms;return true};
const SC=[0,1,5,7,8];const mid=n=>440*Math.pow(2,(n-69)/12);const deg=i=>62+12*Math.floor(i/5)+SC[((i%5)+5)%5];
let combo=0,comboT=0;
const sfx={
  shoot(){if(!ok('sh',55))return;tone('triangle',1250+R()*250,520,.06,.035);noise(.035,.02,'highpass',4000,0)},
  hit(){if(!ok('hit',40))return;noise(.05,.05,'bandpass',1600+R()*600,700,{q:2})},
  kill(){if(!ok('kill',35))return;tone('sine',200+R()*90,50,.16,.09);noise(.14,.05,'lowpass',2400,260)},
  pick(){combo=Math.min(combo+1,14);comboT=.7;if(!ok('pk',30))return;const f=mid(deg(combo)+12);tone('sine',f,0,.16,.05,{send:.35});tone('triangle',f*2,0,.05,.012)},
  level(){[0,2,4,5,7,9].forEach((d,i)=>{const t=now()+i*.07;tone('triangle',mid(deg(d+5)),0,.5,.06,{t,send:.6});tone('sine',mid(deg(d+10)),0,.4,.03,{t,send:.5})})},
  hurt(){tone('sawtooth',170,42,.32,.13);noise(.28,.12,'lowpass',900,90)},
  dash(){noise(.24,.08,'bandpass',420,2600,{q:1.4})},
  boom(v=1){if(!ok('bm',70))return;noise(.45,.16*v,'lowpass',1400,70);tone('sine',120,34,.4,.2*v)},
  zap(){if(!ok('zp',90))return;for(let i=0;i<4;i++)tone('square',900+R()*1800,300+R()*400,.035,.018,{t:now()+i*.028})},
  spit(){if(!ok('sp',80))return;tone('sine',520,180,.22,.035,{send:.3})},
  roar(){tone('sawtooth',52,38,1.8,.16,{att:.25});tone('sawtooth',55.5,40,1.8,.13,{att:.25});noise(1.7,.12,'lowpass',500,120,{send:.4})},
  oil(){[0,4,7].forEach((d,i)=>tone('sine',mid(deg(d+10)),0,.6,.05,{t:now()+i*.05,send:.6}))},
  dawn(){[50,57,62,66,69,74,78].forEach((n,i)=>{tone('triangle',mid(n),0,3.5,.05,{t:now()+i*.12,att:.6,send:.8});tone('sine',mid(n+12),0,3,.02,{t:now()+i*.12+.05,att:.8,send:.8})})},
  beat(){tone('sine',62,36,.22,.12)},
  slash(){if(!ok('sl',70))return;noise(.12,.06,'bandpass',2600,900,{q:1.2});tone('triangle',1800,600,.06,.02)},
  arrow(){if(!ok('ar',70))return;noise(.08,.035,'highpass',3000,0);tone('sine',900,1400,.05,.015)},
  sutra(){tone('sine',mid(50),0,.9,.06,{send:.6,att:.04});tone('sine',mid(57),0,.9,.03,{send:.6,att:.04})},
  steal(){if(!ok('st',120))return;tone('sine',mid(81),mid(69),.25,.035,{send:.4})},
  omen(){if(!ok('om',300))return;tone('sine',mid(70),mid(69),.6,.03,{send:.7});tone('sine',mid(76),mid(75),.6,.02,{send:.7})},
  bell(){[0,.9].forEach(d=>{tone('sine',mid(69),0,2.6,.07,{t:now()+d,send:.8});tone('sine',mid(69)*2.76,0,1.2,.03,{t:now()+d,send:.8});tone('sine',mid(69)*5.4,0,.5,.015,{t:now()+d,send:.8})})},
  reveal(){tone('sawtooth',110,55,1.4,.12,{att:.05});tone('sawtooth',116,58,1.4,.1,{att:.05});noise(1.2,.12,'lowpass',2600,120,{send:.6});[0,3,6].forEach((d,i)=>tone('triangle',mid(62+d),0,.9,.05,{t:now()+.3+i*.12,send:.6}))},
  wrong(){[69,65,62].forEach((n,i)=>tone('triangle',mid(n),0,1.2,.05,{t:now()+i*.35,send:.7,att:.03}))},
  betray(){tone('sawtooth',41,30,3,.2,{att:.4});tone('sawtooth',43.6,31,3,.16,{att:.4});noise(2.6,.14,'lowpass',700,80,{send:.6});[66,63,60,57].forEach((n,i)=>tone('square',mid(n),0,.5,.03,{t:now()+.6+i*.25,send:.5}))},
  syn(){[0,4,7,11,14].forEach((d,i)=>{const t=now()+i*.06;tone('triangle',mid(64+d),0,.7,.05,{t,send:.6})})},
};
let step=0,melI=7;
function koto(f,t,v=.07){tone('triangle',f*1.012,f,1.3,v,{t,send:.45,dest:MUS});tone('sine',f*2,0,.35,v*.35,{t,dest:MUS})}
function taiko(t,v){tone('sine',95,40,.32,.3*v,{t,dest:MUS});noise(.09,.12*v,'lowpass',380,0,{t,dest:MUS})}
function sched(){if(!AC||AC.state!=='running')return;const ST=60/84/2;
  while(mT<now()+.15){const t=mT,s=step,I=intensity;
    if(state!=='over'){
      if(R()<.26+.22*I){melI=clamp(melI+[-2,-1,-1,1,1,2][R()*6|0],0,13);koto(mid(deg(melI)),t)}
      if(s%16===0)koto(mid(38),t,.09);if(s%16===8&&R()<.5)koto(mid(45),t,.06);
      if(I>.18&&(s%8===0||(s%8===3&&I>.45)||(s%8===6&&I>.7)))taiko(t,.4+.6*I);
      if(I>.6&&s%2===1)noise(.03,.025*I,'highpass',7000,0,{t,dest:MUS});
      if(I<.3&&R()<.05){for(let k=0;k<3;k++)tone('sine',4300+R()*300,0,.025,.006,{t:t+k*.05,dest:MUS})}
    }
    mT+=ST;step++}}
function setMute(m){muted=m;try{localStorage.setItem('negaeri_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.85,now(),.05)}
setMute(muted);

// ============ 世界（決定論的な森） ============
const CELL=260,cells=new Map();
function cell(cx,cy){const k=cx*65536+cy;let c=cells.get(k);if(c)return c;if(cells.size>6000)cells.clear();
  c={tree:null,mush:[],lan:null};
  if(hash(cx,cy,1)<.42&&cx*cx+cy*cy>2)c.tree={x:(cx+.2+hash(cx,cy,2)*.6)*CELL,y:(cy+.2+hash(cx,cy,3)*.6)*CELL,tr:15+hash(cx,cy,4)*12,cr:80+hash(cx,cy,5)*55,v:hash(cx,cy,6)*4|0,rot:hash(cx,cy,7)*TAU,ph:hash(cx,cy,8)*TAU};
  if(hash(cx,cy,9)<.3){const n=4+(hash(cx,cy,10)*7|0),mx=(cx+.15+hash(cx,cy,11)*.7)*CELL,my=(cy+.15+hash(cx,cy,12)*.7)*CELL;for(let i=0;i<n;i++)c.mush.push({x:mx+(hash(cx,cy,20+i)-.5)*60,y:my+(hash(cx,cy,40+i)-.5)*40,s:3+hash(cx,cy,60+i)*3,ph:hash(cx,cy,80+i)*TAU})}
  if(!c.tree&&hash(cx,cy,13)<.12&&cx*cx+cy*cy>2)c.lan={x:(cx+.3+hash(cx,cy,14)*.4)*CELL,y:(cy+.3+hash(cx,cy,15)*.4)*CELL,ph:hash(cx,cy,16)*TAU,lit:hash(cx,cy,17)<.7};
  cells.set(k,c);return c}
function treePush(o,r){const cx=Math.floor(o.x/CELL),cy=Math.floor(o.y/CELL);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=cell(cx+i,cy+j),t=c.tree||(c.lan&&{x:c.lan.x,y:c.lan.y,tr:12});if(!t)continue;const dx=o.x-t.x,dy=o.y-t.y,m=r+t.tr,d2=dx*dx+dy*dy;
    if(d2<m*m&&d2>.01){const d=Math.sqrt(d2);o.x=t.x+dx/d*m;o.y=t.y+dy/d*m}}}
function treeHit(x,y){const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const t=cell(cx+i,cy+j).tree;if(t&&(x-t.x)**2+(y-t.y)**2<t.tr*t.tr)return true}return false}
