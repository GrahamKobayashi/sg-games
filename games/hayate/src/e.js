/* ================= 描画 ================= */
const CAM={p:[0,6,-10],l:[0,2,10],fov:1.15,up:[0,1,0]};
let VW=1,VH=1,DPR=1,VP=null,camR=[1,0,0],camU=[0,1,0],camF=[0,0,1];
function resize(){DPR=Math.min(window.devicePixelRatio||1,innerWidth*innerHeight>1.2e6?1.25:2);VW=innerWidth;VH=innerHeight;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);fxc.width=Math.round(VW*Math.min(DPR,1.5));fxc.height=Math.round(VH*Math.min(DPR,1.5))}
addEventListener('resize',resize);resize();
let fxN=0;function fxPush(x,y,z,r,g,b,a,s){if(fxN>=fxArr.length/8-1)return;const o=fxN*8;fxArr[o]=x;fxArr[o+1]=y;fxArr[o+2]=z;fxArr[o+3]=r;fxArr[o+4]=g;fxArr[o+5]=b;fxArr[o+6]=a;fxArr[o+7]=s;fxN++}
function ribbon(a,b,wd,c,al,al2){const d=V.sub(b,a),e=V.sub(CAM.p,a),s=V.sc(V.nm(V.cr(d,e)),wd/2);const p0=V.add(a,s),p1=V.sub(a,s),p2=V.add(b,s),p3=V.sub(b,s),a2=al2===undefined?al:al2;
  fxPush(...p0,...c,al,0);fxPush(...p1,...c,al,0);fxPush(...p2,...c,a2,0);fxPush(...p1,...c,al,0);fxPush(...p3,...c,a2,0);fxPush(...p2,...c,a2,0)}
const FOGC=hex('#b4583e'),FOGD=1/430,SUN=V.nm([.3,.35,1]),SUNC=[1,.78,.6],AMB=[.42,.3,.34];
function drawMesh(m,M,tint,emit){gl.uniformMatrix4fv(PM.u.uM,false,M||M4.I);gl.uniform3fv(PM.u.uTint,tint||[1,1,1]);gl.uniform1f(PM.u.uEmit,emit||0);bindMesh(m);gl.drawArrays(gl.TRIANGLES,0,m.n)}
function updateCam(dt){const sp=clamp((P.v-50)/80,0,1);const tp=[P.x*.75+PX(P.z-8)*.25,P.y+3.1+sp*.3,P.z-8.5-sp*1.5];const k=1-Math.exp(-8*dt);
  CAM.p=[lerp(CAM.p[0],tp[0],k),lerp(CAM.p[1],tp[1],k),mode==='play'?tp[2]:CAM.p[2]];const lt=[lerp(P.x,PX(P.z+30),.35),P.y+1,P.z+16];CAM.l=[lerp(CAM.l[0],lt[0],k),lerp(CAM.l[1],lt[1],k),lt[2]];
  CAM.fov=lerp(CAM.fov,1.05+sp*.35+(P.boosting?.15:0),1-Math.exp(-4*dt));const rl=P.bank*.25;CAM.up=V.nm([Math.sin(rl),Math.cos(rl),0])}
