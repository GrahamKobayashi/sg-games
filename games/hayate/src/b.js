{'use strict';
/* ================= 基本 ================= */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const TAU=Math.PI*2;
const wrapA=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
function mulberry(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(i,j,s){let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vnoise(x,z,s){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  return lerp(lerp(hash2(i,j,s),hash2(i+1,j,s),u),lerp(hash2(i,j+1,s),hash2(i+1,j+1,s),u),v)}
function fbm(x,z,s,o){let a=0,amp=.5,f=1,n=0;for(let k=0;k<o;k++){a+=amp*vnoise(x*f,z*f,s+k*31);n+=amp;f*=2.03;amp*=.5}return a/n}
const hex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const fmtT=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
const JNUM=['〇','一','二','三','四','五','六','七','八','九','十'];

/* vec */
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sc:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]),nm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const M4={
  persp(f,a,n,fa){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0])},
  look(e,c,u){const z=V.nm(V.sub(e,c)),x=V.nm(V.cr(u,z)),y=V.cr(z,x);
    return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])},
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
  basis(p,X,Y,Z,s){return new Float32Array([X[0]*s,X[1]*s,X[2]*s,0,Y[0]*s,Y[1]*s,Y[2]*s,0,Z[0]*s,Z[1]*s,Z[2]*s,0,p[0],p[1],p[2],1])},
  I:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
};

