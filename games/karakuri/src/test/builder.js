const k=__kr;const D=[[0,-1],[1,0],[0,1],[-1,0]];const log=[];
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
