// ===== 保存 =====
const SKEY='kenbu_v1';
let SV={best:[0,0,0],reach:[0,0,0],clear:[0,0,0],daily:{},plays:0,set:{off:0,speed:1,bgm:.8,sfx:.8,shake:1}};
try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');if(s){SV={...SV,...s,set:{...SV.set,...(s.set||{})}}}}catch(e){}
function save(){try{localStorage.setItem(SKEY,JSON.stringify(SV))}catch(e){}}

// ===== 加護 =====
const BLESS=[
 {id:'mikiri',k:'見',name:'見切',max:2,d:'判定の幅が15%広がる'},
 {id:'iyashi',k:'癒',name:'癒し',max:99,d:'命を40回復する',now:1},
 {id:'tesshin',k:'鉄',name:'鉄身',max:2,d:'斬り損じの痛手が30%減る'},
 {id:'renbu',k:'連',name:'連舞',max:2,d:'連の倍率の上限が+0.5'},
 {id:'kiai',k:'気',name:'気合',max:2,d:'気が40%早くたまる'},
 {id:'gofu',k:'札',name:'護符',max:2,d:'毎夜、最初の斬り損じを1回打ち消す'},
 {id:'zanshin',k:'残',name:'残心',max:1,d:'斬り損じても連が半分残る'},
 {id:'mangetsu',k:'月',name:'満月',max:2,d:'「極」のたびに命が少し戻る'},
 {id:'okuden',k:'奥',name:'奥伝',max:2,d:'奥義が50%長く続く'},
 {id:'fuku',k:'福',name:'福',max:3,d:'得点が15%増える'},
];
const bl=id=>(G.run&&G.run.bless[id])||0;

// ===== 状態 =====
const G={mode:'title',paused:false,song:null,buf:null,src:null,startAt:0,clk:null,run:null,ns:null,bot:null,titleNight:Math.floor(Math.random()*6),t:0,demo:false,kbd:!!(window.matchMedia&&matchMedia('(pointer:fine)').matches)};
const WIN={p:.045,g:.09,b:.135},EARLY=.07;
function wins(){const d=G.run?G.run.diff:1;const m=[1.25,1,.86][d]*(1+.15*bl('mikiri'));return{p:WIN.p*m,g:WIN.g*m,b:WIN.b*m}}
function tApp(){return 1.3/SV.set.speed*(PORT?.82:1)}

// 音の位置（耳に届いている曲の秒数）
function rawPos(perf){
 if(!AC||!G.src)return G.ns?G.ns.pausePos||0:0;
 let ct;const ts=AC.getOutputTimestamp?AC.getOutputTimestamp():null;
 if(ts&&ts.contextTime>0&&ts.performanceTime>0)ct=ts.contextTime+(perf-ts.performanceTime)/1000;
 else ct=AC.currentTime-(AC.outputLatency||0)-(AC.baseLatency||0);
 return ct-G.startAt}
function tickClock(now){const o=rawPos(now)-now/1000;if(G.clk==null||Math.abs(o-G.clk)>.05)G.clk=o;else G.clk+=(o-G.clk)*.04}
function posAt(perf){return G.clk==null?0:G.clk+perf/1000}

function newNight(song){
 const notes=song.notes;for(const n of notes){n.j=null;n.bp=0;n.held=0;n.hd=null;n.ht=0}
 const real=notes.filter(n=>!n.decoy);
 const boss=real.filter(n=>n.boss);
 return{song,notes,first:0,score:0,combo:0,maxc:0,cnt:{p:0,g:0,b:0,m:0},hb:0,ki:0,okugiEnd:-1,holding:[null,null,null,null],keyDown:[0,0,0,0],
  gateT:[-9,-9,-9,-9],total:real.length,bossMax:boss.length*.82,bossHp:boss.length*.82,bossDown:false,bossT:-9,wards:bl('gofu')?1:0,
  avoided:0,decoyHit:0,dead:false,end:false,pausePos:0,early:0,late:0,accSum:0,lastJ:null}}

