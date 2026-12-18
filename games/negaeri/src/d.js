function updateCam(rdt){const la=state==='play'?42:0,tx=P.x+Math.cos(P.aim)*la,ty=P.y+Math.sin(P.aim)*la,k=1-Math.exp(-rdt*5);camX+=(tx-camX)*k;camY+=(ty-camY)*k;shake*=Math.exp(-rdt*9)}
// 蛍（常に描く環境）
for(let i=0;i<34;i++)FF.push({x:(R()-.5)*1400,y:(R()-.5)*1000,ph:R()*TAU,sp:.3+R()*.5});
function fireflies(rdt){const hw=W/2/Z+80,hh=H/2/Z+80;for(const f of FF){f.ph+=rdt*f.sp;f.x+=Math.cos(f.ph*1.3)*14*rdt;f.y+=Math.sin(f.ph*.9)*10*rdt;
  if(f.x<camX-hw)f.x+=hw*2;if(f.x>camX+hw)f.x-=hw*2;if(f.y<camY-hh)f.y+=hh*2;if(f.y>camY+hh)f.y-=hh*2}}
// ============ 描画 ============
function blob(x,y,r,n,t,wob,ph){g.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,rr=r*(1+wob*Math.sin(t+i*1.9+ph)+wob*.6*Math.sin(t*1.7+i*3.1));const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath()}
function drawEnemy(e){const sc=Math.min(1,e.born*3),r=e.r*sc;
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(e.x,e.y+r*.7,r*.9,r*.35,0,0,TAU);g.fill();
  let lift=0;if(e.type==='hopper'&&e.mode===1)lift=-3;if(e.type==='wisp'){g.fillStyle='rgba(12,8,20,.7)';for(let i=0;i<3;i++){const a=e.face+Math.PI+(i-1)*.5,l=r*(1.3+.3*Math.sin(T*6+i+e.ph));g.beginPath();g.ellipse(e.x+Math.cos(a)*l*.6,e.y+Math.sin(a)*l*.6,r*.5,r*.28,a,0,TAU);g.fill()}}
  blob(e.x,e.y+lift,r*(e.type==='hopper'&&e.mode===1?1.12:1),e.type==='boss'?20:12,T*e.wf,e.type==='boss'?.09:.11,e.ph);
  g.fillStyle=e.flash>0?'#fff4dc':e.type==='boss'?'#0a0510':'#0c0812';g.fill();
  if(e.flash<=0){g.fillStyle=e.type==='spitter'?'rgba(80,40,110,.45)':'rgba(50,34,70,.45)';blob(e.x-r*.22,e.y-r*.28+lift,r*.55,8,T*e.wf*1.3,.12,e.ph+2);g.fill()}
  if(e.type==='hopper'||e.type==='brute'){g.fillStyle=e.flash>0?'#fff4dc':'#1a1020';const hr=r*(e.type==='brute'?.45:.38);for(const s of[-1,1]){g.beginPath();g.moveTo(e.x+s*r*.35,e.y-r*.7+lift);g.quadraticCurveTo(e.x+s*r*.55,e.y-r*1.1+lift,e.x+s*r*.4,e.y-r*.7-hr+lift);g.lineTo(e.x+s*r*.15,e.y-r*.8+lift);g.fill()}}
  if(e.type==='spitter'){g.fillStyle=e.flash>0?'#fff4dc':'#2a1030';g.beginPath();g.moveTo(e.x-r*1.25,e.y-r*.35);g.quadraticCurveTo(e.x,e.y-r*1.9,e.x+r*1.25,e.y-r*.35);for(let i=4;i>=0;i--)g.lineTo(e.x-r*1.25+i*r*.625,e.y-r*.35+(i%2?r*.18:0));g.fill();g.strokeStyle='rgba(200,120,255,.4)';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(e.x,e.y-r*1.15);g.lineTo(e.x-r*1.25+i*r*.625,e.y-r*.3);g.stroke()}}
  // 灯に照らされた縁
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),lit=clamp(1-d/P.lr,0,1);
  if(lit>0){g.strokeStyle=`rgba(255,${180+40*lit|0},110,${.65*lit})`;g.lineWidth=2;g.beginPath();g.arc(e.x,e.y+lift,r*.96,e.face-1,e.face+1);g.stroke()}
  if(e.type==='boss'){g.strokeStyle='rgba(120,20,50,.6)';g.lineWidth=3;for(let i=0;i<8;i++){const a=i/8*TAU+T*.3,l=r*(1.25+.2*Math.sin(T*3+i));g.beginPath();g.moveTo(e.x+Math.cos(a)*r*.8,e.y+Math.sin(a)*r*.8);g.quadraticCurveTo(e.x+Math.cos(a+.3)*l,e.y+Math.sin(a+.3)*l,e.x+Math.cos(a+.1)*l*1.15,e.y+Math.sin(a+.1)*l*1.15);g.stroke()}}}
