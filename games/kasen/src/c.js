/* ================= 地図・世界 ================= */
const CT={FLOOR:0,INDOOR:1,WALL:2,BRICK:3,WOOD:4,GLASS:5,CRATE:6,SAND:7,CONT:8,CAR:9,BARREL:10,WATER:11,PILLAR:12,RUBBLE:13,DEPLOY:14,TREE:15,VEND:16,FENCE:17,TRAIN:18,DESK:19,PLANT:20,WRECK:21};
// solid=移動不可 los=視線を遮る bul:0通す 1止める 2低い遮蔽 3ガラス hp:0=壊れない h:高さ
const CP=[];
(function(){const d=(t,solid,los,bul,hp,h,ex)=>CP[t]={solid,los,bul,hp,h,ex:ex||0};
d(0,0,0,0,0,0);d(1,0,0,0,0,0);d(2,1,1,1,0,2.3);d(3,1,1,1,300,2.3);d(4,1,1,1,120,2.3);d(5,1,0,3,1,2.3);d(6,1,0,2,140,1);d(7,1,0,2,420,.9);
d(8,1,1,1,0,2.7);d(9,1,0,2,360,1.3,2);d(10,1,0,2,30,1,1);d(11,1,0,0,0,0);d(12,1,1,1,0,2.9);d(13,0,0,0,0,0);d(14,1,0,2,320,1.05);
d(15,1,0,2,0,3);d(16,1,1,1,220,1.9);d(17,1,0,0,0,1.6);d(18,1,1,1,0,2.9);d(19,1,0,2,150,.85);d(20,1,0,2,220,.8);d(21,1,0,2,0,.8)})();
const CHARMAP={'.':0,',':1,'#':2,'B':3,'W':4,'G':5,'c':6,'s':7,'C':8,'k':9,'b':10,'~':11,'I':12,'T':15,'v':16,'f':17,'R':18,'d':19,'p':20,'A':0,'E':0,'L':0,'o':1,'h':0,'N':3,'1':0,'2':0,'3':0,'x':21};

