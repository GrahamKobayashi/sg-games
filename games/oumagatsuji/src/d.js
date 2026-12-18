
// ============ 描画（一点透視の路地をコードだけで） ============
const cam={x:0,y:1.55,z:-1,yaw:0,bob:0};
let sc=null,T=0,progress=0,state='title';
const NEAR=.12;
let SKY=null,FOG=[0,0,0],AMB=1,LIT=[255,170,110];
function hueRot(c,deg){if(!deg)return c;const a=deg*Math.PI/180,co=Math.cos(a),si=Math.sin(a);const m=[.213+co*.787-si*.213,.715-co*.715-si*.715,.072-co*.072+si*.928,.213-co*.213+si*.143,.715+co*.285+si*.140,.072-co*.072-si*.283,.213-co*.213-si*.787,.715-co*.715+si*.715,.072+co*.928+si*.072];
  return[clamp(c[0]*m[0]+c[1]*m[1]+c[2]*m[2],0,255),clamp(c[0]*m[3]+c[1]*m[4]+c[2]*m[5],0,255),clamp(c[0]*m[6]+c[1]*m[7]+c[2]*m[8],0,255)]}
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function skyCols(){const t=clamp(progress/GOAL,0,1)*.9,h=sc?sc.skyHue:0;
  const top=mix([52,36,86],[10,10,30],t),midc=mix([236,112,70],[52,34,78],t),hor=mix([255,196,126],[110,70,96],t);
  return[top,midc,hor].map(c=>hueRot(c,h))}
// 世界→カメラ
function tc(x,y,z){if(sc&&sc.mirror)x=-x;const dx=x-cam.x,dz=z-cam.z,co=Math.cos(cam.yaw),si=Math.sin(cam.yaw);return[dx*co-dz*si,y-cam.y-cam.bob,dx*si+dz*co]}
const sxy=(p)=>[cv.width/2+p[0]/p[2]*F,cv.height*.5-p[1]/p[2]*F];
function proj(x,y,z){const p=tc(x,y,z);if(p[2]<NEAR)return null;const s=sxy(p);s.push(p[2]);return s}
// 近平面で切った多角形
function clipPoly(P){const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)out.push(a);if(ia!==ib){const t=(NEAR-a[2])/(b[2]-a[2]);out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),NEAR])}}return out}
function lightAt(x,y,z){let l=0;if(!sc)return 0;for(const L of sc.lan){if(!L.lit||L.out)continue;const d=Math.abs(L.z-z);if(d>3.5)continue;const dd=Math.hypot(L.x-x,L.y-y,d);if(dd<3.4)l+=(1-dd/3.4)*.55}return Math.min(1,l)}
function shade(c,x,y,z,depth,emis=0){let k=AMB*(1-emis)+emis;let r=c[0]*k,g_=c[1]*k,b=c[2]*k;if(!emis){const l=lightAt(x,y,z);r+=LIT[0]*l*.5*c[0]/180;g_+=LIT[1]*l*.5*c[1]/180;b+=LIT[2]*l*.4*c[2]/180}
  const f=1-Math.exp(-Math.max(0,depth)/(sc&&sc.fx.dark&&z>sc.L+3?6:34));const o=mix([r,g_,b],FOG,f*(emis?.6:1));return`rgb(${o[0]|0},${o[1]|0},${o[2]|0})`}
function poly(pts,c,emis=0,stroke){const C=pts.map(p=>tc(p[0],p[1],p[2]));const cp=clipPoly(C);if(cp.length<3)return false;
  let cx=0,cy=0,cz=0;for(const p of pts){cx+=p[0];cy+=p[1];cz+=p[2]}cx/=pts.length;cy/=pts.length;cz/=pts.length;let dep=0;for(const p of C)dep+=p[2];dep/=C.length;
  g.beginPath();cp.forEach((p,i)=>{const s=sxy(p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath();g.fillStyle=typeof c==='string'?c:shade(c,cx,cy,cz,dep,emis);g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=DPR;g.stroke()}return true}
function line(a,b,c,w=1){const A=tc(...a),B=tc(...b);if(A[2]<NEAR&&B[2]<NEAR)return;let p=A,q=B;if(p[2]<NEAR){const t=(NEAR-p[2])/(q[2]-p[2]);p=[lerp(p[0],q[0],t),lerp(p[1],q[1],t),NEAR]}if(q[2]<NEAR){const t=(NEAR-q[2])/(p[2]-q[2]);q=[lerp(q[0],p[0],t),lerp(q[1],p[1],t),NEAR]}
  const s=sxy(p),e=sxy(q);g.strokeStyle=typeof c==='string'?c:shade(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,(p[2]+q[2])/2);g.lineWidth=Math.max(DPR*.6,w);g.beginPath();g.moveTo(s[0],s[1]);g.lineTo(e[0],e[1]);g.stroke()}
// 壁の面（x=一定）に (z,y) で多角形
const wallP=(s,pts,c,emis,off=0)=>poly(pts.map(([z,y])=>[s*(HW-off),y,z]),c,emis);
const circleOnWall=(s,z,y,r,c,emis,off=0,n=12)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*TAU;P.push([z+Math.cos(a)*r,y+Math.sin(a)*r])}return wallP(s,P,c,emis,off)};
// 看板など z=一定 の面にアフィンで描く
function planeZ(x0,x1,y0,y1,z,fn){let A=proj(x0,y1,z),B=proj(x1,y1,z);if(!A||!B)return;let xl=x0;if(A[0]>B[0]){const t=A;A=B;B=t;xl=x1}const C=proj(xl,y0,z);if(!C)return;const w=Math.abs(x1-x0),h=y1-y0;
  g.save();g.setTransform((B[0]-A[0])/w/100,(B[1]-A[1])/w/100,(C[0]-A[0])/h/100,(C[1]-A[1])/h/100,A[0],A[1]);fn(w*100,h*100,A[2]);g.restore()}

