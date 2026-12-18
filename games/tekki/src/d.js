// ============ 配置 ============
let S=1,bgc=document.createElement('canvas'),bgDirty=true;
function layout(){S=Math.min(W/760,H/420);if(W<H)S=W/520;bgDirty=true}
const SX=x=>(x-camX)*S+W*.32,SY=y=>H*.64-(y-camY)*S;
function drawSky(){bgc.width=cv.width;bgc.height=cv.height;const b=bgc.getContext('2d');b.setTransform(DPR,0,0,DPR,0,0);
  const gr=b.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2a1a3a');gr.addColorStop(.45,'#a0405a');gr.addColorStop(.75,'#e8803a');gr.addColorStop(1,'#f0c070');b.fillStyle=gr;b.fillRect(0,0,W,H);
  const sx=W*.72,sy=H*.5;const sg=b.createRadialGradient(sx,sy,0,sx,sy,H*.35);sg.addColorStop(0,'rgba(255,240,200,.95)');sg.addColorStop(.12,'rgba(255,220,150,.8)');sg.addColorStop(.13,'rgba(255,170,90,.35)');sg.addColorStop(1,'rgba(255,120,60,0)');b.fillStyle=sg;b.fillRect(0,0,W,H);
  b.fillStyle='rgba(255,230,200,.5)';const r=rng(5);for(let i=0;i<40;i++)b.fillRect(r()*W,r()*H*.3,1.5,1.5);bgDirty=false}
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
function layer(par,base,amp,col,seed2,step){g.fillStyle=col;g.beginPath();g.moveTo(0,H);const off=camX*par;for(let sx=-step;sx<=W+step;sx+=step){const wx=(sx+off)/step;const i=Math.floor(wx),f=wx-i;const hv=k=>{const r=rng(seed2+k*977)();return r};const t=(1-Math.cos(f*Math.PI))/2;const v=hv(i)*(1-t)+hv(i+1)*t;const y=H*base-amp*v*(v>.6?1.6:1);g.lineTo(sx-(off%step)+0,y)}g.lineTo(W+step,H);g.fill()}
function render(){g.setTransform(1,0,0,1,0,0);if(bgDirty)drawSky();g.drawImage(bgc,0,0);g.setTransform(DPR,0,0,DPR,0,0);
  // 遠景の台地
  layer(.05,.52,H*.16,'#7a3a44',11,90);layer(.12,.6,H*.12,'#5a2a30',23,70);layer(.25,.7,H*.08,'#3e2026',37,55);
  const sx=(R()-.5)*shake,sy=(R()-.5)*shake;g.save();g.translate(sx,sy);
  const x0=camX-W*.32/S-60,x1=camX+W*.68/S+60;
  // 飾り（奥）
  for(const p of props){if(p.x<x0||p.x>x1)continue;drawProp(p)}
  // 地面
  g.fillStyle='#8a4a28';g.beginPath();let first=true;let segStart=null;
  const drawGround=(a,b)=>{g.beginPath();g.moveTo(SX(a),H+10);for(let x=a;x<=b;x+=SEG/2)g.lineTo(SX(x),SY(hRaw(x)));g.lineTo(SX(b),SY(hRaw(b)));g.lineTo(SX(b),H+10);g.closePath();const gr=g.createLinearGradient(0,SY(hRaw(a))-10,0,H);gr.addColorStop(0,'#b0602e');gr.addColorStop(.08,'#8a4424');gr.addColorStop(1,'#3a1a14');g.fillStyle=gr;g.fill();
    g.strokeStyle='#e0a060';g.lineWidth=3;g.beginPath();for(let x=a;x<=b;x+=SEG/2){const X=SX(x),Y=SY(hRaw(x));x===a?g.moveTo(X,Y):g.lineTo(X,Y)}g.stroke()};
  let a=x0;const gs=gaps.filter(gp=>gp[1]>x0&&gp[0]<x1).sort((p,q)=>p[0]-q[0]);for(const gp of gs){if(gp[0]>a)drawGround(a,gp[0]);a=gp[1]}if(a<x1)drawGround(a,x1);
  // 裂け目の闇
  for(const gp of gs){g.fillStyle='rgba(20,8,10,.9)';g.fillRect(SX(gp[0]),SY(hRaw(gp[0]))+4,(gp[1]-gp[0])*S,H)}
  // 関門の門
  for(let k=1;k<=LEGS;k++){const gx=k*LEG;if(gx<x0||gx>x1)continue;const X=SX(gx),Y=SY(hRaw(gx));g.fillStyle='#3a1a14';g.fillRect(X-50*S,Y-150*S,10*S,150*S);g.fillRect(X+40*S,Y-150*S,10*S,150*S);g.fillStyle='#c83a20';g.fillRect(X-62*S,Y-160*S,124*S,16*S);g.fillRect(X-54*S,Y-132*S,108*S,8*S);
    g.fillStyle='#fff2e2';g.font=`800 ${18*S}px "Shippori Mincho B1"`;g.textAlign='center';g.textBaseline='middle';g.fillText(k===LEGS?'終着':'関門',X,Y-170*S)}
  // 粒（後ろ）
  for(const p of parts)if(p.dust){const k=1-p.t/p.life;g.fillStyle=`rgba(200,144,88,${.35*k})`;g.beginPath();g.arc(SX(p.x),SY(p.y),p.s*S*(1.6-k),0,TAU);g.fill()}
  for(const e of enemies)drawEnemy(e);
  drawCar();
  for(const b of bullets){g.strokeStyle='#ffe090';g.lineWidth=2.5;g.beginPath();g.moveTo(SX(b.x),SY(b.y));g.lineTo(SX(b.x-b.vx*.02),SY(b.y-b.vy*.02));g.stroke()}
  for(const b of ebullets){g.fillStyle=b.bomb?'#222':'#ff6a40';g.beginPath();g.arc(SX(b.x),SY(b.y),(b.bomb?6:3.5)*S,0,TAU);g.fill();if(!b.bomb){g.fillStyle='rgba(255,120,60,.35)';g.beginPath();g.arc(SX(b.x),SY(b.y),8*S,0,TAU);g.fill()}}
  for(const p of parts){if(p.dust)continue;const k=1-p.t/p.life;if(p.glow)g.globalCompositeOperation='lighter';g.globalAlpha=k;g.fillStyle=p.c;g.beginPath();g.arc(SX(p.x),SY(p.y),p.s*S*(p.glow?1+(1-k):1),0,TAU);g.fill();g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  g.restore();
  // 近景の砂煙（速度感）
  const sp=car?Math.hypot(car.vx,car.vy):0;if(sp>300&&state==='play'){g.strokeStyle=`rgba(255,220,180,${Math.min(.25,(sp-300)/800)})`;g.lineWidth=1.5;for(let i=0;i<8;i++){const y=(i*97+T*0)%H,x=((i*331-T*sp*1.4)%W+W)%W;g.beginPath();g.moveTo(x,y);g.lineTo(x+60,y);g.stroke()}}
  // 宙返りの角度表示
  if(state==='play'&&car&&!car.gr&&car.crash<=0){const n=Math.floor((car.rot+.9)/TAU);if(car.rot>1){const X=SX(car.x),Y=SY(car.y)-70*S;g.strokeStyle='rgba(255,230,160,.8)';g.lineWidth=4;g.beginPath();g.arc(X,Y,16,-Math.PI/2,-Math.PI/2-(car.rot%TAU),true);g.stroke();if(n>0){g.fillStyle='#ffe090';g.font='800 16px "Shippori Mincho B1"';g.textAlign='center';g.textBaseline='middle';g.fillText('×'+n,X,Y)}}
    // 着地の見込み
    const s=slope(car.x),diff=wrapA(car.a-s);if(car.vy<0&&car.y-h(car.x)<160){const okA=Math.abs(diff)<.95;g.fillStyle=okA?'rgba(160,255,140,.85)':'rgba(255,80,60,.9)';g.font='800 14px "Zen Kaku Gothic New"';g.textAlign='center';g.fillText(okA?'着地 OK':'回せ！',SX(car.x),SY(car.y)+46*S)}}
  const el=$('pop');const p=pops[pops.length-1];if(p){el.style.opacity=clamp(p.a*2,0,1);const k=p.t+p.s;if(el.dataset.k!==k){el.dataset.k=k;el.innerHTML=p.t+(p.s?`<small>${p.s}</small>`:'')}}else el.style.opacity=0}
function drawProp(p){const X=SX(p.x),Y=SY(hRaw(p.x)),s=S*p.s;g.save();g.translate(X,Y);
  if(p.k==='tree'){g.strokeStyle='#2a1612';g.lineWidth=4*s;g.beginPath();g.moveTo(0,0);g.lineTo(-4*s,-50*s);g.lineTo(-18*s,-70*s);g.moveTo(-3*s,-40*s);g.lineTo(14*s,-62*s);g.moveTo(-10*s,-60*s);g.lineTo(-2*s,-80*s);g.stroke()}
  else if(p.k==='sign'){g.fillStyle='#2a1612';g.fillRect(-2*s,-46*s,4*s,46*s);g.fillStyle='#d8b080';g.fillRect(-22*s,-60*s,44*s,20*s);g.fillStyle='#5a2a14';g.font=`800 ${13*s}px "Shippori Mincho B1"`;g.textAlign='center';g.textBaseline='middle';g.fillText(['危険','この先 無法','油 あり','止まるな'][p.v*4|0],0,-50*s)}
  else if(p.k==='wreck'){g.fillStyle='#3a2420';g.rotate(.15);rr(g,-30*s,-22*s,60*s,18*s,4*s);g.fill();g.fillRect(-14*s,-34*s,26*s,14*s);g.fillStyle='#1a1010';g.beginPath();g.arc(-18*s,-4*s,8*s,0,TAU);g.arc(20*s,-4*s,8*s,0,TAU);g.fill()}
  else if(p.k==='pole'){g.strokeStyle='#2a1612';g.lineWidth=3*s;g.beginPath();g.moveTo(0,0);g.lineTo(0,-120*s);g.moveTo(-20*s,-110*s);g.lineTo(20*s,-110*s);g.moveTo(-14*s,-96*s);g.lineTo(14*s,-96*s);g.stroke();g.strokeStyle='rgba(42,22,18,.6)';g.lineWidth=1;g.beginPath();g.moveTo(20*s,-110*s);g.quadraticCurveTo(120*s,-80*s,240*s,-110*s);g.stroke()}
  else{g.fillStyle='#5a2e22';g.beginPath();g.moveTo(-26*s,0);g.lineTo(-18*s,-24*s);g.lineTo(6*s,-30*s);g.lineTo(26*s,0);g.fill()}
  g.restore()}
function wheel(x,y,r,spin){g.fillStyle='#1a1414';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='#5a5048';g.beginPath();g.arc(x,y,r*.45,0,TAU);g.fill();g.strokeStyle='#2a2420';g.lineWidth=r*.18;for(let i=0;i<3;i++){const a=spin+i*TAU/3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45);g.stroke()}}
function drawCar(){if(!car)return;const c=car,k=S;g.save();g.translate(SX(c.x),SY(c.y));g.rotate(-c.a);const spin=-c.x/14;
  if(c.inv>0&&(T*14|0)%2){g.globalAlpha=.5}
  // 幟
  const wv=Math.sin(T*14)*4*k;g.strokeStyle='#2a1a14';g.lineWidth=2*k;g.beginPath();g.moveTo(-30*k,-20*k);g.lineTo(-34*k,-74*k);g.stroke();g.fillStyle='#c83a20';g.beginPath();g.moveTo(-34*k,-74*k);g.lineTo(-56*k,-72*k+wv);g.lineTo(-54*k,-40*k+wv);g.lineTo(-32*k,-44*k);g.fill();g.fillStyle='#fff2e2';g.font=`800 ${12*k}px "Shippori Mincho B1"`;g.textAlign='center';g.textBaseline='middle';g.fillText('鉄',-44*k,-58*k+wv*.5);
  // 車体
  g.fillStyle=c.flash>0?'#fff':'#4a5040';g.beginPath();g.moveTo(-38*k,-12*k);g.lineTo(34*k,-12*k);g.lineTo(42*k,-22*k);g.lineTo(18*k,-30*k);g.lineTo(-30*k,-30*k);g.lineTo(-42*k,-22*k);g.closePath();g.fill();
  g.fillStyle='#7a3a1c';g.fillRect(-36*k,-16*k,70*k,4*k);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(-28*k,-29*k,44*k,3*k);
  // 籠と乗り手
  g.strokeStyle='#2a2a24';g.lineWidth=3*k;g.beginPath();g.moveTo(-18*k,-30*k);g.lineTo(-12*k,-48*k);g.lineTo(8*k,-48*k);g.lineTo(14*k,-30*k);g.stroke();
  g.fillStyle='#2a2a24';g.beginPath();g.arc(-4*k,-38*k,6*k,0,TAU);g.fill();g.fillStyle='#d8a040';g.fillRect(-2*k,-40*k,6*k,3*k);
  // 機銃
  g.fillStyle='#1e1e1a';g.fillRect(6*k,-56*k,8*k,8*k);g.fillRect(10*k,-54*k,26*k,4*k);if(c.gunT>.06/gunK()){g.fillStyle='#ffe090';g.beginPath();g.arc(38*k,-52*k,5*k,0,TAU);g.fill()}
  wheel(-26*k,-6*k,12*k,spin);wheel(26*k,-6*k,11*k,spin);
  g.restore()}