/* ================= メッシュ組み立て（位置3・法線3・色4） ================= */
class Mesh{
  constructor(){this.a=[];}
  // 三角形。ref: 外側を示す点（null で上向き）
  tri(p0,p1,p2,c,ref,al){
    let n=V.cr(V.sub(p1,p0),V.sub(p2,p0));
    let flip=false;
    if(ref===null){if(n[1]<0)flip=true}
    else if(ref){const cen=[(p0[0]+p1[0]+p2[0])/3,(p0[1]+p1[1]+p2[1])/3,(p0[2]+p1[2]+p2[2])/3];if(V.dot(n,V.sub(cen,ref))<0)flip=true}
    if(flip){const t=p1;p1=p2;p2=t;n=V.sc(n,-1)}
    n=V.nm(n);const a=this.a,A=al===undefined?1:al;
    a.push(p0[0],p0[1],p0[2],n[0],n[1],n[2],c[0],c[1],c[2],A,p1[0],p1[1],p1[2],n[0],n[1],n[2],c[0],c[1],c[2],A,p2[0],p2[1],p2[2],n[0],n[1],n[2],c[0],c[1],c[2],A);
  }
  quad(p0,p1,p2,p3,c,ref){this.tri(p0,p1,p2,c,ref);this.tri(p0,p2,p3,c,ref)}
  // 回転付きの箱（中心 cx,cy,cz、大きさ sx,sy,sz、y軸回転 r）
  box(cx,cy,cz,sx,sy,sz,c,r,cTop){
    const cs=Math.cos(r||0),sn=Math.sin(r||0),P=(x,y,z)=>[cx+x*cs+z*sn,cy+y,cz-x*sn+z*cs];
    const hx=sx/2,hy=sy/2,hz=sz/2,ctr=[cx,cy,cz];
    const v=[P(-hx,-hy,-hz),P(hx,-hy,-hz),P(hx,-hy,hz),P(-hx,-hy,hz),P(-hx,hy,-hz),P(hx,hy,-hz),P(hx,hy,hz),P(-hx,hy,hz)];
    const sh=(k)=>[c[0]*k,c[1]*k,c[2]*k];
    this.quad(v[4],v[5],v[6],v[7],cTop||c,ctr);this.quad(v[0],v[1],v[5],v[4],sh(.95),ctr);this.quad(v[1],v[2],v[6],v[5],sh(.9),ctr);
    this.quad(v[2],v[3],v[7],v[6],sh(.95),ctr);this.quad(v[3],v[0],v[4],v[7],sh(.9),ctr);this.quad(v[0],v[1],v[2],v[3],sh(.7),ctr);
  }
  // 切妻屋根（底の中心 cx,cy,cz、幅 w（x）、奥行 d（z）、高さ h）
  roof(cx,cy,cz,w,d,h,c,r){
    const cs=Math.cos(r||0),sn=Math.sin(r||0),P=(x,y,z)=>[cx+x*cs+z*sn,cy+y,cz-x*sn+z*cs];
    const a=P(-w/2,0,-d/2),b=P(w/2,0,-d/2),e=P(w/2,0,d/2),f=P(-w/2,0,d/2),t0=P(0,h,-d/2),t1=P(0,h,d/2),ctr=[cx,cy+h*.3,cz];
    this.quad(a,t0,t1,f,c,ctr);this.quad(b,t0,t1,e,[c[0]*.82,c[1]*.82,c[2]*.82],ctr);
    this.tri(a,b,t0,[c[0]*.7,c[1]*.7,c[2]*.7],ctr);this.tri(f,e,t1,[c[0]*.7,c[1]*.7,c[2]*.7],ctr);
  }
  cone(x,y,z,r,h,seg,c,c2){
    const top=[x,y+h,z],ctr=[x,y+h*.3,z];
    for(let i=0;i<seg;i++){const a0=i/seg*TAU,a1=(i+1)/seg*TAU;
      this.tri([x+Math.cos(a0)*r,y,z+Math.sin(a0)*r],[x+Math.cos(a1)*r,y,z+Math.sin(a1)*r],top,(i&1)&&c2?c2:c,ctr)}
  }
  cyl(x,y,z,r,h,seg,c){
    const ctr=[x,y+h/2,z];
    for(let i=0;i<seg;i++){const a0=i/seg*TAU,a1=(i+1)/seg*TAU,c0=Math.cos(a0)*r,s0=Math.sin(a0)*r,c1=Math.cos(a1)*r,s1=Math.sin(a1)*r;
      this.quad([x+c0,y,z+s0],[x+c1,y,z+s1],[x+c1,y+h,z+s1],[x+c0,y+h,z+s0],c,ctr)}
  }
  // 低ポリの球（正八面体を1回分割）。sy で縦につぶす
  blob(x,y,z,r,sy,c,R,jit){
    const ctr=[x,y,z];
    const base=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    const F=[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]];
    const pt=v=>{const j=jit?1+(R()-.5)*jit:1;return[x+v[0]*r*j,y+v[1]*r*sy*j,z+v[2]*r*j]};
    for(const f of F){const a=base[f[0]],b=base[f[1]],d=base[f[2]];
      const ab=V.nm(V.add(a,b)),bd=V.nm(V.add(b,d)),da=V.nm(V.add(d,a));
      const A=pt(a),B=pt(b),D=pt(d),AB=pt(ab),BD=pt(bd),DA=pt(da);
      const tc=k=>{const s=.92+((k*7919+f[0]*13+f[2]*5)%10)/60;return[c[0]*s,c[1]*s,c[2]*s]};
      this.tri(A,AB,DA,tc(1),ctr);this.tri(AB,B,BD,tc(2),ctr);this.tri(DA,BD,D,tc(3),ctr);this.tri(AB,BD,DA,tc(4),ctr);}
  }
  // 輪（トーラス）: 中心原点、xy 平面、法線 z
  torus(R,r,seg,sseg,c){
    for(let i=0;i<seg;i++)for(let j=0;j<sseg;j++){
      const P=(a,b)=>{const A=a/seg*TAU,B=b/sseg*TAU;return[(R+r*Math.cos(B))*Math.cos(A),(R+r*Math.cos(B))*Math.sin(A),r*Math.sin(B)]};
      const ca=[Math.cos((i+.5)/seg*TAU)*R,Math.sin((i+.5)/seg*TAU)*R,0];
      this.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),c,ca)}
  }
}

/* ================= WebGL ================= */
const cv=$('gl');
const gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
let GLOK=!!gl;
const fxc=$('fx'),fx=fxc.getContext('2d');
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s}
function prog(vs,fs,attrs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
  attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));
  const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const inf=gl.getActiveUniform(p,i);u[inf.name]=gl.getUniformLocation(p,inf.name)}return{p,u}}
