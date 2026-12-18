// ===== 描画 =====
const cv=$('#cv'),cx2=cv.getContext('2d'),bgc=$('#bg'),bgx=bgc.getContext('2d');
let W=0,H=0,DPR=1,CX=0,CY=0,R=50,LC=200,MR=28,PORT=false,LL=[200,200,200,200],FM=[1,1,1,1],FMX=1;
const DIRS=[[-1,0],[0,-1],[1,0],[0,1]],DANG=[Math.PI,-Math.PI/2,0,Math.PI/2];
const KEYLBL=['A · J','S · K','F · ;','D · L'];
const SPR={};let GLOW=null;
function mkCan(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}
function layout(){
 W=innerWidth;H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);PORT=H>W*1.1;
 for(const c of [cv,bgc]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);c.style.width=W+'px';c.style.height=H+'px'}
 CX=W/2;CY=PORT?H*.57:H*.56;
 R=clamp(Math.min(W,H)*(PORT?.12:.095),34,78);
 const ed=[CX,CY-70,W-CX,H-CY-14].map(v=>v*.99);LC=Math.min(...ed);LL=ed.map(v=>Math.min(v,LC*1.9));FM=LL.map(v=>(v-R)/(LC-R));FMX=Math.max(...FM);
 MR=R*(PORT?.5:.56);
 buildSprites();drawBg(G.song?G.song.ni:G.titleNight)}

// --- 面の絵（単位円に描く）---
function glowSpr(){const s=64,c=mkCan(s*2,s*2),x=c.getContext('2d'),g=x.createRadialGradient(s,s,0,s,s,s);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,s*2,s*2);return c}
const TINTC=new Map();function glowOf(col){let c=TINTC.get(col);if(!c){c=tint(GLOW,col);TINTC.set(col,c)}return c}
function tint(src,col){const c=mkCan(src.width,src.height),x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return c}
function eye(x,ex,ey,w,h,col,tilt){x.save();x.translate(ex,ey);x.rotate(tilt);x.beginPath();x.moveTo(-w,0);x.quadraticCurveTo(0,-h*2,w,0);x.quadraticCurveTo(0,h*1.2,-w,0);x.fillStyle=col;x.shadowColor=col;x.shadowBlur=.25;x.fill();x.shadowBlur=0;x.beginPath();x.arc(w*.1,-h*.2,h*.55,0,TAU);x.fillStyle='#1a0805';x.fill();x.restore()}
const MASK={
 oni(x,o={}){const base=o.base||'#c9322a',dark=o.dark||'#5a0e0e';
  x.fillStyle='#efe3c2';for(const s of [-1,1]){x.beginPath();x.moveTo(s*.38,-.62);x.quadraticCurveTo(s*.62,-1.0,s*.5,-1.32);x.quadraticCurveTo(s*.8,-1.0,s*.66,-.5);x.closePath();x.fill()}
  const g=x.createRadialGradient(-.2,-.3,.1,0,0,1.05);g.addColorStop(0,o.hi||'#f0644a');g.addColorStop(.6,base);g.addColorStop(1,dark);
  x.beginPath();x.moveTo(0,-.88);x.bezierCurveTo(.62,-.9,.9,-.45,.86,.05);x.bezierCurveTo(.84,.6,.5,.95,0,.98);x.bezierCurveTo(-.5,.95,-.84,.6,-.86,.05);x.bezierCurveTo(-.9,-.45,-.62,-.9,0,-.88);x.fillStyle=g;x.fill();
  x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.05;x.stroke();
  x.fillStyle=dark;for(const s of [-1,1]){x.beginPath();x.moveTo(s*.1,-.38);x.quadraticCurveTo(s*.4,-.62,s*.7,-.4);x.lineTo(s*.62,-.3);x.quadraticCurveTo(s*.4,-.44,s*.14,-.28);x.fill()}
  eye(x,-.34,-.12,.2,.1,o.eye||'#ffd34a',.25);eye(x,.34,-.12,.2,.1,o.eye||'#ffd34a',-.25);
  x.fillStyle=dark;x.beginPath();x.moveTo(-.12,.05);x.quadraticCurveTo(0,.25,.12,.05);x.quadraticCurveTo(0,.16,-.12,.05);x.fill();
  x.beginPath();x.moveTo(-.5,.38);x.quadraticCurveTo(0,.88,.5,.38);x.quadraticCurveTo(0,.58,-.5,.38);x.fillStyle='#2a0505';x.fill();
  x.fillStyle='#fff6dc';for(const s of [-1,1]){x.beginPath();x.moveTo(s*.34,.43);x.lineTo(s*.26,.66);x.lineTo(s*.2,.47);x.fill()}
  x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=.035;for(const s of [-1,1]){x.beginPath();x.moveTo(s*.6,.15);x.quadraticCurveTo(s*.66,.35,s*.56,.5);x.stroke()}},
 twin(x){MASK.oni(x,{base:'#2f58c0',dark:'#0e1a50',hi:'#6a9aff',eye:'#ffe27a'})},
 shadow(x){MASK.oni(x,{base:'#1a1424',dark:'#05030a',hi:'#3a3050',eye:'#c48cff'})},
 armor(x){
  x.fillStyle='#d9a93a';x.beginPath();x.moveTo(0,-.72);x.quadraticCurveTo(-.5,-1.0,-.78,-1.45);x.quadraticCurveTo(-.4,-1.12,-.08,-.86);x.closePath();x.fill();
  x.beginPath();x.moveTo(0,-.72);x.quadraticCurveTo(.5,-1.0,.78,-1.45);x.quadraticCurveTo(.4,-1.12,.08,-.86);x.closePath();x.fill();
  const g=x.createLinearGradient(0,-1,0,0);g.addColorStop(0,'#3a3440');g.addColorStop(1,'#141018');
  x.beginPath();x.ellipse(0,-.38,.82,.5,0,Math.PI,0);x.lineTo(.98,-.3);x.quadraticCurveTo(1.0,-.1,.9,-.02);x.lineTo(-.9,-.02);x.quadraticCurveTo(-1.0,-.1,-.98,-.3);x.closePath();x.fillStyle=g;x.fill();
  x.strokeStyle='#8a6a2a';x.lineWidth=.04;for(let k=-3;k<=3;k++){x.beginPath();x.moveTo(k*.2,-.86+Math.abs(k)*.04);x.lineTo(k*.24,-.32);x.stroke()}
  x.fillStyle='#0a0608';x.fillRect(-.7,-.06,1.4,.24);
  eye(x,-.3,.06,.17,.07,'#ff4030',.1);eye(x,.3,.06,.17,.07,'#ff4030',-.1);
  const g2=x.createLinearGradient(0,.1,0,1);g2.addColorStop(0,'#2a2030');g2.addColorStop(1,'#0c080e');
  x.beginPath();x.moveTo(-.72,.18);x.quadraticCurveTo(-.7,.85,0,.98);x.quadraticCurveTo(.7,.85,.72,.18);x.quadraticCurveTo(0,.3,-.72,.18);x.fillStyle=g2;x.fill();
  x.strokeStyle='#b07c2a';x.lineWidth=.035;for(let k=0;k<3;k++){x.beginPath();x.moveTo(-.55+k*.05,.5+k*.13);x.quadraticCurveTo(0,.62+k*.13,.55-k*.05,.5+k*.13);x.stroke()}
  x.fillStyle='#ece0c0';x.beginPath();x.moveTo(-.25,.36);x.quadraticCurveTo(0,.44,.25,.36);x.lineTo(.2,.42);x.quadraticCurveTo(0,.5,-.2,.42);x.fill()},
 nyudo(x){const g=x.createRadialGradient(-.25,-.35,.1,0,0,1.05);g.addColorStop(0,'#e6eef6');g.addColorStop(.6,'#9fb0c4');g.addColorStop(1,'#4a5a70');
  x.beginPath();x.ellipse(0,0,.92,.98,0,0,TAU);x.fillStyle=g;x.fill();
  x.fillStyle='rgba(40,50,70,.5)';x.beginPath();x.moveTo(-.4,-.34);x.quadraticCurveTo(0,-.5,.4,-.34);x.quadraticCurveTo(0,-.42,-.4,-.34);x.fill();
  x.beginPath();x.ellipse(0,-.08,.3,.22,0,0,TAU);x.fillStyle='#fffbe8';x.fill();x.beginPath();x.arc(0,-.08,.14,0,TAU);x.fillStyle='#14202e';x.fill();x.beginPath();x.arc(-.04,-.12,.04,0,TAU);x.fillStyle='#fff';x.fill();
  x.beginPath();x.moveTo(-.3,.48);x.quadraticCurveTo(0,.66,.3,.48);x.strokeStyle='#2a3444';x.lineWidth=.07;x.lineCap='round';x.stroke();
  x.fillStyle='rgba(255,120,140,.25)';x.beginPath();x.arc(-.5,.3,.14,0,TAU);x.arc(.5,.3,.14,0,TAU);x.fill()},
 fox(x){
  x.fillStyle='#f5efe4';for(const s of [-1,1]){x.beginPath();x.moveTo(s*.28,-.6);x.lineTo(s*.62,-1.25);x.lineTo(s*.78,-.42);x.closePath();x.fill();x.fillStyle='#d8343a';x.beginPath();x.moveTo(s*.38,-.62);x.lineTo(s*.6,-1.06);x.lineTo(s*.68,-.52);x.closePath();x.fill();x.fillStyle='#f5efe4'}
  const g=x.createRadialGradient(-.2,-.3,.1,0,0,1.1);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#ebe2d2');g.addColorStop(1,'#b8a890');
  x.beginPath();x.moveTo(0,-.72);x.bezierCurveTo(.6,-.74,.86,-.35,.78,.05);x.bezierCurveTo(.66,.45,.25,.8,0,1.0);x.bezierCurveTo(-.25,.8,-.66,.45,-.78,.05);x.bezierCurveTo(-.86,-.35,-.6,-.74,0,-.72);x.fillStyle=g;x.fill();
  x.strokeStyle='#d8343a';x.lineWidth=.06;x.lineCap='round';
  for(const s of [-1,1]){x.beginPath();x.moveTo(s*.12,-.2);x.quadraticCurveTo(s*.4,-.36,s*.62,-.12);x.stroke();x.beginPath();x.moveTo(s*.5,.2);x.quadraticCurveTo(s*.62,.3,s*.66,.08);x.stroke()}
  x.beginPath();x.moveTo(0,-.66);x.lineTo(0,-.36);x.stroke();
  x.fillStyle='#1a1008';for(const s of [-1,1]){x.beginPath();x.moveTo(s*.16,-.1);x.quadraticCurveTo(s*.32,-.2,s*.5,-.04);x.quadraticCurveTo(s*.32,-.06,s*.16,-.1);x.fill()}
  x.fillStyle='#ffd46a';for(const s of [-1,1]){x.beginPath();x.arc(s*.33,-.09,.035,0,TAU);x.fill()}
  x.fillStyle='#1a1008';x.beginPath();x.ellipse(0,.78,.09,.06,0,0,TAU);x.fill();
  x.strokeStyle='#5a3a2a';x.lineWidth=.03;x.beginPath();x.moveTo(-.15,.92);x.quadraticCurveTo(0,.98,.15,.92);x.stroke()},
 lantern(x){
  const g=x.createRadialGradient(0,0,.1,0,0,1.1);g.addColorStop(0,'#fff2c0');g.addColorStop(.6,'#f0b050');g.addColorStop(1,'#a05020');
  x.beginPath();x.ellipse(0,0,.72,.92,0,0,TAU);x.fillStyle=g;x.fill();
  x.strokeStyle='rgba(120,50,20,.55)';x.lineWidth=.035;for(let k=-3;k<=3;k++){const y=k*.24;x.beginPath();x.ellipse(0,y,.72*Math.sqrt(1-(y/.92)**2),.05,0,0,TAU);x.stroke()}
  x.fillStyle='#1a1010';x.fillRect(-.42,-1.02,.84,.18);x.fillRect(-.42,.84,.84,.18);
  x.beginPath();x.ellipse(0,-.3,.2,.24,0,0,TAU);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(.04,-.26,.11,0,TAU);x.fillStyle='#4a1050';x.fill();
  x.beginPath();x.moveTo(-.45,.15);x.quadraticCurveTo(0,.6,.45,.15);x.quadraticCurveTo(0,.32,-.45,.15);x.fillStyle='#3a0820';x.fill();
  x.beginPath();x.moveTo(-.06,.3);x.quadraticCurveTo(-.12,.9,.08,1.1);x.quadraticCurveTo(.2,.85,.1,.3);x.fillStyle='#e0406a';x.fill()},
 wisp(x){const g=x.createRadialGradient(0,.2,0,0,.1,1.0);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#a8e4ff');g.addColorStop(.7,'#3a7aff');g.addColorStop(1,'rgba(40,80,255,0)');
  x.beginPath();x.moveTo(0,-1.1);x.bezierCurveTo(.3,-.6,.8,-.2,.7,.35);x.bezierCurveTo(.6,.85,-.6,.85,-.7,.35);x.bezierCurveTo(-.8,-.2,-.3,-.6,0,-1.1);x.fillStyle=g;x.fill();
  x.fillStyle='#10204a';x.beginPath();x.arc(-.2,.25,.09,0,TAU);x.arc(.2,.25,.09,0,TAU);x.fill()},
};
function buildSprites(){
 GLOW=glowSpr();TINTC.clear();
 for(const k in MASK){const pad=1.7,px=Math.ceil(MR*2*pad*DPR*(k==='nyudo'?1.25:k==='wisp'?.6:1)),c=mkCan(px,px),x=c.getContext('2d');
  x.translate(px/2,px/2);const sc=px/(2*pad);x.scale(sc,sc);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=.0;MASK[k](x);
  SPR[k]={c,size:px/DPR,white:tint(c,'#fff')}}}

