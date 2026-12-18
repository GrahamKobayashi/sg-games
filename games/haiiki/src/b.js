'use strict';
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
const hex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const scc=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const fmtT=t=>{t=Math.max(0,Math.ceil(t));const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s};
let RND=Math.random; // ゲーム内乱数（テストで差し替え可）
const rr=(a,b)=>a+(b-a)*RND();

const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sc:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]),nm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const M4={
  persp(f,a,n,fa){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0])},
  ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])},
  look(e,c,u){const z=V.nm(V.sub(e,c)),x=V.nm(V.cr(u,z)),y=V.cr(z,x);
    return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])},
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
  I:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
};
// 部品の行列: 位置(x,y,z)・y回転ry・その後の局所オフセット(ox,oy,oz)でx回転rx・z回転rz・拡大s
const _m=new Float32Array(16);
function partM(x,y,z,ry,ox,oy,oz,rx,rz,s){
  s=s||1;const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx||0),sx=Math.sin(rx||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);
  // R = Ry * Rx * Rz
  const a00=cz, a01=-sz, a02=0, a10=sz*cx, a11=cz*cx, a12=-sx, a20=sz*sx, a21=cz*sx, a22=cx; // Rx*Rz (row-major r,c)
  const r00=cy*a00+sy*a20, r01=cy*a01+sy*a21, r02=cy*a02+sy*a22;
  const r10=a10, r11=a11, r12=a12;
  const r20=-sy*a00+cy*a20, r21=-sy*a01+cy*a21, r22=-sy*a02+cy*a22;
  const px=x+cy*ox+sy*oz, py=y+oy, pz=z-sy*ox+cy*oz;
  _m[0]=r00*s;_m[1]=r10*s;_m[2]=r20*s;_m[3]=0;_m[4]=r01*s;_m[5]=r11*s;_m[6]=r21*s;_m[7]=0;_m[8]=r02*s;_m[9]=r12*s;_m[10]=r22*s;_m[11]=0;_m[12]=px;_m[13]=py;_m[14]=pz;_m[15]=1;
  return _m}