// ---------- 店の正面 ----------
function drawShop(s){const S=s.side,z0=s.z0,z1=s.z1,zm=(z0+z1)/2,w=z1-z0;
  if(s.kind==='gap'){poly([[S*HW,0,z0],[S*(HW+2.5),0,z0],[S*(HW+2.5),6,z0],[S*HW,6,z0]],[40,34,38]);poly([[S*HW,0,z1],[S*(HW+2.5),0,z1],[S*(HW+2.5),6,z1],[S*HW,6,z1]],[46,40,44]);
    poly([[S*(HW+2.5),0,z0],[S*(HW+2.5),0,z1],[S*(HW+2.5),6,z1],[S*(HW+2.5),6,z0]],[14,12,16]);return}
  // 一階
  wallP(S,[[z0,0],[z1,0],[z1,2.62],[z0,2.62]],s.base);
  if(s.kind==='shop'){const a=z0+.28,b=z1-.28;wallP(S,[[a,0],[b,0],[b,2.25],[a,2.25]],s.interior,.85,.01);
    for(const y of[.55,1.05,1.55])wallP(S,[[a+.1,y],[b-.1,y],[b-.1,y+.06],[a+.1,y+.06]],[90,60,40],.4,.02);
    const n=Math.max(3,Math.round((b-a)/.55)),pw=(b-a)/n,sw=sc.fx.norenUp?1:0;
    for(let i=0;i<n;i++){const za=a+i*pw+.02,zb=a+(i+1)*pw-.02,sway=sw?.55+.1*Math.sin(T*9+i):.04*Math.sin(T*1.3+i*.7+s.i),bot=sw?2.05:1.45;
      poly([[S*(HW-.03),2.28,za],[S*(HW-.03),2.28,zb],[S*(HW-.03-sway),bot,zb],[S*(HW-.03-sway),bot,za]],s.noren.col)}
    if(s.noren.crest!=='none'){const cy=1.92,cz=(a+b)/2,col=s.noren.col[0]>200?[60,40,40]:[236,228,210];
      if(s.noren.crest==='circle')circleOnWall(S,cz,cy,.16,col,0,.06);else if(s.noren.crest==='diamond')wallP(S,[[cz,cy+.2],[cz+.2,cy],[cz,cy-.2],[cz-.2,cy]],col,0,.06);else wallP(S,[[cz-.3,cy-.04],[cz+.3,cy-.04],[cz+.3,cy+.04],[cz-.3,cy+.04]],col,0,.06)}}
  else if(s.kind==='shutter'){const top=s.open?2.4:2.5,bot=s.open?1.15:0;wallP(S,[[z0+.1,bot],[z1-.1,bot],[z1-.1,top],[z0+.1,top]],[150,148,140],0,.01);
    for(let y=bot+.12;y<top;y+=.14)line([S*(HW-.012),y,z0+.1],[S*(HW-.012),y,z1-.1],[110,108,104],DPR);
    if(s.open){wallP(S,[[z0+.1,0],[z1-.1,0],[z1-.1,bot],[z0+.1,bot]],[4,3,6],0,.01);for(const d of[-.12,.12]){circleOnWall(S,zm+d,.62,.035,[255,40,40],1,.02,8)}}
    else wallP(S,[[z0+.1,0],[z1-.1,0],[z1-.1,.1],[z0+.1,.1]],[90,88,84],0,.015)}
  else if(s.kind==='house'){wallP(S,[[z0+.15,0],[z1-.15,0],[z1-.15,2.3],[z0+.15,2.3]],[54,38,28],0,.01);wallP(S,[[z0+.25,.15],[z1-.25,.15],[z1-.25,2.2],[z0+.25,2.2]],[255,190,120],.22,.012);
    for(let z=z0+.3;z<z1-.25;z+=.13)wallP(S,[[z,.15],[z+.05,.15],[z+.05,2.2],[z,2.2]],[70,50,36],0,.02);
    if(s.door){wallP(S,[[zm-.08,.0],[zm+.08,.0],[zm+.08,2.1],[zm-.08,2.1]],[2,2,4],0,.03);for(let k=0;k<4;k++)wallP(S,[[zm+.02,1.1+k*.07],[zm+.2,1.12+k*.07],[zm+.2,1.16+k*.07],[zm+.02,1.15+k*.07]],[226,214,200],.3,.04)}}
  // 二階
  wallP(S,[[z0,2.62],[z1,2.62],[z1,5.6],[z0,5.6]],s.up);
  wallP(S,[[z0,2.62],[z0+.08,2.62],[z0+.08,5.6],[z0,5.6]],[60,44,34],0,.005);
  const ww=Math.min(1.6,w*.42),wa=zm-ww/2,wb=zm+ww/2;wallP(S,[[wa,3.55],[wb,3.55],[wb,4.75],[wa,4.75]],s.win.lit?[255,200,130]:[34,30,36],s.win.lit?.8:0,.01);
  if(s.win.fig){circleOnWall(S,zm,4.32,.15,[10,8,10],0,.02);wallP(S,[[zm-.3,3.55],[zm+.3,3.55],[zm+.22,3.95],[zm-.22,3.95]],[10,8,10],0,.02)}
  for(let k=1;k<4;k++)wallP(S,[[wa+ww*k/4-.02,3.55],[wa+ww*k/4+.02,3.55],[wa+ww*k/4+.02,4.75],[wa+ww*k/4-.02,4.75]],[70,52,40],0,.02);
  wallP(S,[[wa,4.13],[wb,4.13],[wb,4.17],[wa,4.17]],[70,52,40],0,.02)}