const PREC='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
let PM,PF,PS;
if(GLOK){
PM=prog(`attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uVP,uM;varying vec3 vN,vW;varying vec4 vC;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vC=aC;gl_Position=uVP*w;}`,
PREC+`uniform vec3 uSun,uSunC,uAmb,uFog,uCam,uTint;uniform float uFogD,uEmit,uFlash,uHFog,uHFogY;varying vec3 vN,vW;varying vec4 vC;
void main(){vec3 n=normalize(vN);if(dot(n,uCam-vW)<0.)n=-n;vec3 col=vC.rgb*uTint;
float dif=max(dot(n,uSun),0.);float hemi=.55+.45*n.y;
vec3 lit=col*(uSunC*dif+uAmb*hemi);
if(vC.a<.9){vec3 v=normalize(uCam-vW);vec3 h=normalize(v+uSun);lit+=uSunC*pow(max(dot(n,h),0.),48.)*.7;lit=mix(lit,uFog,.18);}
lit=mix(lit,col,uEmit);
float d=length(vW-uCam);float f=1.-exp(-pow(d*uFogD,2.));
f=max(f,uHFog*(1.-smoothstep(uHFogY-14.,uHFogY+10.,vW.y))*smoothstep(0.,160.,d));
gl_FragColor=vec4(mix(lit,uFog,f)+uFlash,1.);}`,['aP','aN','aC']);
PF=prog(`attribute vec3 aP;attribute vec4 aC;attribute float aS;uniform mat4 uVP;uniform vec3 uCam,uFog;uniform float uFogD,uPt,uScale;varying vec4 vC;
void main(){gl_Position=uVP*vec4(aP,1.);float d=length(aP-uCam);float f=1.-exp(-pow(d*uFogD,2.));vC=vec4(mix(aC.rgb,uFog,f*.8),aC.a*(1.-f*.6));
gl_PointSize=uPt>.5?clamp(aS*uScale/max(gl_Position.w,.3),1.,64.):1.;vC.a*=uPt>.5?smoothstep(1.5,7.,d):1.;}`,
PREC+`uniform float uPt;varying vec4 vC;void main(){float a=vC.a;if(uPt>.5){vec2 q=gl_PointCoord-.5;float r=dot(q,q)*4.;a*=1.-smoothstep(.2,1.,r);}gl_FragColor=vec4(vC.rgb*a,a);}`,['aP','aC','aS']);
PS=prog(`attribute vec2 aP;varying vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,.9999,1.);}`,
PREC+`uniform vec3 uR,uU,uF,uTop,uHor,uSun,uSunC,uFog;uniform float uTx,uTy,uStars,uT;varying vec2 vP;
float hsh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
void main(){vec3 d=normalize(uF+vP.x*uTx*uR+vP.y*uTy*uU);float y=d.y;
vec3 c=mix(uHor,uTop,pow(clamp(y*1.25+.05,0.,1.),.7));c=mix(c,uFog,smoothstep(.12,-.06,y));
float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,700.)*2.2+pow(s,24.)*.28+pow(s,4.)*.08);
if(uStars>0.){vec3 q=floor(d*260.);float h=hsh(q);float tw=.6+.4*sin(uT*3.+h*40.);c+=vec3(step(.9975,h)*tw*uStars*smoothstep(0.,.25,y));}
gl_FragColor=vec4(c,1.);}`,['aP']);
}
const QUAD=GLOK?gl.createBuffer():null;
if(GLOK){gl.bindBuffer(gl.ARRAY_BUFFER,QUAD);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)}
function upload(arr){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);const f=arr instanceof Float32Array?arr:new Float32Array(arr);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);return{b,n:f.length/10}}
function bindMesh(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24)}
const FXB=GLOK?gl.createBuffer():null;
let fxArr=new Float32Array(8*20000);

