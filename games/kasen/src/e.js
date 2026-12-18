/* ================= 描画 ================= */
const MS={};
function gunMesh(kind){const m=new Mesh(),k=[.12,.12,.13],k2=[.2,.2,.22],acc=[1,0,1];
  const L={ar:.95,smg:.6,sg:.85,sr:1.25,lmg:1.05,pdw:.55,e_ar:.9,e_sg:.8,e_smg:.6,e_sr:1.2,e_pis:.3,e_mini:1.0,e_boss:1.2}[kind]||.8;
  m.box(L/2,0,0,L,.09,.08,k,0,k2,.75);
  if(kind==='sr'||kind==='e_sr'){m.box(L*.45,.09,0,.32,.07,.07,[.06,.06,.07],0,0,.7);m.box(L*.05,-.06,0,.25,.12,.09,[.3,.22,.15])}
  if(kind==='sg'||kind==='e_sg')m.box(L*.6,-.06,0,.4,.06,.07,[.35,.25,.16]);
  if(kind==='lmg'){m.box(L*.4,-.12,0,.2,.16,.14,acc);m.box(L*.85,-.12,0,.04,.18,.2,k)}
  if(kind==='ar'||kind==='e_ar'||kind==='smg'||kind==='pdw'||kind==='e_smg')m.box(L*.42,-.1,0,.08,.14,.06,k2);
  if(kind==='ar'||kind==='pdw'||kind==='smg')m.box(L*.3,.065,0,.16,.04,.085,acc);
  if(kind==='e_mini'||kind==='e_boss'){for(let i=0;i<6;i++){const a=i/6*TAU;m.box(L*.55,Math.cos(a)*.07,Math.sin(a)*.07,L*.9,.035,.035,[.15,.15,.16],0,0,.7)}m.box(0,0,0,.4,.3,.3,[.25,.22,.2])}
  return upload(m.a)}
function buildShared(){
  if(!GLOK)return;
  const leg=new Mesh();leg.box(0,-.4,0,.17,.8,.18,[1,1,1]);leg.box(.04,-.77,0,.26,.08,.2,[.35,.35,.37]);MS.leg=leg;
  MS.gun={};for(const k of Object.keys(WEAP))if(k!=='e_drone')MS.gun[k]=gunMesh(k);
  // 体（味方/敵で色違い）— 位置は足元原点、前 +x
  const body=(uni,vest,skin,helm,visor)=>{const m=new Mesh();
    m.box(0,1.08,0,.3,.56,.46,uni);m.box(.02,1.12,0,.34,.42,.5,vest,0,scc(vest,1.15));m.box(.01,1.25,0,.36,.06,.52,[1,0,1]);
    m.box(-.2,1.1,0,.14,.4,.34,scc(uni,.8));
    m.box(0,1.52,0,.24,.24,.24,skin);m.box(-.01,1.63,0,.3,.13,.3,helm,0,helm);
    if(visor)m.box(.12,1.54,0,.04,.07,.22,visor);
    // 腕（前で銃を構える）
    m.box(.17,1.2,.2,.38,.11,.11,uni);m.box(.2,1.18,-.17,.36,.11,.11,uni);
    m.box(0,.84,0,.3,.12,.42,scc(uni,.75));return m};
  const mk=(...a)=>{const m=body(...a);if(a[4]){m.box(0,1.36,.27,.22,.1,.12,[1,0,1]);m.box(0,1.36,-.27,.22,.1,.12,[1,0,1])}return upload(m.a)};
  MS.bodyA=mk(hex('#2d3a3a'),hex('#4a5a52'),hex('#d9a986'),[1,0,1],null);
  MS.bodyE=mk(hex('#232326'),hex('#38373c'),hex('#2a2a2e'),hex('#1b1b1e'),[1,.15,.1,.05]);
  MS.legA=upload(leg.a.map((v,i)=>{const k=i%10;return k>=6&&k<=8?[.22,.27,.27][k-6]*(v<.5?v/.35:1):v}));
  MS.legE=upload(leg.a.map((v,i)=>{const k=i%10;return k>=6&&k<=8?[.15,.15,.17][k-6]*(v<.5?v/.35:1):v}));
  // 盾
  const sh=new Mesh();sh.box(0,0,0,.1,1.35,.95,hex('#5b6170'),0,hex('#8a90a0'),.75);sh.box(.06,.25,0,.02,.12,.5,[1,.4,.2,.1]);MS.shield=upload(sh.a);
  // 重装の追加装甲
  const hv=new Mesh();hv.box(0,1.15,0,.5,.7,.7,hex('#3a3434'),0,hex('#4a4242'));hv.box(0,1.5,.36,.32,.18,.2,hex('#2a2626'));hv.box(0,1.5,-.36,.32,.18,.2,hex('#2a2626'));hv.box(.27,1.2,0,.04,.3,.4,[1,0,1]);MS.heavy=upload(hv.a);
  // 将のマント
  const cp=new Mesh();cp.quad([-.25,1.5,-.35],[-.25,1.5,.35],[-.6,.3,.45],[-.6,.3,-.45],hex('#5a0f12'),[0,1,0]);cp.quad([-.25,1.5,-.35],[-.25,1.5,.35],[-.6,.3,.45],[-.6,.3,-.45],hex('#3a0a0c'),[-1,0,0]);
  cp.box(0,1.78,0,.12,.14,.4,hex('#c9a03a'),0,0,.7);MS.cape=upload(cp.a);
  // 自爆機
  const dr=new Mesh();dr.box(0,0,0,.42,.14,.42,hex('#2b2d31'),0,hex('#3b3e44'));dr.box(.2,-.02,0,.08,.08,.18,[1,.85,.2,.05]);
  for(const[a,b]of[[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3]]){dr.box(a*.7,.02,b*.7,.32,.04,.05,hex('#222'),Math.PI/4*(a*b>0?1:-1));dr.cyl(a,.06,b,.16,.02,8,[.5,.5,.55,.85])}
  MS.drone=upload(dr.a);
  // 手榴弾類
  const gr=new Mesh();gr.blob(0,0,0,.11,1,hex('#3c4a2e'));gr.box(0,.1,0,.05,.06,.05,[.7,.7,.7]);MS.gren=upload(gr.a);
  const sm=new Mesh();sm.cyl(0,-.1,0,.07,.22,7,hex('#7d8790'),hex('#cfd6dc'));MS.smokeG=upload(sm.a);
  const bc=new Mesh();bc.box(0,0,0,.22,.12,.3,hex('#5a4a2a'));bc.box(0,.07,0,.08,.04,.08,[1,.2,.1,.05]);MS.breachG=upload(bc.a);
  const hp=new Mesh();hp.blob(0,0,0,.1,1,hex('#e8f3ee'));hp.box(0,0,0,.22,.05,.05,[.2,1,.5,.1]);MS.healG=upload(hp.a);
  const sn=new Mesh();sn.cyl(0,-.06,0,.12,.1,8,hex('#3a3550'),[.75,.55,1,.1]);MS.sensorG=upload(sn.a);
  const mk2=new Mesh();mk2.box(0,.22,0,.5,.35,.36,hex('#e9ece9'),0,hex('#f4f6f4'));mk2.box(0,.4,0,.32,.03,.08,[.9,.15,.15,.2]);mk2.box(0,.4,0,.08,.03,.32,[.9,.15,.15,.2]);MS.med=upload(mk2.a);
}

