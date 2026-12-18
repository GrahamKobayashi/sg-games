
/* ================= 区間の定義 ================= */
const LEGS=[
 {name:'棚田の里',time:'朝',L:3400,valW:80,wallW:150,mtn:140,clear:24,amp:120,freq:1/750,hill:50,drop:90,
  sky:['#5aa8ee','#e8f4ff'],fog:'#d7e9f7',fogD:1/1150,sun:[-.45,.62,-.35],sunC:[.92,.87,.78],amb:[.36,.43,.54],
  grass:'#79bf4c',grass2:'#a8d75c',rock:'#8f8878',snow:'#f1f5f7',water:'#5aa9cf',sand:'#d7c78f',terrace:1,snowH:999,
  trees:['round','round','sakura','pine'],treeDen:.36,villages:4,roof:['#8a6a3c','#3e4b6a'],
  hz:{},ups:430,ringGap:[90,170],
  text:'朝露の光る棚田を抜けて、川沿いの里へ。最初の区間は風もやさしい。輪をくぐる感覚と、上昇気流の乗り方を覚えよう。',
  intro:{k:'輪',n:'風の輪と上昇気流',d:'白い輪をくぐると加速し、追い風が溜まる。立ちのぼる光の粒の中では、紙がふわりと持ち上がる。'}},
 {name:'竹林の谷',time:'昼前',L:3800,valW:58,wallW:110,mtn:160,clear:24,amp:150,freq:1/600,hill:60,drop:110,
  sky:['#4fa3e6','#e2f5ec'],fog:'#d3eadb',fogD:1/950,sun:[-.35,.7,-.3],sunC:[.92,.89,.8],amb:[.35,.45,.44],
  grass:'#5aa244',grass2:'#88bb4c',rock:'#7d7a6c',snow:'#f1f5f7',water:'#4f9fb5',sand:'#c9bd8c',snowH:999,
  trees:['bamboo','bamboo','bamboo','round'],treeDen:.44,villages:2,roof:['#8a6a3c'],
  hz:{crow:520},ups:460,ringGap:[80,160],
  text:'青竹がどこまでも続く細い谷。日差しがまだらに落ちる中、烏たちが谷を行き来している。',
  intro:{k:'烏',n:'烏の群れ',d:'谷を横切って飛ぶ烏。ぶつかると大きく減速する。群れの隙間を抜けよう。'}},
 {name:'滝の渓谷',time:'昼',L:4200,valW:44,wallW:40,mtn:230,clear:30,amp:170,freq:1/520,hill:70,drop:150,canyon:1,
  sky:['#3b8fe4','#e6f1fa'],fog:'#e3ece8',fogD:1/900,sun:[-.3,.8,-.25],sunC:[.92,.88,.82],amb:[.4,.42,.5],
  grass:'#6aa84a',grass2:'#8fbf55',rock:'#b07a52',snow:'#f1f5f7',water:'#4ea3b8',sand:'#d6bd8e',snowH:999,
  trees:['pine','maple','pine'],treeDen:.22,villages:0,roof:['#8a6a3c'],
  hz:{crow:900,bridge:520,fall:640},ups:420,ringGap:[80,150],
  text:'赤い岩肌の切り立った峡谷。吊り橋が谷をまたぎ、崖のあちこちから滝が落ちる。狭いぶん速さを感じるはず。',
  intro:{k:'橋',n:'吊り橋と滝',d:'吊り橋は上か下をくぐる。滝の水煙に入ると、強く押し落とされて減速する。'}},
 {name:'夕凪の港町',time:'夕',L:4500,valW:85,wallW:140,mtn:130,clear:26,amp:170,freq:1/600,hill:30,drop:60,harbor:1,
  sky:['#4a59a6','#ffb47e'],fog:'#f0b08d',fogD:1/1000,sun:[.15,.2,.97],sunC:[1,.72,.48],amb:[.46,.42,.56],
  grass:'#6f9b4b',grass2:'#93ad57',rock:'#8a7a70',snow:'#f1f5f7',water:'#3f6fa0',sand:'#dcbd8a',snowH:999,
  trees:['pine','round','pine'],treeDen:.24,villages:7,roof:['#3e4b6a','#4f5a73','#8a6a3c'],
  hz:{crow:700,kite:300,gust:520},ups:440,ringGap:[80,150],
  text:'夕日に染まる港町。祭りの凧が空を泳ぎ、海からの横風が家並みを抜けていく。',
  intro:{k:'凧',n:'凧と横風',d:'凧の糸に絡まると墜落する。横風の区間では、矢印の向きに流される。'}},
 {name:'雪の峠',time:'薄暮',L:4800,valW:52,wallW:90,mtn:200,clear:26,amp:200,freq:1/480,hill:90,drop:120,snow:1,
  sky:['#566a9c','#dcd6ea'],fog:'#ccd2e6',fogD:1/760,sun:[-.4,.45,-.5],sunC:[.95,.9,1],amb:[.5,.54,.66],
  grass:'#e9eef8',grass2:'#dce4f3',rock:'#6c7186',snow:'#f6f8ff',water:'#b8d0e6',sand:'#d9e0ee',snowH:999,
  trees:['snowpine','snowpine','pine'],treeDen:.3,villages:2,roof:['#f4f6fb'],
  hz:{crow:900,bridge:900,gust:600,down:520,snowfall:1},ups:400,ringGap:[75,140],
  text:'日の傾いた雪の峠。吹雪が視界を奪い、山から冷たい風が吹き下ろす。上昇気流を逃さないこと。',
  intro:{k:'雪',n:'吹き下ろし',d:'青く落ちていく風の柱は、紙を地面へ押し付ける。吹雪で先が見えにくい。'}},
 {name:'雲海の社',time:'夜',L:4800,valW:60,wallW:120,mtn:220,clear:30,amp:210,freq:1/460,hill:80,drop:100,cloud:1,
  sky:['#081130','#2b3c74'],fog:'#24335e',fogD:1/900,sun:[-.3,.5,.81],sunC:[.8,.88,1.05],amb:[.4,.44,.62],stars:1,
  grass:'#3d5a52',grass2:'#4b6a5a',rock:'#4a4e66',snow:'#d8def0',water:'#c9d2f0',sand:'#8e94b0',snowH:150,
  trees:['darkpine','darkpine'],treeDen:.12,villages:0,roof:['#2b2f40'],
  hz:{crow:1100,kite:900,gust:900,down:800,bolt:300},ups:380,ringGap:[75,140],
  text:'月明かりの下、雲の海から峰だけが突き出ている。山頂の社まであと少し。雷雲が近い。',
  intro:{k:'雷',n:'雷',d:'金色の柱が立ったら、そこに雷が落ちる。光ったらすぐ横へ逃げよう。雲海に沈むと墜落。'}},
];
const RIVALS=[{n:'紅葉',c:'#d9452b',k:.94},{n:'藍',c:'#3a5ab0',k:1.0},{n:'山吹',c:'#e7b21c',k:1.055}];

