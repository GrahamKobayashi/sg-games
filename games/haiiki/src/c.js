/* ================= 地図・世界 ================= */
const CT={FLOOR:0,INDOOR:1,WALL:2,BRICK:3,WOOD:4,GLASS:5,CRATE:6,SAND:7,CONT:8,CAR:9,BARREL:10,WATER:11,PILLAR:12,RUBBLE:13,DEPLOY:14,TREE:15,VEND:16,FENCE:17,TRAIN:18,DESK:19,PLANT:20,WRECK:21,LOOT:22,BUSH:23,SWITCH:24};
// solid=移動不可 los=視線を遮る bul:0通す 1止める 2低い遮蔽 3ガラス hp:0=壊れない h:高さ
const CP=[];
(function(){const d=(t,solid,los,bul,hp,h,ex)=>CP[t]={solid,los,bul,hp,h,ex:ex||0};
d(0,0,0,0,0,0);d(1,0,0,0,0,0);d(2,1,1,1,0,2.3);d(3,1,1,1,300,2.3);d(4,1,1,1,120,2.3);d(5,1,0,3,1,2.3);d(6,1,0,2,140,1);d(7,1,0,2,420,.9);
d(8,1,1,1,0,2.7);d(9,1,0,2,360,1.3,2);d(10,1,0,2,30,1,1);d(11,1,0,0,0,0);d(12,1,1,1,0,2.9);d(13,0,0,0,0,0);d(14,1,0,2,320,1.05);
d(15,1,0,2,0,3);d(16,1,1,1,220,1.9);d(17,1,0,0,0,1.6);d(18,1,1,1,0,2.9);d(19,1,0,2,150,.85);d(20,1,0,2,220,.8);d(21,1,0,2,0,.8);d(22,1,0,2,0,.9);d(23,0,1,0,0,.9);d(24,1,1,1,0,2.3)})();
const CHARMAP={'.':0,',':1,'#':2,'B':3,'W':4,'G':5,'c':6,'s':7,'C':8,'k':9,'b':10,'~':11,'I':12,'T':15,'v':16,'f':17,'R':18,'d':19,'p':20,'A':0,'E':0,'L':0,'o':1,'h':0,'N':3,'1':0,'2':0,'3':0,'4':0,'5':0,'6':0,'x':22,'j':22,'m':22,'w':22,'$':22,'J':22,'q':22,'u':23,'!':24,'P':0,'Q':0,'Y':0,'K':0};

const THEMES={
dusk:{name:'夕暮れ',sub:'DUSK / 17:40',sun:V.nm([-.7,.45,.3]),sunC:[1.3,.85,.55],sky:[.42,.36,.44],gnd:[.2,.15,.12],fog:[.55,.42,.36],fogD:.008,wet:0,
  clear:[.55,.42,.36],out:'#827a70',in:'#9a8a76',wall:'#948e85',brick:'#86503b',wood:'#73553a',cont:['#8e3326','#24537c','#2f6c47','#a8772c','#5d6168'],car:['#9fa3a8','#6c3e2e','#3d4a5c','#b39a5a'],
  lamp:[1.2,.85,.5],lampR:9,inL:[1.2,.9,.6],neon:['#ffb04e','#ff5f7a'],leaves:1,trees:'#4d5a2a',bush:'#566b2c',grass:'#6b6a3a',dirt:'#7a6248',asph:'#4c4844',grav:'#8a8378',train:['#3d6b5c','#a8532f','#6b7a86']},
night:{name:'雨の夜',sub:'NIGHT / 23:40',sun:V.nm([-.45,.8,-.35]),sunC:[.36,.42,.62],sky:[.22,.27,.38],gnd:[.08,.09,.12],fog:[.04,.055,.08],fogD:.012,wet:1,
  clear:[.03,.04,.06],out:'#2b2e35',in:'#4b4945',wall:'#6d7076',brick:'#7a4232',wood:'#6e4c2f',cont:['#8e3326','#24537c','#2f6c47','#a8772c','#5d6168'],car:['#b8bcc2','#2c3e63','#7c1f1f','#d0a637'],
  lamp:[1.25,.72,.36],lampR:10,inL:[1,.86,.62],neon:['#ff5fa2','#4ee8ff'],rain:1,trees:'#22332a',bush:'#26392a',grass:'#25302a',dirt:'#3a3128',asph:'#1f2126',grav:'#3c3d40',train:['#3b5f6a','#5a3a32']},
fog:{name:'朝霧',sub:'MORNING FOG / 05:50',sun:V.nm([.5,.7,.45]),sunC:[.9,.92,.95],sky:[.55,.6,.66],gnd:[.3,.32,.33],fog:[.66,.7,.74],fogD:.022,wet:.4,
  clear:[.66,.7,.74],out:'#8a8e90',in:'#a8a49a',wall:'#a6a8a8',brick:'#80564a',wood:'#6f5a46',cont:['#9a4a36','#3c6488','#47704f','#9c8040'],car:['#c8ccd0','#4a5a6a','#8a3a32'],
  lamp:[1,.95,.85],lampR:8,inL:[1,.95,.85],neon:['#7ad8ff'],trees:'#3a5240',bush:'#46603e',grass:'#5d6b52',dirt:'#6f6656',asph:'#5d6064',grav:'#8d8e8a',train:['#556b70','#7a5a48']}
};
const MAPKEYS=['dusk','night','fog'];

const W={w:96,h:80,loot:[],lootAt:null,flr:null,ex:{},spP:[],spQ:[],spY:[],bossAt:null,sw:null,t:null,hp:null,grp:null,gh:[],v:null,chunks:[],lights:[],spawns:[[],[]],zones:[],meds:[],key:'',th:null,smokes:[],decals:[],rub:null};
const CH=8;
function cidx(x,z){return z*W.w+x}
function cellT(x,z){return(x<0||z<0||x>=W.w||z>=W.h)?CT.WALL:W.t[z*W.w+x]}
function solidAt(x,z){return CP[cellT(x,z)].solid}
function losAt(x,z){return CP[cellT(x,z)].los}
/* ----- 高さ: 2階の床・階段 ----- */
const UPY=3,SLAB=.16,STEP=.62;
function upAt(x,z){return(x<0||z<0||x>=W.w||z>=W.h)?0:W.up[z*W.w+x]}
function stairY(x,z,ri){const r=W.stairs[ri],x0=r[0],z0=r[1],dx=r[2],dz=r[3],n=r[4];const al=dx>0?x-x0:dx<0?x0+1-x:dz>0?z-z0:z0+1-z;return clamp(al/n,0,1)*UPY}
// 高さ y にいる者が (cx,cz) に立てるならその床の高さ、立てないなら null（qx,qz は階段の高さを測る点）
function cellSurf(cx,cz,y,qx,qz){if(cx<0||cz<0||cx>=W.w||cz>=W.h)return null;const i=cz*W.w+cx,ri=W.stI[i];
  if(ri>=0){const sy=stairY(qx===undefined?cx+.5:qx,qz===undefined?cz+.5:qz,ri);return Math.abs(sy-y)<=STEP?sy:null}
  if(y<UPY-STEP){return !CP[W.t[i]].solid&&y<=STEP?0:null}
  return W.up[i]===1?UPY:null}
