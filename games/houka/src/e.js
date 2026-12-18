// ============ 描画 ============
let SC=1,CY=.55,touchUI=false;
function layout(){SC=Math.min(H/600,W/470);CY=W<H?.46:.56;touchUI=touchUI||W<760||matchMedia('(pointer:coarse)').matches;BTN=mkBtns()}
const wx=x=>(x-camX)*SC+W/2,wy=y=>(y-camY)*SC+H*CY;
const DUST=Array.from({length:70},()=>({x:R(),y:R(),z:.4+R()*.8,p:R()*TAU}));
function hash(i){let h=Math.imul(i^0x5bd1e995,0x27d4eb2d);h^=h>>>15;return(h>>>0)/4294967296}
function drawBG(st){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,st.sky[0]);gr.addColorStop(1,st.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
  // 月
  const mx=W*.78-camX*SC*.03,my=H*.16;g.fillStyle=st.moon;g.globalAlpha=.05;g.beginPath();g.arc(mx,my,48*SC,0,TAU);g.fill();g.globalAlpha=.9;g.beginPath();g.arc(mx,my,28*SC,0,TAU);g.fill();g.globalAlpha=1;
  for(let i=0;i<50;i++){const x=(hash(i)*W*1.3-camX*SC*.02)%W,y=hash(i+99)*H*.45;g.fillStyle='rgba(255,255,255,'+(.25+.5*hash(i+7))+')';g.fillRect((x+W)%W,y,1.5,1.5)}
  for(const [par,col,amp,base,f] of [[.12,st.far,120,.5,.0026],[.35,st.mid,90,.66,.005]]){g.fillStyle=col;g.beginPath();g.moveTo(0,H);const off=camX*par;
    for(let sx=0;sx<=W+20;sx+=16){const x=(sx/SC+off);const y=H*base-(Math.sin(x*f)*.5+Math.sin(x*f*2.3+1.7)*.3+Math.abs(Math.sin(x*f*.6+.3))*.6)*amp*SC+(camY-640)*SC*par*.6;g.lineTo(sx,y)}g.lineTo(W,H);g.fill();
    // 松の影
    if(par>.3)for(let k=Math.floor(off/90);k<(off+W/SC)/90;k++){if(hash(k*3+stage)<.55)continue;const x=k*90+hash(k)*60,sx=(x-off)*SC;const y=H*base-(Math.sin(x*f)*.5+Math.sin(x*f*2.3+1.7)*.3+Math.abs(Math.sin(x*f*.6+.3))*.6)*amp*SC+(camY-640)*SC*par*.6;const hh=(30+hash(k+5)*30)*SC;
      g.beginPath();g.moveTo(sx,y-hh);g.lineTo(sx-hh*.3,y+2);g.lineTo(sx+hh*.3,y+2);g.fill()}}}
