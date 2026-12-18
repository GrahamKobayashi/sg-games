// ============ 定義 ============
const TS=32,MW=60,MH=60;
// 地面 0草 1土 2道 3床 / 塞ぎ 0なし 1木 2岩 3家の壁 4木の壁 5石の壁 6杭
const BK={1:{n:'木',hp:3,solid:1,cost:999},2:{n:'岩',hp:4,solid:1,cost:999},3:{n:'家の壁',hp:500,solid:1,cost:28},4:{n:'木の壁',hp:200,solid:1,cost:14},5:{n:'石の壁',hp:480,solid:1,cost:22},6:{n:'杭',hp:90,solid:0,cost:4}};
const WEP={
 blade:{n:'鉈',melee:1,dmg:26,rate:1.7,rng:40},
 pistol:{n:'拳銃',dmg:24,rate:2.6,rng:240,snd:'pistol'},
 shotgun:{n:'散弾銃',dmg:13,pel:6,spr:.32,rate:1.05,rng:170,snd:'shotgun'},
 rifle:{n:'小銃',dmg:64,rate:1.4,rng:340,prc:2,snd:'rifle'},
};
const WORDER=['rifle','shotgun','pistol'];
const BUILD=[
 {id:4,n:'木の壁',k:'木',cost:{wood:4}},
 {id:5,n:'石の壁',k:'石',cost:{stone:4,wood:1}},
 {id:6,n:'杭',k:'杭',cost:{wood:3,iron:1}},
 {id:'ammo',n:'弾を作る ×10',k:'弾',cost:{iron:2}},
];
const RES={wood:'木',stone:'石',iron:'鉄屑',ammo:'弾',food:'缶詰',band:'包帯'};
const ZT={walk:{hp:50,sp:34,nsp:50,dmg:8,r:11,col:'#7a8a6a',wd:10},run:{hp:36,sp:60,nsp:96,dmg:8,r:10,col:'#9a8a6a',wd:7},tank:{hp:420,sp:30,nsp:40,dmg:26,r:17,col:'#6a6a7a',wd:45}};
const DAYLEN=120,NIGHT0=75;// 0〜75 昼、75〜120 夜
// ============ 状態 ============
let state='title',daily=false,seed=1,ter=null,blk=null,bhp=null,crates=[],P=null,inv={},weps={},Z=[],bul=[],parts=[],floats=[],corpses=[];
let built=0,T=0,day=1,isNight=false,kills=0,spawnT=0,hordeLeft=0,flowT=0,dist=null,shake=0,hurtF=0,endWhy='',won=false;
let onEnd=()=>{},onMsg=()=>{};
const idx=(x,y)=>y*MW+x,inMap=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
const solidAt=(x,y)=>!inMap(x,y)||(blk[idx(x,y)]&&BK[blk[idx(x,y)]].solid);
// ============ 土地 ============
function genMap(s){seed=s;const r=rng(s);ter=new Uint8Array(MW*MH);blk=new Uint8Array(MW*MH);bhp=new Float32Array(MW*MH);crates=[];
  const ph=[r()*9,r()*9];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)ter[idx(x,y)]=Math.sin(x*.21+ph[0])*Math.cos(y*.17+ph[1])>.55?1:0;
  // 道（町は真ん中）
  const roadsX=[18,30,42],roadsY=[18,30,42];
  for(const rx of roadsX)for(let y=12;y<48;y++)for(let k=0;k<2;k++)ter[idx(rx+k,y)]=2;
  for(const ry of roadsY)for(let x=12;x<48;x++)for(let k=0;k<2;k++)ter[idx(x,ry+k)]=2;
  // 家
  const blocks=[];for(let i=0;i<2;i++)for(let j=0;j<2;j++)blocks.push([roadsX[i]+2,roadsY[j]+2,roadsX[i+1]-1,roadsY[j+1]-1]);
  blocks.push([12,20,17,29],[44,32,48,41],[32,12,41,17],[20,44,29,48]);
  for(const [x0,y0,x1,y1] of blocks){const bw=x1-x0,bh=y1-y0;const n=bw>=9&&bh>=9&&r()<.7?2:1;
    for(let k=0;k<n;k++){const w=Math.min(bw-1,5+(r()*3|0)),h=Math.min(bh-1,4+(r()*3|0));const hx=n===2?(k?x1-w:x0):x0+((bw-w)*r()|0),hy=n===2?(k?y1-h:y0):y0+((bh-h)*r()|0);house(hx,hy,w,h,r)}}
  // 森と岩
  for(let i=0;i<MW*MH;i++){const x=i%MW,y=i/MW|0;if(ter[i]>=2||blk[i])continue;const town=x>=11&&x<=49&&y>=11&&y<=49;const f=Math.sin(x*.13+ph[1])+Math.cos(y*.11+ph[0]);
    if(!town&&f>.6&&r()<.45)blk[i]=1;else if(!town&&r()<.03)blk[i]=1;else if(r()<(town?.004:.018))blk[i]=2;else if(town&&r()<.012&&ter[i]<2)blk[i]=1;if(blk[i])bhp[i]=BK[blk[i]].hp}
  // 端は森
  for(let i=0;i<MW*MH;i++){const x=i%MW,y=i/MW|0;if(x<2||y<2||x>=MW-2||y>=MH-2){blk[i]=1;bhp[i]=3}}
  // 出発地は空ける
  for(let y=29;y<33;y++)for(let x=29;x<33;x++){if(blk[idx(x,y)]!==3)blk[idx(x,y)]=0}}