// 地上の壁の高さ（2階の下は床板まで伸ばす）
function groundH(i){const h=CP[W.t[i]].h;return W.up[i]&&h>=1.5?UPY-SLAB:h}
// 光線が (cx,cz) を y0〜y1 の高さで通るとき: 0 通る 1 止まる 2 低い遮蔽 3 ガラス 4 木
function cellHit(cx,cz,y0,y1,sight){if(cx<0||cz<0||cx>=W.w||cz>=W.h)return 1;const i=cz*W.w+cx;const lo=Math.min(y0,y1),hi=Math.max(y0,y1);
  const ri=W.stI[i];if(ri>=0){if(lo<stairY(cx+.5,cz+.5,ri)-.1)return 1}
  const t=W.t[i],P=CP[t];
  if(P.solid&&t!==CT.WATER&&lo<groundH(i)){if(t===CT.TREE)return sight?0:4;if(P.bul===3)return sight?0:3;if(P.bul===1)return 1;if(P.bul===2)return sight?(P.los||lo<P.h-.15?1:0):2;if(sight&&P.los)return 1}
  if(t===CT.BUSH&&sight&&lo<1.05)return 1;
  const u=W.up[i];if(u){if(hi>UPY-SLAB&&lo<UPY)return 1;
    if(u===2&&hi>UPY&&lo<UPY+2.3)return 1;if(u===3&&hi>UPY&&(lo<UPY+.95||hi>UPY+2.1)&&lo<UPY+2.3)return 1;if((u===4||u===5)&&hi>UPY&&lo<UPY+.95)return sight?1:2}
  return 0}
/* ----- 3Dの光線: 横方向のDDAで区切り、各マスで高さを見る ----- */
function trace3(x0,y0,z0,dx,dy,dz,maxD,cb){const hl=Math.hypot(dx,dz);
  if(hl<1e-4){return maxD}
  const ux=dx/hl,uz=dz/hl;let cx=Math.floor(x0),cz=Math.floor(z0);const sx=ux>0?1:-1,sz=uz>0?1:-1;
  const tdx=ux!==0?Math.abs(1/ux):1e9,tdz=uz!==0?Math.abs(1/uz):1e9;
  let tmx=ux!==0?(ux>0?cx+1-x0:x0-cx)*tdx:1e9,tmz=uz!==0?(uz>0?cz+1-z0:z0-cz)*tdz:1e9,t=0;const mh=maxD*hl;
  for(let g=0;g<260&&t<=mh;g++){const tn=Math.min(tmx,tmz,mh);if(cb(cx,cz,t/hl,tn/hl))return t/hl;if(tmx<tmz){cx+=sx;t=tmx;tmx+=tdx}else{cz+=sz;t=tmz;tmz+=tdz}}
  return maxD}
// 3Dの視線が通るか
function los3(x0,y0,z0,x1,y1,z1,noSmoke){const dx=x1-x0,dy=y1-y0,dz=z1-z0,d=Math.hypot(dx,dy,dz);if(d<.01)return true;const ux=dx/d,uy=dy/d,uz=dz/d;
  const ex=Math.floor(x1),ez=Math.floor(z1),sx=Math.floor(x0),sz=Math.floor(z0);let ok=true;
  trace3(x0,y0,z0,ux,uy,uz,d,(cx,cz,ta,tb)=>{if(cx===ex&&cz===ez&&tb>=d-.01)return true;const ya=y0+uy*ta,yb=y0+uy*Math.min(tb,d);if(cellHit(cx,cz,ya,yb,true)===1&&!(cx===sx&&cz===sz)){ok=false;return true}return false});
  if(ok&&!noSmoke&&W.smokes.length&&smokeBlock(x0,z0,ux,uz,Math.hypot(dx,dz))<Math.hypot(dx,dz)-.3)ok=false;return ok}