function multOf(S){const cap=100+50*bl('renbu');return 1+Math.min(S.combo,cap)/100}
function press(lane,tp,raw){
 const S=G.ns;if(!S||S.end)return;
 S.keyDown[lane]=1;S.gateT[lane]=G.t;
 if(!raw)tp-=SV.set.off/1000;
 const w=wins();let best=null;
 for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i];if(n.t-tp>w.b+EARLY)break;
  if(n.j||n.decoy||n.lane!==lane)continue;if(n.kind==='armor2'&&n.head&&!n.head.j)continue;
  if(tp-n.t>w.b)continue;best=n;break}
 if(best){const d=tp-best.t,ad=Math.abs(d);
  if(ad<=w.b){judge(best,ad<=w.p?'p':ad<=w.g?'g':'b',d);if(best.end&&best.j!=='m'){S.holding[lane]=best;best.held=1}}
  else judge(best,'m',d,'早');
  fxSlash(lane,best.j!=='m');sfxSlash(best.j);return}
 // 提灯
 for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i];if(n.t-tp>w.g*1.2)break;
  if(n.decoy&&!n.j&&n.lane===lane&&Math.abs(n.t-tp)<w.g*1.2){decoyHit(n);fxSlash(lane,false);return}}
 fxSlash(lane,false);sfxSlash(null)}
function release(lane,tp,raw){
 const S=G.ns;if(!S)return;S.keyDown[lane]=0;const n=S.holding[lane];if(!n)return;
 if(!raw)tp-=SV.set.off/1000;
 S.holding[lane]=null;n.held=0;
 if(tp<n.end-wins().b*1.3)holdEnd(n,false);else holdEnd(n,true)}
function holdEnd(n,ok){const S=G.ns;n.hd=ok?'ok':'ng';n.ht=G.t;
 if(ok){S.score+=150*multOf(S)*(1+.15*bl('fuku'))*(okugi()?2:1);fxHoldOk(n);sfx('ting',.5,1.5)}
 else{S.hb++;S.combo=bl('zanshin')?Math.floor(S.combo/2):0;hurt(dmg()*.5);fxText(n.lane,'途切れ','#ff6a5a');sfx('thud',.5)}}
function okugi(){const S=G.ns;return S&&S.okugiEnd>curPos()}
function dmg(){const d=G.run?G.run.diff:1;return[6,8,10][d]*[.65,.75,.85,.95,1,1.05][G.song?G.song.ni:0]*(1-.3*bl('tesshin'))}
function hurt(v){const S=G.ns;if(okugi())v*=.5;if(G.run.kind==='prac'){G.run.life=Math.max(1,G.run.life-v);return}
 G.run.life-=v;if(G.run.life<=0&&!S.dead){G.run.life=0;S.dead=true;failNight()}}
function judge(n,r,d,tag){
 const S=G.ns;n.j=r;n.jt=G.t;n.jd=d;
 if(r==='m'){
  if(S.wards>0){S.wards--;n.j='w';fxText(n.lane,'護符','#ffe9a0');S.accSum+=.25;S.cnt.b++;fxMissed(n,true);return}
  S.cnt.m++;S.combo=bl('zanshin')?Math.floor(S.combo/2):0;fxMissed(n);fxText(n.lane,tag?'早':'斬損','#ff5a4a');sfx('thud',.7);hurt(dmg());return}
 if(okugi()&&r!=='p')r=n.j='p';
 S.cnt[r]++;S.combo++;S.maxc=Math.max(S.maxc,S.combo);
 if(r!=='p'){if(d<0)S.early++;else S.late++}
 S.accSum+={p:1,g:.65,b:.25}[r];
 const base={p:300,g:180,b:60}[r];
 S.score+=base*multOf(S)*(1+.15*bl('fuku'))*(okugi()?2:1);
 if(!okugi())S.ki=Math.min(100,S.ki+({p:3,g:1.5,b:0}[r])*(1+.4*bl('kiai')));
 G.run.life=Math.min(100,G.run.life+({p:.18,g:.12,b:0}[r])+(r==='p'?.5*bl('mangetsu'):0));
 if(n.boss&&!S.bossDown){S.bossHp-= {p:1.2,g:1,b:.5}[r];S.bossT=G.t;if(S.bossHp<=0){S.bossDown=true;S.bossDownT=G.t;const bonus=20000+6000*G.song.ni;S.score+=bonus;S.bossBonus=bonus;fxBossDown();sfx('kane',1,.5);sfx('don',1,.8)}}
 S.lastJ=r;fxHit(n,r)}