/* ----- カメラ ----- */
const CAM={rot:0,x:24,z:15,tx:24,tz:15,vp:null,view:null,proj:null,eye:[0,0,0],D:30,pitch:1.1,fov:.5,sx:0,sz:0,aspect:1};
function setupCam(dt,fx0,fz0){
  const aspect=cv.width/cv.height;CAM.aspect=aspect;
  CAM.rot=aspect<.85?1:0;CAM.D=aspect>1?27:lerp(42,29,clamp((aspect-.45)/.55,0,1));
  CAM.tx=fx0;CAM.tz=fz0;const k=1-Math.pow(.0005,dt);CAM.x+=(CAM.tx-CAM.x)*k;CAM.z+=(CAM.tz-CAM.z)*k;
  let shx=0,shz=0;if(G.camShake>0){shx=(Math.random()-.5)*G.camShake*.7;shz=(Math.random()-.5)*G.camShake*.7}
  const tx=CAM.x+shx,tz=CAM.z+shz;const e=CAM.rot?[tx-Math.cos(CAM.pitch)*CAM.D,Math.sin(CAM.pitch)*CAM.D,tz]:[tx,Math.sin(CAM.pitch)*CAM.D,tz+Math.cos(CAM.pitch)*CAM.D];CAM.eye=e;
  CAM.view=M4.look(e,[tx,0,tz],[0,1,0]);CAM.proj=M4.persp(CAM.fov,aspect,1,CAM.D*3);CAM.vp=M4.mul(CAM.proj,CAM.view);
}
// 縦画面では地図を90度回して、敵陣（+x）を画面の上に置く。画面の向き(右,下) ⇔ 地図の向き
function s2w(dx,dy){return CAM.rot?[-dy,dx]:[dx,dy]}
function w2sA(a){return CAM.rot?Math.atan2(-Math.cos(a),Math.sin(a)):a}
// 画面座標 → 高さ y の平面上の点
function screenToWorld(sx,sy,y){
  const w=cv.clientWidth,h=cv.clientHeight,nx=(sx/w)*2-1,ny=1-(sy/h)*2;const t=Math.tan(CAM.fov/2);
  const e=CAM.eye,c=[CAM.x,0,CAM.z],f=V.nm(V.sub(c,e)),r=V.nm(V.cr(f,[0,1,0])),u=V.cr(r,f);
  const d=V.nm(V.add(f,V.add(V.sc(r,nx*t*CAM.aspect),V.sc(u,ny*t))));const s=(y-e[1])/d[1];return[e[0]+d[0]*s,e[2]+d[2]*s]}
function worldToScreen(x,y,z){const v=CAM.vp;const X=v[0]*x+v[4]*y+v[8]*z+v[12],Y=v[1]*x+v[5]*y+v[9]*z+v[13],Wc=v[3]*x+v[7]*y+v[11]*z+v[15];
  if(Wc<=0)return null;return[(X/Wc*.5+.5)*cv.clientWidth,(1-(Y/Wc*.5+.5))*cv.clientHeight]}

