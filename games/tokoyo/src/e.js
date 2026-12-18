// ============ 描画 ============
let ZM=1,camX=CX*TS,camY=CY*TS,touchUI=false;const lc=document.createElement('canvas'),lg=lc.getContext('2d');
function layout(){ZM=Math.min(W,H)/(12*TS);if(W>H)ZM=Math.min(ZM,W/(20*TS));touchUI=touchUI||W<760||matchMedia('(pointer:coarse)').matches;lc.width=Math.ceil(W/2);lc.height=Math.ceil(H/2);BTN=mkBtns()}
const wx=x=>(x-camX)*ZM+W/2,wy=y=>(y-camY)*ZM+H/2,sxw=sx=>(sx-W/2)/ZM+camX,syw=sy=>(sy-H/2)/ZM+camY;
function hsh(i){let h=Math.imul(i^0x5bd1e995,0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x165667b1);return((h^h>>>13)>>>0)/4294967296}
function drawTiles(x0,y0,x1,y1){const t=TS*ZM;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!inMap(x,y))continue;const i=idx(x,y),h=hsh(i),B=BIO[bio[i]];g.fillStyle=B.g[h*3|0];g.fillRect(wx(x*TS),wy(y*TS),t+1,t+1);
    if(h>.84){g.fillStyle=B.d;g.fillRect(wx(x*TS)+t*h*.6,wy(y*TS)+t*(1-h)*4,t*.06,t*.16)}if(bio[i]===2&&h<.08){g.fillStyle='rgba(60,80,70,.5)';g.beginPath();g.ellipse(wx(x*TS)+t/2,wy(y*TS)+t/2,t*.45,t*.3,0,0,TAU);g.fill()}}}
function drawBlocks(x0,y0,x1,y1,pass){const t=TS*ZM;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!inMap(x,y))continue;const i=idx(x,y),b=blk[i];if(!b)continue;const sx=wx(x*TS),sy=wy(y*TS),h=hsh(i),cx=sx+t/2,cy=sy+t/2;
  if(pass===0){
    if(b===1||b===6){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(cx+t*.1,cy+t*.12,t*.5,0,TAU);g.fill();g.fillStyle=b===6?'#4a4034':'#4a3220';g.fillRect(cx-t*.08,cy-t*.05,t*.16,t*.4)}
    else if(b===2||b===3||b===4){const c=b===2?['#5a5a5e','#7a7a80']:b===3?['#5a4a3e','#7a6a5a']:['#3a3a34','#4a4a40'];g.fillStyle=c[0];g.beginPath();g.moveTo(sx+t*.12,sy+t*.78);g.lineTo(sx+t*.22,sy+t*.3);g.lineTo(sx+t*.6,sy+t*.14);g.lineTo(sx+t*.9,sy+t*.45);g.lineTo(sx+t*.82,sy+t*.86);g.closePath();g.fill();g.fillStyle=c[1];g.beginPath();g.moveTo(sx+t*.26,sy+t*.34);g.lineTo(sx+t*.6,sy+t*.2);g.lineTo(sx+t*.72,sy+t*.42);g.lineTo(sx+t*.38,sy+t*.5);g.fill();
      if(b===3){g.fillStyle='#e0904a';for(let k=0;k<3;k++)g.fillRect(sx+t*(.3+k*.18),sy+t*(.5+((k*7)%3)*.1),t*.1,t*.08)}if(b===4){g.fillStyle='#8a90a8';for(let k=0;k<3;k++)g.fillRect(sx+t*(.3+k*.18),sy+t*(.55+((k*5)%3)*.08),t*.1,t*.07)}}
    else if(b===5){const ripe=!regrow.has(i);g.fillStyle='#2e5a2a';g.beginPath();g.arc(cx,cy,t*.36,0,TAU);g.fill();g.fillStyle='#3a6a32';g.beginPath();g.arc(cx-t*.08,cy-t*.08,t*.24,0,TAU);g.fill();if(ripe){g.fillStyle='#d83a5a';for(let k=0;k<5;k++)g.fillRect(cx+Math.cos(k*1.3+h*6)*t*.22-2,cy+Math.sin(k*1.3+h*6)*t*.22-2,4,4)}}
    else if(b===7){const a=altars.find(q=>q.x===x&&q.y===y),k=a?ALTARS.findIndex(q=>q.boss===a.boss):0,done=beaten[k];g.fillStyle='rgba(168,208,255,'+(done?.05:.12+.06*Math.sin(T*2))+')';g.beginPath();g.arc(cx,cy,t*1.6,0,TAU);g.fill();
      g.fillStyle='#3a3e4a';g.fillRect(sx+t*.15,sy+t*.25,t*.7,t*.7);g.fillStyle='#5a6070';g.fillRect(sx+t*.1,sy+t*.15,t*.8,t*.18);g.fillStyle=done?'#6a6a6a':'#cfe4ff';g.font=`800 ${t*.34}px "Shippori Mincho B1"`;g.textAlign='center';g.textBaseline='middle';g.fillText(['角','核','目'][k],cx,cy+t*.12);g.textBaseline='alphabetic'}
    else if(b===8){g.fillStyle='#7a5a34';g.fillRect(sx+t*.08,sy+t*.2,t*.84,t*.6);g.fillStyle='#9a7a4a';g.fillRect(sx+t*.05,sy+t*.15,t*.9,t*.16);g.fillStyle='#c8ccd8';g.fillRect(sx+t*.6,sy+t*.32,t*.18,t*.06);g.fillStyle='#fff';g.font=`800 ${t*.26}px "Shippori Mincho B1"`;g.textAlign='center';g.fillText('作',cx-t*.12,cy+t*.22)}
    else if(b===9){g.fillStyle='#5a5a5e';for(let k=0;k<7;k++){const a=k/7*TAU;g.beginPath();g.arc(cx+Math.cos(a)*t*.28,cy+Math.sin(a)*t*.28,t*.08,0,TAU);g.fill()}const f=.8+.2*Math.sin(T*14+x);g.fillStyle='#ff7a20';g.beginPath();g.arc(cx,cy,t*.2*f,0,TAU);g.fill();g.fillStyle='#ffe0a0';g.beginPath();g.arc(cx,cy,t*.1*f,0,TAU);g.fill()}}
  else if(b===1){const r=t*(.55+h*.14);const dark=bio[i]===1;g.fillStyle=dark?'#142a18':'#2a4a22';g.beginPath();g.arc(cx,cy-t*.1,r,0,TAU);g.fill();g.fillStyle=dark?'#1c3620':'#386030';g.beginPath();g.arc(cx-t*.08,cy-t*.2,r*.6,0,TAU);g.fill()}
  else if(b===6){g.strokeStyle='#5a5040';g.lineWidth=t*.08;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx-t*.3,cy-t*.45);g.moveTo(cx,cy-t*.1);g.lineTo(cx+t*.28,cy-t*.5);g.moveTo(cx,cy);g.lineTo(cx+t*.05,cy-t*.6);g.stroke()}}}