function decoyHit(n){const S=G.ns;n.j='hit';n.jt=G.t;S.decoyHit++;S.combo=0;fxDecoy(n);fxText(n.lane,'祟り','#c98aff');sfx('thud',.8,.7);hurt(dmg()*1.2)}
function useOkugi(){const S=G.ns;if(!S||S.ki<100||okugi()||S.end)return;const p=curPos();S.ki=0;S.okugiEnd=p+16*G.song.beat*(1+.5*bl('okuden'));S.okugiT=G.t;fxOkugi();sfx('don',1,.7);sfx('kane',.8,.75);sfx('swish',1,.6)}

let _cp=0;function curPos(){return _cp}
function updatePlay(now){
 const S=G.ns;if(!S||S.end)return;
 let pos;if(G.sim!=null){pos=G.sim}else{tickClock(now);pos=posAt(now)}_cp=pos;const w=wins();
 // 自動で斬る（検証用）
 if(G.bot){const B=G.bot;for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i];if(n.t>pos+.5)break;
   if(n.j)continue;if(n.decoy){if(!n.bp){n.bp=Math.random()<B.miss*3?n.t:-1}if(n.bp>0&&pos>=n.bp){press(n.lane,n.bp,true);n.bp=-1}continue}
   if(!n.bp){const pv=S.notes[i-1],gap=pv?n.t-pv.t:1;let m=B.miss*(gap<.16?3:gap<.26?1.8:1)*({fox:2.2,shadow:2,armor2:1.6,wisp:1.5,twin:1.4}[n.kind]||1);const sd=B.sd*(gap<.2?1.3:1);n.bp=Math.random()<m?-1:n.t+gauss()*sd}
   if(n.bp>0&&pos>=n.bp){press(n.lane,n.bp,true)}}
  for(let l=0;l<4;l++){const h=S.holding[l];if(h){if(!h.rp)h.rp=Math.random()<B.miss?h.t+(h.end-h.t)*.5:h.end+Math.abs(gauss())*.03;if(pos>=h.rp)release(l,h.rp,true)}}
  for(let l=0;l<4;l++)if(S.keyDown[l]&&!S.holding[l]&&G.t-S.gateT[l]>.08)S.keyDown[l]=0}
 for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i];if(n.t>pos)break;
  if(!n.j){if(n.decoy){if(pos-n.t>w.g*1.2){n.j='ok';n.jt=G.t;S.avoided++;S.score+=50;fxText(n.lane,'見切','#d9c0ff')}}
   else if(pos-n.t>w.b)judge(n,'m',pos-n.t)}}
 for(let l=0;l<4;l++){const h=S.holding[l];if(h&&pos>=h.end){S.holding[l]=null;h.held=0;holdEnd(h,true)}}
 while(S.first<S.notes.length){const n=S.notes[S.first];if(n.j&&n.t<pos-1.2&&(!n.end||n.end<pos-1.2))S.first++;else break}
 if(pos>=G.song.len)finishNight()}
function gauss(){return(Math.random()+Math.random()+Math.random()+Math.random()-2)*1.2247}

function resultOf(S){
 const acc=S.total?clamp((S.accSum-S.hb*.5)/S.total,0,1):0;
 const miss=S.cnt.m+S.hb+S.decoyHit;
 const rank=S.dead?'敗':acc>=.985&&miss===0?'極':acc>=.95?'秀':acc>=.88?'優':acc>=.78?'良':acc>=.65?'可':'拙';
 return{acc,rank,miss,score:Math.round(S.score),maxc:S.maxc,cnt:{...S.cnt},full:miss===0&&!S.dead,boss:S.bossDown,bossBonus:S.bossBonus||0,avoided:S.avoided,early:S.early,late:S.late,ni:G.song.ni,title:G.song.title,dead:S.dead}}
