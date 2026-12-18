// ============ 配置 ============
let CS=50,X0=0,Y0=0,VIEW=12;
function layout(){CS=Math.min((W-20)/COLS,H/11.2,78);X0=Math.round((W-CS*COLS)/2);Y0=Math.max(56,H*.06);VIEW=(H-Y0)/CS;bgDirty=true}
let bgDirty=true;const side=document.createElement('canvas');
// 外壁（左右）は縦に繰り返す模様を一枚に描いておく
function drawSide(){const h=Math.ceil(CS*4);side.width=Math.ceil(Math.max(1,X0)*DPR);side.height=Math.ceil(h*DPR);const b=side.getContext('2d');b.setTransform(DPR,0,0,DPR,0,0);
  b.fillStyle='#1a1210';b.fillRect(0,0,X0,h);const bw=CS*.9,bh=CS*.5;
  for(let y=0,i=0;y<h;y+=bh,i++)for(let x=(i%2?-bw/2:0);x<X0;x+=bw){b.fillStyle=`rgb(${44+((x*7+y*3)%13)},${36+((x*5)%9)},${32})`;b.fillRect(x+1,y+1,bw-2,bh-2)}
  bgDirty=false}
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const SX=x=>X0+x*CS,SY=y=>Y0+(y-camY)*CS;
// ============ 部品の絵 ============
function drawCell(c,t,x,y,s,cl){const r=s*.08;
  if(t===1){const gr=c.createLinearGradient(0,y,0,y+s);gr.addColorStop(0,'#9a6634');gr.addColorStop(1,'#6a4220');c.fillStyle=gr;c.fillRect(x+1,y+1,s-2,s-2);
    c.strokeStyle='rgba(40,20,8,.5)';c.lineWidth=1;for(let i=1;i<3;i++){c.beginPath();c.moveTo(x+2,y+s*i/3);c.lineTo(x+s-2,y+s*i/3);c.stroke()}
    c.strokeStyle='rgba(255,200,140,.15)';c.beginPath();c.moveTo(x+s*.2,y+s*.15);c.quadraticCurveTo(x+s*.5,y+s*.25,x+s*.8,y+s*.12);c.stroke();
    c.fillStyle='#2a1a0c';c.beginPath();c.arc(x+s*.15,y+s*.5,s*.03,0,TAU);c.arc(x+s*.85,y+s*.5,s*.03,0,TAU);c.fill()}
  else if(t===2){c.fillStyle='#6e6a66';c.fillRect(x+1,y+1,s-2,s-2);c.fillStyle='#8a8580';c.fillRect(x+2,y+2,s*.48-2,s*.48-2);c.fillRect(x+s*.52,y+2,s*.48-3,s*.48-2);c.fillRect(x+2,y+s*.52,s*.3,s*.48-3);c.fillRect(x+s*.34,y+s*.52,s*.66-3,s*.48-3);
    c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x+2,y+2,s-4,s*.08);if(cl&&cl.hp<2){c.strokeStyle='#2a2826';c.lineWidth=2;c.beginPath();c.moveTo(x+s*.3,y+s*.1);c.lineTo(x+s*.45,y+s*.45);c.lineTo(x+s*.35,y+s*.7);c.moveTo(x+s*.45,y+s*.45);c.lineTo(x+s*.75,y+s*.6);c.stroke()}}
  else if(t===3){const gr=c.createLinearGradient(0,y,0,y+s);gr.addColorStop(0,'#3e4044');gr.addColorStop(1,'#1e2024');c.fillStyle=gr;c.fillRect(x+1,y+1,s-2,s-2);c.strokeStyle='#55585e';c.lineWidth=2;c.strokeRect(x+3,y+3,s-6,s-6);
    c.fillStyle='#777b82';for(const [a,b] of[[.18,.18],[.82,.18],[.18,.82],[.82,.82]]){c.beginPath();c.arc(x+s*a,y+s*b,s*.05,0,TAU);c.fill()}}
  else if(t===4){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+s/2,y+s*.94,s*.42,s*.08,0,0,TAU);c.fill();const gr=c.createRadialGradient(x+s*.38,y+s*.35,s*.05,x+s/2,y+s/2,s*.5);gr.addColorStop(0,'#9a928a');gr.addColorStop(1,'#4a443e');c.fillStyle=gr;c.beginPath();c.moveTo(x+s*.1,y+s*.6);c.quadraticCurveTo(x+s*.05,y+s*.15,x+s*.45,y+s*.08);c.quadraticCurveTo(x+s*.92,y+s*.12,x+s*.92,y+s*.55);c.quadraticCurveTo(x+s*.9,y+s*.96,x+s*.5,y+s*.96);c.quadraticCurveTo(x+s*.12,y+s*.95,x+s*.1,y+s*.6);c.fill()}
  else if(t===5){const lit=cl&&cl.lit;c.fillStyle=lit&&(T*12|0)%2?'#ff8040':'#9a2418';rr(c,x+s*.12,y+s*.06,s*.76,s*.9,s*.18);c.fill();c.fillStyle='#3a1a10';c.fillRect(x+s*.12,y+s*.24,s*.76,s*.06);c.fillRect(x+s*.12,y+s*.72,s*.76,s*.06);
    c.fillStyle='#ffe0a0';c.font=`800 ${s*.34}px "Shippori Mincho B1"`;c.textAlign='center';c.textBaseline='middle';c.fillText('火',x+s/2,y+s*.52)}}