// --- 背景（夜ごとに一度だけ描く）---
function ridge(x,r,y0,amp,col,rough){x.beginPath();x.moveTo(0,H);const fs=[r()*3+1,r()*6+3,r()*12+8],ph=[r()*9,r()*9,r()*9];
 for(let i=0;i<=80;i++){const px=W*i/80,u=i/80;let y=y0;y-=amp*(.55*Math.sin(u*fs[0]+ph[0])+.3*Math.sin(u*fs[1]+ph[1])+rough*.15*Math.sin(u*fs[2]+ph[2]));x.lineTo(px,y)}x.lineTo(W,H);x.closePath();x.fillStyle=col;x.fill()}
function torii(x,tx,ty,s,col){x.fillStyle=col;x.fillRect(tx-s*.42,ty-s*.9,s*.07,s*.9);x.fillRect(tx+s*.35,ty-s*.9,s*.07,s*.9);
 x.beginPath();x.moveTo(tx-s*.62,ty-s*.98);x.quadraticCurveTo(tx,ty-s*.9,tx+s*.62,ty-s*.98);x.lineTo(tx+s*.58,ty-s*.88);x.quadraticCurveTo(tx,ty-s*.82,tx-s*.58,ty-s*.88);x.fill();x.fillRect(tx-s*.5,ty-s*.76,s,s*.06)}
