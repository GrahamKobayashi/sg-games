
/* ================= 描画 ================= */
const CAM={p:[0,170,-12],l:[0,170,0],fov:1.1,up:[0,1,0]};
let VW=1,VH=1,DPR=1,VP=null,camR=[1,0,0],camU=[0,1,0],camF=[0,0,1],NORENDER=false;
function resize(){DPR=Math.min(window.devicePixelRatio||1,innerWidth*innerHeight>1.2e6?1.25:2);VW=innerWidth;VH=innerHeight;
  cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);fxc.width=Math.round(VW*Math.min(DPR,1.5));fxc.height=Math.round(VH*Math.min(DPR,1.5))}
addEventListener('resize',resize);resize();
function planeBasis(yaw,pitch,roll){
  const cp=Math.cos(pitch),F=[Math.sin(yaw)*cp,Math.sin(pitch),Math.cos(yaw)*cp];
  const R0=V.nm(V.cr(F,[0,1,0])),U0=V.cr(R0,F),c=Math.cos(roll),s=Math.sin(roll);
  const U=V.add(V.sc(U0,c),V.sc(R0,s));return{F,U,X:V.cr(U,F)};
}
function updateCamera(dt){
  const S=stats();
  const fy=P.yaw,F=[Math.sin(fy),0,Math.cos(fy)];
  const sp=clamp((P.v-S.vC)/(S.vC*.9),0,1);
  const dist=8.2+sp*1.8,hgt=3.1-P.pitch*3;
  let tp;
  if(P.crashT>0){tp=CAM.p}
  else tp=[P.x-F[0]*dist,P.y+hgt,P.z-F[2]*dist];
  const k=1-Math.exp(-(P.crashT>0?2:7.5)*dt);
  CAM.p=[lerp(CAM.p[0],tp[0],k),lerp(CAM.p[1],tp[1],k*.8),lerp(CAM.p[2],tp[2],k)];
  const gg=groundAt(CAM.p[0],CAM.p[2])+1.6;if(CAM.p[1]<gg)CAM.p[1]=gg;
  if(W.CY){const cy=W.CY(CAM.p[2])+2.5;if(CAM.p[1]<cy)CAM.p[1]=cy}
  const pf=planeBasis(P.yaw,P.pitch,0).F;
  const lt=[P.x+pf[0]*10,P.y+pf[1]*6+.8,P.z+pf[2]*10];
  CAM.l=[lerp(CAM.l[0],lt[0],1-Math.exp(-12*dt)),lerp(CAM.l[1],lt[1],1-Math.exp(-12*dt)),lerp(CAM.l[2],lt[2],1-Math.exp(-12*dt))];
  const tf=1.08+sp*.32+(P.boostT>0?.12:0);CAM.fov=lerp(CAM.fov,tf,1-Math.exp(-4*dt));
  const rl=-P.roll*.22;CAM.up=V.nm([Math.sin(rl)*Math.cos(fy),Math.cos(rl),-Math.sin(rl)*Math.sin(fy)]);
}
let fxN=0;
function fxPush(x,y,z,r,g,b,a,s){if(fxN>=fxArr.length/8-1)return;const o=fxN*8;fxArr[o]=x;fxArr[o+1]=y;fxArr[o+2]=z;fxArr[o+3]=r;fxArr[o+4]=g;fxArr[o+5]=b;fxArr[o+6]=a;fxArr[o+7]=s;fxN++}
function ribbon(a,b,wd,c,al,al2){
  const d=V.sub(b,a),e=V.sub(CAM.p,a),s=V.sc(V.nm(V.cr(d,e)),wd/2);
  const p0=V.add(a,s),p1=V.sub(a,s),p2=V.add(b,s),p3=V.sub(b,s),a2=al2===undefined?al:al2;
  fxPush(...p0,...c,al,0);fxPush(...p1,...c,al,0);fxPush(...p2,...c,a2,0);fxPush(...p1,...c,al,0);fxPush(...p3,...c,a2,0);fxPush(...p2,...c,a2,0);
}
function setCommon(prg,C){
  const u=prg.u;
  gl.uniformMatrix4fv(u.uVP,false,VP);
  if(u.uCam)gl.uniform3fv(u.uCam,CAM.p);
  if(u.uFog)gl.uniform3fv(u.uFog,FOGC);
  if(u.uFogD)gl.uniform1f(u.uFogD,FOGD);
}
let FOGC=[1,1,1],FOGD=.001,SUN=[0,1,0];
function drawMesh(m,M,tint,emit){gl.uniformMatrix4fv(PM.u.uM,false,M||M4.I);gl.uniform3fv(PM.u.uTint,tint||[1,1,1]);gl.uniform1f(PM.u.uEmit,emit||0);bindMesh(m);gl.drawArrays(gl.TRIANGLES,0,m.n)}
function render(dt){
  if(NORENDER||!GLOK||!W||!W.gpu)return;
  const C=W.C;
  const asp=VW/VH;
  const shk=SHAKE>0?[(Math.random()-.5)*SHAKE*.5,(Math.random()-.5)*SHAKE*.5,0]:[0,0,0];
  const eye=V.add(CAM.p,shk);
  const view=M4.look(eye,CAM.l,CAM.up),fovY=asp<1?Math.min(1.5,CAM.fov*1.22):CAM.fov;
  const far=3200;
  VP=M4.mul(M4.persp(fovY,asp,.4,far),view);
  camF=V.nm(V.sub(CAM.l,eye));camR=V.nm(V.cr(camF,CAM.up));camU=V.cr(camR,camF);
  const snowK=C.hz.snowfall?1:0;
  FOGC=hex(C.fog);FOGD=C.fogD*(1+snowK*.35);SUN=V.nm(C.sun);
  gl.viewport(0,0,cv.width,cv.height);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(FOGC[0],FOGC[1],FOGC[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // 空
  gl.useProgram(PS.p);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);
  const u=PS.u,tY=Math.tan(fovY/2);
  gl.uniform3fv(u.uR,camR);gl.uniform3fv(u.uU,camU);gl.uniform3fv(u.uF,camF);gl.uniform1f(u.uTx,tY*asp);gl.uniform1f(u.uTy,tY);
  gl.uniform3fv(u.uTop,hex(C.sky[0]));gl.uniform3fv(u.uHor,hex(C.sky[1]));gl.uniform3fv(u.uSun,SUN);gl.uniform3fv(u.uSunC,C.sunC);gl.uniform3fv(u.uFog,FOGC);
  gl.uniform1f(u.uStars,C.stars||0);gl.uniform1f(u.uT,simT);
  gl.bindBuffer(gl.ARRAY_BUFFER,QUAD);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  // 地形・静物
  gl.useProgram(PM.p);setCommon(PM,C);
  gl.uniform3fv(PM.u.uSun,SUN);gl.uniform3fv(PM.u.uSunC,C.sunC);gl.uniform3fv(PM.u.uAmb,C.amb);
  gl.uniform1f(PM.u.uFlash,FLASH*.5);gl.uniform1f(PM.u.uHFog,0);gl.uniform1f(PM.u.uHFogY,0);
  const cz=CAM.p[2],fzF=camF[2];
  for(const c of W.gpu){if(c.z1<cz-260||c.z0>cz+2400)continue;drawMesh(c.g)}
  // 輪
  const S=stats(),nr=nextRing();
  for(const r of W.rings){if(r.z<cz-20||r.z>cz+700)continue;if(r.got&&r.a>.3)continue;
    let sc=S.ringR*(r.gold?1.15:1),tint=r.gold?[1,.82,.32]:[1,1,1],em=.55;
    if(r.got){sc*=1+r.a*1.6}else if(r.miss){tint=[.55,.6,.68];em=.2}
    if(r===nr&&!r.got){const pl=.5+.5*Math.sin(simT*8);tint=r.gold?[1,.9,.5]:[1,.97+pl*.03,.8+pl*.2];em=.75;sc*=1+.04*pl}
    const Z=r.n,Y=[0,1,0],X=V.cr(Y,Z);drawMesh(MS.ring,M4.basis([r.x,r.y,r.z],X,Y,Z,sc),tint,em)}
  // 好敵手
  for(const r of RIV){if(Math.abs(r.z-cz)>600)continue;const t=simT*.5+r.ph;const ny=W.PY(r.z+3)-W.PY(r.z);
    const b=planeBasis(r.hd||0,Math.atan2(ny,3)*.6,-Math.cos(t*1.3)*.35);
    drawMesh(MS.plane,M4.basis([r.x,r.y,r.z],b.X,b.U,b.F,1.15),hex(r.c),.12)}
  // 自機
  if(mode!=='title'||true){
    const b=planeBasis(P.yaw,P.pitch,P.roll);
    let sc=1;let vis=true;
    if(P.crashT>0){sc=Math.max(.05,P.crashT/.95)*.9;}
    if(P.inv>0&&Math.floor(P.inv*12)%2===0)vis=false;
    if(vis){let X=b.X,U=b.U,F=b.F;if(P.crashT>0){const a=(1-P.crashT)*14;const c=Math.cos(a),s=Math.sin(a);X=V.add(V.sc(b.X,c),V.sc(b.U,s));U=V.cr(F,X);U=V.sc(U,-1)}
      drawMesh(MS.plane,M4.basis([P.x,P.y,P.z],X,U,F,sc),[1,1,1],.08)}
  }
  // 烏
  for(const bd of BIRDS){if(Math.abs(bd.z-cz)>400)continue;const F=V.nm([bd.vx,0,bd.vz]),Y=[0,1,0],X=V.cr(Y,F),fl=Math.sin(simT*14+bd.ph)*.8;
    const p=[bd.x,bd.y,bd.z],s=1.6;drawMesh(MS.bird,M4.basis(p,X,Y,F,s),[1,1,1]);
    for(const sd of[1,-1]){const wx=V.add(V.sc(X,Math.cos(fl)*sd),V.sc(Y,Math.sin(fl))),wy=V.cr(F,wx);drawMesh(MS.wing,M4.basis(p,wx,sd>0?wy:V.sc(wy,-1),F,s),[1,1,1])}}
  // 凧
  for(const k of W.kites){if(Math.abs(k.cz-cz)>600)continue;const dir=V.nm(V.sub([k.ax,k.ay,k.az],[k.cx,k.cy,k.cz]));
    const Z=V.nm([-dir[0]*.3,0,-1]),Y=V.nm(V.sub([0,1,0],V.sc(Z,Z[1]))),X=V.cr(Y,Z);
    drawMesh(MS.kite,M4.basis([k.cx,k.cy,k.cz],X,Y,Z,1.6),k.c,.3)}
  // ---- 効果（粒子・帯） ----
  fxN=0;
  const t=simT;
  // 上昇気流
  for(const up of W.ups){if(Math.abs(up.z-cz)>650)continue;const top=W.PY(up.z)+55,base=Math.max(up.y0,W.CY?W.CY(up.z):-1e9);
    for(let i=0;i<46;i++){const h1=hash2(i,up.z|0,3),h2=hash2(i,up.z|0,4),hh=(t*14+h1*200)%(top-base),a=h1*TAU+t*(1.2+h2),rr=up.r*(.25+.7*h2);
      fxPush(up.x+Math.cos(a)*rr,base+hh,up.z+Math.sin(a)*rr,1,.96,.78,.55*Math.sin(hh/(top-base)*Math.PI),1.3+h2)}}
  for(const dn of W.downs){if(Math.abs(dn.z-cz)>600)continue;const top=W.PY(dn.z)+55,base=W.YF(dn.z);
    for(let i=0;i<46;i++){const h1=hash2(i,dn.z|0,5),h2=hash2(i,dn.z|0,6),hh=top-base-(t*22+h1*200)%(top-base),a=h1*TAU+t*.6,rr=dn.r*(.2+.75*h2);
      fxPush(dn.x+Math.cos(a)*rr,base+hh,dn.z+Math.sin(a)*rr,.55,.75,1,.6*Math.sin(hh/(top-base)*Math.PI),1.5+h2)}}
  for(const f of W.falls){if(Math.abs(f.z-cz)>600)continue;
    for(let i=0;i<70;i++){const h1=hash2(i,f.z|0,7),h2=hash2(i,f.z|0,8),hh=f.top-f.bot-(t*40+h1*300)%(f.top-f.bot),q=h2*f.r;const ang=h1*TAU;
      fxPush(f.x+Math.cos(ang)*q,f.bot+hh,f.z+Math.sin(ang)*q,.9,.96,1,.5,2.2+h2*2)}}
  for(const g of W.gusts){if(g.z1<cz-50||g.z0>cz+500)continue;const t3=V.nm([W.PXd(g.z0),0,1]),ac=[t3[2]*g.dir,0,-t3[0]*g.dir];
    for(let i=0;i<40;i++){const h1=hash2(i,g.z0|0,9),h2=hash2(i,g.z0|0,10),zz=g.z0+h1*(g.z1-g.z0),span=W.C.valW*2.2,ph=((t*g.str*2.4+h2*span)%span)-span/2,yy=W.PY(zz)+(h2-.5)*40;
      const a=[W.PX(zz)+ac[0]*ph,yy,zz+ac[2]*ph],b=V.add(a,V.sc(ac,6));ribbon(a,b,.35,[1,1,1],0,.5)}}
  // 雪
  if(snowK){for(let i=0;i<260;i++){const h1=hash2(i,1,11),h2=hash2(i,2,11),h3=hash2(i,3,11),B=70;
    const x=CAM.p[0]+((h1*B-(CAM.p[0])+t*3)%B+B)%B-B/2,z=CAM.p[2]+((h3*B-CAM.p[2]+t*6)%B+B)%B-B/2,y=CAM.p[1]+(((h2*B-t*9-CAM.p[1])%B)+B)%B-B/2;
    fxPush(x,y,z,1,1,1,.85,.5)}}
  // 灯り
  for(const l of W.lanterns){if(Math.abs(l[2]-cz)>900)continue;fxPush(l[0],l[1],l[2],1,.8,.45,.8,9)}
  // 輪の芯のきらめき
  for(const r of W.rings){if(r.got||r.miss||r.z<cz||r.z>cz+400)continue;const a=t*2+r.i;for(let i=0;i<4;i++){const q=a+i*Math.PI/2;fxPush(r.x+Math.cos(q)*S.ringR*r.n[2],r.y+Math.sin(q)*S.ringR,r.z-Math.cos(q)*S.ringR*r.n[0],r.gold?1:.85,r.gold?.85:1,r.gold?.4:1,.7,1.4)}}
  // 粒子
  for(const p of PT){fxPush(p.x,p.y,p.z,p.c[0],p.c[1],p.c[2],Math.min(1,p.l*1.6),p.s)}
  // 風見の眼：道しるべ
  if(hasP('me')&&nr&&P.crashT<=0){for(let i=1;i<6;i++){const k=i/6;fxPush(lerp(P.x,nr.x,k),lerp(P.y,nr.y,k),lerp(P.z,nr.z,k),1,.9,.5,.5,.9)}}
  const nPts=fxN;
  // 速度の筋（自機まわり）
  const sp=clamp((P.v-S.vC*.9)/(S.vC*.8),0,1)+(P.boostT>0?.6:0);
  if(sp>0&&P.crashT<=0){const F=planeBasis(P.yaw,P.pitch,0).F,B=36;
    for(let i=0;i<60;i++){const h1=hash2(i,5,12),h2=hash2(i,6,12),h3=hash2(i,7,12);if(h3>sp)continue;
      const off=[(h1-.5)*B,(h2-.5)*B*.6,0];const zz=((h3*400-P.z*1.0)%B+B)%B-B*.3;
      const a=[P.x+off[0]+F[0]*zz,P.y+off[1]+F[1]*zz,P.z+off[2]+F[2]*zz];if(Math.hypot(off[0],off[1])<3)continue;
      ribbon(a,V.sub(a,V.sc(F,4+sp*6)),.08,[1,1,1],.5,0)}}
  // 翼端の飛行機雲
  if(P.trail.length>1){for(let i=1;i<P.trail.length;i++){const a=P.trail[i-1],b=P.trail[i];if(V.len(V.sub(b[0],CAM.p))<5)break;const al=(1-i/P.trail.length)*.4;ribbon(a[0],b[0],.07,[1,1,1],al,al*.9);ribbon(a[1],b[1],.07,[1,1,1],al,al*.9)}}
  for(const r of RIV){if(r.trail.length>1&&Math.abs(r.z-cz)<300){const c=hex(r.c);for(let i=1;i<r.trail.length;i++){const al=(1-i/r.trail.length)*.5;ribbon(r.trail[i-1],r.trail[i],.5,c,al,al*.8)}}}
  // 凧糸
  for(const k of W.kites){if(Math.abs(k.cz-cz)>500)continue;ribbon([k.cx,k.cy,k.cz],[k.ax,k.ay,k.az],.12,[.95,.95,.9],.9);
    for(let i=0;i<4;i++){const a=[k.cx,k.cy-2-i*1.6,k.cz],b=[k.cx+Math.sin(t*3+i)*.8,k.cy-3.6-i*1.6,k.cz];ribbon(a,b,.45,k.c,.9)}}
  // 雷
  for(const b of W.bolts){if(b.t<=0)continue;const top=b.y+80,bot=Math.max(groundAt(b.x,b.z),W.CY?W.CY(b.z):-1e9);
    if(b.st==='warn'){const pl=.25+.25*Math.sin(t*20);ribbon([b.x,bot,b.z],[b.x,top,b.z],16,[1,.85,.3],pl*.5,0);
      for(let i=0;i<24;i++){const a=i/24*TAU+t;fxPush(b.x+Math.cos(a)*8.5,b.y-10+((t*20+i*3)%30),b.z+Math.sin(a)*8.5,1,.9,.4,.7,1.6)}}
    else{let pa=[b.x,top,b.z];for(let i=1;i<=10;i++){const pb=[b.x+(Math.random()-.5)*7,top-(top-bot)*i/10,b.z+(Math.random()-.5)*7];ribbon(pa,pb,1.4,[1,1,.9],1);ribbon(pa,pb,6,[.8,.85,1],.35);pa=pb}}}
  // 影
  if(P.crashT<=0){const g=groundAt(P.x,P.z),alt=P.y-g;if(alt<70&&(!W.CY||g>W.CY(P.z))){const al=.42*(1-alt/70),cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),pt=(lx,lz)=>[P.x+sy*lz+cy*lx,groundAt(P.x+sy*lz+cy*lx,P.z+cy*lz-sy*lx)+.35,P.z+cy*lz-sy*lx];
    const n=pt(0,1.7),l=pt(1.15,-1),r=pt(-1.15,-1),tl=pt(0,-.8);for(const tr of[[n,l,tl],[n,tl,r]])for(const p of tr)fxPush(p[0],p[1],p[2],0,0,0,al,0)}}
  const nTri=fxN-nPts;
  if(fxN){
    gl.useProgram(PF.p);setCommon(PF,C);gl.uniform1f(PF.u.uScale,cv.height*.6);
    gl.bindBuffer(gl.ARRAY_BUFFER,FXB);gl.bufferData(gl.ARRAY_BUFFER,fxArr.subarray(0,fxN*8),gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,12);gl.vertexAttribPointer(2,1,gl.FLOAT,false,32,28);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    if(nTri){gl.uniform1f(PF.u.uPt,0);gl.drawArrays(gl.TRIANGLES,nPts,nTri)}
    if(nPts){gl.uniform1f(PF.u.uPt,1);gl.drawArrays(gl.POINTS,0,nPts)}
    gl.depthMask(true);gl.disable(gl.BLEND);
  }
  draw2D(sp);
}
function draw2D(sp){
  const w=fxc.width,h=fxc.height;fx.clearRect(0,0,w,h);
  if(mode!=='fly'&&mode!=='count')return;
  // 速度線
  if(sp>.15&&P.crashT<=0){fx.save();fx.translate(w/2,h*.47);fx.strokeStyle='rgba(255,255,255,.55)';fx.lineCap='round';
    const n=Math.floor(18+sp*30),R0=Math.hypot(w,h)*.33;
    for(let i=0;i<n;i++){const a=hash2(i,Math.floor(simT*14),2)*TAU,r=R0*(.85+hash2(i,Math.floor(simT*14),3)*.5),l=R0*(.15+sp*.25);
      fx.globalAlpha=Math.min(.6,sp*.5);fx.lineWidth=1+hash2(i,1,4)*2;fx.beginPath();fx.moveTo(Math.cos(a)*r,Math.sin(a)*r);fx.lineTo(Math.cos(a)*(r+l),Math.sin(a)*(r+l));fx.stroke()}
    fx.restore()}
  if(FLASH>0){fx.fillStyle=`rgba(255,250,230,${FLASH*.7})`;fx.fillRect(0,0,w,h)}
  if(P.crashT>0){fx.fillStyle=`rgba(200,60,40,${P.crashT*.18})`;fx.fillRect(0,0,w,h)}
  if(P.boostT>0){const g=fx.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,'rgba(200,245,255,0)');g.addColorStop(1,`rgba(200,245,255,${Math.min(.35,P.boostT*.3)})`);fx.fillStyle=g;fx.fillRect(0,0,w,h)}
}
