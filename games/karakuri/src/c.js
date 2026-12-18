// ============ 定義 ============
const IT={
 iore:{n:'鉄鉱',c:'#7d8fb0',k:'鉄'},core:{n:'銅鉱',c:'#d07a48',k:'銅'},stone:{n:'石',c:'#b0a48e',k:'石'},
 iplate:{n:'鉄板',c:'#d8e2f0',k:'鉄'},cplate:{n:'銅板',c:'#ffa870',k:'銅'},brick:{n:'煉瓦',c:'#c8563a',k:'瓦'},
 gear:{n:'歯車',c:'#a8b8cc',k:'歯'},wire:{n:'銅線',c:'#ffc060',k:'線'},circ:{n:'基板',c:'#58c078',k:'基'},
 mech:{n:'機構',c:'#f0d060',k:'機'},doll:{n:'絡繰人形',c:'#ff7a9a',k:'人'},
};
const SMELT={iore:'iplate',core:'cplate',stone:'brick'};
const REC={
 gear:{n:'歯車',in:{iplate:2},out:'gear',k:1,t:1},
 wire:{n:'銅線',in:{cplate:1},out:'wire',k:2,t:.6},
 circ:{n:'基板',in:{iplate:1,wire:3},out:'circ',k:1,t:1.2},
 mech:{n:'機構',in:{gear:2,circ:2},out:'mech',k:1,t:2.5},
 doll:{n:'絡繰人形',in:{mech:1,brick:3,gear:2},out:'doll',k:1,t:4},
};
const BLD={
 belt:{n:'ベルト',k:'帯',cost:{iplate:1},d:'品物を運ぶ。指でなぞって引く'},
 drill:{n:'採掘機',k:'掘',cost:{iplate:6,gear:2},d:'鉱石の上に置く。前へ鉱石を出す'},
 furn:{n:'炉',k:'炉',cost:{stone:5},d:'鉱石を焼いて板にする。前へ出す'},
 asm:{n:'組立機',k:'組',cost:{iplate:6,gear:4},d:'材料から部品を作る。前へ出す'},
};
const GOALS=[
 {it:'iplate',n:20,un:{bld:'asm',rec:['gear']},msg:'組立機と「歯車」の作り方'},
 {it:'gear',n:30,un:{rec:['wire','circ']},msg:'「銅線」と「基板」の作り方'},
 {it:'circ',n:30,un:{rec:['mech']},msg:'「機構」の作り方'},
 {it:'mech',n:12,un:{rec:['doll']},msg:'「絡繰人形」の作り方'},
 {it:'doll',n:10,un:{},msg:''},
];
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]],ARW=['▲','▶','▼','◀'];
const MW=44,MH=44,HX=20,HY=20;
// ============ 状態 ============
let state='title',seed=1,ore=null,occ=null,ents=[],stock={},goal=0,goalN=0,T=0,unBld=new Set(['belt','drill','furn']),unRec=new Set(),won=false,winT=0,made={},rateLog=[];
let onGoal=()=>{},onFloat=()=>{};
const idx=(x,y)=>y*MW+x,inMap=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
const occAt=(x,y)=>inMap(x,y)?occ[idx(x,y)]:null;
// ============ 土地 ============
function genMap(s){seed=s;const r=rng(s);ore=new Array(MW*MH).fill(null);
  const patch=(t,cx,cy,rad)=>{const R2=Math.ceil(rad)+1;for(let y=-R2;y<=R2;y++)for(let x=-R2;x<=R2;x++){const px=cx+x,py=cy+y;if(!inMap(px,py))continue;const d=Math.hypot(x*1.1,y)+(r()-.5)*1.1;if(d<=rad&&Math.abs(px-HX-1)>2.5||d<=rad&&Math.abs(py-HY-1)>2.5)ore[idx(px,py)]=t}};
  const place=(t,dmin,dmax,rad)=>{for(let k=0;k<50;k++){const a=r()*TAU,d=dmin+r()*(dmax-dmin),cx=Math.round(HX+1+Math.cos(a)*d),cy=Math.round(HY+1+Math.sin(a)*d);if(cx<rad+1||cy<rad+1||cx>MW-rad-2||cy>MH-rad-2)continue;
    let clash=false;const R3=Math.ceil(rad)+2;for(let y=-R3;y<=R3&&!clash;y++)for(let x=-R3;x<=R3;x++)if(inMap(cx+x,cy+y)&&ore[idx(cx+x,cy+y)]){clash=true;break}if(!clash){patch(t,cx,cy,rad);return}}};
  place('iore',5,6.5,2.6);place('stone',5,7,2.2);place('core',6.5,9,2.6);place('iore',12,18,3.2);place('core',13,19,3);place('stone',12,18,2.4);
  occ=new Array(MW*MH).fill(null);ents=[];const hub={t:'hub',x:HX,y:HY,w:3,d:0,id:0};ents.push(hub);for(let y=0;y<3;y++)for(let x=0;x<3;x++)occ[idx(HX+x,HY+y)]=hub}