function buildWorld(key,mid){const MS_=mid==='tani'?MAP2:{up:UPSRC,stairs:STAIRS,src:MAPSRC,floor:FLOORSRC};W.mid=mid||'port';W.stairs=MS_.stairs;
  W.key='haiiki';W.tk=key;W.th=THEMES[key];const rows=MS_.src.split('\n'),frows=MS_.floor.split('\n'),H=rows.length,Wd=rows[0].length;W.w=Wd;W.h=H;
  W.t=new Uint8Array(Wd*H);W.hp=new Float32Array(Wd*H);W.grp=new Int16Array(Wd*H).fill(-1);W.v=new Float32Array(Wd*H);W.rub=new Uint8Array(Wd*H);W.gh=[];
  W.flr=new Uint8Array(Wd*H);W.lootAt=new Int16Array(Wd*H).fill(-1);W.loot=[];W.ex={};W.spP=[];W.spQ=[];W.spY=[];W.bossAt=null;W.sw=null;W.seen=new Uint8Array(Wd*H);
  W.lootUp={};W.up=new Uint8Array(Wd*H);W.stI=new Int8Array(Wd*H).fill(-1);W.upLights=[];
  W.lights=[];W.spawns=[[],[]];W.zones=[];W.meds=[];W.smokes=[];W.decals=[];W.neonSide=new Int8Array(Wd*H).fill(-1);W.lampAt=new Uint8Array(Wd*H);
  const FL={c:0,a:1,g:2,d:3,s:4};
  const urows=MS_.up.split('\n'),UPC={'=':1,'#':2,'G':3,'h':4};
  W.stairs.forEach((r,ri)=>{const[x0,z0,dx,dz,n,w]=r;for(let k=0;k<n;k++)for(let j=0;j<w;j++){const x=x0+dx*k+(dz?j:0),z=z0+dz*k+(dx?j:0);W.stI[z*Wd+x]=ri}});
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const c=rows[z][x],i=cidx(x,z),t=CHARMAP[c]===undefined?0:CHARMAP[c];W.t[i]=t;W.hp[i]=CP[t].hp;W.v[i]=hash2(x,z,7);W.flr[i]=FL[frows[z][x]]||0;
    if(c==='P')W.spP.push([x+.5,z+.5]);if(c==='Q')W.spQ.push([x+.5,z+.5]);if(c==='Y')W.spY.push([x+.5,z+.5]);if(c==='K')W.bossAt=[x+.5,z+.5];
    if('123456'.includes(c))W.ex[c]={x:x+.5,z:z+.5};
    if(t===CT.LOOT){W.lootAt[i]=W.loot.length;W.loot.push({x:x+.5,z:z+.5,cx:x,cz:z,kind:c,g:null,searched:false})}
    if(t===CT.SWITCH)W.sw={x,z,on:false};
    if(c==='L'){W.lampAt[i]=1;W.lights.push({x:x+.5,y:4,z:z+.5,r:W.th.lampR,c:W.th.lamp})}
    if(c==='o')W.lights.push({x:x+.5,y:2.5,z:z+.5,r:7,c:W.th.inL});
    if(c==='N')W.neonSide[i]=0;
    const uc=urows[z][x];if(uc!=='.'){W.up[i]=UPC[uc]||5;if(W.up[i]===5){W.lootAt[i]=-1;W.lootUp=W.lootUp||{};W.lootUp[i]=W.loot.length;W.loot.push({x:x+.5,z:z+.5,cx:x,cz:z,kind:uc,g:null,searched:false,lv:1,y:UPY})}}}
  // 2階の明かり
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const i=cidx(x,z);if(W.up[i]===1&&(x%6===2)&&(z%4===1)&&W.t[i]===CT.INDOOR){W.lights.push({x:x+.5,y:UPY+2.4,z:z+.5,r:7,c:W.th.inL,up:1})}}
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const i=cidx(x,z),t=W.t[i];if(t===CT.FLOOR||t===CT.INDOOR)continue;let n=0;
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(cellT(x+dx,z+dz)===CT.INDOOR)n++;if(n>=2||(t!==CT.WALL&&t!==CT.BRICK&&t!==CT.WOOD&&t!==CT.GLASS&&n>=1))W.rub[i]|=2}
  // 隣接する車・コンテナ・列車をまとめる
  const seen=new Uint8Array(Wd*H);
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const i=cidx(x,z),t=W.t[i];if(seen[i]||![CT.CAR,CT.CONT,CT.TRAIN].includes(t))continue;
    const cells=[],st=[[x,z]];seen[i]=1;while(st.length){const[a,b]=st.pop();cells.push([a,b]);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,nz=b+dz;if(nx<0||nz<0||nx>=Wd||nz>=H)continue;const j=cidx(nx,nz);if(!seen[j]&&W.t[j]===t){seen[j]=1;st.push([nx,nz])}}}
    const id=W.gh.length;let x0=999,x1=-1,z0=999,z1=-1;cells.forEach(([a,b])=>{W.grp[cidx(a,b)]=id;x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b)});
    W.gh.push({t,hp:t===CT.CAR?CP[CT.CAR].hp:0,cells,x0,x1,z0,z1,col:hash2(x,z,3)})}
  // ネオン看板の向き（床に面した側）と光
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const i=cidx(x,z);if(W.neonSide[i]<0)continue;
    const dirs=[[0,1],[0,-1],[1,0],[-1,0]];let best=-1;for(let k=0;k<4;k++){const tt=cellT(x+dirs[k][0],z+dirs[k][1]);if(tt===CT.FLOOR){best=k;break}if(tt===CT.INDOOR&&best<0)best=k}
    if(best<0)best=0;W.neonSide[i]=best;const nc=W.th.neon[Math.floor(hash2(x,z,11)*W.th.neon.length)];W.neonCol=W.neonCol||{};W.neonCol[i]=nc;
    W.lights.push({x:x+.5+dirs[best][0]*1.1,y:1.9,z:z+.5+dirs[best][1]*1.1,r:6.5,c:scc(hex(nc),1.5)})}
  // 自動販売機の光
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++)if(W.t[cidx(x,z)]===CT.VEND)W.lights.push({x:x+.5,y:1.4,z:z+.5,r:4.5,c:[.7,.9,1.1],vend:cidx(x,z)});
  W.chunks=[];for(let cz=0;cz<Math.ceil(H/CH);cz++)for(let cx=0;cx<Math.ceil(Wd/CH);cx++)W.chunks.push({cx,cz,m:null,dirty:true});
  buildBase();
}
function markDirty(x,z){const ci=Math.floor(z/CH)*Math.ceil(W.w/CH)+Math.floor(x/CH);if(W.chunks[ci])W.chunks[ci].dirty=true;
  // 隣接チャンク（境界の面のため）
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=W.w||nz>=W.h)continue;const cj=Math.floor(nz/CH)*Math.ceil(W.w/CH)+Math.floor(nx/CH);if(cj!==ci&&W.chunks[cj])W.chunks[cj].dirty=true}}

/* ----- 静的な外周（地図の外の地面・水面・遠景） ----- */
let BASE=null;
function buildBase(){
  if(!GLOK)return;const m=new Mesh(),th=W.th,o=hex(th.out);
  const far=60;const c=scc(o,.7);
  m.flat(-far,-far,W.w+far,0,-.02,c);m.flat(-far,W.h,W.w+far,W.h+far,-.02,c);m.flat(-far,0,0,W.h,-.02,c);m.flat(W.w,0,W.w+far,W.h,-.02,c);
  // 外壁（地図の縁に低い塀）
  const wc=scc(hex(th.wall),.8);
  m.box(W.w/2,.35,-.25,W.w+1,.7,.5,wc);m.box(W.w/2,.35,W.h+.25,W.w+1,.7,.5,wc);m.box(-.25,.35,W.h/2,.5,.7,W.h,wc);m.box(W.w+.25,.35,W.h/2,.5,.7,W.h,wc);
  // 南と東は海、北と西は林
  const wa=[.03,.07,.1,.7],sea=MAPDEF[W.mid].sea;if(sea){m.flat(-far,W.h-4,W.w+far,W.h+far,-.5,wa);m.flat(W.w-6,-far,W.w+far,W.h+far,-.5,wa)}else{m.flat(38,-far,W.w+far,6,-.5,wa)}
  for(let i=0;i<(sea?120:260);i++){const R=mulberry(i*31+5);let x,z;const q=R();if(sea){if(q<.6){x=R()*(W.w+20)-20;z=-2-R()*18}else{x=-2-R()*18;z=R()*W.h}}else{if(q<.15){x=R()*40-20;z=-2-R()*18}else if(q<.45){x=-2-R()*18;z=R()*W.h}else if(q<.7){x=W.w+2+R()*18;z=R()*W.h}else{x=R()*(W.w+40)-20;z=W.h+2+R()*18}}
    m.cyl(x,0,z,.2,1.4,5,hex('#4a3828'));m.blob(x,2.3,z,1+R()*.6,.8,scc(hex(th.trees),.8+R()*.3))}
  BASE=upload(m.a);
}

