
// ============ 描画 ============
const HAIR='#1c1814',HAIR_OLD='#a3a29a';
function ell(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()}
function drawFace(c,x,y,S,f,o={}){
  const t=o.t||0,old=f.age==='老',mid=f.age==='中年',hc=old?HAIR_OLD:mid&&f.feat!=='なし'&&f.hair==='ronin'?'#2a2420':HAIR;
  const rx=[.82,.74,.84][f.shape]*S,ry=[.94,1.06,.92][f.shape]*S;
  // 体
  c.save();
  c.fillStyle=f.kimono;c.beginPath();c.moveTo(x-2.4*S,y+3.6*S);c.quadraticCurveTo(x-2.2*S,y+1.5*S,x-.55*S,y+1.15*S);c.lineTo(x+.55*S,y+1.15*S);c.quadraticCurveTo(x+2.2*S,y+1.5*S,x+2.4*S,y+3.6*S);c.closePath();c.fill();
  if(f.pat===1){c.save();c.clip();c.strokeStyle=f.kim2;c.globalAlpha=.55;c.lineWidth=S*.08;for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(x+i*S*.36,y+1*S);c.lineTo(x+i*S*.4,y+3.6*S);c.stroke()}c.restore()}
  if(f.pat===2){c.save();c.clip();c.fillStyle='rgba(255,255,255,.18)';for(let i=-5;i<=5;i++)for(let j=0;j<5;j++){c.beginPath();c.arc(x+i*S*.42+(j%2)*S*.21,y+1.4*S+j*S*.45,S*.06,0,TAU);c.fill()}c.restore()}
  c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.moveTo(x-2.4*S,y+3.6*S);c.quadraticCurveTo(x-2.2*S,y+1.5*S,x-.55*S,y+1.15*S);c.lineTo(x-.9*S,y+3.6*S);c.fill();
  // 襟
  c.fillStyle=f.skin;c.beginPath();c.moveTo(x-.5*S,y+1.1*S);c.lineTo(x,y+2.3*S);c.lineTo(x+.5*S,y+1.1*S);c.fill();
  c.strokeStyle='#efe6d4';c.lineWidth=S*.16;c.beginPath();c.moveTo(x-.58*S,y+1.12*S);c.lineTo(x+.05*S,y+2.45*S);c.moveTo(x+.58*S,y+1.12*S);c.lineTo(x-.02*S,y+2.3*S);c.stroke();
  if(f.hair==='bald'){c.strokeStyle='#3a3530';c.lineWidth=S*.22;c.beginPath();c.moveTo(x-1.5*S,y+1.6*S);c.lineTo(x+.9*S,y+3.6*S);c.stroke()}
  // 首
  c.fillStyle=f.skin;c.fillRect(x-.34*S,y+.5*S,.68*S,.8*S);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(x-.34*S,y+.5*S,.68*S,.25*S);
  // 後ろ髪
  if(f.hair==='shimada'){ell(c,x,y-.15*S,rx*1.12,ry*1.02,hc);ell(c,x-.95*S,y-.25*S,.42*S,.55*S,hc);ell(c,x+.95*S,y-.25*S,.42*S,.55*S,hc);ell(c,x,y+.55*S,.55*S,.3*S,hc)}
  if(f.hair==='ronin'){ell(c,x,y-.18*S,rx*1.1,ry*1.02,hc);ell(c,x,y+.55*S,.62*S,.35*S,hc)}
  // 耳
  ell(c,x-rx*.98,y+.05*S,.14*S,.22*S,f.skin);ell(c,x+rx*.98,y+.05*S,.14*S,.22*S,f.skin);
  // 顔
  c.fillStyle=f.skin;c.beginPath();if(f.shape===2&&c.roundRect){c.roundRect(x-rx,y-ry,rx*2,ry*2,S*.5)}else c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
  const gr=c.createRadialGradient(x-rx*.3,y-ry*.4,S*.1,x,y,ry*1.1);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.14)');c.fillStyle=gr;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
  // 髪
  if(f.hair==='mage'||f.hair==='hachi'){
    c.fillStyle='rgba(120,140,160,.22)';c.beginPath();c.ellipse(x,y-ry*.55,rx*.72,ry*.42,0,Math.PI,TAU);c.fill();
    c.fillStyle=hc;for(const sd of[-1,1]){c.beginPath();c.moveTo(x+sd*rx*1.02,y+.2*S);c.quadraticCurveTo(x+sd*rx*1.08,y-ry*.75,x+sd*rx*.55,y-ry*.88);c.lineTo(x+sd*rx*.62,y-ry*.55);c.quadraticCurveTo(x+sd*rx*.86,y-ry*.2,x+sd*rx*.8,y+.12*S);c.fill()}
    c.beginPath();if(c.roundRect)c.roundRect(x-.13*S,y-ry-.28*S,.26*S,.62*S,.12*S);else c.rect(x-.13*S,y-ry-.28*S,.26*S,.62*S);c.fill();
    c.fillRect(x-.18*S,y-ry+.18*S,.36*S,.12*S);
    if(f.hair==='hachi'){c.fillStyle='#f2efe6';c.beginPath();c.moveTo(x-rx*1.03,y-ry*.38);c.quadraticCurveTo(x,y-ry*.55,x+rx*1.03,y-ry*.38);c.lineTo(x+rx*1.03,y-ry*.22);c.quadraticCurveTo(x,y-ry*.4,x-rx*1.03,y-ry*.22);c.fill()}
  }
  if(f.hair==='ronin'){c.fillStyle=hc;c.beginPath();c.moveTo(x-rx*1.04,y+.1*S);c.quadraticCurveTo(x-rx*1.15,y-ry*1.15,x,y-ry*1.08);c.quadraticCurveTo(x+rx*1.15,y-ry*1.15,x+rx*1.04,y+.1*S);
    for(let i=4;i>=-4;i--){c.lineTo(x+i*rx*.24,y-ry*.42+((i&1)?.14*S:0))}c.fill();
    c.fillStyle='rgba(40,34,30,.35)';for(let i=0;i<40;i++){const a=Math.PI*.15+i/40*Math.PI*.7,rr=ry*.86;c.fillRect(x+Math.cos(a)*rx*.8-1,y+Math.sin(a)*rr-1,S*.04,S*.04)}}
  if(f.hair==='bald'){c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.ellipse(x-rx*.25,y-ry*.65,rx*.3,ry*.14,-.3,0,TAU);c.fill()}
  if(f.hair==='shimada'){c.fillStyle=hc;c.beginPath();c.moveTo(x-rx*1.05,y+.1*S);c.quadraticCurveTo(x-rx*1.1,y-ry*1.05,x,y-ry*1.02);c.quadraticCurveTo(x+rx*1.1,y-ry*1.05,x+rx*1.05,y+.1*S);c.quadraticCurveTo(x+rx*.8,y-ry*.5,x,y-ry*.62);c.quadraticCurveTo(x-rx*.8,y-ry*.5,x-rx*1.05,y+.1*S);c.fill();
    ell(c,x,y-ry-.38*S,.72*S,.42*S,hc);ell(c,x,y-ry-.38*S,.28*S,.3*S,'rgba(255,255,255,.06)');
    c.fillStyle='#c9a45a';c.beginPath();c.ellipse(x,y-ry-.08*S,.5*S,.16*S,0,Math.PI,TAU);c.fill();c.fillStyle='#8a2a20';c.beginPath();c.ellipse(x,y-ry-.08*S,.36*S,.1*S,0,Math.PI,TAU);c.fill();
    c.strokeStyle='#d8c070';c.lineWidth=S*.05;c.beginPath();c.moveTo(x+.4*S,y-ry-.5*S);c.lineTo(x+1.05*S,y-ry-.85*S);c.stroke();ell(c,x+1.08*S,y-ry-.87*S,.08*S,.08*S,'#b8322a')}
  // 皺
  if(old){c.strokeStyle='rgba(90,60,40,.4)';c.lineWidth=S*.03;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-.35*S,y-ry*.45+i*S*.1);c.quadraticCurveTo(x,y-ry*.5+i*S*.1,x+.35*S,y-ry*.45+i*S*.1);c.stroke()}
    c.beginPath();c.moveTo(x-.3*S,y+.25*S);c.quadraticCurveTo(x-.42*S,y+.45*S,x-.32*S,y+.62*S);c.moveTo(x+.3*S,y+.25*S);c.quadraticCurveTo(x+.42*S,y+.45*S,x+.32*S,y+.62*S);c.stroke()}
  // 眉と目
  const blink=((t*.37+f.eye*7)%4)<.08;const nerv=o.nervous?Math.sin(t*2.7+f.eye*9):0;
  const dx=(o.nervous?(nerv>.3?.07:nerv<-.3?-.07:0):0)*S+(o.look||0)*S*.05;
  const thick=f.feat==='太い眉',fem=f.sex==='f';
  c.strokeStyle=old?'#8a8880':HAIR;c.lineCap='round';c.lineWidth=S*(thick?.12:fem?.035:.06);
  for(const sd of[-1,1]){c.beginPath();c.moveTo(x+sd*.18*S,y-.26*S-(o.nervous?.03*S:0));c.quadraticCurveTo(x+sd*.34*S,y-(.34+f.brow*.1)*S,x+sd*.52*S,y-.26*S+(o.nervous&&sd>0?.05*S:0));c.stroke()}
  for(const sd of[-1,1]){const ex=x+sd*.33*S,ey=y-.04*S;
    if(blink){c.lineWidth=S*.035;c.beginPath();c.moveTo(ex-.12*S,ey);c.lineTo(ex+.12*S,ey);c.stroke();continue}
    ell(c,ex,ey,.13*S,.065*S,'#f4efe4');c.save();c.beginPath();c.ellipse(ex,ey,.13*S,.065*S,0,0,TAU);c.clip();ell(c,ex+dx,ey,.065*S,.065*S,'#1e1610');c.restore();
    c.lineWidth=S*.03;c.beginPath();c.ellipse(ex,ey,.13*S,.065*S,0,Math.PI*1.05,Math.PI*1.95);c.stroke()}
  // 鼻と口
  c.strokeStyle='rgba(90,60,40,.55)';c.lineWidth=S*.035;c.beginPath();c.moveTo(x+.02*S,y+.05*S);c.quadraticCurveTo(x+.1*S,y+.25*S,x-.06*S,y+.3*S);c.stroke();
  if(f.feat==='口ひげ'){c.fillStyle=old?'#b0aea6':HAIR;c.beginPath();c.moveTo(x,y+.38*S);c.quadraticCurveTo(x-.3*S,y+.33*S,x-.4*S,y+.52*S);c.quadraticCurveTo(x-.2*S,y+.45*S,x,y+.47*S);c.quadraticCurveTo(x+.2*S,y+.45*S,x+.4*S,y+.52*S);c.quadraticCurveTo(x+.3*S,y+.33*S,x,y+.38*S);c.fill()}
  const talk=o.talk?Math.abs(Math.sin(t*14))*.09*S:0;
  if(talk>.01*S){ell(c,x,y+.56*S,.13*S,talk,'#5a2a22')}else{c.strokeStyle=fem?'#a8443a':'rgba(80,45,35,.8)';c.lineWidth=S*(fem?.06:.04);c.beginPath();c.moveTo(x-.15*S,y+.56*S);c.quadraticCurveTo(x,y+(o.nervous?.53:.6)*S,x+.15*S,y+.56*S);c.stroke()}
  if(fem){ell(c,x-.45*S,y+.25*S,.14*S,.08*S,'rgba(230,110,110,.22)');ell(c,x+.45*S,y+.25*S,.14*S,.08*S,'rgba(230,110,110,.22)')}
  // 特徴
  if(f.feat==='左頬にほくろ'){ell(c,x+.42*S,y+.3*S,.05*S,.05*S,'#2a1a10')}
  if(f.feat==='右目に傷'){c.strokeStyle='rgba(150,50,45,.85)';c.lineWidth=S*.045;c.beginPath();c.moveTo(x-.55*S,y-.42*S);c.lineTo(x-.14*S,y+.22*S);c.stroke();c.lineWidth=S*.025;for(let i=1;i<4;i++){const px=lerp(x-.55*S,x-.14*S,i/4),py=lerp(y-.42*S,y+.22*S,i/4);c.beginPath();c.moveTo(px-.06*S,py+.03*S);c.lineTo(px+.06*S,py-.03*S);c.stroke()}}
  // 笠
  if(f.hair==='kasa'){c.fillStyle='#c8a25a';c.beginPath();c.moveTo(x-1.7*S,y-.42*S);c.quadraticCurveTo(x,y-1.65*S,x+1.7*S,y-.42*S);c.quadraticCurveTo(x,y-.62*S,x-1.7*S,y-.42*S);c.fill();
    c.strokeStyle='rgba(110,80,30,.55)';c.lineWidth=S*.025;for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(x,y-1.22*S);c.lineTo(x+i*.27*S,y-.48*S-Math.abs(i)*.0*S);c.stroke()}
    c.strokeStyle='#efe6d4';c.lineWidth=S*.04;c.beginPath();c.moveTo(x-.8*S,y-.5*S);c.quadraticCurveTo(x-.8*S,y+.8*S,x,y+.95*S);c.quadraticCurveTo(x+.8*S,y+.8*S,x+.8*S,y-.5*S);c.stroke()}
  // 汗
  if(o.nervous&&o.sweat){const k=(t*.6)%1;c.globalAlpha=1-k;c.fillStyle='#bfe0ff';c.beginPath();const sx=x+rx*.82,sy=y-.3*S+k*.6*S;c.moveTo(sx,sy-.14*S);c.quadraticCurveTo(sx+.1*S,sy,sx,sy+.06*S);c.quadraticCurveTo(sx-.1*S,sy,sx,sy-.14*S);c.fill();c.globalAlpha=1}
  c.restore()}