const THEMES={
harbor:{name:'雨の埠頭',sub:'HARBOR / 23:40',sun:V.nm([-.45,.8,-.35]),sunC:[.42,.5,.72],sky:[.26,.31,.43],gnd:[.09,.1,.13],fog:[.045,.06,.085],fogD:.012,wet:1,
  clear:[.03,.04,.06],out:'#2b2e35',in:'#4b4945',wall:'#6d7076',brick:'#7a4232',wood:'#6e4c2f',cont:['#8e3326','#24537c','#2f6c47','#a8772c','#5d6168'],car:['#b8bcc2','#2c3e63','#7c1f1f','#d0a637'],
  lamp:[1.25,.72,.36],lampR:10,inL:[1,.86,.62],neon:['#ff5fa2','#4ee8ff'],rain:1,trees:'#2f4035',train:'#3b5f6a'},
alley:{name:'夜の路地',sub:'BACKSTREET / 01:15',sun:V.nm([.35,.85,-.4]),sunC:[.5,.44,.7],sky:[.32,.28,.44],gnd:[.12,.09,.14],fog:[.06,.04,.09],fogD:.012,wet:.75,
  clear:[.04,.03,.06],out:'#25232b',in:'#55402f',wall:'#5f5c63',brick:'#5c3836',wood:'#6b4a33',cont:['#3a3f4a'],car:['#e8e6e0','#1e1e24','#8f2a3a','#2f6a7a'],
  lamp:[1.1,.8,.55],lampR:9,inL:[1.15,.8,.55],neon:['#ff3d8b','#33e1ff','#ffcf3a','#9a6bff','#3dffa1'],rain:0,trees:'#2c3a2a',train:'#333'},
lab:{name:'雪の研究所',sub:'NORTHERN LAB / 10:20',sun:V.nm([-.5,.72,.48]),sunC:[1,.97,.92],sky:[.52,.6,.74],gnd:[.42,.44,.48],fog:[.8,.86,.93],fogD:.007,wet:0,
  clear:[.8,.86,.93],out:'#d3dae2',in:'#b4bcc6',wall:'#e3e6ea',brick:'#8b5a48',wood:'#7d5a3c',cont:['#c8562f','#2e5f8a'],car:['#e9ecef','#c33b2b','#2b2f36'],
  lamp:[1,.95,.85],lampR:8,inL:[.85,.95,1.1],neon:['#4ee8ff'],snow:1,trees:'#23412f',train:'#555'},
station:{name:'夕暮れの廃駅',sub:'OLD STATION / 17:50',sun:V.nm([-.75,.42,.22]),sunC:[1.35,.86,.52],sky:[.42,.36,.44],gnd:[.22,.16,.13],fog:[.62,.44,.36],fogD:.008,wet:0,
  clear:[.62,.44,.36],out:'#8a8075',in:'#a3927c',wall:'#9a948a',brick:'#8c4c36',wood:'#77553a',cont:['#556'],car:['#9fa3a8','#6c3e2e'],
  lamp:[1.2,.85,.5],lampR:9,inL:[1.2,.9,.6],neon:['#ffb04e'],leaves:1,trees:'#6f6a2c',train:['#3d6b5c','#a8532f','#6b7a86']}
};
Object.assign(THEMES,{
quarry:{name:'砂塵の採石場',sub:'QUARRY / 14:10',sun:V.nm([-.35,.88,.3]),sunC:[1.08,.94,.76],sky:[.58,.5,.42],gnd:[.36,.29,.22],fog:[.62,.52,.42],fogD:.009,wet:0,
  clear:[.62,.52,.42],out:'#977c5c',in:'#8f7a5e',wall:'#a08868',brick:'#9a5a3c',wood:'#7a5838',cont:['#c46a2e','#6a7a5a','#d0b050'],car:['#c9b28a','#6b5a3a','#a33a24'],
  lamp:[1.2,1,.8],lampR:8,inL:[1.1,.95,.75],neon:['#ffb04e'],dust:1,trees:'#6a6a3a',train:'#6a5a4a'},
market:{name:'朝市の宿場',sub:'POST TOWN / 06:30',sun:V.nm([.6,.55,-.45]),sunC:[1.3,1.05,.85],sky:[.6,.55,.6],gnd:[.3,.25,.22],fog:[.85,.78,.78],fogD:.011,wet:.25,
  clear:[.85,.78,.78],out:'#8a7e70',in:'#b39770',wall:'#8d8a84',brick:'#7c4a36',wood:'#6a4a30',cont:['#7a5a3a'],car:['#d8d4c8','#3a4a3a','#8a2a2a'],
  lamp:[1.3,.75,.4],lampR:8,inL:[1.2,.9,.6],neon:['#ff6a4a','#ffd25a'],petals:1,trees:'#d98aa8',train:'#555'},
plant:{name:'深夜の製鉄所',sub:'STEELWORKS / 02:40',sun:V.nm([.4,.82,.4]),sunC:[.42,.44,.56],sky:[.3,.27,.32],gnd:[.14,.11,.1],fog:[.11,.08,.07],fogD:.011,wet:.4,
  clear:[.05,.04,.04],out:'#4a4642',in:'#5e5a55',wall:'#6e6b67',brick:'#6a3a2a',wood:'#5a4030',cont:['#7a3a22','#3a4a5a','#8a7a2a'],car:['#5a5a5a','#2a2a2a'],
  lamp:[1.6,.7,.25],lampR:11,inL:[1,.82,.6],neon:['#ff7a2a'],sparks:1,trees:'#2c3a2a',train:['#6a4a2a','#4a4a4a','#7a3a1a']}
});
const MAPKEYS=['harbor','alley','lab','station','quarry','market','plant'];

const W={w:48,h:30,t:null,hp:null,grp:null,gh:[],v:null,chunks:[],lights:[],spawns:[[],[]],zones:[],meds:[],key:'',th:null,smokes:[],decals:[],rub:null};
const CH=8;
function cidx(x,z){return z*W.w+x}
function cellT(x,z){return(x<0||z<0||x>=W.w||z>=W.h)?CT.WALL:W.t[z*W.w+x]}
function solidAt(x,z){return CP[cellT(x,z)].solid}
function losAt(x,z){return CP[cellT(x,z)].los}

