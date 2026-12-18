// ============ 描画 ============
let camX=(HX+1.5)*40,camY=(HY+1.5)*40,ZM=1,TS=40,hover=null,selE=null,tool='hand',rot=1,recSel='gear',spd=1;
const wx=x=>(x-camX)*ZM+W/2,wy=y=>(y-camY)*ZM+H/2;
const sx2w=sx=>(sx-W/2)/ZM+camX,sy2w=sy=>(sy-H/2)/ZM+camY;
function hsh(i){let h=Math.imul(i^0x5bd1e995,0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x165667b1);return((h^h>>>13)>>>0)/4294967296}
const ORE_C={iore:['#3a4a66','#7d8fb0','#b8c8e0'],core:['#6a3a22','#d07a48','#ffb080'],stone:['#5a5244','#a89a84','#d8ccb4']};
function drawItem(it,x,y,s){const c=IT[it].c;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+s*.12,y+s*.15,s,0,TAU);g.fill();
  if(it==='gear'){g.fillStyle=c;g.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU+T*2,r=i%2?s*.75:s*1.05;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill();g.fillStyle='#3a4050';g.beginPath();g.arc(x,y,s*.3,0,TAU);g.fill();return}
  if(it==='wire'){g.strokeStyle=c;g.lineWidth=s*.35;g.beginPath();g.arc(x,y,s*.6,0,TAU*.85);g.stroke();return}
  if(it==='iplate'||it==='cplate'||it==='brick'||it==='circ'){g.fillStyle=c;g.fillRect(x-s,y-s*.7,s*2,s*1.4);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.strokeRect(x-s,y-s*.7,s*2,s*1.4);if(it==='circ'){g.fillStyle='#ffe080';g.fillRect(x-s*.6,y-s*.2,s*.4,s*.4);g.fillRect(x+s*.2,y-s*.2,s*.4,s*.4)}return}
  if(it==='doll'){g.fillStyle=c;g.beginPath();g.arc(x,y-s*.45,s*.5,0,TAU);g.fill();g.beginPath();g.moveTo(x-s*.8,y+s);g.lineTo(x,y-s*.1);g.lineTo(x+s*.8,y+s);g.fill();return}
  if(it==='mech'){g.fillStyle=c;g.beginPath();g.arc(x,y,s,0,TAU);g.fill();g.strokeStyle='#6a4a10';g.lineWidth=s*.25;g.beginPath();g.arc(x,y,s*.5,T*3,T*3+4);g.stroke();return}
  g.fillStyle=c;g.beginPath();g.moveTo(x-s,y+s*.2);g.lineTo(x-s*.4,y-s*.9);g.lineTo(x+s*.7,y-s*.6);g.lineTo(x+s,y+s*.5);g.lineTo(x,y+s*.9);g.closePath();g.fill()}
function drawGround(x0,y0,x1,y1){const t=TS*ZM;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const sx=wx(x*TS),sy=wy(y*TS);if(!inMap(x,y)){g.fillStyle='#141a0e';g.fillRect(sx,sy,t+1,t+1);continue}
    const h=hsh(idx(x,y)+seed);g.fillStyle=h<.33?'#4e6a30':h<.66?'#527034':'#4a652e';g.fillRect(sx,sy,t+1,t+1);
    if(h>.82){g.fillStyle='#6a8a40';g.fillRect(sx+t*h*.6,sy+t*(1-h)*3,t*.06,t*.16);g.fillRect(sx+t*h*.6+t*.08,sy+t*(1-h)*3+t*.04,t*.06,t*.13)}
    const o=ore[idx(x,y)];if(o){const C=ORE_C[o];g.fillStyle='rgba(40,30,20,.55)';g.fillRect(sx,sy,t+1,t+1);
      for(let k=0;k<4;k++){const a=hsh(idx(x,y)*7+k),b=hsh(idx(x,y)*13+k*5);const cx=sx+t*(.18+a*.64),cy=sy+t*(.18+b*.64),r=t*(.1+.07*hsh(k+idx(x,y)));g.fillStyle=C[0];g.beginPath();g.arc(cx,cy+r*.25,r,0,TAU);g.fill();g.fillStyle=C[1];g.beginPath();g.arc(cx,cy,r,0,TAU);g.fill();g.fillStyle=C[2];g.beginPath();g.arc(cx-r*.3,cy-r*.3,r*.35,0,TAU);g.fill()}}}
  g.strokeStyle='rgba(0,0,0,.08)';g.lineWidth=1;g.beginPath();for(let x=x0;x<=x1+1;x++){g.moveTo(wx(x*TS),wy(y0*TS));g.lineTo(wx(x*TS),wy((y1+1)*TS))}for(let y=y0;y<=y1+1;y++){g.moveTo(wx(x0*TS),wy(y*TS));g.lineTo(wx((x1+1)*TS),wy(y*TS))}g.stroke()}