function drawE(e){const x=wx(e.x),y=wy(e.y),r=e.r*ZM,b=ET[e.t],c=e.fl>0?'#ffffff':e.col;g.save();g.translate(x,y);
  if(e.wind>0||e.act==='charge'){g.fillStyle='rgba(255,90,60,.35)';g.beginPath();g.arc(0,0,r*1.6,0,TAU);g.fill()}
  if(e.stag>0){g.strokeStyle='#ffd860';g.lineWidth=2;g.beginPath();g.arc(0,-r*1.3,r*.4,T*8,T*8+4);g.stroke()}
  g.rotate(e.face||0);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(r*.1,r*.15,r,r*.8,0,0,TAU);g.fill();
  if(e.t==='deer'||e.t==='boar'||e.t==='b1'){g.fillStyle=c;g.beginPath();g.ellipse(0,0,r*1.1,r*.65,0,0,TAU);g.fill();g.beginPath();g.arc(r*1.05,0,r*.42,0,TAU);g.fill();
    if(e.t!=='boar'){g.strokeStyle=e.t==='b1'?'#e0f0ff':'#e8d8b8';g.lineWidth=Math.max(1.5,r*.1);g.beginPath();g.moveTo(r*1.1,-r*.2);g.lineTo(r*.9,-r*.9);g.lineTo(r*.6,-r*1.1);g.moveTo(r*1.1,r*.2);g.lineTo(r*.9,r*.9);g.lineTo(r*.6,r*1.1);g.moveTo(r*.95,-r*.6);g.lineTo(r*1.3,-r*.8);g.moveTo(r*.95,r*.6);g.lineTo(r*1.3,r*.8);g.stroke()}
    else{g.fillStyle='#e8e0c8';g.fillRect(r*1.2,-r*.3,r*.3,r*.1);g.fillRect(r*1.2,r*.2,r*.3,r*.1)}}
  else if(e.t==='kodama'){g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.fillStyle='#2a3a2a';g.beginPath();g.arc(r*.3,-r*.3,r*.2,0,TAU);g.arc(r*.3,r*.3,r*.2,0,TAU);g.fill();g.fillStyle='#d8ffb0';g.fillRect(r*.3,-r*.35,r*.12,r*.1);g.fillRect(r*.3,r*.25,r*.12,r*.1)}
  else if(e.t==='bones'||e.t==='drown'){g.strokeStyle=c;g.lineWidth=r*.3;g.lineCap='round';g.beginPath();g.moveTo(r*.2,-r*.6);g.lineTo(r*1.2,-r*.5);g.moveTo(r*.2,r*.6);g.lineTo(r*(e.wind>0?1.5:1),r*.5);g.stroke();g.lineCap='butt';g.fillStyle=e.t==='bones'?'#3a3a36':'#2a3226';g.beginPath();g.ellipse(0,0,r*.75,r,0,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.arc(r*.15,0,r*.55,0,TAU);g.fill();
    g.fillStyle=e.t==='bones'?'#1a1a1a':'#c0ff80';g.fillRect(r*.4,-r*.25,r*.14,r*.12);g.fillRect(r*.4,r*.13,r*.14,r*.12);if(e.t==='bones'){g.strokeStyle='#c8ccd8';g.lineWidth=2;g.beginPath();g.moveTo(r*1.1,r*.5);g.lineTo(r*2,r*.3);g.stroke()}}
  else if(e.t==='blob'){const s=1+Math.sin(T*5+e.ph)*.08;g.fillStyle=c;g.beginPath();g.ellipse(0,0,r*s,r/s,0,0,TAU);g.fill();g.fillStyle='rgba(200,255,150,.3)';g.beginPath();g.arc(-r*.3,-r*.3,r*.3,0,TAU);g.fill()}
  else if(e.t==='b2'){g.fillStyle='#3a2a18';g.beginPath();for(let k=0;k<9;k++){const a=k/9*TAU,rr=r*(k%2?.8:1.15);g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.fill();g.fillStyle=c;g.beginPath();g.arc(0,0,r*.7,0,TAU);g.fill();g.fillStyle='#ffb040';g.beginPath();g.arc(r*.3,-r*.2,r*.1,0,TAU);g.arc(r*.3,r*.2,r*.1,0,TAU);g.fill();g.strokeStyle='#2a4a1a';g.lineWidth=r*.12;g.beginPath();for(let k=0;k<5;k++){const a=-1.2+k*.6;g.moveTo(-r*.2,0);g.lineTo(-r*1.3*Math.cos(a)-r*.2,r*1.3*Math.sin(a))}g.stroke()}
  else if(e.t==='b3'){g.fillStyle=c;g.beginPath();g.ellipse(-r*.3,0,r*1.2,r*.8,0,0,TAU);g.fill();g.fillStyle='#4a6a2a';g.beginPath();g.ellipse(r*.6,0,r*.6,r*.5,0,0,TAU);g.fill();g.fillStyle='#ffe040';g.beginPath();g.arc(r*.85,-r*.2,r*.09,0,TAU);g.arc(r*.85,r*.2,r*.09,0,TAU);g.fill();g.strokeStyle=c;g.lineWidth=r*.25;g.beginPath();g.moveTo(-r*1.3,0);g.quadraticCurveTo(-r*1.9,Math.sin(T*4)*r*.8,-r*2.3,0);g.stroke()}
  g.restore();if(!e.boss&&e.hp<e.hpMax){const w=Math.max(20,r*2);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-w/2,y-r-9,w,3.5);g.fillStyle='#d8603a';g.fillRect(x-w/2,y-r-9,w*e.hp/e.hpMax,3.5)}}
function drawP(){const x=wx(P.x),y=wy(P.y),r=P.r*ZM;if(P.inv>0&&P.roll<=0&&(T*20|0)%2)g.globalAlpha=.5;g.save();g.translate(x,y);if(P.roll>0)g.scale(1,.8);g.rotate(P.face);
  if(P.sh&&P.blocking){g.fillStyle=P.sh==='cshield'?'#c87a4a':'#8a6a42';g.beginPath();g.ellipse(r*1.1,0,r*.35,r*.95,0,0,TAU);g.fill();g.strokeStyle='#e8d8b8';g.lineWidth=1.5;g.stroke()}
  const sw=P.swing>0?(1-P.swing/.2)*2.2-1.1:-.6;g.save();g.rotate(sw);const wl=P.wep==='katana'?2.3:P.wep==='csword'?2:1.7;g.strokeStyle=P.wep==='katana'?'#e8f0ff':P.wep==='csword'?'#e0a060':'#8a6a42';g.lineWidth=r*.24;g.beginPath();g.moveTo(r*.5,r*.4);g.lineTo(r*wl,r*.4);g.stroke();if(P.wep==='axe'){g.fillStyle='#9a9aa0';g.fillRect(r*(wl-.3),r*.1,r*.35,r*.5)}g.restore();
  g.fillStyle=P.arm>=26?'#6a7088':P.arm>=14?'#a8683a':P.arm>=6?'#7a5a3a':'#5a5a4a';g.beginPath();g.ellipse(0,0,r*.72,r,0,0,TAU);g.fill();g.fillStyle='#e8d8b8';g.beginPath();g.arc(r*.1,0,r*.5,0,TAU);g.fill();g.fillStyle='#2a2420';g.beginPath();g.arc(r*.02,0,r*.46,Math.PI*.5,Math.PI*1.5);g.fill();g.restore();g.globalAlpha=1;
  if(P.swing>0){g.strokeStyle=`rgba(255,255,255,${P.swing*3})`;g.lineWidth=3;g.beginPath();g.arc(x,y,GEAR[P.wep].rng*ZM,P.face-1.1,P.face+1.1);g.stroke()}}
function darkness(){const tod=T%DAY;let d=0;if(tod>DUSK-15)d=clamp((tod-(DUSK-15))/15,0,1);if(tod<10&&T>10)d=1-tod/10;return d*.78}
function lightLayer(dark){if(dark<=0)return;const s=.5,lw=lc.width,lh=lc.height;lg.setTransform(1,0,0,1,0,0);lg.globalCompositeOperation='source-over';lg.clearRect(0,0,lw,lh);lg.fillStyle=`rgba(4,8,20,${dark})`;lg.fillRect(0,0,lw,lh);lg.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{const gr=lg.createRadialGradient(x,y,r*.15,x,y,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=gr;lg.beginPath();lg.arc(x,y,r,0,TAU);lg.fill()};
  if(P)hole(wx(P.x)*s,wy(P.y)*s,TS*4*ZM*s,.9);const x0=Math.floor(sxw(0)/TS)-3,y0=Math.floor(syw(0)/TS)-3,x1=Math.ceil(sxw(W)/TS)+3,y1=Math.ceil(syw(H)/TS)+3;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!inMap(x,y))continue;const b=blk[idx(x,y)];if(b===9)hole(wx(x*TS+16)*s,wy(y*TS+16)*s,TS*5*ZM*s*(.95+.05*Math.sin(T*9)),1);else if(b===7)hole(wx(x*TS+16)*s,wy(y*TS+16)*s,TS*2.5*ZM*s,.6)}
  for(const e of E)if(e.boss)hole(wx(e.x)*s,wy(e.y)*s,e.r*3*ZM*s,.7);g.drawImage(lc,0,0,W,H)}