/* ================= メッシュ組み立て（位置3・法線3・色4 / 色aは材質: 1=つや消し .6〜.99=つや .0〜.6=発光） ================= */
class Mesh{
  constructor(){this.a=[];this.oy=0;}
  tri(p0,p1,p2,c,ref,al){
    let n=V.cr(V.sub(p1,p0),V.sub(p2,p0));let flip=false;
    if(ref===null){if(n[1]<0)flip=true}
    else if(ref){const cen=[(p0[0]+p1[0]+p2[0])/3,(p0[1]+p1[1]+p2[1])/3,(p0[2]+p1[2]+p2[2])/3];if(V.dot(n,V.sub(cen,ref))<0)flip=true}
    if(flip){const t=p1;p1=p2;p2=t;n=V.sc(n,-1)}
    n=V.nm(n);const a=this.a,A=al===undefined?(c[3]===undefined?1:c[3]):al,o=this.oy;
    a.push(p0[0],p0[1]+o,p0[2],n[0],n[1],n[2],c[0],c[1],c[2],A,p1[0],p1[1]+o,p1[2],n[0],n[1],n[2],c[0],c[1],c[2],A,p2[0],p2[1]+o,p2[2],n[0],n[1],n[2],c[0],c[1],c[2],A);
  }
  // 上向きの四角（角ごとの色）
  flatC(x0,z0,x1,z1,y,c0,c1,c2,c3,al){const a=this.a,A=al===undefined?1:al;const P=[[x0,z0,c0],[x1,z0,c1],[x1,z1,c2],[x0,z0,c0],[x1,z1,c2],[x0,z1,c3]];
    for(const[x,z,c]of P)a.push(x,y+this.oy,z,0,1,0,c[0],c[1],c[2],A)}
  quad(p0,p1,p2,p3,c,ref,al){this.tri(p0,p1,p2,c,ref,al);this.tri(p0,p2,p3,c,ref,al)}
  // 上向き平面（y固定）
  flat(x0,z0,x1,z1,y,c,al){this.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c,null,al)}
  // 回転付きの箱（中心 cx,cy,cz、大きさ sx,sy,sz、y軸回転 r）。noBot: 底面を省く
  box(cx,cy,cz,sx,sy,sz,c,r,cTop,al,noBot){
    const cs=Math.cos(r||0),sn=Math.sin(r||0),P=(x,y,z)=>[cx+x*cs+z*sn,cy+y,cz-x*sn+z*cs];
    const hx=sx/2,hy=sy/2,hz=sz/2,ctr=[cx,cy,cz];
    const v=[P(-hx,-hy,-hz),P(hx,-hy,-hz),P(hx,-hy,hz),P(-hx,-hy,hz),P(-hx,hy,-hz),P(hx,hy,-hz),P(hx,hy,hz),P(-hx,hy,hz)];
    const s=k=>[c[0]*k,c[1]*k,c[2]*k];
    this.quad(v[4],v[5],v[6],v[7],cTop||c,ctr,al);this.quad(v[0],v[1],v[5],v[4],s(.86),ctr,al);this.quad(v[1],v[2],v[6],v[5],s(.78),ctr,al);
    this.quad(v[2],v[3],v[7],v[6],s(.9),ctr,al);this.quad(v[3],v[0],v[4],v[7],s(.8),ctr,al);if(!noBot)this.quad(v[0],v[1],v[2],v[3],s(.6),ctr,al);
  }
  cyl(x,y,z,r,h,seg,c,cap,al){
    const ctr=[x,y+h/2,z];
    for(let i=0;i<seg;i++){const a0=i/seg*TAU,a1=(i+1)/seg*TAU,c0=Math.cos(a0)*r,s0=Math.sin(a0)*r,c1=Math.cos(a1)*r,s1=Math.sin(a1)*r;
      this.quad([x+c0,y,z+s0],[x+c1,y,z+s1],[x+c1,y+h,z+s1],[x+c0,y+h,z+s0],c,ctr,al);
      if(cap)this.tri([x,y+h,z],[x+c0,y+h,z+s0],[x+c1,y+h,z+s1],cap,null,al)}
  }
  cone(x,y,z,r,h,seg,c,al){const top=[x,y+h,z],ctr=[x,y+h*.3,z];
    for(let i=0;i<seg;i++){const a0=i/seg*TAU,a1=(i+1)/seg*TAU;this.tri([x+Math.cos(a0)*r,y,z+Math.sin(a0)*r],[x+Math.cos(a1)*r,y,z+Math.sin(a1)*r],top,c,ctr,al)}}
  // 低ポリ球
  blob(x,y,z,r,sy,c,al){
    const ctr=[x,y,z],base=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],F=[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]];
    const pt=v=>[x+v[0]*r,y+v[1]*r*sy,z+v[2]*r];
    for(const f of F){const a=base[f[0]],b=base[f[1]],d=base[f[2]],ab=V.nm(V.add(a,b)),bd=V.nm(V.add(b,d)),da=V.nm(V.add(d,a));
      const A=pt(a),B=pt(b),D=pt(d),AB=pt(ab),BD=pt(bd),DA=pt(da);
      this.tri(A,AB,DA,c,ctr,al);this.tri(AB,B,BD,c,ctr,al);this.tri(DA,BD,D,c,ctr,al);this.tri(AB,BD,DA,c,ctr,al)}
  }
}