function drawItem(c,it,x,y,s){const b=Math.sin(T*4+x)*s*.05;
  if(it==='koban'){c.fillStyle='rgba(255,210,80,.25)';c.beginPath();c.arc(x+s/2,y+s*.55+b,s*.32,0,TAU);c.fill();c.fillStyle='#f0c050';c.beginPath();c.ellipse(x+s/2,y+s*.55+b,s*.17,s*.25,0,0,TAU);c.fill();c.strokeStyle='#a07820';c.lineWidth=1.5;c.stroke();c.fillStyle='#a07820';c.fillRect(x+s*.47,y+s*.42+b,s*.06,s*.26)}
  else if(it==='onigiri'){c.fillStyle='#f4f0e8';c.beginPath();c.moveTo(x+s/2,y+s*.3+b);c.quadraticCurveTo(x+s*.78,y+s*.62+b,x+s*.74,y+s*.78+b);c.lineTo(x+s*.26,y+s*.78+b);c.quadraticCurveTo(x+s*.22,y+s*.62+b,x+s/2,y+s*.3+b);c.fill();c.fillStyle='#1e2a1e';c.fillRect(x+s*.38,y+s*.6+b,s*.24,s*.18)}
  else{c.fillStyle='rgba(140,220,255,.25)';c.beginPath();c.arc(x+s/2,y+s*.55+b,s*.34,0,TAU);c.fill();c.fillStyle='#e8dcc0';c.fillRect(x+s*.28,y+s*.38+b,s*.44,s*.34);c.fillStyle='#7a2a1a';c.fillRect(x+s*.24,y+s*.36+b,s*.06,s*.38);c.fillRect(x+s*.7,y+s*.36+b,s*.06,s*.38);c.fillStyle='#1a1a1a';c.font=`800 ${s*.2}px "Shippori Mincho B1"`;c.textAlign='center';c.textBaseline='middle';c.fillText('巻',x+s/2,y+s*.56+b)}}
