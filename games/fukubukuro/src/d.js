
// ============ 配置と描画 ============
let S=1,OX=0,OY=0,BG=null,SPR=[];
const TCOL=['#d8b07a','#f0c040','#f2a6b8','#f0c850','#d0282a','#f6f0e4','#e8506a','#3a7a4a','#6a2a8a','#1c2c5a'];
function layout(){const port=H>W*1.05;const top=70,bot=port?150:30;const aw=port?W*.96:W*.62,ah=H-top-bot;S=Math.min(aw/BW,ah/(BH-20));OX=(W-BW*S)/2;OY=top-10*S+(ah-(BH-20)*S)/2;
  const ch=$('charms'),cl=$('calc');if(port){ch.style.left='50%';ch.style.transform='translateX(-50%)';ch.style.top='';ch.style.bottom=`max(10px,env(safe-area-inset-bottom))`;ch.style.flexDirection='row';cl.style.left='50%';cl.style.transform='translateX(-50%)';cl.style.bottom='70px';cl.style.top=''}
  else{const lx=OX-70;ch.style.left=Math.max(8,lx)+'px';ch.style.transform='';ch.style.top='90px';ch.style.bottom='';ch.style.flexDirection='column';cl.style.left=(OX+BW*S+20)+'px';cl.style.transform='';cl.style.top=(H*.42)+'px';cl.style.bottom=''}
  BG=null;SPR=[]}
function makeBG(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');const gr=x.createLinearGradient(0,0,0,c.height);gr.addColorStop(0,'#5a0e12');gr.addColorStop(1,'#1e0406');x.fillStyle=gr;x.fillRect(0,0,c.width,c.height);
  x.strokeStyle='rgba(232,184,74,.07)';x.lineWidth=1.5*DPR;const R0=26*DPR;for(let row=0;row*R0*.5<c.height+R0;row++)for(let col=-1;col*R0<c.width+R0;col++){const cx=col*R0+(row%2?R0/2:0),cy=row*R0*.5;for(let k=1;k<=3;k++){x.beginPath();x.arc(cx,cy,R0*.5*k/3,Math.PI,TAU);x.stroke()}}
  // 屋台の幕
  const n=Math.ceil(c.width/(60*DPR));for(let i=0;i<n;i++){x.fillStyle=i%2?'#f4ead6':'#b81e22';x.beginPath();x.moveTo(i*60*DPR,0);x.lineTo((i+1)*60*DPR,0);x.lineTo((i+1)*60*DPR,26*DPR);x.quadraticCurveTo((i+.5)*60*DPR,40*DPR,i*60*DPR,26*DPR);x.fill()}
  for(const sx of[.06,.94]){const lx=c.width*sx,ly=80*DPR;const g2=x.createRadialGradient(lx,ly,0,lx,ly,90*DPR);g2.addColorStop(0,'rgba(255,170,80,.35)');g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(lx-90*DPR,ly-90*DPR,180*DPR,180*DPR);x.fillStyle='#e8402a';x.beginPath();x.ellipse(lx,ly,16*DPR,22*DPR,0,0,TAU);x.fill();x.fillStyle='#1a0a0a';x.fillRect(lx-10*DPR,ly-24*DPR,20*DPR,5*DPR);x.fillRect(lx-10*DPR,ly+19*DPR,20*DPR,5*DPR)}
  return c}
