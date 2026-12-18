
// ============ 山道の生成 ============
const SEGL=130,NSEG=4,RES=10,INN=9,G=9.8;
const SEGN=['峠の茶屋','一の宿「杉ノ木」','二の宿「霧ヶ原」','三の宿「夜叉淵」','麓の城下'];
const MULT=[1,2,3.5,6];
const GRAD=[.13,.18,.23,.27];
let HT=null,FEAT=null,seed=0,daily=true,dayNo=today();
function genRoad(sd){const r=rng(sd);const N=(SEGL*NSEG+40)*RES;const h=new Float32Array(N);const F={stairs:[],bridges:[],rocks:[],branches:[],trees:[],lamps:[],marks:[]};
  let y=0,i=0;const put=(dx,fn)=>{const n=Math.round(dx*RES);for(let k=0;k<n&&i<N;k++,i++){y=fn(k/RES,y);h[i]=y}};
  put(INN-2,(t,y)=>y);
  for(let s=0;s<NSEG;s++){const end=(s+1)*SEGL*RES-INN*RES*.5;const gr=GRAD[s];
    while(i<end-40){const x0=i/RES;const w=r();let type;
      if(w<.26)type='slope';else if(w<.44)type='stairs';else if(w<.54)type='rocks';else if(w<.62)type='roots';else if(w<.72&&s>=1)type='ledge';else if(w<.8&&s>=1)type='bridge';else if(w<.86)type='climb';else if(w<.94&&s>=1)type='branch';else if(s>=2)type='steep';else type='slope';
      if(type==='slope'||type==='rocks'||type==='branch'){const L=4+r()*6,g2=gr*(.6+r()*.9),ph=r()*9;put(L,(t,y)=>y-g2/RES+Math.sin((x0+t)*1.3+ph)*.004);
        if(type==='rocks'){const n=1+(r()*2|0);for(let k=0;k<n;k++){const rx=x0+1+r()*(L-2);F.rocks.push({x:rx,r:.18+r()*.2})}}
        if(type==='branch')F.branches.push({x0:x0+L*.3,x1:x0+L*.3+1.4+r()*1.2,h:1.95+r()*.2})}
      else if(type==='stairs'){const n=4+(r()*6|0),run=.45+r()*.15,drop=.14+r()*.1+s*.02;F.stairs.push({x0,x1:x0+n*run,n,run});for(let k=0;k<n;k++){let first=true;put(run,(t,y)=>{if(first){first=false;return y-drop}return y})}}
      else if(type==='roots'){const L=3+r()*2;put(L,(t,y)=>y-gr/RES+(Math.sin(t*9)>.85?.012:-.004))}
      else if(type==='ledge'){const d=.42+r()*.35+s*.05;let first=true;put(.1,(t,y)=>y-d);put(2.5,(t,y)=>y-gr*.5/RES)}
      else if(type==='bridge'){const L=5+r()*4;F.bridges.push({x0,x1:x0+L,y,rope:s>=3});put(L,(t,y)=>y);}
      else if(type==='climb'){const L=2+r()*2,rise=.2+r()*.2;put(L,(t,y)=>y+rise/(L*RES))}
      else if(type==='steep'){const L=4+r()*4;put(L,(t,y)=>y-gr*2.1/RES)}}
    // 宿場の平地
    while(i<(s+1)*SEGL*RES+INN*RES*.5&&i<N){h[i]=y;i++}
    F.lamps.push({x:(s+1)*SEGL,y})}
  while(i<N){h[i]=y;i++}
  for(let k=0;k<SEGL*NSEG/3;k++){const x=k*3+r()*2;F.trees.push({x,d:r(),h:6+r()*8,s:r()<.5?-1:1})}
  for(const rk of F.rocks)rk.y=hAt(h,rk.x);
  return{h,F}}
function hAt(h,x){const f=x*RES,i=Math.floor(f);if(i<0)return h[0];if(i>=h.length-1)return h[h.length-1];return lerp(h[i],h[i+1],f-i)}
// 吊り橋のたわみ（踏んでいる位置で沈む）
function ground(x){let y=hAt(HT,x);for(const b of FEAT.bridges){if(x>b.x0&&x<b.x1){const u=(x-b.x0)/(b.x1-b.x0),pu=clamp((P.x-b.x0)/(b.x1-b.x0),0,1);const on=P.x>b.x0&&P.x<b.x1;
  y-=.12*Math.sin(Math.PI*u)+(on?.22*Math.sin(Math.PI*pu)*Math.exp(-Math.abs(u-pu)*3):0)+(b.rope?.06*Math.sin(T*2.2)*Math.sin(Math.PI*u):0)}}return y}