/* ----- 粒子・弾道・破片 ----- */
const PT=[],TR=[],DB=[],DN=[],DEC=[];
function clearFx(){PT.length=0;TR.length=0;DB.length=0;DN.length=0;DEC.length=0}
function addP(x,y,z,vx,vy,vz,life,size,c,a,add,grav,drag,grow){if(PT.length>2600)PT.shift();PT.push({x,y,z,vx,vy,vz,life,max:life,size,c,a,add,grav:grav||0,drag:drag||0,grow:grow||0})}
function fxSpark(x,y,z,ang,n,c,cnt){for(let i=0;i<(cnt||4);i++){const a=ang+(RND()-.5)*2.2,s=3+RND()*6;addP(x,y,z,Math.cos(a)*s,RND()*4,Math.sin(a)*s,.18+RND()*.2,.07,c,1,1,12,2)}}
function fxImpactDust(x,z,t){const c=t===CT.BRICK?[.55,.35,.28]:t===CT.WOOD||t===CT.CRATE?[.5,.4,.28]:W.key==='lab'?[.9,.92,.95]:[.5,.5,.5];addP(x,.6+RND()*.8,z,(RND()-.5),.6,(RND()-.5),.6,.35,c,.5,0,0,1,1.2)}
function fxMuzzle(u,x,z){const a=u.aim;addP(x,1.2,z,Math.cos(a)*2,0,Math.sin(a)*2,.05,.55,[1,.8,.45],1,1);addP(x+Math.cos(a)*.2,1.2,z+Math.sin(a)*.2,0,0,0,.04,.35,[1,.95,.8],1,1);
  if(RND()<.4)addP(x,1.2,z,Math.cos(a)*.6,.4,Math.sin(a)*.6,.5,.25,[.6,.6,.6],.25,0,0,1,1);
  // 薬莢
  if(u.w.d.pel===1&&RND()<.5)DB.push({x:u.x,y:1.15,z:u.z,vx:-Math.sin(a)*2+(RND()-.5),vy:2+RND(),vz:Math.cos(a)*2+(RND()-.5),r:RND()*6,vr:10,s:.05,c:[.85,.65,.25],life:1.2,sh:1});
  G.flashes=G.flashes||[];G.flashes.push({x,z,t:.06,c:[1.6,1.05,.55]})}
function fxTracer(x0,z0,x1,z1,u){TR.push({x0,z0,x1,z1,t:0,life:u.w.d.pel>1?.07:.09,c:u.team===0?(u.isPlayer?[1,.92,.6]:[.55,.95,1]):[1,.45,.35],w:u.w.d===WEAP.sr||u.w.d===WEAP.e_sr?.09:.045})}
function fxBlood(x,z,a,v){if(v.d.fly){fxSpark(x,1.3,z,a,1,[1,.8,.4],5);return}for(let i=0;i<3;i++)addP(x,1+RND()*.3,z,Math.cos(a)*2+(RND()-.5)*2,RND()*1.5,Math.sin(a)*2+(RND()-.5)*2,.35,.14,v.team?[.55,.08,.06]:[.5,.06,.05],.85,0,6,2);
  fxSpark(x,1.1,z,a,1,[1,.9,.7],2)}
function fxDebris(x,y,z,t,n){const P=CP[t];const c=t===CT.BRICK?hex(W.th.brick):t===CT.WOOD||t===CT.CRATE?hex('#8a6a3e'):t===CT.GLASS?[.6,.8,.9]:t===CT.SAND?hex('#8d7d5a'):t===CT.VEND?[.8,.2,.2]:hex(W.th.wall);
  for(let i=0;i<n;i++){if(DB.length>220)DB.shift();DB.push({x:x+(RND()-.5)*.8,y:y*RND()+.2,z:z+(RND()-.5)*.8,vx:(RND()-.5)*6,vy:2+RND()*5,vz:(RND()-.5)*6,r:RND()*6,vr:(RND()-.5)*14,s:.08+RND()*.16,c:scc(c,.75+RND()*.3),life:2.5+RND()*2})}}
function fxDust(x,z,k){const c=W.key==='lab'?[.92,.94,.97]:[.55,.52,.5];for(let i=0;i<10*k;i++){const a=RND()*TAU,s=RND()*2;addP(x+Math.cos(a)*.4,.3+RND()*1.5,z+Math.sin(a)*.4,Math.cos(a)*s,.3+RND()*.6,Math.sin(a)*s,1.2+RND(),.8+RND()*.6,c,.35,0,0,1.2,1.2)}}
function fxGlass(x,z){for(let i=0;i<14;i++)addP(x+(RND()-.5)*.8,.9+RND()*1.2,z+(RND()-.5)*.8,(RND()-.5)*5,RND()*3,(RND()-.5)*5,.6+RND()*.5,.06,[.75,.92,1],1,1,12,1)}
function fxSplash(x,z){for(let i=0;i<10;i++)addP(x,0,z,(RND()-.5)*2,2+RND()*2,(RND()-.5)*2,.5,.12,[.6,.75,.85],.7,0,12,.5)}
function fxSmokeBurst(x,z){for(let i=0;i<8;i++){const a=RND()*TAU;addP(x,.4,z,Math.cos(a)*3,.5,Math.sin(a)*3,1,1,[.85,.87,.9],.5,0,0,2,1.5)}}
function fxExplosion(x,z,r){
  for(let i=0;i<26;i++){const a=RND()*TAU,s=RND()*r*2.2;addP(x,.4+RND(),z,Math.cos(a)*s,RND()*5,Math.sin(a)*s,.25+RND()*.25,.9+RND()*.8,[1,.62+RND()*.3,.25],1,1,0,4,1.5)}
  for(let i=0;i<16;i++){const a=RND()*TAU,s=RND()*r;addP(x,.5+RND()*1.5,z,Math.cos(a)*s,.8+RND()*2,Math.sin(a)*s,1.6+RND()*1.4,1.4+RND(),[.18,.16,.15],.6,0,-.4,1.6,1.1)}
  for(let i=0;i<22;i++){const a=RND()*TAU,s=6+RND()*10;addP(x,.5,z,Math.cos(a)*s,2+RND()*6,Math.sin(a)*s,.4+RND()*.4,.07,[1,.8,.4],1,1,14,1)}
  addP(x,1,z,0,0,0,.12,r*1.6,[1,.9,.7],1,1);
  G.flashes=G.flashes||[];G.flashes.push({x,z,t:.35,c:[5,3,1.4],r:r*3.2});
  if(DEC.length>140)DEC.shift();DEC.push({x,z,r:r*.5,a:.75,c:[.02,.02,.02]});
  for(let i=0;i<8;i++)DB.push({x,y:.3,z,vx:(RND()-.5)*9,vy:3+RND()*6,vz:(RND()-.5)*9,r:0,vr:(RND()-.5)*12,s:.08+RND()*.1,c:[.15,.14,.13],life:2})}