function buildWorld(key){
  W.key=key;W.th=THEMES[key];const rows=MAPSRC[key].split('\n'),H=rows.length,Wd=48;W.w=Wd;W.h=H;
  W.t=new Uint8Array(Wd*H);W.hp=new Float32Array(Wd*H);W.grp=new Int16Array(Wd*H).fill(-1);W.v=new Float32Array(Wd*H);W.rub=new Uint8Array(Wd*H);W.gh=[];
  W.lights=[];W.spawns=[[],[]];W.zones=[[],[],[]];W.meds=[];W.smokes=[];W.decals=[];W.neonSide=new Int8Array(Wd*H).fill(-1);W.lampAt=new Uint8Array(Wd*H);
  const rot={'A':'E','2':'3','3':'2','E':'A'};const g=[];for(let z=0;z<H;z++)g.push(new Array(Wd));
  for(let z=0;z<H;z++)for(let x=0;x<24;x++){const c=rows[z][x];g[z][x]=c;g[H-1-z][Wd-1-x]=rot[c]||c}
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const c=g[z][x],i=cidx(x,z),t=CHARMAP[c];W.t[i]=t;W.hp[i]=CP[t].hp;W.v[i]=hash2(x,z,7);
    if(c==='A')W.spawns[0].push([x+.5,z+.5]);if(c==='E')W.spawns[1].push([x+.5,z+.5]);
    if(c==='1')W.zones[0].push([x+.5,z+.5]);if(c==='2')W.zones[1].push([x+.5,z+.5]);if(c==='3')W.zones[2].push([x+.5,z+.5]);
    if(c==='h')W.meds.push({x:x+.5,z:z+.5,cd:0});
    if(c==='L'){W.lampAt[i]=1;W.lights.push({x:x+.5,y:4,z:z+.5,r:W.th.lampR,c:W.th.lamp})}
    if(c==='o')W.lights.push({x:x+.5,y:2.5,z:z+.5,r:7,c:W.th.inL});
    if(c==='N')W.neonSide[i]=0}
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const i=cidx(x,z),t=W.t[i];if(t===CT.FLOOR||t===CT.INDOOR)continue;let n=0;
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(cellT(x+dx,z+dz)===CT.INDOOR)n++;if(n>=2||(t!==CT.WALL&&t!==CT.BRICK&&t!==CT.WOOD&&t!==CT.GLASS&&n>=1))W.rub[i]|=2}
  W.zones=W.zones.map(a=>{let x=0,z=0;a.forEach(p=>{x+=p[0];z+=p[1]});return{x:x/a.length,z:z/a.length,r:3.2}});
  // 隣接する車・コンテナ・列車をまとめる
  const seen=new Uint8Array(Wd*H);
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const i=cidx(x,z),t=W.t[i];if(seen[i]||![CT.CAR,CT.CONT,CT.TRAIN].includes(t))continue;
    const cells=[],st=[[x,z]];seen[i]=1;while(st.length){const[a,b]=st.pop();cells.push([a,b]);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,nz=b+dz;if(nx<0||nz<0||nx>=Wd||nz>=H)continue;const j=cidx(nx,nz);if(!seen[j]&&W.t[j]===t){seen[j]=1;st.push([nx,nz])}}}
    const id=W.gh.length;let x0=99,x1=-1,z0=99,z1=-1;cells.forEach(([a,b])=>{W.grp[cidx(a,b)]=id;x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b)});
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
  if(W.key==='harbor'){const wa=[.03,.07,.1,.7];m.flat(-far,-far,W.w+far,-.6,-.5,wa);m.flat(-far,W.h+.6,W.w+far,W.h+far,-.5,wa);
    // 遠景のクレーン
    for(const[cx,cz,r]of[[8,-9,0],[30,-11,0],[18,W.h+10,Math.PI],[42,W.h+9,Math.PI]]){const cc=hex('#b4512b');
      m.box(cx-2,6,cz,.5,12,.5,cc);m.box(cx+2,6,cz,.5,12,.5,cc);m.box(cx,12.2,cz+(r?-4:4),.6,.6,14,cc);m.box(cx,10,cz,5,.4,.5,cc)}}
  if(W.key==='lab'){for(let i=0;i<70;i++){const R=mulberry(i*31+5),x=R()*(W.w+40)-20,z=R()<.5?-3-R()*25:W.h+3+R()*25;m.cyl(x,0,z,.2,1,5,hex('#4a3a2c'));m.cone(x,.8,z,1.4+R(),3.2+R()*2,7,hex('#23412f'));m.cone(x,2.6,z,.9,1.8,7,hex('#e9eef3'))}}
  if(W.key==='station'){for(let i=0;i<40;i++){const R=mulberry(i*17+2),x=R()*(W.w+40)-20,z=R()<.5?-4-R()*20:W.h+4+R()*20;m.cyl(x,0,z,.25,2.2,5,hex('#4a3a2c'));m.blob(x,3,z,1.6+R(),.8,hex(R()<.5?'#a3712c':'#7a6a2a'))}}
  if(W.key==='alley'){for(let i=0;i<46;i++){const R=mulberry(i*13+9),x=R()*(W.w+30)-15,z=R()<.5?-3-R()*14:W.h+3+R()*14,h=4+R()*9;
    m.box(x,h/2,z,3+R()*4,h,3+R()*4,hex('#2a2530'));if(R()<.7)m.box(x,h*.6,z+(z<0?2.6:-2.6),1.2,1.8,.1,hex(th.neon[i%th.neon.length]),0,0,.2)}}
  if(W.key==='quarry'){for(let i=0;i<34;i++){const R=mulberry(i*23+4),x=R()*(W.w+50)-25,z=R()<.5?-4-R()*24:W.h+4+R()*24,h=3+R()*8,w=4+R()*8;
    m.box(x,h/2,z,w,h,w*(.6+R()*.6),scc(hex('#a3825c'),.75+R()*.35),R()*3);m.box(x,h+.2,z,w*.8,.4,w*.5,hex('#c2a27a'),R()*3)}}
  if(W.key==='market'){for(let i=0;i<40;i++){const R=mulberry(i*29+7),x=R()*(W.w+30)-15,z=R()<.5?-3-R()*14:W.h+3+R()*14,h=2.5+R()*2.5,w=3+R()*3;
    m.box(x,h/2,z,w,h,w,hex('#5a4634'));m.box(x,h+.35,z,w+.6,.7,w+.6,hex(R()<.5?'#3a3c44':'#4a3a34'));if(R()<.4){m.cyl(x+w,0,z+1,.15,1.2,5,hex('#4a3828'));m.blob(x+w,2,z+1,1.3,.8,hex('#d98aa8'))}}}
  if(W.key==='plant'){for(let i=0;i<24;i++){const R=mulberry(i*37+1),x=R()*(W.w+40)-20,z=R()<.5?-4-R()*18:W.h+4+R()*18,h=8+R()*14;
    if(R()<.5){m.cyl(x,0,z,.8+R()*.6,h,8,hex('#4a4644'));m.cyl(x,h-.6,z,.9+R()*.6,.6,8,hex('#b8502a'),0,0,.5)}else m.box(x,h/3,z,6+R()*6,h*.66,5+R()*5,hex('#34302e'))}}
  BASE=upload(m.a);
}