function drawBg(ni){
 const x=bgx,N=NIGHTS[ni],r=rngOf(1234+ni*77);x.setTransform(DPR,0,0,DPR,0,0);
 const hz=PORT?H*.34:H*.4;
 const g=x.createLinearGradient(0,0,0,hz*1.15);g.addColorStop(0,N.sky[0]);g.addColorStop(.6,N.sky[1]);g.addColorStop(1,N.sky[2]);x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<220;i++){const sx=r()*W,sy=r()*hz,a=r()*.7*(1-sy/hz)+.05;x.fillStyle=`rgba(255,248,230,${a*(ni===0?.4:1)})`;x.fillRect(sx,sy,r()<.1?1.6:1,r()<.1?1.6:1)}
 const mx=W*(ni%2?.24:.76),my=hz*(ni===0?.62:.32),mr=Math.min(W,H)*(ni===5?.09:.055),mc=ni===5?'#ff6a50':ni===0?'#ffcf8a':'#fff4d8';
 const mg=x.createRadialGradient(mx,my,mr*.5,mx,my,mr*5);mg.addColorStop(0,mc+'66');mg.addColorStop(1,mc+'00');x.fillStyle=mg;x.fillRect(0,0,W,H);
 x.beginPath();x.arc(mx,my,mr,0,TAU);x.fillStyle=mc;x.fill();
 if(ni!==5){x.beginPath();x.arc(mx+mr*.3,my-mr*.1,mr*.92,0,TAU);x.fillStyle='rgba(0,0,0,.08)';x.fill()}
 const dk=(c,a)=>{const n=parseInt(c.slice(1),16);return`rgb(${(n>>16)*a|0},${(n>>8&255)*a|0},${(n&255)*a|0})`};
 ridge(x,r,hz*(ni===5?.8:.92),hz*.22,dk(N.sky[1],.75),1);ridge(x,r,hz*1.0,hz*.12,dk(N.sky[1],.5),1.5);
 const gg=x.createLinearGradient(0,hz,0,H);gg.addColorStop(0,dk(N.sky[1],.5));gg.addColorStop(1,'#07070c');x.fillStyle=gg;x.fillRect(0,hz,W,H-hz);
 // 夜ごとの景色
 const sil='#07060c';
 if(ni===0){torii(x,W*.18,hz+6,Math.min(W,H)*.32,'#5a1410');x.fillStyle=sil;const yx=W*.62,ys=Math.min(W,H)*.3;x.fillRect(yx-ys*.2,hz-ys*.75,ys*.4,ys*.75);x.beginPath();x.moveTo(yx-ys*.34,hz-ys*.72);x.lineTo(yx,hz-ys*.95);x.lineTo(yx+ys*.34,hz-ys*.72);x.fill();
  for(let i=0;i<40;i++){x.fillStyle=sil;const px=r()*W,ph=8+r()*10;x.beginPath();x.arc(px,hz+4-ph,4+r()*3,0,TAU);x.fill();x.fillRect(px-4,hz+4-ph,8,ph)}}
 if(ni===1){for(let i=0;i<34;i++){const side=i%2?1:-1,px=side>0?W-r()*W*.3:r()*W*.3,w=4+r()*9,c=`rgba(${8+r()*16|0},${30+r()*30|0},${26+r()*20|0},${.7+r()*.3})`;x.fillStyle=c;x.fillRect(px,0,w,H);
  for(let k=0;k<10;k++){x.fillRect(px-1,r()*H,w+2,2)}for(let k=0;k<5;k++){x.beginPath();const ly=r()*H*.7;x.ellipse(px+w/2+side*-14,ly,16,4,side*.5,0,TAU);x.fill()}}}
 if(ni===2){const ry=hz+(H-hz)*.08;const rg=x.createLinearGradient(0,ry,0,H);rg.addColorStop(0,'#0e1a3a');rg.addColorStop(1,'#03050e');x.fillStyle=rg;x.fillRect(0,ry,W,H-ry);
  for(let i=0;i<40;i++){x.fillStyle=`rgba(255,240,200,${.25-i*.005})`;const w=mr*(1.2-i*.02)*(1+r()*.6);x.fillRect(mx-w/2+(r()-.5)*8,ry+i*((H-ry)/40),w,2)}
  x.fillStyle=sil;x.beginPath();x.moveTo(W*.05,hz+2);x.quadraticCurveTo(W*.3,hz-40,W*.55,hz+2);x.lineTo(W*.55,hz+8);x.quadraticCurveTo(W*.3,hz-30,W*.05,hz+8);x.fill();
  for(let i=0;i<60;i++){const px=r()*W,py=ry+r()*20;x.strokeStyle=sil;x.lineWidth=1.5;x.beginPath();x.moveTo(px,py+30);x.quadraticCurveTo(px+(r()-.5)*10,py,px+(r()-.5)*16,py-20-r()*30);x.stroke()}}
 if(ni===3){const bw=W*.9,bx=W*.05,by=hz+10;x.strokeStyle='#7a1a14';x.lineWidth=Math.max(6,W*.012);x.beginPath();x.moveTo(bx,by);x.quadraticCurveTo(W/2,by-H*.22,bx+bw,by);x.stroke();
  x.lineWidth=3;x.beginPath();x.moveTo(bx,by-24);x.quadraticCurveTo(W/2,by-H*.22-24,bx+bw,by-24);x.stroke();
  for(let i=0;i<=16;i++){const u=i/16,px=bx+bw*u,py=by-24-(1-(2*u-1)**2)*H*.11;x.lineWidth=2.5;x.beginPath();x.moveTo(px,py);x.lineTo(px,py+24);x.stroke()}
  for(let i=0;i<18;i++){const side=i%2?1:-1,px=side>0?W-r()*W*.22:r()*W*.22,py=hz-r()*hz*.3;x.fillStyle=sil;x.fillRect(px-2,py,4,H);for(let k=0;k<14;k++){x.fillStyle=`rgba(${150+r()*80|0},${20+r()*40|0},${20},${.5+r()*.4})`;x.beginPath();x.arc(px+(r()-.5)*70,py+(r()-.5)*60,6+r()*10,0,TAU);x.fill()}}}
 if(ni===4){for(let i=0;i<26;i++){const px=r()*W,py=hz+r()*(H-hz)*.15,h=18+r()*26,w=10+r()*10;x.fillStyle=`rgb(${18+r()*14|0},${16+r()*12|0},${26+r()*14|0})`;x.fillRect(px,py-h,w,h);x.fillRect(px-2,py-h-3,w+4,4)}
  for(let i=0;i<30;i++){const px=r()*W;x.fillStyle=sil;x.fillRect(px,hz-10-r()*40,2,60)}
  x.strokeStyle=sil;x.lineWidth=5;const tx=W*.85;x.beginPath();x.moveTo(tx,H*.7);x.lineTo(tx-10,hz-60);x.stroke();x.lineWidth=2.5;for(let k=0;k<7;k++){x.beginPath();const ty=hz-20-k*14;x.moveTo(tx-6,ty);x.quadraticCurveTo(tx-30-r()*30,ty-20,tx-50-r()*40,ty-10-r()*30);x.stroke()}
  for(let k=0;k<4;k++){const fy=hz+k*(H-hz)/5;const fg=x.createLinearGradient(0,fy-30,0,fy+30);fg.addColorStop(0,'rgba(150,140,180,0)');fg.addColorStop(.5,'rgba(150,140,180,.10)');fg.addColorStop(1,'rgba(150,140,180,0)');x.fillStyle=fg;x.fillRect(0,fy-30,W,60)}}
 if(ni===5){torii(x,W/2,hz*1.0,Math.min(W,H,hz*1.6)*.42,'#8a1a14');
  for(let i=0;i<14;i++){const side=i%2?1:-1,px=side>0?W-r()*W*.25:r()*W*.25,py=hz-r()*hz*.2;x.fillStyle=sil;x.fillRect(px-3,py,6,H);for(let k=0;k<18;k++){x.fillStyle=`rgba(${230+r()*25|0},${150+r()*60|0},${180+r()*40|0},${.25+r()*.35})`;x.beginPath();x.arc(px+(r()-.5)*90,py+(r()-.5)*60,5+r()*12,0,TAU);x.fill()}}}
 // 舞台
 const sr=R*1.75;const sg=x.createRadialGradient(CX,CY,R*.3,CX,CY,sr);sg.addColorStop(0,'rgba(90,70,50,.55)');sg.addColorStop(.85,'rgba(50,38,28,.5)');sg.addColorStop(1,'rgba(30,22,16,0)');
 x.fillStyle=sg;x.beginPath();x.arc(CX,CY,sr,0,TAU);x.fill();
 x.strokeStyle='rgba(233,196,106,.12)';x.lineWidth=1;for(let k=1;k<4;k++){x.beginPath();x.arc(CX,CY,R*(.4+k*.38),0,TAU);x.stroke()}
 for(let k=0;k<8;k++){const a=k*TAU/8+TAU/16;x.beginPath();x.moveTo(CX+Math.cos(a)*R*.5,CY+Math.sin(a)*R*.5);x.lineTo(CX+Math.cos(a)*R*1.5,CY+Math.sin(a)*R*1.5);x.stroke()}
 // 道
 for(let d=0;d<4;d++){const [dx,dy]=DIRS[d];for(let k=1;k<9;k++){const dd=R*1.25+(LL[d]-R)*k/9;x.fillStyle=`rgba(233,196,106,${.13-k*.01})`;x.beginPath();x.arc(CX+dx*dd,CY+dy*dd,1.6,0,TAU);x.fill()}}
 const vg=x.createRadialGradient(CX,CY,Math.min(W,H)*.3,CX,CY,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=vg;x.fillRect(0,0,W,H);
 initAmb(ni)}

