// ============ 配置 ============
let FR={x:0,y:0,w:0,h:0},DR={x:0,y:0,w:0,h:0},PORT=true,KX=1,HY=0,BY=0,CX=0;
let cells=[],beltR=[],btn={},CS=60,BS=40;const bgc=document.createElement('canvas');let bgDirty=true;
function layout(){PORT=W<H*1.05;
  if(PORT){const fh=Math.round(H*.55);FR={x:0,y:0,w:W,h:fh};DR={x:0,y:fh,w:W,h:H-fh}}
  else{const fw=Math.round(W*.6);FR={x:0,y:0,w:fw,h:H};DR={x:fw,y:0,w:W-fw,h:H}}
  KX=Math.min(FR.w/400,FR.h/430);CX=FR.x+FR.w/2;HY=FR.y+FR.h*.13;BY=FR.y+FR.h-(PORT?62:84)*Math.min(1,KX);
  const pad=12,gap=8,nr=rows();const top=PORT?DR.y+8:DR.y+60,bot=DR.y+DR.h-Math.max(10,PORT?14:14);
  const bth=clamp(DR.h*.12,50,64);
  const avW=Math.min(DR.w-pad*2,520);CS=Math.min((avW-gap*3)/4,(bot-top-bth-gap*3)/(nr+.95)-gap);CS=Math.max(34,CS);
  BS=Math.min(CS*.8,(avW-gap*6)/7.4);const gw=CS*4+gap*3,gx=DR.x+(DR.w-gw)/2;
  let y=top;const order=PORT?['belt','grid','btn']:['btn','grid','belt'];const bh=BS+22;
  for(const o of order){if(o==='belt'){beltR=[];const cap=beltCap();const bw=BS*cap+gap*(cap-1)+BS*.25;let x=DR.x+(DR.w-bw)/2;for(let i=0;i<cap;i++){const s=i===0?BS*1.25:BS;beltR.push({x,y:y+16+(BS*1.25-s)/2,w:s,h:s});x+=s+gap}beltR.y=y;beltR.h=bh;y+=bh+gap}
    if(o==='grid'){cells=[];for(let r=0;r<nr;r++)for(let c=0;c<4;c++)cells.push({x:gx+c*(CS+gap),y:y+r*(CS+gap),w:CS,h:CS});y+=nr*(CS+gap)}
    if(o==='btn'){const bw=(gw-gap*2);btn.buy={x:gx,y,w:bw*.46,h:bth};btn.mor={x:gx+bw*.46+gap,y,w:bw*.32,h:bth};btn.spd={x:gx+bw*.78+gap*2,y,w:bw*.22,h:bth};y+=bth+gap}}
  // 余りは下へ寄せず中央に
  const used=y-top,off=Math.max(0,(bot-top-used)/2);if(off>0){for(const c of cells)c.y+=off;for(const b of beltR)b.y+=off;beltR.y+=off;for(const k in btn)btn[k].y+=off}
  bgDirty=true}
