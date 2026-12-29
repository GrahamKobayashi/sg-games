// 空・光・天気・時刻
import * as THREE from 'three';
import { clamp, lerp, sat, smooth, vnoise, hash2 } from './util.js';
import { biome } from './geo.js';
import { tex } from './gb.js';
export const U = { time: { value: 0 }, wet: { value: 0 }, night: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color(1, 1, 1) }, sky: { value: new THREE.Color(.5, .7, 1) }, hor: { value: new THREE.Color(.8, .85, .9) }, rain: { value: 0 }, cloud: { value: .3 }, noise: { value: null }, box: { value: new THREE.Vector4(0, 0, 0, 0) }, star: { value: 0 } };
export const E = { tod: 7, day: 1, rain: 0, fogK: 0, cloud: .3, wet: 0, snowing: 0, tunnel: 0, night: 0, wx: 'sunny', nextWx: 3, bright: 1, flash: 0 };
export let sun, hemi, head, headR, skyMesh, rainMesh, cabL, amb;
const C = (r, g, b) => new THREE.Color(r, g, b); const _a = new THREE.Color(), _b = new THREE.Color();
const KEYS = [ // h, 天頂, 地平, 太陽色, 太陽強さ, 環境光
  [0, C(.012, .018, .045), C(.03, .04, .075), C(.35, .45, .75), .16, .2], [4.3, C(.02, .03, .08), C(.09, .09, .14), C(.4, .45, .7), .14, .24], [5.4, C(.12, .2, .42), C(.9, .5, .32), C(1, .55, .3), .8, .6], [6.6, C(.2, .4, .72), C(.95, .78, .6), C(1, .8, .58), 2.3, 1.1], [9, C(.2, .44, .82), C(.72, .82, .92), C(1, .95, .86), 3.3, 1.5], [14, C(.18, .42, .82), C(.72, .82, .92), C(1, .96, .88), 3.4, 1.55], [16.6, C(.2, .4, .74), C(.92, .8, .64), C(1, .82, .58), 2.7, 1.25], [18, C(.17, .2, .44), C(1, .5, .27), C(1, .48, .24), 1.2, .75], [19, C(.05, .07, .18), C(.33, .2, .28), C(.5, .4, .6), .25, .38], [20.2, C(.014, .02, .055), C(.045, .055, .1), C(.35, .45, .75), .16, .22], [24, C(.012, .018, .045), C(.03, .04, .075), C(.35, .45, .75), .16, .2]];