// --- 漂うもの ---
let AMB=[],FX=[],TXT=[],HALF=[],SLASH=[],FLASH=null,SHAKE={a:0,t:0};
function initAmb(ni){AMB=[];const N=NIGHTS[ni].fx,r=Math.random;
 const n={lantern:0,firefly:40,hanabi:0,maple:26,wisp:18,petal:40}[N];
 for(let i=0;i<n;i++)AMB.push({x:r()*W,y:r()*H,vx:(r()-.5)*12,vy:N==='wisp'?-8-r()*10:N==='firefly'?(r()-.5)*8:16+r()*22,ph:r()*TAU,s:.6+r()*.8,rot:r()*TAU})}
function drawAmb(x,dt,beatPh){
 const N=NIGHTS[G.song?G.song.ni:G.titleNight];
 if(N.fx==='lantern'){const rows=PORT?2:2;for(let row=0;row<rows;row++){const y0=(PORT?H*.07:H*.06)+row*(PORT?H*.075:H*.08),sag=26+row*8,n=PORT?7:12;
   x.strokeStyle='rgba(20,10,10,.8)';x.lineWidth=1.2;x.beginPath();for(let i=0;i<=40;i++){const u=i/40;x.lineTo(u*W,y0+sag*4*u*(1-u))}x.stroke();
   for(let i=0;i<n;i++){const u=(i+.5+row*.5)/(n+.5),lx=u*W,ly=y0+sag*4*u*(1-u)+12,sw=Math.sin(G.t*1.6+i+row)*.06,pul=1+(1-beatPh)*.25;
    x.save();x.translate(lx,ly);x.rotate(sw);x.globalCompositeOperation='lighter';x.globalAlpha=.32*pul;x.drawImage(GLOW,-30,-30,60,60);x.globalCompositeOperation='source-over';x.globalAlpha=1;
    x.fillStyle=i%3===1?'#f4ead0':'#d8402a';x.beginPath();x.ellipse(0,0,8,11,0,0,TAU);x.fill();x.fillStyle='#1a0a08';x.fillRect(-5,-13,10,3);x.fillRect(-5,10,10,3);x.restore()}}}
 x.globalCompositeOperation='lighter';
 for(const a of AMB){a.x+=a.vx*dt;a.y+=a.vy*dt;a.ph+=dt;a.rot+=dt*(a.s);
  if(a.y>H+20){a.y=-20;a.x=Math.random()*W}if(a.y<-30){a.y=H+20;a.x=Math.random()*W}if(a.x<-30)a.x=W+20;if(a.x>W+30)a.x=-20;
  if(N.fx==='firefly'){const al=(Math.sin(a.ph*2.2)*.5+.5)*.8;x.globalAlpha=al;x.drawImage(GLOW,a.x-8,a.y-8,16,16);x.fillStyle='#e6ff9a';x.fillRect(a.x-1,a.y-1,2,2);a.vx+=(Math.random()-.5)*8*dt;a.vy+=(Math.random()-.5)*8*dt}
  else if(N.fx==='wisp'){x.globalAlpha=.25+.2*Math.sin(a.ph*3);x.drawImage(SPR.wisp.c,a.x-7*a.s,a.y-9*a.s,14*a.s,18*a.s)}
  else{x.globalCompositeOperation='source-over';x.save();x.translate(a.x+Math.sin(a.ph)*14,a.y);x.rotate(a.rot);x.globalAlpha=.75;
   if(N.fx==='maple'){x.fillStyle='#d0402a';x.beginPath();for(let k=0;k<5;k++){const an=k*TAU/5-Math.PI/2;x.lineTo(Math.cos(an)*6*a.s,Math.sin(an)*6*a.s);x.lineTo(Math.cos(an+.63)*2.4*a.s,Math.sin(an+.63)*2.4*a.s)}x.fill()}
   else{x.fillStyle='#ffc4d8';x.beginPath();x.ellipse(0,0,4.5*a.s,2.6*a.s,0,0,TAU);x.fill()}
   x.restore();x.globalCompositeOperation='lighter'}}
 x.globalAlpha=1;x.globalCompositeOperation='source-over'}
// 花火
let ROCK=[];function hanabi(){const r=Math.random;ROCK.push({x:W*(.15+r()*.7),y:H*.5,ty:H*(.08+r()*.22),c:pick(r,['#ff7a5a','#ffd76a','#8ec5ff','#c9a8ff','#9bffb0']),t:0})}
function drawHanabi(x,dt){x.globalCompositeOperation='lighter';
 for(let i=ROCK.length-1;i>=0;i--){const k=ROCK[i];k.t+=dt;if(k.t<.6){const y=lerp(k.y,k.ty,1-Math.pow(1-k.t/.6,2));x.globalAlpha=.8;x.fillStyle='#ffe6b0';x.fillRect(k.x-1,y,2,6)}
  else{if(!k.burst){k.burst=1;sfxPop()}const u=(k.t-.6)/1.4;if(u>1){ROCK.splice(i,1);continue}const rad=(1-Math.pow(1-u,3))*Math.min(W,H)*.16;x.globalAlpha=(1-u)*.9;x.fillStyle=k.c;
   for(let j=0;j<36;j++){const a=j*TAU/36;x.beginPath();x.arc(k.x+Math.cos(a)*rad,k.ty+Math.sin(a)*rad+u*u*30,2.2*(1-u)+.6,0,TAU);x.fill()}}}
 x.globalAlpha=1;x.globalCompositeOperation='source-over'}