/* ----- 床の陰り（壁際を暗く） ----- */
function aoAt(x,z){let n=0;for(const[dx,dz]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const P=CP[cellT(x+dx,z+dz)];if(P.solid&&P.h>.5&&cellT(x+dx,z+dz)!==CT.WATER&&cellT(x+dx,z+dz)!==CT.FENCE)n+=P.h>1.5?1:.6}return 1-Math.min(n,2)*.2}
function floorAO(m,x,z,c,al){m.flatC(x,z,x+1,z+1,0,scc(c,aoAt(x,z)),scc(c,aoAt(x+1,z)),scc(c,aoAt(x+1,z+1)),scc(c,aoAt(x,z+1)),al)}
/* ----- 漁れる入れ物の形 ----- */
function lootGeom(m,x,z,X,Z,v){const L=W.loot[m.oy?W.lootUp[cidx(x,z)]:W.lootAt[cidx(x,z)]];if(!L)return;const k=L.kind,dim=L.searched?.72:1;
  const face=[[0,1],[0,-1],[1,0],[-1,0]].find(([a,b])=>m.oy?upAt(x+a,z+b)===1:!CP[cellT(x+a,z+b)].solid)||[0,1],ry=Math.atan2(face[0],face[1]);
  if(k==='x'){const c=scc(hex('#8a6a3e'),dim);m.box(X,.36,Z,.86,.72,.7,c,v*.3,scc(c,1.15));m.box(X,.73,Z,.9,.06,.74,scc(c,.75),v*.3);m.box(X,.4,Z,.9,.06,.74,scc(c,.7),v*.3)}
  else if(k==='j'){const c=scc(hex('#6e6458'),dim);m.box(X,.6,Z,.9,1.2,.6,c,ry,scc(c,1.1));for(const y of[.35,.75])m.box(X+face[0]*.31,y,Z+face[1]*.31,face[0]?.02:.8,.04,face[0]?.8:.02,[.85,.75,.4],ry)}
  else if(k==='m'){const c=scc(hex('#e6e8ea'),dim);m.box(X,.6,Z,.84,1.2,.55,c,ry,scc(c,1.05));m.box(X+face[0]*.29,.85,Z+face[1]*.29,face[0]?.02:.3,.08,face[0]?.3:.02,[.9,.15,.15,.15],ry);m.box(X+face[0]*.29,.85,Z+face[1]*.29,face[0]?.02:.08,.3,face[0]?.08:.02,[.9,.15,.15,.15],ry)}
  else if(k==='w'){const c=scc(hex('#4f5a3a'),dim);m.box(X,.25,Z,.95,.5,.55,c,ry+Math.PI/2,scc(c,1.1));m.box(X,.51,Z,.6,.04,.12,[.85,.75,.3],ry+Math.PI/2)}
  else if(k==='$'){const c=scc(hex('#3a3e44'),dim);m.box(X,.45,Z,.75,.9,.7,c,ry,scc(c,1.2),.8);m.cyl(X+face[0]*.36,.55,Z+face[1]*.36,.09,.03,8,[.9,.8,.4,.75])}
  else if(k==='J'){const R=mulberry(x*31+z);for(let n=0;n<6;n++){const s=.18+R()*.25;m.box(X+(R()-.5)*.6,s/2+R()*.2,Z+(R()-.5)*.6,s,s,s*1.2,scc(mixc(hex('#6a5d50'),hex('#4a5560'),R()),dim),R()*3)}}
  else if(k==='q'){const c=scc(hex('#3d4a5a'),dim);m.box(X,.18,Z,.75,.34,.38,c,v*2,scc(c,1.2));m.box(X,.37,Z,.3,.05,.06,[.2,.2,.2],v*2)}
}
/* ----- 1マスの形 ----- */
function cellGeom(m,x,z){
  const i=cidx(x,z),t=W.t[i],th=W.th,v=W.v[i],X=x+.5,Z=z+.5,P=CP[t];
  const outC=hex(th.out),inC=hex(th.in);
  // 床
  const floorAt=(tt)=>{
    if(tt===CT.INDOOR||tt===CT.DESK||tt===CT.LOOT&&(W.rub[i]&2)){const k=((x+z)&1)?1:.93;floorAO(m,x,z,scc(inC,k*(.97+v*.06)),W.key==='lab'?.85:.95);return}
    const fk=W.flr[i];let c,al=1;
    if(fk===1){c=scc(hex(th.asph),.92+v*.1)}
    else if(fk===2){c=mixc(scc(hex(th.grass),.9),scc(hex(th.dirt),.95),vnoise(x*.35,z*.35,3)*.6)}
    else if(fk===3){c=scc(hex(th.dirt),.9+v*.15)}
    else if(fk===4){c=mixc(hex(th.grav),scc(hex(th.dirt),1.05),vnoise(x*.5,z*.5,5)*.5)}
    else{c=scc(outC,.92+v*.12);if(hash2(x,z,21)<.1)c=scc(outC,.82)}
    floorAO(m,x,z,c,al);
  };
  if(t!==CT.WATER)floorAt(t===CT.RUBBLE||t===CT.CAR||t===CT.WRECK||t===CT.BARREL||t===CT.CRATE||t===CT.SAND||t===CT.DEPLOY||t===CT.TREE||t===CT.PLANT||t===CT.FENCE||t===CT.BUSH||t===CT.LOOT?((W.rub[i]&2)?CT.INDOOR:CT.FLOOR):t);
  if(W.lampAt[i]){const pc=hex('#3a3d42');m.cyl(X-.3,0,Z-.3,.07,4.1,5,pc);m.box(X-.05,4.1,Z-.05,.7,.1,.12,pc,Math.PI/4);m.box(X+.15,4.0,Z+.15,.35,.12,.25,[...scc(th.lamp,.9),.0],Math.PI/4)}
  const sideOpen=(dx,dz)=>{const tt=cellT(x+dx,z+dz);return !CP[tt].los||CP[tt].h<1.5};
  switch(t){
  case CT.WATER:{m.flat(x,z,x+1,z+1,-.5,[.04,.09,.13],.62);
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const tt=cellT(x+dx,z+dz);if(tt!==CT.WATER&&x+dx>=0&&x+dx<W.w&&z+dz>=0&&z+dz<W.h){
      const a=dx?[x+(dx>0?1:0),z]:[x,z+(dz>0?1:0)],b=dx?[a[0],z+1]:[x+1,a[1]];m.quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],-.5,b[1]],[a[0],-.5,a[1]],[.28,.28,.3],[X,0,Z])}}break}
  case CT.WALL:case CT.BRICK:case CT.WOOD:{
    const dmg=P.hp?W.hp[i]/P.hp:1,hh=W.up[i]?UPY-SLAB:dmg<.5?1.7:2.3;let c=hex(t===CT.WALL?th.wall:t===CT.BRICK?th.brick:th.wood);c=scc(c,(.9+v*.15)*(dmg<.5?.75:1));
    if(t===CT.BRICK){for(let k=0;k<4;k++){const h0=k*hh/4;m.box(X,h0+hh/8,Z,1,hh/4-.03,1,scc(c,.94+((k+x+z)&1)*.08),0,scc(c,1.25),1,k>0)}
      if(dmg<.5)m.box(X+.2,hh+.15,Z-.1,.5,.3,.6,c)}
    else if(t===CT.WOOD){for(let k=0;k<3;k++){const along=sideOpen(0,1)||sideOpen(0,-1);const o=-.33+k*.33;m.box(along?X+o:X,hh/2,along?Z:Z+o,along?.32:1,hh,along?1:.32,scc(c,.9+hash2(x,z,k)*.2),0,scc(c,1.2),1,1)}}
    else{m.box(X,hh/2,Z,1,hh,1,c,0,scc(c,1.18),1,1);m.box(X,hh+.04,Z,1.02,.08,1.02,scc(c,1.3),0,0,1,1)}
    if(W.neonSide[i]>=0){const d=[[0,1],[0,-1],[1,0],[-1,0]][W.neonSide[i]],nc=hex(W.neonCol[i]);
      m.box(X+d[0]*.53,1.6,Z+d[1]*.53,d[0]?.06:.8,.55,d[0]?.8:.06,[...nc,.05]);m.box(X+d[0]*.51,1.6,Z+d[1]*.51,d[0]?.03:.92,.68,d[0]?.92:.03,[.08,.08,.1])}
    break}
  case CT.GLASS:{const wc=hex(th.wall),along=!(CP[cellT(x-1,z)].los&&CP[cellT(x+1,z)].los)?false:true;
    const ax=along||cellT(x-1,z)===CT.GLASS||cellT(x+1,z)===CT.GLASS||(!CP[cellT(x,z-1)].solid&&!CP[cellT(x,z+1)].solid);
    m.box(X,.4,Z,ax?1:.5,.8,ax?.5:1,scc(wc,.9),0,0,1,1);m.box(X,2.2,Z,ax?1:.5,.2,ax?.5:1,scc(wc,.95),0,0,1,1);
    m.box(X,1.45,Z,ax?1:.1,1.3,ax?.1:1,[.5,.72,.86],0,0,.62,1);if(W.up[i])m.box(X,(2.3+UPY-SLAB)/2,Z,ax?1:.5,UPY-SLAB-2.3,ax?.5:1,scc(wc,.9),0,0,1,1);break}
  case CT.CRATE:{const c=W.key==='lab'?hex('#6c7c8a'):hex('#8a6a3e'),cc=scc(c,.7);const h=.95-(W.hp[i]<70?.25:0);
    m.box(X,h/2,Z,.92,h,.92,scc(c,.95+v*.1),v*.2,scc(c,1.15),1,1);m.box(X,h+.01,Z,.94,.04,.14,cc,v*.2+.78);m.box(X,h+.01,Z,.94,.04,.14,cc,v*.2-.78);break}
  case CT.SAND:{const c=W.key==='lab'?hex('#d9dfe6'):hex('#8d7d5a');for(let k=0;k<3;k++)for(let j=0;j<2;j++){const sx=sideOpen(1,0)&&sideOpen(-1,0)&&!(sideOpen(0,1)&&sideOpen(0,-1));
      const o=-.25+j*.5+(k&1)*.12;m.box(sx?X:X+o,.15+k*.29,sx?Z+o:Z,sx?.95:.48,.28,sx?.48:.95,scc(c,.9+hash2(x+k,z+j,5)*.18),0,0,1,k>0)}break}
  case CT.CONT:{const gi=W.grp[i],gr=W.gh[gi],cs=th.cont,c=hex(cs[Math.floor(gr.col*cs.length)]);m.box(X,1.35,Z,1,2.7,1,scc(c,.95),0,scc(c,1.15),1,1);
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(cellT(x+dx,z+dz)!==CT.CONT)for(let k=0;k<3;k++){const o=-.33+k*.33;m.box(X+dx*.51+(dz?o:0),1.35,Z+dz*.51+(dx?o:0),dx?.04:.07,2.6,dz?.04:.07,scc(c,.75))}
    break}
  case CT.TRAIN:{const gi=W.grp[i],gr=W.gh[gi],tc=Array.isArray(th.train)?th.train:[th.train],c=hex(tc[Math.floor(gr.col*tc.length)]);
    m.box(X,.25,Z,1,.5,.9,[.12,.11,.1],0,0,1,1);m.box(X,1.65,Z,1,2.3,.95,scc(c,.95),0,0,1,1);m.box(X,2.85,Z,1,.2,.8,scc(hex('#7a7570'),1),0,0,1,1);
    if((x-gr.x0)%3!==1||true){if(cellT(x,z-1)!==CT.TRAIN)m.box(X,1.95,Z-.48,.7,.6,.04,[.12,.16,.2],0,0,.7,1);if(cellT(x,z+1)!==CT.TRAIN)m.box(X,1.95,Z+.48,.7,.6,.04,[.12,.16,.2],0,0,.7,1)}
    if(cellT(x-1,z)!==CT.TRAIN||cellT(x+1,z)!==CT.TRAIN)m.box(X,1.2,Z,1.02,.12,.97,scc(c,.6),0,0,1,1);
    m.box(X,2.04,Z,1.01,.05,.96,[.9,.8,.5],0,0,1,1);break}
  case CT.CAR:{const gi=W.grp[i],gr=W.gh[gi];if(gr.cells[0][0]!==x||gr.cells[0][1]!==z)break;
    const hor=gr.x1>gr.x0,cx=(gr.x0+gr.x1+1)/2,cz=(gr.z0+gr.z1+1)/2,ry=hor?0:Math.PI/2,cs=th.car,c=hex(cs[Math.floor(gr.col*cs.length)]);
    m.box(cx,.42,cz,1.95,.55,.95,scc(c,.95),ry,scc(c,1.1),.8);m.box(cx-(hor?.12:0),.92,cz-(hor?0:.12),1.05,.42,.84,[.1,.12,.15],ry,0,.7);
    for(const[a,b]of[[-.62,-.45],[.62,-.45],[-.62,.45],[.62,.45]])m.box(cx+(hor?a:b),.2,cz+(hor?b:a),.34,.36,.14,[.06,.06,.07],ry);
    m.box(cx+(hor?.98:0),.45,cz+(hor?0:.98),.04,.12,.7,[1,.95,.7,.1],ry);break}
  case CT.WRECK:{const c=[.13,.12,.12];m.box(X,.35,Z,.95,.6,.9,c,v,scc(c,1.3));break}
  case CT.BARREL:{m.cyl(X,0,Z,.36,.95,9,hex('#b8321f'),hex('#8a2516'),.85);m.cyl(X,.55,Z,.37,.1,9,hex('#e2b337'));break}
  case CT.PILLAR:{const c=hex(th.wall);m.box(X,1.45,Z,.72,2.9,.72,scc(c,.95),0,scc(c,1.1),1,1);m.box(X,.12,Z,.9,.24,.9,scc(c,.8),0,0,1,1);break}
  case CT.TREE:{m.cyl(X,0,Z,.18,1.4,6,hex('#4a3828'));if(W.key==='lab'){m.cone(X,1,Z,1,2,8,hex(th.trees));m.cone(X,2.2,Z,.7,1.5,8,hex('#2b4c38'));m.cone(X,3.2,Z,.38,.9,8,hex('#eef3f7'))}
    else m.blob(X,2.5,Z,.82,.7,scc(hex(th.trees),.85+v*.3));break}
  case CT.BUSH:{const bc=hex(th.bush);m.blob(X+(v-.5)*.2,.45,Z,.62,.75,scc(bc,.85+v*.3));m.blob(X+.25,.6,Z-.2,.4,.8,scc(bc,1.1));m.blob(X-.25,.5,Z+.2,.42,.8,scc(bc,.8));break}
  case CT.SWITCH:{const c=hex(th.wall);m.box(X,1.15,Z,1,2.3,1,scc(c,.9),0,scc(c,1.1),1,1);const d=[[0,1],[0,-1],[1,0],[-1,0]].find(([a,b])=>!CP[cellT(x+a,z+b)].solid)||[0,1];
    m.box(X+d[0]*.52,1.2,Z+d[1]*.52,d[0]?.08:.6,.8,d[0]?.6:.08,hex('#5a6470'));m.box(X+d[0]*.57,1.45,Z+d[1]*.57,d[0]?.04:.12,.12,d[0]?.12:.04,W.sw&&W.sw.on?[.3,1,.4,.05]:[1,.25,.15,.05]);break}
  case CT.LOOT:{lootGeom(m,x,z,X,Z,v);break}
  case CT.VEND:{const nc=hex(['#e8e8ea','#c9302c','#2c5fa8'][Math.floor(v*3)]),d=[[0,1],[0,-1],[1,0],[-1,0]].find(([a,b])=>!CP[cellT(x+a,z+b)].solid)||[0,1];
    m.box(X,.95,Z,.85,1.9,.8,nc,0,scc(nc,1.1));m.box(X+d[0]*.41,1.15,Z+d[1]*.41,d[0]?.04:.66,1.1,d[0]?.66:.04,[.75,.92,1,.12]);break}
  case CT.FENCE:{const pc=hex('#7d838a'),along=cellT(x-1,z)===CT.FENCE||cellT(x+1,z)===CT.FENCE;
    for(const o of[-.5,0,.5])m.box(along?X+o:X,.8,along?Z:Z+o,.06,1.6,.06,pc);
    for(const y of[.2,.55,.9,1.25,1.55])m.box(X,y,Z,along?1:.03,.025,along?.03:1,scc(pc,.8));
    for(let k=0;k<6;k++){const o=-.42+k*.17;m.box(along?X+o:X,.85,along?Z:Z+o,.02,1.4,.02,scc(pc,.7))}break}
  case CT.DESK:{const c=W.key==='lab'?hex('#d8dde3'):hex('#6e5a46');m.box(X,.38,Z,.92,.76,.92,scc(c,.85),v,scc(c,1.1));m.box(X+.1,.95,Z,.4,.32,.06,[.2,.6,.9,.15],v*2);break}
  case CT.PLANT:{m.box(X,.25,Z,.96,.5,.96,hex('#8a8c90'));m.blob(X,.62,Z,.5,.45,hex(W.key==='lab'?'#e4ebf2':'#3d5a32'));break}
  case CT.DEPLOY:{const c=hex('#4b5662');m.box(X,.52,Z,.96,1.05,.96,c,0,scc(c,1.25),.8);m.box(X,.85,Z,.98,.12,.98,[1,0,1]);break}
  }
  if(W.rub[i]&1){const R=mulberry(i*7+3),rc=hex(W.key==='lab'?'#c9cfd6':th.brick);for(let k=0;k<5;k++)m.box(x+.15+R()*.7,.06+R()*.08,z+.15+R()*.7,.15+R()*.25,.12+R()*.1,.15+R()*.25,scc(rc,.7+R()*.3),R()*3)}
  if(W.rub[i]&4){const R=mulberry(i*5);for(let k=0;k<7;k++){const a=x+.1+R()*.75,b=z+.1+R()*.75,s=.05+R()*.07;m.flat(a,b,a+s,b+s,.02,[.55,.7,.8],.62)}}
}
/* ----- 階段 ----- */
function stairGeom(m,x,z){const i=cidx(x,z),ri=W.stI[i];if(ri<0)return;const r=W.stairs[ri],dx=r[2],dz=r[3];const c=hex(W.th.wall),mc=hex('#4a4f56');
  for(let k=0;k<2;k++){const ax=dx?(dx>0?x+k*.5:x+1-k*.5-.5):x,az=dz?(dz>0?z+k*.5:z+1-k*.5-.5):z;const cx=dx?ax+.25:x+.5,cz=dz?az+.25:z+.5;
    const top=stairY(cx+dx*.25,cz+dz*.25,ri);m.box(cx,top/2,cz,dx?.5:1,top,dz?.5:1,scc(c,.86+k*.05),0,scc(c,1.15),1,1);m.box(cx+dx*.24,top-.02,cz+dz*.24,dx?.04:1,.04,dz?.04:1,mc)}
  // 手すり（壁でも階段でもない側）
  for(const[ox,oz]of dx?[[0,1],[0,-1]]:[[1,0],[-1,0]]){const nx=x+ox,nz=z+oz;if(W.stI[cidx(nx,nz)]>=0||CP[cellT(nx,nz)].h>=2)continue;
    const ex=x+.5+ox*.46,ez=z+.5+oz*.46,y0=stairY(x+.5-dx*.5,z+.5-dz*.5,ri),y1=stairY(x+.5+dx*.5,z+.5+dz*.5,ri);
    m.box(ex,(y0+y1)/2+.5,ez,dx?1:.05,1,dz?1:.05,mc);
    const a=[x+.5-dx*.5+ox*.46,y0+1,z+.5-dz*.5+oz*.46],b=[x+.5+dx*.5+ox*.46,y1+1,z+.5+dz*.5+oz*.46];m.quad(a,b,[b[0],b[1]+.06,b[2]],[a[0],a[1]+.06,a[2]],mc,[x+.5,y0,z+.5])}}
