// 熱映像の後処理: 熱 → ブルーム → パレット・ノイズ・ビネット・自動利得
import * as THREE from 'three';
import { renderer, scene, camera } from './world.js';
const RTO = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: true, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter };
let heatRT = new THREE.WebGLRenderTarget(4, 4, RTO);
let bA = new THREE.WebGLRenderTarget(4, 4, { ...RTO, depthBuffer: false }), bB = bA.clone();
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.PlaneGeometry(2, 2);
const V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const brightMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: V, fragmentShader: `uniform sampler2D t; varying vec2 vUv; void main(){ float h=texture2D(t,vUv).r; gl_FragColor=vec4(max(h-.72,0.)*1.6,0.,0.,1.); }` });
const blurMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: V,
  fragmentShader: `uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ float s=texture2D(t,vUv).r*.227; s+=(texture2D(t,vUv+d*1.38).r+texture2D(t,vUv-d*1.38).r)*.316; s+=(texture2D(t,vUv+d*3.23).r+texture2D(t,vUv-d*3.23).r)*.07; gl_FragColor=vec4(s,0.,0.,1.); }`
});
export const PP = { pal: 0, flash: 0, dim: 0, noise: 1, time: 0, gain: 1, shakeX: 0, shakeY: 0, fog: 0 };
const finalMat = new THREE.ShaderMaterial({
  uniforms: { tH: { value: null }, tB: { value: null }, uPal: { value: 0 }, uFlash: { value: 0 }, uDim: { value: 0 }, uNoise: { value: 1 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uGain: { value: 1 }, uFog: { value: 0 }, uDde: { value: 0 } },
  vertexShader: V,
  fragmentShader: `uniform sampler2D tH; uniform sampler2D tB; uniform float uPal,uFlash,uDim,uNoise,uTime,uGain,uFog,uDde; uniform vec2 uRes; varying vec2 vUv;
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    vec3 iron(float v){ v=clamp(v,0.,1.);
      vec3 c=mix(vec3(0.,0.,.06),vec3(.25,0.,.55),smoothstep(0.,.25,v)); c=mix(c,vec3(.85,.1,.35),smoothstep(.2,.48,v)); c=mix(c,vec3(1.,.55,0.),smoothstep(.45,.72,v)); c=mix(c,vec3(1.,.95,.6),smoothstep(.7,.95,v)); return c; }
    void main(){
      vec2 uv=vUv;
      float h=texture2D(tH,uv).r;
      // わずかなにじみ
      vec2 px=1./uRes; float hb=(texture2D(tH,uv+vec2(px.x,0.)).r+texture2D(tH,uv-vec2(px.x,0.)).r+texture2D(tH,uv+vec2(0.,px.y)).r+texture2D(tH,uv-vec2(0.,px.y)).r)*.25;
      h=mix(h,hb,.35);
      if(uDde>.5){ // 細部強調(実機の DDE): 周囲との差を持ち上げる
        vec2 q3=px*3.; float hw=(texture2D(tH,uv+vec2(q3.x,0.)).r+texture2D(tH,uv-vec2(q3.x,0.)).r+texture2D(tH,uv+vec2(0.,q3.y)).r+texture2D(tH,uv-vec2(0.,q3.y)).r
          +texture2D(tH,uv+q3).r+texture2D(tH,uv-q3).r+texture2D(tH,uv+vec2(q3.x,-q3.y)).r+texture2D(tH,uv+vec2(-q3.x,q3.y)).r)*.125;
        float d=h-hw; h+=clamp(d,-.25,.25)*1.6; }
      float b=texture2D(tB,uv).r;
      float v=(h-.17)*1.85*uGain + b*.9;
      v=mix(v,.32,uFog);
      v=v+uFlash*.9-uDim*.35;
      // センサーのノイズと走査線
      float n=h21(uv*uRes+fract(uTime*7.31)*vec2(91.,37.))-.5; v+=n*.07*uNoise;
      v+=sin(uv.y*uRes.y*1.57+uTime*3.)*.006;
      float col=h21(vec2(floor(uv.x*uRes.x),floor(uTime*2.)))-.5; v+=col*.012*uNoise;
      // ビネット
      vec2 q=uv-.5; v*=1.-dot(q,q)*.9;
      v=clamp(v,0.,1.08);
      vec3 c;
      if(uPal<.5) c=vec3(v);
      else if(uPal<1.5) c=vec3(1.-v);
      else c=iron(v);
      gl_FragColor=vec4(c*vec3(.97,1.,.98),1.);
    }`
});
const quad = new THREE.Mesh(quadGeo, finalMat); const qs = new THREE.Scene(); qs.add(quad);
let W = 4, H = 4;
export function resizeThermal(w, h) {
  W = w; H = h; heatRT.setSize(w, h); const bw = Math.max(2, w >> 2), bh = Math.max(2, h >> 2); bA.setSize(bw, bh); bB.setSize(bw, bh);
  finalMat.uniforms.uRes.value.set(w, h);
}
function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qs, quadCam); }
export function renderThermal() {
  renderer.setRenderTarget(heatRT); renderer.clear(); renderer.render(scene, camera);
  brightMat.uniforms.t.value = heatRT.texture; pass(brightMat, bA);
  const bw = bA.width, bh = bA.height;
  for (let i = 0; i < 2; i++) {
    blurMat.uniforms.t.value = bA.texture; blurMat.uniforms.d.value.set(1 / bw, 0); pass(blurMat, bB);
    blurMat.uniforms.t.value = bB.texture; blurMat.uniforms.d.value.set(0, 1 / bh); pass(blurMat, bA);
  }
  const u = finalMat.uniforms;
  u.tH.value = heatRT.texture; u.tB.value = bA.texture; u.uPal.value = PP.pal; u.uFlash.value = PP.flash; u.uDim.value = PP.dim; u.uNoise.value = PP.noise; u.uTime.value = PP.time; u.uGain.value = PP.gain; u.uFog.value = PP.fog; u.uDde.value = PP.dde || 0;
  pass(finalMat, null);
}