// --- 主（大きな妖）---
function MASTERY(){return PORT?H*.2:H*.17}
function drawMaster(x,S,pos){
 const song=G.song,b=song.bars,i0=b.findIndex(q=>q.sec==='C2');const t0=b[i0].t-song.BAR*2,t1=song.len;
 if(pos<t0)return;const rise=clamp((pos-t0)/(song.BAR*2),0,1);let al=rise*.8;
 if(S.bossDown){const u=(G.t-S.bossDownT);if(u>1.6)return;al*=1-u/1.6}
 else if(pos>t1-song.BAR)al*=clamp((t1-pos)/song.BAR,0,1);
 const N=NIGHTS[song.ni],mx=CX,my=MASTERY(),sz=PORT?Math.min(W*.2,H*.09):Math.min(H*.12,W*.1);
 const hitK=Math.max(0,1-(G.t-S.bossT)*6),jx=(Math.random()-.5)*hitK*8,yy=my+(1-rise)*sz*1.5+Math.sin(G.t*1.2)*4;
 x.save();x.globalAlpha=al;x.translate(mx+jx,yy);
 x.globalCompositeOperation='lighter';x.globalAlpha=al*.35;x.drawImage(glowOf(N.acc),-sz*2.4,-sz*2.4,sz*4.8,sz*4.8);x.globalCompositeOperation='source-over';x.globalAlpha=al*.88;
 const k=N.mk;x.scale(sz,sz);
 if(k==='kyubi'){for(let j=0;j<9;j++){const a=-Math.PI/2+(j-4)*.3+Math.sin(G.t*1.5+j)*.05;x.save();x.rotate(a+Math.PI/2);x.beginPath();x.moveTo(-.12,0);x.quadraticCurveTo(-.3,-1.1,0,-1.9);x.quadraticCurveTo(.3,-1.1,.12,0);x.fillStyle='rgba(255,240,220,.55)';x.fill();x.restore()}}
 if(k==='tengu'){for(const s of [-1,1]){x.beginPath();x.moveTo(s*.5,0);x.quadraticCurveTo(s*1.6,-1.0,s*2.3,-.2);x.quadraticCurveTo(s*1.7,-.2,s*1.9,.3);x.quadraticCurveTo(s*1.4,.2,s*1.5,.6);x.quadraticCurveTo(s*1.0,.4,s*.6,.6);x.fillStyle='#120a12';x.fill()}}
 if(k==='orochi'){for(let j=-3;j<=3;j++){if(!j)continue;x.save();x.translate(j*.36,.2+Math.abs(j)*.06);x.rotate(j*.22+Math.sin(G.t*2+j)*.08);x.beginPath();x.moveTo(-.12,.9);x.quadraticCurveTo(-.2,.3,-.18,-.25);x.quadraticCurveTo(0,-.5,.18,-.25);x.quadraticCurveTo(.2,.3,.12,.9);x.fillStyle='#16302a';x.fill();x.fillStyle='#ff4a3a';x.beginPath();x.arc(-.07,-.22,.03,0,TAU);x.arc(.07,-.22,.03,0,TAU);x.fill();x.restore()}}
 if(k==='gasha'){x.fillStyle='rgba(230,225,210,.7)';for(let j=0;j<5;j++){x.beginPath();x.ellipse(0,1.1+j*.22,.9-j*.08,.06,0,0,TAU);x.fill()}x.fillRect(-.05,.9,.1,1.2)}
 if(k==='aka'){MASK.oni(x,{})}
 else if(k==='kama'){MASK.oni(x,{base:'#8a7a5a',dark:'#2a2418',hi:'#c8b88a',eye:'#9fff6a'});x.strokeStyle='#d8e0e8';x.lineWidth=.08;for(const s of [-1,1]){x.beginPath();x.moveTo(s*.9,.2);x.quadraticCurveTo(s*1.6,-.2,s*1.3,-1.0);x.stroke()}}
 else if(k==='orochi'){x.beginPath();x.moveTo(-.5,1.2);x.quadraticCurveTo(-.6,0,-.55,-.4);x.quadraticCurveTo(0,-1.0,.55,-.4);x.quadraticCurveTo(.6,0,.5,1.2);x.fillStyle='#1e4a3a';x.fill();
  x.fillStyle='#ffde4a';for(const s of [-1,1]){x.beginPath();x.ellipse(s*.26,-.3,.12,.07,s*-.3,0,TAU);x.fill()}x.fillStyle='#000';x.fillRect(-.28,-.36,.03,.12);x.fillRect(.25,-.36,.03,.12);
  x.strokeStyle='#ff3a3a';x.lineWidth=.04;x.beginPath();x.moveTo(0,-.05);x.lineTo(0,.4);x.lineTo(-.08,.5);x.moveTo(0,.4);x.lineTo(.08,.5);x.stroke()}
 else if(k==='kyubi')MASK.fox(x);
 else if(k==='gasha'){const g=x.createRadialGradient(-.2,-.3,.1,0,0,1);g.addColorStop(0,'#f8f4e6');g.addColorStop(1,'#9a9480');x.beginPath();x.ellipse(0,-.1,.8,.82,0,0,TAU);x.fillStyle=g;x.fill();x.fillRect(-.45,.4,.9,.45);
  x.fillStyle='#0a0810';for(const s of [-1,1]){x.beginPath();x.ellipse(s*.3,-.1,.2,.24,0,0,TAU);x.fill()}x.beginPath();x.moveTo(0,.12);x.lineTo(-.08,.3);x.lineTo(.08,.3);x.fill();
  x.fillStyle='#c48cff';for(const s of [-1,1]){x.beginPath();x.arc(s*.3,-.08,.06,0,TAU);x.fill()}x.strokeStyle='#0a0810';x.lineWidth=.03;for(let j=-3;j<=3;j++){x.beginPath();x.moveTo(j*.11,.48);x.lineTo(j*.11,.82);x.stroke()}}
 else if(k==='tengu'){const g=x.createRadialGradient(-.2,-.3,.1,0,0,1);g.addColorStop(0,'#ff6a4a');g.addColorStop(1,'#7a100a');x.beginPath();x.ellipse(0,0,.78,.9,0,0,TAU);x.fillStyle=g;x.fill();
  x.fillStyle='#f4f0e6';x.beginPath();x.moveTo(-.6,-.42);x.quadraticCurveTo(-.3,-.62,-.08,-.3);x.lineTo(-.6,-.3);x.fill();x.beginPath();x.moveTo(.6,-.42);x.quadraticCurveTo(.3,-.62,.08,-.3);x.lineTo(.6,-.3);x.fill();
  eye(x,-.3,-.15,.17,.08,'#ffd34a',.2);eye(x,.3,-.15,.17,.08,'#ffd34a',-.2);
  x.beginPath();x.moveTo(-.12,-.02);x.quadraticCurveTo(0,.1,.12,-.02);x.lineTo(.04,.9);x.quadraticCurveTo(0,.96,-.04,.9);x.closePath();x.fillStyle='#c42a1a';x.fill();
  x.fillStyle='#111';x.fillRect(-.18,-1.0,.36,.18);x.beginPath();x.moveTo(-.12,-1.0);x.lineTo(0,-1.18);x.lineTo(.12,-1.0);x.fill()}
 x.restore();
 // 体力
 if(!S.bossDown&&rise>=1){const bw=Math.min(W*.5,300),bx=CX-bw/2,by=PORT?64:60;x.fillStyle='rgba(0,0,0,.5)';x.fillRect(bx,by,bw,5);x.fillStyle=N.acc;x.fillRect(bx,by,bw*clamp(S.bossHp/S.bossMax,0,1),5);
  x.font='700 12px "Shippori Mincho B1",serif';x.textAlign='center';x.fillStyle='rgba(241,230,208,.85)';x.fillText('主　'+N.master,CX,by+18)}}