function fxDeath(u){if(u.d.fly){fxExplosion(u.x,u.z,2);return}for(let i=0;i<8;i++)addP(u.x,1+RND()*.5,u.z,(RND()-.5)*2,RND()*2,(RND()-.5)*2,.6,.2,u.team?[.5,.07,.05]:[.45,.06,.05],.8,0,8,2);
  if(DEC.length>140)DEC.shift();DEC.push({x:u.x+Math.cos(u.face+Math.PI)*.4,z:u.z+Math.sin(u.face+Math.PI)*.4,r:.45,a:.5,c:[.06,0,0]})}
function fxDmgNum(x,z,v,k){DN.push({x:x+(RND()-.5)*.4,z,y:2,v:Math.round(v),t:0,k})}

/* ----- 動的バッファ ----- */
const DYN={b:null,a:new Float32Array(7*60000),n:0},PDY={b:null,a:new Float32Array(8*6000),n:0};
function puBegin(){DYN.n=0}
function puV(x,y,z,c,a){const o=DYN.n*7;if(o>=DYN.a.length-7)return;const A=DYN.a;A[o]=x;A[o+1]=y;A[o+2]=z;A[o+3]=c[0];A[o+4]=c[1];A[o+5]=c[2];A[o+6]=a;DYN.n++}
function puQuad(p0,p1,p2,p3,c,a){puV(...p0,c,a);puV(...p1,c,a);puV(...p2,c,a);puV(...p0,c,a);puV(...p2,c,a);puV(...p3,c,a)}
function puRing(x,z,r,w,y,c,a,seg,a0,a1){seg=seg||48;a0=a0||0;a1=a1===undefined?TAU:a1;for(let i=0;i<seg;i++){const t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg;
  puQuad([x+Math.cos(t0)*(r-w),y,z+Math.sin(t0)*(r-w)],[x+Math.cos(t0)*r,y,z+Math.sin(t0)*r],[x+Math.cos(t1)*r,y,z+Math.sin(t1)*r],[x+Math.cos(t1)*(r-w),y,z+Math.sin(t1)*(r-w)],c,a)}}
function puDisc(x,z,r,y,c,a,seg){seg=seg||32;for(let i=0;i<seg;i++){const t0=i/seg*TAU,t1=(i+1)/seg*TAU;puV(x,y,z,c,a);puV(x+Math.cos(t0)*r,y,z+Math.sin(t0)*r,c,a);puV(x+Math.cos(t1)*r,y,z+Math.sin(t1)*r,c,a)}}
function puLine(x0,y0,z0,x1,y1,z1,w,c,a,c2,a2){const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,px=-dz/l*w,pz=dx/l*w;const C2=c2||c,A2=a2===undefined?a:a2;
  puV(x0+px,y0,z0+pz,c,a);puV(x0-px,y0,z0-pz,c,a);puV(x1-px,y1,z1-pz,C2,A2);puV(x0+px,y0,z0+pz,c,a);puV(x1-px,y1,z1-pz,C2,A2);puV(x1+px,y1,z1+pz,C2,A2)}
function puDiscSoft(x,z,r,y,c,a,seg){seg=seg||16;for(let i=0;i<seg;i++){const t0=i/seg*TAU,t1=(i+1)/seg*TAU;puV(x,y,z,c,a);puV(x+Math.cos(t0)*r,y,z+Math.sin(t0)*r,c,0);puV(x+Math.cos(t1)*r,y,z+Math.sin(t1)*r,c,0)}}
function puFlush(additive){if(!DYN.n)return;gl.useProgram(PU.p);if(!DYN.b)DYN.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,DYN.b);gl.bufferData(gl.ARRAY_BUFFER,DYN.a.subarray(0,DYN.n*7),gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);
  gl.uniformMatrix4fv(PU.u.uVP,false,CAM.vp);gl.uniformMatrix4fv(PU.u.uM,false,M4.I);gl.uniform4f(PU.u.uCol,0,0,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,additive?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,DYN.n);gl.depthMask(true);gl.disable(gl.BLEND);DYN.n=0}