function eyes(e){const r=e.r*Math.min(1,e.born*3),[cr,cg,cb]=e.eye;let n=e.type==='boss'?5:2,big=(e.type==='hopper'&&e.mode===1)||(e.type==='boss'&&(e.mode===3&&!e.ch))?1.8:1;
  const fx=Math.cos(e.face),fy=Math.sin(e.face),px=-fy,py=fx;const blink=Math.sin(T*.7+e.ph*5)>.985?.15:1;
  for(let i=0;i<n;i++){const o=(i-(n-1)/2)*r*(e.type==='boss'?.32:.42),ex=e.x+fx*r*.45+px*o,ey=e.y+fy*r*.35+py*o-r*.1,s=(e.type==='boss'?4.5:2.6)*big;
    g.globalCompositeOperation='lighter';g.globalAlpha=.7;g.drawImage(glow(cr,cg,cb),ex-s*4,ey-s*4,s*8,s*8);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    g.fillStyle=`rgb(${cr},${cg},${cb})`;g.beginPath();g.ellipse(ex,ey,s*.9,s*.9*blink,e.face,0,TAU);g.fill()}}
function drawPlayer(){const p=P,bob=Math.sin(p.walk*2)*1.6,blink=p.inv>0&&state==='play'&&Math.sin(T*40)>0;if(blink)g.globalAlpha=.45;
  for(const a of AF){g.globalAlpha=a.life*1.6;g.fillStyle='#3b3f7a';g.beginPath();g.ellipse(a.x,a.y-6,11,15,0,0,TAU);g.fill()}g.globalAlpha=blink?.45:1;
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(p.x,p.y+11,13,5,0,0,TAU);g.fill();
  g.save();g.translate(p.x,p.y+bob*.4);
  const sway=Math.sin(p.walk)*.12,face=Math.cos(p.aim);
  // 外套
  const gr=g.createLinearGradient(0,-24,0,12);gr.addColorStop(0,'#3a3f78');gr.addColorStop(1,'#14152c');g.fillStyle=gr;
  g.beginPath();g.moveTo(-6,-14);g.quadraticCurveTo(-13,-2,-14+sway*10,11);for(let i=0;i<=4;i++)g.lineTo(-14+i*7+sway*10,11+(i%2?3:0)+Math.sin(T*6+i)*1.2);g.quadraticCurveTo(13,-2,6,-14);g.closePath();g.fill();
  // 頭巾
  g.fillStyle='#2b2f5e';g.beginPath();g.arc(0,-17,10,0,TAU);g.fill();g.strokeStyle='rgba(255,190,120,.35)';g.lineWidth=1.5;g.beginPath();g.arc(0,-17,10,Math.PI*1.1,Math.PI*1.9);g.stroke();
  g.fillStyle='#07070f';g.beginPath();g.ellipse(face*2.5,-16,6.5,6,0,0,TAU);g.fill();
  g.fillStyle='#ffe2a6';for(const s of[-1,1]){g.beginPath();g.ellipse(face*4+s*2.6,-16.5,1.3,1.8,0,0,TAU);g.fill()}
  // 提灯
  const lx=Math.cos(p.aim)*15,ly=Math.sin(p.aim)*9+2,sw=Math.sin(T*3+p.walk)*2;
  g.strokeStyle='#5a3a1c';g.lineWidth=1.5;g.beginPath();g.moveTo(lx*.5,ly*.5-4);g.lineTo(lx+sw*.3,ly-6);g.stroke();
  g.fillStyle='#ffcf7a';g.beginPath();g.ellipse(lx+sw*.3,ly,5.2,6.6,0,0,TAU);g.fill();g.fillStyle='#fff6d8';g.beginPath();g.ellipse(lx+sw*.3,ly,2.4,3.6,0,0,TAU);g.fill();
  g.fillStyle='#3a2410';g.fillRect(lx+sw*.3-4,ly-8,8,2);g.fillRect(lx+sw*.3-4,ly+6,8,2);
  g.restore();g.globalAlpha=1;P.lantX=p.x+lx;P.lantY=p.y+ly}
