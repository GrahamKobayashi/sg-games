
// ============ 描画 ============
let camX=0,camY=0;
const SX=x=>cv.width/2+(x-camX)*PX,SY=y=>cv.height*.6-(y-camY)*PX;
const SKY=[[[40,40,82],[200,110,90],[250,170,120]],[[24,26,62],[110,70,100],[190,120,110]],[[8,10,28],[24,28,60],[60,60,96]],[[6,8,18],[16,20,36],[34,38,54]]];
function skyFor(s){return SKY[clamp(s,0,3)]}
function mtn(seed,par,base,amp,col,step=40){const w=cv.width,off=camX*PX*par;g.fillStyle=col;g.beginPath();g.moveTo(0,cv.height);
  for(let x=-step;x<=w+step;x+=step){const u=(x+off)/(PX*6);const y=base-amp*(.5*Math.sin(u*1.1+seed)+.3*Math.sin(u*2.7+seed*2)+.2*Math.sin(u*6.1+seed*3));g.lineTo(x,y)}g.lineTo(w,cv.height);g.fill()}
function drawSky(){const s=SEGI,c=skyFor(s),w=cv.width,h=cv.height;const gr=g.createLinearGradient(0,0,0,h*.75);gr.addColorStop(0,`rgb(${c[0]})`);gr.addColorStop(.6,`rgb(${c[1]})`);gr.addColorStop(1,`rgb(${c[2]})`);g.fillStyle=gr;g.fillRect(0,0,w,h);
  if(s>=1){const a=clamp(s/2,0,1);g.fillStyle=`rgba(255,255,240,${.7*a})`;for(let i=0;i<80;i++){const x=(i*977%w+w-camX*PX*.02%w)%w,y=(i*331)%(h*.5);g.fillRect(x,y,DPR*(i%7?1:1.6),DPR*(i%7?1:1.6))}}
  const mx=w*.78-camX*PX*.01%w,my=h*(s>=2?.16:.3);const mg=g.createRadialGradient(mx,my,0,mx,my,PX*1.6);mg.addColorStop(0,s>=2?'rgba(255,250,225,.5)':'rgba(255,220,170,.35)');mg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=mg;g.fillRect(mx-PX*2,my-PX*2,PX*4,PX*4);
  g.fillStyle=s>=2?'#fff6dc':'#ffe0b0';g.beginPath();g.arc(mx,my,PX*.32,0,TAU);g.fill();
  const dk=s/3;mtn(1,.05,h*.5,h*.12,`rgba(${lerp(70,20,dk)|0},${lerp(60,22,dk)|0},${lerp(90,44,dk)|0},1)`,60);
  mtn(2,.12,h*.6,h*.1,`rgba(${lerp(48,14,dk)|0},${lerp(44,18,dk)|0},${lerp(64,32,dk)|0},1)`,40);
  if(s===1||s===2){g.fillStyle=`rgba(200,200,220,${s===2?.12:.08})`;for(let k=0;k<3;k++){const y=h*(.55+k*.06);g.fillRect(0,y,w,h*.03)}}
  mtn(3,.25,h*.7,h*.09,`rgba(${lerp(30,8,dk)|0},${lerp(36,12,dk)|0},${lerp(40,22,dk)|0},1)`,30)}