function newGame(s){genMap(s);stock={iplate:60,gear:16,stone:20};goal=0;goalN=0;T=0;won=false;winT=0;made={};rateLog=[];unBld=new Set(['belt','drill','furn']);unRec=new Set();state='play'}
// ============ 置く・壊す ============
const canPay=c=>Object.entries(c).every(([k,v])=>(stock[k]||0)>=v);
function place(t,x,y,d,rec){if(!inMap(x,y)||!unBld.has(t))return'×';const o=occAt(x,y);
  if(o){if(o.t===t&&t==='belt'){o.d=d;return'rot'}return'×'}
  if(t==='drill'&&!ore[idx(x,y)])return'鉱石の上にだけ置ける';
  if(!canPay(BLD[t].cost))return'材料が足りない';for(const [k,v] of Object.entries(BLD[t].cost))stock[k]-=v;
  const e={t,x,y,d,w:1,items:t==='belt'?[]:null,buf:{},outQ:[],prog:0,rec:t==='asm'?(rec||[...unRec][0]||'gear'):null,work:0};occ[idx(x,y)]=e;ents.push(e);return'ok'}
function remove(x,y){const o=occAt(x,y);if(!o||o.t==='hub')return false;for(const [k,v] of Object.entries(BLD[o.t].cost))stock[k]=(stock[k]||0)+v;
  occ[idx(x,y)]=null;ents=ents.filter(e=>e!==o);return true}
// ============ 動き ============
const BS=2.1;// ベルトの速さ（マス/秒）
function accept(t,it){if(t.t==='hub'){deliver(it);return true}
  if(t.t==='furn'){if(!SMELT[it])return false;const k=Object.keys(t.buf).find(k=>t.buf[k]>0);if(k&&k!==it)return false;if((t.buf[it]||0)>=6)return false;t.buf[it]=(t.buf[it]||0)+1;return true}
  if(t.t==='asm'){const r=REC[t.rec];if(!r||!r.in[it])return false;if((t.buf[it]||0)>=r.in[it]*2)return false;t.buf[it]=(t.buf[it]||0)+1;return true}
  return false}
function tryPush(e,it){const [dx,dy]=DIRS[e.d],t=occAt(e.x+dx,e.y+dy);if(!t)return false;
  if(t.t==='belt'){if(t.d===(e.d+2)%4)return false;if(t.items.length&&t.items[0].p<.5)return false;t.items.unshift({it,p:0});return true}return accept(t,it)}
function deliver(it){stock[it]=(stock[it]||0)+1;made[it]=(made[it]||0)+1;rateLog.push([T,it]);sfx.got();
  const G=GOALS[goal];if(G&&it===G.it){goalN++;if(goalN>=G.n){for(const b of G.un.bld?[G.un.bld]:[])unBld.add(b);for(const r of G.un.rec||[])unRec.add(r);goal++;goalN=0;
      if(goal>=GOALS.length){won=true;winT=T;sfx.win();onGoal(true)}else{sfx.goal();onGoal(false,G)}}}}
function sim(dt){T+=dt;
  for(const e of ents){if(e.t==='belt'){const its=e.items;for(let i=its.length-1;i>=0;i--){const lim=i===its.length-1?1:its[i+1].p-.5;its[i].p=Math.min(its[i].p+BS*dt,lim)}
      if(its.length&&its[its.length-1].p>=1&&tryPush(e,its[its.length-1].it))its.pop()}
    else if(e.t==='drill'){if(!e.outQ.length){e.prog+=dt/1.5;e.work=1;if(e.prog>=1){e.prog=0;e.outQ.push(ore[idx(e.x,e.y)])}}else e.work=0;
      if(e.outQ.length&&tryPush(e,e.outQ[0]))e.outQ.shift()}
    else if(e.t==='furn'){const k=Object.keys(e.buf).find(k=>e.buf[k]>0);e.work=0;if(k&&e.outQ.length<4){e.work=1;e.prog+=dt/1.8;if(e.prog>=1){e.prog=0;e.buf[k]--;e.outQ.push(SMELT[k])}}
      if(e.outQ.length&&tryPush(e,e.outQ[0]))e.outQ.shift()}
    else if(e.t==='asm'){const r=REC[e.rec];e.work=0;if(r&&e.outQ.length<4&&Object.entries(r.in).every(([k,v])=>(e.buf[k]||0)>=v)){e.work=1;e.prog+=dt/r.t;if(e.prog>=1){e.prog=0;for(const [k,v] of Object.entries(r.in))e.buf[k]-=v;for(let i=0;i<r.k;i++)e.outQ.push(r.out)}}
      if(e.outQ.length&&tryPush(e,e.outQ[0]))e.outQ.shift()}}
  while(rateLog.length&&rateLog[0][0]<T-60)rateLog.shift()}
function setRec(e,r){if(e.rec===r)return;for(const [k,v] of Object.entries(e.buf))if(v>0)stock[k]=(stock[k]||0)+v;e.buf={};e.prog=0;e.rec=r}
// ============ 保存 ============
function saveGame(){if(state!=='play'&&state!=='won')return;try{localStorage.setItem('karakuri_save',JSON.stringify({seed,stock,goal,goalN,T,won,winT,made,unBld:[...unBld],unRec:[...unRec],e:ents.filter(e=>e.t!=='hub').map(e=>[e.t,e.x,e.y,e.d,e.rec||0])}))}catch(e){}}
function loadGame(){let s;try{s=JSON.parse(localStorage.getItem('karakuri_save')||'null')}catch(e){}if(!s)return false;genMap(s.seed);stock=s.stock;goal=s.goal;goalN=s.goalN;T=s.T;won=s.won;winT=s.winT||0;made=s.made||{};unBld=new Set(s.unBld);unRec=new Set(s.unRec);rateLog=[];
  for(const [t,x,y,d,rec] of s.e){const e={t,x,y,d,w:1,items:t==='belt'?[]:null,buf:{},outQ:[],prog:0,rec:rec||null,work:0};occ[idx(x,y)]=e;ents.push(e)}state='play';return true}