function drawWorld(st){const x0=camX-W/2/SC-COL,x1=camX+W/2/SC+COL;
  // 地面
  g.fillStyle=st.gr;g.beginPath();g.moveTo(wx(x0),H+10);for(let x=Math.floor(x0/COL)*COL;x<=x1+COL;x+=COL)g.lineTo(wx(x),wy(groundY(x)));g.lineTo(wx(x1+COL),H+10);g.fill();
  g.strokeStyle=st.edge;g.lineWidth=2*SC;g.beginPath();for(let x=Math.floor(x0/COL)*COL;x<=x1+COL;x+=COL){const f=x===Math.floor(x0/COL)*COL;f?g.moveTo(wx(x),wy(groundY(x))):g.lineTo(wx(x),wy(groundY(x)))}g.stroke();
  g.fillStyle=st.edge;g.globalAlpha=.35;for(let x=Math.floor(x0/14)*14;x<x1;x+=14){const h=hash(x|0);if(h<.5)continue;const y=groundY(x);g.fillRect(wx(x),wy(y)-(2+h*6)*SC,1.5*SC,(2+h*6)*SC)}g.globalAlpha=1;
  // 世界の端
  g.fillStyle='rgba(0,0,0,.5)';if(x0<0)g.fillRect(0,0,wx(0),H);if(x1>WW)g.fillRect(wx(WW),0,W,H);
  // 足場
  for(const p of plats){if(p.x1<x0||p.x0>x1)continue;const a=wx(p.x0),b=wx(p.x1),y=wy(p.y);g.fillStyle=st.gr;g.fillRect(a,y,b-a,9*SC);
    g.beginPath();for(let x=p.x0;x<p.x1;x+=22){const h=hash(x|0);g.moveTo(wx(x),y+8*SC);g.lineTo(wx(x+11),y+(12+h*14)*SC);g.lineTo(wx(x+22),y+8*SC)}g.fill();
    g.fillStyle=st.edge;g.fillRect(a,y,b-a,2*SC)}
  // 烽火台
  const bc=beacon;if(bc){const bx=wx(bc.x),by=wy(bc.y);
    if(bc.on&&!bc.done){g.strokeStyle='rgba(255,154,64,'+(.35+.2*Math.sin(T*4))+')';g.lineWidth=2*SC;g.setLineDash([8*SC,8*SC]);g.beginPath();g.moveTo(wx(bc.x-ZONE),wy(groundY(bc.x-ZONE)));for(let x=bc.x-ZONE;x<=bc.x+ZONE;x+=COL)g.lineTo(wx(x),wy(groundY(x))-3*SC);g.stroke();g.setLineDash([]);
      g.fillStyle='rgba(255,154,64,.06)';g.fillRect(wx(bc.x-ZONE),0,ZONE*2*SC,H)}
    if(bc.done){const gr=g.createLinearGradient(0,0,0,by);gr.addColorStop(0,'rgba(255,154,64,0)');gr.addColorStop(1,'rgba(255,170,80,.35)');g.fillStyle=gr;g.fillRect(bx-14*SC,0,28*SC,by-70*SC)}
    g.fillStyle='#14121e';g.beginPath();g.moveTo(bx-20*SC,by);g.lineTo(bx-13*SC,by-62*SC);g.lineTo(bx+13*SC,by-62*SC);g.lineTo(bx+20*SC,by);g.fill();g.strokeStyle='#5a5070';g.lineWidth=1.5*SC;g.stroke();
    for(let k=0;k<4;k++){g.beginPath();g.moveTo(bx-18*SC+k*1.5*SC,by-k*15*SC-8*SC);g.lineTo(bx+18*SC-k*1.5*SC,by-k*15*SC-8*SC);g.stroke()}
    g.fillStyle='#2a2438';g.fillRect(bx-17*SC,by-70*SC,34*SC,9*SC);
    const fs=bc.done?1.4:bc.on?.35+bc.lit*.8:.12;flame(bx,by-70*SC,fs*SC);
    if(!bc.on){g.fillStyle='#ffd8a8';g.font=`700 ${13*Math.max(1,SC)}px "Zen Kaku Gothic New"`;g.textAlign='center';g.fillText('烽火台',bx,by-82*SC)}}
  // 箱
  for(const c of chests){if(c.x<x0||c.x>x1)continue;const cx=wx(c.x),cy=wy(c.y),w=(c.big?36:26)*SC,h=(c.big?22:17)*SC;
    g.fillStyle=c.open?'#2a2030':c.big?'#5a1e22':'#4a3420';g.fillRect(cx-w/2,cy-h,w,h);g.strokeStyle=c.big?'#ffb060':'#d8b070';g.lineWidth=1.5*SC;g.strokeRect(cx-w/2,cy-h,w,h);
    if(c.open){g.save();g.translate(cx-w/2,cy-h);g.rotate(-.9);g.fillStyle='#3a2a30';g.fillRect(0,-5*SC,w,5*SC);g.restore()}
    else{g.fillStyle=c.big?'#ffb060':'#d8b070';g.fillRect(cx-w/2,cy-h,w,4*SC);g.fillRect(cx-2.5*SC,cy-h+5*SC,5*SC,6*SC);
      const cost=chestCost(c.big),okk=gold>=cost;g.globalAlpha=.6+.4*Math.sin(T*3+c.x);if(okk){g.fillStyle='rgba(255,216,112,.18)';g.beginPath();g.arc(cx,cy-h/2,w,0,TAU);g.fill()}g.globalAlpha=1;
      g.font=`800 ${12*Math.max(1,SC)}px "Shippori Mincho B1"`;g.textAlign='center';g.fillStyle=okk?'#ffd870':'#8a84a8';g.fillText('銭'+cost,cx,cy-h-6*SC);
      if(c.t>0){g.fillStyle='#ff8a7a';g.fillText('銭が足りない',cx,cy-h-22*SC)}}}}
function flame(x,y,s){for(let i=0;i<3;i++){const k=1-i*.3,f=Math.sin(T*13+i*2)*.12+1;g.fillStyle=['#ff6a20','#ffa040','#fff0b0'][i];g.beginPath();g.moveTo(x-14*s*k,y);g.quadraticCurveTo(x-10*s*k,y-30*s*k*f,x,y-52*s*k*f);g.quadraticCurveTo(x+10*s*k,y-30*s*k*f,x+14*s*k,y);g.fill()}
  if(s>.3&&R()<.3)parts.push({x:(x-W/2)/SC+camX+(R()-.5)*20,y:(y-H*CY)/SC+camY-20*s/SC,vx:(R()-.5)*30,vy:-60-R()*60,life:1,max:1,col:'#ffa040',s:2,g:0})}
