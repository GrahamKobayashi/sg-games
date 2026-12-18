import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(600);
const r=await p.evaluate(()=>{const k=__kr;k.newGame(12345);const D=[[0,-1],[1,0],[0,1],[-1,0]];const log=[];
 const free=(x,y)=>x>=0&&y>=0&&x<k.MW&&y<k.MH&&!k.occAt(x,y);
 // BFS: from (sx,sy) to a tile whose neighbour is target entity; lays belts
 function route(sx,sy,tgt){const prev=new Map(),q=[[sx,sy]],key=(x,y)=>x+','+y;prev.set(key(sx,sy),null);let end=null;
  while(q.length){const [x,y]=q.shift();for(let d=0;d<4;d++){const nx=x+D[d][0],ny=y+D[d][1];if(k.occAt(nx,ny)===tgt){end=[x,y,d];break}}if(end)break;
   for(let d=0;d<4;d++){const nx=x+D[d][0],ny=y+D[d][1],kk=key(nx,ny);if(!prev.has(kk)&&free(nx,ny)&&!k.ore[k.idx(nx,ny)]){prev.set(kk,[x,y,d]);q.push([nx,ny])}}}
  if(!end)return false;const path=[];let cur=[end[0],end[1]],dir=end[2];while(cur){path.push([cur[0],cur[1],dir]);const pv=prev.get(key(cur[0],cur[1]));if(!pv)break;dir=pv[2];cur=[pv[0],pv[1]]}
  for(const [x,y,d] of path){if(k.place('belt',x,y,d)!=='ok')return false}return true}
 const hub=k.occAt(k.HX,k.HY);
 const tiles=t=>{const a=[];for(let i=0;i<k.MW*k.MH;i++)if(k.ore[i]===t)a.push([i%k.MW,i/k.MW|0]);return a};
 // ドリル→炉→ベルト→目標
 function line(oreT,tgt,n=1){let ok=0;for(const [x,y] of tiles(oreT)){if(ok>=n)break;if(k.occAt(x,y))continue;for(let d=0;d<4;d++){const fx=x+D[d][0],fy=y+D[d][1];if(!free(fx,fy)||k.ore[k.idx(fx,fy)])continue;
   if(k.place('drill',x,y,d)!=='ok')return ok;let done=false;for(let d2=0;d2<4;d2++){const ox=fx+D[d2][0],oy=fy+D[d2][1];if(!free(ox,oy)||k.ore[k.idx(ox,oy)])continue;k.place('furn',fx,fy,d2);if(route(ox,oy,tgt)){done=true;break}k.remove(fx,fy)}
   if(done){ok++;break}k.remove(x,y)}}return ok}
 const run=(sec)=>{for(let i=0;i<sec*30;i++)k.sim(1/30)};
 log.push(['iron lines',line('iore',hub,2)]);run(60);log.push(['T',k.T|0,'goal',k.goal,k.goalN,JSON.stringify(k.stock)]);
 log.push(['iron more',line('iore',hub,2)]);run(60);log.push(['T',k.T|0,'goal',k.goal,k.goalN,JSON.stringify(k.stock)]);
 
 // 歯車: 鉄ライン→組立機→本陣
 function asmTo(rec,tgt){// 本陣の近くの空きに組立機を置き、出口から本陣へ
  for(let r=4;r<12;r++)for(let a=0;a<40;a++){const x=k.HX+1+Math.round(Math.cos(a/40*6.283)*r),y=k.HY+1+Math.round(Math.sin(a/40*6.283)*r);if(!free(x,y)||k.ore[k.idx(x,y)])continue;
   for(let d=0;d<4;d++){const ox=x+D[d][0],oy=y+D[d][1];if(!free(ox,oy)||k.ore[k.idx(ox,oy)])continue;if(k.place('asm',x,y,d)!=='ok')return null;const e=k.occAt(x,y);k.setRec(e,rec);if(route(ox,oy,tgt))return e;k.remove(x,y)}}return null}
 k.stock.gear+=20;k.stock.iplate+=40;k.stock.stone+=40;
 const ga=asmTo('gear',hub);log.push(['gear asm',!!ga,line('iore',ga,2)]);run(90);log.push(['T',k.T|0,'goal',k.goal,k.goalN,JSON.stringify(k.stock)]);
 k.stock.stone+=30;k.stock.gear+=30;k.stock.iplate+=60;
 const ca=asmTo('circ',hub);const wa=asmTo('wire',ca);log.push(['circ',!!ca,!!wa,line('core',wa,2),line('iore',ca,1)]);run(120);log.push(['T',k.T|0,'goal',k.goal,k.goalN,JSON.stringify(k.stock),JSON.stringify(ca&&ca.buf),JSON.stringify(wa&&wa.buf)]);
 return {log,hint:k.hintTx()}});
console.log(JSON.stringify(r,null,1));console.log(errs);await b.close();