/* ----- 光源の選択 ----- */
const LP=new Float32Array(NL*4),LC=new Float32Array(NL*3);
function pickLights(){
  LP.fill(0);LC.fill(0);const cx=CAM.x,cz=CAM.z;const st=W.lights.map(l=>[l,Math.hypot(l.x-cx,l.z-cz)]).filter(a=>a[1]<30).sort((a,b)=>a[1]-b[1]).slice(0,NL-4);
  let k=0;for(const[l]of st){LP.set([l.x,l.y,l.z,l.r],k*4);LC.set(l.c,k*3);k++}
  const fl=(G.flashes||[]).slice(-4);for(const f of fl){if(k>=NL)break;LP.set([f.x,1.5,f.z,f.r||5.5],k*4);LC.set(scc(f.c,Math.min(1,f.t/.06)),k*3);k++}
  // 回復・拠点の光
  for(const h of G.heals){if(k>=NL)break;LP.set([h.x,1,h.z,4],k*4);LC.set([.2,.8,.4],k*3);k++}
}

/* ----- 体の描画 ----- */
function setM(P,m){gl.uniformMatrix4fv(P.u.uM,false,m)}
function unitParts(u,cb){
  // cb(mesh, matrix)
  const d=u.d,ry=-u.face,x=u.x,z=u.z;
  if(d.fly){const y=1.25+Math.sin(G.t*6+u.id)*.08;cb(MS.drone,partM(x,y,z,ry,0,0,0,Math.sin(G.t*3)*.08,0,1.6));return}
  let s=(d.boss?1.35:d.beh==='heavy'?1.18:1)*1.18;
  let lie=0;if(!u.alive)lie=Math.min(1,u.dead/.3);
  const sink=!u.alive?Math.max(0,u.dead-2.2)*.5:0;const y0=-sink;
  const sp=Math.hypot(u.vx,u.vz),sw=Math.sin(u.walk)*Math.min(1,sp/3)*.6;
  const rz=-lie*1.45;const isE=u.team===1;
  const body=isE?MS.bodyE:MS.bodyA,legM=isE?MS.legE:MS.legA;
  const fwd=u.alive?0:0;
  // 倒れる: 全体を足元中心に z 回転
  const ra=ry;
  const leanX=-u.recoil*.05;
  cb(legM,partM(x,y0,z,ra,0,.8*s*(1-lie)+.0,.12*s,0,rz+sw,s));
  cb(legM,partM(x,y0,z,ra,0,.8*s*(1-lie),-.12*s,0,rz-sw,s));
  cb(body,partM(x,y0,z,ra,leanX,0,0,0,rz,s));
  if(d.beh==='heavy'||d.boss)cb(MS.heavy,partM(x,y0,z,ra,leanX,0,0,0,rz,s));
  if(d.boss)cb(MS.cape,partM(x,y0,z,ra,0,0,0,0,rz,s));
  const g=MS.gun[d.w];if(g)cb(g,partM(x,y0,z,ra,(.12-u.recoil*.07)*s,1.2*s*(1-lie*.6),.06*s,0,rz,s));
  if(d.shield)cb(MS.shield,partM(x,y0,z,ra,.55,.75*(1-lie*.5),0,0,rz*.3,1));
}
function accOf(u){if(u.team===1)return hex(u.d.col||'#ff4d4d');return hex(u.d.col||'#3fd8e0')}