function drawEave(s){if(s.kind==='gap')return;const S=s.side;poly([[S*HW,2.98,s.z0],[S*HW,2.98,s.z1],[S*(HW-.75),2.58,s.z1],[S*(HW-.75),2.58,s.z0]],s.roof);
  poly([[S*(HW-.75),2.58,s.z0],[S*(HW-.75),2.58,s.z1],[S*(HW-.75),2.5,s.z1],[S*(HW-.75),2.5,s.z0]],[26,22,26]);
  poly([[S*HW,5.6,s.z0],[S*HW,5.6,s.z1],[S*(HW-.45),5.75,s.z1],[S*(HW-.45),5.75,s.z0]],[30,26,30])}
function drawSign(s){const sg=s.sign,S=s.side,z=s.z0+.35;const xa=S*HW,xb=S*(HW-.78);
  poly([[xa,3.1,z],[xb,3.1,z],[xb,5.35,z],[xa,5.35,z]],sg.bg);poly([[xa,3.1,z+.06],[xb,3.1,z+.06],[xb,3.1,z],[xa,3.1,z]],[30,26,30]);
  if(sg.blank)return;
  planeZ(xa,xb,3.1,5.35,z,(w,h,d)=>{const f=1-Math.exp(-d/34);g.fillStyle=`rgb(${mix(sg.fg.map(v=>v*AMB+30*(1-AMB)),FOG,f).map(v=>v|0)})`;g.font=`800 ${w*.72}px "Shippori Mincho B1",serif`;g.textAlign='center';g.textBaseline='middle';
    const ch=[...sg.tx],n=ch.length,step=Math.min(w*.8,(h-.3)/n);if(sg.mirror){g.translate(w/2,0);g.scale(-1,1);g.translate(-w/2,0)}
    ch.forEach((c,i)=>g.fillText(c,w/2,h/2+(i-(n-1)/2)*step))})}

// ---------- 小物 ----------
function lanternDraw(l){let x=l.x,y=l.y;const sw=sc.fx.sway?Math.sin(T*2.2)*.22:Math.sin(T*1.1+l.ph)*.025;x+=sw;
  const P=proj(x,y,l.z);if(!P)return;const r=.2*F/P[2],dep=P[2];const top=proj(x-sw*.6,2.9,l.z);if(top){g.strokeStyle=shade([30,26,26],x,y,l.z,dep);g.lineWidth=Math.max(1,r*.06);g.beginPath();g.moveTo(top[0],top[1]);g.lineTo(P[0],P[1]-r*1.25);g.stroke()}
  const lit=l.lit&&!l.out,c=l.col;const gr=g.createRadialGradient(P[0]-r*.2,P[1]-r*.2,r*.1,P[0],P[1],r*1.2);
  gr.addColorStop(0,lit?shade(mix(c,[255,240,210],.6),x,y,l.z,dep,1):shade(c.map(v=>v*.35),x,y,l.z,dep));gr.addColorStop(1,lit?shade(c,x,y,l.z,dep,.9):shade(c.map(v=>v*.2),x,y,l.z,dep));
  g.fillStyle=gr;g.beginPath();g.ellipse(P[0],P[1],r,r*1.25,0,0,TAU);g.fill();
  g.strokeStyle=`rgba(60,10,10,${lit?.35:.6})`;g.lineWidth=Math.max(.6,r*.05);for(const k of[-.6,-.2,.2,.6]){g.beginPath();g.ellipse(P[0],P[1]+k*r*1.1,r*Math.sqrt(1-k*k),r*.12,0,0,Math.PI);g.stroke()}
  g.fillStyle=shade([20,16,16],x,y,l.z,dep);g.fillRect(P[0]-r*.6,P[1]-r*1.38,r*1.2,r*.28);g.fillRect(P[0]-r*.6,P[1]+r*1.12,r*1.2,r*.26);
  if(l.eye){g.fillStyle='#f4f0e6';g.beginPath();g.ellipse(P[0],P[1],r*.55,r*.32,0,0,TAU);g.fill();const lk=clamp((cam.x-l.x)*.2,-.25,.25);g.fillStyle='#120808';g.beginPath();g.arc(P[0]+lk*r,P[1],r*.2,0,TAU);g.fill()}
  l.sp=P;l.sr=r}