function render(rdt){
  const s=DPR*Z,ox=DPR*W/2-camX*s,oy=DPR*H/2-camY*s,shx=(R()-.5)*shake*2,shy=(R()-.5)*shake*2;
  g.setTransform(s,0,0,s,ox+shx*s,oy+shy*s);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  const hw=W/2/Z+60,hh=H/2/Z+60,x0=camX-hw,y0=camY-hh;
  g.fillStyle=GPAT;g.fillRect(x0,y0,hw*2,hh*2);
  // セル走査
  const trees=[],mush=[],lans=[];for(let cx=Math.floor((x0-140)/CELL);cx<=Math.floor((camX+hw+140)/CELL);cx++)for(let cy=Math.floor((y0-140)/CELL);cy<=Math.floor((camY+hh+140)/CELL);cy++){const c=cell(cx,cy);if(c.tree)trees.push(c.tree);if(c.lan)lans.push(c.lan);for(const m of c.mush)mush.push(m)}
  for(const t of trees){g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(t.x+26,t.y+34,t.cr*.95,t.cr*.8,0,0,TAU);g.fill();
    g.strokeStyle='#22170e';g.lineWidth=5;for(let i=0;i<5;i++){const a=t.rot+i*1.3;g.beginPath();g.moveTo(t.x,t.y);g.quadraticCurveTo(t.x+Math.cos(a+.3)*t.tr*1.6,t.y+Math.sin(a+.3)*t.tr*1.6,t.x+Math.cos(a)*t.tr*2.4,t.y+Math.sin(a)*t.tr*2.4);g.stroke()}
    g.fillStyle='#2a1d12';g.beginPath();g.arc(t.x,t.y,t.tr,0,TAU);g.fill();g.fillStyle='#3d2c1c';g.beginPath();g.arc(t.x-t.tr*.25,t.y-t.tr*.25,t.tr*.6,0,TAU);g.fill()}
  for(const m of mush)drawLily(m);
  for(const l of lans)drawLantern(l);
  if(SH)drawShrine(SH);
  for(const s of SG)drawSigil(s);
  for(const p of PA){const k=p.t/p.max;g.fillStyle=`rgba(10,6,16,${.55*(1-k)})`;g.beginPath();g.arc(p.x,p.y,p.s*(1+k*p.grow),0,TAU);g.fill()}
  for(const x of X){if(x.heal){g.fillStyle='#5a1414';g.beginPath();g.ellipse(x.x,x.y,6,7.5,0,0,TAU);g.fill();g.fillStyle='#ff9a8a';g.fillRect(x.x-2,x.y-3,4,5)}}
  const vis=e=>Math.abs(e.x-camX)<hw+e.r*2&&Math.abs(e.y-camY)<hh+e.r*2;
  for(const a of AL)if(a.gone&&a.leaveT<=0)continue;else if(a.down>0||a.gone)drawAlly(a);
  const ents=[];for(const e of E)if(vis(e))ents.push(e);for(const a of AL)if(!a.gone&&!a.down)ents.push(a);ents.push(P);ents.sort((p,q)=>p.y-q.y);
  for(const o of ents){if(o===P)drawPlayer();else if(o.d)drawAlly(o);else if(o.type==='oni')drawOni(o);else drawEnemy(o)}
  for(const o of O){if(o.ff||o.arrow){const l=Math.hypot(o.vx,o.vy);g.strokeStyle=o.ff?`rgb(${o.ff.d.rgb})`:'#2a0a40';g.lineWidth=3;g.beginPath();g.moveTo(o.x,o.y);g.lineTo(o.x-o.vx/l*16,o.y-o.vy/l*16);g.stroke();continue}g.fillStyle='#1a0828';g.beginPath();g.arc(o.x,o.y,o.r+2,0,TAU);g.fill()}
  for(const b of AB){const l=Math.hypot(b.vx,b.vy),ux=b.vx/l,uy=b.vy/l;g.strokeStyle='#d8c39a';g.lineWidth=2;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-ux*22,b.y-uy*22);g.stroke();g.fillStyle='#e8f4ff';g.beginPath();g.moveTo(b.x+ux*4,b.y+uy*4);g.lineTo(b.x-uy*3,b.y+ux*3);g.lineTo(b.x+uy*3,b.y-ux*3);g.fill()}
  // 樹冠
  for(const t of trees){const d=Math.hypot(P.x-t.x,P.y-t.y),a=d<t.cr*.95?.35:.93,sw=Math.sin(T*.8+t.ph)*.04;g.globalAlpha=a;g.save();g.translate(t.x,t.y-10);g.rotate(t.rot+sw);g.drawImage(CAN[t.v],-t.cr*1.25,-t.cr*1.25,t.cr*2.5,t.cr*2.5);g.restore()}g.globalAlpha=1;
  // ===== 闇 =====
  const dawnK=state==='title'?0:clamp((gt-(GAME_LEN-25))/25,0,1),deathK=state==='dying'?1-endT/2:0;
  const da=lerp(.93,.0,dawnK*dawnK)+deathK*.07,dr=lerp(4,60,dawnK)|0,dgc=lerp(7,40,dawnK)|0,db=lerp(18,50,dawnK)|0;
  dg.setTransform(1,0,0,1,0,0);dg.globalCompositeOperation='source-over';dg.clearRect(0,0,dk.width,dk.height);dg.fillStyle=`rgba(${dr},${dgc},${db},${Math.min(1,da)})`;dg.fillRect(0,0,dk.width,dk.height);
  const kk=dk.width/cv.width;dg.setTransform(s*kk,0,0,s*kk,(ox+shx*s)*kk,(oy+shy*s)*kk);dg.globalCompositeOperation='destination-out';
  const L=(x,y,r,a)=>{dg.globalAlpha=clamp(a,0,1);dg.drawImage(LS,x-r,y-r,r*2,r*2)};
  const fl=1+.035*Math.sin(T*13)+.025*Math.sin(T*31.7)+.02*Math.sin(T*5.3);
  P.lr=Math.min(560,330*fl*(1-deathK));
  L(P.x,P.y,P.lr,1);L(P.x,P.y,P.lr*.55,.6);
  for(const b of B)L(b.x,b.y,78,.85);
  for(const a of AL){if(a.gone&&a.leaveT<=0)continue;const al=a.gone?clamp(a.leaveT/2,0,1):a.down?.4:1;L(a.x,a.y,175*fl,al*.95)}
  for(const l of lans)if(l.lit)L(l.x,l.y-14,150+8*Math.sin(T*3+l.ph),.85);
  if(SH)L(SH.x,SH.y,260+20*Math.sin(T*2),1);for(const s of SG)L(s.x,s.y,140,.7);
  for(const b of AB)L(b.x,b.y,40,.5);
  for(const e of E)if(e.type==='oni')L(e.x,e.y,180,.6);for(const x of X)L(x.x,x.y,x.oil?60:24,x.oil?.8:.55);for(const m of mush)L(m.x,m.y,30,.25);
  for(const f of FF)L(f.x,f.y,34,.5+.5*Math.sin(f.ph*3));for(const f of FL)L(f.x,f.y,f.r*(1.2-f.life/f.max*.2),f.a*f.life/f.max);
  for(let i=0;i<S.orbit;i++){const a=P.orbA+i/S.orbit*TAU;L(P.x+Math.cos(a)*72,P.y+Math.sin(a)*72,90,.8)}
  for(const o of O)L(o.x,o.y,40,.5);
  g.setTransform(1,0,0,1,0,0);g.drawImage(dk,0,0,cv.width,cv.height);
  // ===== 加算光 =====
  g.setTransform(s,0,0,s,ox+shx*s,oy+shy*s);g.globalCompositeOperation='lighter';
  const GL=(sp,x,y,r,a)=>{g.globalAlpha=clamp(a,0,1);g.drawImage(sp,x-r,y-r,r*2,r*2)};
  GL(G_WARM,P.x,P.y,P.lr*.75,.13*(1-dawnK));
  for(const a of AL){if(a.gone||a.down)continue;GL(glow(...a.d.rgb),a.x,a.y-4,60,.22);if(a.eyeT>0){GL(G_RED,a.x+Math.cos(a.face)*3-3,a.y-17,7,1);GL(G_RED,a.x+Math.cos(a.face)*3+3,a.y-17,7,1)}}
  for(const l of lans)if(l.lit){GL(G_WARM,l.x,l.y-16,26,.85);GL(G_HOT,l.x,l.y-16,8,.9)}
  if(SH){GL(G_WARM,SH.x,SH.y-30,90,.5+.2*Math.sin(T*3));GL(G_HOT,SH.x,SH.y-22,18,1);g.globalAlpha=.35+.15*Math.sin(T*2);const gr=g.createLinearGradient(0,SH.y-400,0,SH.y);gr.addColorStop(0,'rgba(255,190,110,0)');gr.addColorStop(1,'rgba(255,190,110,.6)');g.fillStyle=gr;g.fillRect(SH.x-16,SH.y-400,32,400)}
  for(const s of SG){GL(G_VIO,s.x,s.y,90*Math.min(1,s.t*2),.8)}
  for(const s of SL){const k=s.life/(s.evil?.25:.18);g.globalAlpha=k;g.strokeStyle=`rgba(${s.col},1)`;g.lineWidth=(s.evil?10:6)*k+1;g.beginPath();g.arc(s.x,s.y,s.r*.8,s.a-1.1,s.a+1.1);g.stroke();g.strokeStyle='rgba(255,250,235,1)';g.lineWidth=2*k;g.beginPath();g.arc(s.x,s.y,s.r*.8,s.a-.9,s.a+.9);g.stroke()}
  for(const o of O)if(o.ff)GL(glow(...o.ff.d.rgb),o.x,o.y,18,.9);GL(G_HOT,P.lantX,P.lantY,26,.9);GL(G_WARM,P.lantX,P.lantY,70,.5);
  for(const m of mush)GL(G_LILY,m.x,m.y-m.s,8+m.s*1.5,.18+.08*Math.sin(T*2+m.ph));
  for(const f of FF){const a=.5+.5*Math.sin(f.ph*3);GL(G_GREEN,f.x,f.y,12,a*.9);GL(G_WHITE,f.x,f.y,3,a)}
  for(const x of X){if(x.heal){GL(G_RED,x.x,x.y,30,.6);continue}const tw=.7+.3*Math.sin(T*8+x.x),sp=x.thief?G_VIO:G_BLUE;GL(sp,x.x,x.y,x.v>1?16:10,tw);GL(G_WHITE,x.x,x.y,x.v>1?5:3,1)}
  for(const b of B){const l=Math.hypot(b.vx,b.vy),ux=b.vx/l,uy=b.vy/l;GL(G_WARM,b.x,b.y,22,.7);g.globalAlpha=1;g.strokeStyle='rgba(255,236,190,.95)';g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-ux*20,b.y-uy*20);g.stroke()}
  for(let i=0;i<S.orbit;i++){const a=P.orbA+i/S.orbit*TAU,x=P.x+Math.cos(a)*72,y=P.y+Math.sin(a)*72;GL(G_WARM,x,y,26,.9);GL(G_HOT,x,y,9,1);if(R()<.5)part(PB,{x,y,vx:(R()-.5)*30,vy:-20-R()*30,life:.35,c:G_WARM,s:4,drag:1})}
  for(const o of O){if(o.ff)continue;GL(G_PURP,o.x,o.y,o.r*3.2,.85);GL(G_WHITE,o.x,o.y,o.r*.6,.7)}
  for(const p of PB){const k=1-p.t/p.max;if(p.ring){g.globalAlpha=k*.8;g.strokeStyle='rgba(255,200,120,1)';g.lineWidth=3*k+1;g.beginPath();g.arc(p.x,p.y,p.ring*(1.25-k*.6),0,TAU);g.stroke();continue}
    if(p.streak){g.globalAlpha=k;g.strokeStyle='rgba(255,210,150,1)';g.lineWidth=1.6;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);g.stroke()}else GL(p.c,p.x,p.y,p.s*(.5+k*.5),k)}
  g.globalAlpha=1;g.lineCap='round';for(const z of ZP){g.strokeStyle=`rgba(170,220,255,${z.life/.18})`;g.lineWidth=2.5;g.beginPath();z.pts.forEach(([x,y],i)=>{if(!i){g.moveTo(x,y);return}const[px,py]=z.pts[i-1];for(let k=1;k<=4;k++){const t=k/4;g.lineTo(lerp(px,x,t)+(k<4?(R()-.5)*18:0),lerp(py,y,t)+(k<4?(R()-.5)*18:0))}});g.stroke()}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  for(const e of E)if(vis(e)&&e.type!=='oni')eyes(e);
  for(const a of AL)drawIcons(a);
  // ===== 画面空間 =====
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(VIG,-cv.width*.05,-cv.height*.05,cv.width*1.1,cv.height*1.1);
  if(dawnK>0){g.globalCompositeOperation='lighter';const gr=g.createLinearGradient(0,0,0,cv.height);gr.addColorStop(0,`rgba(255,150,90,${.22*dawnK})`);gr.addColorStop(1,`rgba(120,90,160,${.1*dawnK})`);g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='source-over'}
  if(flashHurt>0){const gr=g.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.3,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.7);gr.addColorStop(0,'rgba(120,0,20,0)');gr.addColorStop(1,`rgba(140,10,30,${.55*flashHurt})`);g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height)}
  if(joy.id!==null){g.strokeStyle='rgba(255,220,170,.35)';g.lineWidth=2*DPR;g.beginPath();g.arc(joy.ox*DPR,joy.oy*DPR,48*DPR,0,TAU);g.stroke();g.fillStyle='rgba(255,200,130,.35)';const jx=clamp(joy.x-joy.ox,-48,48),jy=clamp(joy.y-joy.oy,-48,48);g.beginPath();g.arc((joy.ox+jx)*DPR,(joy.oy+jy)*DPR,20*DPR,0,TAU);g.fill()}
}