function drawItem(x,t,r){x.save();x.beginPath();x.arc(0,0,r,0,TAU);x.closePath();const gr=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);const base=TCOL[t];gr.addColorStop(0,'#ffffff40');gr.addColorStop(.25,base);gr.addColorStop(1,base);x.fillStyle=base;x.fill();x.clip();
  const L=(w,c)=>{x.lineWidth=w*r;x.strokeStyle=c};
  switch(t){
  case 0:x.fillStyle='#b8884e';for(const[a,b,s]of[[-.3,-.2,.12],[.25,.15,.1],[0,.35,.08],[.35,-.3,.07]]){x.beginPath();x.arc(a*r,b*r,s*r,0,TAU);x.fill()}L(.06,'#9a6a38');x.beginPath();x.arc(-r*.1,0,r*.5,-.6,.8);x.stroke();break;
  case 1:{const g2=x.createRadialGradient(-r*.3,-r*.4,0,0,0,r);g2.addColorStop(0,'#fff2b0');g2.addColorStop(.5,'#f0c040');g2.addColorStop(1,'#b08010');x.fillStyle=g2;x.fillRect(-r,-r,2*r,2*r);L(.1,'#a07010');x.beginPath();x.moveTo(-r,0);x.lineTo(r,0);x.stroke();x.fillStyle='#5a3a08';x.fillRect(-r*.08,r*.15,r*.16,r*.5);x.beginPath();x.arc(0,r*.2,r*.13,0,TAU);x.fill();x.fillStyle='#d0282a';x.fillRect(-r*.18,-r,r*.36,r*.3);break}
  case 2:x.fillStyle='#e86a8a';for(let i=0;i<5;i++){const a=i/5*TAU-Math.PI/2;x.beginPath();x.arc(Math.cos(a)*r*.42,Math.sin(a)*r*.42,r*.34,0,TAU);x.fill()}x.fillStyle='#ffd860';x.beginPath();x.arc(0,0,r*.2,0,TAU);x.fill();L(.04,'#c84a6a');for(let i=0;i<5;i++){const a=i/5*TAU+.3;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*r*.3,Math.sin(a)*r*.3);x.stroke()}break;
  case 3:x.fillStyle='#c89a20';x.beginPath();x.ellipse(0,0,r*.62,r*.86,0,0,TAU);x.fill();x.fillStyle='#ffe070';x.beginPath();x.ellipse(-r*.04,-r*.04,r*.56,r*.8,0,0,TAU);x.fill();L(.04,'#c89a20');for(let k=-3;k<=3;k++){x.beginPath();x.moveTo(-r*.45,k*r*.18);x.lineTo(r*.45,k*r*.18);x.stroke()}x.fillStyle='#a06810';x.fillRect(-r*.14,-r*.5,r*.28,r*.22);x.fillRect(-r*.14,r*.25,r*.28,r*.22);break;
  case 4:x.fillStyle='#f6ecd8';x.beginPath();x.ellipse(0,-r*.05,r*.5,r*.42,0,0,TAU);x.fill();x.fillStyle='#111';x.beginPath();x.arc(-r*.2,-r*.1,r*.11,0,TAU);x.fill();L(.05,'#111');x.beginPath();x.arc(r*.2,-r*.1,r*.1,0,TAU);x.stroke();
    L(.06,'#111');x.beginPath();x.moveTo(-r*.35,-r*.32);x.quadraticCurveTo(-r*.2,-r*.4,-r*.08,-r*.3);x.moveTo(r*.35,-r*.32);x.quadraticCurveTo(r*.2,-r*.4,r*.08,-r*.3);x.stroke();x.fillStyle='#e8b84a';x.fillRect(-r*.5,r*.42,r,r*.1);x.font=`800 ${r*.38}px "Shippori Mincho B1",serif`;x.textAlign='center';x.fillText('福',0,r*.86);break;
  case 5:x.fillStyle='#f6f0e4';x.fillRect(-r,-r,2*r,2*r);x.fillStyle='#f6f0e4';for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.55,-r*.25);x.lineTo(s*r*.48,-r*.82);x.lineTo(s*r*.12,-r*.45);x.fill()}x.fillStyle='#f4a0a8';for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.47,-r*.33);x.lineTo(s*r*.45,-r*.66);x.lineTo(s*r*.22,-r*.45);x.fill()}
    L(.06,'#222');for(const s of[-1,1]){x.beginPath();x.arc(s*r*.22,-r*.12,r*.09,Math.PI*1.1,Math.PI*1.9);x.stroke()}x.fillStyle='#e85a6a';x.beginPath();x.arc(0,r*.03,r*.05,0,TAU);x.fill();L(.025,'#555');for(const s of[-1,1])for(const k of[-1,1]){x.beginPath();x.moveTo(s*r*.3,r*.05+k*r*.04);x.lineTo(s*r*.7,r*.02+k*r*.1);x.stroke()}
    x.fillStyle='#d0282a';x.fillRect(-r*.6,r*.3,r*1.2,r*.13);x.fillStyle='#f0c040';x.beginPath();x.arc(0,r*.47,r*.12,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(r*.62,-r*.2,r*.16,r*.26,.3,0,TAU);x.fill();break;
  case 6:x.fillStyle='#bfe2f0';x.fillRect(-r,-r,2*r,2*r);x.fillStyle='#e8506a';x.beginPath();x.ellipse(-r*.08,0,r*.62,r*.4,0,0,TAU);x.fill();x.beginPath();x.moveTo(r*.45,0);x.lineTo(r*.9,-r*.35);x.lineTo(r*.82,0);x.lineTo(r*.9,r*.35);x.fill();
    x.fillStyle='#f8a0a8';x.beginPath();x.ellipse(-r*.1,r*.12,r*.45,r*.16,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(-r*.45,-r*.08,r*.09,0,TAU);x.fill();x.fillStyle='#111';x.beginPath();x.arc(-r*.45,-r*.08,r*.045,0,TAU);x.fill();L(.03,'#b03048');for(let k=0;k<4;k++){x.beginPath();x.arc(-r*.05+k*r*.14,0,r*.12,-1,1);x.stroke()}break;
  case 7:L(.06,'#d8b060');for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.24;x.beginPath();x.moveTo(0,r*.6);x.lineTo(Math.cos(a)*r*.75,Math.sin(a)*r*.75+r*.1);x.stroke()}x.fillStyle='#d0282a';x.beginPath();x.arc(0,-r*.05,r*.24,0,TAU);x.fill();x.fillStyle='#f0c040';x.beginPath();x.ellipse(-r*.35,-r*.25,r*.12,r*.16,0,0,TAU);x.fill();x.beginPath();x.ellipse(r*.35,-r*.25,r*.12,r*.16,0,0,TAU);x.fill();x.fillStyle='#fff';x.font=`800 ${r*.28}px "Shippori Mincho B1",serif`;x.textAlign='center';x.fillText('寿',0,r*.05);break;
  case 8:x.save();x.rotate(-.6);x.fillStyle='#7a4a1c';x.fillRect(-r*.08,-r*.1,r*.16,r*.95);x.fillStyle='#c8282a';x.beginPath();x.ellipse(0,-r*.32,r*.62,r*.34,0,0,TAU);x.fill();x.fillStyle='#f0c040';x.fillRect(-r*.42,-r*.66,r*.12,r*.68);x.fillRect(r*.3,-r*.66,r*.12,r*.68);x.restore();
    x.fillStyle='rgba(255,230,140,.8)';for(let k=0;k<6;k++){const a=k/6*TAU;x.beginPath();x.arc(Math.cos(a)*r*.75,Math.sin(a)*r*.75,r*.05,0,TAU);x.fill()}break;
  case 9:x.fillStyle='#2a4a8a';for(let k=0;k<3;k++){x.beginPath();x.arc(-r+k*r,r*.75,r*.45,Math.PI,TAU);x.fill()}x.fillStyle='#c8282a';x.beginPath();x.moveTo(-r*.75,r*.15);x.lineTo(r*.75,r*.15);x.lineTo(r*.5,r*.48);x.lineTo(-r*.5,r*.48);x.fill();x.fillStyle='#f0c040';x.fillRect(-r*.72,r*.12,r*1.44,r*.07);
    x.fillStyle='#7a4a1c';x.fillRect(-r*.04,-r*.75,r*.08,r*.9);x.fillStyle='#f6ecd8';x.fillRect(-r*.42,-r*.68,r*.84,r*.7);x.fillStyle='#c8282a';x.font=`800 ${r*.5}px "Shippori Mincho B1",serif`;x.textAlign='center';x.fillText('宝',0,-r*.15);break;}
  x.restore();x.strokeStyle='rgba(40,10,10,.55)';x.lineWidth=Math.max(1,r*.06);x.beginPath();x.arc(0,0,r-x.lineWidth/2,0,TAU);x.stroke();
  x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.ellipse(-r*.35,-r*.45,r*.3,r*.16,-.5,0,TAU);x.fill()}