/* ================= 音 ================= */
const R=Math.random;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
let AC=null,MG,SFX,MUS,REV,NB,muted=false;
try{muted=localStorage.getItem('hayate_mute')==='1'}catch(e){}
const now=()=>AC?AC.currentTime:0;
function initAudio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(AC.destination);MG=AC.createGain();MG.gain.value=muted?0:.8;MG.connect(comp);
  const n=AC.sampleRate*1.4,ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,3)}
  REV=AC.createConvolver();REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.25;REV.connect(rg);rg.connect(MG);SFX=AC.createGain();SFX.gain.value=.9;SFX.connect(MG);MUS=AC.createGain();MUS.gain.value=.3;MUS.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}}
function tone(type,f0,f1,dur,vol,{t=now(),send=0,att=.004,dest=SFX}={}){if(!AC)return;const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+att);gn.gain.exponentialRampToValueAtTime(.0001,t+att+dur);o.connect(gn);gn.connect(dest);if(send){const s=AC.createGain();s.gain.value=send;gn.connect(s);s.connect(REV)}o.start(t);o.stop(t+att+dur+.05)}
function noise(dur,vol,ft,f0,f1,{q=1,t=now(),dest=SFX,send=0}={}){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=NB;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+.003);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gn);gn.connect(dest);if(send){const sg=AC.createGain();sg.gain.value=send;gn.connect(sg);sg.connect(REV)}s.start(t,R()*.5);s.stop(t+dur+.05)}
const thr={};const ok=(k,ms)=>{const n=performance.now();if((thr[k]||0)>n)return false;thr[k]=n+ms;return true};
const mid=n=>440*Math.pow(2,(n-69)/12);
const sfx={
  near(c){if(!ok('nr',60))return;noise(.18,.08,'bandpass',2400+c*200,800,{q:2});tone('triangle',mid(76+Math.min(c,12)),0,.12,.035,{send:.3})},
  hit(){noise(.6,.25,'lowpass',1600,60,{send:.3});tone('sine',90,30,.5,.3)},
  scrape(){if(!ok('sc',90))return;noise(.1,.06,'highpass',3000,0)},
  boostOn(){noise(.5,.08,'bandpass',600,2400,{q:1});tone('sawtooth',110,220,.4,.04)},
  warn(){if(!ok('wn',600))return;tone('square',880,0,.08,.035);tone('square',660,0,.1,.035,{t:now()+.12})},
  beam(){noise(.5,.18,'lowpass',2200,100,{send:.3});tone('sawtooth',300,60,.4,.08)},
  shield(){[0,4,7].forEach((d,i)=>tone('triangle',mid(79+d),0,.3,.04,{t:now()+i*.06,send:.4}))},
  die(){[64,60,55,48].forEach((n,i)=>tone('sawtooth',mid(n),0,.5,.04,{t:now()+i*.2,send:.5}))},
};
let eng=null;function engine(on,sp=0,b=0){if(!AC)return;if(!eng){const o=AC.createOscillator(),f=AC.createBiquadFilter(),gn=AC.createGain();o.type='sawtooth';f.type='lowpass';const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const nf=AC.createBiquadFilter();nf.type='bandpass';nf.Q.value=.7;const ng=AC.createGain();ng.gain.value=.5;
  s.connect(nf);nf.connect(ng);ng.connect(gn);o.connect(f);f.connect(gn);gn.connect(MUS);gn.gain.value=0;o.start();s.start();eng={o,f,nf,gn}}
  const t=now();eng.o.frequency.setTargetAtTime(50+sp*.9+b*40,t,.1);eng.f.frequency.setTargetAtTime(300+sp*6+b*800,t,.1);eng.nf.frequency.setTargetAtTime(400+sp*14+b*900,t,.1);eng.gn.gain.setTargetAtTime(on?.3:0,t,.2)}
function setMute(m){muted=m;try{localStorage.setItem('hayate_mute',m?'1':'0')}catch(e){}$('mute').style.opacity=m?.45:1;$('mute').textContent=m?'無':'音';if(MG)MG.gain.setTargetAtTime(m?0:.8,now(),.05)}
setMute(muted);
