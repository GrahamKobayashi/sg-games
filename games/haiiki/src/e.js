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
  MS.gun={};for(const k of['e_pis','smg','sg','ar','lmg','sr'])MS.gun[k]=gunMesh(k);
  const hd=new Mesh();hd.box(0,0,0,.16,.08,.09,hex('#3a3a34'));hd.box(.32,-.02,-.01,.12,.07,.08,hex('#2e3030'));MS.hand=upload(hd.a);
  const sg=new Mesh(),sc=[.08,.08,.09];sg.box(.1,.07,.032,.03,.05,.025,sc);sg.box(.1,.07,-.032,.03,.05,.025,sc);sg.box(.1,.05,0,.03,.012,.09,sc);sg.box(.56,.062,0,.02,.04,.016,[1,.55,.2,.2]);sg.box(.56,.048,0,.04,.012,.05,sc);MS.sight=upload(sg.a);
  const pk=new Mesh();pk.box(-.27,1.12,0,.22,.5,.42,hex('#4a4a3a'),0,hex('#5a5a48'));pk.box(-.3,1.4,0,.18,.08,.36,hex('#3a3a2c'));MS.pack=upload(pk.a);
  const dp=new Mesh();dp.box(0,.15,0,.5,.3,.36,hex('#3d4a5a'),0,hex('#4d5a6a'));dp.box(0,.31,0,.2,.04,.06,[1,.8,.3,.15]);MS.drop=upload(dp.a);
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
const CAM={x:24,z:15,tx:24,tz:15,vp:null,view:null,proj:null,eye:[0,0,0],D:30,pitch:1.1,fov:.5,sx:0,sz:0,aspect:1};
function setupCam(dt,fx0,fz0){
  const aspect=cv.width/cv.height;CAM.aspect=aspect;
  CAM.D=aspect>1?27:lerp(42,29,clamp((aspect-.45)/.55,0,1));
  CAM.tx=fx0;CAM.tz=fz0;const k=1-Math.pow(.0005,dt);CAM.x+=(CAM.tx-CAM.x)*k;CAM.z+=(CAM.tz-CAM.z)*k;
  let shx=0,shz=0;if(G.camShake>0){shx=(Math.random()-.5)*G.camShake*.7;shz=(Math.random()-.5)*G.camShake*.7}
  const tx=CAM.x+shx,tz=CAM.z+shz;const e=[tx,Math.sin(CAM.pitch)*CAM.D,tz+Math.cos(CAM.pitch)*CAM.D];CAM.eye=e;
  CAM.view=M4.look(e,[tx,0,tz],[0,1,0]);CAM.proj=M4.persp(CAM.fov,aspect,1,CAM.D*3);CAM.vp=M4.mul(CAM.proj,CAM.view);
}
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
function fxImpactDust(x,z,t,y){y=y===undefined?.6+RND()*.8:y;const c=t===CT.BRICK?[.55,.35,.28]:t===CT.WOOD||t===CT.CRATE?[.5,.4,.28]:W.key==='lab'?[.9,.92,.95]:[.5,.5,.5];addP(x,y,z,(RND()-.5),.6,(RND()-.5),.6,.35,c,.5,0,0,1,1.2)}
function fxMuzzle(u,x,z,my){const a=u.aim,Y=my===undefined?1.2:my;const fpS=u.isPlayer&&VIEW==='fps';// 一人称の自分は画面の発砲炎で描く（目の前の粒は視界をふさぐ）
  if(!fpS){addP(x,Y,z,Math.cos(a)*2,0,Math.sin(a)*2,.05,.55,[1,.8,.45],1,1);addP(x+Math.cos(a)*.2,Y,z+Math.sin(a)*.2,0,0,0,.04,.35,[1,.95,.8],1,1);
  if(RND()<.4)addP(x,Y,z,Math.cos(a)*.6,.4,Math.sin(a)*.6,.5,.25,[.6,.6,.6],.25,0,0,1,1)}
  // 薬莢
  if(u.w.d.pel===1&&RND()<.5)DB.push({x:u.x,y:Y-.05,z:u.z,fl:u.y,vx:-Math.sin(a)*2+(RND()-.5),vy:2+RND(),vz:Math.cos(a)*2+(RND()-.5),r:RND()*6,vr:10,s:.05,c:[.85,.65,.25],life:1.2,sh:1});
  G.flashes=G.flashes||[];G.flashes.push({x,z,y:Y,t:.06,c:[1.6,1.05,.55]})}
function fxTracer(x0,y0,z0,x1,y1,z1,u){TR.push({x0,y0,z0,x1,y1,z1,t:0,life:u.w.d.pel>1?.07:.09,c:u.isPlayer?[1,.92,.6]:[1,.5,.35],w:u.w.d.snd==='sr'?.09:.045})}
function fxBlood(x,z,a,v,y){if(v&&v.isPlayer&&VIEW==='fps')return;y=y===undefined?1.1:y;for(let i=0;i<3;i++)addP(x,y-.1+RND()*.3,z,Math.cos(a)*2+(RND()-.5)*2,RND()*1.5,Math.sin(a)*2+(RND()-.5)*2,.35,.14,v.team?[.55,.08,.06]:[.5,.06,.05],.85,0,6,2);
  fxSpark(x,y,z,a,1,[1,.9,.7],2)}