function drawEnemy(c,e,x,y,s,dead){const k=s/50,d=e.dir,fl=e.hitT>0;c.save();c.translate(x+s/2,y+s);if(dead){c.globalAlpha=1-e.t/.6;c.rotate(d*.9*(e.t/.6));}c.scale(d,1);
  if(e.k==='nezumi'){c.fillStyle=fl?'#fff':'#7a706a';c.beginPath();c.ellipse(0,-9*k,14*k,8*k,0,0,TAU);c.fill();c.beginPath();c.ellipse(12*k,-12*k,7*k,6*k,0,0,TAU);c.fill();c.fillStyle='#d8a0a0';c.beginPath();c.arc(9*k,-18*k,4*k,0,TAU);c.fill();c.fillStyle='#000';c.beginPath();c.arc(15*k,-13*k,1.6*k,0,TAU);c.fill();c.strokeStyle='#7a706a';c.lineWidth=2*k;c.beginPath();c.moveTo(-13*k,-8*k);c.quadraticCurveTo(-24*k,-4*k,-26*k,-14*k);c.stroke();c.restore();return}
  const step=Math.sin((e.t||0)*9)*3*k;
  c.fillStyle='#2a2420';c.fillRect(-7*k,-14*k,5*k,14*k+step*.3);c.fillRect(2*k,-14*k,5*k,14*k-step*.3);
  c.fillStyle=fl?'#fff':'#4a3c30';rr(c,-10*k,-34*k,20*k,22*k,4*k);c.fill();c.fillStyle=fl?'#fff':'#8a2a20';c.fillRect(-10*k,-30*k,20*k,6*k);
  c.fillStyle='#d8b088';c.beginPath();c.arc(0,-39*k,6*k,0,TAU);c.fill();c.fillStyle='#000';c.fillRect(2*k,-41*k,2*k,2*k);
  c.fillStyle='#2a2420';c.beginPath();c.moveTo(-14*k,-41*k);c.lineTo(0,-51*k);c.lineTo(14*k,-41*k);c.closePath();c.fill();
  if(e.k==='ashi'){c.strokeStyle='#5a4a30';c.lineWidth=2.5*k;c.beginPath();c.moveTo(-4*k,-12*k);c.lineTo(14*k,-56*k);c.stroke();c.fillStyle='#ccc';c.beginPath();c.moveTo(14*k,-56*k);c.lineTo(11*k,-48*k);c.lineTo(17*k,-50*k);c.fill()}
  if(e.k==='tate'){c.fillStyle=fl?'#fff':'#6a4a28';rr(c,8*k,-40*k,8*k,36*k,2*k);c.fill();c.strokeStyle='#2a1a0c';c.lineWidth=1.5*k;c.strokeRect(9*k,-36*k,6*k,28*k);c.fillStyle='#d0a040';c.beginPath();c.arc(12*k,-22*k,2.5*k,0,TAU);c.fill()}
  if(e.k==='yumi'){c.strokeStyle='#4a2a10';c.lineWidth=2.5*k;c.beginPath();c.arc(8*k,-28*k,14*k,-1.3,1.3);c.stroke();c.strokeStyle='#ddd';c.lineWidth=1;c.beginPath();c.moveTo(8*k+Math.cos(-1.3)*14*k,-28*k+Math.sin(-1.3)*14*k);c.lineTo(8*k+Math.cos(1.3)*14*k,-28*k+Math.sin(1.3)*14*k);c.stroke();
    if(e.warn>0){c.fillStyle=`rgba(255,80,40,${.5+.5*Math.sin(T*30)})`;c.font=`800 ${18*k}px "Shippori Mincho B1"`;c.textAlign='center';c.scale(d,1);c.fillText('！',0,-58*k)}}
  c.restore();if(e.wind&&!dead){c.fillStyle=`rgba(255,80,40,${.6+.4*Math.sin(T*30)})`;c.font=`800 ${s*.4}px "Shippori Mincho B1"`;c.textAlign='center';c.textBaseline='middle';c.fillText('！',x+s/2,y-s*.15)}}
function drawPlayer(c){const s=CS,k=s/50,x=SX(pl.ax)+s/2,y=SY(pl.ay)+s;if(pl.inv>0&&(T*14|0)%2&&state==='play')return;
  const sq=pl.land>0?1-pl.land*1.5:1,f=pl.face;c.save();c.translate(x,y);c.scale(f*(2-sq)*.5+f*.5,sq);
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,0,13*k,3*k,0,0,TAU);c.fill();
  c.fillStyle='#141c30';c.fillRect(-6*k,-14*k,5*k,14*k);c.fillRect(1*k,-14*k,5*k,14*k);
  c.fillStyle=pl.hurtT>0?'#fff':'#1e2a4a';rr(c,-9*k,-33*k,18*k,21*k,5*k);c.fill();
  c.fillStyle='#d03020';c.fillRect(-9*k,-31*k,18*k,5*k);const wave=Math.sin(T*12)*3*k;c.beginPath();c.moveTo(-8*k,-30*k);c.quadraticCurveTo(-18*k,-30*k+wave,-24*k,-26*k-wave);c.lineTo(-22*k,-23*k);c.quadraticCurveTo(-16*k,-27*k,-8*k,-26*k);c.fill();
  c.fillStyle='#1e2a4a';c.beginPath();c.arc(0,-40*k,8*k,0,TAU);c.fill();c.fillStyle='#e8c8a0';c.fillRect(-1*k,-43*k,8*k,5*k);c.fillStyle='#000';c.fillRect(3*k,-42*k,2*k,2*k);
  // 木槌
  const sw=pl.sw>0?pl.sw/.16:0;let ang=-0.6;if(sw>0){ang=pl.swd==='D'?lerp(1.9,-1.4,sw):lerp(1.2,-1.6,sw)}
  c.save();c.translate(4*k,-24*k);c.rotate(ang);c.fillStyle='#6a4a28';c.fillRect(-1.5*k,-22*k,3*k,24*k);c.fillStyle=hammer>0?'#8ac8e8':'#8a5a2c';rr(c,-7*k,-30*k,14*k,10*k,2*k);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-7*k,-23*k,14*k,3*k);c.restore();
  c.restore();
  if(sw>.5){c.strokeStyle=`rgba(255,240,200,${(sw-.5)})`;c.lineWidth=3;c.beginPath();if(pl.swd==='D')c.arc(x,y-s*.3,s*.55,.3*Math.PI,.7*Math.PI);else c.arc(x,y-s*.5,s*.6,f>0?-.4:Math.PI-.4,f>0?.4:Math.PI+.4);c.stroke()}}