const P=(x,y)=>{const t=clamp((y+40)/(GUNY+40),-.2,1.2);const s=.46+.54*t;return{x:CX+(x-200)*KX*s,y:HY+(BY-HY)*(t*(.5+.5*t))/(1)*1,s:KX*s}};
// ============ 背景 ============
function drawBG(){bgc.width=cv.width;bgc.height=cv.height;const b=bgc.getContext('2d');b.setTransform(DPR,0,0,DPR,0,0);const r=rng(77);
  // 空
  let gr=b.createLinearGradient(0,FR.y,0,HY+10);gr.addColorStop(0,'#2b2c3a');gr.addColorStop(.6,'#8a5a3a');gr.addColorStop(1,'#d8945a');b.fillStyle=gr;b.fillRect(FR.x,FR.y,FR.w,HY-FR.y+2);
  b.fillStyle='rgba(255,210,140,.5)';b.beginPath();b.arc(CX+FR.w*.22,HY-6,FR.h*.05,0,TAU);b.fill();
  // 遠い丘
  for(const [c,amp,o] of [['#4a3a30',.06,0],['#3a3326',.035,1]]){b.fillStyle=c;b.beginPath();b.moveTo(FR.x,HY+2);for(let i=0;i<=40;i++){const x=FR.x+FR.w*i/40;b.lineTo(x,HY-FR.h*amp*(.4+.6*Math.abs(Math.sin(i*.7+o*2+Math.sin(i*.23)*2))))}b.lineTo(FR.x+FR.w,HY+2);b.fill()}
  // 地面
  gr=b.createLinearGradient(0,HY,0,FR.y+FR.h);gr.addColorStop(0,'#6b5a3c');gr.addColorStop(.5,'#5d5634');gr.addColorStop(1,'#46482a');b.fillStyle=gr;b.fillRect(FR.x,HY,FR.w,FR.y+FR.h-HY);
  // 轍の道
  b.fillStyle='rgba(150,120,80,.18)';b.beginPath();const a1=P(170,-40),a2=P(230,-40),a3=P(250,LINE),a4=P(150,LINE);b.moveTo(a1.x,a1.y);b.lineTo(a2.x,a2.y);b.lineTo(a3.x,a3.y);b.lineTo(a4.x,a4.y);b.fill();
  // 草・石・砲弾痕
  for(let i=0;i<260;i++){const x=r()*440-20,y=r()*(LINE+20)-30,p=P(x,y);if(p.x<FR.x||p.x>FR.x+FR.w)continue;const k=r();
    if(k<.12){b.fillStyle='rgba(30,26,16,.35)';b.beginPath();b.ellipse(p.x,p.y,10*p.s,4*p.s,0,0,TAU);b.fill();b.strokeStyle='rgba(160,130,90,.3)';b.lineWidth=p.s;b.beginPath();b.ellipse(p.x,p.y-p.s,11*p.s,4.6*p.s,0,Math.PI,TAU);b.stroke()}
    else if(k<.6){b.strokeStyle=`rgba(${120+r()*40|0},${120+r()*30|0},60,.5)`;b.lineWidth=Math.max(.7,.6*p.s);b.beginPath();for(let j=0;j<3;j++){b.moveTo(p.x+j*1.5*p.s,p.y);b.lineTo(p.x+(j-1)*2*p.s,p.y-(3+r()*3)*p.s)}b.stroke()}
    else{b.fillStyle='rgba(40,36,24,.3)';b.beginPath();b.ellipse(p.x,p.y,1.6*p.s,1*p.s,0,0,TAU);b.fill()}}
  // 鉄条網
  b.strokeStyle='rgba(40,36,30,.8)';b.lineWidth=1;for(let i=0;i<14;i++){const p=P(15+i*28,LINE-46);b.beginPath();b.moveTo(p.x-4*p.s,p.y);b.lineTo(p.x+4*p.s,p.y-10*p.s);b.moveTo(p.x+4*p.s,p.y);b.lineTo(p.x-4*p.s,p.y-10*p.s);b.stroke()}
  b.strokeStyle='rgba(70,64,56,.7)';b.beginPath();for(let i=0;i<=56;i++){const p=P(i*7.2,LINE-46);b.lineTo(p.x,p.y-(5+Math.sin(i*1.9)*3)*p.s)}b.stroke();
  // 砂嚢（2段）
  for(let row=0;row<2;row++)for(let i=-1;i<22;i++){const p=P(i*19+(row?9:0),LINE+10);const w=19*p.s,h=8*p.s,y=p.y-row*h*.85;b.fillStyle=row?'#a8996a':'#958658';b.beginPath();b.ellipse(p.x,y,w*.55,h*.6,0,0,TAU);b.fill();b.strokeStyle='rgba(50,44,24,.5)';b.lineWidth=1;b.stroke();b.fillStyle='rgba(255,240,200,.12)';b.beginPath();b.ellipse(p.x-w*.1,y-h*.2,w*.3,h*.2,0,0,TAU);b.fill()}
  // 弾薬庫の盤
  gr=b.createLinearGradient(0,DR.y,0,DR.y+DR.h);gr.addColorStop(0,'#24261a');gr.addColorStop(1,'#15160e');b.fillStyle=gr;b.fillRect(DR.x,DR.y,DR.w,DR.h);
  b.strokeStyle='rgba(224,172,70,.25)';b.lineWidth=2;b.beginPath();if(PORT){b.moveTo(DR.x,DR.y+1);b.lineTo(DR.x+DR.w,DR.y+1)}else{b.moveTo(DR.x+1,DR.y);b.lineTo(DR.x+1,DR.y+DR.h)}b.stroke();
  // 板目
  b.strokeStyle='rgba(255,255,255,.025)';b.lineWidth=1;for(let y=DR.y+12;y<DR.y+DR.h;y+=14){b.beginPath();b.moveTo(DR.x,y);b.lineTo(DR.x+DR.w,y);b.stroke()}
  for(const c of cells){rr(b,c.x,c.y,c.w,c.h,8);b.fillStyle='rgba(0,0,0,.32)';b.fill();b.strokeStyle='rgba(224,172,70,.12)';b.stroke()}
  // 弾帯の帯
  if(beltR.length){const a=beltR[0],z=beltR[beltR.length-1];rr(b,a.x-8,beltR.y+8,z.x+z.w-a.x+16,beltR.h-8,10);b.fillStyle='#0d0e09';b.fill();b.strokeStyle='rgba(224,172,70,.2)';b.stroke();
    b.font='700 11px "Zen Kaku Gothic New"';b.fillStyle='rgba(224,200,150,.55)';b.textAlign='left';b.fillText('弾帯 → 機関銃',a.x-4,beltR.y+5)}
  bgDirty=false}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