/* ================= WebGL ================= */
const cv=$('gl');
// GPU が使えない（ソフト描画）環境を先に調べる。そこでは縁のなめらか処理(MSAA)が重いので切る
const FORCEHQ=/[?&]hq/.test(location.search);// 撮影用: ソフト描画でも最高画質で
const SOFTGL=!FORCEHQ&&(()=>{try{const c=document.createElement('canvas').getContext('webgl');if(!c)return false;const d=c.getExtension('WEBGL_debug_renderer_info');const r=d?String(c.getParameter(d.UNMASKED_RENDERER_WEBGL)):'';const l=c.getExtension('WEBGL_lose_context');if(l)l.loseContext();return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r)}catch(e){return false}})();
const gl=cv.getContext('webgl',{antialias:!SOFTGL,alpha:false,powerPreference:'high-performance'});
let GLOK=!!gl;
const fxc=$('fx'),fx=fxc.getContext('2d');
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s}
function prog(vs,fs,attrs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
  attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));
  const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const inf=gl.getActiveUniform(p,i);u[inf.name.replace('[0]','')]=gl.getUniformLocation(p,inf.name)}return{p,u}}
const PREC='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
const NL=12; // 点光源の数
let PM,PMF,PML,PD,PU,PF,SHT=null,SHF=null,SHN=2048,VIST=null;const LOWDEV=SOFTGL||!FORCEHQ&&(matchMedia&&matchMedia('(pointer:coarse)').matches);if(LOWDEV)SHN=1024;
if(GLOK){
// 本体: 太陽(影)・空と地面の環境光・点光源・つや・発光・視界の暗転・霧
// 本体の描画プログラム。lite=軽量版（点光源6・影1回参照・太陽のつや無し）。GPUが弱い環境で使う
const mkPM=lite=>prog(`attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uVP,uM,uLVP;uniform vec3 uAcc;
varying vec3 vN,vW;varying vec4 vC,vL;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vec4 c=aC;if(c.r>.3&&c.g<.004&&abs(c.r-c.b)<.004)c.rgb=uAcc*c.r;vC=c;vL=uLVP*w;gl_Position=uVP*w;}`,
PREC+`uniform vec3 uSun,uSunC,uSky,uGnd,uFog,uCam,uTint;uniform float uFogD,uFogX,uVisOn,uShOn,uWet,uT;uniform sampler2D uSh,uVis;uniform vec2 uMapSz;
uniform vec4 uLP[${NL}];uniform vec3 uLC[${NL}];varying vec3 vN,vW;varying vec4 vC,vL;
float upk(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shd1(){vec3 p=vL.xyz/vL.w*.5+.5;if(p.x<.002||p.x>.998||p.y<.002||p.y>.998)return 1.;return p.z-.0025>upk(texture2D(uSh,p.xy))?0.:1.;}
float shd(){vec3 p=vL.xyz/vL.w*.5+.5;if(p.x<.002||p.x>.998||p.y<.002||p.y>.998)return 1.;float s=0.,b=.0018;vec2 o=vec2(.9/${SHN}.);
 s+=p.z-b>upk(texture2D(uSh,p.xy+vec2(-o.x,-o.y)))?0.:1.;s+=p.z-b>upk(texture2D(uSh,p.xy+vec2(o.x,-o.y)))?0.:1.;
 s+=p.z-b>upk(texture2D(uSh,p.xy+vec2(-o.x,o.y)))?0.:1.;s+=p.z-b>upk(texture2D(uSh,p.xy+vec2(o.x,o.y)))?0.:1.;return s*.25;}
void main(){vec3 n=normalize(vN);vec3 base=vC.rgb;float m=vC.a;vec3 V=normalize(uCam-vW);
 float sp=(m<.99&&m>=.6)?(1.-m)*2.5:0.;if(n.y>.9&&vW.y<.08)sp=max(sp,uWet*(.55+.45*sin(vW.x*1.7+sin(vW.z*1.3))));
 float sd=uShOn>.5?${lite?'shd1()':'shd()'}:1.;float dif=max(dot(n,uSun),0.)*sd;
 vec3 amb=mix(uGnd,uSky,.5+.5*n.y);vec3 lit=base*(uSunC*dif+amb);
 if(${lite?'false&&':''}sp>0.){vec3 h=normalize(V+uSun);lit+=uSunC*pow(max(dot(n,h),0.),36.)*sp*sd;}
 for(int i=0;i<${lite?6:NL};i++){vec4 L=uLP[i];if(L.w<=0.)break;vec3 d=L.xyz-vW;float dl=length(d);float at=max(1.-dl/L.w,0.);at*=at;vec3 l=d/max(dl,.001);
  lit+=uLC[i]*at*(base*(max(dot(n,l),0.)*.85+.15)+sp*.6*pow(max(dot(n,normalize(V+l)),0.),24.));}
${lite?'':` if(m>=.6){vec3 cq=floor(vW*2.+n*.25);float nz=fract(sin(dot(cq,vec3(12.9898,78.233,37.719)))*43758.5453);lit*=.94+.1*nz;
  if(abs(n.y)<.5)lit*=mix(.72,1.,clamp(vW.y/.7,0.,1.));}`}
 if(m<.6)lit=mix(lit,base*1.5,(.6-m)/.6);
 lit+=uTint;
 if(uVisOn>.5){vec2 q=(vW.xz+n.xz*.42)/uMapSz;float v=texture2D(uVis,q).r;float g=dot(lit,vec3(.3,.59,.11));vec3 dk=mix(vec3(g),lit,.3)*vec3(.3,.33,.4);lit=mix(dk,lit,v);}
 float d=length(vW-uCam);float f=1.-exp(-d*uFogD);f=uFogX>.5?clamp(f/.93,0.,1.):min(f,.9);gl_FragColor=vec4(mix(lit,uFog,f),1.);}`,['aP','aN','aC']);
PMF=mkPM(false);PML=mkPM(true);PM=SOFTGL?PML:PMF;
// 影の深度
PD=prog(`attribute vec3 aP;uniform mat4 uLVP,uM;void main(){gl_Position=uLVP*uM*vec4(aP,1.);}`,
PREC+`void main(){vec4 e=fract(vec4(1.,255.,65025.,16581375.)*gl_FragCoord.z);e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`,['aP']);
// 照明なし（弾道・円・痕・シルエット）
PU=prog(`attribute vec3 aP;attribute vec4 aC;uniform mat4 uVP,uM;uniform vec4 uCol;varying vec4 vC;void main(){vC=uCol.a>0.?uCol:aC;gl_Position=uVP*uM*vec4(aP,1.);}`,
PREC+`varying vec4 vC;void main(){gl_FragColor=vec4(vC.rgb*vC.a,vC.a);}`,['aP','aC']);
// 粒子（点スプライト）
PF=prog(`attribute vec3 aP;attribute vec4 aC;attribute float aS;uniform mat4 uVP;uniform float uScale;varying vec4 vC;varying float vH;
void main(){gl_Position=uVP*vec4(aP,1.);vC=aC;vH=aS<0.?1.:0.;gl_PointSize=clamp(abs(aS)*uScale/max(gl_Position.w,.3),1.,160.);}`,
PREC+`varying vec4 vC;varying float vH;void main(){vec2 q=gl_PointCoord-.5;float r=dot(q,q)*4.;float a=vC.a*(vH>.5?(1.-smoothstep(.0,1.,r)):(1.-smoothstep(.35,1.,r)));if(a<.004)discard;gl_FragColor=vec4(vC.rgb*a,a);}`,['aP','aC','aS']);
// 影用のフレームバッファ
(function(){
  const mk=n=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,n,n);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);return ok?[t,f]:null};
  let r=mk(SHN);if(!r&&SHN>1024){SHN=1024;r=mk(1024)}if(r){SHT=r[0];SHF=r[1]}
  VIST=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,VIST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
})();
}
function upload(arr,dyn){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);const f=arr instanceof Float32Array?arr:new Float32Array(arr);gl.bufferData(gl.ARRAY_BUFFER,f,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return{b,n:f.length/10}}
function freeMesh(m){if(m&&m.b)gl.deleteBuffer(m.b)}
function bindMesh(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24)}
function bindMeshPU(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.disableVertexAttribArray(2);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,40,24)}
function bindMeshPD(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0)}