function drawEnemy(e){const k=S;g.save();g.translate(SX(e.x),SY(e.y));const fl=e.hit>0;
  if(e.k==='drone'){const b=Math.sin(e.t*20);g.fillStyle=fl?'#fff':'#2a2a2a';rr(g,-16*k,-6*k,32*k,12*k,5*k);g.fill();g.fillRect(-30*k,-10*k,60*k,3*k);g.fillStyle='rgba(200,200,200,.5)';g.fillRect(-36*k,-13*k,14*k*Math.abs(b),2*k);g.fillRect(22*k,-13*k,14*k*Math.abs(b),2*k);g.fillStyle='#ff3020';g.beginPath();g.arc(0,4*k,3*k,0,TAU);g.fill()}
  else{g.rotate(-(e.a||0));const big=e.k==='truck',m=big?1.5:1;g.fillStyle=fl?'#fff':big?'#4a2a20':'#6a2a1c';
    g.beginPath();g.moveTo(-36*k*m,-12*k);g.lineTo(32*k*m,-12*k);g.lineTo(38*k*m,-24*k*m);g.lineTo(-30*k*m,-30*k*m);g.closePath();g.fill();
    g.fillStyle='#2a1612';if(big){g.fillRect(-20*k,-56*k,44*k,26*k);g.fillStyle='#8a8070';g.beginPath();g.moveTo(-58*k,-10*k);g.lineTo(-70*k,-36*k);g.lineTo(-52*k,-30*k);g.fill()}else{g.beginPath();g.arc(0,-36*k,6*k,0,TAU);g.fill();g.fillStyle='#c0c0b0';for(let i=0;i<4;i++){g.beginPath();g.moveTo(-36*k+i*6*k,-30*k);g.lineTo(-33*k+i*6*k,-40*k);g.lineTo(-30*k+i*6*k,-30*k);g.fill()}}
    wheel(-24*k*m,-6*k,11*k*m,-e.x/14);wheel(24*k*m,-6*k,11*k*m,-e.x/14)}
  g.restore();if(e.hp<e.max){const X=SX(e.x),Y=SY(e.y)-(e.k==='truck'?80:e.k==='drone'?22:56)*S;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(X-20,Y,40,5);g.fillStyle='#ff6a40';g.fillRect(X-20,Y,40*e.hp/e.max,5)}}