function drawEnemy(e){const x=wx(e.x),y=wy(e.y),r=e.r*SC,hit=e.fl>0;const body=hit?'#ffffff':'#0c0a16',rim=e.col;g.lineWidth=2*SC;g.strokeStyle=rim;g.fillStyle=body;
  if(e.elite){g.globalAlpha=.25+.15*Math.sin(T*6);g.fillStyle=rim;g.beginPath();g.arc(x,y,r*1.5,0,TAU);g.fill();g.globalAlpha=1;g.fillStyle=body}
  const f=e.face,t=T*8+e.ph;
  if(e.t==='oni'){g.beginPath();g.ellipse(x,y+r*.15,r,r*.85,0,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(x-r*.5,y-r*.5);g.lineTo(x-r*.7,y-r*1.25);g.lineTo(x-r*.2,y-r*.7);g.moveTo(x+r*.5,y-r*.5);g.lineTo(x+r*.7,y-r*1.25);g.lineTo(x+r*.2,y-r*.7);g.fill();g.stroke();
    for(const s of[-1,1]){g.beginPath();g.moveTo(x+s*r*.4,y+r*.8);g.lineTo(x+s*r*.4+Math.sin(t+s)*r*.3,y+r*1.1);g.stroke()}}
  else if(e.t==='fly'){const w=Math.sin(T*22+e.ph);g.globalAlpha=.6;for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*r*.9,y-r*.3,r*.9,r*.35*Math.abs(w)+2,s*.4,0,TAU);g.fill();g.stroke()}g.globalAlpha=1;g.beginPath();g.ellipse(x,y,r*.75,r*.95,0,0,TAU);g.fill();g.stroke()}
  else if(e.t==='spit'){g.beginPath();g.ellipse(x,y+r*.2,r*1.05,r*.8,0,0,TAU);g.fill();g.stroke();g.fillStyle='#ff8030';g.globalAlpha=.6+.4*Math.max(0,-e.cd+1);g.beginPath();g.arc(x+f*r*.55,y+r*.15,r*.3,0,TAU);g.fill();g.globalAlpha=1}
  else if(e.t==='brute'){g.beginPath();g.moveTo(x-r,y+r);g.lineTo(x-r*1.1,y-r*.3);g.lineTo(x-r*.4,y-r);g.lineTo(x+r*.6,y-r*.9);g.lineTo(x+r*1.1,y-r*.1);g.lineTo(x+r,y+r);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(x-r*.6,y-r*.2);g.lineTo(x+r*.2,y+r*.3);g.moveTo(x+r*.3,y-r*.6);g.lineTo(x+r*.7,y);g.stroke()}
  else if(e.boss){g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU+T*.4;g.moveTo(x+Math.cos(a)*r*1.05,y+Math.sin(a)*r*1.05);g.lineTo(x+Math.cos(a)*r*1.35,y+Math.sin(a)*r*1.35)}g.stroke();
    g.beginPath();g.moveTo(x-r*.6,y-r*.7);g.lineTo(x-r*.9,y-r*1.6);g.lineTo(x-r*.25,y-r*.9);g.moveTo(x+r*.6,y-r*.7);g.lineTo(x+r*.9,y-r*1.6);g.lineTo(x+r*.25,y-r*.9);g.fill();g.stroke();
    g.strokeStyle=rim;g.beginPath();g.arc(x,y+r*.35,r*.35,.2,Math.PI-.2);g.stroke()}
  // 眼
  const ey=e.boss?-r*.15:e.t==='brute'?-r*.45:-r*.1,es=(e.boss?.16:.16)*r;g.fillStyle=e.wind>0||e.mode==='rise'?'#ffffff':rim;
  for(const s of[-1,1]){g.beginPath();g.arc(x+f*r*.2+s*r*(e.boss?.35:.28),y+ey,es+(e.wind>0?1.5:0),0,TAU);g.fill()}
  if(e.wind>0){g.strokeStyle='#fff';g.lineWidth=1.5*SC;g.beginPath();g.arc(x,y,r*1.3*(1-e.wind/.4)+r,0,TAU);g.stroke()}
  if(e.burn>0){g.fillStyle='rgba(255,112,48,.35)';g.beginPath();g.arc(x,y,r*1.1,0,TAU);g.fill()}
  if(e.slow>0){g.strokeStyle='rgba(160,220,255,.7)';g.lineWidth=1.5*SC;g.beginPath();g.arc(x,y,r*1.15,0,TAU);g.stroke()}
  if(!e.boss&&e.hp<e.hpMax){const w=Math.max(22,e.r*2)*SC;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-w/2,y-r-10*SC,w,4*SC);g.fillStyle=e.elite?'#ffb050':'#ff5a5a';g.fillRect(x-w/2,y-r-10*SC,w*Math.max(0,e.hp/e.hpMax),4*SC)}}