function render(dt){if(!GLOK)return;const asp=VW/VH;const shk=SHAKE>0?[(R()-.5)*SHAKE,(R()-.5)*SHAKE,0]:[0,0,0];const eye=V.add(CAM.p,shk);
  const fovY=asp<1?Math.min(1.6,CAM.fov*1.3):CAM.fov;VP=M4.mul(M4.persp(fovY,asp,.3,1200),M4.look(eye,CAM.l,CAM.up));camF=V.nm(V.sub(CAM.l,eye));camR=V.nm(V.cr(camF,CAM.up));camU=V.cr(camR,camF);
  gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.CULL_FACE);gl.clearColor(FOGC[0],FOGC[1],FOGC[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // 空
  gl.useProgram(PS.p);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);const u=PS.u,tY=Math.tan(fovY/2);
  gl.uniform3fv(u.uR,camR);gl.uniform3fv(u.uU,camU);gl.uniform3fv(u.uF,camF);gl.uniform1f(u.uTx,tY*asp);gl.uniform1f(u.uTy,tY);gl.uniform3fv(u.uTop,hex('#2a1030'));gl.uniform3fv(u.uHor,hex('#ff7a48'));gl.uniform3fv(u.uSun,SUN);gl.uniform3fv(u.uSunC,[1,.6,.4]);gl.uniform3fv(u.uFog,FOGC);gl.uniform1f(u.uStars,.6);gl.uniform1f(u.uT,simT);
  gl.bindBuffer(gl.ARRAY_BUFFER,QUAD);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  gl.useProgram(PM.p);const m=PM.u;gl.uniformMatrix4fv(m.uVP,false,VP);gl.uniform3fv(m.uSun,SUN);gl.uniform3fv(m.uSunC,SUNC);gl.uniform3fv(m.uAmb,AMB);gl.uniform3fv(m.uFog,FOGC);gl.uniform3fv(m.uCam,eye);gl.uniform1f(m.uFogD,FOGD);gl.uniform1f(m.uFlash,FLASH*.5);gl.uniform1f(m.uHFog,0);gl.uniform1f(m.uHFogY,0);
  for(const c of chunks.values()){if(c.z1<P.z-30||c.z0>P.z+900)continue;drawMesh(c.g)}
  for(const c of chunks.values())for(const s of c.sliders){if(s.z<P.z-20||s.z>P.z+700)continue;const x=sliderX(s,simT);drawMesh(MS.slider,new Float32Array([s.w,0,0,0,0,1,0,0,0,0,1,0,x,0,s.z,1]))}
  // 機体
  if(!(mode==='end'&&P.why==='wreck')&&(P.inv<=0||(simT*12|0)%2)){const b=P.bank,F=[P.vx/(P.v||1)*.6,0,1],Fn=V.nm(F),Up=V.nm([Math.sin(b),Math.cos(b),0]),X=V.nm(V.cr(Up,Fn)),U=V.cr(Fn,X);drawMesh(MS.ship,M4.basis([P.x,P.y,P.z],X,U,Fn,.85),[1,1,1],.1)}
  if(ghost){const gi=P.z/5,i0=Math.floor(gi);if(i0+1<ghost.length){const gx=lerp(ghost[i0],ghost[i0+1],gi-i0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);drawMesh(MS.ship,M4.basis([gx,2.4,P.z+((simT*0)%1)],[1,0,0],[0,1,0],[0,0,1],.85),[.15,.35,.6],1);gl.disable(gl.BLEND)}}
  // 効果
  fxN=0;
  for(const c of chunks.values())for(const d of c.deco){if(d[2]<P.z||d[2]>P.z+1000)continue;fxPush(d[0],d[1]+2,d[2],1,.2,.25,.9,14+Math.sin(simT*3+d[2])*4)}
  for(const p of PT)fxPush(p.x,p.y,p.z,p.c[0],p.c[1],p.c[2],Math.min(1,p.l*2.5),p.s);
  // 追手の印
  for(const mk of marks){const k=clamp(1-mk.t/1.25,0,1),r=mk.r;if(mk.t>0){for(let i=0;i<20;i++){const a=i/20*TAU+simT*2;fxPush(mk.x+Math.cos(a)*r,.3,mk.z+Math.sin(a)*r,1,.15,.2,.5+.5*k,2.2)}fxPush(mk.x,.4,mk.z,1,.2,.25,.3+k*.5,10+k*20)}
    else{ribbon([mk.x,0,mk.z],[mk.x,120,mk.z-60],4,[1,.3,.35],.9,.1);ribbon([mk.x,0,mk.z],[mk.x,120,mk.z-60],10,[1,.2,.25],.4,0)}}
  const nPts=fxN;
  // 速度の筋
  const sp=clamp((P.v-60)/60,0,1)+(P.boosting?.6:0);if(mode==='play'&&sp>0){for(let i=0;i<50;i++){const h1=hash2(i,5,12),h2=hash2(i,6,12),h3=hash2(i,7,12);if(h3>sp)continue;const ox=(h1-.5)*40,oy=h2*14;if(Math.abs(ox)<3&&oy<4)continue;const zz=((h3*300-P.z)%40+40)%40;const a=[P.x+ox,oy+.5,P.z+zz];ribbon(a,[a[0],a[1],a[2]-4-sp*6],.07,[1,.9,.8],.45,0)}}
  const nTri=fxN-nPts;
  if(fxN){gl.useProgram(PF.p);gl.uniformMatrix4fv(PF.u.uVP,false,VP);gl.uniform3fv(PF.u.uCam,eye);gl.uniform3fv(PF.u.uFog,FOGC);gl.uniform1f(PF.u.uFogD,FOGD*.6);gl.uniform1f(PF.u.uScale,cv.height*.6);
    gl.bindBuffer(gl.ARRAY_BUFFER,FXB);gl.bufferData(gl.ARRAY_BUFFER,fxArr.subarray(0,fxN*8),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,12);gl.vertexAttribPointer(2,1,gl.FLOAT,false,32,28);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);if(nTri){gl.uniform1f(PF.u.uPt,0);gl.drawArrays(gl.TRIANGLES,nPts,nTri)}if(nPts){gl.uniform1f(PF.u.uPt,1);gl.drawArrays(gl.POINTS,0,nPts)}gl.depthMask(true);gl.disable(gl.BLEND)}
  drawHUD()}