function fxDebris(x,y,z,t,n){const P=CP[t];const c=t===CT.BRICK?hex(W.th.brick):t===CT.WOOD||t===CT.CRATE?hex('#8a6a3e'):t===CT.GLASS?[.6,.8,.9]:t===CT.SAND?hex('#8d7d5a'):t===CT.VEND?[.8,.2,.2]:hex(W.th.wall);
  for(let i=0;i<n;i++){if(DB.length>220)DB.shift();DB.push({x:x+(RND()-.5)*.8,y:y*RND()+.2,z:z+(RND()-.5)*.8,vx:(RND()-.5)*6,vy:2+RND()*5,vz:(RND()-.5)*6,r:RND()*6,vr:(RND()-.5)*14,s:.08+RND()*.16,c:scc(c,.75+RND()*.3),life:2.5+RND()*2})}}
function fxDust(x,z,k){const c=W.key==='lab'?[.92,.94,.97]:[.55,.52,.5];for(let i=0;i<10*k;i++){const a=RND()*TAU,s=RND()*2;addP(x+Math.cos(a)*.4,.3+RND()*1.5,z+Math.sin(a)*.4,Math.cos(a)*s,.3+RND()*.6,Math.sin(a)*s,1.2+RND(),.8+RND()*.6,c,.35,0,0,1.2,1.2)}}
function fxGlass(x,z){for(let i=0;i<14;i++)addP(x+(RND()-.5)*.8,.9+RND()*1.2,z+(RND()-.5)*.8,(RND()-.5)*5,RND()*3,(RND()-.5)*5,.6+RND()*.5,.06,[.75,.92,1],1,1,12,1)}
function fxSplash(x,z){for(let i=0;i<10;i++)addP(x,0,z,(RND()-.5)*2,2+RND()*2,(RND()-.5)*2,.5,.12,[.6,.75,.85],.7,0,12,.5)}
function fxSmokeBurst(x,z,y){y=y||0;for(let i=0;i<8;i++){const a=RND()*TAU;addP(x,y+.4,z,Math.cos(a)*3,.5,Math.sin(a)*3,1,1,[.85,.87,.9],.5,0,0,2,1.5)}}
function fxExplosion(x,z,r,y){y=y||0;
  for(let i=0;i<26;i++){const a=RND()*TAU,s=RND()*r*2.2;addP(x,y+.4+RND(),z,Math.cos(a)*s,RND()*5,Math.sin(a)*s,.25+RND()*.25,.9+RND()*.8,[1,.62+RND()*.3,.25],1,1,0,4,1.5)}
  for(let i=0;i<16;i++){const a=RND()*TAU,s=RND()*r;addP(x,y+.5+RND()*1.5,z,Math.cos(a)*s,.8+RND()*2,Math.sin(a)*s,1.6+RND()*1.4,1.4+RND(),[.18,.16,.15],.6,0,-.4,1.6,1.1)}
  for(let i=0;i<22;i++){const a=RND()*TAU,s=6+RND()*10;addP(x,y+.5,z,Math.cos(a)*s,2+RND()*6,Math.sin(a)*s,.4+RND()*.4,.07,[1,.8,.4],1,1,14,1)}
  addP(x,y+1,z,0,0,0,.12,r*1.6,[1,.9,.7],1,1);
  G.flashes=G.flashes||[];G.flashes.push({x,z,y:y+1.5,t:.35,c:[5,3,1.4],r:r*3.2});
  if(DEC.length>140)DEC.shift();DEC.push({x,z,y,r:r*.5,a:.75,c:[.02,.02,.02]});
  for(let i=0;i<8;i++)DB.push({x,y:y+.3,z,fl:y,vx:(RND()-.5)*9,vy:3+RND()*6,vz:(RND()-.5)*9,r:0,vr:(RND()-.5)*12,s:.08+RND()*.1,c:[.15,.14,.13],life:2})}
function fxDeath(u){for(let i=0;i<8;i++)addP(u.x,u.y+1+RND()*.5,u.z,(RND()-.5)*2,RND()*2,(RND()-.5)*2,.6,.2,u.team?[.5,.07,.05]:[.45,.06,.05],.8,0,8,2);
  if(DEC.length>140)DEC.shift();DEC.push({x:u.x+Math.cos(u.face+Math.PI)*.4,z:u.z+Math.sin(u.face+Math.PI)*.4,y:u.y,r:.45,a:.5,c:[.06,0,0]})}