function drawBelt(e,ghost){const t=TS*ZM,sx=wx(e.x*TS),sy=wy(e.y*TS),cx=sx+t/2,cy=sy+t/2,[dx,dy]=DIRS[e.d];
  g.save();g.translate(cx,cy);g.rotate(e.d*Math.PI/2);g.fillStyle='#2a2620';g.fillRect(-t*.4,-t*.5,t*.8,t);g.fillStyle='#4a4238';g.fillRect(-t*.42,-t*.5,t*.08,t);g.fillRect(t*.34,-t*.5,t*.08,t);
  g.strokeStyle='rgba(200,170,110,.45)';g.lineWidth=t*.06;const off=ghost?0:(T*BS)%1;for(let k=-1;k<2;k++){const yy=t*(.5-((k+off)%2+2)%2*.5)-t*.25;if(yy<-t*.45||yy>t*.45)continue;g.beginPath();g.moveTo(-t*.2,yy+t*.1);g.lineTo(0,yy-t*.06);g.lineTo(t*.2,yy+t*.1);g.stroke()}g.restore();
  if(!ghost)for(const i of e.items){drawItem(i.it,cx+dx*(i.p-.5)*t,cy+dy*(i.p-.5)*t,t*.17)}}
const BCOL={drill:['#6a5038','#4a5060'],furn:['#7a4a30','#3a3a40'],asm:['#8a6a40','#2a4a5a']};
function drawMach(e,ghost){const t=TS*ZM,sx=wx(e.x*TS),sy=wy(e.y*TS),m=t*.08,cx=sx+t/2,cy=sy+t/2,[bc,rc]=BCOL[e.t];
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(sx+m+t*.05,sy+m+t*.07,t-2*m,t-2*m);g.fillStyle=bc;g.fillRect(sx+m,sy+m,t-2*m,t-2*m);g.fillStyle=rc;g.fillRect(sx+m,sy+m,t-2*m,t*.26);
  g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1;g.strokeRect(sx+m,sy+m,t-2*m,t-2*m);
  if(e.t==='drill'){g.save();g.translate(cx,cy+t*.08);g.rotate(e.work?T*8:0);g.strokeStyle='#d8dce8';g.lineWidth=t*.07;g.beginPath();for(let k=0;k<3;k++){const a=k/3*TAU;g.moveTo(0,0);g.lineTo(Math.cos(a)*t*.22,Math.sin(a)*t*.22)}g.stroke();g.restore()}
  else if(e.t==='furn'){g.fillStyle='#1a1210';g.beginPath();g.arc(cx,cy+t*.12,t*.2,Math.PI,0);g.lineTo(cx+t*.2,cy+t*.32);g.lineTo(cx-t*.2,cy+t*.32);g.fill();if(e.work){const f=.7+.3*Math.sin(T*20+e.x);g.fillStyle=`rgba(255,${120+60*f|0},40,${.8*f})`;g.beginPath();g.arc(cx,cy+t*.24,t*.13*f,0,TAU);g.fill()}}
  else if(e.t==='asm'){g.save();g.translate(cx,cy+t*.1);g.rotate(e.work?T*2.5:0);g.fillStyle='#c8ccd8';g.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU,r=i%2?t*.15:t*.21;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.fillStyle=bc;g.beginPath();g.arc(0,0,t*.06,0,TAU);g.fill();g.restore();
    if(e.rec&&!ghost&&ZM>.55){drawItem(REC[e.rec].out,sx+t*.78,sy+t*.74,t*.1)}}
  g.fillStyle='#fff6e4';g.font=`800 ${t*.2}px "Shippori Mincho B1"`;g.textAlign='center';g.textBaseline='middle';g.fillText(BLD[e.t].k,cx,sy+m+t*.13);g.textBaseline='alphabetic';
  // 出口
  const [dx,dy]=DIRS[e.d];g.save();g.translate(cx+dx*t*.45,cy+dy*t*.45);g.rotate(e.d*Math.PI/2);g.fillStyle='#ffc060';g.beginPath();g.moveTo(0,-t*.1);g.lineTo(t*.1,t*.03);g.lineTo(-t*.1,t*.03);g.fill();g.restore();
  if(!ghost&&e.prog>0){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(sx+m*2,sy+t-m*2-t*.06,t-m*4,t*.06);g.fillStyle='#ffc060';g.fillRect(sx+m*2,sy+t-m*2-t*.06,(t-m*4)*e.prog,t*.06)}
  if(!ghost&&e.outQ.length>=(e.t==='drill'?1:3)&&!e.work){g.fillStyle='#ff5a3a';g.beginPath();g.arc(sx+t*.85,sy+t*.15,t*.12,0,TAU);g.fill();g.fillStyle='#fff';g.font=`800 ${t*.16}px "Zen Kaku Gothic New"`;g.textBaseline='middle';g.fillText('詰',sx+t*.85,sy+t*.16);g.textBaseline='alphabetic'}}