/* ----- 2階（上の層） ----- */
function cellGeomUp(m,x,z){const i=cidx(x,z),u=W.up[i];if(!u)return;const th=W.th,t=W.t[i],v=W.v[i],X=x+.5,Z=z+.5;
  const indoor=t===CT.INDOOR||t===CT.DESK||CP[t].h>=2||(W.rub[i]&2);const wc=hex(t===CT.BRICK?th.brick:t===CT.WOOD?th.wood:th.wall);
  const fc=indoor?scc(hex(th.in),((x+z)&1?1:.93)*(.97+v*.06)):scc(hex('#5b5f66'),.9+v*.12);
  m.box(X,UPY-SLAB/2,Z,1,SLAB,1,scc(hex(th.wall),.7),0,fc,1);
  if(!indoor&&u===1&&(x+z)%2===0&&!CP[t].solid)m.box(x+.06,(UPY-SLAB)/2,z+.06,.12,UPY-SLAB,.12,hex('#3a3d42'));
  m.oy=UPY;
  if(u===2){m.box(X,1.15,Z,1,2.3,1,scc(wc,.92+v*.12),0,scc(wc,1.2),1,1);m.box(X,2.34,Z,1.02,.08,1.02,scc(wc,1.3),0,0,1,1)}
  else if(u===3){const ax=upAt(x-1,z)>=2||upAt(x+1,z)>=2;m.box(X,.47,Z,ax?1:.5,.95,ax?.5:1,scc(wc,.9),0,0,1,1);m.box(X,2.2,Z,ax?1:.5,.2,ax?.5:1,scc(wc,.95),0,0,1,1);m.box(X,1.52,Z,ax?1:.1,1.15,ax?.1:1,[.5,.72,.86],0,0,.62,1)}
  else if(u===4){const c=hex('#8d7d5a');for(let k=0;k<3;k++)m.box(X,.16+k*.3,Z,.94,.28,.94,scc(c,.9+hash2(x+k,z,5)*.18),0,0,1,1)}
  else if(u===5){lootGeom(m,x,z,X,Z,v)}
  else if(u===1){const mc=hex('#4a4f56');
    for(const[ox,oz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+ox,nz=z+oz;if(upAt(nx,nz)||W.stI[cidx(nx,nz)]>=0)continue;if(nx<0||nz<0||nx>=W.w||nz>=W.h)continue;
      const ex=X+ox*.47,ez=Z+oz*.47;m.box(ex,1,ez,ox?.05:1,.06,oz?.05:1,mc);m.box(ex,.5,ez,ox?.04:1,.04,oz?.04:1,mc);m.box(ex,.5,ez,.06,1,.06,mc)}}
  m.oy=0}
function rebuildChunks(force){
  if(!GLOK)return;const nx=Math.ceil(W.w/CH);
  for(const ch of W.chunks){if(!ch.dirty&&!force)continue;ch.dirty=false;const m=new Mesh();
    const mu=new Mesh();
    for(let z=ch.cz*CH;z<Math.min(W.h,ch.cz*CH+CH);z++)for(let x=ch.cx*CH;x<Math.min(W.w,ch.cx*CH+CH);x++){cellGeom(m,x,z);stairGeom(m,x,z);cellGeomUp(mu,x,z)}
    freeMesh(ch.m);ch.m=m.a.length?upload(m.a):null;freeMesh(ch.mu);ch.mu=mu.a.length?upload(mu.a):null}
}

/* ----- 格子の光線（DDA） ----- */
function gridTrace(x0,z0,dx,dz,maxD,cb){
  let cx=Math.floor(x0),cz=Math.floor(z0);const sx=dx>0?1:-1,sz=dz>0?1:-1;
  const tdx=dx!==0?Math.abs(1/dx):1e9,tdz=dz!==0?Math.abs(1/dz):1e9;
  let tmx=dx!==0?(dx>0?cx+1-x0:x0-cx)*tdx:1e9,tmz=dz!==0?(dz>0?cz+1-z0:z0-cz)*tdz:1e9,t=0;
  for(let g=0;g<200&&t<=maxD;g++){if(cb(cx,cz,t))return t;if(tmx<tmz){cx+=sx;t=tmx;tmx+=tdx}else{cz+=sz;t=tmz;tmz+=tdz}}
  return maxD}
function smokeBlock(x0,z0,dx,dz,maxD){let best=1e9;for(const s of W.smokes){if(s.den<.45)continue;const ox=s.x-x0,oz=s.z-z0,tc=ox*dx+oz*dz;const d2=ox*ox+oz*oz-tc*tc,r2=s.r*s.r*.85;
  if(d2>r2)continue;const th=Math.sqrt(r2-d2),t0=tc-th;if(tc+th<0)continue;const inside=t0<0;const tt=inside?Math.max(0,tc+th-.1)*0+Math.min(1.2,tc+th):t0+.8;if(tt<best)best=inside?Math.min(1.8,tc+th):tt}return best}
function losClear(x0,z0,x1,z1,noSmoke){const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz);if(d<.01)return true;const ux=dx/d,uz=dz/d;
  const sx=Math.floor(x0),sz=Math.floor(z0),ex=Math.floor(x1),ez=Math.floor(z1);let ok=true;
  gridTrace(x0,z0,ux,uz,d,(cx,cz)=>{if(cx===ex&&cz===ez)return true;if((cx!==sx||cz!==sz)&&losAt(cx,cz)){ok=false;return true}return false});
  if(ok&&!noSmoke&&W.smokes.length&&smokeBlock(x0,z0,ux,uz,d)<d-.3)ok=false;return ok}