function fxDmgNum(x,z,v,k,y){// 同じ所への連続の命中は1つの数字にまとめる
  for(const d of DN)if(d.t<.35&&Math.hypot(d.x-x,d.z-z)<1.2&&!!d.k===!!k){d.v+=Math.round(v);d.t=Math.min(d.t,.1);d.pop=.15;return}
  DN.push({x:x+(RND()-.5)*.4,z,y:y||2,v:Math.round(v),t:0,k})}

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
  // 発砲の光を先に（軽量版は先頭6つしか使わないので、撃った手応えを落とさない）
  LP.fill(0);LC.fill(0);const cx=CAM.x,cz=CAM.z;let k=0;
  const fl=(G.flashes||[]).slice(-3);for(const f of fl){LP.set([f.x,f.y||1.5,f.z,f.r||5.5],k*4);LC.set(scc(f.c,Math.min(1,f.t/.06)),k*3);k++}
  for(const h of G.heals){if(k>=NL-6)break;LP.set([h.x,1,h.z,4],k*4);LC.set([.2,.8,.4],k*3);k++}
  const st=W.lights.map(l=>[l,Math.hypot(l.x-cx,l.z-cz)]).filter(a=>a[1]<30).sort((a,b)=>a[1]-b[1]);
  for(const[l]of st){if(k>=NL)break;LP.set([l.x,l.y,l.z,l.r],k*4);LC.set(l.c,k*3);k++}
}

/* ----- 体の描画 ----- */
function setM(P,m){gl.uniformMatrix4fv(P.u.uM,false,m)}
const GUNK={p9:'e_pis',smg9:'smg',sg12:'sg',ar56:'ar',br77:'lmg',dmr77:'sr'};
function unitParts(u,cb){
  const d=u.d,ry=-u.face,x=u.x,z=u.z;
  let s=(d.boss?1.3:1)*1.18;
  let lie=0;if(!u.alive)lie=Math.min(1,u.dead/.3);
  const ck=u.alive?clamp((1.75*(u.sc||1)-u.H)/(.5*(u.sc||1)),0,1):0,y0=u.y-.42*ck*(u.sc||1);
  const sp=Math.hypot(u.vx,u.vz),sw=u.alive?Math.sin(u.walk)*Math.min(1,sp/3)*.6:0;
  const rz=-lie*1.45;const isE=u.fac==='rival'||u.fac==='guard'||u.fac==='boss';
  const body=isE?MS.bodyE:MS.bodyA,legM=isE?MS.legE:MS.legA;
  const ra=ry,leanX=-u.recoil*.05;
  cb(legM,partM(x,y0,z,ra,0,.8*s*(1-lie),.12*s,0,rz+sw+ck*1.1,s));
  cb(legM,partM(x,y0,z,ra,0,.8*s*(1-lie),-.12*s,0,rz-sw-ck*.4,s));
  cb(body,partM(x,y0,z,ra,leanX,0,0,0,rz,s));
  const A=u.kit&&u.kit.arm;if(A&&IT[A.id].cls>=4)cb(MS.heavy,partM(x,y0,z,ra,leanX,0,0,0,rz,s));
  if(u.kit&&u.kit.bag)cb(MS.pack,partM(x,y0,z,ra,leanX,0,0,0,rz,s*(u.kit.bag.id==='bag1'?.8:u.kit.bag.id==='bag3'?1.15:1)));
  if(d.boss)cb(MS.cape,partM(x,y0,z,ra,0,0,0,0,rz,s));
  const g=u.w&&u.w.it&&MS.gun[GUNK[u.w.it.id]];if(g&&(u.alive||u.dead<.3))cb(g,partM(x,y0,z,ra,(.12-u.recoil*.07)*s,1.2*s*(1-lie*.6),.06*s,0,rz,s));
}
function accOf(u){return hex(u.isPlayer?'#ffd66b':u.d.col||'#ff4d4d')}