/* ----- 床の陰り（壁際を暗く） ----- */
function aoAt(x,z){let n=0;for(const[dx,dz]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const P=CP[cellT(x+dx,z+dz)];if(P.solid&&P.h>.5&&cellT(x+dx,z+dz)!==CT.WATER&&cellT(x+dx,z+dz)!==CT.FENCE)n+=P.h>1.5?1:.6}return 1-Math.min(n,2)*.2}
function floorAO(m,x,z,c,al){m.flatC(x,z,x+1,z+1,0,scc(c,aoAt(x,z)),scc(c,aoAt(x+1,z)),scc(c,aoAt(x+1,z+1)),scc(c,aoAt(x,z+1)),al)}
/* ----- 1マスの形 ----- */
function cellGeom(m,x,z){
  const i=cidx(x,z),t=W.t[i],th=W.th,v=W.v[i],X=x+.5,Z=z+.5,P=CP[t];
  const outC=hex(th.out),inC=hex(th.in);
  // 床
  const floorAt=(tt)=>{
    if(tt===CT.INDOOR||tt===CT.DESK||(tt===CT.VEND&&W.key!=='harbor')){const k=((x+z)&1)?1:.93;floorAO(m,x,z,scc(inC,k*(.97+v*.06)),W.key==='lab'?.85:.95);return}
    let c=scc(outC,.92+v*.12),al=1;
    if(W.key==='harbor'||W.key==='alley'){if(hash2(x,z,21)<.1){c=scc(outC,.8)}
      if(W.key==='harbor'&&(z===3||z===26)&&(x%3)!==0)c=hex('#a88a2c');}
    if(W.key==='lab'){c=mixc(hex('#dde4ec'),hex('#c7d2df'),vnoise(x*.4,z*.4,3));}
    if(W.key==='station'){const tr=cellT(x,z-1)===CT.TRAIN||cellT(x,z+1)===CT.TRAIN;c=tr?scc(hex('#5d5249'),.9+v*.2):scc(outC,.92+v*.1);
      if(!tr&&(cellT(x,z-2)===CT.TRAIN||cellT(x,z+2)===CT.TRAIN))c=hex('#b9973a');}
    if(W.key==='quarry'){c=mixc(hex('#9c8262'),hex('#7e6a50'),vnoise(x*.25,z*.25,5));if(hash2(x,z,21)<.06)c=scc(c,.82)}
    if(W.key==='market'){const nb=CP[cellT(x,z-1)].h>2||CP[cellT(x,z+1)].h>2;c=mixc(hex('#8d7f6e'),hex('#756a5c'),vnoise(x*.5,z*.5,2));if((x===23||x===24)&&!nb)c=scc(hex('#9a9690'),.9+v*.15)}
    if(W.key==='plant'){c=scc(outC,.85+v*.2);if((z===7||z===22)&&((x+z)%4<2))c=hex('#a88a2c')}
    floorAO(m,x,z,c,al);
  };
  if(t!==CT.WATER)floorAt(t===CT.RUBBLE||t===CT.CAR||t===CT.WRECK||t===CT.BARREL||t===CT.CRATE||t===CT.SAND||t===CT.DEPLOY||t===CT.TREE||t===CT.PLANT||t===CT.FENCE?((W.rub[i]&2)?CT.INDOOR:CT.FLOOR):t);
  if(W.lampAt[i]){const pc=hex('#3a3d42');m.cyl(X-.3,0,Z-.3,.07,4.1,5,pc);m.box(X-.05,4.1,Z-.05,.7,.1,.12,pc,Math.PI/4);m.box(X+.15,4.0,Z+.15,.35,.12,.25,[...scc(th.lamp,.9),.0],Math.PI/4)}
  const sideOpen=(dx,dz)=>{const tt=cellT(x+dx,z+dz);return !CP[tt].los||CP[tt].h<1.5};
  switch(t){
  case CT.WATER:{m.flat(x,z,x+1,z+1,-.5,[.04,.09,.13],.62);
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const tt=cellT(x+dx,z+dz);if(tt!==CT.WATER&&x+dx>=0&&x+dx<W.w&&z+dz>=0&&z+dz<W.h){
      const a=dx?[x+(dx>0?1:0),z]:[x,z+(dz>0?1:0)],b=dx?[a[0],z+1]:[x+1,a[1]];m.quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],-.5,b[1]],[a[0],-.5,a[1]],[.28,.28,.3],[X,0,Z])}}break}
  case CT.WALL:case CT.BRICK:case CT.WOOD:{
    const dmg=P.hp?W.hp[i]/P.hp:1,hh=dmg<.5?1.7:2.3;let c=hex(t===CT.WALL?th.wall:t===CT.BRICK?th.brick:th.wood);c=scc(c,(.9+v*.15)*(dmg<.5?.75:1));
    if(t===CT.BRICK){for(let k=0;k<4;k++){const h0=k*hh/4;m.box(X,h0+hh/8,Z,1,hh/4-.03,1,scc(c,.94+((k+x+z)&1)*.08),0,scc(c,1.25),1,k>0)}
      if(dmg<.5)m.box(X+.2,hh+.15,Z-.1,.5,.3,.6,c)}
    else if(t===CT.WOOD){for(let k=0;k<3;k++){const along=sideOpen(0,1)||sideOpen(0,-1);const o=-.33+k*.33;m.box(along?X+o:X,hh/2,along?Z:Z+o,along?.32:1,hh,along?1:.32,scc(c,.9+hash2(x,z,k)*.2),0,scc(c,1.2),1,1)}}
    else if(W.key==='quarry'){// 地層の見える岩壁
      const H=hh*(.85+v*.35);for(let k=0;k<3;k++){const ins=k*.05+hash2(x,z,k+4)*.04;m.box(X+(hash2(x,z,k)-.5)*.06,H*k/3+H/6,Z+(hash2(z,x,k)-.5)*.06,1-ins,H/3,1-ins,scc(c,[.95,1.1,.85][k]*(.92+hash2(x,z,k+9)*.16)),0,scc(c,1.25),1,1)}}
    else{m.box(X,hh/2,Z,1,hh,1,c,0,scc(c,1.18),1,1);m.box(X,hh+.04,Z,1.02,.08,1.02,scc(c,1.3),0,0,1,1)}
    if(W.neonSide[i]>=0){const d=[[0,1],[0,-1],[1,0],[-1,0]][W.neonSide[i]],nc=hex(W.neonCol[i]);
      m.box(X+d[0]*.53,1.6,Z+d[1]*.53,d[0]?.06:.8,.55,d[0]?.8:.06,[...nc,.05]);m.box(X+d[0]*.51,1.6,Z+d[1]*.51,d[0]?.03:.92,.68,d[0]?.92:.03,[.08,.08,.1])}
    break}
  case CT.GLASS:{const wc=hex(th.wall),along=!(CP[cellT(x-1,z)].los&&CP[cellT(x+1,z)].los)?false:true;
    const ax=along||cellT(x-1,z)===CT.GLASS||cellT(x+1,z)===CT.GLASS||(!CP[cellT(x,z-1)].solid&&!CP[cellT(x,z+1)].solid);
    m.box(X,.4,Z,ax?1:.5,.8,ax?.5:1,scc(wc,.9),0,0,1,1);m.box(X,2.2,Z,ax?1:.5,.2,ax?.5:1,scc(wc,.95),0,0,1,1);
    m.box(X,1.45,Z,ax?1:.1,1.3,ax?.1:1,[.5,.72,.86],0,0,.62,1);break}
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
  case CT.WRECK:{if(W.key==='quarry'){const c=scc(hex('#8a7458'),.85+v*.3);m.blob(X,.32,Z,.62,.62,c);m.blob(X+.25,.22,Z-.2,.35,.6,scc(c,.85));break}
    const c=[.13,.12,.12];m.box(X,.35,Z,.95,.6,.9,c,v,scc(c,1.3));break}
  case CT.BARREL:{m.cyl(X,0,Z,.36,.95,9,hex('#b8321f'),hex('#8a2516'),.85);m.cyl(X,.55,Z,.37,.1,9,hex('#e2b337'));break}
  case CT.PILLAR:{const c=hex(th.wall);m.box(X,1.45,Z,.72,2.9,.72,scc(c,.95),0,scc(c,1.1),1,1);m.box(X,.12,Z,.9,.24,.9,scc(c,.8),0,0,1,1);break}
  case CT.TREE:{m.cyl(X,0,Z,.18,1.4,6,hex('#4a3828'));if(W.key==='lab'){m.cone(X,1,Z,1,2,8,hex(th.trees));m.cone(X,2.2,Z,.7,1.5,8,hex('#2b4c38'));m.cone(X,3.2,Z,.38,.9,8,hex('#eef3f7'))}
    else m.blob(X,2.3,Z,1,.75,hex(W.key==='station'?(v<.5?'#a3712c':'#7a6a2a'):th.trees));break}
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
function rebuildChunks(force){
  if(!GLOK)return;const nx=Math.ceil(W.w/CH);
  for(const ch of W.chunks){if(!ch.dirty&&!force)continue;ch.dirty=false;const m=new Mesh();
    for(let z=ch.cz*CH;z<Math.min(W.h,ch.cz*CH+CH);z++)for(let x=ch.cx*CH;x<Math.min(W.w,ch.cx*CH+CH);x++)cellGeom(m,x,z);
    freeMesh(ch.m);ch.m=m.a.length?upload(m.a):null}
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
function walkLine(x0,z0,x1,z1,r){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.3);
  for(let k=0;k<=n;k++){const t=k/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);
    if(solidAt(Math.floor(x-r),Math.floor(z-r))||solidAt(Math.floor(x+r),Math.floor(z-r))||solidAt(Math.floor(x-r),Math.floor(z+r))||solidAt(Math.floor(x+r),Math.floor(z+r)))return false}return true}