function drawLily(m){const x=m.x,y=m.y,s=m.s;g.strokeStyle='#2f4a22';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-s*2.2);g.stroke();
  g.strokeStyle='#c8141e';g.lineWidth=1.1;const cy=y-s*2.2;for(let i=0;i<7;i++){const a=i/7*TAU+m.ph,l=s*1.4;g.beginPath();g.moveTo(x,cy);g.quadraticCurveTo(x+Math.cos(a)*l*.6,cy+Math.sin(a)*l*.3-2,x+Math.cos(a)*l,cy+Math.sin(a)*l*.5-s*.6);g.stroke()}
  g.fillStyle='#e8303a';g.beginPath();g.arc(x,cy,1.6,0,TAU);g.fill()}
function drawLantern(l){const x=l.x,y=l.y;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x+6,y+6,16,7,0,0,TAU);g.fill();
  g.fillStyle='#4a4a46';g.fillRect(x-10,y-4,20,6);g.fillStyle='#5a5a54';g.fillRect(x-4,y-16,8,13);g.fillRect(x-9,y-20,18,4);
  g.fillStyle=l.lit?'#ffd890':'#26261f';g.fillRect(x-6,y-30,12,10);g.fillStyle='#55554e';g.fillRect(x-7,y-30,2,10);g.fillRect(x+5,y-30,2,10);
  g.fillStyle='#62625a';g.beginPath();g.moveTo(x-14,y-30);g.lineTo(x,y-40);g.lineTo(x+14,y-30);g.fill();g.fillRect(x-2,y-45,4,6)}