// ============ 箱 ============
function drawBox(c,x,y,s,lv,alpha=1,lift=0){if(!lv)return;c.save();c.globalAlpha=alpha;const col=LVC[(lv-1)%LVC.length];
  c.fillStyle='rgba(0,0,0,.35)';rr(c,x+3,y+5+lift,s-2,s-4,s*.12);c.fill();
  const yy=y-lift;const gr=c.createLinearGradient(0,yy,0,yy+s);gr.addColorStop(0,shade(col,1.25));gr.addColorStop(1,shade(col,.75));c.fillStyle=gr;rr(c,x+1,yy+1,s-2,s-2,s*.12);c.fill();
  c.strokeStyle=shade(col,.5);c.lineWidth=Math.max(1,s*.03);c.stroke();
  // 金具と帯
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+s*.08,yy+s*.68,s*.84,s*.08);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x+s*.08,yy+s*.08,s*.84,s*.05);
  c.fillStyle='#d8c48a';c.fillRect(x+s*.12,yy+s*.2,s*.08,s*.1);c.fillRect(x+s*.8,yy+s*.2,s*.08,s*.1);
  // 数字
  c.fillStyle='#fff8e6';c.font=`800 ${s*.46}px "Shippori Mincho B1",serif`;c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=3;c.fillText(lv,x+s/2,yy+s*.44);c.shadowBlur=0;
  c.font=`700 ${Math.max(8,s*.15)}px "Zen Kaku Gothic New"`;c.fillStyle='rgba(255,248,230,.85)';c.fillText(LV_NAME[lv-1],x+s/2,yy+s*.86);
  if(lv>=8){c.strokeStyle='rgba(255,230,150,.6)';c.lineWidth=2;rr(c,x+1,yy+1,s-2,s-2,s*.12);c.stroke()}
  c.restore()}