function drawPlayer(){if(!P||P.dead)return;const x=wx(P.x),y=wy(P.y),s=SC;if(P.inv>0&&P.roll<=0&&(T*20|0)%2)g.globalAlpha=.45;
  if(P.roll>0){g.save();g.translate(x,y-11*s);g.rotate(P.rollDir*(.32-P.roll)*22);g.fillStyle='#1a1c30';g.strokeStyle='#f4ecff';g.lineWidth=2*s;g.beginPath();g.arc(0,0,11*s,0,TAU);g.fill();g.stroke();g.fillStyle='#ff9a40';g.fillRect(-3*s,-11*s,6*s,6*s);g.restore();g.globalAlpha=1;return}
  const f=P.face,ph=P.gr?Math.sin(P.run*.06):.6;g.strokeStyle='#f4ecff';g.lineWidth=2.6*s;g.lineCap='round';
  // 脚
  g.beginPath();g.moveTo(x,y-12*s);g.lineTo(x+ph*6*s,y);g.moveTo(x,y-12*s);g.lineTo(x-ph*6*s,y);g.stroke();
  // 襟巻
  g.strokeStyle='#ff9a40';g.lineWidth=3*s;g.beginPath();g.moveTo(x,y-25*s);const fl=Math.sin(T*10)*3*s;g.quadraticCurveTo(x-f*10*s,y-27*s+fl,x-f*(18+Math.min(10,Math.abs(P.vx)*.04))*s,y-22*s-fl);g.stroke();
  // 胴
  g.fillStyle='#1a1c30';g.strokeStyle='#f4ecff';g.lineWidth=1.8*s;g.beginPath();g.roundRect(x-6*s,y-27*s,12*s,16*s,4*s);g.fill();g.stroke();
  // 頭（笠）
  g.beginPath();g.arc(x,y-31*s,5*s,0,TAU);g.fill();g.stroke();g.fillStyle='#f4ecff';g.beginPath();g.moveTo(x-10*s,y-33*s);g.lineTo(x,y-41*s);g.lineTo(x+10*s,y-33*s);g.closePath();g.fill();
  // 銃
  const a=P.tgt?P.aim:(f>0?0:Math.PI);g.strokeStyle='#cfc8e8';g.lineWidth=3*s;g.beginPath();g.moveTo(x,y-20*s);g.lineTo(x+Math.cos(a)*14*s,y-20*s+Math.sin(a)*14*s);g.stroke();g.lineCap='butt';g.globalAlpha=1;
  if(P.sh>0){g.strokeStyle='rgba(140,200,255,.55)';g.lineWidth=2*s;g.beginPath();g.arc(x,y-18*s,22*s,0,TAU);g.stroke()}}
function drawFX(){g.lineCap='round';for(const t of tracers){g.strokeStyle='rgba(255,236,170,'+(t.life/.07)+')';g.lineWidth=2*SC;g.beginPath();g.moveTo(wx(t.x0),wy(t.y0));g.lineTo(wx(t.x1),wy(t.y1));g.stroke()}
  for(const b of bolts){g.strokeStyle='rgba(180,220,255,'+(b.life/.18)+')';g.lineWidth=2.2*SC;g.beginPath();g.moveTo(wx(b.x0),wy(b.y0));for(let i=1;i<6;i++){const t=i/6;g.lineTo(wx(lerp(b.x0,b.x1,t))+(R()-.5)*12*SC,wy(lerp(b.y0,b.y1,t))+(R()-.5)*12*SC)}g.lineTo(wx(b.x1),wy(b.y1));g.stroke()}
  g.lineCap='butt';
  for(const s of shots){if(s.k==='nade'){g.fillStyle='#ffb050';g.beginPath();g.arc(wx(s.x),wy(s.y),4.5*SC,0,TAU);g.fill()}else{g.fillStyle='#fff0c0';g.beginPath();g.arc(wx(s.x),wy(s.y),3.5*SC,0,TAU);g.fill()}}
  for(const s of eshots){const x=wx(s.x),y=wy(s.y);g.fillStyle=s.col;g.globalAlpha=.3;g.beginPath();g.arc(x,y,s.r*2*SC,0,TAU);g.fill();g.globalAlpha=1;g.beginPath();g.arc(x,y,s.r*SC,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,s.r*.45*SC,0,TAU);g.fill()}
  for(const w of waves){const x=wx(w.x),y=wy(w.y);g.fillStyle='rgba(255,110,70,.85)';g.beginPath();g.moveTo(x-10*SC,y);g.quadraticCurveTo(x,y-34*SC,x+10*SC,y);g.fill();g.fillStyle='rgba(255,220,180,.9)';g.beginPath();g.moveTo(x-4*SC,y);g.quadraticCurveTo(x,y-20*SC,x+4*SC,y);g.fill()}
  for(const p of parts){const a=Math.max(0,p.life/p.max);if(p.ring){g.strokeStyle=p.col;g.globalAlpha=a;g.lineWidth=3*SC;g.beginPath();g.arc(wx(p.x),wy(p.y),p.ring*SC*(1.2-a*.5),0,TAU);g.stroke();continue}g.globalAlpha=a;g.fillStyle=p.col;const s=p.s*SC;g.fillRect(wx(p.x)-s/2,wy(p.y)-s/2,s,s)}g.globalAlpha=1;
  g.textAlign='center';for(const n of nums){g.globalAlpha=Math.min(1,n.life*3);g.font=`800 ${(n.crit?16:12)*Math.max(.9,SC)}px "Shippori Mincho B1"`;g.fillStyle=n.crit?'#ffb050':'#f4ecff';g.fillText(n.v,wx(n.x),wy(n.y))}g.globalAlpha=1}
