// 共有の光の計算 (GLSL)
import * as THREE from 'three';
export const NL = 8;
export const LU = {
  uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) },
  uAmbSky: { value: new THREE.Color(.5, .55, .6) }, uAmbIn: { value: new THREE.Color(.08, .08, .09) },
  uFogCol: { value: new THREE.Color(.6, .65, .7) }, uFogD: { value: .012 },
  uCam: { value: new THREE.Vector3() }, uFDir: { value: new THREE.Vector3(0, 0, -1) }, uFOn: { value: 0 },
  uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -999, 0, 1)) },
  uLC: { value: Array.from({ length: NL }, () => new THREE.Vector3()) },
  uTime: { value: 0 }, uRed: { value: 0 },
};
export const LIGHT_GLSL = `
uniform vec3 uSunDir,uSunCol,uAmbSky,uAmbIn,uFogCol,uCam,uFDir;uniform float uFogD,uFOn,uTime,uRed;
uniform vec4 uLP[${NL}];uniform vec3 uLC[${NL}];
vec3 lightAt(vec3 wp,vec3 n,float sky,float ao){
  float sh=n.y>.5?1.:n.y<-.5?.55:(abs(n.x)>.5?.8:.7);
  vec3 L=(uAmbSky*sky+uAmbIn*(1.-sky))*sh*ao + uSunCol*max(dot(n,uSunDir),0.)*sky*(.55+.45*ao);
  vec3 tc=uCam-wp;float d=length(tc);vec3 tl=tc/max(d,.001);
  float cone=smoothstep(.86,.95,dot(-tl,uFDir));float att=uFOn*(cone*.9+.1*smoothstep(6.,0.,d))/(1.+d*d*.012)*smoothstep(34.,6.,d);
  L+=vec3(1.,.93,.8)*att*1.7*(.25+.75*max(dot(n,tl),0.));
  for(int i=0;i<${NL};i++){vec3 q=uLP[i].xyz-wp;float r=uLP[i].w;float dd=length(q);float a=clamp(1.-dd/r,0.,1.);a*=a;L+=uLC[i]*a*(.35+.65*max(dot(n,q/max(dd,.001)),0.));}
  return L;}
vec3 fogIt(vec3 c,vec3 wp){float d=length(uCam-wp);float f=1.-exp(-d*uFogD);return mix(c,uFogCol,clamp(f,0.,1.));}
`;