// ============ 描画 ============
function render(){g.setTransform(DPR,0,0,DPR,0,0);if(bgDirty)drawSide();
  const sx=(R()-.5)*shake,sy=(R()-.5)*shake;g.fillStyle='#0c0807';g.fillRect(0,0,W,H);g.save();g.translate(sx,sy);
  const r0=Math.floor(camY)-1,r1=Math.ceil(camY+VIEW)+1;
  // 外壁
  if(X0>2){const h=CS*4,off=((-camY*CS)%h+h)%h;for(let y=-h+off;y<H;y+=h){g.drawImage(side,0,y,X0,h);g.drawImage(side,X0+CS*COLS,y,X0,h)}}
  // 部屋の奥の壁
  for(let r=r0;r<=r1;r++){const y=SY(r);if(r%2===0||r<0){g.fillStyle=r<0?'#2a1812':'#2c1d14';g.fillRect(X0,y,CS*COLS,CS);
      // 障子と柱
      for(let x=0;x<COLS;x++){const px=SX(x);if((x+r)%3===1){g.fillStyle=`rgba(255,${190+20*Math.sin(T*3+x)|0},120,.16)`;g.fillRect(px+CS*.15,y+CS*.12,CS*.7,CS*.62);g.strokeStyle='rgba(30,16,10,.7)';g.lineWidth=1.5;g.strokeRect(px+CS*.15,y+CS*.12,CS*.7,CS*.62);g.beginPath();g.moveTo(px+CS*.5,y+CS*.12);g.lineTo(px+CS*.5,y+CS*.74);g.moveTo(px+CS*.15,y+CS*.43);g.lineTo(px+CS*.85,y+CS*.43);g.stroke()}
        if(x%3===0){g.fillStyle='#1a100a';g.fillRect(px-2,y,4,CS)}}
      if(r>0&&r%2===0){const f=r/2;if(f%5===0){g.fillStyle='rgba(240,192,80,.35)';g.font=`800 ${CS*.3}px "Shippori Mincho B1"`;g.textAlign='left';g.textBaseline='top';g.fillText(f+'階',X0+4,y+3)}}}
    else{g.fillStyle='#1a100a';g.fillRect(X0,y,CS*COLS,CS)}}
  // セル
  for(let r=Math.max(0,r0);r<=r1;r++){const a=row(r);const y=SY(r);for(let x=0;x<COLS;x++){const c=a[x];if(!c.t)continue;let ox=0;if(c.t===4&&c.wob)ox=Math.sin(T*50)*CS*.04;drawCell(g,c.t,SX(x)+ox,y,CS,c)}}
  for(const k of rocks)drawCell(g,4,SX(k.x),SY(k.ay),CS);
  for(const [k,it] of items){const [x,y]=k.split(',').map(Number);if(y<r0||y>r1)continue;drawItem(g,it,SX(x),SY(y),CS)}
  for(const e of enemies){if(e.ay<r0-1||e.ay>r1)continue;drawEnemy(g,e,SX(e.ax),SY(e.ay),CS)}
  for(const e of corpses)drawEnemy(g,e,SX(e.x),SY(e.y),CS,true);
  for(const a of arrows){const x=SX(a.x),y=SY(a.y)+CS*.55;g.strokeStyle='#d8c8a0';g.lineWidth=2;g.beginPath();g.moveTo(x-a.dir*CS*.4,y);g.lineTo(x,y);g.stroke();g.fillStyle='#ccc';g.beginPath();g.moveTo(x,y);g.lineTo(x-a.dir*6,y-3);g.lineTo(x-a.dir*6,y+3);g.fill()}
  if(state!=='title')drawPlayer(g);
  // 粒
  for(const p of parts){const x=SX(p.x),y=SY(p.y),k=1-p.t/p.life;if(p.glow){g.globalCompositeOperation='lighter'}g.globalAlpha=p.smoke?k*.5:k;g.fillStyle=p.c;const s=p.s*CS*(p.smoke?(2-k):1);if(p.smoke||p.glow){g.beginPath();g.arc(x,y,s,0,TAU);g.fill()}else g.fillRect(x-s/2,y-s/2,s,s);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  // 火
  drawFire(g);
  for(const f of floats){g.font=`800 ${Math.max(13,CS*.3)}px "Shippori Mincho B1"`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=f.c;g.globalAlpha=1-f.t/1.1;g.fillText(f.s,SX(f.x),SY(f.y)-f.t*CS*.8);g.globalAlpha=1}
  g.restore();
  // 迫る火の警告
  if(state==='play'){const gap=pl.y-fireY;if(gap<4){const a=clamp((4-gap)/4,0,1)*(.5+.2*Math.sin(T*8));const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);gr.addColorStop(0,'rgba(255,60,0,0)');gr.addColorStop(1,`rgba(255,60,0,${a})`);g.fillStyle=gr;g.fillRect(0,0,W,H)}}
  const el=$('ban');if(banner.a>0){el.style.opacity=clamp(banner.a,0,1);const k=banner.t+banner.s;if(el.dataset.k!==k){el.dataset.k=k;el.innerHTML=banner.t+(banner.s?`<small>${banner.s}</small>`:'')}}else el.style.opacity=0}