/* ----- 視界の多角形 → テクスチャ ----- */
const VISS=6;const visCv=document.createElement('canvas'),visCtx=visCv.getContext('2d');let visPoly=[];
function computeVis(px,pz,R,n){
  visPoly=[];n=n||360;
  for(let k=0;k<n;k++){const a=k/n*TAU,dx=Math.cos(a),dz=Math.sin(a);const sx=Math.floor(px),sz=Math.floor(pz);
    let d=gridTrace(px,pz,dx,dz,R,(cx,cz,t)=>(cx!==sx||cz!==sz)&&losAt(cx,cz));
    if(d<R)d=Math.min(R,d+.75);
    if(W.smokes.length){const s=smokeBlock(px,pz,dx,dz,R);if(s<d)d=s}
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
function walkC(x,z){return x>=0&&z>=0&&x<W.w&&z<W.h&&!CP[W.t[z*W.w+x]].solid}
function findPath(x0,z0,x1,z1,danger){
  const n=W.w*W.h;if(!AS.g||AS.g.length!==n){AS.g=new Float32Array(n);AS.from=new Int32Array(n);AS.st=new Uint8Array(n)}
  let sx=Math.floor(x0),sz=Math.floor(z0),ex=Math.floor(x1),ez=Math.floor(z1);
  if(!walkC(ex,ez)){let best=null,bd=1e9;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)if(walkC(ex+dx,ez+dz)){const d=dx*dx+dz*dz;if(d<bd){bd=d;best=[ex+dx,ez+dz]}}if(!best)return null;ex=best[0];ez=best[1]}
  if(!walkC(sx,sz)){for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])if(walkC(sx+dx,sz+dz)){sx+=dx;sz+=dz;break}}
  AS.st.fill(0);const g=AS.g,fr=AS.from,st=AS.st,heap=[];const h=(x,z)=>{const dx=Math.abs(x-ex),dz=Math.abs(z-ez);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
  const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
  const si=sz*W.w+sx,ei=ez*W.w+ex;g[si]=0;st[si]=1;fr[si]=-1;push(h(sx,sz),si);let it=0;
  while(heap.length&&it++<4000){const[,ci]=pop();if(st[ci]===2)continue;st[ci]=2;if(ci===ei)break;const cx=ci%W.w,cz=(ci/W.w)|0;
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const nx=cx+dx,nz=cz+dz;if(!walkC(nx,nz))continue;if(dx&&dz&&(!walkC(cx+dx,cz)||!walkC(cx,cz+dz)))continue;
      const ni=nz*W.w+nx;if(st[ni]===2)continue;let cost=dx&&dz?1.414:1;if(danger)cost+=danger(nx,nz);
      // 壁際を少し嫌う（角に引っかからないように）
      if(!walkC(nx+1,nz)||!walkC(nx-1,nz)||!walkC(nx,nz+1)||!walkC(nx,nz-1))cost+=.25;
      const ng=g[ci]+cost;if(st[ni]===0||ng<g[ni]){g[ni]=ng;fr[ni]=ci;st[ni]=1;push(ng+h(nx,nz),ni)}}}
  if(st[ei]!==2)return null;
  const cells=[];for(let c=ei;c!==-1&&cells.length<400;c=fr[c])cells.push(c);cells.reverse();
  // 直線で繋げるところは省く
  const pts=cells.map(c=>[c%W.w+.5,((c/W.w)|0)+.5]);const out=[];let a=[x0,z0];let k=0;
  while(k<pts.length-1){let j=pts.length-1;for(;j>k+1;j--)if(walkLine(a[0],a[1],pts[j][0],pts[j][1],.34))break;out.push(pts[j]);a=pts[j];k=j}
  if(!out.length)out.push(pts[pts.length-1]);return out}