// --- 剣士 ---
let POSE={d:-1,t:-9};
function drawPlayer(x,beatPh,pos){
 const u=R*.62,S=G.ns,el=G.t-POSE.t,sl=POSE.d>=0&&el<.22,k=sl?1-el/.22:0,d=POSE.d;
 const bob=Math.sin(beatPh*Math.PI)*u*.02,lx=sl?DIRS[d][0]*u*.12*k:0,ly=sl?DIRS[d][1]*u*.08*k:0;
 x.save();x.translate(CX,CY+u*.05);
 x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(0,u*.9,u*.6,u*.15,0,0,TAU);x.fill();
 // 袴
 x.fillStyle='#1b2038';x.beginPath();x.moveTo(-u*.28+lx*.3,u*.1);x.lineTo(u*.28+lx*.3,u*.1);x.lineTo(u*.46,u*.92);x.lineTo(-u*.46,u*.92);x.fill();
 x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(i*u*.1+lx*.3,u*.15);x.lineTo(i*u*.17,u*.9);x.stroke()}
 x.translate(lx,ly+bob);
 // 羽織
 const hg=x.createLinearGradient(0,-u*.5,0,u*.2);hg.addColorStop(0,'#2a3a6a');hg.addColorStop(1,'#141c3a');x.fillStyle=hg;
 x.beginPath();x.moveTo(-u*.22,-u*.5);x.lineTo(u*.22,-u*.5);x.lineTo(u*.55,-u*.3);x.lineTo(u*.5,u*.2);x.lineTo(u*.3,u*.22);x.lineTo(u*.27,u*.15);x.lineTo(-u*.27,u*.15);x.lineTo(-u*.3,u*.22);x.lineTo(-u*.5,u*.2);x.lineTo(-u*.55,-u*.3);x.closePath();x.fill();
 x.strokeStyle='#e9e2cc';x.lineWidth=u*.035;x.beginPath();x.moveTo(-u*.14,-u*.5);x.lineTo(0,-u*.15);x.lineTo(u*.14,-u*.5);x.stroke();
 x.fillStyle='#b8242a';x.fillRect(-u*.27,u*.05,u*.54,u*.1);
 x.strokeStyle='rgba(233,226,204,.7)';x.lineWidth=1;x.beginPath();x.arc(-u*.32,-u*.12,u*.07,0,TAU);x.stroke();x.beginPath();x.arc(u*.32,-u*.12,u*.07,0,TAU);x.stroke();
 // 頭と笠
 x.fillStyle='#d8b894';x.beginPath();x.arc(0,-u*.62,u*.15,0,TAU);x.fill();
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(0,-u*.6,u*.16,u*.08,0,0,TAU);x.fill();
 const kg=x.createLinearGradient(0,-u*1.0,0,-u*.62);kg.addColorStop(0,'#e8cf8e');kg.addColorStop(1,'#9a7a40');x.fillStyle=kg;
 x.beginPath();x.moveTo(-u*.62,-u*.66);x.quadraticCurveTo(0,-u*1.12,u*.62,-u*.66);x.quadraticCurveTo(0,-u*.74,-u*.62,-u*.66);x.fill();
 x.strokeStyle='rgba(90,60,20,.5)';x.lineWidth=.8;for(let i=-4;i<=4;i++){x.beginPath();x.moveTo(i*u*.14,-u*.69);x.lineTo(0,-u*.98);x.stroke()}
 // 刀
 let ang;if(sl){const base=DANG[d];ang=base+(-1.2+2.4*(1-k*k))*(d===0||d===3?-1:1)}else ang=Math.PI*.72+Math.sin(G.t*2)*.03;
 const hx=sl?DIRS[d][0]*u*.35:u*.4,hy=sl?DIRS[d][1]*u*.25-u*.05:u*.05;
 x.strokeStyle='#2a3a6a';x.lineWidth=u*.14;x.lineCap='round';x.beginPath();x.moveTo(sl?DIRS[d][0]*u*.2:u*.42,-u*.28);x.lineTo(hx,hy);x.stroke();
 x.strokeStyle='#1a1008';x.lineWidth=u*.07;x.beginPath();x.moveTo(hx,hy);x.lineTo(hx+Math.cos(ang)*u*.22,hy+Math.sin(ang)*u*.22);x.stroke();
 x.strokeStyle='#e8eef6';x.lineWidth=u*.045;x.beginPath();x.moveTo(hx+Math.cos(ang)*u*.22,hy+Math.sin(ang)*u*.22);x.lineTo(hx+Math.cos(ang)*u*1.15,hy+Math.sin(ang)*u*1.15);x.stroke();
 if(okugi()){x.globalCompositeOperation='lighter';x.globalAlpha=.5+.3*Math.sin(G.t*20);x.strokeStyle='#ffd76a';x.lineWidth=u*.1;x.beginPath();x.moveTo(hx+Math.cos(ang)*u*.22,hy+Math.sin(ang)*u*.22);x.lineTo(hx+Math.cos(ang)*u*1.15,hy+Math.sin(ang)*u*1.15);x.stroke();x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 x.restore()}