function chNear(ch,r){const cx=ch.cx*CH+CH/2,cz=ch.cz*CH+CH/2;return Math.abs(cx-CAM.x)<r&&Math.abs(cz-CAM.z+4)<r*.85}
// 一人称・三人称のカメラ
let VIEW='top';
function fpDir(P){const cp=Math.cos(CAM.pf);return[Math.cos(P.aim)*cp,Math.sin(CAM.pf),Math.sin(P.aim)*cp]}
function setupCamFP(dt,P){
  const aspect=cv.width/cv.height;CAM.aspect=aspect;CAM.pf=CAM.pf||0;
  // 反動の戻り（跳ね上がりの7割は自然に戻る）
  if(P.kr>0){const r=Math.min(P.kr,dt*(.08+P.kr*6));CAM.pf-=r;P.kr-=r}
  const f=fpDir(P),fx=Math.cos(P.aim),fz=Math.sin(P.aim),rx=-fz,rz=fx;
  let e,t;const bob=Math.sin(P.walk*1.6)*.035*Math.min(1,Math.hypot(P.vx,P.vz)/3);
  let shx=0,shy=0;if(G.camShake>0){shx=(Math.random()-.5)*G.camShake*.15;shy=(Math.random()-.5)*G.camShake*.15}
  const ey0=P.alive?P.y+P.H-.13:P.y+Math.max(.35,1.62-P.dead*2.5);
  if(VIEW==='fps'){e=[P.x+fx*.12,ey0+bob+shy,P.z+fz*.12];t=[e[0]+f[0]*10+rx*shx,e[1]+f[1]*10,e[2]+f[2]*10+rz*shx]}
  else{ // 肩越し: 壁に当たったら寄せる
    const ak=P.adsK||0;let back=3.1-1.1*ak;const by=P.y+P.H*.86+.25-f[1]*1.2*(1-ak*.5);
    // 肩の横も壁なら寄せる
    let side=.65+.08*ak;{const d0=trace3(P.x,by,P.z,rx,0,rz,side+.3,(cx,cz,ta,tb)=>(cx!==Math.floor(P.x)||cz!==Math.floor(P.z))&&cellHit(cx,cz,by-.25,by+.25,true)===1);side=Math.max(.1,Math.min(side,d0-.25))}
    const hx=P.x+rx*side,hz=P.z+rz*side;
    const d=trace3(hx,by,hz,-fx,0,-fz,back+.3,(cx,cz,ta,tb)=>(cx!==Math.floor(hx)||cz!==Math.floor(hz))&&cellHit(cx,cz,by-.3,by+.3,true)===1);back=Math.max(.45,Math.min(back,d-.35));
    e=[hx-fx*back,by+shy,hz-fz*back];t=[P.x+f[0]*12+rx*side,P.y+P.H*.8+f[1]*12,P.z+f[2]*12+rz*side]}
  const fov=lerp(1.08,1.08*adsOf(P).fov,P.adsK||0);CAM.fov=fov;
  CAM.eye=e;CAM.ex=e[0];CAM.ez=e[2];CAM.x=P.x+fx*12;CAM.z=P.z+fz*12+2;CAM.fpFov=fov;
  CAM.view=M4.look(e,t,[0,1,0]);CAM.proj=M4.persp(fov,aspect,.08,160);CAM.vp=M4.mul(CAM.proj,CAM.view);CAM.fwd=V.nm(V.sub(t,e));}
function chFP(ch,r){const cx=ch.cx*CH+CH/2,cz=ch.cz*CH+CH/2,dx=cx-CAM.ex,dz=cz-CAM.ez,d=Math.hypot(dx,dz);if(d<10)return true;if(d>r)return false;
  // 横の視野角＋かたまりの半径ぶんの余裕で切る（後ろ・真横は描かない）
  const P=G.player,fw=dx*Math.cos(P.aim)+dz*Math.sin(P.aim);if(fw<-6)return false;const th=Math.atan(1/(CAM.proj?CAM.proj[0]:.6))+Math.asin(Math.min(1,6.5/d))+.08;
  return Math.acos(clamp(fw/d,-1,1))<th}
// 見えるかたまりを手前から順に（奥の重い塗りを深度で省く）
function visChunks(fp,r){const L=[];for(const ch of W.chunks){if(fp?chFP(ch,r):chNear(ch,r)){const cx=ch.cx*CH+CH/2,cz=ch.cz*CH+CH/2;const e=CAM.eye||[CAM.x,0,CAM.z];ch._d=(cx-e[0])**2+(cz-e[2])**2;L.push(ch)}}return L.sort((a,b)=>a._d-b._d)}
// 手元の銃
const VM={mz:null};
function drawViewModel(P){const g=P.w&&P.w.it&&MS.gun[GUNK[P.w.it.id]];
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PM.p);gl.uniform3fv(PM.u.uAcc,hex('#4a4438'));gl.uniform3f(PM.u.uTint,0,0,0);
  // 手元は自分用の照明（左上前からの光）で形を見せる。影・霧は無し
  {const fx_=Math.cos(P.aim),fz_=Math.sin(P.aim);const lx=-fx_*.55+fz_*.45,lz=-fz_*.55-fx_*.45,ll=Math.hypot(lx,.75,lz);gl.uniform3fv(PM.u.uSun,[lx/ll,.75/ll,lz/ll]);const th=W.th;gl.uniform3fv(PM.u.uSunC,[.75+th.sunC[0]*.25,.72+th.sunC[1]*.25,.68+th.sunC[2]*.25]);gl.uniform1f(PM.u.uShOn,0);gl.uniform1f(PM.u.uFogD,0);gl.uniform3fv(PM.u.uSky,[.32,.32,.34]);gl.uniform3fv(PM.u.uGnd,[.16,.15,.14])}
  const f=fpDir(P),fx=Math.cos(P.aim),fz=Math.sin(P.aim),rx=-fz,rz=fx,e=CAM.eye;const sw=Math.sin(P.walk*.8)*.012*Math.min(1,Math.hypot(P.vx,P.vz)/3);
  const rel=P.w.rel>0?.25:0,use=P.useT>0?.35:0,k=-P.recoil*.11,rise=P.recoil*P.recoil*.09;
  const cp=Math.cos(CAM.pf),sp=Math.sin(CAM.pf),ux=-fx*sp,uy=cp,uz=-fz*sp,am=Math.min(1,CAM.aspect*1.15);
  const at=(fw,rt,dn)=>{rt*=am;dn+=(rel+use)*.5;return[e[0]+f[0]*fw+rx*rt-ux*dn,e[1]+f[1]*fw-uy*dn,e[2]+f[2]*fw+rz*rt-uz*dn]};
  // 部品の行列: y回転 -aim、z回転 = 見上げ角
  const ak=P.adsK||0,V0=window.VMP||[.42,.11,.12,-.12,.5];if(ak>.85&&adsOf(P).scope)return;
  const V=[lerp(V0[0],.36,ak),lerp(V0[1],0,ak),lerp(V0[2],.05,ak),V0[3],V0[4]];const p0=at(V[0]+k*(1-ak*.5),V[1]+sw*(1-ak),V[2]);
  VM.mz=at(V[0]+k*(1-ak*.5)+(window.VMZ||[.3,0,0])[0],V[1]+sw*(1-ak)+(window.VMZ||[.3,0,0])[1],V[2]-rise*.3+(window.VMZ||[.3,0,0])[2]);if(g){setM(PM,partM(p0[0],p0[1],p0[2],-P.aim,V[3],0,0,(rel?.6:0),CAM.pf+.04*(1-ak)+rise,V[4]));bindMesh(g);gl.drawArrays(gl.TRIANGLES,0,g.n)}
  setM(PM,partM(p0[0],p0[1],p0[2],-P.aim,V[3]+.1*V[4],-.05,0,0,CAM.pf,V[4]));bindMesh(MS.hand);gl.drawArrays(gl.TRIANGLES,0,MS.hand.n);
  // 照門と照星（構えると中央に並ぶ）
  if(g){setM(PM,partM(p0[0],p0[1],p0[2],-P.aim,V[3],0,0,(rel?.6:0),CAM.pf+.04*(1-ak)+rise,V[4]));bindMesh(MS.sight);gl.drawArrays(gl.TRIANGLES,0,MS.sight.n)}}
