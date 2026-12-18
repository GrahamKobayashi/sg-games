
// ============ 縁起物 ============
const NAMES=['豆','鈴','梅','小判','達磨','招き猫','鯛','熊手','小槌','宝船'];
const RAD=[14,18,23,29,35,42,50,59,69,80];
const CH=[0,20,50,100,180,300,480,750,1150,1700,3200];
const DROPW=[.32,.28,.2,.13,.07];
const BW=420,BH=600,MOUTH=128;
// ============ お守り ============
const CHARMS=[
 {id:'mame',k:'豆',n:'豆まき',d:'豆どうしの合体は 倍率×3',c:4},
 {id:'suzu',k:'鈴',n:'鈴なり',d:'鈴が生まれるたび 点+200',c:4},
 {id:'kinun',k:'金',n:'金運',d:'袋の中の小判1枚につき 倍率+1',c:6},
 {id:'maneki',k:'招',n:'招き猫',d:'招き猫が生まれると、その連鎖の残りの倍率+6',c:5},
 {id:'suehiro',k:'八',n:'末広がり',d:'8の倍数投目の合体は 倍率×8',c:6},
 {id:'kotobuki',k:'寿',n:'寿',d:'連鎖4つ目以降の合体は 倍率×2',c:6},
 {id:'nidofuku',k:'二',n:'二度福',d:'一投ごと、最初の合体を二度数える',c:5},
 {id:'tairyo',k:'鯛',n:'大漁',d:'鯛が生まれるたび 小銭+2',c:4},
 {id:'kobako',k:'箱',n:'宝の小箱',d:'全ての縁起物が 9% 小さくなる',c:5},
 {id:'kozuchi',k:'槌',n:'打出の小槌',d:'落とす物が 25% で一段大きくなる',c:5},
 {id:'zeni',k:'銭',n:'小銭入れ',d:'縁日の終わりに 小銭5枚ごと+1',c:4},
 {id:'fukujin',k:'福',n:'福の神',d:'宝船どうしの「福」で 倍率×5・点+5000',c:6},
 {id:'shichi',k:'七',n:'七福',d:'袋に7種類以上あると 倍率+7',c:5},
 {id:'akaito',k:'糸',n:'赤い糸',d:'連鎖での倍率の伸びが 2倍',c:6},
 {id:'daruma',k:'達',n:'七転び',d:'袋の上半分での合体は 倍率+4',c:4},
 {id:'kumade',k:'熊',n:'熊手',d:'熊手が生まれると 袋の豆と鈴を掻き集め、1つにつき点+120',c:5},
 {id:'hatsu',k:'詣',n:'初詣',d:'縁日が始まるたび、基本の倍率が永久に+1',c:5},
 {id:'nozoki',k:'覗',n:'覗き窓',d:'次の次まで見える。右クリック／下スワイプで次と入れ替え',c:3},
];
const cdef=id=>CHARMS.find(c=>c.id===id);
// ============ 状態 ============
let state='title',T=0,seed=0,daily=true,dayNo=today(),RNG=Math.random,SRNG=Math.random;
let C=[],round=0,score=0,target=0,dropsLeft=0,dropNo=0,chain=0,cascAdd=0,firstMerge=true,coins=0,owned=[],perm=0,widen=0,extraDrops=0,next=[],aimX=BW/2,dropCd=0,overT=0,settleT=0,lastDropT=0,bestHand=0,fukus=0,popups=[],parts=[],calc={c:0,m:0,t:'',a:0},nid=1,shake=0;
let ENDLESS=false;let TARGETS=[1000,3000,6000,11000,18000,30000,48000,75000];let MEASURE=false;
const has=id=>owned.includes(id);
function rScale(){return has('kobako')?.91:1}
const radOf=t=>RAD[t]*rScale();
function rollTier(){let r=RNG(),t=0;for(;t<DROPW.length-1;t++){if(r<DROPW[t])break;r-=DROPW[t]}if(has('kozuchi')&&RNG()<.25)t=Math.min(5,t+1);return t}
// ============ 袋の形 ============
let SEG=[];
function buildBag(){const k=1+widen*.06;const sx=x=>BW/2+(x-BW/2)*k;const P=[[40,MOUTH-20],[34,300],[46,420]];const Q=[];for(let i=0;i<=12;i++){const a=Math.PI*(1-i/12);Q.push([BW/2+Math.cos(a)*164,420+Math.sin(a)*136])}
  const pts=[...P,...Q.slice(1,-1),[374,420],[386,300],[380,MOUTH-20]].map(([x,y])=>[sx(x),y]);SEG=[];for(let i=0;i<pts.length-1;i++)SEG.push([pts[i],pts[i+1]]);return pts}