function bill(x,y,z){const P=proj(x,y,z);if(!P)return null;return{x:P[0],y:P[1],k:F/P[2],d:P[2]}}
function drawPole(p){const tx=-Math.sign(p.x)*p.tilt*7;const A=proj(p.x,0,p.z),B=proj(p.x+tx,7.2,p.z);if(!A||!B)return;const wa=.17*F/A[2],wb=.13*F/B[2];
  g.fillStyle=shade([96,92,88],p.x,3,p.z,A[2]);g.beginPath();g.moveTo(A[0]-wa,A[1]);g.lineTo(A[0]+wa,A[1]);g.lineTo(B[0]+wb,B[1]);g.lineTo(B[0]-wb,B[1]);g.fill();
  line([p.x+tx*.85-.7,6.2,p.z],[p.x+tx*.85+.7,6.2,p.z],[60,56,54],.09*F/A[2]);
  const C=proj(p.x+tx*.7,5.1,p.z+.0);if(C){const r=.2*F/C[2];g.fillStyle=shade([110,110,104],p.x,5,p.z,C[2]);g.fillRect(C[0]-r*.9,C[1]-r*1.4,r*1.8,r*2.6)}
  // 住所札
  const D=proj(p.x,2.1,p.z);if(D){const r=.12*F/D[2];g.fillStyle=shade([30,70,140],p.x,2,p.z,D[2]);g.fillRect(D[0]-r,D[1]-r*2.4,r*2,r*4.6)}}
function wirePts(w){const P=[];for(let i=0;i<=16;i++){const t=i/16;P.push([lerp(w.a[0],w.b[0],t),lerp(w.a[1],w.b[1],t)-w.sag*4*t*(1-t),lerp(w.a[2],w.b[2],t)])}return P}
function drawWire(w){const P=wirePts(w);for(let i=0;i<P.length-1;i++)line(P[i],P[i+1],[24,20,24],1.1*DPR)}
function drawCrow(c){const P=wirePts(sc.wires[c.w]),i=Math.min(15,c.t*16|0),t=c.t*16-i,p=[lerp(P[i][0],P[i+1][0],t),lerp(P[i][1],P[i+1][1],t)+.12,lerp(P[i][2],P[i+1][2],t)];const b=bill(...p);if(!b)return;const k=b.k*.28;
  g.fillStyle=shade([10,8,12],...p,b.d);g.beginPath();g.ellipse(b.x,b.y,k*.55,k*.42,0,0,TAU);g.fill();g.beginPath();g.arc(b.x+c.look*k*.35,b.y-k*.42,k*.26,0,TAU);g.fill();
  if(c.look){g.beginPath();g.moveTo(b.x+c.look*k*.55,b.y-k*.45);g.lineTo(b.x+c.look*k*.85,b.y-k*.38);g.lineTo(b.x+c.look*k*.55,b.y-k*.33);g.fill()}
  g.beginPath();g.moveTo(b.x-c.look*k*.4,b.y+k*.1);g.lineTo(b.x-c.look*k*.95,b.y+k*.35);g.lineTo(b.x-c.look*k*.4,b.y+k*.35);g.fill();
  if(c.red){g.fillStyle='#ff2a2a';for(const s of[-1,1]){g.beginPath();g.arc(b.x+s*k*.1,b.y-k*.45,k*.05,0,TAU);g.fill()}}}