function drawShrine(s){const x=s.x,y=s.y,k=clamp(s.t/4,0,1);
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(x,y+8,34,12,0,0,TAU);g.fill();
  g.fillStyle='#3a2a1a';g.fillRect(x-22,y-4,44,10);g.fillStyle='#6a4a2a';g.fillRect(x-16,y-30,32,28);g.fillStyle='#1a1008';g.fillRect(x-9,y-24,18,20);
  g.fillStyle='#ffc070';g.globalAlpha=.6+.4*Math.sin(T*4);g.fillRect(x-4,y-18,8,10);g.globalAlpha=1;
  g.fillStyle='#2a1a10';g.beginPath();g.moveTo(x-26,y-28);g.lineTo(x,y-46);g.lineTo(x+26,y-28);g.lineTo(x+20,y-26);g.lineTo(x,y-38);g.lineTo(x-20,y-26);g.fill();
  g.strokeStyle='#e8e0cc';g.lineWidth=1.5;g.beginPath();g.moveTo(x-18,y-28);g.quadraticCurveTo(x,y-22,x+18,y-28);g.stroke();
  for(let i=0;i<3;i++){g.fillStyle='#f4ecd8';g.fillRect(x-10+i*9,y-27,3,6)}
  g.strokeStyle='rgba(255,220,160,.18)';g.setLineDash([6,8]);g.lineWidth=2;g.beginPath();g.arc(x,y,110,0,TAU);g.stroke();g.setLineDash([]);
  // 残り時間の輪
  g.strokeStyle=`rgba(255,200,120,${.4+.4*(s.t<8?Math.abs(Math.sin(T*6)):1)})`;g.lineWidth=3;g.beginPath();g.arc(x,y,48,-1.57,-1.57+TAU*clamp(s.t/30,0,1));g.stroke()}
