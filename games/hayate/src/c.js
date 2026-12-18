/* ================= 峡谷 ================= */
const CL=100,SHIP_R=.9;
let SEED=1;
const PX=z=>Math.sin(z/430+SEED%7)*26+Math.sin(z/1130+SEED%11)*40;
const PXd=z=>(PX(z+1)-PX(z-1))/2;
const HW=z=>Math.max(12,23+8*Math.sin(z/650+SEED%5)-Math.min(7,z/3000));
const COL={rock:hex('#8a4a36'),rock2:hex('#6a3428'),rockT:hex('#b0684a'),sand:hex('#9a6a4a'),sand2:hex('#7e5640'),spire:hex('#2a1a2a'),glow:hex('#ff3a4a'),pillar:hex('#5a4a48'),metal:hex('#7a7a80'),wreck:hex('#3a3230')};
const chunks=new Map();
function chunkSeed(i){return rng(SEED*7919+i*104729+17)}
function genChunk(i){const r=chunkSeed(i),z0=i*CL,z1=z0+CL,m=new Mesh(),obs=[],sliders=[],deco=[];
  // 地面
  const S=10;for(let z=z0;z<z1;z+=S){const xa=PX(z),xb=PX(z+S),wa=HW(z)+40,wb=HW(z+S)+40;for(let k=0;k<8;k++){const f0=k/8,f1=(k+1)/8;const c=((k+(z/S|0))%2)?COL.sand:COL.sand2;const j=.94+hash2(k,z|0,SEED)*.12;
    m.quad([xa-wa+2*wa*f0,0,z],[xa-wa+2*wa*f1,0,z],[xb-wb+2*wb*f1,0,z+S],[xb-wb+2*wb*f0,0,z+S],[c[0]*j,c[1]*j,c[2]*j],null)}}
  // 崖
  for(const sd of[-1,1]){for(let z=z0;z<z1;z+=S){const h0=28+fbm(z/60,sd*5,SEED,3)*50,h1=28+fbm((z+S)/60,sd*5,SEED,3)*50;
    const xa=PX(z)+sd*HW(z),xb=PX(z+S)+sd*HW(z+S);const ref=[PX(z),10,z+S/2];
    const lean=4;m.quad([xa,0,z],[xb,0,z+S],[xb+sd*lean,h1,z+S],[xa+sd*lean,h0,z],COL.rock,ref);
    m.quad([xa+sd*lean,h0,z],[xb+sd*lean,h1,z+S],[xb+sd*70,h1+6,z+S],[xa+sd*70,h0+6,z],COL.rockT,[xa,h0+50,z]);
    // 地層の帯
    if((z/S|0)%2===0)m.quad([xa+sd*.6,h0*.35,z],[xb+sd*.6,h1*.35,z+S],[xb+sd*.9,h1*.42,z+S],[xa+sd*.9,h0*.42,z],COL.rock2,ref)}}
  // 遠くの異星の尖塔
  for(let k=0;k<2;k++){const sd=r()<.5?-1:1,z=z0+r()*CL,x=PX(z)+sd*(HW(z)+60+r()*160),h=90+r()*160;m.cone(x,0,z,6+r()*8,h,6,COL.spire,[COL.spire[0]*1.4,COL.spire[1]*1.2,COL.spire[2]*1.4]);deco.push([x,h,z])}
  // 障害物
  if(i>=3){const d=Math.min(1,i/120);const pat=r();const zc=z0+20+r()*50;
    const pillar=(x,z,rad,h)=>{m.cyl(x,0,z,rad,h,7,COL.pillar);m.cone(x,h,z,rad,rad*1.2,7,COL.rock2);obs.push({t:'c',x,z,r:rad,zc:z})};
    if(pat<.3){// 縫い柱
      const n=3+(r()*3|0);for(let k=0;k<n;k++){const z=z0+10+k*CL/n;const side=k%2?1:-1;const w=HW(z);pillar(PX(z)+side*w*(.15+r()*.45),z,1.6+r()*1.8,16+r()*22)}}
    else if(pat<.55){// 壁と隙間
      const z=zc,w=HW(z),cx=PX(z),gw=Math.max(6,10-d*3.5),gx=cx+(r()-.5)*(w*2-gw-4);
      const a=cx-w-6,b=gx-gw/2,c2=gx+gw/2,e=cx+w+6;for(const [x0,x1] of[[a,b],[c2,e]]){if(x1-x0<.5)continue;m.box((x0+x1)/2,7,z,x1-x0,14,2.2,COL.metal,0,hex('#9a9aa2'));obs.push({t:'b',x0,x1,z0:z-1.1,z1:z+1.1,zc:z})}
      // 柱の飾り
      m.box(b-.6,9,z,1.2,18,2.6,COL.wreck);m.box(c2+.6,9,z,1.2,18,2.6,COL.wreck)}
    else if(pat<.75){// 林立
      const n=4+(r()*5|0)+(d*4|0);for(let k=0;k<n;k++){const z=z0+r()*CL,w=HW(z);const x=PX(z)+(r()*2-1)*(w-3);if(obs.some(o=>o.t==='c'&&Math.hypot(o.x-x,o.z-z)<8))continue;pillar(x,z,1.2+r()*1.6,10+r()*26)}}
    else if(pat<.9&&i>8){// 滑る塊
      const n=1+(r()<d?1:0);for(let k=0;k<n;k++){const z=z0+25+k*40,w=HW(z);sliders.push({z,cx:PX(z),amp:w-4,ph:r()*TAU,sp:.6+r()*.8+d*.6,w:5+r()*3,zc:z})}}
    else{// 倒れた鉄骨（低いが通れない）と残骸
      const z=zc,w=HW(z),cx=PX(z),side=r()<.5?-1:1;const x0=side<0?cx-w-6:cx-w*.1+(r()*w*.3),x1=side<0?cx+w*.1-(r()*w*.3):cx+w+6;m.box((x0+x1)/2,2.4,z,x1-x0,4.8,3,COL.wreck,0,hex('#5a4a44'));obs.push({t:'b',x0,x1,z0:z-1.5,z1:z+1.5,zc:z})}}
  return{i,z0,z1,g:upload(m.a),obs,sliders,deco}}