/* ================= HUD ================= */
function drawHUD(){const c=fx,s=fxc.width/VW;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,VW,VH);if(mode==='title')return;const W=VW,H=VH;
  // 追手の帯
  const bw=Math.min(W-120,420),bx=(W-bw)/2,by=Math.max(14,0)+10;c.fillStyle='rgba(0,0,0,.45)';c.fillRect(bx,by,bw,10);const k=clamp(P.gap/120,0,1);
  const gr=c.createLinearGradient(bx,0,bx+bw,0);gr.addColorStop(0,'#ff2a3a');gr.addColorStop(.35,'#ff8a40');gr.addColorStop(1,'#ffe0a0');c.fillStyle=gr;c.fillRect(bx,by,bw*k,10);
  c.fillStyle='#ff2a3a';c.beginPath();c.arc(bx,by+5,8,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(bx,by+5,3,0,TAU);c.fill();
  c.fillStyle='#fff';c.beginPath();c.moveTo(bx+bw*k+8,by+5);c.lineTo(bx+bw*k-4,by-1);c.lineTo(bx+bw*k-4,by+11);c.fill();
  c.font='700 12px "Zen Kaku Gothic New"';c.textAlign='left';c.fillStyle=P.gap<38?'#ff6a6a':'#ffd8c0';c.fillText(P.gap<38?`追手 ${Math.max(0,P.gap|0)}m　撃ってくる！`:`追手まで ${P.gap|0}m`,bx,by+26);
  // 距離
  c.textAlign='center';c.font='800 30px "Shippori Mincho B1"';c.fillStyle='#fff0e6';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=6;c.fillText(Math.floor(P.z).toLocaleString()+' m',W/2,by+60);c.shadowBlur=0;
  c.font='700 12px "Zen Kaku Gothic New"';c.fillStyle='#e0b8a8';c.fillText(`${Math.round(P.v*3.6)} km/h　かすめ ${P.near}`,W/2,by+78);
  // 盾
  c.textAlign='left';for(let i=0;i<3;i++){c.strokeStyle='#ffd8c0';c.lineWidth=2;c.fillStyle=i<P.shield?'#9ad8ff':'rgba(0,0,0,.35)';const x=14+i*24,y=H-40;c.beginPath();c.moveTo(x,y);c.lineTo(x+16,y);c.lineTo(x+16,y+12);c.lineTo(x+8,y+18);c.lineTo(x,y+12);c.closePath();c.fill();c.stroke()}
  // 加速ゲージ
  const gw=Math.min(220,W*.45),gx=W-gw-14,gy=H-30;c.fillStyle='rgba(0,0,0,.45)';c.fillRect(gx,gy,gw,10);c.fillStyle=P.boosting?'#9ad8ff':'#ffd070';c.fillRect(gx,gy,gw*P.gauge,10);c.fillStyle='#ffd8c0';c.textAlign='right';c.fillText(P.boosting?'加速中':'加速（両方押す）',W-14,gy-6);
  // 連続
  if(P.combo>1){c.textAlign='center';c.font='800 22px "Shippori Mincho B1"';c.fillStyle=`rgba(255,220,150,${clamp(P.comboT,0,1)})`;c.fillText(`かすめ ×${P.combo}`,W/2,H*.7)}
  const p=pops[pops.length-1];if(p){const a=clamp(p.a/p.max*2,0,1);c.textAlign='center';c.font='800 26px "Shippori Mincho B1"';c.fillStyle=`rgba(255,240,220,${a})`;c.shadowColor='rgba(120,20,20,.8)';c.shadowBlur=10;c.fillText(p.t,W/2,H*.32);c.shadowBlur=0;if(p.s){c.font='700 14px "Zen Kaku Gothic New"';c.fillText(p.s,W/2,H*.32+22)}}
  if(P.gap<38&&mode==='play'){const a=(1-P.gap/38)*.45*(.7+.3*Math.sin(simT*8));const g2=c.createLinearGradient(0,H,0,H*.6);g2.addColorStop(0,`rgba(255,30,40,${a})`);g2.addColorStop(1,'rgba(255,30,40,0)');c.fillStyle=g2;c.fillRect(0,H*.6,W,H*.4)}
  // タッチの目安
  if(TOUCH&&mode==='play'){c.fillStyle=`rgba(255,255,255,${IN.l?.12:.04})`;c.fillRect(0,H*.45,W/2-1,H*.55);c.fillStyle=`rgba(255,255,255,${IN.r?.12:.04})`;c.fillRect(W/2+1,H*.45,W/2,H*.55)}}
