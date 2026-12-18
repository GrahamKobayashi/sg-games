// ============ 配置 ============
const hc=$('h'),hg=hc.getContext('2d');let Z=1;
function layout(){hc.width=cv.width;hc.height=cv.height;Z=Math.min(W,H)/390;mkOverlay();placeButtons()}
const mapc=document.createElement('canvas'),MS=.5;
const noiseC=document.createElement('canvas'),scanC=document.createElement('canvas');
function mkOverlay(){noiseC.width=noiseC.height=256;const n=noiseC.getContext('2d'),id=n.createImageData(256,256);for(let i=0;i<id.data.length;i+=4){const v=R()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}n.putImageData(id,0,0);
  scanC.width=4;scanC.height=4;const s=scanC.getContext('2d');s.fillStyle='rgba(0,0,0,.22)';s.fillRect(0,0,4,1)}
const gv=v=>{v=clamp(v|0,0,255);return`rgb(${v},${v},${v})`};
function genMap(){mapc.width=mapc.height=WS*MS;const m=mapc.getContext('2d');m.setTransform(MS,0,0,MS,0,0);const r=rng(seed+mi*13);
  m.fillStyle=gv(48);m.fillRect(0,0,WS,WS);
  for(let i=0;i<3000;i++){m.fillStyle=gv(38+r()*22);m.fillRect(r()*WS,r()*WS,4+r()*14,4+r()*14)}
  // 道
  m.fillStyle=gv(74);for(let k=0;k<=NB_;k++){m.fillRect(k*BLK-ROAD/2,0,ROAD,WS);m.fillRect(0,k*BLK-ROAD/2,WS,ROAD)}
  m.fillStyle=gv(92);for(let k=0;k<=NB_;k++)for(let p=0;p<WS;p+=40){m.fillRect(k*BLK-1,p,2,18);m.fillRect(p,k*BLK-1,18,2)}
  for(const b of blocks){m.fillStyle=gv(56);m.fillRect(b.x,b.y,b.s,b.s);
    if(b.kind==='bld'){for(const p of b.parts){m.fillStyle=gv(30);m.fillRect(p.x+5,p.y+5,p.w,p.h);m.fillStyle=gv(70+p.t*90);m.fillRect(p.x,p.y,p.w,p.h);m.strokeStyle=gv(50+p.t*60);m.lineWidth=3;m.strokeRect(p.x+3,p.y+3,p.w-6,p.h-6);
      for(const a of p.ac){m.fillStyle=gv(210);m.fillRect(a.x-4,a.y-4,8,8);m.fillStyle=gv(140);m.fillRect(a.x-7,a.y-7,14,2)}
      // 屋上の窓明かり（熱漏れ）
      if(r()<.5){m.fillStyle=gv(150);for(let i=0;i<4;i++)m.fillRect(p.x+p.w*r(),p.y+p.h*r(),6,3)}}}
    else if(b.kind==='park'){m.fillStyle=gv(42);m.fillRect(b.x+4,b.y+4,b.s-8,b.s-8);for(const t of b.trees){m.fillStyle=gv(30);m.beginPath();m.arc(t.x,t.y,t.r,0,TAU);m.fill();m.fillStyle=gv(36);m.beginPath();m.arc(t.x-2,t.y-2,t.r*.6,0,TAU);m.fill()}}
    else{m.fillStyle=gv(64);m.fillRect(b.x+4,b.y+4,b.s-8,b.s-8);for(const c of b.cars)car(m,c)}}
  for(const c of roads)car(m,c)}