function shadowAt(x,z,w,len){const d=-sc.shadow,a=[x-w,0.005,z],b=[x+w,.005,z],c2=[x+w*.7,.005,z+d*len],d2=[x-w*.7,.005,z+d*len];poly([a,b,c2,d2],`rgba(10,6,12,${.32*AMB+.1})`)}
function drawProp(p){const k=p.k||1;
  switch(p.type){
  case'vend':{const S=p.side,xa=S*HW,xb=S*(HW-.72),za=p.z-.45,zb=p.z+.45;const near=cam.z<p.z?za:zb;
    poly([[xa,0,near],[xb,0,near],[xb,1.85,near],[xa,1.85,near]],[170,170,176]);poly([[xa,1.85,za],[xb,1.85,za],[xb,1.85,zb],[xa,1.85,zb]],[150,150,156]);
    const red=p.col==='red';wallP(S,[[za,0],[zb,0],[zb,1.85],[za,1.85]],red?[220,40,40]:[236,240,250],red?.95:.85,.72);
    for(let r=0;r<3;r++)for(let i=0;i<4;i++){const zz=za+.12+i*.18,yy=1.25+r*.18;wallP(S,[[zz,yy],[zz+.1,yy],[zz+.1,yy+.13],[zz,yy+.13]],red?[90,0,0]:[[200,50,50],[50,120,200],[230,180,50],[60,160,90]][(i+r)%4],red?.5:.7,.73)}
    wallP(S,[[za+.1,.25],[zb-.1,.25],[zb-.1,.45],[za+.1,.45]],[30,30,34],0,.73);break}
  case'bike':{const S=p.side,x=S*(HW-.45),up=p.up?-1:1,base=p.up?.92:0,cy=base+.33*up;const wheel=zc=>{const P=[];for(let i=0;i<14;i++){const a=i/14*TAU;P.push([x,cy+Math.sin(a)*.33,zc+Math.cos(a)*.33])}const C=P.map(q=>proj(...q));if(C.some(q=>!q))return;g.strokeStyle=shade([30,30,34],x,.3,zc,C[0][2]);g.lineWidth=Math.max(1,.04*F/C[0][2]);g.beginPath();C.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.stroke()};
    wheel(p.z-.5);wheel(p.z+.5);const fr=[[p.z-.5,cy],[p.z-.05,base+.75*up],[p.z+.5,cy],[p.z+.3,base+.8*up],[p.z-.05,base+.75*up]];for(let i=0;i<fr.length-1;i++)line([x,fr[i][1],fr[i][0]],[x,fr[i+1][1],fr[i+1][0]],[150,40,40],.035*F/Math.max(1,p.z-cam.z));
    line([x,base+.8*up,p.z+.3],[x,base+.98*up,p.z+.38],[40,40,40],2*DPR);line([x-.2,base+.98*up,p.z+.38],[x+.2,base+.98*up,p.z+.38],[40,40,40],2*DPR);break}
  case'plant':{const b=bill(p.x,0,p.z);if(!b)return;const s=b.k*k;g.fillStyle=shade([150,80,50],p.x,.2,p.z,b.d);g.beginPath();g.moveTo(b.x-s*.2,b.y-s*.38);g.lineTo(b.x+s*.2,b.y-s*.38);g.lineTo(b.x+s*.15,b.y);g.lineTo(b.x-s*.15,b.y);g.fill();
    g.fillStyle=shade([50,92,46],p.x,.6,p.z,b.d);for(let i=0;i<6;i++){const a=-1.57+(i-2.5)*.42+Math.sin(T+i)*.02;g.beginPath();g.ellipse(b.x+Math.cos(a)*s*.22,b.y-s*.45+Math.sin(a)*s*.25,s*.16,s*.07,a,0,TAU);g.fill()}break}
  case'bench':{const S=p.side,xa=S*(HW-.2),xb=S*(HW-.75),za=p.z-.8,zb=p.z+.8;poly([[xa,.45,za],[xb,.45,za],[xb,.45,zb],[xa,.45,zb]],[120,84,54]);poly([[xb,.45,za],[xb,.45,zb],[xb,.38,zb],[xb,.38,za]],[90,60,40]);
    for(const z of[za+.1,zb-.1])poly([[xb+S*.05,0,z],[xb+S*.05,.4,z],[xb+S*.08,.4,z],[xb+S*.08,0,z]],[60,44,30]);break}
  case'cat':{const y=p.on==='bench'?.45:0,b=bill(p.x,y,p.z+(p.twin?0:0));if(!b)return;const s=b.k*.38*k;const c=p.col,dep=b.d;
    const look=p.watch?0:(p.look*(sc.mirror?-1:1)*(Math.cos(cam.yaw)>0?1:-1));
    g.fillStyle=shade(c,p.x,y,p.z,dep);g.beginPath();g.ellipse(b.x,b.y-s*.38,s*.42,s*.4,0,0,TAU);g.fill();
    const hx=b.x+look*s*.18,hy=b.y-s*.92;g.beginPath();g.arc(hx,hy,s*.26,0,TAU);g.fill();
    for(const e of[-1,1]){g.beginPath();g.moveTo(hx+e*s*.24,hy-s*.08);g.lineTo(hx+e*s*.2,hy-s*.42);g.lineTo(hx+e*s*.04,hy-s*.22);g.fill()}
    g.strokeStyle=shade(c,p.x,y,p.z,dep);g.lineWidth=s*.09;g.lineCap='round';g.beginPath();g.moveTo(b.x-look*s*.3,b.y-s*.1);g.quadraticCurveTo(b.x-look*s*.75,b.y-s*.15,b.x-look*s*.6+Math.sin(T*2)*s*.08,b.y-s*.62);g.stroke();
    const ec=p.watch?'#ffe24a':'#d8e86a';g.fillStyle=ec;if(look===0||p.watch){for(const e of[-1,1]){g.beginPath();g.ellipse(hx+e*s*.1,hy,s*.055,s*.07,0,0,TAU);g.fill()}g.fillStyle='#000';for(const e of[-1,1]){g.fillRect(hx+e*s*.1-s*.012,hy-s*.06,s*.024,s*.12)}}
    else{g.beginPath();g.ellipse(hx+look*s*.15,hy,s*.045,s*.06,0,0,TAU);g.fill()}
    break}
  case'poster':{const S=p.side,z=p.z,a=z-.28,b=z+.28;wallP(S,[[a,1.3],[b,1.3],[b,2.02],[a,2.02]],[236,230,214],0,.02);
    circleOnWall(S,z,1.62,.17,[50,46,48],0,.03);for(const e of[-1,1])wallP(S,[[z+e*.15,1.72],[z+e*.08,1.84],[z+e*.03,1.74]],[50,46,48],0,.03);
    const lk=p.eyes?clamp((cam.z-z)*.03,-.04,.04):0;for(const e of[-1,1]){circleOnWall(S,z+e*.07,1.65,.035,[240,220,90],0,.035,8);circleOnWall(S,z+e*.07+lk,1.65,.016,[10,10,10],0,.04,6)}
    wallP(S,[[a+.05,1.36],[b-.05,1.36],[b-.05,1.42],[a+.05,1.42]],[160,40,40],0,.03);break}
  case'jizo':{const b=bill(p.x,0,p.z);if(!b)return;const s=b.k*.7,dep=b.d;g.fillStyle=shade([140,136,128],p.x,.4,p.z,dep);g.beginPath();g.ellipse(b.x,b.y-s*.35,s*.28,s*.38,0,0,TAU);g.fill();g.beginPath();g.arc(b.x,b.y-s*.82,s*.18,0,TAU);g.fill();
    g.fillStyle=shade(p.bib,p.x,.5,p.z,dep);if(!p.turn){g.beginPath();g.moveTo(b.x-s*.22,b.y-s*.66);g.lineTo(b.x+s*.22,b.y-s*.66);g.lineTo(b.x,b.y-s*.35);g.fill();g.fillStyle=shade([90,86,80],p.x,.8,p.z,dep);for(const e of[-1,1])g.fillRect(b.x+e*s*.07-s*.03,b.y-s*.84,s*.06,s*.015)}
    else{g.fillRect(b.x-s*.2,b.y-s*.68,s*.4,s*.05);g.beginPath();g.moveTo(b.x,b.y-s*.66);g.lineTo(b.x+s*.06,b.y-s*.5);g.lineTo(b.x-s*.06,b.y-s*.5);g.fill()}
    g.fillStyle=shade([120,116,110],p.x,0,p.z,dep);g.fillRect(b.x-s*.36,b.y-s*.06,s*.72,s*.08);break}
  case'cmirror':{const A=proj(p.x,0,p.z),B=proj(p.x,2.4,p.z);if(!A||!B)return;const w=.05*F/A[2];g.fillStyle=shade([210,120,40],p.x,1,p.z,A[2]);g.fillRect(A[0]-w,B[1],w*2,A[1]-B[1]);
    const r=.42*F/B[2],cx=B[0]-r*.4,cy=B[1]-r*.6;g.fillStyle=shade([230,120,40],p.x,2.6,p.z,B[2]);g.beginPath();g.ellipse(cx,cy,r*1.08,r*1.08,0,0,TAU);g.fill();
    const gr=g.createLinearGradient(cx,cy-r,cx,cy+r);gr.addColorStop(0,shade(skyCols()[1],p.x,2.6,p.z,B[2],1));gr.addColorStop(.6,shade([60,50,60],p.x,2.6,p.z,B[2]));gr.addColorStop(1,shade([30,26,30],p.x,2.6,p.z,B[2]));g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,r*.92,r*.92,0,0,TAU);g.fill();
    if(p.fig){g.fillStyle='rgba(6,4,8,.95)';g.beginPath();g.arc(cx+r*.25,cy+r*.05,r*.12,0,TAU);g.fill();g.fillRect(cx+r*.15,cy+r*.15,r*.2,r*.5)}
    g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(cx-r*.3,cy-r*.35,r*.25,r*.12,-.6,0,TAU);g.fill();break}
  case'shadowman':{const d=-sc.shadow;poly([[p.x-.22,.006,p.z],[p.x+.22,.006,p.z],[p.x+.3,.006,p.z+d*3.6],[p.x-.3,.006,p.z+d*3.6]],`rgba(8,4,10,${.5*AMB+.15})`);
    const P=[];for(let i=0;i<10;i++){const a=i/10*TAU;P.push([p.x+Math.cos(a)*.26,.006,p.z+d*(3.9)+Math.sin(a)*.32])}poly(P,`rgba(8,4,10,${.5*AMB+.15})`);break}
  case'umbrella':{const b=bill(p.x,.25,p.z);if(!b)return;const s=b.k*.65;g.save();g.translate(b.x,b.y);g.rotate(-.5);for(let i=0;i<8;i++){g.fillStyle=shade(i%2?[200,40,40]:[236,230,220],p.x,.4,p.z,b.d);g.beginPath();g.moveTo(0,0);g.arc(0,0,s,Math.PI+i*Math.PI/8,Math.PI+(i+1)*Math.PI/8);g.fill()}
    g.strokeStyle=shade([60,40,30],p.x,.3,p.z,b.d);g.lineWidth=s*.04;g.beginPath();g.moveTo(0,0);g.lineTo(0,s*.7);g.stroke();g.restore();break}
  case'figure':{if(p.vanish&&cam.z>sc.L-9)return;const b=bill(p.x,0,p.z);if(!b)return;const s=b.k*1.7;g.fillStyle='rgba(4,2,6,.96)';g.beginPath();g.ellipse(b.x,b.y-s*.45,s*.16,s*.42,0,0,TAU);g.fill();g.beginPath();g.arc(b.x,b.y-s*.95,s*.1,0,TAU);g.fill();break}
  case'hand':{const b=bill(p.x,0,p.z);if(!b)return;const s=b.k*.3;g.fillStyle=shade([226,216,206],p.x,.2,p.z,b.d,.2);for(let i=0;i<4;i++){g.save();g.translate(b.x+(i-1.5)*s*.18,b.y);g.rotate((i-1.5)*.18+Math.sin(T*3+i)*.08);g.fillRect(-s*.05,-s*.7,s*.1,s*.7);g.restore()}g.fillRect(b.x-s*.32,b.y-s*.18,s*.64,s*.2);break}
  }}
