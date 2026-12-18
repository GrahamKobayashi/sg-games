'use strict';
// ===== 基本 =====
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function rngOf(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hstr(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function wpick(r,items,w){let s=0;for(const x of w)s+=x;let x=r()*s;for(let i=0;i<items.length;i++){x-=w[i];if(x<0)return items[i]}return items[items.length-1]}
const mtof=m=>440*Math.pow(2,(m-69)/12);
const fmt=n=>Math.round(n).toLocaleString('ja-JP');
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

// ===== 夜の定義 =====
const SCALES={yo:[0,2,5,7,9],minyo:[0,3,5,7,10],ritsu:[0,2,5,7,10],in:[0,1,5,7,10],miyako:[0,1,5,7,8],ryukyu:[0,4,5,7,11]};
const NIGHTS=[
 {name:'宵宮',yomi:'よいみや',sub:'祭りの灯がともる',bpm:100,scale:'yo',master:'赤鬼',mk:'aka',
  types:['oni','twin'],sky:['#1b1033','#5a2a4a','#d0704a'],acc:'#ffb04a',fx:'lantern',
  learn:[['oni','面が輪に重なった瞬間、その向きへ斬る。'],['twin','赤い糸で結ばれた二つの面は、同時に斬る。']]},
 {name:'竹林',yomi:'ちくりん',sub:'風が鳴る',bpm:108,scale:'minyo',master:'鎌鼬',mk:'kama',
  types:['oni','twin','armor'],sky:['#06141a','#0f3a3a','#3f7a5a'],acc:'#9be0a0',fx:'firefly',
  learn:[['armor','兜の面は二度斬る。弾き返した面が戻ってきたところを、もう一度。']]},
 {name:'川辺',yomi:'かわべ',sub:'花火があがる',bpm:116,scale:'ritsu',master:'大蛇',mk:'orochi',
  types:['oni','twin','armor','nyudo','wisp'],sky:['#050a24','#13235a','#2d4f8a'],acc:'#8ec5ff',fx:'hanabi',
  learn:[['nyudo','入道は押したまま。尾が輪を抜けきるまで離すな。'],['wisp','鬼火は続けざまに来る。刻んで斬れ。']]},
 {name:'朱橋',yomi:'あけばし',sub:'狐の嫁入り',bpm:124,scale:'in',master:'九尾',mk:'kyubi',
  types:['oni','twin','armor','nyudo','wisp','fox'],sky:['#140616','#4a1030','#b0402a'],acc:'#ff7a5a',fx:'maple',
  learn:[['fox','狐の面は間際に跳んで向きを変える。跳んだ先を斬れ。']]},
 {name:'墓所',yomi:'はかしょ',sub:'霧が濃い',bpm:132,scale:'miyako',master:'がしゃ髑髏',mk:'gasha',
  types:['oni','twin','armor','nyudo','wisp','fox','lantern','shadow'],sky:['#07070d','#1d1a2e','#4a4560'],acc:'#c9a8ff',fx:'wisp',
  learn:[['lantern','提灯お化けは斬るな。見送れば「見切」。'],['shadow','影の面は霧に消え、間際に現れる。']]},
 {name:'山の社',yomi:'やまのやしろ',sub:'最後の舞',bpm:140,scale:'miyako',master:'大天狗',mk:'tengu',
  types:['oni','twin','armor','nyudo','wisp','fox','lantern','shadow'],sky:['#04040a','#1a0f2a','#6a2030'],acc:'#ff5a5a',fx:'petal',
  learn:[]},
];
const KINDNAME={oni:'鬼の面',twin:'双子の面',armor:'兜の面',nyudo:'入道',wisp:'鬼火',fox:'狐の面',lantern:'提灯お化け',shadow:'影の面'};
const SONGSUF=['囃子','音頭','の舞','拍子','節','神楽'];

// ===== 音 =====
let AC=null,MG,MUS,SFX,MUSF,COMP,SFXB=null;
function audio(){
 if(AC){if(AC.state==='suspended'&&!(G&&G.paused))AC.resume();return AC}
 const C=window.AudioContext||window.webkitAudioContext;AC=new C({latencyHint:'interactive'});
 COMP=AC.createDynamicsCompressor();COMP.threshold.value=-8;COMP.knee.value=6;COMP.ratio.value=3;COMP.attack.value=.004;COMP.release.value=.2;
 MG=AC.createGain();MG.connect(COMP);COMP.connect(AC.destination);
 MUS=AC.createGain();SFX=AC.createGain();MUS.connect(MG);SFX.connect(MG);
 MUSF=AC.createBiquadFilter();MUSF.type='lowpass';MUSF.frequency.value=20000;MUSF.connect(MUS);
 applyVol();SFXB=samplesFor(AC.sampleRate,AC);return AC}
function applyVol(){if(!AC)return;MUS.gain.value=SV.set.bgm;SFX.gain.value=SV.set.sfx*.9}

// --- 音色を数値で作る ---
function mkNoise(seed){let s=seed|0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/2147483648-1}}
const SAMPLE_CACHE={};
function synthSamples(sr){
 if(SAMPLE_CACHE[sr])return SAMPLE_CACHE[sr];
 const S={},N=s=>new Float32Array(Math.ceil(s*sr)),nz=mkNoise(777);
 {const a=N(1.2);let ph=0,lp=0;for(let i=0;i<a.length;i++){const t=i/sr,f=50+100*Math.exp(-t*20);ph+=TAU*f/sr;lp+=(nz()-lp)*.2;
  a[i]=(Math.sin(ph)*Math.exp(-t*3.6)*(1-Math.exp(-t*700))+Math.sin(ph*2.03+.4)*.22*Math.exp(-t*12)+lp*.9*Math.exp(-t*40))*.95}S.don=a}
 {const a=N(.16);let lp=0;for(let i=0;i<a.length;i++){const t=i/sr,n=nz();lp+=(n-lp)*.35;a[i]=(Math.sin(TAU*1180*t)*.55*Math.exp(-t*55)+Math.sin(TAU*2240*t)*.25*Math.exp(-t*80)+(n-lp)*.55*Math.exp(-t*110))}S.ka=a}
 {const a=N(.4);let ph=0;for(let i=0;i<a.length;i++){const t=i/sr,f=300+280*Math.exp(-t*45);ph+=TAU*f/sr;a[i]=Math.sin(ph)*Math.exp(-t*15)*.75+nz()*Math.exp(-t*90)*.3}S.shime=a}
 {const a=N(.7),fr=[1150,2610,4090,5530,7250],am=[1,.65,.45,.32,.2];for(let i=0;i<a.length;i++){const t=i/sr;let v=0;for(let k=0;k<5;k++)v+=Math.sin(TAU*fr[k]*t+k)*am[k]*Math.exp(-t*(8+k*5));a[i]=v*.32+nz()*Math.exp(-t*140)*.25}S.kane=a}
 {const a=N(.16);for(let i=0;i<a.length;i++){const t=i/sr;a[i]=(Math.sin(TAU*2120*t)*.7+Math.sin(TAU*3390*t)*.35+Math.sin(TAU*1320*t)*.3)*Math.exp(-t*55)+nz()*Math.exp(-t*350)*.5}S.hyo=a}
 // 斬る音（息のような鋭い擦過）
 {const a=N(.28);let lp=0,lp2=0;for(let i=0;i<a.length;i++){const t=i/sr,n=nz();const c=.08+.6*Math.min(1,t/.05);lp+=(n-lp)*c;lp2+=(lp-lp2)*c;const env=Math.min(1,t/.012)*Math.exp(-t*16);a[i]=(n-lp2)*env*.8}S.swish=a}
 // 斬れた手応え（金属の高音）
 {const a=N(.5);for(let i=0;i<a.length;i++){const t=i/sr;a[i]=(Math.sin(TAU*3120*t)*.5*Math.exp(-t*18)+Math.sin(TAU*4710*t)*.3*Math.exp(-t*24)+Math.sin(TAU*1560*t)*.25*Math.exp(-t*10))*.6+nz()*Math.exp(-t*60)*.25}S.ting=a}
 // 失敗の鈍い音
 {const a=N(.45);let ph=0,lp=0;for(let i=0;i<a.length;i++){const t=i/sr;ph+=TAU*(90-40*t)/sr;lp+=(nz()-lp)*.05;a[i]=(Math.sin(ph)*.6+lp*2)*Math.exp(-t*9)}S.thud=a}
 SAMPLE_CACHE[sr]=S;return S}
function toBuf(ctx,arr,sr){let b;try{b=new AudioBuffer({length:arr.length,sampleRate:sr,numberOfChannels:1})}catch(e){b=ctx.createBuffer(1,arr.length,sr)}
 if(b.copyToChannel)b.copyToChannel(arr,0);else b.getChannelData(0).set(arr);return b}
function samplesFor(sr,ctx){const S=synthSamples(sr),B={};for(const k in S)B[k]=toBuf(ctx,S[k],sr);return B}
// 撥弦（三味線・琴）: Karplus-Strong
const PLUCK_CACHE={};
function pluck(sr,m,kind){
 const key=sr+':'+m+':'+kind;if(PLUCK_CACHE[key])return PLUCK_CACHE[key];
 const f=mtof(m),dur=kind==='koto'?2.2:1.3,n=Math.ceil(dur*sr),a=new Float32Array(n);
 const P=Math.max(2,Math.round(sr/f)),buf=new Float32Array(P),nz=mkNoise(m*31+7);
 for(let i=0;i<P;i++)buf[i]=nz();
 const smooth=kind==='koto'?1:2;for(let k=0;k<smooth;k++)for(let i=1;i<P;i++)buf[i]=(buf[i]+buf[i-1])*.5;
 const dec=kind==='koto'?.9975:.993-(f>500?.003:0);let idx=0;
 for(let i=0;i<n;i++){const cur=buf[idx],nx=buf[(idx+1)%P];buf[idx]=(cur+nx)*.5*dec;idx=(idx+1)%P;
  let o=cur;if(kind==='sham'){o=Math.tanh(cur*2.6)*.55+cur*.35;const t=i/sr;o+=nz()*Math.exp(-t*400)*.5}
  a[i]=o}
 const fo=Math.floor(sr*.08);for(let i=0;i<fo;i++)a[n-1-i]*=i/fo;
 PLUCK_CACHE[key]=a;return a}

// ===== 作曲と譜面 =====
const RH={calm:[[8,8],[4,4,8],[6,2,8],[4,4,4,4],[8,4,4],[12,4],[4,12]],
 mid:[[4,4,4,4],[4,2,2,4,4],[6,2,4,4],[2,2,4,4,4],[4,4,2,2,4],[4,4,8],[6,2,8]],
 live:[[2,2,2,2,4,4],[4,2,2,2,2,4],[2,2,4,2,2,4],[3,3,2,4,4],[2,2,2,2,2,2,4],[4,2,2,4,4],[3,3,2,2,2,4]]};
const TPL=[
 [[0],[0,8],[0,8]],
 [[0,8],[0,4,8],[0,8,12],[0,4,8,12],[0,8,12]],
 [[0,4,8,12],[0,4,8,10,12],[0,2,4,8,12],[0,4,6,8,12],[0,6,8,12],[0,4,8,12,14]],
 [[0,2,4,8,10,12],[0,4,6,8,12,14],[0,2,4,6,8,12],[0,4,8,10,12,14],[0,2,4,8,12,14],[0,3,6,8,12]],
 [[0,2,4,6,8,10,12,14],[0,2,4,6,8,12,14],[0,2,4,8,10,12,14],[0,3,6,8,10,12,14],[0,2,4,6,8,10,12]],
 [[0,2,4,5,6,8,10,12,13,14],[0,1,2,4,6,8,9,10,12,14],[0,2,3,4,6,8,10,11,12,14],[0,2,4,6,7,8,10,12,14,15],[0,2,4,6,8,10,11,12,13,14]]];
const SECPLAN=[['cnt',1],['intro',2],['A',8],['B',8],['C',8],['brk',4],['C2',8],['end',2]];
const SECLV={intro:0,A:1,B:2,C:3,brk:1,C2:3,end:0};

function compose(seed,ni,diff,daily){
 const r=rngOf(seed),N=NIGHTS[ni];
 let bpm=N.bpm+(diff===2?6:diff===0?-4:0);if(daily)bpm=104+2*Math.floor(r()*16);
 const beat=60/bpm,BAR=beat*4,s16=beat/4;
 const scale=SCALES[daily?pick(r,Object.keys(SCALES)):N.scale];
 const root=57+Math.floor(r()*6);
 const inScale=m=>scale.includes(((m-root)%12+12)%12);
 const snap=m=>{for(let k=0;k<7;k++){if(inScale(m-k))return m-k;if(inScale(m+k))return m+k}return m};
 const deg2m=d=>root+12*Math.floor(d/5)+scale[((d%5)+5)%5];
 // 小節表
 const bars=[];for(const [sec,n] of SECPLAN)for(let i=0;i<n;i++)bars.push({sec,i,n,t:bars.length*BAR});
 const song={seed,ni,diff,daily,bpm,beat,BAR,s16,root,scale,bars,mel:[],sham:[],koto:[],perc:[],notes:[],ents:[]};
 song.len=bars.length*BAR;
 song.title=(daily?pick(r,['月下','夜霧','篝火','風鈴','狐火','薄雪','朧','星屑']):N.name)+pick(r,SONGSUF);
 const energy=Math.min(2,ni/2.5+(diff===2?.4:0));
 // --- 旋律 ---
 function motif(pool,start,ends,restP){const out=[];let d=start;
  for(let b=0;b<2;b++){let rh=pick(r,pool);if(b===1){for(let k=0;k<4&&rh[rh.length-1]<4;k++)rh=pick(r,pool)}
   let pos=0;for(let k=0;k<rh.length;k++){const last=b===1&&k===rh.length-1;
    if(!(b===0&&k===0))d=clamp(d+wpick(r,[-3,-2,-1,0,1,2,3],[.6,2,5,1.2,5,2,.6]),1,10);
    if(last){let best=ends[0];for(const e of ends)if(Math.abs(e-d)<Math.abs(best-d))best=e;d=best}
    out.push({p:b*16+pos,dur:rh[k],d:(!last&&k>0&&r()<restP)?null:d});pos+=rh[k]}}
  return out}
 function vary(m,ends){const c=m.map(x=>({...x}));const tail=c.filter(x=>x.p>=16);let d=tail.length?(tail[0].d??5):5;
  for(const x of tail){if(x.d==null)continue;d=clamp(d+wpick(r,[-2,-1,1,2],[1,3,3,1]),1,10);x.d=d}
  const l=c[c.length-1];if(l.d!=null){let best=ends[0];for(const e of ends)if(Math.abs(e-l.d)<Math.abs(best-l.d))best=e;l.d=best}return c}
 const poolA=energy>1.2?RH.mid:RH.calm,poolB=energy>.8?RH.live:RH.mid,poolC=RH.live;
 const mA=motif(poolA,5,[5,3,8],.12),mB=motif(poolB,7,[7,5,8],.1),mC=motif(poolC,8,[8,10,5],.05);
 const secMel={A:[mA,vary(mA,[3,7]),mA,vary(mA,[5])],B:[mB,vary(mB,[6,8]),mB,vary(mB,[5,7])],C:[mC,vary(mC,[8,7]),mC,vary(mC,[5,10])]};
 secMel.C2=[mC,vary(mC,[10,8]),vary(mC,[7,8]),vary(mC,[10])];
 const secStart={};bars.forEach((b,i)=>{if(secStart[b.sec]==null)secStart[b.sec]=i});
 for(const sec of ['A','B','C','C2']){const ms=secMel[sec];
  for(let k=0;k<4;k++)for(const x of ms[k]){if(x.d==null)continue;const bi=secStart[sec]+k*2+Math.floor(x.p/16);
   song.mel.push({t:bars[bi].t+(x.p%16)*s16,dur:x.dur*s16,m:deg2m(x.d),bar:bi,p:x.p%16})}}
 // 最後の音
 song.mel.push({t:bars[secStart.end].t,dur:BAR*1.2,m:deg2m(5),bar:secStart.end,p:0});
 // --- 三味線（低音の刻み）---
 const OST=[[0,null,7,null,12,null,7,null],[0,12,7,12,0,12,7,12],[0,null,7,12,0,null,7,null],[0,7,12,7,0,7,12,7],[0,0,7,null,12,null,7,5],[12,null,7,null,5,null,7,null]];
 const PROG={A:[0,0,5,0,0,5,7,0],B:[5,5,0,0,5,7,0,7],C:[0,5,0,7,0,5,7,0],C2:[0,5,0,7,0,5,7,0],brk:[0,0,5,7],intro:[0,0]};
 const ostA=pick(r,OST),ostB=pick(r,OST),ostC=OST[1+Math.floor(r()*3)];
 const shamBase=root-12;
 bars.forEach((b,bi)=>{const pr=PROG[b.sec];if(!pr)return;const br=shamBase+pr[b.i%pr.length];
  const ost=b.sec==='A'?ostA:b.sec==='B'?ostB:(b.sec==='C'||b.sec==='C2')?ostC:null;
  if(b.sec==='intro'){if(b.i===1)song.sham.push({t:b.t,m:snap(br),v:.7});return}
  if(b.sec==='brk'){song.sham.push({t:b.t,m:snap(br),v:.8});song.sham.push({t:b.t+beat*2.5,m:snap(br+7),v:.5});return}
  ost.forEach((iv,k)=>{if(iv==null)return;if(b.sec==='A'&&b.i<2&&k%4)return;song.sham.push({t:b.t+k*beat/2,m:snap(br+iv),v:k%4===0?.85:.55})});
  if((b.sec==='C'||b.sec==='C2')&&b.i%2===1){for(let k=0;k<4;k++)song.sham.push({t:b.t+beat*3+k*s16,m:snap(br+12+(k%2)*7),v:.4})}});
 // --- 琴 ---
 const kotoArp=(t,base,n,step)=>{for(let k=0;k<n;k++)song.koto.push({t:t+k*step,m:deg2m(base+k),v:.55-k*.03})};
 bars.forEach(b=>{
  if(b.sec==='intro'){kotoArp(b.t,b.i?2:0,8,s16);song.koto.push({t:b.t+beat*2,m:deg2m(5),v:.6});song.koto.push({t:b.t+beat*3,m:deg2m(3),v:.5})}
  if(b.sec==='brk'){for(let k=0;k<4;k++)kotoArp(b.t+k*beat,[0,2,1,3][k]+(b.i%2)*2,4,s16)}
  if(b.sec==='C'&&b.i===0||b.sec==='C2'&&b.i===0)kotoArp(b.t-beat,1,8,s16/2);
  if(b.sec==='end'&&b.i===0)kotoArp(b.t,0,10,s16/2)});
 // --- 譜面 ---
 const chart=[];const types=new Set(daily?pick(r,[NIGHTS[3].types,NIGHTS[4].types,NIGHTS[5].types]):N.types);
 song.types=[...types];
 const dshift=diff===0?-1:diff===2?1:0;
 let lane=Math.floor(r()*4),flow='lr',flowI=0;
 const FLOWS=diff===0?['lr','ud','rand','cw','pair']:['cw','ccw','lr','ud','rand','zig','pair','rand'];
 const nextLane=prev=>{switch(flow){case'cw':return(prev+1)%4;case'ccw':return(prev+3)%4;case'lr':return prev===0?2:0;case'ud':return prev===1?3:1;
  case'pair':return flowI%2?prev:(prev+1+Math.floor(r()*3))%4;case'zig':return prev%2===0?(r()<.5?1:3):(r()<.5?0:2);default:return(prev+1+Math.floor(r()*3))%4}};
 const melByBar={};for(const m of song.mel)(melByBar[m.bar]||(melByBar[m.bar]=[])).push(m);
 bars.forEach((b,bi)=>{
  if(b.sec==='cnt')return;
  if(b.sec==='intro'&&b.i===0)return;
  if(b.i%2===0){flow=pick(r,FLOWS);flowI=0}
  let lv=SECLV[b.sec];
  if(b.sec!=='intro'&&b.sec!=='end'){if(ni>=3&&b.sec!=='A'&&b.sec!=='brk')lv++;if(ni>=4&&b.sec==='A')lv++;lv+=dshift;if(b.sec==='C2'&&b.i>=6)lv++;
   if(b.sec==='A'||b.sec==='brk')lv=Math.max(1,lv)}
  lv=clamp(lv,0,5);
  let pos;
  if(b.sec==='end'){pos=b.i===0?[0]:[];}
  else{pos=pick(r,TPL[lv]).slice();
   const mel=(melByBar[bi]||[]).map(m=>m.p).filter(p=>lv>=5||p%2===0);
   if(lv>=1&&lv<=4&&mel.length>=TPL[lv][0].length-1&&mel.length<=TPL[lv][0].length+1&&r()<.45){pos=[...new Set([0,...mel])].sort((a,b)=>a-b)}}
  // 間奏: 入道
  if(b.sec==='brk'&&types.has('nyudo')){
   const L1=Math.floor(r()*4),L2=(L1+1+Math.floor(r()*3))%4;
   chart.push({t:b.t,lane:L1,kind:'nyudo',end:b.t+beat*1.5,sec:b.sec,bar:bi,p:0});
   if(b.i===3&&types.has('wisp')){const st=diff===2?1:2,n=diff===0?3:4;for(let k=0;k<n;k++)chart.push({t:b.t+beat*2+k*st*s16,lane:L2,kind:'wisp',sec:b.sec,bar:bi,p:8+k*st})}
   else chart.push({t:b.t+beat*2,lane:L2,kind:'nyudo',end:b.t+beat*3.5,sec:b.sec,bar:bi,p:8});
   return}
  for(const p of pos){lane=nextLane(lane);flowI++;chart.push({t:b.t+p*s16,lane,kind:'oni',sec:b.sec,bar:bi,p})}
 });
 chart.sort((a,b)=>a.t-b.t);
 // --- 特殊な妖に変える ---
 const P=(e,n,h)=>[e,n,h][diff];
 for(let i=0;i<chart.length;i++){const c=chart[i];if(c.kind!=='oni')continue;
  const prev=chart[i-1],next=chart[i+1],gp=prev?c.t-prev.t:9,gn=next?next.t-c.t:9;
  if(types.has('twin')&&c.p===0&&(c.sec==='C'||c.sec==='C2'||c.sec==='end'||c.sec==='B')){
   const pd=c.sec==='end'?1:c.sec==='B'?P(0,.12,.25):P(.22,.4,.55);
   if(r()<pd&&gn>beat*.4){const ol=r()<.6?(c.lane+2)%4:(c.lane+(r()<.5?1:3))%4;c.kind='twin';const tw={...c,lane:ol};chart.splice(i+1,0,tw);c.pair=tw;tw.pair=c;i++;continue}}
  if(types.has('armor')&&next&&next.kind==='oni'&&gn>=s16*2-1e-6&&gn<=beat*1.01&&next.p!==0&&r()<(c.sec==='C'||c.sec==='C2'?.1:.17)){
   c.kind='armor';next.kind='armor2';next.lane=c.lane;c.link=next;next.head=c;i++;continue}
  if(types.has('nyudo')&&(c.sec==='B'||c.sec==='A')&&gn>=beat*1.5&&r()<.4){c.kind='nyudo';c.end=c.t+Math.min(gn-beat*.5,beat*2);continue}
  if(types.has('fox')&&gp>=beat*(diff===2?.5:.7)&&gn>=s16*2&&r()<.15){c.kind='fox';c.from=(c.lane+(r()<.5?1:3))%4;c.sw=c.t-Math.max(.38,beat*.85);continue}
  if(types.has('wisp')&&(c.sec==='C'||c.sec==='C2')&&(c.p===8||c.p===4)&&gn>=beat*1.45&&r()<P(0,.3,.45)){
   const st=diff===2?1:2,n=3;c.kind='wisp';for(let k=1;k<n;k++)chart.splice(i+k,0,{t:c.t+k*st*s16,lane:c.lane,kind:'wisp',sec:c.sec,bar:c.bar,p:c.p+k*st});i+=n-1;continue}
  if(types.has('shadow')&&(c.sec==='C'||c.sec==='C2'||c.sec==='B')&&r()<.16){c.kind='shadow';continue}
 }
 chart.sort((a,b)=>a.t-b.t);
 // 提灯（斬ってはいけない）
 if(types.has('lantern')){bars.forEach((b,bi)=>{if(!['A','B','C','C2'].includes(b.sec)||r()>P(.25,.35,.45))return;
  for(let tries=0;tries<6;tries++){const p=2*Math.floor(r()*8),t=b.t+p*s16,L=Math.floor(r()*4);
   if(chart.some(c=>c.lane===L&&Math.abs(c.t-t)<beat*.8||(c.end&&c.lane===L&&t>c.t-beat*.5&&t<c.end+beat*.5)))continue;
   if(chart.some(c=>Math.abs(c.t-t)<1e-3&&c.kind==='twin'))continue;
   chart.push({t,lane:L,kind:'lantern',decoy:true,sec:b.sec,bar:bi,p});break}});chart.sort((a,b)=>a.t-b.t)}
 // --- 整える ---
 const out=[];
 for(const c of chart){
  if(c.decoy){out.push(c);continue}
  // 押したままの間は他の音を置かない（難しい以外）
  const hold=out.find(h=>h.end&&!h.decoy&&c.t>h.t-1e-6&&c.t<h.end+s16*1.5&&h!==c);
  if(hold&&(diff<2||hold.lane===c.lane)){if(c.pair)c.pair.pair=null;if(c.head){c.head.kind='oni';c.head.link=null}continue}
  let same=null;for(let k=out.length-1;k>=0;k--)if(out[k].lane===c.lane&&!out[k].decoy){same=out[k];break}
  if(same&&c.t-same.t<.095&&c.kind!=='wisp'){continue}
  const simul=out.filter(o=>!o.decoy&&Math.abs(o.t-c.t)<1e-4);
  if(simul.length>=2)continue;if(simul.length===1&&!c.pair&&simul[0].pair!==c)continue;
  out.push(c)}
 // 対が欠けたら普通の鬼に
 for(const c of out){if(c.kind==='twin'&&(!c.pair||!out.includes(c.pair))){c.kind='oni';c.pair=null}
  if(c.kind==='armor'&&(!c.link||!out.includes(c.link))){c.kind='oni';c.link=null}
  if(c.kind==='armor2'&&(!c.head||!out.includes(c.head))){c.kind='oni';c.head=null}
  if(c.sec==='C2')c.boss=true}
 song.notes=out;
 // --- 打楽器 ---
 const pc=(t,k,v,pan=0)=>song.perc.push({t,k,v,pan});
 const c0=bars[0];for(let k=0;k<4;k++)pc(c0.t+k*beat,'hyo',k===3?1:.8,k%2?.2:-.2);pc(c0.t+beat*3.5,'hyo',.6,.2);
 for(const n of out){if(n.decoy)continue;
  if(n.kind==='wisp'){pc(n.t,'shime',.75,.1);continue}
  pc(n.t,'don',n.kind==='twin'?1:.82,0);
  if(n.kind==='twin'&&n.pair&&n.lane<n.pair.lane)pc(n.t,'kane',.6,.35);
  if(n.kind==='armor2')pc(n.t,'ka',.7,-.15);
  if(n.end){for(let t=n.t+s16*2;t<n.end-1e-3;t+=s16)pc(t,'shime',.32,.05);pc(n.end,'ka',.75,0)}}
 bars.forEach(b=>{
  if(b.sec==='A'||b.sec==='B'){for(let k=0;k<4;k++)pc(b.t+k*beat+beat/2,'shime',b.sec==='B'?.3:.22,.15);if(b.sec==='B'&&b.i%2)pc(b.t+beat*3+beat/2,'kane',.3,.4)}
  if(b.sec==='C'||b.sec==='C2'){for(let k=0;k<4;k++){pc(b.t+k*beat,'kane',.26,.4);pc(b.t+k*beat+s16*2,'kane',.18,.4);pc(b.t+k*beat+s16*3,'kane',.2,.4);pc(b.t+k*beat+beat/2,'shime',.26,.15)}}
  if(b.sec==='brk'){pc(b.t+beat*1.5,'ka',.35,-.2);pc(b.t+beat*3.5,'ka',.35,.2)}
  if(b.sec==='intro'){pc(b.t,'don',.5,0);if(b.i===1){pc(b.t+beat*3,'shime',.4);pc(b.t+beat*3.5,'shime',.5)}}
  if(b.sec==='end'&&b.i===0){pc(b.t,'kane',.8,.3);pc(b.t+beat,'don',.6);pc(b.t+beat*1.5,'don',.6);pc(b.t+beat*2,'don',.9);pc(b.t+beat*2,'kane',.7,.3)}});
 song.len=bars[secStart.end].t+BAR*1.6;
 return song}

// --- 曲を音にする（JS で直接ミックス。OfflineAudioContext は遅い環境があるため）---
const yieldUI=()=>new Promise(r=>setTimeout(r,0));
async function renderSong(song){
 const sr=AC?AC.sampleRate:44100,len=Math.ceil((song.len+2.8)*sr);
 const L=new Float32Array(len),Rr=new Float32Array(len),WET=new Float32Array(len);
 const S=synthSamples(sr);
 const mix=(a,t,v,pan,wet)=>{const s0=Math.round(t*sr);if(s0<0)return;const gl=v*Math.min(1,1-pan),gr=v*Math.min(1,1+pan),gw=v*wet;const n=Math.min(a.length,len-s0);
  for(let i=0;i<n;i++){const x=a[i];L[s0+i]+=x*gl;Rr[s0+i]+=x*gr;WET[s0+i]+=x*gw}};
 const PB={don:[.85,0,.12],ka:[.5,0,.1],shime:[.42,.12,.15],kane:[.17,.35,.25],hyo:[.5,0,.3]};
 for(const p of song.perc){const q=PB[p.k];mix(S[p.k],p.t,p.v*q[0],p.pan||q[1],q[2])}
 await yieldUI();
 for(const n of song.sham)mix(pluck(sr,n.m,'sham'),n.t,n.v*.3,-.28,.18);
 for(const n of song.koto)mix(pluck(sr,n.m,'koto'),n.t,n.v*.22,.3,.35);
 await yieldUI();
 // 篠笛: 位相を途切れさせず、音と音をなめらかにつなぐ
 if(song.mel.length){const ms=song.mel,nz=mkNoise(5);let ph=0,amp=0,lp=0,bn=0;
  const fl=new Float32Array(len);
  for(let i=0;i<ms.length;i++){const n=ms[i],nx=ms[i+1],f=mtof(n.m),pv=ms[i-1];
   const legato=pv&&Math.abs(pv.t+pv.dur-n.t)<.02,f0=legato?mtof(pv.m):f*.95;
   const tail=!nx||nx.t-(n.t+n.dur)>.02;const s0=Math.round(n.t*sr),s1=Math.min(len,Math.round((n.t+n.dur+(tail?.12:0))*sr));
   const gl=legato?.045:.06,dur=n.dur;
   for(let s=s0;s<s1;s++){const t=(s-s0)/sr;
    const fr=t<gl?f0*Math.pow(f/f0,t/gl):f;
    const vib=t>.12&&dur>.3?Math.sin(TAU*5.3*t)*Math.min(1,(t-.12)/.3)*.012:0;
    ph+=TAU*fr*(1+vib)/sr;if(ph>TAU)ph-=TAU;
    let target=t>dur-.04&&tail?0:.9;if(!legato&&t<.012)target=.9*(t/.012);
    amp+=(target-amp)*(target<amp&&tail&&t>dur-.04?.0016:.02);
    const w=Math.sin(ph)+.24*Math.sin(2*ph)+.07*Math.sin(3*ph);
    const ns=nz();lp+=(ns-lp)*.3;bn=(ns-lp);const chiff=t<.05?(1-t/.05)*.5:0;
    fl[s]=amp*(w*.8+bn*(.06+chiff))}}
  for(let s=0;s<len;s++){const x=fl[s]*.17;L[s]+=x*.94;Rr[s]+=x;WET[s]+=x*.45}}
 await yieldUI();
 // 残響（Freeverb 風）
 const k=sr/44100,CB=[1116,1188,1277,1356,1422,1491,1557,1617],AP=[556,441,341,225];
 for(const [out,sp] of [[L,0],[Rr,23]]){
  const combs=CB.map(d=>({b:new Float32Array(Math.round((d+sp)*k)),i:0,s:0})),aps=AP.map(d=>({b:new Float32Array(Math.round((d+sp)*k)),i:0}));
  const fb=.84,damp=.22,g=.55*.06;
  for(let s=0;s<len;s++){const inp=WET[s];let acc=0;
   for(let c=0;c<8;c++){const C=combs[c],y=C.b[C.i];C.s=y*(1-damp)+C.s*damp;C.b[C.i]=inp+C.s*fb;if(++C.i>=C.b.length)C.i=0;acc+=y}
   for(let a=0;a<4;a++){const A=aps[a],bo=A.b[A.i],o=-acc+bo;A.b[A.i]=acc+bo*.5;if(++A.i>=A.b.length)A.i=0;acc=o}
   out[s]+=acc*g}
  await yieldUI()}
 let pk=0;for(let s=0;s<len;s+=3){const a=Math.abs(L[s]),b=Math.abs(Rr[s]);if(a>pk)pk=a;if(b>pk)pk=b}
 const gn=1;
 const ctx=AC||new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,sr,sr);
 const buf=ctx.createBuffer(2,len,sr);
 const dr=1.25/Math.max(.5,pk),tn=Math.tanh(dr*pk)||1;for(let s=0;s<len;s++){L[s]=Math.tanh(L[s]*dr)*.92/tn*Math.min(1,pk);Rr[s]=Math.tanh(Rr[s]*dr)*.92/tn*Math.min(1,pk)}
 buf.copyToChannel?buf.copyToChannel(L,0):buf.getChannelData(0).set(L);buf.copyToChannel?buf.copyToChannel(Rr,1):buf.getChannelData(1).set(Rr);
 return buf}