function car(m,c){m.save();m.translate(c.x,c.y);m.rotate(c.a);m.fillStyle=gv(c.burn?250:58);m.fillRect(-9,-4.5,18,9);m.fillStyle=gv(c.burn?200:40);m.fillRect(-3,-4,8,8);if(c.hot){m.fillStyle=gv(190);m.fillRect(5,-3.5,4,7)}if(c.burn){m.fillStyle='rgba(255,255,255,.35)';m.beginPath();m.arc(0,0,16,0,TAU);m.fill()}m.restore()}
// 熱の光のスプライト
const glowC=document.createElement('canvas');{glowC.width=glowC.height=64;const c=glowC.getContext('2d'),gr=c.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.4,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,64,64)}
// ============ 変換 ============
const cosr=()=>Math.cos(rot),sinr=()=>Math.sin(rot);
function w2s(x,y){const dx=x-cam.x,dy=y-cam.y,c=cosr(),s=sinr();return{x:W/2+(dx*c-dy*s)*Z,y:H/2+(dx*s+dy*c)*Z}}
function s2w(sx,sy){const dx=(sx-W/2)/Z,dy=(sy-H/2)/Z,c=cosr(),s=sinr();return{x:cam.x+dx*c+dy*s,y:cam.y-dx*s+dy*c}}
// ============ 描画 ============
let aimS={x:0,y:0};
function render(){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='#202020';g.fillRect(0,0,W,H);
  if(state==='title'||!blocks.length){g.globalAlpha=.12;g.drawImage(noiseC,0,0,W,H);g.globalAlpha=1;hg.setTransform(1,0,0,1,0,0);hg.clearRect(0,0,hc.width,hc.height);return}
  const sx=(R()-.5)*shake,sy=(R()-.5)*shake;g.save();g.translate(W/2+sx,H/2+sy);g.rotate(rot);g.scale(Z,Z);g.translate(-cam.x,-cam.y);
  g.imageSmoothingEnabled=true;g.drawImage(mapc,0,0,WS,WS);
  // 焦げ跡（冷めていく）
  for(const s of scorch){const k=1-s.t/s.life;g.globalAlpha=k*.85;g.drawImage(glowC,s.x-s.r,s.y-s.r,s.r*2,s.r*2)}g.globalAlpha=1;
  for(const c of corpses){const k=1-c.t/30;g.fillStyle=gv(60+110*k*(c.hum?1:.8));g.beginPath();g.ellipse(c.x,c.y,c.r*1.2,c.r*.8,c.ph||0,0,TAU);g.fill()}
  // 屍
  for(const z of zs){const d=ZT[z.k],r=d.r*1.2;const v=z.k==='brute'?225:185;g.fillStyle=gv(v*z.hot+60);const a=z.tgt?Math.atan2(z.tgt.y-z.y,z.tgt.x-z.x):z.ph+z.t*.2;
    g.save();g.translate(z.x,z.y);g.rotate(a);g.beginPath();g.ellipse(0,0,r*.75,r*1.15,0,0,TAU);g.fill();g.fillStyle=gv(v*z.hot+90);g.beginPath();g.arc(r*.25,0,r*.5,0,TAU);g.fill();
    if(z.tgt){g.fillStyle=gv(v*z.hot+40);g.fillRect(r*.3,-r*.95,r*.9,r*.3);g.fillRect(r*.3,r*.65,r*.9,r*.3)}g.restore()}
  // 人
  for(const h of hum){if(h.hp<=0)continue;g.globalAlpha=.55;g.drawImage(glowC,h.x-14,h.y-14,28,28);g.globalAlpha=1;g.fillStyle='#fff';g.save();g.translate(h.x,h.y);g.rotate(h.dir||0);g.beginPath();g.ellipse(0,0,3.6,5.4,0,0,TAU);g.fill();if(h.sol){g.fillStyle=gv(220);g.fillRect(2,-.8,7,1.6)}g.restore();
    if(h.sol&&(T*2.5+h.id*.25)%1<.12){g.globalAlpha=.9;g.drawImage(glowC,h.x-10,h.y-10,20,20);g.globalAlpha=1}}
  // 曳光
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.2;for(const t of tracers){g.beginPath();g.moveTo(t.x,t.y);g.lineTo(lerp(t.x,t.x2,.8),lerp(t.y,t.y2,.8));g.stroke()}
  // ヘリ
  if(phase==='lz'&&heliT<8&&lz){const k=clamp(heliT/8,0,1),hx=lz.x+k*400,hy=lz.y-k*300;g.globalAlpha=.7;g.drawImage(glowC,hx-40,hy-40,80,80);g.globalAlpha=1;g.fillStyle=gv(235);g.save();g.translate(hx,hy);g.rotate(-.6);g.fillRect(-14,-5,28,10);g.fillRect(-30,-1.5,20,3);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.beginPath();g.arc(0,0,22,T*20,T*20+.6);g.stroke();g.beginPath();g.arc(0,0,22,T*20+Math.PI,T*20+Math.PI+.6);g.stroke();g.restore()}
  // 爆発
  for(const f of fx){const k=f.t/f.life;if(f.k==='boom'){g.globalAlpha=(1-k);g.drawImage(glowC,f.x-f.r*1.6,f.y-f.r*1.6,f.r*3.2,f.r*3.2);g.globalAlpha=(1-k)*.8;g.strokeStyle='#fff';g.lineWidth=f.r*.08+1;g.beginPath();g.arc(f.x,f.y,f.r*(.3+k*1.4),0,TAU);g.stroke();g.globalAlpha=1}
    else{g.fillStyle=gv(255-k*150);g.fillRect(f.x-1.5,f.y-1.5,3,3)}}
  g.restore();
  // 粒子ノイズと走査線
  g.globalAlpha=.1;const ox=R()*256|0,oy=R()*256|0;g.fillStyle=g.createPattern(noiseC,'repeat');g.save();g.translate(-ox,-oy);g.fillRect(ox,oy,W,H);g.restore();g.globalAlpha=1;
  g.fillStyle=g.createPattern(scanC,'repeat');g.fillRect(0,0,W,H);
  const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  if(flash>0){g.fillStyle=`rgba(255,255,255,${flash*.6})`;g.fillRect(0,0,W,H)}
  drawHUD()}