let BAGPTS=buildBag();
const mouthL=()=>BAGPTS[0][0],mouthR=()=>BAGPTS[BAGPTS.length-1][0];
// ============ 物理 ============
const GR=1500;
function addC(t,x,y,vx=0,vy=0){const c={id:nid++,t,x,y,vx,vy,r:radOf(t),age:0,born:0,dead:false};C.push(c);return c}
function phys(dt){for(const c of C){c.vy+=GR*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.age+=dt;c.born=Math.min(1,c.born+dt*5);c.r=radOf(c.t)*(.6+.4*c.born)}
  for(let it=0;it<3;it++){
    for(let i=0;i<C.length;i++){const a=C[i];if(a.dead)continue;for(let j=i+1;j<C.length;j++){const b=C[j];if(b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r,d2=dx*dx+dy*dy;if(d2>=m*m)continue;
      if(a.t===b.t&&a.age>.04&&b.age>.04&&state==='play'){merge(a,b);break}
      const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d,ov=m-d,ma=a.r*a.r,mb=b.r*b.r,wa=mb/(ma+mb),wb=ma/(ma+mb);a.x-=nx*ov*wa;a.y-=ny*ov*wa;b.x+=nx*ov*wb;b.y+=ny*ov*wb;
      const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const jj=-(1.1)*rv/(1/ma+1/mb);a.vx-=jj/ma*nx;a.vy-=jj/ma*ny;b.vx+=jj/mb*nx;b.vy+=jj/mb*ny;if(-rv>220)sfx.bump(Math.min(1,-rv/900))}}}
    for(const c of C){if(c.dead)continue;for(const[p,q]of SEG){const ex=q[0]-p[0],ey=q[1]-p[1],l2=ex*ex+ey*ey;let u=((c.x-p[0])*ex+(c.y-p[1])*ey)/l2;u=clamp(u,0,1);const px=p[0]+ex*u,py=p[1]+ey*u,dx=c.x-px,dy=c.y-py,d2=dx*dx+dy*dy;if(d2>=c.r*c.r)continue;
      const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d;c.x=px+nx*c.r;c.y=py+ny*c.r;const vn=c.vx*nx+c.vy*ny;if(vn<0){c.vx-=1.15*vn*nx;c.vy-=1.15*vn*ny;const tx=-ny,ty=nx,vt=c.vx*tx+c.vy*ty;c.vx-=vt*.04*tx;c.vy-=vt*.04*ty}}}}
  for(const c of C){c.vx*=.9995;c.vy*=.9995}
  C=C.filter(c=>!c.dead)}