// 歩ける直線か（半径 r の円で）
function walkLine(x0,z0,x1,z1,r,y){const d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(d/.3));y=y||0;
  for(let k=0;k<=n;k++){const t=k/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);const c=cellSurf(Math.floor(x),Math.floor(z),y,x,z);if(c===null)return false;y=c;
    for(const[ox,oz]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const qx=x+ox,qz=z+oz;if(cellSurf(Math.floor(qx),Math.floor(qz),y,qx,qz)===null)return false}}return true}

/* ----- 視界の多角形 → テクスチャ ----- */
let VISUP=false;const VISS=4;const visCv=document.createElement('canvas'),visCtx=visCv.getContext('2d');let visPoly=[];
// 視界: 前方 cone(半角) は R まで、それ以外は Rn まで
function computeVis(px,pz,R,n,aim,cone,Rn,mark){
  visPoly=[];n=n||360;if(cone===undefined){cone=4;Rn=R;aim=0}
  for(let k=0;k<n;k++){const a=k/n*TAU,dx=Math.cos(a),dz=Math.sin(a);const sx=Math.floor(px),sz=Math.floor(pz);
    const off=Math.abs(wrapA(a-aim));const RR=off<cone?R:off<cone+.3?lerp(R,Rn,(off-cone)/.3):Rn;
    let d=gridTrace(px,pz,dx,dz,RR,(cx,cz,t)=>(cx!==sx||cz!==sz)&&(VISUP?upAt(cx,cz)===2:losAt(cx,cz)));
    if(d<RR)d=Math.min(RR,d+.75);
    if(W.smokes.length){const s=smokeBlock(px,pz,dx,dz,RR);if(s<d)d=s}
    if(mark&&W.seen&&(k&1)===0)for(let t=0;t<d;t+=.9){const cx=Math.floor(px+dx*t),cz=Math.floor(pz+dz*t);if(cx>=0&&cz>=0&&cx<W.w&&cz<W.h)W.seen[cz*W.w+cx]=1}
    visPoly.push(px+dx*d,pz+dz*d)}
}
function drawVisTex(px,pz,R){
  const w=W.w*VISS,h=W.h*VISS;if(visCv.width!==w){visCv.width=w;visCv.height=h}
  const c=visCtx;c.fillStyle='#000';c.fillRect(0,0,w,h);
  const g=c.createRadialGradient(px*VISS,pz*VISS,R*VISS*.55,px*VISS,pz*VISS,R*VISS);g.addColorStop(0,'#fff');g.addColorStop(1,'#000');
  c.fillStyle=g;c.beginPath();for(let k=0;k<visPoly.length;k+=2){const x=visPoly[k]*VISS,z=visPoly[k+1]*VISS;k?c.lineTo(x,z):c.moveTo(x,z)}c.closePath();c.fill();
  // 偵察で見えている場所
  for(const s of G.sensors||[]){if(s.team!==0)continue;const g2=c.createRadialGradient(s.x*VISS,s.z*VISS,0,s.x*VISS,s.z*VISS,s.r*VISS);g2.addColorStop(0,'rgba(255,255,255,.55)');g2.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g2;c.fillRect(0,0,w,h)}
  if(GLOK){gl.bindTexture(gl.TEXTURE_2D,VIST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,visCv)}
}
// 点が視界の多角形の中か
function inVisPoly(x,z){const p=visPoly;let inside=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const xi=p[i],zi=p[i+1],xj=p[j],zj=p[j+1];
  if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside}return inside}