/* ----- 本体の描画 ----- */
let lastVisT=0;
function render(dt){
  if(!GLOK)return;const th=W.th;
  const P=G.player;
  // カメラの焦点
  let fx0=CAM.x,fz0=CAM.z;
  if(P){const f=P;fx0=f.x;fz0=f.z;if(P.alive&&INP.aimOff){fx0+=INP.aimOff[0];fz0+=INP.aimOff[1]}}
  const fp=VIEW!=='top'&&P&&(MODE==='play'||MODE==='pause');
  // 見下ろしでは地上にいる間は2階を消す（屋根の下が見えるように）
  const upOn=fp||!P||P.y>1.5||!(MODE==='play'||MODE==='pause');VISUP=!!(P&&P.y>1.5);
  if(fp)setupCamFP(dt,P);else setupCam(dt,fx0,fz0-.6);
  // 視界
  const vOn=!!(P&&MODE==='play')&&!fp;
  if(fp&&MODE==='play'&&P.alive){lastVisT-=dt;if(lastVisT<=0){computeVis(P.x,P.z,viewR(P),160,P.aim,VCONE,VNEAR,true);lastVisT=.25}}
  if(vOn){const src=P.alive?P:null;if(src){lastVisT-=dt;computeVis(src.x,src.z,viewR(src),300,src.aim,VCONE,VNEAR,lastVisT<=0);if(lastVisT<=0)lastVisT=.25;drawVisTex(src.x,src.z,viewR(src))}else{visPoly=[];drawVisTex(0,0,1)}}
  // 影
  const lc=[CAM.x,0,CAM.z-2],sun=th.sun,le=V.add(lc,V.sc(sun,40));const lv=M4.look(le,lc,Math.abs(sun[1])>.99?[0,0,1]:[0,1,0]);
  const half=CAM.aspect>1?24:30;const LVP=M4.mul(M4.ortho(-half,half,-half,half,1,90),lv);
  rebuildChunks(false);
  const shOn=!!SHF&&!NOSH&&th.sunC[0]+th.sunC[1]>.9;
  if(shOn){gl.bindFramebuffer(gl.FRAMEBUFFER,SHF);gl.viewport(0,0,SHN,SHN);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    gl.useProgram(PD.p);gl.uniformMatrix4fv(PD.u.uLVP,false,LVP);setM(PD,M4.I);
    for(const ch of W.chunks)if(fp?chFP(ch,40):chNear(ch,34)){if(ch.m){bindMeshPD(ch.m);gl.drawArrays(gl.TRIANGLES,0,ch.m.n)}if(ch.mu&&upOn){bindMeshPD(ch.mu);gl.drawArrays(gl.TRIANGLES,0,ch.mu.n)}}
    for(const u of G.units){if(!fp&&!u.isPlayer&&u.seen<.5&&u.alive)continue;if(fp&&u.isPlayer&&VIEW==='fps')continue;if(!u.alive&&Math.hypot(u.x-CAM.x,u.z-CAM.z)>30)continue;unitParts(u,(m,M)=>{setM(PD,M);bindMeshPD(m);gl.drawArrays(gl.TRIANGLES,0,m.n)})}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
if(window.GT)GT('shadow');  gl.viewport(0,0,cv.width,cv.height);const cc=th.clear;gl.clearColor(cc[0],cc[1],cc[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  pickLights();
  const p=PM;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,CAM.vp);gl.uniformMatrix4fv(p.u.uLVP,false,LVP);
  gl.uniform3fv(p.u.uSun,sun);gl.uniform3fv(p.u.uSunC,th.sunC);gl.uniform3fv(p.u.uSky,th.sky);gl.uniform3fv(p.u.uGnd,th.gnd);gl.uniform3fv(p.u.uFog,th.fog);gl.uniform1f(p.u.uFogD,th.fogD*(fp?1.6:.6));gl.uniform1f(p.u.uFogX,fp?1:0);
  gl.uniform3fv(p.u.uCam,CAM.eye);gl.uniform1f(p.u.uWet,th.wet);gl.uniform1f(p.u.uT,G.t);gl.uniform1f(p.u.uShOn,shOn?1:0);gl.uniform1f(p.u.uVisOn,vOn?1:0);gl.uniform2f(p.u.uMapSz,W.w,W.h);
  gl.uniform4fv(p.u.uLP,LP);gl.uniform3fv(p.u.uLC,LC);gl.uniform3f(p.u.uTint,0,0,0);gl.uniform3f(p.u.uAcc,.25,.85,.9);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,SHT);gl.uniform1i(p.u.uSh,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,VIST);gl.uniform1i(p.u.uVis,1);gl.activeTexture(gl.TEXTURE0);
  setM(p,M4.I);if(BASE){bindMesh(BASE);gl.drawArrays(gl.TRIANGLES,0,BASE.n)}
  for(const ch of visChunks(fp,fp?Math.min(90,2.7/(th.fogD*1.6)+6):CAM.aspect>1?36:44)){if(ch.m){bindMesh(ch.m);gl.drawArrays(gl.TRIANGLES,0,ch.m.n)}if(ch.mu&&upOn){bindMesh(ch.mu);gl.drawArrays(gl.TRIANGLES,0,ch.mu.n)}}
if(window.GT)GT('world');  // 救急箱
  for(const L of G.lootList)if(L.kind==='drop'&&L.g.items.length){setM(p,partM(L.x,L.y||0,L.z,L.x*7,0,0,0,0,0,1));bindMesh(MS.drop);gl.drawArrays(gl.TRIANGLES,0,MS.drop.n)}
  // 透視シルエット（壁の向こうの味方・見えている敵）
  gl.useProgram(PU.p);gl.uniformMatrix4fv(PU.u.uVP,false,CAM.vp);gl.depthFunc(gl.GREATER);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  for(const u of G.units){if(!u.alive)continue;if(!u.isPlayer&&(u.seen<.5||fp))continue;if(u.isPlayer&&VIEW==='fps'&&fp)continue;const c=u.isPlayer?[1,.95,.75]:accOf(u);gl.uniform4f(PU.u.uCol,c[0],c[1],c[2],u.isPlayer?.55:.35);
    unitParts(u,(m,M)=>{gl.uniformMatrix4fv(PU.u.uM,false,M);bindMeshPU(m);gl.drawArrays(gl.TRIANGLES,0,m.n)})}
  gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform4f(PU.u.uCol,0,0,0,0);
  gl.useProgram(p.p);
  // 隊員
  const drawU=(u)=>{gl.uniform3fv(p.u.uAcc,accOf(u));const ht=u.hitT>0?.35:0,iv=u.inv>0&&u.alive?.12+.1*Math.sin(G.t*20):0;gl.uniform3f(p.u.uTint,ht+iv*.3,ht*.5+iv,ht*.4+iv);
    unitParts(u,(m,M)=>{setM(p,M);bindMesh(m);gl.drawArrays(gl.TRIANGLES,0,m.n)})};
  for(const u of G.units){if(fp){if(u.isPlayer&&VIEW==='fps')continue;if(!u.alive)u.bodySeen=1;if(Math.hypot(u.x-CAM.ex,u.z-CAM.ez)>70)continue;drawU(u);continue}if(!u.isPlayer&&u.seen<.5&&u.alive)continue;if(!u.alive&&!(u.seen>0||u.bodySeen))continue;if(!u.alive&&u.seen>0)u.bodySeen=1;drawU(u)}
  gl.uniform3f(p.u.uTint,0,0,0);
if(window.GT)GT('units');  // 投擲物
  for(const q of G.proj){const m=q.t==='frag'?MS.gren:q.t==='smoke'?MS.smokeG:q.t==='breach'?MS.breachG:q.t==='heal'?MS.healG:MS.sensorG;setM(p,partM(q.x,q.y,q.z,q.spin,0,0,0,q.spin*.7,0,1.3));bindMesh(m);gl.drawArrays(gl.TRIANGLES,0,m.n)}
  // 破片
  if(DB.length){const m=new Mesh();for(const b of DB)m.box(b.x,b.y,b.z,b.s,b.sh?b.s*.5:b.s,b.sh?b.s*.4:b.s,b.c,b.r);setM(p,M4.I);const mm=upload(m.a,true);bindMesh(mm);gl.drawArrays(gl.TRIANGLES,0,mm.n);freeMesh(mm)}
  // 地面の印（痕・輪）
  puBegin();
  for(const d of DEC){puDiscSoft(d.x,d.z,d.r,(d.y||0)+.012,d.c,d.a,14)}
  puFlush(false);
  puBegin();
  for(const u of G.units){if(!u.alive)continue;if(!u.isPlayer&&u.seen<.5)continue;
    if(fp)continue;const c=accOf(u);puRing(u.x,u.z,u.d.boss?.85:.55,.07,.03,c,u.isPlayer?.9:.6,24);
    if(u.isPlayer){const a=u.aim;puLine(u.x+Math.cos(a)*.65,.03,u.z+Math.sin(a)*.65,u.x+Math.cos(a)*1.05,.03,u.z+Math.sin(a)*1.05,.06,c,.9,c,0)}}
  // 拠点
  // 脱出地点
  for(const x of G.ex){const P2=G.player,ok=P2&&!exReady(x,P2),c=!x.open?[.55,.55,.6]:ok?[.35,1,.55]:[1,.75,.3];const act=G.extract&&G.extract.e===x;
    puRing(x.x,x.z,x.r,act?.14:.08,.04,c,x.open?.8:.3,56);if(x.open){puDisc(x.x,x.z,x.r,.035,c,act?.18:.07,40);const k=(G.t*.5)%1;puRing(x.x,x.z,x.r*k,.05,.04,c,.35*(1-k),40)}}
  // 遺体・置いた物の印（漁れるもの）
  for(const L of G.lootList){if(L.kind==='body'&&L.g.items.length&&L.u&&L.u.bodySeen){puRing(L.x,L.z,.5,.04,(L.y||0)+.03,[1,.85,.4],.35+.2*Math.sin(G.t*3),20)}}
  // 手榴弾の警告円
  for(const q of G.proj)if(q.t==='frag'||q.t==='breach'){const x=q.land||q.stuck?q.x:q.tx,z=q.land||q.stuck?q.z:q.tz;const r=q.t==='frag'?4.2:3.4;const en=q.team===1;
    const pulse=.5+.5*Math.sin(G.t*18);puRing(x,z,r,.1,.05,en?[1,.2,.15]:[1,.9,.6],en?.55+.35*pulse:.25,40);if(en)puDisc(x,z,r,.04,[1,.15,.1],.12+.08*pulse,32)}
  puFlush(false);
  // 加算: 弾道・照準線・拠点の光柱
  puBegin();
  for(const t of TR){const k=1-t.t/t.life;let x0=t.x0,y0=t.y0,z0=t.z0,x1=t.x1,y1=t.y1,z1=t.z1;
    if(fp){// 目の近く(1.4m)は描かない（自分に向かう弾が画面いっぱいの帯にならない）
      const e=CAM.eye,cl=(ax,ay,az,bx,by,bz)=>{const d=Math.hypot(ax-e[0],ay-e[1],az-e[2]);if(d>=1.4)return[ax,ay,az];const L=Math.hypot(bx-ax,by-ay,bz-az)||1;const s=Math.min(1,(1.4-d)/L*1.5);return[ax+(bx-ax)*s,ay+(by-ay)*s,az+(bz-az)*s]};
      [x1,y1,z1]=cl(x1,y1,z1,x0,y0,z0);[x0,y0,z0]=cl(x0,y0,z0,x1,y1,z1);if(Math.hypot(x1-x0,y1-y0,z1-z0)<.3)continue}
    puLine(x0,y0,z0,x1,y1,z1,t.w,t.c,0,t.c,k*.9)}
  for(const u of G.units){if(!u.alive||u.laser<=0)continue;if(!u.isPlayer&&u.seen<.5&&u.laser<.3)continue;const a=u.aim,dx=Math.cos(a),dz=Math.sin(a);
    const L=gridTrace(u.x,u.z,dx,dz,u.w.d.rng,(cx,cz)=>(cx!==Math.floor(u.x)||cz!==Math.floor(u.z))&&CP[cellT(cx,cz)].bul===1);
    const c=u.isPlayer?[.7,.5,1]:[1,.15,.1];puLine(u.x+dx*.8,1.2,u.z+dz*.8,u.x+dx*L,1.2,u.z+dz*L,.025+.03*u.laser,c,.3+.6*u.laser,c,.15)}
  if(P&&P.alive&&P.w.d.laser&&MODE==='play'&&VIEW==='top'){const a=P.aim,dx=Math.cos(a),dz=Math.sin(a);const L=gridTrace(P.x,P.z,dx,dz,P.w.d.rng,(cx,cz)=>(cx!==Math.floor(P.x)||cz!==Math.floor(P.z))&&CP[cellT(cx,cz)].bul===1);
    puLine(P.x+dx*.8,1.2,P.z+dz*.8,P.x+dx*L,1.2,P.z+dz*L,.02,[.8,.6,1],.35,[.8,.6,1],.05)}
  for(const z of G.ex){if(!z.open)continue;const c=G.player&&!exReady(z,G.player)?[.35,1,.55]:[1,.75,.3];
    for(let i=0;i<10;i++){const a0=i/10*TAU+G.t*.2,a1=a0+TAU/10;const r=z.r*.98;puQuad([z.x+Math.cos(a0)*r,0,z.z+Math.sin(a0)*r],[z.x+Math.cos(a1)*r,0,z.z+Math.sin(a1)*r],[z.x+Math.cos(a1)*r,2.6,z.z+Math.sin(a1)*r],[z.x+Math.cos(a0)*r,2.6,z.z+Math.sin(a0)*r],c,.06)}}
  // 投擲の予測線
  if(P&&P.alive&&INP.aimG&&throwable(P)){const tgt=INP.gTarget||[P.x,P.z];let dx=tgt[0]-P.x,dz=tgt[1]-P.z,dist=Math.hypot(dx,dz);const maxD=13;if(dist>maxD){dx*=maxD/dist;dz*=maxD/dist}
    const T=Math.max(.35,Math.hypot(dx,dz)/12+.25),g=20,vy=(.15-1.4+.5*g*T*T)/T;let px=P.x,pz=P.z,py=1.4;for(let i=1;i<=18;i++){const t=T*i/18,x=P.x+dx*i/18,z=P.z+dz*i/18,y=1.4+vy*t-.5*g*t*t;if(i%2)puLine(px,py,pz,x,y,z,.04,[1,.9,.6],.7);px=x;pz=z;py=y}
    const r=IT[throwable(P).e.it.id].thr==='frag'?4.2:3.6;puRing(P.x+dx,P.z+dz,r,.08,.05,[1,.9,.6],.6,48)}
  puFlush(true);
if(window.GT)GT('add');  // 煙
  for(const s of W.smokes){for(let i=0;i<16;i++){const a=hash2(i,s.x*10|0,1)*TAU+G.t*.15*(i&1?1:-1),rr=hash2(i,2,s.z*10|0)*s.r*.75;
    addP(s.x+Math.cos(a)*rr,(s.y>2?UPY:0)+.6+hash2(i,3,4)*1.6,s.z+Math.sin(a)*rr,0,0,0,.016,2.6+hash2(i,5,6),[.82,.84,.87],.32*s.den,0)}}
  // 天気
  weatherP();
  drawParticles();
if(window.GT)GT('parts');  if(fp&&VIEW==='fps'&&P.alive)drawViewModel(P);
}
function weatherP(){
  const th=W.th,cx=CAM.x,cz=CAM.z;
  if(th.rain){puBegin();const n=420;for(let i=0;i<n;i++){const hx=hash2(i,1,9),hz=hash2(i,2,9),hy=hash2(i,3,9);const x=cx+(hx-.5)*44,z=cz+(hz-.5)*34;const y=((hy*14-G.t*16)%14+14)%14;
      puLine(x,y,z,x-.08,y+.7,z-.05,.012,[.6,.7,.85],.0,[.6,.7,.85],.35)}puFlush(true);
    for(let i=0;i<6;i++)addP(cx+(RND()-.5)*36,.02,cz+(RND()-.5)*26,0,.6,0,.25,.12,[.7,.8,.95],.3,1,4)}
  if(th.snow){for(let i=0;i<5;i++)addP(cx+(RND()-.5)*44,9,cz+(RND()-.5)*34,(RND()-.2)*1.2,-1.6-RND(),(RND()-.5)*.6,5,.09,[1,1,1],.85,0,0,0)}
  if(th.leaves){if(RND()<.4)addP(cx+(RND()-.5)*40,6,cz+(RND()-.5)*30,1+RND(),-.8,(RND()-.5),6,.1,RND()<.5?[.9,.55,.2]:[.75,.6,.25],.9,0,0,0);
    if(RND()<.5)addP(cx+(RND()-.5)*40,.5+RND()*3,cz+(RND()-.5)*30,.2,.05,.1,3,.05,[1,.85,.5],.6,1,0,0)}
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
    const fl=b.fl||0;if(b.y<fl+b.s*.5){b.y=fl+b.s*.5;b.vy*=-.3;b.vx*=.6;b.vz*=.6;b.vr*=.6}if(solidAt(Math.floor(b.x),Math.floor(b.z))&&b.y<1){b.vx*=-.4;b.vz*=-.4}}
  for(let i=DN.length-1;i>=0;i--){DN[i].t+=dt;if(DN[i].t>.8)DN.splice(i,1)}
  if(G.flashes)for(let i=G.flashes.length-1;i>=0;i--){G.flashes[i].t-=dt;if(G.flashes[i].t<=0)G.flashes.splice(i,1)}
  G.camShake=Math.max(0,G.camShake-dt*2.2);
}
