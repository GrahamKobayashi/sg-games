// 熱シェーダー: すべての物は「熱」を R に書く
import * as THREE from 'three';
export const U = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(.45, .8, .35).normalize() }, uCam: { value: new THREE.Vector3() }, uHaze: { value: .0012 } };
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
const HAZE = `float hz=1.-exp(-length(vW-uCam)*uHaze*.35); h=mix(h,.26,hz*.45);`;
// 静的な合成ジオメトリ: attribute hk = (熱, 窓フラグ)
export function staticMat() {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uMul: { value: 1 }, uAdd: { value: 0 } },
    vertexShader: `attribute vec2 hk; varying vec2 vK; varying vec3 vN; varying vec3 vW;
      void main(){ vK=hk; vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform vec3 uSun; uniform vec3 uCam; uniform float uHaze; uniform float uMul; uniform float uAdd; varying vec2 vK; varying vec3 vN; varying vec3 vW; ${NOISE}
      void main(){ vec3 n=normalize(vN); float h=vK.x*uMul+uAdd;
        h*= .86+.14*max(dot(n,uSun),0.);
        if(vK.y>.5 && abs(n.y)<.5){ // 窓: ガラスは冷たい空を映す
          float u=abs(n.x)>.5?vW.z:vW.x; vec2 g=vec2(fract(u/3.1),fract((vW.y-.6)/3.3));
          if(vW.y>1.2 && g.x>.22&&g.x<.78&&g.y>.3&&g.y<.75) h += (h21(floor(vec2(u/3.1,(vW.y-.6)/3.3))+vK.x)>.86? .2 : -.06);
        }
        if(vK.y>1.5) h += (vn(vW.xz*.9)-.5)*.06;
        h += (vn(vW.xz*2.3+vW.y)-.5)*.025;
        ${HAZE}
        gl_FragColor=vec4(h,0.,0.,1.); }`,
  });
}
// 地面: 静的な熱テクスチャ + 焦げ跡(動的)
export function groundMat(stTex, dynTex, size) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, tS: { value: stTex }, tD: { value: dynTex }, uSize: { value: size } },
    vertexShader: `varying vec3 vW; void main(){ vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform sampler2D tS; uniform sampler2D tD; uniform float uSize; uniform vec3 uCam; uniform float uHaze; uniform float uTime; varying vec3 vW; ${NOISE}
      void main(){ vec2 uv=vW.xz/uSize+.5; float s=texture2D(tS,uv).r; float d=texture2D(tD,uv).r;
        float h=s*.62+.04 + d*d*1.25;
        h += (vn(vW.xz*.35)-.5)*.05 + (vn(vW.xz*3.1)-.5)*.03;
        if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) h=.25+(vn(vW.xz*.05)-.5)*.06+(vn(vW.xz*.4)-.5)*.04;
        ${HAZE}
        gl_FragColor=vec4(h,0.,0.,1.); }`,
  });
}
// 人物(InstancedMesh): attribute part(部位), 個体ごと iA=(熱, 歩きの位相, 振り幅, 揺らぎ)
export function peopleMat() {
  return new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexShader: `attribute float part; attribute vec4 iA; varying float vH; varying vec3 vN; varying vec3 vW; varying float vP;
      void main(){ vec3 p=position; float ph=iA.y, a=iA.z; vP=part;
        if(part>.5&&part<2.5){ float s=sin(ph)*(part<1.5?1.:-1.)*a; float pv=.95; float y=p.y-pv; p.y=pv+y*cos(s)-p.z*sin(s); p.z=y*sin(s)+p.z*cos(s); }
        if(part>2.5&&part<4.5){ float s=sin(ph)*(part<3.5?-1.:1.)*a*.8 - iA.w*1.2; float pv=1.55; float y=p.y-pv; p.y=pv+y*cos(s)-p.z*sin(s); p.z=y*sin(s)+p.z*cos(s); }
        vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.); vW=wp.xyz; vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); vH=iA.x;
        gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform vec3 uSun; uniform vec3 uCam; uniform float uHaze; varying float vH; varying vec3 vN; varying vec3 vW; varying float vP;
      void main(){ float h=vH*(.85+.15*max(dot(normalize(vN),uSun),0.)); if(vP>4.5) h*=1.12; ${HAZE} gl_FragColor=vec4(h,0.,0.,1.); }`,
  });
}
// 粒子(Points): 色 = 熱, a = 不透明度
export function partMat(additive) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uScale: { value: 400 } }, transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `attribute float size; attribute vec2 ha; varying vec2 vHa; uniform float uScale;
      void main(){ vHa=ha; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=max(1.5,size*uScale/-mv.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec2 vHa; void main(){ vec2 d=gl_PointCoord-.5; float r=dot(d,d)*4.; if(r>1.) discard; float a=vHa.y*(1.-r*r); gl_FragColor=vec4(vHa.x,0.,0.,a); }`,
  });
}
// 線(曳光): attribute 熱
export function lineMat() {
  return new THREE.ShaderMaterial({
    uniforms: {}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float ht; varying float vT; void main(){ vT=ht; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying float vT; void main(){ gl_FragColor=vec4(vT,0.,0.,1.); }`,
  });
}