function drawGround(){const L=sc.L,d=-sc.shadow;
  poly([[-HW,0,cam.z-40],[HW,0,cam.z-40],[HW,0,cam.z+90],[-HW,0,cam.z+90]],[82,72,70]);
  poly([[-16,0,L],[16,0,L],[16,0,L+4.5],[-16,0,L+4.5]],[78,68,66]);
  // 日の当たる帯
  poly([[-.9,.002,cam.z-40],[.9,.002,cam.z-40],[.9,.002,L+4.5],[-.9,.002,L+4.5]],`rgba(255,170,110,${.12*AMB})`);
  for(let z=Math.floor(cam.z-20);z<cam.z+60;z+=.9)line([-HW+.35,.003,z],[HW-.35,.003,z],[58,50,50],DPR*.8);
  for(const s of[-1,1]){poly([[s*(HW-.35),.004,cam.z-40],[s*HW,.004,cam.z-40],[s*HW,.004,L],[s*(HW-.35),.004,L]],[52,46,46]);line([s*(HW-.35),.005,cam.z-30],[s*(HW-.35),.005,L],[36,32,34],DPR)}
  for(const p of sc.poles)shadowAt(p.x,p.z,.15,9);
  for(const p of sc.props){if(p.type==='cat')shadowAt(p.x,p.z,.25*(p.k||1),1.2*(p.k||1));else if(p.type==='plant')shadowAt(p.x,p.z,.2*(p.k||1),1*(p.k||1));else if(p.type==='bench'||p.type==='vend')shadowAt(p.x,p.z,.5,1.4);else if(p.type==='jizo')shadowAt(p.x,p.z,.25,1.5);else if(p.type==='umbrella')shadowAt(p.x,p.z,.5,.8);else if(p.type==='figure'&&!(p.vanish&&cam.z>sc.L-9))shadowAt(p.x,p.z,.18,4)}
  const st=sc.props.find(p=>p.type==='steps');if(st){for(let z=L-1,i=0;z>1;z-=.65,i++){const x=st.x0+(i%2?.12:-.12),P=[];for(let k=0;k<8;k++){const a=k/8*TAU;P.push([x+Math.cos(a)*.06,.006,z+Math.sin(a)*.13])}poly(P,'rgba(20,24,34,.55)')}}}