function drawSigil(s){const k=Math.min(1,s.t*1.5),r=60*k;g.save();g.translate(s.x,s.y);g.scale(1,.55);g.rotate(T*1.5);g.strokeStyle=`rgba(190,100,255,${.8*(1-Math.max(0,s.t-1.2)/0.6)})`;g.lineWidth=2;
  g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.beginPath();g.arc(0,0,r*.7,0,TAU);g.stroke();g.beginPath();for(let i=0;i<=5;i++){const a=i*2/5*TAU;g.lineTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7)}g.stroke();g.restore()}
// 仲間：同じ骨格に役ごとの装い
function drawAlly(a,sc=1,evil=false){const down=a.down>0&&!evil,gone=a.gone&&!evil;
  if(gone)g.globalAlpha=clamp(a.leaveT/2,0,1)*.8;
  const bob=Math.sin(a.walk*2)*1.6,face=Math.cos(a.face),col=a.d.rgb,i=a.i;
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(a.x,a.y+11*sc,13*sc,5*sc,0,0,TAU);g.fill();
  g.save();g.translate(a.x,a.y+bob*.4);g.scale(sc,sc);if(down){g.rotate(1.45);g.translate(4,4)}
  const flash=a.flash>0&&!evil;
  const C=evil?['#3a1450','#12061c']:i===0?['#a8322a','#3a0e0e']:i===1?['#2f5a46','#0f1f18']:['#2c4f7a','#0e1a2c'];
  const sway=Math.sin(a.walk)*.12,gr=g.createLinearGradient(0,-24,0,12);gr.addColorStop(0,flash?'#ffe8e0':C[0]);gr.addColorStop(1,C[1]);g.fillStyle=gr;
  g.beginPath();g.moveTo(-6,-14);g.quadraticCurveTo(-13,-2,-13+sway*10,11);for(let k=0;k<=4;k++)g.lineTo(-13+k*6.5+sway*10,11+(k%2?3:0));g.quadraticCurveTo(13,-2,6,-14);g.closePath();g.fill();
  // 帯
  g.fillStyle=evil?'#b04cff':`rgb(${col})`;g.fillRect(-9,-4,18,3);
  // 頭
  g.fillStyle=evil?'#1c0a26':i===1?'#c9a888':'#2a2230';g.beginPath();g.arc(0,-17,9,0,TAU);g.fill();
  if(i===0&&!evil){ // 狐面
    g.fillStyle='#f4efe4';g.beginPath();g.moveTo(face*3-6,-20);g.lineTo(face*3-5,-27);g.lineTo(face*3-2,-21);g.lineTo(face*3+2,-21);g.lineTo(face*3+5,-27);g.lineTo(face*3+6,-20);g.quadraticCurveTo(face*3+6,-11,face*3,-9);g.quadraticCurveTo(face*3-6,-11,face*3-6,-20);g.fill();
    g.strokeStyle='#d0202a';g.lineWidth=1.2;for(const s of[-1,1]){g.beginPath();g.moveTo(face*3+s*1.5,-17);g.lineTo(face*3+s*4.5,-18.5);g.stroke()}g.fillStyle='#d0202a';g.fillRect(face*3-.8,-23,1.6,3)}
  else if(i===1&&!evil){ // 笠
    g.fillStyle='#b89a5a';g.beginPath();g.moveTo(-17,-18);g.quadraticCurveTo(0,-34,17,-18);g.quadraticCurveTo(0,-21,-17,-18);g.fill();g.strokeStyle='rgba(60,40,10,.6)';g.lineWidth=.8;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(0,-29);g.lineTo(k*7,-19);g.stroke()}
    g.fillStyle='#1a1410';for(const s of[-1,1]){g.fillRect(face*3+s*3-1,-16,2,1.4)}}
  else if(i===2&&!evil){ // 鉢巻
    g.fillStyle='#e8f2ff';g.fillRect(-9,-22,18,3);g.beginPath();g.moveTo(-face*8,-21);g.lineTo(-face*16,-18+Math.sin(T*8)*2);g.lineTo(-face*15,-22+Math.sin(T*8)*2);g.fill();
    g.fillStyle='#f0d8b8';g.beginPath();g.ellipse(face*3,-15,5,5,0,0,TAU);g.fill();g.fillStyle='#1a1410';for(const s of[-1,1])g.fillRect(face*3.5+s*2-0.7,-16,1.4,2)}
  if(evil){ // 角と赤い目
    g.fillStyle='#e8d8f0';for(const s of[-1,1]){g.beginPath();g.moveTo(s*4,-24);g.quadraticCurveTo(s*9,-32,s*7,-38);g.lineTo(s*2,-25);g.fill()}
    g.fillStyle='#ff2a4a';for(const s of[-1,1]){g.beginPath();g.ellipse(face*3+s*3,-17,1.8,1.2,0,0,TAU);g.fill()}}
  // 得物
  const fa=a.face;
  if(i===0){const sw=a.swing>0?(a.swing-.5)*3:0,an=(a.swing>0?a.swA:fa)+sw;g.save();g.rotate(an);g.strokeStyle=evil?'#d9b0ff':'#e8eef4';g.lineWidth=2;g.beginPath();g.moveTo(6,0);g.lineTo(26,0);g.stroke();g.fillStyle='#3a2a1a';g.fillRect(2,-1.5,6,3);g.restore()}
  else if(i===1){g.strokeStyle='#6a5030';g.lineWidth=2;g.beginPath();g.moveTo(10,10);g.lineTo(12,-30);g.stroke();g.strokeStyle='#d8b860';g.lineWidth=1.2;g.beginPath();g.arc(12,-32,4,0,TAU);g.stroke()}
  else{g.save();g.rotate(fa);g.strokeStyle='#8a5a2a';g.lineWidth=2;g.beginPath();g.arc(4,0,13,-1.2,1.2);g.stroke();g.strokeStyle='rgba(240,240,240,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(4+13*Math.cos(-1.2),13*Math.sin(-1.2));g.lineTo(4+13*Math.cos(1.2),13*Math.sin(1.2));g.stroke();g.restore()}
  g.restore();g.globalAlpha=1;
  // 倒れの輪
  if(down){g.strokeStyle='rgba(255,120,120,.7)';g.lineWidth=2;g.beginPath();g.arc(a.x,a.y,22,-1.57,-1.57+TAU*(1-a.down/12));g.stroke()}}