// ============ HUD ============
const HC='rgba(191,232,200,',mono=s=>`${s}px "Share Tech Mono",monospace`;
function drawHUD(){const c=hg;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,H);if(state==='title')return;
  const ax=aimS.x,ay=aimS.y,w=WEP[wsel];const warn=ffWarn;const col=warn?'rgba(255,90,60,':HC;c.strokeStyle=col+'.95)';c.lineWidth=1.5;
  // 照準
  if(wsel===0){const s=14;c.strokeRect(ax-s,ay-s,s*2,s*2);c.beginPath();c.moveTo(ax-40,ay);c.lineTo(ax-s-4,ay);c.moveTo(ax+s+4,ay);c.lineTo(ax+40,ay);c.moveTo(ax,ay-40);c.lineTo(ax,ay-s-4);c.moveTo(ax,ay+s+4);c.lineTo(ax,ay+40);c.stroke()}
  else if(wsel===1){c.beginPath();c.arc(ax,ay,w.r*Z,0,TAU);c.stroke();c.beginPath();c.moveTo(ax-6,ay);c.lineTo(ax+6,ay);c.moveTo(ax,ay-6);c.lineTo(ax,ay+6);c.stroke()}
  else{const s=w.r*Z;c.beginPath();for(const [dx,dy] of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.moveTo(ax+dx*s,ay+dy*s*.6);c.lineTo(ax+dx*s,ay+dy*s);c.lineTo(ax+dx*s*.6,ay+dy*s)}c.stroke();c.setLineDash([4,6]);c.beginPath();c.arc(ax,ay,s,0,TAU);c.stroke();c.setLineDash([]);c.beginPath();c.arc(ax,ay,3,0,TAU);c.stroke()}
  if(warn){c.fillStyle='rgba(255,90,60,.95)';c.font=mono(13);c.textAlign='center';c.fillText('味方 危険範囲',ax,ay+w.r*Z+22)}
  // 味方の印
  for(const h of hum){if(h.hp<=0)continue;const p=w2s(h.x,h.y);const on=p.x>0&&p.x<W&&p.y>0&&p.y<H;
    if(on){c.strokeStyle=h.sol?HC+'.9)':'rgba(255,200,90,.85)';c.lineWidth=1.2;c.beginPath();c.moveTo(p.x,p.y-11);c.lineTo(p.x+8,p.y);c.lineTo(p.x,p.y+11);c.lineTo(p.x-8,p.y);c.closePath();c.stroke()}}
  const L=leader();if(L){const p=w2s(L.x,L.y);if(p.x<0||p.x>W||p.y<0||p.y>H){const a=Math.atan2(p.y-H/2,p.x-W/2);const ex=clamp(W/2+Math.cos(a)*W,24,W-24),ey=clamp(H/2+Math.sin(a)*H,70,H-24);c.save();c.translate(ex,ey);c.rotate(a);c.fillStyle=HC+'.95)';c.beginPath();c.moveTo(12,0);c.lineTo(-8,-8);c.lineTo(-8,8);c.fill();c.restore();c.fillStyle=HC+'.95)';c.font=mono(12);c.textAlign='center';c.fillText('地上班',ex,ey+(ey>H/2?-14:22))}}
  // 目標の印
  const tgt=phase==='lz'||!objs.find(o=>!o.done)?lz:objs.find(o=>!o.done);if(tgt){const p=w2s(tgt.x,tgt.y);const on=p.x>0&&p.x<W&&p.y>0&&p.y<H;if(on){c.strokeStyle='rgba(255,176,64,.85)';c.setLineDash([5,5]);c.beginPath();c.arc(p.x,p.y,28,0,TAU);c.stroke();c.setLineDash([]);c.fillStyle='rgba(255,176,64,.95)';c.font=mono(12);c.textAlign='center';c.fillText(tgt===lz?'回収地点':'救出目標',p.x,p.y-34)}}
  // 左上: 作戦と目標
  c.textAlign='left';c.fillStyle=HC+'.95)';c.font=mono(14);const top=Math.max(12,0)+14;
  c.fillText(`${daily?'今日の作戦':'作戦'+(mi+1)}  ${M.n}`,14,top);c.font=mono(12);c.fillStyle=HC+'.75)';
  const st=phase==='move'?`移動中 → ${route[wpi]&&route[wpi].k==='lz'?'回収地点':'救出目標'}`:phase==='rescue'?`生存者を捜索中 ${Math.ceil(hold)}秒`:`ヘリ到着まで ${Math.max(0,Math.ceil(hold))}秒`;c.fillText(st,14,top+18);
  c.fillText(`撃破 ${mk}　救出 ${hum.filter(h=>!h.sol&&h.hp>0).length}　¥${money}`,14,top+34);
  // 班員
  let y=top+56;for(const h of hum){if(!h.sol)continue;c.fillStyle=h.hp>0?HC+'.9)':'rgba(255,90,60,.8)';c.font=mono(12);c.fillText(h.name,14,y);c.strokeStyle=HC+'.5)';c.strokeRect(60,y-9,70,8);if(h.hp>0){c.fillStyle=h.hp/h.max<.35?'rgba(255,90,60,.9)':HC+'.85)';c.fillRect(61,y-8,68*h.hp/h.max,6)}else{c.fillText('KIA',136,y)}y+=16}
  // 無線
  y+=8;for(const m of msgs){c.fillStyle=(m.w?'rgba(255,176,64,':HC)+clamp(2-m.t/3.5,0,1)+')';c.font=mono(12.5);wrapText(c,'» '+m.s,14,y,Math.min(W*.6,360),15);y+=m.s.length*12>Math.min(W*.6,360)?32:17}
  // 武器（右下 or 下中央）
  const wy=H-(TOUCH?270:24),wx=TOUCH?W-120:W-200;c.textAlign='left';c.font=mono(13);
  if(!TOUCH){for(let i=0;i<3;i++){const sel=i===wsel;c.fillStyle=sel?HC+'1)':HC+'.45)';c.fillText(`${i+1} ${WEP[i].n}`,wx,wy-58+i*18-36)}}
  // ゲージ
  const gx=TOUCH?W/2-80:wx,gy=TOUCH?H-28:wy;c.strokeStyle=HC+'.6)';c.strokeRect(gx,gy-10,160,10);
  if(wsel===0){c.fillStyle=over>0?'rgba(255,90,60,.9)':HC+'.85)';c.fillRect(gx+1,gy-9,158*heat,8);c.fillStyle=HC+'.9)';c.fillText(over>0?'過熱 冷却中':'25mm 熱',gx,gy-16)}
  else if(wsel===1){for(let i=0;i<clipMax();i++){c.fillStyle=i<clip?HC+'.9)':HC+'.15)';c.fillRect(gx+2+i*(156/clipMax()),gy-8,156/clipMax()-3,6)}c.fillStyle=HC+'.9)';c.fillText(rl[1]>0&&clip<=0?`40mm 装填中 ${rl[1].toFixed(1)}`:'40mm',gx,gy-16)}
  else{const k=rl[2]>0?1-rl[2]/rlTime():1;c.fillStyle=k>=1?HC+'.9)':'rgba(255,176,64,.8)';c.fillRect(gx+1,gy-9,158*k,8);c.fillStyle=HC+'.9)';c.fillText(k>=1?'105mm 撃てる':`105mm 装填 ${rl[2].toFixed(1)}`,gx,gy-16)}
  // 方位
  c.textAlign='center';c.font=mono(11);c.fillStyle=HC+'.6)';const deg=((-rot*180/Math.PI)%360+360)%360;c.fillText(`HDG ${deg.toFixed(0).padStart(3,'0')}  ALT 2000  ${WEP[wsel].n}  ${document.getElementById('c').classList.contains('bh')?'BHOT':'WHOT'}`,W/2,H-(TOUCH?8:8))}
function wrapText(c,s,x,y,mw,lh){let line='';for(const ch of s){if(c.measureText(line+ch).width>mw){c.fillText(line,x,y);line=ch;y+=lh}else line+=ch}c.fillText(line,x,y)}