// ============ HUD ============
let BTN=[];function mkBtns(){const s=clamp(Math.min(W,H)/420,.8,1.25),b=H-20-50*s;return[{id:'atk',x:W-16-56*s,y:b-6*s,r:56*s,k:'振'},{id:'roll',x:W-16-56*s-110*s,y:b+14*s,r:36*s,k:'避'},{id:'blk',x:W-16-56*s-82*s,y:b-92*s,r:36*s,k:'受'},{id:'use',x:W-16-26*s,y:b-126*s,r:28*s,k:'作'},{id:'eat',x:W-16-26*s-64*s,y:b-170*s,r:26*s,k:'食'}]}
function drawHUD(){const s=clamp(Math.min(W,H)/420,.85,1.3),top=8;g.textBaseline='alphabetic';g.textAlign='left';
  const bw=Math.min(190*s,W*.46);const bar=(y,v,mx,base,c,l)=>{g.fillStyle='rgba(0,0,0,.6)';g.fillRect(12,y,bw,10*s);g.fillStyle=c;g.fillRect(12,y,bw*Math.max(0,v)/80,10*s);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(12+bw*base/80,y,1.5,10*s);g.fillStyle='#f0ece0';g.font=`700 ${10.5*s}px "Zen Kaku Gothic New"`;g.fillText(`${l} ${Math.ceil(v)}/${mx}`,12+bw+6*s,y+9*s)};
  bar(top+4,P.hp,P.hpMax,30,P.hp<P.hpMax*.3?'#ff4838':'#d8603a','体力');bar(top+4+14*s,P.st,P.stMax,50,'#e8c860','気力');
  let fx=12,fy=top+4+34*s;g.font=`700 ${11*s}px "Zen Kaku Gothic New"`;for(const [k,v] of Object.entries(P.food)){const tx=`${FOOD[k].n} ${Math.ceil(v)}秒`;const w=g.measureText(tx).width+10*s;g.fillStyle='rgba(0,0,0,.5)';g.fillRect(fx,fy-11*s,w,15*s);g.fillStyle='#ffd8a0';g.fillText(tx,fx+5*s,fy);fx+=w+4*s}
  if(!Object.keys(P.food).length){g.fillStyle='#c8c4b0';g.fillText(inv.cooked||inv.berry?'空腹: 食べると上限が伸びる':'空腹: 木の実や焼き肉を',12,fy)}
  g.font=`800 ${13*s}px "Shippori Mincho B1"`;g.fillStyle='#f0ece0';g.fillText(`${GEAR[P.wep].n}${P.arm?'・'+GEAR[ARMORD.find(k=>gear[k])].n:''}${P.sh?'・'+GEAR[P.sh].n:''}${gear.pick?'・鶴嘴':''}`,12,fy+20*s);
  // 持ち物
  let ix=12,iy=fy+40*s;g.font=`700 ${11.5*s}px "Zen Kaku Gothic New"`;for(const k of RORD){const v=inv[k]|0;if(!v)continue;const tx=`${RES[k]}${v}`,w=g.measureText(tx).width+10*s;if(ix+w>W*.62){ix=12;iy+=18*s}g.fillStyle='rgba(0,0,0,.5)';g.fillRect(ix,iy-12*s,w,16*s);g.fillStyle='#e8e4d0';g.fillText(tx,ix+5*s,iy);ix+=w+4*s}
  // 右上: 地・時・主
  g.textAlign='right';const tod=T%DAY,night=tod>DUSK;g.fillStyle='#f0ece0';g.font=`800 ${18*s}px "Shippori Mincho B1"`;g.fillText(BIO[bioAt(P.x/TS|0,P.y/TS|0)].n,W-62,top+20*s);g.font=`700 ${11.5*s}px "Zen Kaku Gothic New"`;g.fillStyle=night?'#a8b8ff':'#ffe0a0';g.fillText(night?'夜 敵が増える':'昼',W-62,top+36*s);
  g.fillStyle='#cfe4ff';g.fillText('主 '+beaten.map(b=>b?'◆':'◇').join(''),W-62,top+52*s);
  if(boss){const w=Math.min(300*s,W*.6);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(W/2-w/2,H*.14,w,8*s);g.fillStyle='#a8d0ff';g.fillRect(W/2-w/2,H*.14,w*boss.hp/boss.hpMax,8*s);g.textAlign='center';g.font=`800 ${15*s}px "Shippori Mincho B1"`;g.fillStyle='#e8f2ff';g.fillText(ET[boss.t].n,W/2,H*.14-6*s)}
  // 次の目当て
  g.textAlign='center';g.font=`700 ${12*s}px "Zen Kaku Gothic New"`;g.fillStyle='rgba(240,236,224,.85)';const hint=goalTx();if(hint&&!boss)g.fillText(hint,W/2,touchUI?H-300*s:H-20*s);
  // 祭壇・墓の矢印
  const arrow=(tx,ty,label,col)=>{const sx=wx(tx),sy=wy(ty);if(sx>20&&sx<W-20&&sy>20&&sy<H-20)return;const a=Math.atan2(sy-H/2,sx-W/2),ex=clamp(W/2+Math.cos(a)*W,30,W-30),ey=clamp(H/2+Math.sin(a)*H,110*s,H-(touchUI?260*s:40));g.save();g.translate(ex,ey);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(12,0);g.lineTo(-7,-8);g.lineTo(-7,8);g.fill();g.restore();g.fillStyle=col;g.font=`700 ${11*s}px "Zen Kaku Gothic New"`;g.fillText(label,ex,ey-12)};
  if(tomb)arrow(tomb.x,tomb.y,'墓','#ffb0a0');const na=altars.find((a,k)=>!beaten[k]);if(na)arrow(na.x*TS+16,na.y*TS+16,'祭壇','#a8d0ff');
  if(touchUI){for(const b of BTN){const on=TBt[b.id];g.fillStyle=on?'rgba(168,208,255,.35)':'rgba(14,20,16,.5)';g.beginPath();g.arc(b.x,b.y,b.r,0,TAU);g.fill();g.strokeStyle='rgba(240,236,224,.35)';g.lineWidth=1.5;g.stroke();g.fillStyle='rgba(240,236,224,.9)';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${b.r*.62}px "Shippori Mincho B1"`;g.fillText(b.k,b.x,b.y+1);g.textBaseline='alphabetic'}
    if(stick){g.strokeStyle='rgba(240,236,224,.3)';g.lineWidth=2;g.beginPath();g.arc(stick.ox,stick.oy,50,0,TAU);g.stroke();g.fillStyle='rgba(240,236,224,.35)';g.beginPath();g.arc(stick.ox+IN.mx*50,stick.oy+IN.my*50,22,0,TAU);g.fill()}}
  if(hurtF>0){g.fillStyle=`rgba(200,30,30,${hurtF})`;g.fillRect(0,0,W,H)}}
function goalTx(){if(!bench)return(inv.wood|0)>=10?'「作」で作業台を置こう（木10）':'木を切って木を10集めよう（「振」）';if(!gear.club)return'作業台の近くで「作」→棍棒・革の鎧・木の盾';if(!beaten[0])return'鹿を狩って角を3つ。草原の祭壇（青い矢印）へ';if(!gear.pick)return'硬い角で「角の鶴嘴」を作ろう';if(!beaten[1])return'黒森で銅鉱を掘り銅の武具を。木霊の核4つで老樹の主を';if(!beaten[2])return'沼で鉄の泥を掘り鉄の武具を。沼の目4つで沼の主を';return''}
function render(){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='#0e140e';g.fillRect(0,0,W,H);if(!blk)return;const sh=shake>0?[(R()-.5)*shake,(R()-.5)*shake]:[0,0];g.save();g.translate(sh[0],sh[1]);
  const x0=Math.floor(sxw(0)/TS)-1,y0=Math.floor(syw(0)/TS)-1,x1=Math.ceil(sxw(W)/TS),y1=Math.ceil(syw(H)/TS);drawTiles(x0,y0,x1,y1);
  for(const h of hazards){const x=wx(h.x),y=wy(h.y),r=h.r*ZM;if(!h.done){g.strokeStyle=h.col;g.globalAlpha=.5+.5*Math.sin(T*20);g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.globalAlpha=.15;g.fillStyle=h.col;g.fill();g.globalAlpha=1}else if(h.k==='cloud'){g.fillStyle='rgba(150,200,80,.28)';g.beginPath();g.arc(x,y,r*(1+.05*Math.sin(T*3)),0,TAU);g.fill()}else{g.globalAlpha=Math.min(1,h.life*4);g.fillStyle=h.col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1}}
  drawBlocks(x0,y0,x1,y1,0);if(tomb){const x=wx(tomb.x),y=wy(tomb.y);g.fillStyle='#8a8a90';g.fillRect(x-7,y-12,14,18);g.fillStyle='#ffb0a0';g.fillRect(x-1,y-10,2,10);g.fillRect(x-5,y-7,10,2)}
  for(const d of drops){const x=wx(d.x),y=wy(d.y)-Math.abs(Math.sin(T*4+d.x))*3;g.fillStyle={wood:'#9a7040',stone:'#9a9aa0',hide:'#b08a5a',meat:'#d86a6a',antler:'#e8d8b8',horn:'#cfe4ff',core:'#a8e0a0',copper:'#e0904a',bone:'#e8e4d8',heart:'#ffb040',iron:'#8a90a8',eye:'#c0ff80',berry:'#d83a5a',cooked:'#c86a3a'}[d.k]||'#fff';g.beginPath();g.arc(x,y,5*ZM,0,TAU);g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1;g.stroke()}
  for(const e of E)drawE(e);if(P&&state!=='title')drawP();
  for(const p of projs){g.fillStyle=p.col;g.beginPath();g.arc(wx(p.x),wy(p.y),p.r*ZM,0,TAU);g.fill()}
  for(const p of parts){g.globalAlpha=Math.min(1,p.life*3);g.fillStyle=p.col;g.fillRect(wx(p.x)-p.s*ZM/2,wy(p.y)-p.s*ZM/2,p.s*ZM,p.s*ZM)}g.globalAlpha=1;
  drawBlocks(x0,y0,x1,y1,1);g.restore();lightLayer(state==='title'?.3:darkness());
  g.textAlign='center';for(const f of floats){g.globalAlpha=Math.min(1,f.life*2);g.fillStyle=f.c;g.font='800 14px "Shippori Mincho B1"';g.fillText(f.s,wx(f.x),wy(f.y))}g.globalAlpha=1;
  if(state==='play')drawHUD()}
// ============ 画面 ============
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);if(id)craftOpen(false)}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('tokoyo_v1')||'{}')}catch(e){return{}}};
const saveRec=r=>{try{localStorage.setItem('tokoyo_v1',JSON.stringify(r))}catch(e){}};
const fmtT=t=>{t=Math.floor(t);return`${t/60|0}分${String(t%60).padStart(2,'0')}秒`};
function recText(){const r=loadRec();return r.best?`最速で三柱: ${fmtT(r.best)}（倒れた数 ${r.bd}）`:''}
let msgT=0;onMsg=(t,s,d=2)=>{const p=$('msg');p.innerHTML=t+(s?`<small>${s}</small>`:'');p.style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>p.style.opacity=0,d*1000)};
onWin=()=>{const r=loadRec();if(!r.best||T<r.best){r.best=Math.round(T);r.bd=deaths}saveRec(r);$('winS').textContent=`三柱の主を討ち、常世に名を刻んだ。かかった時間 ${fmtT(T)}、倒れた数 ${deaths}。`;setTimeout(()=>show('sWin'),1500)};
let craftOn=false;function craftOpen(on){craftOn=on;$('craft').classList.toggle('on',on);if(on)craftUI()}
function craftUI(){const nb=nearB(8,5),nf=nearB(9,3);const costTx=c=>Object.entries(c).map(([k,v])=>`${RES[k]}${v}（${inv[k]|0}）`).join('・');let h=`<h3>作る ${nb?'（作業台のそば）':'— 作業台から離れている'}</h3>`;
  const row=(n,d,c,id,ok)=>`<div class="cr"><b>${n}</b><span>${d}${c?'　'+costTx(c):''}</span><button class="pc" data-c="${id}" ${ok?'':'disabled'}>${id.startsWith('eat')?'食べる':id==='cook'?'焼く':'作る'}</button></div>`;
  for(const [k,S] of Object.entries(PLACE))h+=row(S.n+'を置く',S.d,S.cost,'pl_'+k,canPay(S.cost));
  h+=row('肉を焼く','焚き火のそばで。焼き肉は体力の上限+35',{meat:1},'cook',nf&&inv.meat>0);
  for(const k of ['cooked','berry'])h+=row(FOOD[k].n,FOOD[k].hp?`体力の上限+${FOOD[k].hp}（${FOOD[k].t}秒）`:`気力の上限+${FOOD[k].st}（${FOOD[k].t}秒）`,{[k]:1},'eat_'+k,inv[k]>0);
  for(const [k,G] of Object.entries(GEAR)){if(!G.cost||gear[k])continue;if(G.need&&!(inv[G.need]>0)&&!gearSeen(G.need))continue;h+=row(G.n,G.k==='w'?`威力${G.dmg}`:G.k==='a'?`守り${G.arm}`:G.k==='s'?`受け${G.blk}`:'銅鉱・鉄の泥を掘れる',G.cost,'g_'+k,nb&&canPay(G.cost))}
  h+='<div class="row" style="margin-top:8px"><button class="pc" data-c="close">閉じる</button></div>';$('craft').innerHTML=h;
  for(const b of $('craft').querySelectorAll('[data-c]'))b.onclick=()=>{const c=b.dataset.c;if(c==='close'){craftOpen(false);return}if(c.startsWith('pl_')){if(placeSt(c.slice(3)))craftOpen(false);return}if(c==='cook')cook();else if(c.startsWith('eat_'))eat(c.slice(4));else if(c.startsWith('g_'))craftGear(c.slice(2));craftUI()}}
const seen=new Set();const gearSeen=k=>seen.has(k);
function begin(fresh){initAudio();if(fresh||!loadGame())newGame(R()*1e9|0);camX=P.x;camY=P.y;show(null);if(fresh)onMsg('常世','木を切り、作業台を置け',2.6)}
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow')}
let newArmed=0;$('new').onclick=()=>{if(localStorage.getItem('tokoyo_save')&&performance.now()-newArmed>3000){newArmed=performance.now();$('new').textContent='もう一度押すと最初から';setTimeout(()=>$('new').textContent='新しい常世',3000);return}const r=loadRec();if(!r.seen){r.seen=1;saveRec(r);openHow(()=>begin(true))}else begin(true)};
$('cont').onclick=()=>begin(false);$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>show('sTitle');
$('keep').onclick=()=>{state='play';show(null)};$('winTitle').onclick=()=>{state='title';titleShow()};$('mute').onclick=()=>{initAudio();setMute(!muted)};
function titleShow(){$('cont').style.display=localStorage.getItem('tokoyo_save')?'':'none';$('rec').textContent=recText();show('sTitle')}
function doUse(){if(useNear())return;craftOpen(!craftOn)}
// ============ 入力 ============
const TBt={},PT=new Map();let stick=null;
function btnAt(x,y){for(const b of BTN)if(Math.hypot(x-b.x,y-b.y)<b.r*1.15)return b;return null}
function syncT(){for(const k in TBt)TBt[k]=false;for(const v of PT.values())if(v.b)TBt[v.b]=true;keyUpd()}
cv.addEventListener('pointerdown',e=>{initAudio();if(state!=='play')return;if(e.pointerType==='touch')touchUI=true;cv.setPointerCapture(e.pointerId);
  const b=touchUI?btnAt(e.clientX,e.clientY):null;if(b){PT.set(e.pointerId,{b:b.id});if(b.id==='atk')IN.atk=1;if(b.id==='roll')IN.roll=1;if(b.id==='use')doUse();if(b.id==='eat')quickEat();syncT();return}
  PT.set(e.pointerId,{});if(touchUI&&!stick){stick={id:e.pointerId,ox:e.clientX,oy:e.clientY}}
  else if(!touchUI){if(e.button===2){K.Mouse2=true;keyUpd()}else IN.atk=1}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointermove',e=>{if(stick&&stick.id===e.pointerId){let dx=(e.clientX-stick.ox)/50,dy=(e.clientY-stick.oy)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}IN.mx=dx;IN.my=dy}});
const pend=e=>{if(e.button===2){K.Mouse2=false}if(!PT.has(e.pointerId)){keyUpd();return}PT.delete(e.pointerId);if(stick&&stick.id===e.pointerId){stick=null;IN.mx=0;IN.my=0}syncT()};
addEventListener('pointerup',pend);addEventListener('pointercancel',pend);
const K={};function keyUpd(){if(!stick){IN.mx=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0);IN.my=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)}IN.blk=K.KeyK||K.Mouse2||K.ShiftLeft||TBt.blk}
addEventListener('keydown',e=>{if(e.code==='KeyM'){setMute(!muted);return}if(state!=='play')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();K[e.code]=true;
  if(!e.repeat){if(e.code==='KeyJ')IN.atk=1;if(e.code==='Space')IN.roll=1;if(e.code==='KeyE'||e.code==='KeyC')doUse();if(e.code==='KeyF')quickEat();if(e.code==='Escape')craftOpen(false)}keyUpd()});
addEventListener('keyup',e=>{K[e.code]=false;keyUpd()});addEventListener('blur',()=>{for(const k in K)K[k]=false;PT.clear();stick=null;IN.mx=IN.my=0;syncT()});
// ============ ループ ============
let last=performance.now(),acc=0,botF=null,saveT=0,cT=0;
function step(dt){if(botF&&state==='play')botF();tick(dt);for(const k of ['horn','copper','iron'])if(inv[k]>0)seen.add(k);if(P){camX=lerp(camX,P.x,1-Math.exp(-dt*6));camY=lerp(camY,P.y,1-Math.exp(-dt*6))}}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(state==='play'){acc+=dt;let k=0;while(acc>=1/60&&k++<5){step(1/60);acc-=1/60}if(k>=5)acc=0;saveT+=dt;if(saveT>10){saveT=0;saveGame()}cT+=dt;if(craftOn&&cT>.6){cT=0;if(!document.querySelector('#craft:hover'))craftUI()}}
  else if(state==='title'){T+=dt*.3;camX+=dt*18;if(camX>(MW-12)*TS)camX=12*TS}
  render()}
addEventListener('visibilitychange',()=>{if(document.hidden)saveGame()});addEventListener('pagehide',saveGame);
genMap(7);T=60;camX=30*TS;camY=40*TS;resize();titleShow();requestAnimationFrame(frame);
window.__tk={get state(){return state},get P(){return P},IN,get E(){return E},get inv(){return inv},get gear(){return gear},get beaten(){return beaten},get T(){return T},set T(v){T=v},get altars(){return altars},get blk(){return blk},get bio(){return bio},get bench(){return bench},get boss(){return boss},get deaths(){return deaths},get drops(){return drops},get hazards(){return hazards},
  newGame,step,set bot(f){botF=f},craftGear,placeSt,cook,eat,useNear,idx,TS,MW,MH,solidAt,calcP,swingAt};
}