function cedar(x,y,hgt,col,sc=1){const X=SX(x),Y=SY(y),hh=hgt*PX*sc,ww=hh*.28;g.fillStyle=col;g.fillRect(X-ww*.06,Y-hh*.25,ww*.12,hh*.25);g.beginPath();g.moveTo(X,Y-hh);for(let k=0;k<5;k++){const t=(k+1)/5;g.lineTo(X+ww*t*.55,Y-hh+hh*.75*t);g.lineTo(X+ww*t*.2,Y-hh+hh*.75*t-hh*.04)}g.lineTo(X,Y-hh*.22);for(let k=4;k>=0;k--){const t=(k+1)/5;g.lineTo(X-ww*t*.2,Y-hh+hh*.75*t-hh*.04);g.lineTo(X-ww*t*.55,Y-hh+hh*.75*t)}g.closePath();g.fill()}
function drawTerrain(){const w=cv.width,x0=camX-w/2/PX-1,x1=camX+w/2/PX+1,s=SEGI;const dk=s/3;
  // 木（奥）
  for(const t of FEAT.trees){if(t.d<.45||t.x<x0-3||t.x>x1+3)continue;cedar(t.x,hAt(HT,t.x)+.2,t.h*.9,`rgb(${lerp(28,10,dk)|0},${lerp(44,18,dk)|0},${lerp(38,22,dk)|0})`)}
  // 谷（橋の下）
  for(const b of FEAT.bridges){if(b.x1<x0||b.x0>x1)continue;g.fillStyle=`rgba(4,6,10,1)`;g.fillRect(SX(b.x0),SY(b.y-.05),(b.x1-b.x0)*PX,cv.height)}
  // 地面
  g.beginPath();g.moveTo(SX(x0),cv.height);const pts=[];for(let x=x0;x<=x1;x+=.1){let y=hAt(HT,x);let inB=false;for(const b of FEAT.bridges)if(x>b.x0+.05&&x<b.x1-.05)inB=true;pts.push([x,inB?null:y])}
  let open=false;for(const[x,y]of pts){if(y===null){if(open){g.lineTo(SX(x),cv.height);g.closePath();open=false}continue}if(!open){g.moveTo(SX(x),cv.height);open=true}g.lineTo(SX(x),SY(y))}if(open){g.lineTo(SX(x1),cv.height);g.closePath()}
  const gr=g.createLinearGradient(0,SY(camY),0,cv.height);gr.addColorStop(0,`rgb(${lerp(70,26,dk)|0},${lerp(56,22,dk)|0},${lerp(44,24,dk)|0})`);gr.addColorStop(1,`rgb(${lerp(26,8,dk)|0},${lerp(20,8,dk)|0},${lerp(18,10,dk)|0})`);g.fillStyle=gr;g.fill();
  // 道の縁
  g.strokeStyle=`rgb(${lerp(150,70,dk)|0},${lerp(120,60,dk)|0},${lerp(88,56,dk)|0})`;g.lineWidth=3*DPR;g.beginPath();let pen=false;for(const[x,y]of pts){if(y===null){pen=false;continue}pen?g.lineTo(SX(x),SY(y)):g.moveTo(SX(x),SY(y));pen=true}g.stroke();
  g.strokeStyle=`rgba(${lerp(90,40,dk)|0},${lerp(120,60,dk)|0},${lerp(60,40,dk)|0},.9)`;g.lineWidth=1.2*DPR;for(let x=Math.ceil(x0*3)/3;x<x1;x+=1/3){const y=hAt(HT,x),h2=(Math.sin(x*12.9)*.5+.5)*.12+.04;g.beginPath();g.moveTo(SX(x),SY(y));g.lineTo(SX(x+.05),SY(y+h2));g.stroke()}
  // 石段
  for(const st of FEAT.stairs){if(st.x1<x0||st.x0>x1)continue;for(let k=0;k<st.n;k++){const xa=st.x0+k*st.run,y=hAt(HT,xa+.05);g.fillStyle=`rgb(${lerp(120,50,dk)|0},${lerp(116,52,dk)|0},${lerp(108,56,dk)|0})`;g.fillRect(SX(xa),SY(y),st.run*PX,.12*PX);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(SX(xa),SY(y)+.12*PX,st.run*PX,.06*PX)}}
  // 橋
  for(const b of FEAT.bridges){if(b.x1<x0||b.x0>x1)continue;g.strokeStyle=`rgb(${lerp(110,50,dk)|0},${lerp(80,40,dk)|0},${lerp(50,30,dk)|0})`;g.lineWidth=.08*PX;g.beginPath();for(let x=b.x0;x<=b.x1;x+=.1){const y=ground(x);x===b.x0?g.moveTo(SX(x),SY(y)):g.lineTo(SX(x),SY(y))}g.stroke();
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=DPR;for(let x=b.x0;x<b.x1;x+=.3){const y=ground(x);g.beginPath();g.moveTo(SX(x),SY(y)-.04*PX);g.lineTo(SX(x),SY(y)+.04*PX);g.stroke()}
    g.strokeStyle=`rgba(${lerp(170,90,dk)|0},${lerp(140,80,dk)|0},${lerp(100,70,dk)|0},.8)`;g.lineWidth=1.5*DPR;g.beginPath();for(let x=b.x0;x<=b.x1;x+=.1){const y=ground(x)+.95+.15*Math.sin(Math.PI*(x-b.x0)/(b.x1-b.x0));x===b.x0?g.moveTo(SX(x),SY(y)):g.lineTo(SX(x),SY(y))}g.stroke();
    for(const x of[b.x0,b.x1]){g.fillStyle='#3a2a1c';g.fillRect(SX(x)-.06*PX,SY(b.y+1.1),.12*PX,1.2*PX)}}
  // 岩
  for(const rk of FEAT.rocks){if(rk.x<x0||rk.x>x1)continue;const X=SX(rk.x),Y=SY(rk.y+rk.r*.7);g.fillStyle=`rgb(${lerp(110,46,dk)|0},${lerp(108,48,dk)|0},${lerp(104,54,dk)|0})`;g.beginPath();g.ellipse(X,Y,rk.r*PX*1.15,rk.r*PX,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(X-rk.r*PX*.3,Y-rk.r*PX*.4,rk.r*PX*.4,rk.r*PX*.22,-.3,0,TAU);g.fill()}
  // 枝
  for(const br of FEAT.branches){if(br.x1<x0-2||br.x0>x1+2)continue;const by=hAt(HT,(br.x0+br.x1)/2)+br.h;g.strokeStyle=`rgb(${lerp(60,22,dk)|0},${lerp(44,18,dk)|0},${lerp(30,16,dk)|0})`;g.lineWidth=.09*PX;g.lineCap='round';g.beginPath();g.moveTo(SX(br.x0-1.2),SY(by+1.2));g.quadraticCurveTo(SX(br.x0),SY(by+.1),SX(br.x1),SY(by));g.stroke();
    g.fillStyle=`rgba(${lerp(40,14,dk)|0},${lerp(70,26,dk)|0},${lerp(40,22,dk)|0},.95)`;for(let k=0;k<6;k++){const x=lerp(br.x0,br.x1,k/5);g.beginPath();g.ellipse(SX(x),SY(by+.08),.28*PX,.12*PX,0,0,TAU);g.fill()}}
  // 転落の印
  for(const m of OLDMARKS){if(m<x0||m>x1)continue;const y=hAt(HT,m),X=SX(m),Y=SY(y);g.fillStyle=`rgba(${lerp(140,80,dk)|0},${lerp(136,80,dk)|0},${lerp(128,90,dk)|0},.9)`;for(let k=0;k<3;k++){g.beginPath();g.ellipse(X,Y-(k*.09+.05)*PX,(.13-k*.03)*PX,.05*PX,0,0,TAU);g.fill()}
    g.fillStyle='rgba(255,200,170,.7)';g.font=`800 ${.16*PX}px "Shippori Mincho B1",serif`;g.textAlign='center';g.fillText('割',X,Y-.38*PX)}
  // 宿場
  for(let k=0;k<=NSEG;k++){const x=k*SEGL;if(x<x0-8||x>x1+8)continue;inn(x,hAt(HT,x),k)}}
function inn(x,y,k){const X=SX(x),Y=SY(y),u=PX;const fin=k===NSEG;
  g.fillStyle='#2a1e18';g.fillRect(X-2.6*u,Y-2.4*u,5.2*u,2.4*u);g.fillStyle='#4a3a2c';g.fillRect(X-2.4*u,Y-2.3*u,4.8*u,2.2*u);
  g.fillStyle='#1c1416';g.beginPath();g.moveTo(X-3.1*u,Y-2.3*u);g.lineTo(X,Y-3.4*u);g.lineTo(X+3.1*u,Y-2.3*u);g.fill();
  g.fillStyle='rgba(255,190,110,.85)';g.fillRect(X-1.9*u,Y-1.7*u,1.4*u,1.2*u);g.fillRect(X+.5*u,Y-1.7*u,1.4*u,1.2*u);
  g.fillStyle='#24345a';for(let i=0;i<4;i++)g.fillRect(X-.45*u+i*.23*u,Y-2.05*u,.2*u,.55*u);
  for(const s of[-1,1]){const lx=X+s*2.2*u,ly=Y-2*u;const gg=g.createRadialGradient(lx,ly,0,lx,ly,1.4*u);gg.addColorStop(0,'rgba(255,170,80,.45)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(lx-1.4*u,ly-1.4*u,2.8*u,2.8*u);g.fillStyle='#ff7a3a';g.beginPath();g.ellipse(lx,ly,.16*u,.22*u,0,0,TAU);g.fill()}
  g.fillStyle='#f0e4c8';g.fillRect(X-.9*u,Y-3.05*u,1.8*u,.5*u);g.fillStyle='#2a1a10';g.font=`800 ${.32*u}px "Shippori Mincho B1",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(k===0?'茶屋':fin?'城下':['','杉ノ木','霧ヶ原','夜叉淵'][k],X,Y-2.8*u);g.textBaseline='alphabetic'}
function drawPorter(px,py,th,ph,alpha,ghostC){const X=SX(px),Y=SY(py),u=PX;g.globalAlpha=alpha;const col=ghostC||'#24345a';
  const st=Math.sin(ph),sp=state==='fall'&&!ghostC;
  // 脚
  g.strokeStyle=ghostC||'#1a1410';g.lineWidth=.1*u;g.lineCap='round';for(const s of[-1,1]){const a=st*s*.45;g.beginPath();g.moveTo(X,Y-.85*u);g.lineTo(X+Math.sin(a)*.45*u,Y-.45*u);g.lineTo(X+Math.sin(a)*.5*u+(s*st>0?.05*u:0),Y);g.stroke()}
  // 胴
  g.fillStyle=col;g.beginPath();g.moveTo(X-.22*u,Y-.85*u);g.lineTo(X+.22*u,Y-.85*u);g.lineTo(X+.18*u,Y-1.45*u);g.lineTo(X-.18*u,Y-1.45*u);g.fill();
  if(!ghostC){g.fillStyle='#e8dcc0';g.fillRect(X-.22*u,Y-.95*u,.44*u,.07*u)}
  // 頭と笠
  g.fillStyle=ghostC||'#d8b490';g.beginPath();g.arc(X,Y-1.6*u,.13*u,0,TAU);g.fill();
  g.fillStyle=ghostC||'#b8964e';g.beginPath();g.moveTo(X-.45*u,Y-1.62*u);g.quadraticCurveTo(X,Y-2.05*u,X+.45*u,Y-1.62*u);g.closePath();g.fill();
  // 腕
  const[sx,sy]=[px,py+SH];const el=[sx-Math.cos(th)*.35,sy-Math.sin(th)*.35],er=[sx+Math.cos(th)*.35,sy+Math.sin(th)*.35];g.strokeStyle=col;g.lineWidth=.08*u;
  for(const e of[el,er]){g.beginPath();g.moveTo(X,Y-1.35*u);g.lineTo(SX(e[0]),SY(e[1]));g.stroke()}
  g.globalAlpha=1}
function drawPole(){const[sx,sy]=shoulder();const L=endP(0),Rr=endP(1);g.strokeStyle='#8a6232';g.lineWidth=.07*PX;g.lineCap='round';g.beginPath();g.moveTo(SX(L[0]),SY(L[1]));g.lineTo(SX(Rr[0]),SY(Rr[1]));g.stroke();
  for(const b of B){const[ex,ey]=endP(b.i);const X=SX(b.x),Y=SY(b.y),r=b.r*PX;g.strokeStyle='#c8b080';g.lineWidth=1.2*DPR;for(const o of[-.8,0,.8]){g.beginPath();g.moveTo(SX(ex),SY(ey));g.lineTo(X+o*r,Y-r*.55);g.stroke()}
    const ang=Math.atan2(b.x-ex,-(b.y-ey))*.6;g.save();g.translate(X,Y);g.rotate(ang);
    // 中身
    b.items.forEach((it,k)=>{if(it.c<=0)return;const ix=(k-(b.items.length-1)/2)*r*.42,iy=-r*.55;g.fillStyle=it.n==='硝'?'rgba(170,220,255,.9)':it.n==='徳'?'#d8c8a0':it.n==='干'?'#b88a5a':'#f1ece0';
      if(it.n==='徳'||it.n==='硝'){g.fillRect(ix-r*.1,iy-r*.55,r*.2,r*.5);g.fillRect(ix-r*.05,iy-r*.72,r*.1,r*.2)}else if(it.n==='干'){g.beginPath();g.ellipse(ix,iy-r*.15,r*.18,r*.08,.4,0,TAU);g.fill()}else{g.beginPath();g.ellipse(ix,iy-r*.12,r*.2,r*.12,0,0,TAU);g.fill()}
      if(it.c<70){g.strokeStyle='rgba(40,20,10,.8)';g.lineWidth=DPR;g.beginPath();g.moveTo(ix-r*.08,iy-r*.3);g.lineTo(ix,iy-r*.12);g.lineTo(ix+r*.06,iy-r*.25);g.stroke()}});
    g.fillStyle='#8a6a3a';g.beginPath();g.moveTo(-r,-r*.55);g.lineTo(r,-r*.55);g.lineTo(r*.75,r);g.lineTo(-r*.75,r);g.closePath();g.fill();
    g.strokeStyle='rgba(50,34,16,.6)';g.lineWidth=DPR;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(k*r*.28,-r*.55);g.lineTo(k*r*.22,r);g.stroke()}for(let k=0;k<4;k++){const y=-r*.55+k*r*.4;g.beginPath();g.moveTo(-r+k*.06*r,y);g.lineTo(r-k*.06*r,y);g.stroke()}
    if(b.contact>0){g.fillStyle='rgba(255,90,60,.5)';g.fillRect(-r*.75,r*.85,r*1.5,r*.15)}
    g.restore()}
  // 傾きの目盛り
  const X=SX(sx),Y=SY(sy+.95),rr=.38*PX,danger=Math.abs(POLE.th)>.6;g.strokeStyle='rgba(255,230,190,.25)';g.lineWidth=2*DPR;g.beginPath();g.arc(X,Y,rr,Math.PI+.15,TAU-.15);g.stroke();
  g.strokeStyle='rgba(255,80,60,.55)';g.beginPath();g.arc(X,Y,rr,Math.PI+.15,Math.PI+.75);g.stroke();g.beginPath();g.arc(X,Y,rr,TAU-.75,TAU-.15);g.stroke();
  const a=-Math.PI/2-POLE.th*1.1;g.fillStyle=danger?'#ff6a4a':'#ffe0a0';g.beginPath();g.arc(X+Math.cos(a)*rr,Y+Math.sin(a)*rr,.06*PX,0,TAU);g.fill()}
let OLDMARKS=[];
function render(){if(!HT)return;const s=SEGI;
  const tx=P.x+1.2+P.vx*.35,ty=P.y+.9;camX=lerp(camX,tx,.08);camY=lerp(camY,ty,.08);const shx=(R()-.5)*shake*PX,shy=(R()-.5)*shake*PX;camX+=shx/PX*.5;
  g.setTransform(1,0,0,1,0,0);drawSky();g.setTransform(1,0,0,1,0,shy);drawTerrain();
  if(ghost){const i=Math.min(ghost.length-1,Math.floor(RUNT*10));if(i>=0){const[gx,gy,gt]=ghost[i];drawPorter(gx/100,gy/100,gt/1000,gx/100*3.4,.35,'rgba(140,200,255,1)')}}
  drawPorter(P.x,P.y+P.bob,POLE.th,P.ph,1);drawPole();
  for(const p of PT){g.fillStyle=p.c;g.globalAlpha=clamp(1-p.t/p.life,0,1);g.fillRect(SX(p.x),SY(p.y),.05*PX,.05*PX)}g.globalAlpha=1;
  // 手前の杉
  for(const t of FEAT.trees){if(t.d>.12)continue;const X=SX(t.x*1)-((t.x-camX)*PX*.25);if(X<-PX*3||X>cv.width+PX*3)continue;g.save();g.translate(-(t.x-camX)*PX*.25,0);cedar(t.x,hAt(HT,t.x)-2.2,t.h*.8,'rgba(4,8,6,.5)',1);g.restore()}
  g.setTransform(1,0,0,1,0,0);
  // 夜の闇と雨
  if(s>=2){const X=SX(P.x),Y=SY(P.y+1.2),gr=g.createRadialGradient(X,Y,PX*1.2,X,Y,PX*(s>=3?4.2:5.5));gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(2,3,8,${s>=3?.78:.6})`);g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);
    const lg=g.createRadialGradient(X+.3*PX,Y-.2*PX,0,X,Y,PX*2.2);lg.addColorStop(0,'rgba(255,170,90,.18)');lg.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='lighter';g.fillStyle=lg;g.fillRect(X-PX*2.5,Y-PX*2.5,PX*5,PX*5);g.globalCompositeOperation='source-over'}
  if(s>=3){g.strokeStyle='rgba(180,200,230,.35)';g.lineWidth=DPR;g.beginPath();for(let i=0;i<120;i++){const x=(i*137.5+T*900*(.8+(i%5)*.1))%cv.width,y=(i*91.7+T*1400)%cv.height;g.moveTo(x,y);g.lineTo(x-wind*6*DPR-4*DPR,y+18*DPR)}g.stroke()}
}