// 印
const sealCache={};
function sealURL(k,sh,col='#b8322a'){const key=k+sh+col;if(sealCache[key])return sealCache[key];const s=120,c2=document.createElement('canvas');c2.width=c2.height=s;const c=c2.getContext('2d');
  c.strokeStyle=col;c.fillStyle=col;c.lineWidth=7;c.beginPath();const m=s/2;
  if(sh==='circle')c.arc(m,m,50,0,TAU);
  else if(sh==='square')c.rect(14,14,92,92);
  else if(sh==='oct'){for(let i=0;i<8;i++){const a=Math.PI/8+i*TAU/8;c.lineTo(m+Math.cos(a)*52,m+Math.sin(a)*52)}c.closePath()}
  else{c.ellipse(m,38,26,24,0,0,TAU);c.moveTo(m+36,80);c.ellipse(m,80,36,30,0,0,TAU)}
  c.stroke();c.font=`800 ${sh==='gourd'?44:58}px "Shippori Mincho B1",serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(k,m,sh==='gourd'?80:m+3);
  // かすれ
  c.globalCompositeOperation='destination-out';const r=rng(k.charCodeAt(0)*31+sh.length);for(let i=0;i<90;i++){c.globalAlpha=.3+r()*.5;c.beginPath();c.arc(r()*s,r()*s,1+r()*2.6,0,TAU);c.fill()}
  return sealCache[key]=c2.toDataURL()}
// 手配書の似顔
function portraitURL(f){const s=240,c2=document.createElement('canvas');c2.width=c2.height=s;const c=c2.getContext('2d');
  c.fillStyle='#e9dcc0';c.fillRect(0,0,s,s);const tmp=document.createElement('canvas');tmp.width=tmp.height=s;const tc=tmp.getContext('2d');
  drawFace(tc,s/2,s*.46,s*.2,Object.assign({},f,{kimono:'#5a5048',pat:0}),{t:1});
  c.filter='grayscale(1) sepia(.5) contrast(1.2)';c.drawImage(tmp,0,0);c.filter='none';
  c.strokeStyle='rgba(60,40,20,.5)';c.lineWidth=4;c.strokeRect(4,4,s-8,s-8);return c2.toDataURL()}

// 景色
let mtn=null,gateC=null;
function buildScene(){const w=SC.w,h=SC.h;mtn=document.createElement('canvas');mtn.width=Math.round(w*DPR);mtn.height=Math.round(h*DPR);const c=mtn.getContext('2d');c.scale(DPR,DPR);
  const r=rng(77);const hz=h*.56;
  [[.30,'#5a6a86',.22],[.38,'#46546c',.16],[.47,'#33405a',.1]].forEach(([y0,col,amp],li)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);let yy=h*y0;const ph=r()*9;
    for(let x=0;x<=w+8;x+=8){yy=h*y0-Math.sin(x/w*3.3+ph)*h*amp*.5-Math.sin(x/w*9.1+ph*2)*h*amp*.18-(r()-.5)*2;c.lineTo(x,yy)}c.lineTo(w,h);c.fill()});
  // 杉
  c.fillStyle='#1f2a24';for(let i=0;i<34;i++){const x=r()*w,y=hz+r()*h*.04,s=h*(.05+r()*.05);c.beginPath();c.moveTo(x,y-s*1.8);c.lineTo(x-s*.4,y);c.lineTo(x+s*.4,y);c.fill()}
  // 地面と道
  const gg=c.createLinearGradient(0,hz,0,h);gg.addColorStop(0,'#4a4430');gg.addColorStop(1,'#2e281c');c.fillStyle=gg;c.fillRect(0,hz,w,h-hz);
  c.fillStyle='#8a7a5a';c.beginPath();c.moveTo(-w*.1,h*.86);c.quadraticCurveTo(w*.4,h*.66,w*.78,h*.62);c.lineTo(w*.86,h*.62);c.quadraticCurveTo(w*.5,h*.74,w*.2,h*.95);c.lineTo(-w*.1,h*.95);c.fill();
  // 柵
  c.strokeStyle='#3a2a1a';c.lineWidth=Math.max(2,h*.006);for(let x=w*.86;x<w;x+=h*.03){c.beginPath();c.moveTo(x,h*.63);c.lineTo(x,h*.555);c.stroke()}
  c.beginPath();c.moveTo(w*.86,h*.575);c.lineTo(w,h*.575);c.moveTo(w*.86,h*.6);c.lineTo(w,h*.6);c.stroke();
  for(let x=w*.7;x>w*.45;x-=h*.03){c.beginPath();c.moveTo(x,h*.6-(w*.7-x)*.0);c.lineTo(x,h*.55);c.stroke()}
  // 冠木門
  const gx=w*.8,gy=h*.63,gh=h*.3,gw=Math.min(w*.16,h*.3);c.fillStyle='#3e2a18';c.fillRect(gx-gw/2,gy-gh,gh*.06,gh);c.fillRect(gx+gw/2-gh*.06,gy-gh,gh*.06,gh);
  c.fillRect(gx-gw*.68,gy-gh*.98,gw*1.36,gh*.08);c.fillRect(gx-gw/2,gy-gh*.78,gw,gh*.04);
  c.fillStyle='#2a2018';c.beginPath();c.moveTo(gx-gw*.78,gy-gh*.98);c.lineTo(gx,gy-gh*1.16);c.lineTo(gx+gw*.78,gy-gh*.98);c.fill();
  c.fillStyle='#e8dcc0';c.fillRect(gx-gh*.06,gy-gh*.74,gh*.12,gh*.32);c.fillStyle='#1b1712';c.font=`800 ${gh*.08}px "Shippori Mincho B1",serif`;c.textAlign='center';c.fillText('関',gx,gy-gh*.62);c.fillText('所',gx,gy-gh*.5);
  // 番所の屋根（右手前）
  c.fillStyle='#262018';c.beginPath();c.moveTo(w*.9,0);c.lineTo(w,0);c.lineTo(w,h*.16);c.lineTo(w*.84,h*.1);c.fill();
  bgDirty=false}
function skyCol(p){const K=[[0,[250,210,160],[150,170,200]],[.25,[170,200,230],[120,160,210]],[.6,[190,205,220],[110,150,200]],[.85,[240,150,90],[120,90,130]],[1,[200,90,70],[50,40,80]]];
  let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],k=clamp((p-a[0])/(b[0]-a[0]),0,1);
  const m=(u,v)=>`rgb(${u.map((x,j)=>Math.round(lerp(x,v[j],k))).join(',')})`;return[m(a[2],b[2]),m(a[1],b[1])]}
function drawScene(st){const w=SC.w,h=SC.h;if(bgDirty||!mtn)buildScene();
  g.setTransform(DPR,0,0,DPR,0,0);const [top,bot]=skyCol(st.p);const sg=g.createLinearGradient(0,0,0,h*.56);sg.addColorStop(0,top);sg.addColorStop(1,bot);g.fillStyle=sg;g.fillRect(0,0,w,h*.6);
  // 日
  const sx=lerp(w*.1,w*.95,st.p),sy=h*(.42-Math.sin(st.p*Math.PI)*.3);const sgr=g.createRadialGradient(sx,sy,0,sx,sy,h*.12);sgr.addColorStop(0,'rgba(255,240,200,.95)');sgr.addColorStop(.25,'rgba(255,220,160,.5)');sgr.addColorStop(1,'rgba(255,200,140,0)');g.fillStyle=sgr;g.fillRect(sx-h*.12,sy-h*.12,h*.24,h*.24);
  g.drawImage(mtn,0,0,w,h);
  if(st.p>.7){g.fillStyle=`rgba(80,30,40,${(st.p-.7)*.6})`;g.fillRect(0,0,w,h)}
  // 行列の影
  const hz=h*.62;g.fillStyle='rgba(20,16,12,.75)';for(let i=0;i<Math.min(st.queue,8);i++){const qx=w*(.08+i*.045),qy=hz+h*.12-i*h*.012,s=h*.028*(1-i*.05);g.beginPath();g.ellipse(qx,qy-s*2.2,s*.45,s*.5,0,0,TAU);g.fill();g.fillRect(qx-s*.55,qy-s*1.8,s*1.1,s*1.8);g.beginPath();g.moveTo(qx-s*.9,qy-s*2.4);g.lineTo(qx,qy-s*3.2);g.lineTo(qx+s*.9,qy-s*2.4);g.fill()}
  // 旅人
  if(st.tr){const T=st.tr;const S=Math.min(w*.13,h*.15);let x=w*.42,y=h*.47,sc=1;
    if(T.mode==='in'){x=lerp(-w*.2,x,easeO(T.k))}
    if(T.mode==='pass'){const k=T.k;x=lerp(x,w*.8,k);y=lerp(y,h*.44,k);sc=lerp(1,.25,k)}
    if(T.mode==='deny'){x=lerp(x,-w*.3,T.k)}
    g.save();g.translate(x,y);g.scale(sc,sc);g.globalAlpha=T.mode==='pass'?1-T.k*.6:1;
    drawFace(g,0,0,S,T.t.face,{t:st.time,nervous:T.t.nervous&&T.mode==='desk',sweat:true,talk:st.talk>0,look:T.mode==='desk'?0:1});g.restore();
    st.head={x:SC.x+x,y:SC.y+y-S*1.2,S}}
  // 帳場の縁
  const cy=h*.84;const wg=g.createLinearGradient(0,cy,0,h);wg.addColorStop(0,'#6a4a2c');wg.addColorStop(.12,'#4a3220');wg.addColorStop(1,'#2a1c10');g.fillStyle=wg;g.fillRect(0,cy,w,h-cy);
  g.fillStyle='rgba(255,220,170,.12)';g.fillRect(0,cy,w,2);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,cy+(h-cy)*i/4);g.lineTo(w,cy+(h-cy)*i/4);g.stroke()}
  // 夕暮れの灯
  if(st.p>.75){const a=(st.p-.75)*3;const lx=w*.93,ly=h*.2;const lg=g.createRadialGradient(lx,ly,0,lx,ly,h*.15);lg.addColorStop(0,`rgba(255,190,110,${.5*a})`);lg.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=lg;g.fillRect(lx-h*.15,ly-h*.15,h*.3,h*.3);g.fillStyle=`rgba(255,220,160,${a})`;g.fillRect(lx-h*.012,ly-h*.02,h*.024,h*.04)}
}
const easeO=k=>1-Math.pow(1-k,3);

// 町
function drawTown(cv2,T,o={}){const c=cv2.getContext('2d'),w=cv2.width,h=cv2.height;
  const sg=c.createLinearGradient(0,0,0,h);sg.addColorStop(0,o.fire?'#3a1410':'#141a2e');sg.addColorStop(1,o.fire?'#7a2a18':'#2a2a3a');c.fillStyle=sg;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,255,255,.8)';const r=rng(5);for(let i=0;i<40;i++){c.fillRect(r()*w,r()*h*.45,1.2,1.2)}
  c.fillStyle=o.fire?'#2a1410':'#1a1e2a';c.beginPath();c.moveTo(0,h*.6);for(let x=0;x<=w;x+=20)c.lineTo(x,h*.5-Math.sin(x/w*5)*h*.08);c.lineTo(w,h);c.lineTo(0,h);c.fill();
  c.fillStyle='#3a3226';c.fillRect(0,h*.82,w,h*.18);
  const shops=T.shops.slice().sort((a,b)=>a.at-b.at);const n=Math.max(shops.length,1);const bw=Math.min(78,(w-20)/Math.max(n,6));
  let x0=(w-bw*shops.length)/2;
  if(!shops.length){c.fillStyle='rgba(255,230,190,.6)';c.font='600 16px "Shippori Mincho B1",serif';c.textAlign='center';c.fillText('まだ店はない',w/2,h*.7)}
  shops.forEach((s,i)=>{const x=x0+i*bw,lv=s.lvl;const bh=s.burnt&&lv<=0?h*.12:h*(.22+Math.min(lv,5)*.05);const y=h*.82-bh;
    if(s.burnt&&lv<=0){c.fillStyle='#1a1410';c.fillRect(x+4,y+bh*.4,bw-8,bh*.6);c.strokeStyle='#0c0a08';c.lineWidth=3;c.beginPath();c.moveTo(x+8,y+bh);c.lineTo(x+14,y);c.moveTo(x+bw-10,y+bh);c.lineTo(x+bw-18,y+bh*.2);c.stroke();return}
    c.fillStyle='#4a3a2a';c.fillRect(x+3,y,bw-6,bh);c.fillStyle='#2a2018';c.beginPath();c.moveTo(x-2,y+4);c.lineTo(x+bw/2,y-bh*.18);c.lineTo(x+bw+2,y+4);c.fill();
    if(lv>=3){c.fillRect(x,y+bh*.45,bw,4)}
    c.fillStyle='rgba(255,200,120,.75)';c.fillRect(x+8,y+bh*.2,bw*.25,bh*.16);c.fillRect(x+bw-8-bw*.25,y+bh*.2,bw*.25,bh*.16);
    const nc=['#24344d','#7a2a20','#3e5a44','#5a4a6a'][s.type.length%4];c.fillStyle=nc;c.fillRect(x+6,y+bh*.62,bw-12,bh*.22);
    c.fillStyle='#f3e8d2';c.font=`800 ${Math.min(18,bw*.3)}px "Shippori Mincho B1",serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s.sk,x+bw/2,y+bh*.73);
    for(let k=0;k<Math.min(lv,5);k++){c.fillStyle='#e8b84a';c.fillRect(x+6+k*7,y+bh-6,4,4)}
    if(s.isNew){c.fillStyle='#ffd27a';c.font='700 11px "Zen Kaku Gothic New",sans-serif';c.fillText('新',x+bw/2,y-bh*.25)}
    // 提灯
    const lx=x+bw/2,ly=y+bh*.5;const lg=c.createRadialGradient(lx,ly,0,lx,ly,22);lg.addColorStop(0,'rgba(255,190,110,.35)');lg.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=lg;c.fillRect(lx-22,ly-22,44,44)});
  if(o.fire){c.globalCompositeOperation='lighter';for(let i=0;i<30;i++){const fx=r()*w,fy=h*.5+r()*h*.35;const fg=c.createRadialGradient(fx,fy,0,fx,fy,30);fg.addColorStop(0,'rgba(255,140,40,.35)');fg.addColorStop(1,'rgba(255,60,20,0)');c.fillStyle=fg;c.fillRect(fx-30,fy-30,60,60)}c.globalCompositeOperation='source-over'}
}
