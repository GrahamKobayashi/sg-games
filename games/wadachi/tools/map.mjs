import fs from 'fs';import {W,H,TOWNS} from '../src/mapdata.js';import baked from '../src/baked.js';import * as G from '../src/geo.js';
const t0=Date.now();G.buildWorld(baked);console.log('build',Date.now()-t0);
const S=10,w=W/S,h=H/S,b=Buffer.alloc(w*h*3);
for(let z=0;z<h;z++)for(let x=0;x<w;x++){const X=x*S,Z=z*S,y=G.baseH(X,Z),y2=G.baseH(X+S,Z);const sh=1+Math.max(-.6,Math.min(.6,(y-y2)*.12));let c=y<0?[40,90,140]:y<25?[120,150,90]:y<150?[90,130,70]:y<330?[80,105,65]:[150,140,130];const sn=G.biome(X,Z,y);if(y>0)c=c.map(v=>v+(235-v)*sn);const o=(x+z*w)*3;for(let k=0;k<3;k++)b[o+k]=Math.max(0,Math.min(255,c[k]*(y<0?1:sh)));}
const put=(X,Z,c,r=1)=>{for(let a=-r;a<=r;a++)for(let d=-r;d<=r;d++){const x=(X/S|0)+a,z=(Z/S|0)+d;if(x<0||z<0||x>=w||z>=h)continue;const o=(x+z*w)*3;b[o]=c[0];b[o+1]=c[1];b[o+2]=c[2];}};
for(const r of G.ROADS){let br=0,tu=0,mg=0,mk=0;for(let i=0;i<r.n;i++){put(r.X[i],r.Z[i],r.F[i]==1?[255,60,200]:r.F[i]==2?[0,0,0]:r.type=='exp'?[30,200,60]:r.type=='st'?[255,255,255]:[255,190,0],r.type=='st'?0:1);br+=r.F[i]==1;tu+=r.F[i]==2;if(i)mg=Math.max(mg,Math.abs(r.Y[i]-r.Y[i-1])/r.ds);if(i>2&&i<r.n-3)mk=Math.max(mk,Math.abs(r.K[i]));}if(r.type!='st')console.log(r.id,'len',r.len|0,'br',br*10,'tun',tu*10,'grade',mg.toFixed(3),'Rmin',(1/mk).toFixed(0),'ymax',Math.max(...r.Y)|0,'at',[...r.K].findIndex(k=>Math.abs(k)==mk)+'/'+r.n);}
for(const p of G.PADS)for(let u=-p.hu;u<=p.hu;u+=10)for(let q=0;q<=p.dep;q+=10){const[x,z]=G.padPt(p,u,q);put(x,z,p.kind=='depot'?[200,40,40]:p.kind=='rest'?[0,220,255]:[120,40,220],0);}
console.log('pads',G.PADS.length,'nodes',Object.keys(G.NODES).length);
fs.writeFileSync('/tmp/m.ppm',Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`),b]));