function drawOni(e){const a=e.ally;if(!a)return drawEnemy(e);const sc=2.6*Math.min(1,e.born*1.5);
  g.globalCompositeOperation='source-over';
  for(let k=0;k<10;k++){const an=k/10*TAU+T*.8,l=e.r*(1.1+.2*Math.sin(T*3+k));g.fillStyle='rgba(60,10,90,.35)';g.beginPath();g.arc(e.x+Math.cos(an)*l*.6,e.y-20+Math.sin(an)*l*.5,e.r*.45,0,TAU);g.fill()}
  const o={...a,x:e.x,y:e.y,face:e.face,walk:T*3,flash:e.flash,swing:e.ch?1:0,swA:e.face,down:0,gone:false};drawAlly(o,sc,true);
  if(e.flash>0){g.globalAlpha=.5;g.fillStyle='#fff';g.beginPath();g.arc(e.x,e.y-20,e.r*.8,0,TAU);g.fill();g.globalAlpha=1}}
function drawIcons(a){if(a.gone)return;for(const ic of a.icons){const k=ic.t/2.2,y=a.y-44-k*26;g.globalAlpha=k<.1?k*10:1-Math.max(0,k-.6)/.4;
  g.fillStyle='rgba(30,10,46,.85)';g.beginPath();g.arc(a.x,y,11,0,TAU);g.fill();g.strokeStyle='#c98cff';g.lineWidth=1.5;g.stroke();
  g.fillStyle='#f0e0ff';g.font='800 13px "Shippori Mincho B1",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(OMEN[ic.k],a.x,y+1)}g.globalAlpha=1}
let hudC={};const setH=(id,k,v)=>{if(hudC[id+k]!==v){hudC[id+k]=v;if(k==='w')$(id).style.width=v;else if(k==='h')$(id).innerHTML=v;else $(id).textContent=v}};
function hud(){const sh=SH?`祠の灯 ${Math.ceil(SH.t)}`:'';setH('tml','t',SH?'祠へ':boss?'鬼を祓え':'夜明けまで');setH('tm','t',SH?String(Math.ceil(SH.t)):fmt(GAME_LEN-gt));
  setH('hp','w',(P.hp/P.max*100).toFixed(1)+'%');setH('hv','t',String(Math.ceil(P.hp)));setH('xb','w',(xp/need()*100).toFixed(1)+'%');setH('lvl','t',kn(lvl));setH('kc','t',String(kills));
  if(boss)setH('bb','w',(Math.max(0,boss.hp)/boss.mhp*100).toFixed(1)+'%');
  setH('allies','h',AL.map(a=>`<div class="al${a.gone?' gone':''}${a.down>0?' down':''}"><div class="ic" style="background:rgb(${a.gone&&a.revealed?'176,76,255':a.d.rgb})">${a.d.k}</div><div><div class="nm">${a.d.n}<em>${a.gone?(a.revealed?'寝返り':'追放'):a.down>0?'倒れ':Object.values(a.cnt).reduce((p,q)=>p+q,0)?'兆し '+Object.values(a.cnt).reduce((p,q)=>p+q,0):''}</em></div><i><b style="width:${a.gone?0:(a.hp/a.mhp*100).toFixed(0)}%"></b></i></div></div>`).join(''));
  const ptr=$('shrinePtr');if(SH&&state==='play'){const sx=(SH.x-camX)*Z+W/2,sy=(SH.y-camY)*Z+H/2,m=40;if(sx<m||sx>W-m||sy<m+40||sy>H-m-60){ptr.style.display='grid';const cx=clamp(sx,m,W-m),cy=clamp(sy,m+50,H-m-70);ptr.style.left=cx+'px';ptr.style.top=cy+'px'}else ptr.style.display='none'}else ptr.style.display='none'}