// ============ 合体と点 ============
function merge(a,b){a.dead=b.dead=true;const x=(a.x*a.r*a.r+b.x*b.r*b.r)/(a.r*a.r+b.r*b.r),y=(a.y*a.r*a.r+b.y*b.r*b.r)/(a.r*a.r+b.r*b.r);
  const fuku=a.t===9;const nt=fuku?10:a.t+1;let chips=CH[nt],add=1+perm+chain*(has('akaito')?2:1)+cascAdd,mul=1,tags=[];
  if(!fuku){const n=addC(nt,x,y,(a.vx+b.vx)/2,(a.vy+b.vy)/2-60);n.age=0}
  if(has('suzu')&&nt===1){chips+=200;tags.push('suzu')}
  if(has('kinun')){const k=C.filter(c=>!c.dead&&c.t===3).length;if(k){add+=k;tags.push('kinun')}}
  if(has('shichi')){const kinds=new Set(C.filter(c=>!c.dead).map(c=>c.t)).size;if(kinds>=7){add+=7;tags.push('shichi')}}
  if(has('daruma')&&y<MOUTH+(560-MOUTH)*.45){add+=4;tags.push('daruma')}
  if(has('maneki')&&nt===5){cascAdd+=6;add+=6;tags.push('maneki')}
  if(has('kumade')&&nt===7){let k=0;for(const c of C)if(!c.dead&&c.t<=1){c.dead=true;k++;burst(c.x,c.y,c.t,6)}if(k){chips+=120*k;tags.push('kumade')}}
  if(has('tairyo')&&nt===6){coins+=2;tags.push('tairyo');sfx.coin()}
  if(has('mame')&&nt===1){mul*=3;tags.push('mame')}
  if(has('suehiro')&&dropNo%8===0){mul*=8;tags.push('suehiro')}
  if(has('kotobuki')&&chain>=3){mul*=2;tags.push('kotobuki')}
  if(fuku){fukus++;if(has('fukujin')){mul*=5;chips+=5000;tags.push('fukujin')}sfx.fuku();shake=14;for(let k=0;k<40;k++)burst(x,y,9,1)}
  let pts=chips*add*mul;if(has('nidofuku')&&firstMerge){pts*=2;tags.push('nidofuku')}firstMerge=false;
  score+=pts;bestHand=Math.max(bestHand,pts);chain++;
  calc={c:chips,m:add*mul*(tags.includes('nidofuku')?2:1),t:fuku?'福！':NAMES[nt]+(chain>1?`　${chain}連鎖`:''),a:1.4};
  popups.push({x,y,tx:fmtN(pts),t:0,big:pts>=1000});burst(x,y,Math.min(nt,9),fuku?0:10);sfx.merge(Math.min(nt,9),chain-1);if(mul>=8||pts>=5000)sfx.big();
  for(const id of tags)fireCharm(id);settleT=0}
function burst(x,y,t,n){for(let k=0;k<n;k++){const a=R()*TAU,v=80+R()*260;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:0,life:.6+R()*.4,c:t})}}
let fireCharm=()=>{};
// ============ 投げる ============
function canDrop(){return state==='play'&&dropCd<=0&&dropsLeft>0}
function drop(){if(!canDrop())return;const t=next.shift();next.push(rollTier());const r=radOf(t);const x=clamp(aimX,mouthL()+r+2,mouthR()-r-2);addC(t,x,MOUTH-40-r*.2,0,60);
  dropsLeft--;dropNo++;chain=0;cascAdd=0;firstMerge=true;dropCd=.42;lastDropT=0;settleT=0;sfx.drop()}
function swapNext(){if(!has('nozoki')||state!=='play'||next.length<2)return;const t=next[0];next[0]=next[1];next[1]=t;sfx.charm()}
// ============ 縁日 ============
function startRound(){round++;if(ENDLESS){target=Infinity;score=0;dropsLeft=Infinity;dropNo=0;overT=0;settleT=0;state='play';return}target=TARGETS[round-1];score=0;dropsLeft=20+extraDrops;dropNo=0;overT=0;settleT=0;if(has('hatsu'))perm++;state='play'}
function settled(){return C.every(c=>Math.abs(c.vx)<25&&Math.abs(c.vy)<25)}
function roundTick(dt){dropCd-=dt;lastDropT+=dt;settleT+=dt;
  // あふれ
  let over=false;for(const c of C)if(c.age>1.2&&c.y-c.r<MOUTH-6&&Math.abs(c.vy)<80)over=true;
  if(over){overT+=dt;if(overT>.4)sfx.warn()}else overT=Math.max(0,overT-dt*2);
  if(overT>2.2)return'burst';
  if(!MEASURE&&score>=target&&settleT>.7&&lastDropT>.5)return'clear';
  if(dropsLeft<=0&&lastDropT>1.2&&(settled()||lastDropT>4)&&settleT>.6)return score>=target||MEASURE?'clear':'fail';
  return null}