function drawFire(c){const fy=SY(fireY);if(fy<-CS)return;const x0=X0-4,w=CS*COLS+8;
  // 焼けた上の段
  let gr=c.createLinearGradient(0,Math.max(0,fy-CS*6),0,fy);gr.addColorStop(0,'rgba(20,4,0,.92)');gr.addColorStop(.6,'rgba(120,20,0,.75)');gr.addColorStop(1,'rgba(255,90,20,.65)');c.fillStyle=gr;c.fillRect(0,0,W,fy);
  c.globalCompositeOperation='lighter';
  for(let i=0;i<=24;i++){const x=x0-CS+i*(w+CS*2)/24;const h=CS*(.6+.5*Math.sin(T*7+i*1.7)+.3*Math.sin(T*13+i*.9));const gg=c.createLinearGradient(0,fy-h*.4,0,fy+h);gg.addColorStop(0,'rgba(255,90,20,.0)');gg.addColorStop(.3,'rgba(255,120,30,.55)');gg.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=gg;
    c.beginPath();c.moveTo(x-CS*.5,fy-h*.2);c.quadraticCurveTo(x,fy+h*1.1,x+CS*.5,fy-h*.2);c.fill()}
  c.globalCompositeOperation='source-over';
  if(R()<.7)parts.push({x:R()*COLS,y:fireY+R()*.5,vx:(R()-.5)*1.5,vy:-.5-R()*2,t:0,life:1+R(),c:R()<.5?'#ffb040':'#ff6020',s:.03+R()*.03,g:-1,glow:1})}
// タイトルの説明図
function drawDemo(cn){const w=Math.min(520,cn.parentElement.clientWidth||520),s=Math.min(56,w/9),h=s*2.6;cn.width=w*DPR;cn.height=h*DPR;cn.style.width=w+'px';cn.style.height=h+'px';const c=cn.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);
  const items=[[1,'木 一撃'],[2,'石 二撃'],[3,'鉄 割れない'],[5,'樽 爆ぜる'],[4,'岩 落ちる']];const gap=(w-items.length*s)/(items.length+1);
  items.forEach(([t,l],i)=>{const x=gap+i*(s+gap);drawCell(c,t,x,6,s,{hp:2});c.fillStyle='#c4ad8c';c.font='700 12px "Zen Kaku Gothic New"';c.textAlign='center';c.textBaseline='alphabetic';c.fillText(l,x+s/2,s+26)});
  const e={k:'tate',dir:-1,t:0,hitT:0};c.fillStyle='#c4ad8c';c.font='700 12px "Zen Kaku Gothic New"';c.textAlign='center';c.fillText('盾持ちは 正面から効かない → 上から踏む',w/2,h-6)}