function ensureChunks(z){const a=Math.floor(z/CL)-1,b=Math.floor((z+900)/CL);for(let i=Math.max(0,a);i<=b;i++)if(!chunks.has(i))chunks.set(i,genChunk(i));
  for(const [k,c] of chunks)if(k<a-1){if(GLOK)gl.deleteBuffer(c.g.b);chunks.delete(k)}}
function clearChunks(){for(const c of chunks.values())if(GLOK)gl.deleteBuffer(c.g.b);chunks.clear()}
function sliderX(s,t){return s.cx+Math.sin(t*s.sp+s.ph)*s.amp}
/* 共通メッシュ */
const MS={};
function buildShared(){const p=new Mesh(),w=hex('#eae6e0'),w2=hex('#c8c4c0'),red=hex('#d8303a'),dk=hex('#2a2a30');
  // 機体（機首 +z）
  const N=[0,.15,3],L=[2.4,0,-1.6],Rr=[-2.4,0,-1.6],T=[0,.1,-1.4],Tu=[0,.7,-1.2],K=[0,-.35,-.8];
  p.tri(N,L,T,w,[0,1,0]);p.tri(N,T,Rr,w2,[0,1,0]);p.tri(N,Tu,T,red,[1,1,0]);p.tri(N,T,Tu,red,[-1,1,0]);p.tri(N,L,K,dk,[0,-1,0]);p.tri(N,K,Rr,dk,[0,-1,0]);
  p.tri([1.6,0,-1.2],[2.4,0,-1.6],[2.1,.9,-1.7],red,[1,0,0]);p.tri([-1.6,0,-1.2],[-2.4,0,-1.6],[-2.1,.9,-1.7],red,[-1,0,0]);
  MS.ship=upload(p.a);
  const s=new Mesh();s.box(0,4,0,1,8,2.4,hex('#6a2a30'),0,hex('#8a3a40'));MS.slider=upload(s.a);
  const b=new Mesh();b.cyl(0,0,0,1,1,10,[1,1,1]);MS.ring=upload(b.a)}
function hitTest(x,z,rad,t){let best=null,cl=1e9;for(const c of chunks.values()){if(z<c.z0-6||z>c.z1+6)continue;
  for(const o of c.obs){if(Math.abs(o.zc-z)>6)continue;let d;if(o.t==='c')d=Math.hypot(o.x-x,o.z-z)-o.r;else{const dx=Math.max(o.x0-x,0,x-o.x1),dz=Math.max(o.z0-z,0,z-o.z1);d=Math.hypot(dx,dz)}if(d<cl){cl=d;best=o}}
  for(const s of c.sliders){if(Math.abs(s.z-z)>6)continue;const sx=sliderX(s,t);const dx=Math.max(Math.abs(x-sx)-s.w/2,0),dz=Math.max(Math.abs(z-s.z)-1.2,0);const d=Math.hypot(dx,dz);if(d<cl){cl=d;best=s}}}
  return{o:best,d:cl-rad}}