function drawHub(e){const t=TS*ZM,sx=wx(e.x*TS),sy=wy(e.y*TS),s=t*3;g.fillStyle='rgba(0,0,0,.3)';g.fillRect(sx+t*.2,sy+t*.25,s-t*.3,s-t*.3);g.fillStyle='#8a6a44';g.fillRect(sx+t*.12,sy+t*.12,s-t*.24,s-t*.24);
  g.fillStyle='#3a3e4a';g.beginPath();g.moveTo(sx,sy+t*.9);g.lineTo(sx+s*.5,sy);g.lineTo(sx+s,sy+t*.9);g.closePath();g.fill();g.fillStyle='#4a5060';g.fillRect(sx+t*.05,sy+t*.85,s-t*.1,t*.14);
  g.fillStyle='#e05a3a';g.fillRect(sx+s*.5-t*.5,sy+t*1.15,t,t*1.3);g.fillStyle='#fff6e4';g.font=`800 ${t*.36}px "Shippori Mincho B1"`;g.textAlign='center';g.textBaseline='middle';g.fillText('本',sx+s*.5,sy+t*1.48);g.fillText('陣',sx+s*.5,sy+t*2.08);g.textBaseline='alphabetic';
  const G=GOALS[goal];if(G){drawItem(G.it,sx+s*.82,sy+t*2.6,t*.18);drawItem(G.it,sx+s*.18,sy+t*2.6,t*.18)}}
function render(){g.setTransform(DPR,0,0,DPR,0,0);TS=40;g.fillStyle='#141a0e';g.fillRect(0,0,W,H);
  const x0=Math.floor(sx2w(0)/TS)-1,y0=Math.floor(sy2w(0)/TS)-1,x1=Math.ceil(sx2w(W)/TS),y1=Math.ceil(sy2w(H)/TS);drawGround(x0,y0,x1,y1);
  for(const e of ents){if(e.x<x0-3||e.x>x1||e.y<y0-3||e.y>y1)continue;if(e.t==='belt')drawBelt(e)}
  for(const e of ents){if(e.x<x0-3||e.x>x1||e.y<y0-3||e.y>y1)continue;if(e.t==='hub')drawHub(e);else if(e.t!=='belt')drawMach(e)}
  if(selE){const t=TS*ZM,w=(selE.w||1)*t;g.strokeStyle='#ffc060';g.lineWidth=2.5;g.strokeRect(wx(selE.x*TS)+1,wy(selE.y*TS)+1,w-2,w-2)}
  if(hover&&tool!=='hand'&&inMap(hover.x,hover.y)){const t=TS*ZM;g.globalAlpha=.5;if(tool==='remove'){g.fillStyle='#ff4030';g.fillRect(wx(hover.x*TS),wy(hover.y*TS),t,t)}else{const ge={t:tool,x:hover.x,y:hover.y,d:rot,items:[],outQ:[],prog:0,rec:recSel};if(tool==='belt')drawBelt(ge,1);else drawMach(ge,1);
      const bad=occAt(hover.x,hover.y)&&!(tool==='belt'&&occAt(hover.x,hover.y).t==='belt')||tool==='drill'&&!ore[idx(hover.x,hover.y)];if(bad){g.fillStyle='#ff4030';g.fillRect(wx(hover.x*TS),wy(hover.y*TS),t,t)}}g.globalAlpha=1}
  for(const f of floats){g.globalAlpha=Math.min(1,f.life*2);g.fillStyle=f.c||'#fff6e4';g.font=`800 ${14}px "Shippori Mincho B1"`;g.textAlign='center';g.fillText(f.s,wx(f.x),wy(f.y)-(1-f.life)*30)}g.globalAlpha=1}
let floats=[];onFloat=(x,y,s,c)=>{floats.push({x,y,s,c,life:1})};