/* ================= 画面 ================= */
let TOUCH=matchMedia('(pointer:coarse)').matches;
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id)}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('hayate_v1')||'{}')}catch(e){return{}}};const saveRec=r=>{try{localStorage.setItem('hayate_v1',JSON.stringify(r))}catch(e){}};
function recText(){const r=loadRec();const a=[];if(r.best)a.push(`最長 ${r.best.toLocaleString()}m`);if(r.combo)a.push(`最大連続 ${r.combo}`);const d=r.day&&r.day[today()];if(d)a.push(`今日の峡谷: ${d.toLocaleString()}m`);return a.join('　')}
onEnd=()=>{const r=loadRec(),dist=Math.floor(P.z);const nb=dist>(r.best||0);r.best=Math.max(r.best||0,dist);r.combo=Math.max(r.combo||0,P.bestCombo);let ng=false;
  if(daily){r.day=r.day||{};const prev=r.day[today()]||0;if(dist>prev){r.day[today()]=dist;try{localStorage.setItem(gkey(),JSON.stringify(ghostRec))}catch(e){}ng=prev>0}}saveRec(r);
  setTimeout(()=>{show('sEnd');$('endT').textContent=nb?'最長記録！':P.why==='caught'?'捕捉された':'撃墜';$('endS').textContent=(P.why==='caught'?'追手に追いつかれた。':'機体が持たなかった。')+(daily?(ng?'幻影を塗り替えた。':'今日の幻影として記録した。'):'');
    $('eD').textContent=dist.toLocaleString()+'m';$('eN').textContent=P.near;$('eC').textContent=P.bestCombo;const d=new Date();
    $('shareTx').textContent=`疾風 ${daily?(d.getMonth()+1)+'/'+d.getDate()+'の峡谷':'ふつうの峡谷'}\n${'▰'.repeat(Math.min(12,Math.ceil(dist/1000)))} ${dist.toLocaleString()}m\nかすめ ${P.near}　最大連続 ${P.bestCombo}　被弾 ${P.hits}`;$('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>$('again').focus(),50)},1200)};
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow')}
function firstTime(f){const r=loadRec();if(r.seen){f();return}r.seen=1;saveRec(r);openHow(f)}
let lastD=false;const begin=d=>{lastD=d;initAudio();show(null);newRun(d);CAM.p=[P.x,6,-10];CAM.l=[P.x,2,10]};
$('daily').onclick=()=>firstTime(()=>begin(true));$('free').onclick=()=>firstTime(()=>begin(false));$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>show('sTitle');
$('again').onclick=()=>begin(lastD);$('toTitle').onclick=()=>{mode='title';P.title=false;titleZ=0;clearChunks();show('sTitle')};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{$('copy').textContent='選択して写してください'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};$('rec').textContent=recText();if(!GLOK)$('nogl').style.display='block';
/* ================= 入力 ================= */
const K={};const keyUpd=()=>{IN.l=K.ArrowLeft||K.KeyA||touchL();IN.r=K.ArrowRight||K.KeyD||touchR();IN.b=K.ArrowUp||K.KeyW||K.Space};
addEventListener('keydown',e=>{if(e.code==='KeyM'){setMute(!muted);return}if(mode==='play'&&['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();K[e.code]=true;keyUpd()});
addEventListener('keyup',e=>{K[e.code]=false;keyUpd()});
const touches=new Map();const touchL=()=>[...touches.values()].some(x=>x<VW/2),touchR=()=>[...touches.values()].some(x=>x>=VW/2);
cv.addEventListener('pointerdown',e=>{initAudio();if(e.pointerType!=='mouse')TOUCH=true;touches.set(e.pointerId,e.clientX);keyUpd()});
addEventListener('pointermove',e=>{if(touches.has(e.pointerId)){touches.set(e.pointerId,e.clientX);keyUpd()}});
for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{touches.delete(e.pointerId);keyUpd()});
/* ================= ループ ================= */
if(GLOK)buildShared();
let last=performance.now(),acc=0,botF=null,titleZ=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(mode==='title'){simT+=dt;titleZ+=dt*45;if(!P.z&&P.z!==0||P.title!==true){SEED=7;Object.assign(P,{x:PX(0),y:2.2,z:0,v:45,vx:0,bank:0,inv:0,gap:100,shield:3,gauge:0,near:0,combo:0,title:true})}P.z=titleZ;P.x=PX(P.z);P.bank=-PXd(P.z)*.8;ensureChunks(P.z);updateCam(dt);render(dt);return}
  acc+=dt;let k=0;while(acc>=1/60&&k++<5){if(botF&&mode==='play')botF();step(1/60);acc-=1/60}if(k>=5)acc=0;updateCam(dt);render(dt)}
requestAnimationFrame(frame);
window.__hy={get mode(){return mode},P,IN,get chunks(){return chunks},PX,HW,hitTest,newRun,step:dt=>{if(botF&&mode==='play')botF();step(dt)},set bot(f){botF=f},show,get simT(){return simT},sliderX};
}