// --- 輪 ---
function drawRing(x,beatPh,pos){
 const S=G.ns,pul=1+(1-beatPh)*(1-beatPh)*.05,rr=R*pul;
 // 拍の波
 if(G.song&&S){const bt=G.song.beat,ta=tApp();const k0=Math.ceil(pos/bt);for(let k=k0;k<k0+Math.ceil(ta/bt)+1;k++){const tb=k*bt;if(tb>G.song.len)break;const f=(tb-pos)/ta;if(f>1||f<0)continue;
  const rad=R+(LC-R)*f;x.strokeStyle=`rgba(233,196,106,${(k%4===0?.16:.07)*(1-f)})`;x.lineWidth=k%4===0?2:1;x.beginPath();x.arc(CX,CY,rad,0,TAU);x.stroke()}}
 x.save();x.translate(CX,CY);
 x.lineWidth=R*.15;x.strokeStyle='#bfa064';x.beginPath();x.arc(0,0,rr,0,TAU);x.stroke();
 x.setLineDash([R*.1,R*.1]);x.lineWidth=R*.15;x.strokeStyle='rgba(90,60,25,.6)';x.lineDashOffset=G.t*4;x.beginPath();x.arc(0,0,rr,0,TAU);x.stroke();x.setLineDash([]);
 // 門
 for(let d=0;d<4;d++){const a=DANG[d],gx=Math.cos(a)*rr,gy=Math.sin(a)*rr,lit=S?Math.max(0,1-(G.t-S.gateT[d])*5)+(S.keyDown[d]?.5:0):0;
  x.save();x.translate(gx,gy);x.globalCompositeOperation='lighter';x.globalAlpha=.25+.6*Math.min(1,lit);x.drawImage(glowOf(NIGHTS[G.song?G.song.ni:G.titleNight].acc),-R*.7,-R*.7,R*1.4,R*1.4);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  x.rotate(a+Math.PI/2);x.fillStyle='#f4efe0';x.beginPath();x.moveTo(-R*.08,-R*.05);x.lineTo(R*.08,-R*.05);x.lineTo(R*.02,R*.12);x.lineTo(R*.1,R*.12);x.lineTo(R*.0,R*.32);x.lineTo(-R*.06,R*.16);x.lineTo(-R*.12,R*.16);x.closePath();x.fill();x.restore()}
 // キー表示（キーボードで遊ぶとき、門の外側に薄く）
 if(G.kbd){x.font=`700 ${Math.max(10,R*.17)|0}px "Zen Kaku Gothic New",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=`rgba(244,239,224,${S?.36:.5})`;
  for(let d=0;d<4;d++){const a=DANG[d],lr=rr+R*.62;x.fillText(KEYLBL[d],Math.cos(a)*lr,Math.sin(a)*lr)}}
 // 気
 if(S){const kk=S.ki/100,ok=okugi();x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(0,0,R*1.22,0,TAU);x.stroke();
  if(ok){const rem=clamp((S.okugiEnd-pos)/(16*G.song.beat*(1+.5*bl('okuden'))),0,1);x.strokeStyle='#ffd76a';x.shadowColor='#ffd76a';x.shadowBlur=12;x.beginPath();x.arc(0,0,R*1.22,-Math.PI/2,-Math.PI/2+TAU*rem);x.stroke();x.shadowBlur=0}
  else if(kk>0){x.strokeStyle=kk>=1?`rgba(255,215,106,${.7+.3*Math.sin(G.t*8)})`:'rgba(233,196,106,.75)';if(kk>=1){x.shadowColor='#ffd76a';x.shadowBlur=10}x.beginPath();x.arc(0,0,R*1.22,-Math.PI/2,-Math.PI/2+TAU*kk);x.stroke();x.shadowBlur=0}}
 x.restore()}

// --- 妖 ---
function laneXY(l,f){const dd=R+(LC-R)*f;return[CX+DIRS[l][0]*dd,CY+DIRS[l][1]*dd]}
function drawSpr(x,k,px,py,sc,al,white){const s=SPR[k],z=s.size*sc;x.globalAlpha=al;x.drawImage(white?s.white:s.c,px-z/2,py-z/2,z,z);x.globalAlpha=1}
function drawTail(x,l,px,py,len,w,col,al){const [dx,dy]=DIRS[l];const g=x.createLinearGradient(px,py,px+dx*len,py+dy*len);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
 x.globalAlpha=al;x.fillStyle=g;x.beginPath();const nx=-dy,ny=dx;x.moveTo(px+nx*w,py+ny*w);x.quadraticCurveTo(px+dx*len*.5+nx*w*.5*Math.sin(G.t*6),py+dy*len*.5+ny*w*.5*Math.sin(G.t*6),px+dx*len,py+dy*len);x.quadraticCurveTo(px+dx*len*.5-nx*w*.5,py+dy*len*.5-ny*w*.5,px-nx*w,py-ny*w);x.fill();x.globalAlpha=1}
const KCOL={oni:'rgba(220,60,40,.5)',twin:'rgba(60,100,230,.5)',armor:'rgba(200,160,60,.45)',armor2:'rgba(200,160,60,.45)',nyudo:'rgba(170,200,230,.5)',fox:'rgba(120,180,255,.6)',lantern:'rgba(200,120,255,.5)',wisp:'rgba(80,140,255,.6)',shadow:'rgba(120,80,180,.5)'};
function drawNotes(x,pos){
 const S=G.ns;if(!S)return;const ta=tApp(),list=[];
 for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i];if(n.t-pos>ta*FMX+.05)break;if((n.t-pos)/ta>FM[n.kind==='fox'&&pos<n.sw?n.from:n.lane]+.02)continue;
  const holdLive=n.end&&n.held;if(n.j&&!holdLive){if(!(n.decoy&&n.j==='ok'&&pos-n.t<.5))continue}
  if(n.kind==='armor2'&&n.head&&!n.head.j)continue;list.push(n)}
 // 糸（同じ半径の弧でつなぐ）
 for(const n of list){if(n.kind==='twin'&&n.pair&&!n.j&&!n.pair.j&&n.lane<n.pair.lane){const f=(n.t-pos)/ta;if(f>FM[n.lane]||f>FM[n.pair.lane])continue;
  const rad=R+(LC-R)*Math.max(0,f);let a0=DANG[n.lane],a1=DANG[n.pair.lane],da=a1-a0;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;if(Math.abs(Math.abs(da)-Math.PI)<.01)da=a0===Math.PI?Math.PI:-Math.PI;
  x.strokeStyle=`rgba(255,70,60,${(f<.7?.6:.6*(1-(f-.7)/.3))*clamp((Math.min(FM[n.lane],FM[n.pair.lane])-f)*6,0,1)})`;x.lineWidth=1.8;x.beginPath();x.arc(CX,CY,rad,a0,a0+da,da<0);x.stroke()}}
 list.sort((a,b)=>b.t-a.t);
 for(const n of list){let f=clamp((n.t-pos)/ta,-.3,1.2),l=n.lane,k=n.kind==='armor2'?'armor':n.kind==='lantern'?'lantern':n.kind;
  let fade=clamp((FM[n.kind==='fox'&&pos<n.sw?n.from:l]-f)*6,0,1),sc=1;
  if(n.end){const fe=clamp((n.end-pos)/ta,0,FM[l]),fh=n.held?0:Math.max(0,f);const [hx,hy]=laneXY(l,fh),[ex,ey]=laneXY(l,fe);
   x.save();x.globalAlpha=fade*.85;x.strokeStyle=n.held?'rgba(200,225,255,.9)':'rgba(150,180,210,.6)';x.lineWidth=MR*1.1;x.lineCap='round';x.beginPath();x.moveTo(hx,hy);x.lineTo(ex,ey);x.stroke();
   x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=MR*.25;x.setLineDash([MR*.3,MR*.3]);x.lineDashOffset=-G.t*60;x.beginPath();x.moveTo(hx,hy);x.lineTo(ex,ey);x.stroke();x.setLineDash([]);
   x.fillStyle='#e8f2ff';x.beginPath();x.arc(ex,ey,MR*.38,0,TAU);x.fill();x.restore();
   drawSpr(x,'nyudo',hx,hy,1,fade);if(n.held){x.globalCompositeOperation='lighter';drawSpr(x,'nyudo',hx,hy,1.05,.25+.2*Math.sin(G.t*30),true);x.globalCompositeOperation='source-over'}continue}
  let px,py;
  if(n.kind==='fox'&&pos<n.sw+.12){const fsw=clamp((n.t-n.sw)/ta,0,1);if(pos<n.sw){l=n.from;[px,py]=laneXY(l,f)}else{const u=(pos-n.sw)/.12;const a0=DANG[n.from],a1=DANG[n.lane];let da=a1-a0;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;const a=a0+da*u,dd=R+(LC-R)*f+Math.sin(u*Math.PI)*R*.5;px=CX+Math.cos(a)*dd;py=CY+Math.sin(a)*dd;l=n.lane}
   if(pos<n.sw&&n.sw-pos<.35){x.globalCompositeOperation='lighter';x.globalAlpha=(1-(n.sw-pos)/.35)*.6;const [qx,qy]=laneXY(n.lane,fsw);x.drawImage(glowOf('#7ab8ff'),qx-MR,qy-MR,MR*2,MR*2);x.globalAlpha=1;x.globalCompositeOperation='source-over'}}
  else{if(n.kind==='armor2'&&n.head&&n.head.j&&n.head.j!=='m'){const kb=clamp((G.t-n.head.jt)/.1,0,1);f=lerp(0,f,kb)}[px,py]=laneXY(l,Math.max(f,n.decoy?f:0))}
  if(n.decoy&&f<0){fade*=clamp(1+f*4,0,1);sc=1+f}
  let al=fade;if(n.kind==='shadow'){const ff=(n.t-pos)/ta;if(ff<.62&&ff>.22)al*=clamp(Math.abs(ff-.42)/.2-.0,0,1)**2*.9+.04}
  if(n.kind==='lantern'){x.globalCompositeOperation='lighter';x.globalAlpha=al*.45;x.drawImage(glowOf('#b060ff'),px-MR*1.6,py-MR*1.6,MR*3.2,MR*3.2);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  if(n.kind!=='wisp')drawTail(x,l,px,py,MR*(n.kind==='nyudo'?2.5:1.9),MR*.55,KCOL[n.kind],al*.8);
  const bob=Math.sin(G.t*5+n.t*3)*MR*.06;
  if(n.kind==='armor2'){drawSpr(x,'armor',px,py+bob,1,al);x.strokeStyle='rgba(255,230,180,.8)';x.lineWidth=1.5;x.beginPath();x.moveTo(px-MR*.3,py-MR*.5);x.lineTo(px+MR*.05,py-MR*.05);x.lineTo(px-MR*.1,py+MR*.3);x.stroke()}
  else drawSpr(x,k,px,py+bob,n.kind==='wisp'?1:1,al);
  if(f<.12&&f>-.05&&!n.decoy){x.globalCompositeOperation='lighter';drawSpr(x,k==='armor2'?'armor':k,px,py+bob,1,(1-Math.abs(f)/.12)*.25,true);x.globalCompositeOperation='source-over'}}}

// --- 効果 ---
function gatePt(l,m=1){return[CX+DIRS[l][0]*R*m,CY+DIRS[l][1]*R*m]}
function fxSlash(l,hit){POSE={d:l,t:G.t};SLASH.push({l,t:G.t,hit,big:okugi()})}
function fxHit(n,r){const [px,py]=gatePt(n.lane,1.05),k=n.kind==='armor2'?'armor':n.kind;
 const cut=DANG[n.lane]+Math.PI/2+(Math.random()-.5)*.8;
 if(n.kind==='armor'&&n.link){sparks(px,py,'#ffe6a0',10,180);fxText(n.lane,{p:'極',g:'良',b:'可'}[r],{p:'#ffd76a',g:'#f4efe0',b:'#8aa8c8'}[r]);return}
 for(const s of [-1,1])HALF.push({k,x:px,y:py,cut,s,t:G.t,vx:Math.cos(cut+Math.PI/2)*s*90+DIRS[n.lane][0]*40,vy:Math.sin(cut+Math.PI/2)*s*90+DIRS[n.lane][1]*40-30,vr:s*(2+Math.random()*3)});
 sparks(px,py,r==='p'?'#ffd76a':'#ffffff',r==='p'?18:10,r==='p'?260:180);ink(px,py,n.kind==='wisp'?'#4a8aff':'#5a0a0a',6);
 fxText(n.lane,{p:'極',g:'良',b:'可'}[r],{p:'#ffd76a',g:'#f4efe0',b:'#8aa8c8'}[r]);
 if(r==='p'&&SV.set.shake)SHAKE={a:2,t:G.t}}
function fxHoldOk(n){const [px,py]=gatePt(n.lane,1.05);for(const s of [-1,1])HALF.push({k:'nyudo',x:px,y:py,cut:DANG[n.lane]+Math.PI/2,s,t:G.t,vx:DIRS[n.lane][1]*s*90,vy:-DIRS[n.lane][0]*s*90-30,vr:s*2});sparks(px,py,'#cfe6ff',20,240);fxText(n.lane,'抜','#cfe6ff')}
function fxMissed(n,ward){const [px,py]=gatePt(n.lane,.6);sparks(px,py,ward?'#ffe9a0':'#ff4a3a',12,160);if(!ward){FLASH={c:'rgba(200,20,20,',t:G.t,d:.35};if(SV.set.shake)SHAKE={a:7,t:G.t}}}
function fxDecoy(n){const [px,py]=gatePt(n.lane,1.1);sparks(px,py,'#c070ff',24,220);FLASH={c:'rgba(120,20,180,',t:G.t,d:.45};if(SV.set.shake)SHAKE={a:6,t:G.t}}
function fxOkugi(){FLASH={c:'rgba(255,215,106,',t:G.t,d:.6};for(let d=0;d<4;d++)SLASH.push({l:d,t:G.t,hit:true,big:true});sparks(CX,CY,'#ffd76a',60,420)}
function fxBossDown(){FLASH={c:'rgba(255,255,255,',t:G.t,d:.8};sparks(CX,MASTERY(),NIGHTS[G.song.ni].acc,90,520);if(SV.set.shake)SHAKE={a:12,t:G.t};TXT.push({x:CX,y:CY-R*2.2,s:'主　討伐',c:'#ffd76a',t:G.t,big:1})}
function fxText(l,s,c){const a=DANG[l]+.62,px=CX+Math.cos(a)*R*1.85,py=CY+Math.sin(a)*R*1.85;TXT.push({x:px,y:py,s,c,t:G.t})}
function sparks(px,py,c,n,sp){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.3+Math.random()*.7);FX.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,t:G.t,life:.35+Math.random()*.35,ty:0})}}
function ink(px,py,c,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=40+Math.random()*80;FX.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,t:G.t,life:.5,ty:1,s:3+Math.random()*5})}}
function drawFx(x,dt){
 // 斬撃
 x.globalCompositeOperation='lighter';
 for(let i=SLASH.length-1;i>=0;i--){const s=SLASH[i],u=(G.t-s.t)/(s.big?.3:.17);if(u>1){SLASH.splice(i,1);continue}
  const a=DANG[s.l],sp=s.big?1.6:1.1,rad=R*(s.big?1.9:1.35),a0=a-sp/2,a1=a0+sp*Math.min(1,u*2.2);
  x.globalAlpha=(1-u)*(s.hit?1:.45);x.fillStyle=s.big?'#ffe08a':'#f4f8ff';x.beginPath();x.arc(CX,CY,rad,a0,a1);x.arc(CX+Math.cos(a)*R*.25,CY+Math.sin(a)*R*.25,rad*.92,a1,a0,true);x.fill();
  x.globalAlpha=(1-u)*.35;x.lineWidth=R*.25;x.strokeStyle=s.big?'#ffb040':'#8ac0ff';x.beginPath();x.arc(CX,CY,rad*.95,a0,a1);x.stroke()}
 x.globalAlpha=1;x.globalCompositeOperation='source-over';
 // 割れた面
 for(let i=HALF.length-1;i>=0;i--){const h=HALF[i],u=(G.t-h.t)/.5;if(u>1){HALF.splice(i,1);continue}const tt=G.t-h.t;
  const s=SPR[h.k],z=s.size;x.save();x.translate(h.x+h.vx*tt,h.y+h.vy*tt+120*tt*tt);x.rotate(h.vr*tt);x.globalAlpha=1-u*u;
  x.rotate(h.cut);x.beginPath();x.rect(-z,h.s>0?0:-z,z*2,z);x.clip();x.rotate(-h.cut);x.drawImage(s.c,-z/2,-z/2,z,z);x.restore()}
 x.globalAlpha=1;
 // 火花
 for(let i=FX.length-1;i>=0;i--){const p=FX[i],u=(G.t-p.t)/p.life;if(u>1){FX.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92;
  if(p.ty){x.globalAlpha=(1-u)*.7;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.s*(1-u*.5),0,TAU);x.fill()}
  else{x.globalCompositeOperation='lighter';x.globalAlpha=1-u;x.strokeStyle=p.c;x.lineWidth=1.6;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);x.stroke();x.globalCompositeOperation='source-over'}}
 x.globalAlpha=1;
 // 文字
 x.textAlign='center';x.textBaseline='middle';
 for(let i=TXT.length-1;i>=0;i--){const t=TXT[i],u=(G.t-t.t)/(t.big?1.6:.55);if(u>1){TXT.splice(i,1);continue}
  const sz=t.big?Math.min(W*.12,64):R*.5*(u<.15?1+(.15-u)*3:1);x.font=`800 ${sz}px "Shippori Mincho B1",serif`;x.globalAlpha=1-u*u;
  x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.6)';x.strokeText(t.s,t.x,t.y-u*16);x.fillStyle=t.c;x.fillText(t.s,t.x,t.y-u*16)}
 x.globalAlpha=1}

// --- 一枚の絵 ---
let lastT=0;
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-(lastT||now))/1000);lastT=now;G.t=now/1000;
 if(G.mode==='play'&&!G.paused)updatePlay(now);
 const x=cx2;x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,W,H);
 const S=G.ns,pos=(G.mode==='play'||G.mode==='done')&&S?(G.paused?S.pausePos:_cp):G.t;
 const bt=G.song?G.song.beat:.6,beatPh=((pos/bt)%1+1)%1;
 let sh=0;if(SHAKE.a){const u=G.t-SHAKE.t;if(u<.25)sh=SHAKE.a*(1-u/.25);else SHAKE.a=0}
 if(sh)x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 drawAmb(x,G.paused?0:dt,beatPh);
 if(G.song&&NIGHTS[G.song.ni].fx==='hanabi'||(!G.song&&NIGHTS[G.titleNight].fx==='hanabi')){drawHanabi(x,G.paused?0:dt);if(!G.song&&Math.random()<dt*.5)hanabi()}
 if(S&&G.song&&(G.mode==='play'||G.mode==='done'))drawMaster(x,S,pos);
 drawRing(x,beatPh,pos);
 if(S&&(G.mode==='play'||G.mode==='done'))drawNotes(x,pos);
 drawPlayer(x,beatPh,pos);
 drawFx(x,G.paused?0:dt);
 if(S&&(G.mode==='play')&&S.combo>=5){x.textAlign='center';x.textBaseline='alphabetic';x.font=`800 ${R*.62}px "Shippori Mincho B1",serif`;x.fillStyle='rgba(241,230,208,.85)';const qx=CX-R*2.05,qy=CY-R*1.75;x.fillText(S.combo,qx,qy);x.font=`700 ${Math.max(11,R*.24)}px "Zen Kaku Gothic New",sans-serif`;x.fillStyle='rgba(233,196,106,.8)';x.fillText('連　×'+multOf(S).toFixed(2),qx,qy+R*.3)}
 if(okugi()){x.fillStyle='rgba(255,200,90,.07)';x.fillRect(-10,-10,W+20,H+20)}
 if(FLASH){const u=(G.t-FLASH.t)/FLASH.d;if(u>1)FLASH=null;else{x.fillStyle=FLASH.c+((1-u)*.28)+')';x.fillRect(-10,-10,W+20,H+20)}}
 hudTick()}