const slopeAt=x=>(ground(x+.15)-ground(x-.15))/.3;

// ============ 品 ============
const CARGO=[
 {id:'himono',k:'干',n:'干物と笊',d:'丈夫で安い。揺れても平気。',frag:.38,m:[3,3.2],items:[['干',40],['干',40],['干',40],['干',40],['干',40],['干',40]]},
 {id:'seto',k:'碗',n:'瀬戸物',d:'茶碗と皿。ほどほどに脆い。',frag:1,m:[4.4,4.8],items:[['碗',70],['碗',70],['皿',60],['皿',60],['碗',70],['碗',70],['皿',60],['皿',60]]},
 {id:'sake',k:'瓶',n:'酒と硝子',d:'重く、脆く、高い。左右の重さも違う。',frag:1.6,m:[5.6,7],items:[['徳',120],['徳',120],['硝',260],['徳',120],['徳',120],['硝',260]]},
];
let CG=CARGO[1];
const ival=it=>it.v*Math.pow(Math.max(0,it.c)/100,1.5);
const total=()=>B.reduce((s,b)=>s+b.items.reduce((q,it)=>q+ival(it),0),0);
const baseTotal=()=>B.reduce((s,b)=>s+b.items.reduce((q,it)=>q+it.v,0),0);

// ============ 状態 ============
let state='title',T=0,P,POLE,B=[],PT=[],shake=0,inp={walk:0,tilt:0,slow:false},fallT=0,ghost=null,rec=[],recT=0,breaks=0,marks=[],soldAt=-1,wind=0,toastT=0,earned=0;
const HL=1.0,RL=.55,SH=1.42;
function resetRun(){P={x:2,y:hAt(HT,2),vx:0,vy:0,on:true,ph:0,bob:0,face:1};POLE={th:0,om:0,tt:0,slip:0};
  B=[0,1].map(i=>{const items=[];CG.items.forEach((it,k)=>{if(k%2===i)items.push({n:it[0],v:it[1],c:100})});const s=i?1:-1;return{i,x:P.x+s*HL,y:P.y+SH-RL,vx:0,vy:0,m:CG.m[i],r:.27,items,contact:0,ex:0,ey:0}});
  PT=[];shake=0;fallT=0;rec=[];recT=0;breaks=0;soldAt=-1;SEGI=0;earned=0}
const shoulder=()=>[P.x,P.y+SH+P.bob-Math.abs(Math.sin(P.ph))*.035*Math.min(1,Math.abs(P.vx))];
const endP=i=>{const[sx,sy]=shoulder(),s=i?1:-1;return[sx+s*Math.cos(POLE.th)*HL,sy+s*Math.sin(POLE.th)*HL]};
function toast(t,s='',d=1.6){if(FASTK)return;$('toast').innerHTML=t+(s?`<small>${s}</small>`:'');$('toast').classList.add('on');toastT=d}
let FASTK=false;
function damage(b,amt,x,y){const alive=b.items.filter(it=>it.c>0);if(!alive.length||amt<=0)return;amt*=CG.frag;
  const it=alive[R()*alive.length|0];const before=it.c;it.c-=amt*(.6+R()*.8);
  if(it.c<=0){it.c=0;breaks++;sfx.shatter();shake=Math.max(shake,.12);for(let k=0;k<14;k++){const a=R()*TAU,v=1+R()*3;PT.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v+2,life:1.2,t:0,shard:1,c:CG.id==='sake'?(it.n==='硝'?'#bfe6ff':'#d8c8a8'):'#f1ece0'})}
    marks.push(x);toast(CG.id==='himono'?'ばらけた！':'割れた！',`${it.n} を失った`,1.4)}
  else if(amt>4){sfx.crack(Math.min(1,amt/20));for(let k=0;k<4;k++)PT.push({x,y,vx:(R()-.5)*2,vy:R()*2,life:.5,t:0,shard:1,c:'#e8e0d0'})}
  else sfx.clink(Math.min(1,amt/4))}