/* ================= 世界の生成 ================= */
let W=null;
function makeWorld(li,seed,lite){
  const C=LEGS[li],R=mulberry(seed*131+li*7919+17),S=(seed*13+li*101)&0xffff;
  const L=C.L,ph=[R()*TAU,R()*TAU,R()*TAU,R()*TAU],A1=C.amp,A2=C.amp*.42,f1=C.freq,f2=C.freq*2.3;
  const PX=z=>A1*Math.sin(z*f1+ph[0])*sstep(-50,600,z)+A2*(Math.sin(z*f2+ph[1])-Math.sin(ph[1]))*sstep(-200,300,z);
  const PXd=z=>(PX(z+2)-PX(z-2))/4;
  const Y0=160;
  const YF=z=>Y0-C.drop*clamp(z/L,0,1)+C.hill*(vnoise(z*.0022,.5,S+9)-.5)*2+C.hill*.4*(vnoise(z*.006,3.5,S+11)-.5);
  const PY=z=>YF(z)+C.clear;
  const seaZ0=L*.28,seaZ1=L*.82,seaSide=R()<.5?-1:1;
  const seaM=(x,z)=>C.harbor?sstep(seaZ0,seaZ0+250,z)*(1-sstep(seaZ1-250,seaZ1,z))*sstep(C.valW*.15,C.valW*.55,(x-PX(z))*seaSide):0;
  const WL=z=>YF(z)-(C.harbor?4:3);
  const CY=C.cloud?(z=>YF(z)+2):null;
  // 雲海の峰
  const spires=[];
  if(C.cloud){for(let z=260;z<L+200;z+=60+R()*70){const mid=R()<.2;const sd=R()<.5?-1:1;
    spires.push({x:PX(z)+(mid?(R()-.5)*C.valW*.5:sd*C.valW*(.6+R()*.9)),z,r:mid?14+R()*6:16+R()*20,h:mid?C.clear+15+R()*30:C.clear+20+R()*70})}}
  const spB={};spires.forEach(s=>{const b=Math.floor(s.z/100);for(let k=b-1;k<=b+1;k++)(spB[k]=spB[k]||[]).push(s)});
  const RIM=C.valW+C.wallW+(C.canyon?120:230);
  function H(x,z){
    const pz=clamp(z,-400,L+700),cx=PX(pz),d=Math.abs(x-cx),f=YF(pz);
    const n1=fbm(x*.0045,z*.0045,S,3),n2=vnoise(x*.035,z*.035,S+5);
    let w=sstep(C.valW*.5,C.valW+C.wallW,d+(n1-.5)*50);
    let h;
    if(C.canyon){w=sstep(C.valW*.75,C.valW+C.wallW,d+(n1-.5)*26);h=f+(n2-.5)*3+Math.pow(w,1.6)*(C.mtn*(.75+n1*.6))}
    else h=f+(n2-.5)*4+w*w*(C.mtn*(.55+n1*.95));
    if(C.terrace&&w>.08&&w<.75){const st=5.5,q=Math.floor(h/st)*st;h=lerp(h,q+.5,.9)}
    const rv=1-sstep(9,C.canyon?28:24,d);h-=rv*7;
    if(C.harbor){const m=seaM(x,z);if(m>0)h=lerp(h,WL(z)-8,m)}
    if(C.cloud){h-=26*(1-w);const b=spB[Math.floor(z/100)];if(b)for(const s of b){const dx=x-s.x,dz=z-s.z,q=(dx*dx+dz*dz)/(s.r*s.r);if(q<9)h=Math.max(h,f+s.h*Math.exp(-q)-6+(n2-.5)*6)}}
    if(z<-60)h+=sstep(-60,-300,z)*90;
    h+=sstep(RIM-170,RIM,d)*C.mtn*.9;
    return h;
  }
  let arc=0;for(let z=0;z<L;z+=10)arc+=Math.hypot(PX(z+10)-PX(z),10);
  const w={arc,C,li,L,PX,PXd,YF,PY,H,WL,CY,seed,R,chunks:[],rings:[],ups:[],downs:[],gusts:[],flocks:[],bridges:[],falls:[],kites:[],bolts:[],cps:[L*.25,L*.5,L*.75],obs:{},boxes:{},spires,lanterns:[]};
  W=w;
  const addCyl=(x,z,r,y0,y1)=>{const b=Math.floor(z/50);for(let k=b-1;k<=b+1;k++)(w.obs[k]=w.obs[k]||[]).push({x,z,r,y0,y1})};
  const addBox=(o)=>{const b=Math.floor(o.cz/50),n=Math.ceil(o.hl/50)+1;for(let k=b-n;k<=b+n;k++)(w.boxes[k]=w.boxes[k]||[]).push(o)};
  w.addCyl=addCyl;
  /* ---- 地形メッシュ ---- */
  const step=C.canyon?11:14;
  let mnx=1e9,mxx=-1e9;for(let z=-300;z<=L+700;z+=20){const x=PX(z);mnx=Math.min(mnx,x);mxx=Math.max(mxx,x)}
  const ext=RIM+20;
  const x0=Math.floor((mnx-ext)/step)*step,nx=Math.ceil((mxx-mnx+2*ext)/step)+1,z0=-320,nz=Math.ceil((L+1000)/step)+1;
  const ROWS=20,nch=Math.ceil((nz-1)/ROWS);
  const chunkM=[];for(let k=0;k<nch;k++)chunkM.push(new Mesh());
  w.chunkOf=z=>chunkM[clamp(Math.floor((z-z0)/step/ROWS),0,nch-1)];
  const pal={g:hex(C.grass),g2:hex(C.grass2),r:hex(C.rock),s:hex(C.snow),wa:hex(C.water),sa:hex(C.sand)};
  const tcol=(x,z,h,ny,wet)=>{
    if(wet){const c=pal.wa,n=vnoise(x*.05,z*.05,S+3)*.08;return[c[0]+n,c[1]+n,c[2]+n]}
    const f=YF(z),rel=h-f,n=vnoise(x*.02,z*.02,S+7),n3=hash2(Math.floor(x/step),Math.floor(z/step),S);
    let c;
    if(ny<(C.canyon?.8:.66)){c=pal.r;if(C.canyon){const band=Math.floor((h+n*4)/7)&3;c=mixc(c,[.93,.72,.52],[0,.25,.1,.4][band]);}c=mixc(c,[c[0]*.85,c[1]*.85,c[2]*.85],n3)}
    else if(rel>C.snowH||(C.snow&&ny<.8&&rel>40))c=pal.s;
    else{c=mixc(pal.g,pal.g2,clamp(n*1.4-.2,0,1));c=mixc(c,[c[0]*.9,c[1]*.92,c[2]*.88],n3*.8);
      if(rel<2.5&&!C.snow&&!C.cloud)c=mixc(c,pal.sa,.6);
      if(C.terrace&&rel>6&&rel<C.mtn*.6&&ny>.9){const t=Math.floor(h/5.5)&1;c=t?mixc(c,[.55,.78,.62],.45):mixc(c,[.75,.86,.38],.3)}}
    return c};
  const HG=new Float32Array(nx*nz),WG=new Uint8Array(nx*nz);
  for(let j=0;j<nz;j++){const z=z0+j*step,wl=WL(z);for(let i=0;i<nx;i++){const x=x0+i*step;let h=H(x,z);if(h<wl){h=wl;WG[j*nx+i]=1}HG[j*nx+i]=h}}
  w.HG=HG;w.gx0=x0;w.gz0=z0;w.gstep=step;w.gnx=nx;w.gnz=nz;
  for(let ch=0;ch<nch;ch++){
    const m=chunkM[ch],a=m.a;
    for(let j=ch*ROWS;j<Math.min((ch+1)*ROWS,nz-1);j++){
      const za=z0+j*step,zb=za+step;
      // 通路から遠いところは粗く（端の山）
      for(let i=0;i<nx-1;i++){
        const xa=x0+i*step,xb=xa+step;
        const k=j*nx+i,ha=HG[k],hb=HG[k+1],hc=HG[k+nx],hd=HG[k+nx+1];
        const pa=[xa,ha,za],pb=[xb,hb,za],pc=[xa,hc,zb],pd=[xb,hd,zb];
        const diag=((i+j)&1)===0;
        const T=diag?[[pa,pb,pd],[pa,pd,pc]]:[[pa,pb,pc],[pb,pd,pc]];
        const wv=diag?[[WG[k],WG[k+1],WG[k+nx+1]],[WG[k],WG[k+nx+1],WG[k+nx]]]:[[WG[k],WG[k+1],WG[k+nx]],[WG[k+1],WG[k+nx+1],WG[k+nx]]];
        for(let ti=0;ti<2;ti++){const t=T[ti],wet=wv[ti][0]&&wv[ti][1]&&wv[ti][2];
          let n=V.cr(V.sub(t[1],t[0]),V.sub(t[2],t[0]));if(n[1]<0)n=V.sc(n,-1);n=V.nm(n);
          const cx=(t[0][0]+t[1][0]+t[2][0])/3,cz=(t[0][2]+t[1][2]+t[2][2])/3,cy=(t[0][1]+t[1][1]+t[2][1])/3;
          const c=tcol(cx,cz,cy,n[1],wet);
          const A=wet?.5:1;
          for(const p of t)a.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],A);
        }
      }
    }
  }
  /* ---- 雲海 ---- */
  if(C.cloud){
    const cs=24,cw=C.valW+C.wallW+200;
    for(let z=-200;z<L+700;z+=cs){const m=w.chunkOf(z+cs/2);
      for(let x=-cw;x<cw;x+=cs){
        const P=(xx,zz)=>{const X=PX(zz)+xx;return[X,CY(zz)+fbm(X*.03,zz*.03,S+40,2)*7-1,zz]};
        const p0=P(x,z),p1=P(x+cs,z),p2=P(x+cs,z+cs),p3=P(x,z+cs);
        const n=vnoise(p0[0]*.01,z*.01,S+41);const c=mixc([.80,.84,.97],[.95,.95,1],n);
        m.tri(p0,p1,p2,c,null);m.tri(p0,p2,p3,mixc(c,[.7,.75,.92],.25),null)}}
  }
  /* ---- 物見櫓（出発点） ---- */
  {const m=w.chunkOf(0),x=PX(0),base=H(x,-4),top=PY(0)-9,wd=hex('#7a5638');
    for(const dx of[-2.5,2.5])for(const dz of[-2.5,2.5])m.box(x+dx,(base+top)/2-1,-4+dz,.7,top-base+2,.7,wd);
    m.box(x,top,-4,7,1,7,hex('#9a7048'));
    for(const dx of[-3.2,3.2])for(const dz of[-3.2,3.2])m.box(x+dx,top+1.3,-4+dz,.4,1.6,.4,wd);m.box(x+3.2,top+5,-4-3.2,.3,9,.3,wd);m.tri([x+3.2,top+9.4,-7.2],[x+3.2,top+6.8,-7.2],[x+7,top+8.1,-7.2],hex('#e4502f'),[x+3.2,top+8,-9]);}
  /* ---- 関所（大鳥居）とゴール ---- */
  const torii=(z,goal)=>{const m=w.chunkOf(z),cx=PX(z),t=V.nm([PXd(z),0,1]),ac=[t[2],0,-t[0]],r=Math.atan2(t[0],t[2]);
    const half=C.valW*(goal?.82:.72)+4,top=PY(z)+54,red=goal?hex('#e8b22c'):hex('#e0452a'),blk=hex('#262833');
    for(const s of[-1,1]){const x=cx+ac[0]*half*s,zz=z+ac[2]*half*s,b=H(x,zz)-4;
      m.box(x,(b+top)/2,zz,3.2,top-b,3.2,red,r);m.box(x,b+3,zz,4.4,6,4.4,blk,r);addCyl(x,zz,2.6,b,top+6)}
    m.box(cx,top-6,z,half*2+4,2.4,2.2,red,r);m.box(cx,top+1.2,z,half*2+22,2.8,3.4,blk,r);
    m.box(cx,top-1.4,z,half*2+14,2.2,2.8,red,r);m.box(cx,top-3.4,z,2,4,1.4,hex('#262833'),r);
    if(goal){for(let k=-6;k<=6;k++){const x=cx+ac[0]*k*half/7,zz=z+ac[2]*k*half/7;w.lanterns.push([x,top-9,zz]);m.box(x,top-9,zz,1.6,2.4,1.6,hex('#ffdf8a'),r)}}
    // 紙垂（しで）
    for(let k=-4;k<=4;k++){const x=cx+ac[0]*k*half/4.5,zz=z+ac[2]*k*half/4.5;m.tri([x,top-7,zz],[x+ac[0]*1.6,top-7,zz+ac[2]*1.6],[x+ac[0]*.8,top-11,zz+ac[2]*.8],[1,1,1],[x+t[0],top-9,zz+t[2]])}
  };
  w.cps.forEach(z=>torii(z,0));torii(L,1);
  if(lite)return w;
  /* ---- 木 ---- */
  const TC={round:[hex('#4f9a3a'),hex('#6cb349')],sakura:[hex('#f3b9cc'),hex('#f7cfdc')],pine:[hex('#2f6b3f'),hex('#3c7d47')],maple:[hex('#d9622f'),hex('#e88a37')],
    snowpine:[hex('#3c5f55'),hex('#f2f5fb')],darkpine:[hex('#22383a'),hex('#2b4645')],bamboo:[hex('#6fae4a'),hex('#8cc35a')]};
  const trunk=hex('#6b4a32');
  const nT=Math.floor(L*C.treeDen);
  for(let k=0;k<nT;k++){
    const z=-100+R()*(L+500),sd=R()<.5?-1:1,d=C.valW*(.45+R()*(C.canyon?.9:1.5))+(C.canyon?C.valW*.3:0);
    const x=PX(z)+sd*d,h=H(x,z);if(h<=WL(z)+.6||(CY&&h<CY(z)+2))continue;
    const sl=Math.abs(H(x+3,z)-h)+Math.abs(H(x,z+3)-h);if(sl>(C.canyon?2.4:3.4))continue;
    if(Math.abs(z-L)<30||w.cps.some(c=>Math.abs(c-z)<12))continue;
    const ty=C.trees[Math.floor(R()*C.trees.length)],m=w.chunkOf(z),tc=TC[ty],s=.8+R()*.6;if(ty==='bamboo'&&d<C.valW*.62)continue;
    if(ty==='round'||ty==='sakura'||ty==='maple'){m.cyl(x,h-1,z,.45*s,4*s,4,trunk);m.blob(x,h+5.5*s,z,3.6*s,.9,tc[R()<.5?0:1],R,.25);if(R()<.5)m.blob(x+1.8*s,h+4.2*s,z+1*s,2.4*s,.85,tc[1],R,.2);
      if(d<C.valW*1.1)addCyl(x,z,3.2*s,h-2,h+9*s)}
    else if(ty==='bamboo'){const n=4+Math.floor(R()*5),hh=(16+R()*12)*s;for(let i=0;i<n;i++){const bx=x+(R()-.5)*5,bz=z+(R()-.5)*5,bh=hh*(.8+R()*.3);m.cyl(bx,h-1,bz,.32,bh,3,tc[R()<.5?0:1]);m.cone(bx,h+bh-3.5,bz,1.8,5,4,hex('#7dba4f'),hex('#93c95c'))}
      if(d<C.valW*1.2)addCyl(x,z,3.6,h-2,h+hh+1)}
    else{const dk=ty==='snowpine';m.cyl(x,h-1,z,.4*s,3*s,4,trunk);m.cone(x,h+1.8*s,z,3.4*s,6*s,6,tc[0]);m.cone(x,h+5*s,z,2.5*s,5.2*s,6,dk?tc[1]:tc[1]);if(dk)m.cone(x,h+8.4*s,z,1.3*s,2.4*s,5,tc[1]);
      if(d<C.valW*1.1)addCyl(x,z,2.6*s,h-2,h+10.5*s)}
  }
  /* ---- 村 ---- */
  for(let v=0;v<C.villages;v++){
    const vz=L*(.08+.84*(v+R()*.6)/C.villages),sd=R()<.5?-1:1,nh=6+Math.floor(R()*8);
    for(let i=0;i<nh;i++){const z=vz+(R()-.5)*160,d=C.valW*(.32+R()*.75),x=PX(z)+sd*(C.harbor&&sd===seaSide?-1:1)*d,h=H(x,z);
      if(h<=WL(z)+.8)continue;if(Math.abs(H(x+4,z)-h)>3)continue;
      const m=w.chunkOf(z),r=Math.atan2(PXd(z),1)+(R()<.5?0:Math.PI/2)+(R()-.5)*.3,wd=5+R()*4,dp=4.5+R()*3,ht=3.4+R()*1.2;
      const rc=hex(C.roof[Math.floor(R()*C.roof.length)]);
      m.box(x,h+ht/2-1.5,z,wd,ht+3,dp,hex(C.snow?'#c9b9a0':'#e9dfca'),r);m.roof(x,h+ht-1.5,z,wd+1.4,dp+1.4,2.6+R(),rc,r);
      addCyl(x,z,Math.max(wd,dp)*.6,h-3,h+ht+2.5);
      if(C.harbor&&R()<.25){w.lanterns.push([x,h+ht+.5,z])}}
  }
  /* 港：船と灯台 */
  if(C.harbor){for(let i=0;i<14;i++){const z=seaZ0+300+R()*(seaZ1-seaZ0-500),x=PX(z)+seaSide*C.valW*(.9+R()*1.6),wl=WL(z),m=w.chunkOf(z),r=R()*TAU;
      m.box(x,wl+.6,z,2.6,1.4,7,hex('#7a5a3c'),r);m.box(x,wl+1.5,z,2,.4,5,hex('#9a7a5a'),r);if(R()<.6){m.box(x,wl+5,z,.3,7,.3,hex('#5a4030'),r);m.tri([x,wl+8,z],[x,wl+2.5,z],[x+Math.cos(r)*3,wl+2.5,z-Math.sin(r)*3],hex('#f2ead8'),[x,wl+5,z+3])}}
    const lz=(seaZ0+seaZ1)/2,lx=PX(lz)+seaSide*C.valW*1.25,lh=Math.max(H(lx,lz),WL(lz)),m=w.chunkOf(lz);
    m.cyl(lx,lh-2,lz,3,22,8,hex('#f2ece0'));m.cyl(lx,lh+12,lz,3.05,3,8,hex('#d9452b'));m.box(lx,lh+21.5,lz,3,3,3,hex('#ffe9a8'));m.cone(lx,lh+23,lz,3,3,8,hex('#d9452b'));w.lanterns.push([lx,lh+21.5,lz]);addCyl(lx,lz,3.5,lh-3,lh+27)}
  /* 社（ゴールの先の山頂） */
  if(C.cloud){const z=L+120,x=PX(z),h=H(x,z),m=w.chunkOf(z);m.box(x,h+4,z,16,8,11,hex('#c43c2a'));m.roof(x,h+8,z,20,15,6,hex('#2b2f40'));
    for(const s of spires){if(s.z<L&&R()<.35){const hh=H(s.x,s.z);if(hh>(CY(s.z)+6)){const mm=w.chunkOf(s.z);mm.box(s.x,hh+1,s.z,2.2,2.2,2.2,hex('#ffd27a'));w.lanterns.push([s.x,hh+1.5,s.z])}}}
  }
  /* ---- 当たり判定：峰 ---- */
  /* ---- 風の輪 ---- */
  let z=170,cnt=0;
  const pats=['line','slalom','arc','dive','spiral','wave'];
  while(z<L-120){
    const pat=pats[Math.floor(R()*pats.length)],n=5+Math.floor(R()*4),sp=34+R()*12,o0=(R()-.5)*C.valW*.6,oy0=(R()-.5)*12;
    for(let k=0;k<n;k++){const zz=z+k*sp;if(zz>L-60)break;if(w.cps.some(c=>Math.abs(c-zz)<14))continue;
      let ox=o0,oy=oy0;const t=k/(n-1);
      if(pat==='slalom')ox=Math.sin(k*1.2)*C.valW*.38;else if(pat==='arc')oy=oy0+Math.sin(t*Math.PI)*16-4;else if(pat==='dive')oy=12-t*24;
      else if(pat==='spiral'){ox=o0+Math.cos(k*.9)*9;oy=oy0+Math.sin(k*.9)*9}else if(pat==='wave'){ox=o0+(t-.5)*C.valW*.6;oy=Math.sin(t*TAU)*10}
      ox=clamp(ox,-C.valW*.55,C.valW*.55);
      let x=PX(zz)+ox,y=PY(zz)+oy;const g=H(x,zz);y=Math.max(y,g+9,CY?CY(zz)+9:-1e9);y=Math.min(y,PY(zz)+42);
      if(spires.some(s=>Math.hypot(s.x-x,s.z-zz)<s.r*1.6&&H(x,zz)>y-12))continue;
      const t3=V.nm([PXd(zz),0,1]);
      w.rings.push({x,y,z:zz,n:t3,got:0,miss:0,gold:0,a:0,i:cnt++})}
    z+=n*sp+C.ringGap[0]+R()*(C.ringGap[1]-C.ringGap[0]);
  }
  /* ---- 上昇気流 ---- */
  for(let z=260+R()*120;z<L-100;z+=C.ups*(.75+R()*.5)){const x=PX(z)+(R()-.5)*C.valW*.6;w.ups.push({x,z,r:15+R()*5,str:30,y0:H(x,z)})}
  const hz=C.hz;
  if(hz.down)for(let z=500+R()*200;z<L-200;z+=hz.down*(.7+R()*.6)){const x=PX(z)+(R()-.5)*C.valW*.7;w.downs.push({x,z,r:15+R()*6,str:24})}
  if(hz.gust)for(let z=400+R()*200;z<L-250;z+=hz.gust*(.7+R()*.6)){w.gusts.push({z0:z,z1:z+110+R()*80,dir:R()<.5?-1:1,str:13+R()*7})}
  if(hz.crow)for(let z=380+R()*150;z<L-150;z+=hz.crow*(.7+R()*.6)){w.flocks.push({z,trig:0,birds:[]})}
  if(hz.bolt)for(let z=400+R()*100;z<L-100;z+=hz.bolt*(.75+R()*.5)){w.bolts.push({z,trig:0,t:0,x:0,y:0})}
  if(hz.bridge)for(let z=600+R()*200;z<L-200;z+=hz.bridge*(.75+R()*.5)){if(w.cps.some(c=>Math.abs(c-z)<60))continue;
    const t=V.nm([PXd(z),0,1]),ac=[t[2],0,-t[0]],r=Math.atan2(t[0],t[2]),cx=PX(z),yb=PY(z)+(R()<.5?-7:5)+(R()-.5)*4,hl=C.valW+C.wallW*.6+12,m=w.chunkOf(z);
    m.box(cx,yb,z,hl*2,1,4.6,hex('#8a6440'),r);
    for(let k=-Math.floor(hl/3);k<=Math.floor(hl/3);k++){const x=cx+ac[0]*k*3,zz=z+ac[2]*k*3;m.box(x,yb+.55,zz,2.4,.25,4.8,hex(k&1?'#a07a52':'#94704a'),r)}
    for(const s of[-1,1]){m.box(cx+t[0]*2.3*s,yb+2.6,z+t[2]*2.3*s,hl*2,.35,.35,hex('#d9c7a0'),r);
      for(let k=-Math.floor(hl/6);k<=Math.floor(hl/6);k++){const x=cx+ac[0]*k*6+t[0]*2.3*s,zz=z+ac[2]*k*6+t[2]*2.3*s;m.box(x,yb+1.3,zz,.25,2.6,.25,hex('#d9c7a0'),r)}}
    w.bridges.push({z,y:yb});addBox({cx,cz:z,ux:ac[0],uz:ac[2],hl,hw:2.8,y0:yb-1.2,y1:yb+3.2,kind:'橋'})}
  if(hz.fall)for(let z=500+R()*200;z<L-200;z+=hz.fall*(.7+R()*.6)){
    const sd=R()<.5?-1:1,t=V.nm([PXd(z),0,1]),ac=[t[2],0,-t[0]],wx=PX(z)+ac[0]*sd*(C.valW*.7),wz=z+ac[2]*sd*(C.valW*.7),top=PY(z)+70,bot=WL(z),m=w.chunkOf(z);
    for(let k=0;k<5;k++){const o=(k-2)*2.2;m.box(wx+t[0]*o-ac[0]*sd*k*.6,(top+bot)/2,wz+t[2]*o-ac[2]*sd*k*.6,2.6,top-bot,1.2,mixc([.78,.9,1],[1,1,1],k/4),Math.atan2(t[0],t[2]))}
    const fx2=wx-ac[0]*sd*10,fz2=wz-ac[2]*sd*10;
    w.falls.push({x:fx2,z:fz2,r:15,top,bot,wx,wz})}
  if(hz.kite)for(let z=420+R()*120;z<L-150;z+=hz.kite*(.7+R()*.6)){
    const ox=(R()-.5)*C.valW*.9,x=PX(z)+ox,y=PY(z)+(R()-.5)*16,sd=ox>0?1:-1,ax=PX(z-30)+sd*C.valW*1.05,az=z-30;
    const cols=['#d9452b','#2f5fb3','#e7b21c','#2a8a5a','#ffffff'];
    w.kites.push({x,y,z,ax,ay:H(ax,az),az,ph:R()*TAU,c:hex(cols[Math.floor(R()*cols.length)]),cx:x,cy:y,cz:z})}
  /* 峰の当たり判定 */
  for(const s of spires)addCyl(s.x,s.z,s.r*.55,-1e4,YF(s.z)+s.h*.7);
  w.mesh=chunkM.map((m,k)=>({z0:z0+k*ROWS*step,z1:z0+(k+1)*ROWS*step,m}));
  return w;
}
function uploadWorld(w){
  if(!GLOK)return;
  if(w.gpu)return;
  w.gpu=w.mesh.map(c=>({z0:c.z0-60,z1:c.z1+60,g:upload(c.m.a)}));
  w.mesh.forEach(c=>c.m.a=null);
}
function freeWorld(w){if(w&&w.gpu&&GLOK)w.gpu.forEach(c=>gl.deleteBuffer(c.g.b))}
// 地面の高さ（描画メッシュと同じ格子で補間）
function groundAt(x,z){
  const w=W,s=w.gstep,fx=(x-w.gx0)/s,fz=(z-w.gz0)/s,i=Math.floor(fx),j=Math.floor(fz);
  if(i<0||j<0||i>=w.gnx-1||j>=w.gnz-1)return w.H(x,z);
  const u=fx-i,v=fz-j,k=j*w.gnx+i,G=w.HG;
  const diag=((i+j)&1)===0;
  if(diag){return u>v? G[k]+(G[k+1]-G[k])*u+(G[k+w.gnx+1]-G[k+1])*v : G[k]+(G[k+w.gnx+1]-G[k+w.gnx])*u+(G[k+w.gnx]-G[k])*v}
  return u+v<1? G[k]+(G[k+1]-G[k])*u+(G[k+w.gnx]-G[k])*v : G[k+w.gnx+1]+(G[k+w.gnx]-G[k+w.gnx+1])*(1-u)+(G[k+1]-G[k+w.gnx+1])*(1-v);
}