function drawWeather(st,dt){for(const d of DUST){if(st.pt==='snow'){d.y+=dt*.04*d.z;d.x+=Math.sin(T+d.p)*dt*.01}else if(st.pt==='ember'){d.y-=dt*.03*d.z;d.x+=Math.sin(T*.7+d.p)*dt*.01}else if(st.pt==='ash'){d.y+=dt*.015*d.z;d.x+=dt*.02*d.z}else{d.x+=dt*.008*d.z}
  d.x=(d.x+1)%1;d.y=(d.y+1)%1;const x=((d.x*W-camX*SC*d.z*.3)%W+W)%W,y=((d.y*H-camY*SC*d.z*.2)%H+H)%H;
  if(st.pt==='fog'){g.fillStyle='rgba(200,240,230,.035)';g.beginPath();g.arc(x,y,60*d.z*SC,0,TAU);g.fill()}else{g.fillStyle=st.pt==='ember'?'rgba(255,150,70,.7)':st.pt==='snow'?'rgba(240,248,255,.8)':'rgba(200,190,180,.55)';g.fillRect(x,y,2*d.z*SC,2*d.z*SC)}}}
// ============ HUD ============
const fmtT=t=>`${(t/60|0)}:${String(t%60|0).padStart(2,'0')}`;
let BTN=[];function mkBtns(){const s=clamp(Math.min(W,H)/420,.8,1.25),b=H-16-56*s;
  return[{id:'l',x:16+44*s,y:b,r:44*s,k:'◀'},{id:'r',x:16+44*s+100*s,y:b,r:44*s,k:'▶'},{id:'d',x:16+94*s,y:b-80*s,r:24*s,k:'▼'},
    {id:'j',x:W-16-54*s,y:b,r:54*s,k:'跳'},{id:'roll',x:W-16-54*s-104*s,y:b+14*s,r:36*s,k:'避'},{id:'nade',x:W-16-54*s-60*s,y:b-90*s,r:34*s,k:'玉'}]}