const shCache={};function shade(hex,k){const key=hex+k;if(shCache[key])return shCache[key];const n=parseInt(hex.slice(1),16);const f=v=>clamp(Math.round(v*k),0,255);return shCache[key]=`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
// ============ 敵 ============
function drawEnemy(c,e,dead){const p=P(e.x,e.y),s=p.s*1.3;const flash=e.hitT>0;c.save();c.translate(p.x,p.y);
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,0,e.r*s*1.1,e.r*s*.35,0,0,TAU);c.fill();
  const body=flash?'#fff2d0':'#6a7180',dark=flash?'#e8d8b0':'#454b56',hel=flash?'#fff':'#3e4450';
  const tt=e.t||0;
  if(e.type==='inf'||e.type==='run'){const k=s*1.05,step=Math.sin(tt*(e.type==='run'?16:9))*2.4;
    c.fillStyle=dark;c.fillRect(-3*k,-9*k,2.4*k,9*k+step*k*.3);c.fillRect(.6*k,-9*k,2.4*k,9*k-step*k*.3);
    c.fillStyle=body;rr(c,-4.2*k,-19*k,8.4*k,11*k,2*k);c.fill();c.fillStyle='#c9a882';c.beginPath();c.arc(0,-21.5*k,2.8*k,0,TAU);c.fill();
    c.fillStyle=hel;c.beginPath();c.ellipse(0,-23*k,4*k,2.6*k,0,Math.PI,TAU);c.fill();c.fillRect(-4.4*k,-23.4*k,8.8*k,1.2*k);
    c.strokeStyle='#2a2a2a';c.lineWidth=1.3*k;c.beginPath();c.moveTo(-3*k,-12*k);c.lineTo(3.5*k,-17*k);c.stroke();
    if(e.st==='atk'){c.fillStyle='rgba(255,200,90,.9)';if((tt*14|0)%3===0){c.beginPath();c.arc(3.8*k,-17.5*k,2*k,0,TAU);c.fill()}}}
  else if(e.type==='bike'){const k=s;c.fillStyle='#222';c.fillRect(-9*k,-6*k,3*k,6*k);c.fillRect(6*k,-6*k,3*k,6*k);c.fillStyle=dark;rr(c,-11*k,-12*k,22*k,8*k,2*k);c.fill();c.fillStyle=body;rr(c,-9*k,-22*k,8*k,11*k,2*k);c.fill();rr(c,2*k,-19*k,8*k,8*k,2*k);c.fill();c.fillStyle=hel;c.beginPath();c.arc(-5*k,-24*k,3.2*k,Math.PI,TAU);c.fill();c.beginPath();c.arc(6*k,-21*k,3.2*k,Math.PI,TAU);c.fill();c.fillStyle='#ffe8a0';c.beginPath();c.arc(0,-9*k,1.6*k,0,TAU);c.fill()}
  else if(e.type==='truck'){const k=s;c.fillStyle='#1d1d1d';c.fillRect(-15*k,-6*k,6*k,6*k);c.fillRect(9*k,-6*k,6*k,6*k);c.fillStyle=flash?'#fff':'#5a6150';rr(c,-16*k,-30*k,32*k,18*k,2*k);c.fill();c.fillStyle=flash?'#fff':'#4a5142';rr(c,-14*k,-16*k,28*k,12*k,2*k);c.fill();c.fillStyle='#9ab0c0';c.fillRect(-11*k,-14*k,22*k,5*k);c.fillStyle='#ffe8a0';c.fillRect(-13*k,-7*k,3*k,2*k);c.fillRect(10*k,-7*k,3*k,2*k)}
  else if(e.type==='apc'){const k=s;c.fillStyle='#1d1d1d';for(const xx of[-14,-6,6,14])c.fillRect((xx-2.5)*k,-6*k,5*k,6*k);c.fillStyle=flash?'#fff':'#5c6468';c.beginPath();c.moveTo(-17*k,-5*k);c.lineTo(17*k,-5*k);c.lineTo(14*k,-22*k);c.lineTo(-14*k,-22*k);c.closePath();c.fill();c.fillStyle=dark;c.fillRect(-6*k,-28*k,12*k,7*k);c.fillStyle='#222';c.fillRect(-1*k,-27*k,2*k,10*k);c.fillStyle='#1a1a1a';c.fillRect(-9*k,-16*k,18*k,3*k)}
  else{const big=e.type==='heavy',k=s*(big?1.35:1);c.fillStyle='#232323';c.fillRect(-22*k,-9*k,10*k,9*k);c.fillRect(12*k,-9*k,10*k,9*k);c.fillStyle=flash?'#fff':big?'#4e5246':'#5f6656';rr(c,-20*k,-20*k,40*k,13*k,2*k);c.fill();
    c.fillStyle=flash?'#eee':big?'#3f4339':'#4e5547';c.beginPath();c.ellipse(0,-23*k,12*k,8*k,0,0,TAU);c.fill();c.fillStyle='#222';c.beginPath();c.ellipse(0,-17*k,3*k,3*k,0,0,TAU);c.fill();c.fillRect(-1.6*k,-19*k,3.2*k,9*k);
    if(big){c.strokeStyle='rgba(255,255,255,.15)';c.lineWidth=k;c.strokeRect(-18*k,-19*k,36*k,10*k)}
    c.fillStyle='rgba(255,255,255,.08)';c.fillRect(-18*k,-20*k,36*k,3*k)}
  c.restore();
  if(!dead&&e.max>4&&e.hp<e.max){const w=Math.max(18,e.r*2*s),y=p.y-(e.r*2.2+12)*s;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(p.x-w/2-1,y-1,w+2,5);c.fillStyle=e.arm>0?'#e0a040':'#d05040';c.fillRect(p.x-w/2,y,w*e.hp/e.max,3);
    if(e.arm>=1){c.font=`700 ${Math.max(9,9*s)}px "Zen Kaku Gothic New"`;c.fillStyle='#ffd890';c.textAlign='center';c.fillText('装甲'+Math.round(e.arm),p.x,y-4)}}}
function drawCorpse(c,o){const p=P(o.x,o.y),s=p.s*1.3,a=clamp(1-(o.t-(o.big?10:5))/3,0,1)*.85;c.save();c.globalAlpha=a;c.translate(p.x,p.y);
  if(o.big){c.fillStyle='#22201a';c.beginPath();c.ellipse(0,-4*s,18*s,8*s,0,0,TAU);c.fill();c.fillStyle='#14120e';c.fillRect(-12*s,-12*s,24*s,8*s);if(o.t<6){c.fillStyle=`rgba(255,${140+Math.sin(o.t*20)*60|0},40,${.6*(1-o.t/6)})`;c.beginPath();c.arc(Math.sin(o.t*7)*3*s,-14*s,4*s,0,TAU);c.fill()}}
  else{c.fillStyle='#4a4f58';c.rotate(o.ph>Math.PI?.9:-.9);rr(c,-4*s,-14*s,8*s,12*s,2*s);c.fill();c.fillStyle='#3e4450';c.beginPath();c.arc(0,-16*s,3*s,0,TAU);c.fill()}
  c.restore()}
// ============ 機関銃 ============
function drawGun(c){const p=P(GUNX,GUNY),s=p.s*1.15;c.save();c.translate(p.x,p.y);
  // 銃座の砂嚢
  for(let i=-2;i<=2;i++){c.fillStyle='#8f8156';c.beginPath();c.ellipse(i*13*s,8*s,9*s,5*s,0,0,TAU);c.fill();c.strokeStyle='rgba(40,34,20,.5)';c.lineWidth=1;c.stroke()}
  c.fillStyle='#2b2d22';c.beginPath();c.ellipse(0,-2*s,12*s,6*s,0,0,TAU);c.fill();
  const a=gun.a,rec=gun.recoil*4*s;c.rotate(a+Math.PI/2);
  c.fillStyle='#3a3d2e';rr(c,-7*s,-8*s+rec,14*s,22*s,3*s);c.fill();c.fillStyle='#55593f';c.fillRect(-5*s,-6*s+rec,10*s,6*s);
  c.fillStyle='#1c1d16';c.fillRect(-2.4*s,-38*s+rec,4.8*s,32*s);c.fillStyle='#2e3024';for(let i=0;i<5;i++)c.fillRect(-3.4*s,(-34+i*5)*s+rec,6.8*s,2*s);
  c.fillStyle='#3a3d2e';c.fillRect(-8*s,-12*s+rec,16*s,4*s);
  if(gun.flash>0&&belt.length){const lv=belt[0]?belt[0].lv:1,f=(1+lv*.12)*s;c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,210,120,.95)';c.beginPath();c.moveTo(0,-38*s+rec);c.lineTo(-5*f,-10*f-38*s+rec);c.lineTo(0,-26*f-38*s+rec);c.lineTo(5*f,-10*f-38*s+rec);c.closePath();c.fill();c.fillStyle='rgba(255,140,40,.6)';c.beginPath();c.arc(0,-42*s+rec,9*f,0,TAU);c.fill()}
  c.restore();
  // 射手
  c.save();c.translate(p.x,p.y);c.fillStyle='#5b6b3a';rr(c,-6*s,4*s,12*s,12*s,3*s);c.fill();c.fillStyle='#4a5730';c.beginPath();c.ellipse(0,6*s,6.5*s,4.5*s,0,0,TAU);c.fill();c.restore()}
// ============ 描画 ============
let drag=null,hover=-1;
function render(){if(bgDirty)drawBG();g.setTransform(1,0,0,1,0,0);g.drawImage(bgc,0,0);g.setTransform(DPR,0,0,DPR,0,0);
  const sx=(R()-.5)*shake,sy=(R()-.5)*shake;g.save();g.beginPath();g.rect(FR.x,FR.y,FR.w,FR.h);g.clip();g.translate(sx,sy);
  for(const o of corpses)drawCorpse(g,o);
  // 奥から手前へ
  const list=enemies.slice().sort((a,b)=>a.y-b.y);for(const e of list)drawEnemy(g,e);
  // 砲弾
  for(const s of shells){const k=s.t/s.dur,x=lerp(s.x,s.tx,k),y=lerp(s.y,s.ty,k),p=P(x,y);const z=Math.sin(k*Math.PI)*120*p.s;g.fillStyle='#222';g.beginPath();g.arc(p.x,p.y-z,3.2*p.s,0,TAU);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(p.x,p.y,3*p.s,1.2*p.s,0,0,TAU);g.fill()}
  if(mortar.pend>0){const p=P(mortar.x,mortar.y);g.strokeStyle=`rgba(255,80,40,${.5+.5*Math.sin(T*30)})`;g.lineWidth=2;g.beginPath();g.ellipse(p.x,p.y,60*p.s,22*p.s,0,0,TAU);g.stroke()}
  // 弾
  g.globalCompositeOperation='lighter';g.lineCap='round';
  for(const b of bullets){const a=P(b.px-b.vx*.012,b.py-b.vy*.012),z=P(b.x,b.y);const w=(1.4+b.lv*.55)*z.s;const col=b.lv>=8?'255,240,170':b.lv>=5?'255,150,70':'255,215,120';
    g.strokeStyle=`rgba(${col},.35)`;g.lineWidth=w*3;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(z.x,z.y);g.stroke();g.strokeStyle=`rgba(${col},1)`;g.lineWidth=w;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(z.x,z.y);g.stroke()}
  for(const f of fx){const p=P(f.x,f.y),k=f.t/f.life;
    if(f.k==='spark'||f.k==='ping'){g.fillStyle=f.k==='ping'?`rgba(200,220,255,${1-k})`:`rgba(255,200,110,${1-k})`;const r=(2+f.lv*.6)*p.s*(1+k*2);g.beginPath();g.arc(p.x,p.y-8*p.s,r,0,TAU);g.fill();if(f.k==='ping'){g.strokeStyle=`rgba(220,235,255,${1-k})`;g.lineWidth=1;g.beginPath();g.moveTo(p.x,p.y-8*p.s);g.lineTo(p.x+(R()-.5)*20*p.s,p.y-(8+R()*14)*p.s);g.stroke()}}
    else if(f.k==='pop'){g.fillStyle=`rgba(255,150,60,${.6*(1-k)})`;g.beginPath();g.ellipse(p.x,p.y-6*p.s,f.r*p.s*(.5+k),f.r*.45*p.s*(.5+k),0,0,TAU);g.fill()}
    else if(f.k==='boom'){const r=f.r*p.s*(.4+k*1.2);g.fillStyle=`rgba(255,${200-k*150|0},80,${.9*(1-k)})`;g.beginPath();g.arc(p.x,p.y-r*.4,r,0,TAU);g.fill();g.fillStyle=`rgba(255,250,210,${.8*(1-k*2)})`;g.beginPath();g.arc(p.x,p.y-r*.4,r*.5,0,TAU);g.fill()}
    else if(f.k==='mflash'){g.fillStyle=`rgba(255,210,120,${1-k})`;g.beginPath();g.arc(p.x,p.y-(f.big?14:8)*p.s,(f.big?7:3)*p.s,0,TAU);g.fill()}}
  g.globalCompositeOperation='source-over';
  for(const f of fx){const p=P(f.x,f.y),k=f.t/f.life;
    if(f.k==='smoke'){g.fillStyle=`rgba(40,38,34,${.32*(1-k)})`;g.beginPath();g.arc(p.x,p.y-(10+k*40)*p.s,f.r*p.s*(.6+k),0,TAU);g.fill()}
    else if(f.k==='deb'){g.fillStyle='#2a2620';g.fillRect(p.x-1.5*p.s,p.y-f.z*p.s*.6-1.5*p.s,3*p.s,3*p.s)}
    else if(f.k==='case'){g.fillStyle=f.lv>=8?'#fff0a0':'#e0b050';g.save();g.translate(p.x,p.y-f.z*p.s*.6);g.rotate(f.t*20);g.fillRect(-1.2*p.s-f.lv*.1,-3*p.s,2.4*p.s+f.lv*.2,6*p.s);g.restore()}}
  drawGun(g);
  for(const f of floats){const p=P(f.x,f.y);g.font=`800 ${13}px "Shippori Mincho B1"`;g.textAlign='center';g.fillStyle=`rgba(255,226,140,${1-f.t})`;g.fillText('¥'+f.s.slice(1),p.x,p.y-30*p.s-f.t*24)}
  g.restore();
  // 弾帯から銃へ伸びる帯
  drawFeed(g);drawDepot(g);
  // 波の帯
  if(state==='play'&&spawnQ.length+enemies.length>0){const tot=Math.max(1,waveTotal),left=spawnQ.length+enemies.length;const w=Math.min(FR.w*.5,240),x=FR.x+(FR.w-w)/2,y=FR.y+FR.h-12;g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x-1,y-1,w+2,6);g.fillStyle='#c9b27a';g.fillRect(x,y,w*(1-left/tot),4)}
  if(banner.a>0){const a=clamp(banner.a,0,1);const el=$('ban');el.style.opacity=a;el.style.top=(FR.y+FR.h*.3)+'px';el.style.width=FR.w+'px';if(el.dataset.k!==banner.t+banner.s){el.dataset.k=banner.t+banner.s;el.innerHTML=banner.t+(banner.s?`<small>${banner.s}</small>`:'')}}else $('ban').style.opacity=0}
let waveTotal=1;
function drawFeed(c){if(!beltR.length)return;const b0=beltR[0];const gp=P(GUNX,GUNY);let x0=b0.x+b0.w/2,y0=PORT?b0.y:b0.y+b0.h/2;
  c.strokeStyle='#8a7038';c.lineWidth=5;c.setLineDash([3,3]);c.lineDashOffset=-(T*60%6);c.beginPath();c.moveTo(x0,y0);
  if(PORT)c.bezierCurveTo(x0,y0-30,gp.x+20,gp.y+40,gp.x+8,gp.y+10);else c.bezierCurveTo(x0-60,y0,gp.x+80,gp.y+20,gp.x+10,gp.y+8);c.stroke();c.setLineDash([])}
function drawDepot(c){// 弾帯
  for(let i=0;i<beltR.length;i++){const r=beltR[i],b=belt[i];c.strokeStyle=i===0?'rgba(224,172,70,.6)':'rgba(224,172,70,.18)';c.lineWidth=1.5;rr(c,r.x,r.y,r.w,r.h,6);c.stroke();
    if(b){drawBox(c,r.x,r.y,r.w,b.lv);if(i===0){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(r.x+3,r.y+r.h-7,r.w-6,5);c.fillStyle='#ffd070';c.fillRect(r.x+3,r.y+r.h-7,(r.w-6)*b.n/ROUNDS,5)}}}
  if(beltR.length){const r0=beltR[0];c.font='700 11px "Zen Kaku Gothic New"';c.textAlign='center';c.fillStyle=belt.length?'#ffd070':(R()<.5&&state==='play'?'#ff6a4a':'#a05040');c.fillText(belt.length?'装填中':'弾切れ',r0.x+r0.w/2,r0.y+r0.h+12)}
  // 棚
  const n=nslots();for(let i=0;i<n;i++){const r=cells[i];if(!r)continue;if(drag&&drag.i===i)continue;const lift=hover===i?3:0;drawBox(c,r.x+3,r.y+3,r.w-6,slots[i],1,lift);
    if(drag&&slots[i]&&slots[i]===slots[drag.i]&&i!==drag.i){c.strokeStyle=`rgba(255,220,120,${.6+.4*Math.sin(T*10)})`;c.lineWidth=3;rr(c,r.x+1,r.y+1,r.w-2,r.h-2,9);c.stroke()}}
  // 合体の光
  for(const m of mergeFxs){const r=cells[m.i];if(!r)continue;const k=m.t;c.strokeStyle=`rgba(255,230,140,${1-k})`;c.lineWidth=3;rr(c,r.x-k*10,r.y-k*10,r.w+k*20,r.h+k*20,10);c.stroke()}
  // 飛ぶ箱
  for(const f of flyBoxes){if(f.to!=='belt')continue;const a=cells[f.from],z=beltR[Math.min(belt.length,beltR.length)-1]||beltR[0];if(!a||!z)continue;const k=f.t;drawBox(c,lerp(a.x,z.x,k),lerp(a.y,z.y,k)-Math.sin(k*Math.PI)*30,lerp(a.w,z.w,k),f.lv,1-k*.5)}
  // ボタン
  const bc=boxCost(),can=money>=bc&&slots.slice(0,n).some(v=>!v);button(c,btn.buy,'補給',`¥${fmtN(bc)}`,can,'#7a8a44');
  const mr=up.mortar?mortar.cd>0?1-mortar.cd/mortarMax():1:0;button(c,btn.mor,'砲撃',up.mortar?(mortar.cd>0?Math.ceil(mortar.cd)+'秒':'撃てる'):'未配備',up.mortar&&mortar.cd<=0&&state==='play','#a8452f',mr);
  button(c,btn.spd,speedX>1?'×2':'×1','速さ',true,'#3c4a5a');
  if(drag){const r=cells[drag.i];drawBox(c,drag.x-r.w/2,drag.y-r.h/2,r.w-6,slots[drag.i],.92,6)}}
function button(c,b,t,s,on,col,prog=1){if(!b)return;c.save();c.globalAlpha=on?1:.45;rr(c,b.x,b.y,b.w,b.h,10);c.fillStyle=shade(col,.55);c.fill();
  if(prog<1){c.save();c.clip();c.fillStyle=shade(col,.9);c.fillRect(b.x,b.y+b.h*(1-prog),b.w,b.h*prog);c.restore()}else if(on){const gr=c.createLinearGradient(0,b.y,0,b.y+b.h);gr.addColorStop(0,shade(col,1.15));gr.addColorStop(1,shade(col,.7));c.fillStyle=gr;rr(c,b.x,b.y,b.w,b.h,10);c.fill()}
  c.strokeStyle='rgba(255,220,150,.45)';c.lineWidth=1.5;rr(c,b.x,b.y,b.w,b.h,10);c.stroke();
  c.fillStyle='#fff5dc';c.textAlign='center';c.textBaseline='middle';c.font=`800 ${Math.min(20,b.h*.36)}px "Shippori Mincho B1"`;c.fillText(t,b.x+b.w/2,b.y+b.h*.38);c.font=`700 ${Math.min(13,b.h*.24)}px "Zen Kaku Gothic New"`;c.fillStyle='#ffe2a0';c.fillText(s,b.x+b.w/2,b.y+b.h*.72);c.restore()}
let mergeFxs=[];mergeFx=i=>{mergeFxs.push({i,t:0})};
// 遊び方の段々
function drawLadder(cn){const w=Math.min(560,cn.parentElement.clientWidth||560),n=6,s=Math.min(64,(w-10)/n-10),h=s+30;cn.width=w*DPR;cn.height=h*DPR;cn.style.width=w+'px';cn.style.height=h+'px';const c=cn.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);
  const gap=(w-n*s)/(n-1+.0001);for(let i=0;i<n;i++){const x=i*(s+gap);drawBox(c,x,4,s,i+1);c.fillStyle='#bdb28e';c.font='700 11px "Zen Kaku Gothic New"';c.textAlign='center';c.fillText('威力 '+DMG[i],x+s/2,s+22);if(i<n-1){c.fillStyle='#e0ac46';c.font='800 10px "Zen Kaku Gothic New"';c.fillText('2つで',x+s+gap/2,s*.38);c.font='800 14px "Shippori Mincho B1"';c.fillText('→',x+s+gap/2,s*.62)}}}