// ============ 物理 ============
function step(dt){const seg=SEGI,slip=seg>=3?1.3:1;
  if(state==='fall'){fallT-=dt;P.vx*=Math.exp(-dt*4);if(fallT<=0){state='play';POLE.th=POLE.tt=0;POLE.om=0;for(const b of B){const[ex,ey]=endP(b.i);b.x=ex;b.y=ey-RL;b.vx=b.vy=0}}}
  const play=state==='play';
  // 歩み
  const sl=slopeAt(P.x),pull=-G*sl*.3*slip;const vt=play?inp.walk*(inp.slow?.7:1.7):0;
  const brake=play&&inp.walk*P.vx<0?(seg>=3?3:5):0;
  P.vx+=((vt-P.vx)*Math.min(1,dt*(brake?brake:3.2))+pull*dt*(inp.walk*P.vx<0?.35:1));
  if(state==='fall')P.vx*=.9;P.vx=clamp(P.vx,-4.5,4.5);
  let nx=P.x+P.vx*dt;if(nx<1){nx=1;P.vx=0}
  const yg=ground(nx);
  if(P.on){if(yg>P.y+.3&&P.vx>0){P.vx=0;nx=P.x}else if(yg<P.y-.07){P.on=false;P.vy=0}else{P.y=yg}}
  P.x=nx;
  if(!P.on){P.vy-=G*dt;P.y+=P.vy*dt;const y2=ground(P.x);if(P.y<=y2){const imp=-P.vy;P.y=y2;P.on=true;P.bob=-Math.min(.25,imp*.05);sfx.thud(Math.min(1,imp/5));shake=Math.max(shake,imp*.012);if(play&&imp>3.6&&Math.abs(P.vx)>1.6)trip('転んだ！','着地で足をとられた')}}
  P.bob*=Math.exp(-dt*8);const sp=Math.abs(P.vx);if(P.on&&sp>.1){const o=Math.floor(P.ph/Math.PI);P.ph+=sp*dt*3.4;if(Math.floor(P.ph/Math.PI)!==o)sfx.step()}
  if(play&&sp>3.35)trip('転んだ！','下り坂で足がもつれた');
  // 天秤
  const[sx,sy]=shoulder();
  if(play){POLE.tt=clamp(POLE.tt+inp.tilt*1.6*dt,-.85,.85);if(!inp.tilt)POLE.tt*=Math.exp(-dt*.35)}
  let tau=0;const I=B[0].m+B[1].m+1.2;
  for(const b of B){const[ex,ey]=endP(b.i);const dx=b.x-ex,dy=b.y-ey,d=Math.hypot(dx,dy)||1,nx_=dx/d,ny_=dy/d;
    const evx=-(b.i?1:-1)*Math.sin(POLE.th)*HL*POLE.om,evy=(b.i?1:-1)*Math.cos(POLE.th)*HL*POLE.om+P.vy*0;
    const rvx=b.vx-P.vx-evx,rvy=b.vy-evy,vt2=(rvx*-ny_+rvy*nx_)**2;
    const T_=b.m*Math.max(0,G*(-ny_)+vt2/RL);const fx=T_*nx_,fy=T_*ny_;const rx=ex-sx,ry=ey-sy;tau+=rx*fy-ry*fx}
  const kp=play?42:4,kd=play?7:1;tau+=kp*(POLE.tt-POLE.th)-kd*POLE.om;
  tau+=(P.on?0:0)+(R()-.5)*sp*3;POLE.om+=tau/I*dt;POLE.om*=Math.exp(-dt*.6);POLE.th+=POLE.om*dt;
  if(state==='fall'){POLE.th=lerp(POLE.th,POLE.th>0?.9:-.9,dt*3)}
  if(play&&Math.abs(POLE.th)>.8){POLE.slip+=dt;if(POLE.slip>.3)slipOff()}else POLE.slip=Math.max(0,POLE.slip-dt);
  if(Math.abs(POLE.om)>1.2)sfx.creak(Math.min(1,Math.abs(POLE.om)/3));
  // 風
  wind=seg>=3?Math.sin(T*.7)*1.2+Math.max(0,Math.sin(T*.23+1))**8*3.5*(Math.sin(T*1.7)>0?1:-1):seg>=2?Math.sin(T*.5)*.4:0;
  // 籠
  for(const b of B){b.vy-=G*dt;b.vx+=wind*dt*.9;b.vx*=Math.exp(-dt*.25);b.vy*=Math.exp(-dt*.25);b.x+=b.vx*dt;b.y+=b.vy*dt;
    const[ex,ey]=endP(b.i);let dx=b.x-ex,dy=b.y-ey,d=Math.hypot(dx,dy);
    if(d>RL){const nx_=dx/d,ny_=dy/d;b.x=ex+nx_*RL;b.y=ey+ny_*RL;const evx=b.ex!==undefined?(ex-b.ex)/dt:0,evy=(ey-b.ey)/dt;const rv=(b.vx-evx)*nx_+(b.vy-evy)*ny_;if(rv>0){b.vx-=rv*nx_;b.vy-=rv*ny_}}
    b.ex=ex;b.ey=ey;
    // 地面
    const yg2=ground(b.x),bot=b.y-b.r;b.contact=Math.max(0,b.contact-dt);
    if(bot<yg2){const s2=slopeAt(b.x),nl=Math.hypot(-s2,1),nxg=-s2/nl,nyg=1/nl,pen=(yg2-bot)*nyg;b.x+=nxg*pen;b.y+=nyg*pen;const vn=b.vx*nxg+b.vy*nyg;
      if(vn<0){const imp=-vn;b.vx-=1.15*vn*nxg;b.vy-=1.15*vn*nyg;const tvx=b.vx-(b.vx*nxg+b.vy*nyg)*nxg;b.vx-=tvx*.12;if(play&&imp>1.3){damage(b,(imp-1.3)*13,b.x,b.y-b.r);sfx.thud(Math.min(1,imp/4))}}
      const tsp=Math.abs(b.vx-P.vx*.0);if(play&&tsp>.6){b.contact=.2;b.scr=(b.scr||0)+dt;if(b.scr>.3){b.scr=0;damage(b,1.1,b.x,b.y-b.r);sfx.scrape()}}}
    // 岩
    for(const rk of FEAT.rocks){if(Math.abs(rk.x-b.x)>1)continue;const cx=rk.x,cy=rk.y+rk.r*.7,dx2=b.x-cx,dy2=b.y-cy,dd=Math.hypot(dx2,dy2),m=b.r+rk.r;if(dd<m&&dd>.001){const nx_=dx2/dd,ny_=dy2/dd;b.x=cx+nx_*m;b.y=cy+ny_*m;const vn=b.vx*nx_+b.vy*ny_;if(vn<0){b.vx-=1.2*vn*nx_;b.vy-=1.2*vn*ny_;if(play&&-vn>.8)damage(b,(-vn-.8)*18,b.x,b.y)}}}
  }
  // 枝：天秤の端と籠の縄
  for(const br of FEAT.branches){if(P.x<br.x0-2||P.x>br.x1+2)continue;const by=hAt(HT,(br.x0+br.x1)/2)+br.h;
    for(const i of[0,1]){const[ex,ey]=endP(i);if(ex>br.x0&&ex<br.x1&&ey>by-.08&&ey<by+.25){const s=i?1:-1;POLE.om-=s*2.4;POLE.th-=s*.06;if(play){damage(B[i],5,ex,ey);sfx.thud(.6);shake=Math.max(shake,.06)}}}
    if(sx>br.x0&&sx<br.x1&&sy+.2>by&&play){/* 頭は笠で受ける */}}
  // 破片
  for(const p of PT){p.t+=dt;p.vy-=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const yg3=ground(p.x);if(p.y<yg3){p.y=yg3;p.vy*=-.3;p.vx*=.6}}PT=PT.filter(p=>p.t<p.life);
  // 記録
  recT-=dt;if(recT<=0){recT=.1;rec.push([Math.round(P.x*100),Math.round(P.y*100),Math.round(POLE.th*1000)])}
}
function trip(t,s){if(state!=='play')return;state='fall';fallT=1.6;sfx.fall();shake=.25;toast(t,s,1.6);for(const b of B){damage(b,26,b.x,b.y);damage(b,12,b.x,b.y)}marks.push(P.x)}
function slipOff(){if(state!=='play')return;const low=POLE.th>0?0:1;state='fall';fallT=1.3;sfx.fall();toast('籠が滑り落ちた！','天秤を傾けすぎた',1.6);damage(B[low],40,B[low].x,B[low].y);damage(B[low],22,B[low].x,B[low].y);marks.push(P.x)}