function drawHUD(){const st=STAGES[stage],s=clamp(Math.min(W,H)/420,.85,1.3),top=Math.max(10,0)+4;g.textAlign='left';g.textBaseline='alphabetic';
  g.fillStyle='#b8b4d8';g.font=`700 ${12*s}px "Zen Kaku Gothic New"`;g.fillText(`第${NUMK[stage]}の地　${st.n}`,12,top+12*s);
  g.fillStyle='#f4ecff';g.font=`800 ${24*s}px "Shippori Mincho B1"`;g.fillText(fmtT(T),12,top+38*s);const tw=g.measureText(fmtT(T)).width;
  g.fillStyle='#ffd870';g.font=`800 ${17*s}px "Shippori Mincho B1"`;g.fillText('銭 '+gold,12+tw+14*s,top+38*s);
  // 危険度
  const dx=W-60,frac=((coef-1)/.7)%1,lv=dLvl,dc=['#7ab0ff','#8ad0a0','#e0d070','#ffa040','#ff7040','#ff4040','#e030a0','#a030ff','#ffffff'][lv];
  g.textAlign='right';g.fillStyle='#b8b4d8';g.font=`700 ${11*s}px "Zen Kaku Gothic New"`;g.fillText('危険度',dx-36*s,top+14*s);g.fillStyle=dc;g.font=`800 ${30*s}px "Shippori Mincho B1"`;g.fillText(DANG[lv],dx,top+32*s);
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(dx-100*s,top+38*s,100*s,5*s);g.fillStyle=dc;g.fillRect(dx-100*s,top+38*s,100*s*(lv>=DANG.length-1?1:frac),5*s);
  // 装備
  g.textAlign='center';let ix=12,iy=top+48*s;const ts=22*s;for(const id of invOrder){const it=ITM[id];if(ix+ts>W*.62){ix=12;iy+=ts+5*s}g.fillStyle='rgba(10,12,28,.7)';g.beginPath();g.roundRect(ix,iy,ts,ts,5*s);g.fill();g.strokeStyle=RAR[it.r];g.lineWidth=1.5;g.stroke();
    g.fillStyle=RAR[it.r];g.font=`800 ${14*s}px "Shippori Mincho B1"`;g.fillText(it.k,ix+ts/2,iy+ts*.72);if(inv[id]>1){g.fillStyle='#fff';g.font=`700 ${9.5*s}px "Zen Kaku Gothic New"`;g.fillText(inv[id],ix+ts-1,iy+ts+3*s)}ix+=ts+5*s}
  // 烽火と主
  const b=beacon;let by=top+62*s+(invOrder.length?Math.ceil(invOrder.length/Math.max(1,Math.floor((W*.62-12)/(ts+5*s))))*(ts+5*s):0);if(W>=760)by=top+8*s;
  if(b.on&&!b.done){const bw=Math.min(260*s,W*.5),bx=W/2-bw/2;const inZ=Math.abs(P.x-b.x)<ZONE&&P.y>b.y-320;g.fillStyle='rgba(0,0,0,.5)';g.fillRect(bx,by,bw,8*s);g.fillStyle='#ff9a40';g.fillRect(bx,by,bw*b.lit,8*s);
    g.font=`700 ${12*s}px "Zen Kaku Gothic New"`;g.fillStyle=inZ?'#ffd8a8':'#ff8a7a';g.fillText(inZ?`烽火 ${Math.round(b.lit*100)}%`:'輪の外！ 火が育たない',W/2,by+22*s);
    if(boss){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(bx,by+28*s,bw,6*s);g.fillStyle='#ff5040';g.fillRect(bx,by+28*s,bw*Math.max(0,boss.hp/boss.hpMax),6*s);g.fillStyle='#ffb0a0';g.fillText('烽火の主',W/2,by+48*s)}}
  else if(b.done){g.font=`800 ${15*s}px "Shippori Mincho B1"`;g.fillStyle='#ffd8a8';g.fillText(stage===4?'烽火が上がった　台に触れて帰還':'烽火が上がった　台に触れて次の地へ',W/2,by+14*s)}
  // 烽火台の矢印
  const bsx=wx(b.x),bsy=wy(b.y-40);if(bsx<0||bsx>W||bsy<0||bsy>H){const cx=W/2,cy=H/2,a=Math.atan2(bsy-cy,bsx-cx),m=40*s;const ex=clamp(cx+Math.cos(a)*W,m,W-m),ey=clamp(cy+Math.sin(a)*H,m+60*s,H-m-(touchUI?150*s:20));
    g.save();g.translate(ex,ey);g.rotate(a);g.fillStyle='#ff9a40';g.beginPath();g.moveTo(14*s,0);g.lineTo(-8*s,-9*s);g.lineTo(-8*s,9*s);g.fill();g.restore();g.fillStyle='#ffd8a8';g.font=`700 ${11*s}px "Zen Kaku Gothic New"`;g.fillText(`烽火台 ${Math.round(Math.abs(b.x-P.x)/10)}m`,ex,ey-14*s)}
  // 体力
  const hw=Math.min(280*s,W*.56),hx=W/2-hw/2,hy=touchUI?H-16-56*s-140*s:H-34*s;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(hx,hy,hw,12*s);const hf=Math.max(0,P.hp/P.hpMax);g.fillStyle=hf<.3?'#ff4848':'#7ad870';g.fillRect(hx,hy,hw*hf,12*s);
  if(P.shMax>0){g.fillStyle='rgba(140,200,255,.8)';g.fillRect(hx,hy-4*s,hw*P.sh/P.hpMax,3*s)}g.fillStyle='#fff';g.font=`700 ${10.5*s}px "Zen Kaku Gothic New"`;g.fillText(`${Math.ceil(P.hp)} / ${P.hpMax}`,W/2,hy+10*s);
  if(!touchUI){g.textAlign='left';const cd=[['避 Shift',P.rollCd/2.6],['玉 E',P.nadeCd/5]];cd.forEach(([t,v],i)=>{const x=hx+hw+14*s+i*70*s;g.fillStyle=v>0?'#6a6488':'#ffd8a8';g.fillText(t+(v>0?' '+Math.ceil(v*(i?5:2.6)):''),x,hy+10*s)})}
  if(touchUI)for(const bt of BTN){const on=TB[bt.id];g.fillStyle=on?'rgba(255,154,64,.35)':'rgba(20,20,44,.45)';g.beginPath();g.arc(bt.x,bt.y,bt.r,0,TAU);g.fill();g.strokeStyle='rgba(244,236,255,.35)';g.lineWidth=1.5;g.stroke();
    const cdv=bt.id==='roll'?P.rollCd/2.6:bt.id==='nade'?P.nadeCd/5:0;if(cdv>0){g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.moveTo(bt.x,bt.y);g.arc(bt.x,bt.y,bt.r,-Math.PI/2,-Math.PI/2+TAU*cdv);g.fill()}
    g.fillStyle='rgba(244,236,255,.85)';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${bt.r*.62}px "Shippori Mincho B1"`;g.fillText(bt.k,bt.x,bt.y+1);g.textBaseline='alphabetic'}
  if(flash>0){g.fillStyle=`rgba(224,72,72,${flash*.6})`;g.fillRect(0,0,W,H)}
  if(P.hp/P.hpMax<.3){const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);v.addColorStop(0,'rgba(224,40,40,0)');v.addColorStop(1,`rgba(224,40,40,${.25+.1*Math.sin(T*6)})`);g.fillStyle=v;g.fillRect(0,0,W,H)}}
let lastR=performance.now();
function render(){const now2=performance.now(),dt=Math.min(.05,(now2-lastR)/1000);lastR=now2;g.setTransform(DPR,0,0,DPR,0,0);const st=STAGES[stage];
  const sx=shake>0?(R()-.5)*shake:0,sy=shake>0?(R()-.5)*shake:0;drawBG(st);g.save();g.translate(sx,sy);drawWorld(st);for(const e of enemies)drawEnemy(e);drawPlayer();drawFX();g.restore();drawWeather(st,dt);
  if(state==='play'||state==='over')drawHUD()}
// ============ 画面 ============
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id)}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('houka_v1')||'{}')}catch(e){return{}}};
const saveRec=r=>{try{localStorage.setItem('houka_v1',JSON.stringify(r))}catch(e){}};
function recText(){const r=loadRec();const a=[];if(r.win)a.push(`最速帰還 ${fmtT(r.win)}`);if(r.far)a.push(`最遠 第${NUMK[Math.min(4,r.far-1)]}の地`);if(r.kills)a.push(`最多撃破 ${r.kills}`);const d=r.day&&r.day[today()];if(d)a.push(`今日の遠征: ${d}`);return a.join('　')}
let popT=0;onPop=(t,s,dur=1.6)=>{const p=$('pop');p.innerHTML=t+(s?`<small>${s}</small>`:'');p.style.opacity=1;clearTimeout(popT);popT=setTimeout(()=>p.style.opacity=0,dur*1000)};
onEnd=win=>{const r=loadRec();const reach=stage+1;if(win&&(!r.win||T<r.win))r.win=Math.round(T);r.far=Math.max(r.far||0,win?6:reach);r.kills=Math.max(r.kills||0,kills);const res=win?'帰還 '+fmtT(T):`第${NUMK[stage]}の地`;if(daily){r.day=r.day||{};r.day[today()]=r.day[today()]||res}saveRec(r);
  setTimeout(()=>{show('sEnd');$('endT').textContent=win?'帰還':'力尽きた';$('endS').textContent=win?`五つの地に烽火を上げ、山を越えて帰り着いた。${fmtT(T)}。`:`第${NUMK[stage]}の地「${STAGES[stage].n}」、危険度「${DANG[dLvl]}」で倒れた。${evt&&!beacon.done?'烽火まであと少しだった。':''}`;
    $('eS').textContent=win?5:stage;$('eT').textContent=fmtT(T);$('eK').textContent=kills;
    $('eItems').innerHTML=invOrder.map(id=>{const it=ITM[id];return`<span title="${it.n}" style="border:1.5px solid ${RAR[it.r]};color:${RAR[it.r]}">${it.k}${inv[id]>1?`<i>${inv[id]}</i>`:''}</span>`}).join('');
    const d=new Date();const bar=[0,1,2,3,4].map(i=>i<stage||win?'🔥':i===stage?'💀':'⬛').join('');
    $('shareTx').textContent=`烽火 ${daily?(d.getMonth()+1)+'/'+d.getDate()+'の遠征':'ふつうの遠征'}\n${bar} ${res}\n時間 ${fmtT(T)}　危険度「${DANG[dLvl]}」　撃破 ${kills}`;$('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>$('again').focus(),50)},win?900:1500)};
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow');setTimeout(()=>(f?$('howGo'):$('howBack')).focus(),40)}
function firstTime(f){const r=loadRec();if(r.seen){f();return}r.seen=1;saveRec(r);openHow(f)}
let lastD=false;const begin=d=>{lastD=d;initAudio();show(null);newRun(d)};
$('daily').onclick=()=>firstTime(()=>begin(true));$('free').onclick=()=>firstTime(()=>begin(false));$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>show('sTitle');
$('again').onclick=()=>begin(lastD);$('toTitle').onclick=()=>{state='title';titleMap();show('sTitle')};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{$('copy').textContent='選択して写してください'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};$('rec').textContent=recText();
// ============ 入力 ============
const TB={},PT=new Map();
function btnAt(x,y){let b=null,bd=1e9;for(const bt of BTN){const d=Math.hypot(x-bt.x,y-bt.y);if(d<bt.r*1.25&&d<bd){bd=d;b=bt}}return b}
function syncTB(){const was={...TB};for(const k of Object.keys(TB))TB[k]=false;for(const id of PT.values())if(id)TB[id]=true;
  if(TB.j&&!was.j)IN.jq=.15;if(TB.roll&&!was.roll)IN.rq=.15;if(TB.nade&&!was.nade)IN.nq=.15;keyUpd()}
cv.addEventListener('pointerdown',e=>{initAudio();if(e.pointerType==='touch'&&!touchUI){touchUI=true}if(!touchUI||state!=='play')return;const b=btnAt(e.clientX,e.clientY);PT.set(e.pointerId,b?b.id:null);syncTB()});
addEventListener('pointermove',e=>{if(!PT.has(e.pointerId))return;const cur=PT.get(e.pointerId);if(cur==='l'||cur==='r'||cur==='d'||cur===null){const b=btnAt(e.clientX,e.clientY);const id=b&&['l','r','d'].includes(b.id)?b.id:cur===null?null:cur;if(id!==cur){PT.set(e.pointerId,id);syncTB()}}});
const pend=e=>{if(PT.delete(e.pointerId))syncTB()};addEventListener('pointerup',pend);addEventListener('pointercancel',pend);
const K={};function keyUpd(){IN.l=K.KeyA||K.ArrowLeft||TB.l;IN.r=K.KeyD||K.ArrowRight||TB.r;IN.jh=K.KeyW||K.ArrowUp||K.Space||TB.j;IN.down=K.KeyS||K.ArrowDown||TB.d}
addEventListener('keydown',e=>{if(e.code==='KeyM'){setMute(!muted);return}if(state!=='play')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!e.repeat){if(e.code==='KeyW'||e.code==='ArrowUp'||e.code==='Space')IN.jq=.15;if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyL')IN.rq=.15;if(e.code==='KeyE'||e.code==='KeyK')IN.nq=.15}K[e.code]=true;keyUpd()});
addEventListener('keyup',e=>{K[e.code]=false;keyUpd()});addEventListener('blur',()=>{for(const k in K)K[k]=false;PT.clear();syncTB()});
// ============ ループ ============
let last=performance.now(),acc=0,botF=null,tX=0;
function camUpd(dt){if(!P)return;const vw=W/SC,tx=clamp(P.x+P.face*50,vw/2-40,WW-vw/2+40),ty=P.y-60;camX=lerp(camX,tx,1-Math.exp(-dt*5));camY=lerp(camY,ty,1-Math.exp(-dt*4))}
function step(dt){if(botF&&state==='play')botF();tick(dt);camUpd(dt)}
function titleMap(){seed=4242+(R()*5|0);stage=R()*5|0;genMap();P={x:600,y:groundY(600),face:1,hp:1,hpMax:1,dead:true};enemies=[];parts=[];shots=[];eshots=[];waves=[];tracers=[];bolts=[];nums=[];camX=600;camY=groundY(600)-60}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(state==='title'){T+=dt;camX+=dt*60;if(camX>WW-400)camX=400;camY=lerp(camY,groundY(camX)-80,.05);for(const p of parts){p.life-=dt;p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.life>0)}
  else if(state==='play'){acc+=dt;let k=0;while(acc>=1/60&&k++<5){step(1/60);acc-=1/60}if(k>=5)acc=0}
  else{T+=0;for(const p of parts){p.life-=dt;p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.life>0);shake=Math.max(0,shake-dt*30);flash=Math.max(0,flash-dt)}
  render()}
titleMap();resize();requestAnimationFrame(frame);
window.__hk={get state(){return state},get P(){return P},IN,get enemies(){return enemies},get eshots(){return eshots},get chests(){return chests},get beacon(){return beacon},get gold(){return gold},set gold(v){gold=v},get T(){return T},get stage(){return stage},get coef(){return coef},get kills(){return kills},get inv(){return inv},get plats(){return plats},get boss(){return boss},
  newRun,step,set bot(f){botF=f},give:id=>give(ITM[id]),groundY,show,get ST(){return ST},get dLvl(){return dLvl},chestCost,ZONE,get endWhy(){return endWhy},dmgLog};
}