function house(x0,y0,w,h,r){for(let y=y0;y<=y0+h;y++)for(let x=x0;x<=x0+w;x++){const i=idx(x,y);ter[i]=3;blk[i]=0;if(x===x0||y===y0||x===x0+w||y===y0+h){blk[i]=3;bhp[i]=BK[3].hp}}
  // 戸口: 各辺の真ん中に一つずつ（二つは開ける）
  const doors=[[x0+(w>>1),y0],[x0+(w>>1),y0+h],[x0,y0+(h>>1)],[x0+w,y0+(h>>1)]];const open=doors.sort(()=>r()-.5).slice(0,2);for(const [x,y] of open){blk[idx(x,y)]=0;ter[idx(x,y)]=3}
  // 内部の棚
  const n=1+(r()*2.4|0);for(let k=0;k<n;k++){const cx=x0+1+(r()*(w-1)|0),cy=y0+1+(r()*(h-1)|0);if(!crates.some(c=>c.x===cx&&c.y===cy))crates.push({x:cx,y:cy,kind:r()<.5?'棚':'箪笥',done:0,prog:0})}}
// ============ 道しるべ（屍の流れ場） ============
// 自機からの距離。壁は高くつく（回り道が無ければ壊しに来る）
const HEAP={a:[],push(i,d){const a=this.a;a.push([d,i]);let k=a.length-1;while(k>0){const p=(k-1)>>1;if(a[p][0]<=a[k][0])break;[a[p],a[k]]=[a[k],a[p]];k=p}},pop(){const a=this.a,top=a[0],last=a.pop();if(a.length){a[0]=last;let k=0;for(;;){const l=2*k+1,rr=l+1;let m=k;if(l<a.length&&a[l][0]<a[m][0])m=l;if(rr<a.length&&a[rr][0]<a[m][0])m=rr;if(m===k)break;[a[m],a[k]]=[a[k],a[m]];k=m}}return top}};
function flow(){const N=MW*MH;if(!dist)dist=new Float32Array(N);dist.fill(1e9);const sx=P.x/TS|0,sy=P.y/TS|0;HEAP.a=[];dist[idx(sx,sy)]=0;HEAP.push(idx(sx,sy),0);
  while(HEAP.a.length){const [d,i]=HEAP.pop();if(d>dist[i])continue;const x=i%MW,y=i/MW|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(!inMap(nx,ny))continue;const j=idx(nx,ny),b=blk[j];const c=b?BK[b].cost:1;if(c>=999)continue;const nd=d+c;if(nd<dist[j]){dist[j]=nd;HEAP.push(j,nd)}}}}