function drawFar(){const L=sc.L,z0=L+4.5,dark=sc.fx.dark;
  for(const s of[-1,1]){poly([[s*HW,0,z0],[s*16,0,z0],[s*16,6.5,z0],[s*HW,6.5,z0]],dark?[6,6,8]:[64,52,56]);
    poly([[s*HW,0,L],[s*HW,6,L],[s*HW,6,L-.01],[s*HW,0,L-.01]],[40,34,38]);
    for(let z=z0,i=0;z<L+60;z+=5,i++){wallP(s,[[z,0],[z+5,0],[z+5,5.6],[z,5.6]],dark?[4,4,6]:i%2?[92,70,58]:[150,136,118]);if(!dark&&i%3===1)wallP(s,[[z+1.6,3.6],[z+3,3.6],[z+3,4.6],[z+1.6,4.6]],[255,200,130],.6,.01)}}
  if(dark){const b=bill(0,1.5,L+14);if(b){g.fillStyle='rgba(255,40,30,.9)';for(const e of[-1,1]){g.beginPath();g.ellipse(b.x+e*b.k*.18,b.y,b.k*.06,b.k*.03,0,0,TAU);g.fill()}}}}
function drawGate(){const z=-2.2;for(const s of[-1,1]){poly([[s*(HW-.1),0,z],[s*(HW-.35),0,z],[s*(HW-.35),4.6,z],[s*(HW-.1),4.6,z]],[140,40,34])}
  poly([[-HW-.2,4.3,z],[HW+.2,4.3,z],[HW+.2,4.9,z],[-HW-.2,4.9,z]],[120,34,30]);
  planeZ(-1.2,1.2,4.32,4.88,z-.02,(w,h)=>{g.fillStyle='#f4e4c0';g.font=`800 ${h*.7}px "Shippori Mincho B1",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('逢魔ヶ辻',w/2,h*.55)});
  for(let i=0;i<GOAL;i++){const x=-1.8+i*.6;sc._gate=sc._gate||[];lanternDraw({x,y:3.9,z:z+.05,col:i<progress?[230,60,40]:[70,60,60],lit:i<progress,ph:i,eye:false})}}
function render(){
  const [top,midc,hor]=skyCols();FOG=mix(hor,[30,20,30],.35);AMB=1-.55*clamp(progress/GOAL,0,1);
  const w=cv.width,h=cv.height,hy=h*.5+cam.bob*F*0;
  const gr=g.createLinearGradient(0,0,0,hy);gr.addColorStop(0,`rgb(${top.map(v=>v|0)})`);gr.addColorStop(.7,`rgb(${midc.map(v=>v|0)})`);gr.addColorStop(1,`rgb(${hor.map(v=>v|0)})`);
  g.setTransform(1,0,0,1,0,0);g.fillStyle=gr;g.fillRect(0,0,w,hy+2);g.fillStyle=`rgb(${FOG.map(v=>v|0)})`;g.fillRect(0,hy,w,h-hy);
  // 夕日
  const co=Math.cos(cam.yaw),si=Math.sin(cam.yaw);for(let k=0;k<(sc.suns||1);k++){const dx=k?.22:0,dy=k?.1:.05,x=dx*co-si,z=dx*si+co;if(z>.1){const sx=w/2+x/z*F,sy=hy-dy/z*F;g.globalCompositeOperation='lighter';const gg=g.createRadialGradient(sx,sy,0,sx,sy,F*.35);gg.addColorStop(0,`rgba(255,220,170,${.8*AMB})`);gg.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=gg;g.fillRect(sx-F*.35,sy-F*.35,F*.7,F*.7);g.globalCompositeOperation='source-over';g.fillStyle=`rgba(255,236,200,${.9*AMB+.1})`;g.beginPath();g.arc(sx,sy,F*.035,0,TAU);g.fill()}}
  drawFar();drawGround();
  // 壁（遠い順）
  const shops=sc.shops.map(s=>({s,d:Math.hypot(s.side*HW-cam.x,(s.z0+s.z1)/2-cam.z)})).sort((a,b)=>b.d-a.d);
  for(const o of shops)drawShop(o.s);for(const o of shops)drawEave(o.s);
  for(const w of sc.wires)drawWire(w);
  const items=[];for(const l of sc.lan)items.push({d:Math.hypot(l.x-cam.x,l.z-cam.z),f:()=>lanternDraw(l)});
  for(const s of sc.shops)if(s.sign)items.push({d:Math.hypot(s.side*(HW-.4)-cam.x,s.z0+.35-cam.z)+.01,f:()=>drawSign(s)});
  for(const p of sc.poles)items.push({d:Math.hypot(p.x-cam.x,p.z-cam.z),f:()=>drawPole(p)});
  for(const c of sc.crows)items.push({d:Math.abs(sc.poles[2].z-cam.z)+3,f:()=>drawCrow(c)});
  for(const p of sc.props)if(p.type!=='steps'&&p.type!=='shadowman')items.push({d:Math.hypot((p.x||p.side*HW)-cam.x,p.z-cam.z),f:()=>drawProp(p)});
  for(const p of sc.props)if(p.type==='shadowman')drawProp(p);
  items.push({d:Math.abs(-2.2-cam.z),f:drawGate});
  items.sort((a,b)=>b.d-a.d);for(const it of items)it.f();
  // 光
  g.globalCompositeOperation='lighter';
  for(const l of sc.lan){if(!l.lit||l.out||!l.sp)continue;const P=proj(l.x,l.y,l.z);if(!P)continue;const r=l.sr*7,a=.18+.25*(1-AMB);const gg=g.createRadialGradient(P[0],P[1],0,P[0],P[1],r);gg.addColorStop(0,`rgba(${l.col[0]},${l.col[1]*.8|0},${l.col[2]*.6|0},${a})`);gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(P[0]-r,P[1]-r,r*2,r*2)}
  for(const s of sc.shops){if(s.kind!=='shop')continue;const P=proj(s.side*(HW-.6),.2,(s.z0+s.z1)/2);if(!P)continue;const r=1.6*F/P[2];g.save();g.translate(P[0],P[1]);g.scale(1,.35);const gg=g.createRadialGradient(0,0,0,0,0,r);gg.addColorStop(0,`rgba(255,180,100,${.18+.2*(1-AMB)})`);gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(-r,-r,r*2,r*2);g.restore()}
  g.globalCompositeOperation='source-over';
  // 周辺減光
  const vg=g.createRadialGradient(w/2,h*.55,Math.min(w,h)*.3,w/2,h*.55,Math.max(w,h)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(4,2,8,${.55+.3*(1-AMB)})`);g.fillStyle=vg;g.fillRect(0,0,w,h);
}