export function initEnv(scene, q) {
  U.noise.value = tex(256, 256, (g, w, h) => { const d = g.createImageData(w, h); const N = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), H = (a, b) => hash2(((a % p) + p) % p, ((b % p) + p) % p + p * 57); return lerp(lerp(H(xi, yi), H(xi + 1, yi), u), lerp(H(xi, yi + 1), H(xi + 1, yi + 1), u), v); }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (x + y * w) * 4; d.data[o] = 255 * (N(x / 32, y / 32, 8) * .5 + N(x / 16, y / 16, 16) * .25 + N(x / 8, y / 8, 32) * .15 + N(x / 4, y / 4, 64) * .1); d.data[o + 1] = 255 * (N(x / 4, y / 4, 64) * .5 + N(x / 2, y / 2, 128) * .5); d.data[o + 2] = 255 * hash2(x, y); d.data[o + 3] = 255; } g.putImageData(d, 0, 0); }, { rep: 1, lin: 1 });
  scene.fog = new THREE.FogExp2(0x9fb8cc, .00022);
  sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = q.shadow > 0; sun.shadow.mapSize.set(q.shadow || 1024, q.shadow || 1024); const s = sun.shadow.camera; s.left = s.bottom = -62; s.right = s.top = 62; s.near = 10; s.far = 420; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
  hemi = new THREE.HemisphereLight(0xbfd8ff, 0x6a6552, 1.2); scene.add(hemi); amb = new THREE.AmbientLight(0xffffff, .1); scene.add(amb);
  head = new THREE.SpotLight(0xffeccb, 0, 190, .52, .7, 1.05); headR = new THREE.SpotLight(0xffeccb, 0, 60, 1.0, .9, 1.2); scene.add(head, head.target, headR, headR.target); cabL = new THREE.PointLight(0xffd9a0, 0, 3.4, 1.4); scene.add(cabL);
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { ...U }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `
varying vec3 d;uniform vec3 sun,sunC,sky,hor;uniform float time,cloud,night,star,rain;uniform sampler2D noise;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,45.16)))*43758.5);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,sky,1.-pow(1.-y,3.2));
float s=max(dot(v,sun),0.);float up=smoothstep(-.08,.02,sun.y);c+=sunC*(pow(s,6.)*.16+pow(s,60.)*.25)*(1.-cloud*.75)*up;c+=sunC*smoothstep(.99955,.9998,s)*6.*(1.-cloud*.9)*up;
if(night>.01){vec3 q=floor(v*210.);float st=step(.9978,h3(q))*smoothstep(.02,.3,v.y);c+=vec3(.9,.95,1.)*st*star*(.4+.6*h3(q+3.))*(1.-cloud);vec3 m=normalize(vec3(-sun.x,.55,-sun.z+.3));float mm=dot(v,m);c+=vec3(.95,.93,.82)*smoothstep(.99965,.9998,mm)*star*(1.-cloud*.8)+vec3(.2,.24,.35)*pow(max(mm,0.),80.)*star*.35;}
if(v.y>.005){vec2 p=v.xz/(v.y+.09);float n=texture2D(noise,p*.045+time*.0006).r*.62+texture2D(noise,p*.14-time*.0004).r*.27+texture2D(noise,p*.5).r*.11;float k=smoothstep(.66-cloud*.42,.86-cloud*.3,n)*smoothstep(.0,.16,v.y);vec3 lit=mix(sky*.5+hor*.6,hor+sunC*.35*up,.6)*(1.-rain*.35);lit=mix(lit*.62,lit*1.12,smoothstep(.85,.5,n));c=mix(c,lit,k*.9);}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); skyMesh.renderOrder = -10; skyMesh.frustumCulled = false; scene.add(skyMesh);
  // 雨と雪
  const N = 2600, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const of = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) of[i] = Math.random(); g.setAttribute('o', new THREE.InstancedBufferAttribute(of, 3)); g.instanceCount = 0;
  rainMesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, cam: { value: new THREE.Vector3() }, vel: { value: new THREE.Vector3() }, snow: { value: 0 }, col: { value: new THREE.Color(.7, .75, .8) }, op: { value: 1 } }, vertexShader: `attribute vec3 o;uniform float time,snow;uniform vec3 cam,vel;varying float a;varying vec2 q;void main(){vec3 B=vec3(44.,22.,44.);float sp=mix(17.,2.2,snow);vec3 w=o*B;w.y-=time*sp*(.85+o.x*.3);w.xz+=snow*vec2(sin(time*1.3+o.z*40.),cos(time*1.1+o.x*40.))*.5;vec3 p=mod(w-cam,B)-B*.5+cam;vec3 dir=normalize(vec3(vel.x,sp,vel.z)+vec3(0.,.001,0.));vec3 view=normalize(p-cam);vec3 side=normalize(cross(dir,view));float L=mix(.55+length(vel)*.02,.05,snow),W=mix(.012,.05,snow);p+=side*position.x*W+dir*position.y*L;a=smoothstep(1.6,4.,distance(p,cam));q=vec2(position.x*2.,position.y*2.-1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `uniform vec3 col;uniform float snow,op;varying float a;varying vec2 q;void main(){float k=mix(.34,.85*smoothstep(1.,.3,length(q)),snow);gl_FragColor=vec4(col,a*k*op);
#include <colorspace_fragment>
}` })); rainMesh.frustumCulled = false; rainMesh.renderOrder = 5; scene.add(rainMesh);
}
export function weather(dth) { // ゲーム内時間で天気を移す
  E.nextWx -= dth; if (E.nextWx <= 0) { const r = Math.random(); E.wx = r < .42 ? 'sunny' : r < .68 ? 'cloudy' : r < .82 ? 'rain' : r < .9 ? 'storm' : 'fog'; E.nextWx = 1.5 + Math.random() * 4; }
}
const TG = { sunny: [0, 0, .22], cloudy: [0, .15, .72], rain: [.6, .5, .95], storm: [1, .8, 1], fog: [0, 3, .8] };
export function updateEnv(dt, T, cam, vel, scene, light, renderer) {
  const t = TG[E.wx] || TG.sunny, k = Math.min(1, dt * .12 * (E.fast || 1)); E.rain = lerp(E.rain, t[0], k); E.fogK = lerp(E.fogK, t[1], k); E.cloud = lerp(E.cloud, t[2], k); E.wet = clamp(E.wet + dt * (E.rain > .1 ? .02 * E.rain * (E.fast || 1) : -.006), 0, 1);
  const cold = biome(T.x, T.z, T.y); E.snowing = lerp(E.snowing, cold > .45 ? 1 : 0, Math.min(1, dt * .5)); E.tunnel = lerp(E.tunnel, T.roadF === 2 ? 1 : 0, Math.min(1, dt * 3));
  let i = 0; const h = E.tod; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++; const a = KEYS[i], b = KEYS[i + 1], f = sat((h - a[0]) / (b[0] - a[0])); const ov = E.cloud * .75 + E.rain * .2;
  U.sky.value.copy(a[1]).lerp(b[1], f); U.hor.value.copy(a[2]).lerp(b[2], f); U.sunC.value.copy(a[3]).lerp(b[3], f); let si = lerp(a[4], b[4], f) * (1 - ov * .8), am = lerp(a[5], b[5], f) * (1 - ov * .22);
  const lum = c => c.r * .3 + c.g * .55 + c.b * .15; const gr = lum(U.hor.value); _a.setRGB(gr * .82, gr * .88, gr * .93); U.sky.value.lerp(_a, sat(ov * .95)); _b.setRGB(gr * .92, gr * .96, gr); U.hor.value.lerp(_b, sat(ov * .85));
  E.night = 1 - smooth(5, 6.6, h) + smooth(17.6, 19, h); if (h > 12) E.night = smooth(17.6, 19, h); U.night.value = E.night; U.star.value = E.night; U.cloud.value = E.cloud; U.rain.value = E.rain; U.wet.value = E.wet * (1 - E.snowing); U.time.value += dt;
  const ang = (h - 6) / 12 * Math.PI, el = Math.sin(ang); const sv = U.sun.value.set(Math.cos(ang), el * .95, .42).normalize(); const L = E.night > .8 ? _v.set(-sv.x, .75, -sv.z + .2).normalize() : _v.set(sv.x, Math.max(sv.y, .09), sv.z).normalize();
  sun.color.copy(U.sunC.value); sun.intensity = si * (1 - E.tunnel); sun.position.set(T.x + L.x * 200, T.y + L.y * 200, T.z + L.z * 200); sun.target.position.set(T.x, T.y, T.z); 
  hemi.color.copy(U.sky.value).lerp(U.hor.value, .55); const m = Math.max(hemi.color.r, hemi.color.g, hemi.color.b, .001); hemi.color.multiplyScalar(1 / m); hemi.groundColor.setRGB(.42, .4, .34); hemi.intensity = am * lerp(1, .55, E.tunnel) * 1.15; amb.intensity = lerp(.06, .9, E.tunnel); amb.color.setRGB(1, lerp(1, .82, E.tunnel), lerp(1, .55, E.tunnel));
  if (E.wx === 'storm' && Math.random() < dt * .05) { E.flash = 1; E.thunder = 1; } E.flash *= Math.exp(-dt * 7); hemi.intensity += E.flash * 3 * (1 - E.tunnel);
  scene.fog.color.copy(U.hor.value).lerp(U.sky.value, .12); if (E.tunnel > .5) scene.fog.color.setRGB(.16, .11, .06); scene.fog.density = lerp(.000135 + E.cloud * .00006 + E.rain * .0009 + Math.max(0, E.fogK - .8) * .0042 * (E.wx === 'fog' || E.fogK > .8 ? 1 : 0), .004, E.tunnel > .5 ? 1 : 0);
  skyMesh.position.copy(cam); const R = rainMesh; const n = E.tunnel > .4 ? 0 : E.rain; R.geometry.instanceCount = Math.floor(2600 * sat(n * 1.1)); R.visible = n > .03; const um = R.material.uniforms; um.cam.value.copy(cam); um.vel.value.copy(vel); um.snow.value = E.snowing > .5 ? 1 : 0; const br = .25 + gr * .8; um.col.value.setRGB(br, br * 1.03, br * 1.06);
  // 前照灯
  const s = Math.sin(T.h), c = Math.cos(T.h), pw = light.on ? (light.high ? 1.7 : 1) : 0, need = Math.max(E.night, E.tunnel * .7, .12); head.intensity = pw * 210 * need; headR.intensity = pw * 34 * need; const px = T.x + s * 5.3, pz = T.z - c * 5.3; head.position.set(px, T.y + .95, pz); head.target.position.set(px + s * 40 - c * 1.2, T.y + (light.high ? .4 : -1.0) + T.pitchG * 40, pz - c * 40 - s * 1.2); headR.position.set(px, T.y + 1.1, pz); headR.target.position.set(px + s * 12, T.y - 1 + T.pitchG * 12, pz - c * 12);
  E.bright = gr;
}
const _v = new THREE.Vector3();