/* ----- 経路探索（8方向A*） ----- */
const AS={g:null,f:null,from:null,st:null,heap:[]};
function walkC(x,z,y){return cellSurf(x,z,y||0)!==null}
function findPath(x0,z0,x1,z1,danger,y0,y1){
  // 節点 = マス×層（地上/2階）。高さの差が STEP 以内なら行き来できる
  const n=W.w*W.h,N=n*2;if(!AS.g||AS.g.length!==N){AS.g=new Float32Array(N);AS.from=new Int32Array(N);AS.st=new Uint8Array(N);AS.h=new Float32Array(N)}
  y0=y0||0;y1=y1===undefined?y0:y1;
  let sx=Math.floor(x0),sz=Math.floor(z0),ex=Math.floor(x1),ez=Math.floor(z1);
  let ey=cellSurf(ex,ez,y1);
  if(ey===null){let best=null,bd=1e9;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const c=cellSurf(ex+dx,ez+dz,y1);if(c!==null){const d=dx*dx+dz*dz;if(d<bd){bd=d;best=[ex+dx,ez+dz,c]}}}if(!best)return null;ex=best[0];ez=best[1];ey=best[2]}
  let sy=cellSurf(sx,sz,y0,x0,z0);
  if(sy===null){for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const c=cellSurf(sx+dx,sz+dz,y0);if(c!==null){sx+=dx;sz+=dz;sy=c;break}}if(sy===null)return null}
  AS.st.fill(0);const g=AS.g,fr=AS.from,st=AS.st,hs=AS.h,heap=[];const h=(x,z)=>{const dx=Math.abs(x-ex),dz=Math.abs(z-ez);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
  const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
  const nid=(c,y)=>c+(y>1.5?n:0);
  const si=nid(sz*W.w+sx,sy),ei=nid(ez*W.w+ex,ey);g[si]=0;st[si]=1;fr[si]=-1;hs[si]=sy;push(h(sx,sz),si);let it=0;
  while(heap.length&&it++<12000){const[,ni0]=pop();if(st[ni0]===2)continue;st[ni0]=2;if(ni0===ei)break;const ci=ni0%n,cx=ci%W.w,cz=(ci/W.w)|0,cy=hs[ni0];
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const nx=cx+dx,nz=cz+dz;const ny=cellSurf(nx,nz,cy);if(ny===null)continue;
      if(dx&&dz&&(cellSurf(cx+dx,cz,cy)===null||cellSurf(cx,cz+dz,cy)===null))continue;
      const ni=nid(nz*W.w+nx,ny);if(st[ni]===2)continue;let cost=dx&&dz?1.414:1;if(danger)cost+=danger(nx,nz);
      if(cellSurf(nx+1,nz,ny)===null||cellSurf(nx-1,nz,ny)===null||cellSurf(nx,nz+1,ny)===null||cellSurf(nx,nz-1,ny)===null)cost+=.25;
      const ng=g[ni0]+cost;if(st[ni]===0||ng<g[ni]){g[ni]=ng;fr[ni]=ni0;st[ni]=1;hs[ni]=ny;push(ng+h(nx,nz),ni)}}}
  if(st[ei]!==2)return null;
  const cells=[];for(let c=ei;c!==-1&&cells.length<500;c=fr[c])cells.push(c);cells.reverse();
  const pts=cells.map(c=>{const ci=c%n;return[ci%W.w+.5,((ci/W.w)|0)+.5,hs[c]]});const out=[];let a=[x0,z0,sy];let k=0;
  while(k<pts.length-1){let j=Math.min(pts.length-1,k+14);for(;j>k+1;j--)if(Math.abs(pts[j][2]-a[2])<.01&&walkLine(a[0],a[1],pts[j][0],pts[j][1],.34,a[2]))break;out.push(pts[j]);a=pts[j];k=j}
  if(!out.length)out.push(pts[pts.length-1]);return out}