function sprite(t){if(SPR[t])return SPR[t];const r=Math.ceil(RAD[t]*S*DPR),c=document.createElement('canvas');c.width=c.height=r*2+4;const x=c.getContext('2d');x.translate(r+2,r+2);drawItem(x,t,r);SPR[t]=c;return c}
const WX=x=>(OX+x*S)*DPR,WY=y=>(OY+y*S)*DPR;
function drawC(t,x,y,r,a=1){const s=sprite(t),k=r/RAD[t];const w=s.width*k;g.globalAlpha=a;g.drawImage(s,WX(x)-w/2,WY(y)-w/2,w,w);g.globalAlpha=1}
function render(){if(!BG)BG=makeBG();g.setTransform(1,0,0,1,0,0);g.drawImage(BG,0,0);
  const sh=shake>0?(R()-.5)*shake*DPR:0;g.setTransform(1,0,0,1,sh,sh*.6);
  // 袋の内側
  g.beginPath();BAGPTS.forEach(([x,y],i)=>i?g.lineTo(WX(x),WY(y)):g.moveTo(WX(x),WY(y)));g.closePath();const gr=g.createLinearGradient(0,WY(MOUTH),0,WY(560));gr.addColorStop(0,'#7a161a');gr.addColorStop(1,'#3a0a0c');g.fillStyle=gr;g.fill();
  g.fillStyle='rgba(255,220,160,.06)';g.font=`800 ${220*S*DPR}px "Shippori Mincho B1",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('福',WX(BW/2),WY(380));g.textBaseline='alphabetic';
  // 照準
  if(state==='play'&&next.length){const t=next[0],r=radOf(t),x=clamp(aimX,mouthL()+r+2,mouthR()-r-2);g.strokeStyle='rgba(255,230,180,.25)';g.setLineDash([6*DPR,8*DPR]);g.lineWidth=2*DPR;g.beginPath();g.moveTo(WX(x),WY(MOUTH-40));g.lineTo(WX(x),WY(540));g.stroke();g.setLineDash([]);
    drawC(t,x,MOUTH-40-r*.2,r,dropCd>0?.4:1)}
  for(const c of C)drawC(c.t,c.x,c.y,c.r);
  // 袋の縁
  g.strokeStyle='#e8d0a0';g.lineWidth=7*S*DPR;g.lineJoin='round';g.beginPath();BAGPTS.forEach(([x,y],i)=>i?g.lineTo(WX(x),WY(y)):g.moveTo(WX(x),WY(y)));g.stroke();
  g.strokeStyle='#b81e22';g.lineWidth=3*S*DPR;g.stroke();
  // 口の紐（あふれ線）
  const ow=overT>0;g.strokeStyle=ow?`rgba(255,${80+80*Math.sin(T*20)|0},60,.9)`:'rgba(232,184,74,.55)';g.lineWidth=(ow?4:2.5)*S*DPR;g.setLineDash([10*DPR,6*DPR]);g.beginPath();g.moveTo(WX(mouthL()),WY(MOUTH));g.lineTo(WX(mouthR()),WY(MOUTH));g.stroke();g.setLineDash([]);
  for(const s of[0,1]){const x=s?mouthR():mouthL();g.fillStyle='#e8b84a';g.beginPath();g.arc(WX(x),WY(MOUTH-20),6*S*DPR,0,TAU);g.fill();g.strokeStyle='#e8b84a';g.lineWidth=3*S*DPR;g.beginPath();g.moveTo(WX(x),WY(MOUTH-20));g.quadraticCurveTo(WX(x+(s?16:-16)),WY(MOUTH+10),WX(x+(s?10:-10)),WY(MOUTH+40));g.stroke()}
  // 次
  if(state==='play'&&next.length>1){const bx=mouthR()+18,by=MOUTH-60;g.fillStyle='rgba(30,6,8,.6)';g.fillRect(WX(bx)-4*DPR,WY(by-30),46*S*DPR,(has('nozoki')?120:70)*S*DPR);g.fillStyle='#d9c39c';g.font=`700 ${12*DPR}px "Zen Kaku Gothic New",sans-serif`;g.textAlign='left';g.fillText('次',WX(bx),WY(by-16));
    drawC(next[1],bx+19,by+10,Math.min(18,RAD[next[1]]*.6));if(has('nozoki')&&next[2]!==undefined)drawC(next[2],bx+19,by+56,Math.min(15,RAD[next[2]]*.5))}
  // 粒と点
  for(const p of parts){const k=1-p.t/p.life;g.globalAlpha=k;g.fillStyle=TCOL[Math.min(p.c,9)];g.beginPath();g.arc(WX(p.x),WY(p.y),3*S*DPR*(.5+k),0,TAU);g.fill()}g.globalAlpha=1;
  for(const p of popups){const k=p.t/1.1;g.globalAlpha=1-k*k;g.font=`800 ${(p.big?26:18)*DPR}px "Shippori Mincho B1",serif`;g.textAlign='center';g.lineWidth=4*DPR;g.strokeStyle='#2a0608';g.strokeText(p.tx,WX(p.x),WY(p.y)-k*40*DPR);g.fillStyle=p.big?'#ffe070':'#fff4dc';g.fillText(p.tx,WX(p.x),WY(p.y)-k*40*DPR)}g.globalAlpha=1}

function drawLadder(cvs){if(!cvs)return;const w=cvs.clientWidth||520,dp=Math.min(devicePixelRatio||1,2);const h=Math.round(w*.2);cvs.width=w*dp;cvs.height=h*dp;cvs.style.height=h+'px';const x=cvs.getContext('2d');x.scale(dp,dp);
  const n=10,sl=w/n,big=Math.min(sl*.46,h*.36);for(let t=0;t<n;t++){const r=big*(.45+.55*RAD[t]/RAD[9]),cx=sl*(t+.5),cy=h*.4;x.save();x.translate(cx,cy);drawItem(x,t,r);x.restore();
    x.fillStyle='#ecdcbc';x.font=`700 ${Math.max(9,Math.min(13,sl*.2))}px "Zen Kaku Gothic New",sans-serif`;x.textAlign='center';x.fillText(NAMES[t],cx,h*.86);
    if(t<n-1){x.fillStyle='rgba(232,184,74,.7)';x.font=`700 ${Math.max(8,sl*.16)}px sans-serif`;x.fillText('›',cx+sl*.5,cy+4)}}}