/* ----- 本体の描画 ----- */
let lastVisT=0;
function render(dt){
  if(!GLOK)return;const th=W.th;
  const P=G.player;
  // カメラの焦点
  let fx0=CAM.x,fz0=CAM.z;
  const K=P&&!P.alive&&G.spec&&G.spec.alive&&MODE!=='title'?G.spec:null;
  if(P){const f=P.alive?P:K?K:(G.units.find(u=>u.team===0&&u.alive)||P);fx0=f.x;fz0=f.z;if(P.alive&&INP.aimOff){fx0+=INP.aimOff[0];fz0+=INP.aimOff[1]}}
  setupCam(dt,fx0+(CAM.rot?2.6:0),fz0-(CAM.rot?0:.6));
  // 視界
  const vOn=!!(P&&MODE==='play');
  if(vOn){const src=P.alive?P:K;if(src){computeVis(src.x,src.z,viewR(src));drawVisTex(src.x,src.z,viewR(src))}else{visPoly=[];drawVisTex(0,0,1)}}
  // 影
  const lc=[CAM.x+(CAM.rot?2:0),0,CAM.z-(CAM.rot?0:2)],sun=th.sun,le=V.add(lc,V.sc(sun,40));const lv=M4.look(le,lc,Math.abs(sun[1])>.99?[0,0,1]:[0,1,0]);
  const half=CAM.aspect>1?24:30;const LVP=M4.mul(M4.ortho(-half,half,-half,half,1,90),lv);
  rebuildChunks(false);
  const shOn=!!SHF&&th.sunC[0]+th.sunC[1]>.9;
  if(shOn){gl.bindFramebuffer(gl.FRAMEBUFFER,SHF);gl.viewport(0,0,SHN,SHN);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    gl.useProgram(PD.p);gl.uniformMatrix4fv(PD.u.uLVP,false,LVP);setM(PD,M4.I);
    for(const ch of W.chunks)if(ch.m){bindMeshPD(ch.m);gl.drawArrays(gl.TRIANGLES,0,ch.m.n)}
    for(const u of G.units){if(!u.alive&&u.dead>3)continue;if(u.team===1&&u.seen<.5&&u.alive)continue;unitParts(u,(m,M)=>{setM(PD,M);bindMeshPD(m);gl.drawArrays(gl.TRIANGLES,0,m.n)})}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.viewport(0,0,cv.width,cv.height);const cc=th.clear;gl.clearColor(cc[0],cc[1],cc[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  pickLights();
  const p=PM;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,CAM.vp);gl.uniformMatrix4fv(p.u.uLVP,false,LVP);
  gl.uniform3fv(p.u.uSun,sun);gl.uniform3fv(p.u.uSunC,th.sunC);gl.uniform3fv(p.u.uSky,th.sky);gl.uniform3fv(p.u.uGnd,th.gnd);gl.uniform3fv(p.u.uFog,th.fog);gl.uniform1f(p.u.uFogD,th.fogD*.6);
  gl.uniform3fv(p.u.uCam,CAM.eye);gl.uniform1f(p.u.uWet,th.wet);gl.uniform1f(p.u.uT,G.t);gl.uniform1f(p.u.uShOn,shOn?1:0);gl.uniform1f(p.u.uVisOn,vOn?1:0);gl.uniform2f(p.u.uMapSz,W.w,W.h);
  gl.uniform4fv(p.u.uLP,LP);gl.uniform3fv(p.u.uLC,LC);gl.uniform3f(p.u.uTint,0,0,0);gl.uniform3f(p.u.uAcc,.25,.85,.9);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,SHT);gl.uniform1i(p.u.uSh,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,VIST);gl.uniform1i(p.u.uVis,1);gl.activeTexture(gl.TEXTURE0);
  setM(p,M4.I);if(BASE){bindMesh(BASE);gl.drawArrays(gl.TRIANGLES,0,BASE.n)}
  for(const ch of W.chunks)if(ch.m){bindMesh(ch.m);gl.drawArrays(gl.TRIANGLES,0,ch.m.n)}
  // 救急箱
  for(const m of W.meds)if(m.cd<=0){setM(p,partM(m.x,.02+Math.sin(G.t*2)*.03,m.z,G.t*.6,0,0,0,0,0,1));bindMesh(MS.med);gl.drawArrays(gl.TRIANGLES,0,MS.med.n)}
  // 透視シルエット（壁の向こうの味方・見えている敵）
  gl.useProgram(PU.p);gl.uniformMatrix4fv(PU.u.uVP,false,CAM.vp);gl.depthFunc(gl.GREATER);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  for(const u of G.units){if(!u.alive)continue;if(u.team===1&&u.seen<.5)continue;const c=u.isPlayer?[1,.95,.75]:u.team?[1,.3,.25]:[.3,.9,1];gl.uniform4f(PU.u.uCol,c[0],c[1],c[2],u.isPlayer?.55:.35);
    unitParts(u,(m,M)=>{gl.uniformMatrix4fv(PU.u.uM,false,M);bindMeshPU(m);gl.drawArrays(gl.TRIANGLES,0,m.n)})}
  gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform4f(PU.u.uCol,0,0,0,0);
  gl.useProgram(p.p);
  // 隊員
  const drawU=(u)=>{gl.uniform3fv(p.u.uAcc,accOf(u));const ht=u.hitT>0?.35:0,iv=u.inv>0&&u.alive?.12+.1*Math.sin(G.t*20):0;gl.uniform3f(p.u.uTint,ht+iv*.3,ht*.5+iv,ht*.4+iv);
    unitParts(u,(m,M)=>{setM(p,M);bindMesh(m);gl.drawArrays(gl.TRIANGLES,0,m.n)})};
  for(const u of G.units){if(!u.alive&&u.dead>3.5)continue;if(u.team===1&&u.seen<.5&&!(!u.alive&&u.seen>0))continue;drawU(u)}
  gl.uniform3f(p.u.uTint,0,0,0);
  // 投擲物
  for(const q of G.proj){const m=q.t==='frag'?MS.gren:q.t==='smoke'?MS.smokeG:q.t==='breach'?MS.breachG:q.t==='heal'?MS.healG:MS.sensorG;setM(p,partM(q.x,q.y,q.z,q.spin,0,0,0,q.spin*.7,0,1.3));bindMesh(m);gl.drawArrays(gl.TRIANGLES,0,m.n)}
  // 破片
  if(DB.length){const m=new Mesh();for(const b of DB)m.box(b.x,b.y,b.z,b.s,b.sh?b.s*.5:b.s,b.sh?b.s*.4:b.s,b.c,b.r);setM(p,M4.I);const mm=upload(m.a,true);bindMesh(mm);gl.drawArrays(gl.TRIANGLES,0,mm.n);freeMesh(mm)}
  // 地面の印（痕・輪）
  puBegin();
  for(const d of DEC){puDiscSoft(d.x,d.z,d.r,.012,d.c,d.a,14)}
  puFlush(false);
  puBegin();
  for(const u of G.units){if(!u.alive)continue;if(u.team===1&&u.seen<.5)continue;
    const c=u.isPlayer?[1,.86,.4]:u.team?[1,.28,.24]:[.25,.85,1];puRing(u.x,u.z,u.d.boss?.85:u.d.beh==='heavy'?.7:.55,.07,.03,c,u.isPlayer?.9:.6,24);
    if(u.isPlayer){const a=u.aim;puLine(u.x+Math.cos(a)*.65,.03,u.z+Math.sin(a)*.65,u.x+Math.cos(a)*1.05,.03,u.z+Math.sin(a)*1.05,.06,c,.9,c,0)}}
  // 拠点
  if(G.mode==='dom'){W.zones.forEach((z,i)=>{const act=i===G.zoneI;const c=!act?[.6,.6,.65]:G.zoneHold===0?[.25,.9,1]:G.zoneHold===1?[1,.3,.25]:G.zoneHold===2?[1,.75,.25]:[.95,.95,1];
    puRing(z.x,z.z,z.r,act?.12:.05,.04,c,act?.85:.25,64);if(act){puDisc(z.x,z.z,z.r,.035,c,.1,48);puRing(z.x,z.z,z.r*(.3+.7*((G.t*.6)%1)),.05,.04,c,.4*(1-(G.t*.6)%1),48)}})}
  // 回復・索敵の円
  for(const h of G.heals){puRing(h.x,h.z,h.r,.08,.05,[.3,1,.55],.6,40);puDisc(h.x,h.z,h.r,.045,[.3,1,.55],.08,32)}
  for(const s of G.sensors)if(s.team===0){const k=(G.t*.8)%1;puRing(s.x,s.z,s.r*k,.08,.05,[.75,.55,1],.5*(1-k),48)}
  // 手榴弾の警告円
  for(const q of G.proj)if(q.t==='frag'||q.t==='breach'){const x=q.land||q.stuck?q.x:q.tx,z=q.land||q.stuck?q.z:q.tz;const r=q.t==='frag'?4.2:3.4;const en=q.team===1;
    const pulse=.5+.5*Math.sin(G.t*18);puRing(x,z,r,.1,.05,en?[1,.2,.15]:[1,.9,.6],en?.55+.35*pulse:.25,40);if(en)puDisc(x,z,r,.04,[1,.15,.1],.12+.08*pulse,32)}
  puFlush(false);
  // 加算: 弾道・照準線・拠点の光柱
  puBegin();
  for(const t of TR){const k=1-t.t/t.life;const y=1.15;puLine(t.x0,y,t.z0,t.x1,y,t.z1,t.w,t.c,0,t.c,k*.9)}
  for(const u of G.units){if(!u.alive||u.laser<=0)continue;if(u.team===1&&u.seen<.5&&u.laser<.3)continue;const a=u.aim,dx=Math.cos(a),dz=Math.sin(a);
    const L=gridTrace(u.x,u.z,dx,dz,u.w.d.rng,(cx,cz)=>(cx!==Math.floor(u.x)||cz!==Math.floor(u.z))&&CP[cellT(cx,cz)].bul===1);
    const c=u.team?[1,.15,.1]:[.7,.5,1];puLine(u.x+dx*.8,1.2,u.z+dz*.8,u.x+dx*L,1.2,u.z+dz*L,.025+.03*u.laser,c,.3+.6*u.laser,c,.15)}
  if(P&&P.alive&&P.w.d.laser&&MODE==='play'){const a=P.aim,dx=Math.cos(a),dz=Math.sin(a);const L=gridTrace(P.x,P.z,dx,dz,P.w.d.rng,(cx,cz)=>(cx!==Math.floor(P.x)||cz!==Math.floor(P.z))&&CP[cellT(cx,cz)].bul===1);
    puLine(P.x+dx*.8,1.2,P.z+dz*.8,P.x+dx*L,1.2,P.z+dz*L,.02,[.8,.6,1],.35,[.8,.6,1],.05)}
  if(G.mode==='dom'){const z=zoneP();const c=G.zoneHold===0?[.25,.9,1]:G.zoneHold===1?[1,.3,.25]:[1,1,1];
    for(let i=0;i<10;i++){const a0=i/10*TAU+G.t*.2,a1=a0+TAU/10;const r=z.r*.98;puQuad([z.x+Math.cos(a0)*r,0,z.z+Math.sin(a0)*r],[z.x+Math.cos(a1)*r,0,z.z+Math.sin(a1)*r],[z.x+Math.cos(a1)*r,2.2,z.z+Math.sin(a1)*r],[z.x+Math.cos(a0)*r,2.2,z.z+Math.sin(a0)*r],c,.07)}}
  // 投擲の予測線
  if(P&&P.alive&&INP.aimG&&P.gad&&P.gad.ch>0&&P.gad.t!=='deploy'){const tgt=INP.gTarget||[P.x,P.z];let dx=tgt[0]-P.x,dz=tgt[1]-P.z,dist=Math.hypot(dx,dz);const maxD=P.gad.t==='breach'?6:13;if(dist>maxD){dx*=maxD/dist;dz*=maxD/dist}
    const T=Math.max(.35,Math.hypot(dx,dz)/12+.25),g=20,vy=(.15-1.4+.5*g*T*T)/T;let px=P.x,pz=P.z,py=1.4;for(let i=1;i<=18;i++){const t=T*i/18,x=P.x+dx*i/18,z=P.z+dz*i/18,y=1.4+vy*t-.5*g*t*t;if(i%2)puLine(px,py,pz,x,y,z,.04,[1,.9,.6],.7);px=x;pz=z;py=y}
    const r=P.gad.t==='frag'?4.2:P.gad.t==='smoke'?3.6:P.gad.t==='breach'?3.4:P.gad.t==='sensor'?10:3.2;puRing(P.x+dx,P.z+dz,r,.08,.05,[1,.9,.6],.6,48)}
  puFlush(true);
  // 煙
  for(const s of W.smokes){for(let i=0;i<16;i++){const a=hash2(i,s.x*10|0,1)*TAU+G.t*.15*(i&1?1:-1),rr=hash2(i,2,s.z*10|0)*s.r*.75;
    addP(s.x+Math.cos(a)*rr,.6+hash2(i,3,4)*1.6,s.z+Math.sin(a)*rr,0,0,0,.016,2.6+hash2(i,5,6),[.82,.84,.87],.32*s.den,0)}}
  // 天気
  weatherP();
  drawParticles();
}
function weatherP(){
  const th=W.th,cx=CAM.x,cz=CAM.z;
  if(th.rain){puBegin();const n=420;for(let i=0;i<n;i++){const hx=hash2(i,1,9),hz=hash2(i,2,9),hy=hash2(i,3,9);const x=cx+(hx-.5)*44,z=cz+(hz-.5)*34;const y=((hy*14-G.t*16)%14+14)%14;
      puLine(x,y,z,x-.08,y+.7,z-.05,.012,[.6,.7,.85],.0,[.6,.7,.85],.35)}puFlush(true);
    for(let i=0;i<6;i++)addP(cx+(RND()-.5)*36,.02,cz+(RND()-.5)*26,0,.6,0,.25,.12,[.7,.8,.95],.3,1,4)}
  if(th.snow){for(let i=0;i<5;i++)addP(cx+(RND()-.5)*44,9,cz+(RND()-.5)*34,(RND()-.2)*1.2,-1.6-RND(),(RND()-.5)*.6,5,.09,[1,1,1],.85,0,0,0)}
  if(th.leaves){if(RND()<.4)addP(cx+(RND()-.5)*40,6,cz+(RND()-.5)*30,1+RND(),-.8,(RND()-.5),6,.1,RND()<.5?[.9,.55,.2]:[.75,.6,.25],.9,0,0,0);
    if(RND()<.5)addP(cx+(RND()-.5)*40,.5+RND()*3,cz+(RND()-.5)*30,.2,.05,.1,3,.05,[1,.85,.5],.6,1,0,0)}
  if(th.dust&&RND()<.5)addP(cx-22,.4+RND()*2.5,cz+(RND()-.5)*30,3+RND()*2,.1,(RND()-.5)*.5,5,.5+RND()*.6,[.85,.72,.55],.18,0,0,0);
  if(th.petals&&RND()<.35)addP(cx+(RND()-.5)*40,6,cz+(RND()-.5)*30,.6+RND(),-.6,(RND()-.5)*.6,7,.09,RND()<.6?[1,.72,.82]:[1,.88,.92],.9,0,0,0);
  if(th.sparks&&RND()<.5)addP(cx+(RND()-.5)*40,.2,cz+(RND()-.5)*30,(RND()-.5)*.4,1.4+RND(),(RND()-.5)*.4,2.5,.06,[1.6,.7,.25],.9,1,0,0);
  if(W.key==='alley'&&RND()<.3)addP(cx+(RND()-.5)*36,3+RND()*3,cz+(RND()-.5)*26,0,.2,0,4,.06,[1,.6,.9],.5,1,0,0);
}
function drawParticles(){
  const n=PT.length;if(!n)return;const A=PDY.a;let na=0;
  const write=(add)=>{let k=0;for(const p of PT){if(!!p.add!==add)continue;if(k>=5900)break;const o=k*8,f=p.life/p.max;A[o]=p.x;A[o+1]=p.y;A[o+2]=p.z;A[o+3]=p.c[0];A[o+4]=p.c[1];A[o+5]=p.c[2];A[o+6]=p.a*(add?f:Math.min(1,f*2));A[o+7]=p.size*(1+(1-f)*p.grow);k++}return k};
  gl.useProgram(PF.p);gl.uniformMatrix4fv(PF.u.uVP,false,CAM.vp);gl.uniform1f(PF.u.uScale,cv.height*CAM.proj[5]*.5);
  if(!PDY.b)PDY.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,PDY.b);
  gl.enable(gl.BLEND);gl.depthMask(false);
  for(const add of[false,true]){const k=write(add);if(!k)continue;gl.bufferData(gl.ARRAY_BUFFER,A.subarray(0,k*8),gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,12);gl.vertexAttribPointer(2,1,gl.FLOAT,false,32,28);
    gl.blendFunc(gl.ONE,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.POINTS,0,k)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.disableVertexAttribArray(2);
}
function updateFx(dt){
  for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.life-=dt;if(p.life<=0){PT.splice(i,1);continue}p.vy-=p.grav*dt;const dr=Math.exp(-p.drag*dt);p.vx*=dr;p.vy*=dr;p.vz*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<0){p.y=0;p.vy*=-.3}}
  for(let i=TR.length-1;i>=0;i--){TR[i].t+=dt;if(TR[i].t>=TR[i].life)TR.splice(i,1)}
  for(let i=DB.length-1;i>=0;i--){const b=DB[i];b.life-=dt;if(b.life<=0){DB.splice(i,1);continue}b.vy-=18*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.r+=b.vr*dt;
    if(b.y<b.s*.5){b.y=b.s*.5;b.vy*=-.3;b.vx*=.6;b.vz*=.6;b.vr*=.6}if(solidAt(Math.floor(b.x),Math.floor(b.z))&&b.y<1){b.vx*=-.4;b.vz*=-.4}}
  for(let i=DN.length-1;i>=0;i--){DN[i].t+=dt;if(DN[i].t>.8)DN.splice(i,1)}
  if(G.flashes)for(let i=G.flashes.length-1;i>=0;i--){G.flashes[i].t-=dt;if(G.flashes[i].t<=0)G.flashes.splice(i,1)}
  G.camShake=Math.max(0,G.camShake-dt*2.2);
}
