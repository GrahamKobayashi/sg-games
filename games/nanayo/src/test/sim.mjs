import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const N=+(process.env.N||3),SK=process.env.SK||'good';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(600);
for(let run=0;run<N;run++){
const r=await p.evaluate((SK)=>{const g=__ny,IN=g.IN,TS=g.TS;g.newRun(false);const H=[31,31];const good=SK==='good';let path=[],pT=0,qT=0,goal=null,log=[];
 const ring=[],spk=[],ring2=[];for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const c=Math.max(Math.abs(x),Math.abs(y));if(c===2)ring.push([H[0]+x,H[1]+y]);if(c===3)ring2.push([H[0]+x,H[1]+y])}
 function bfs(tx,ty){const P=g.P,sx=P.x/TS|0,sy=P.y/TS|0,prev=new Map(),q=[[sx,sy]];prev.set(sx+','+sy,null);let found=null;
  while(q.length){const [x,y]=q.shift();if(Math.abs(x-tx)+Math.abs(y-ty)<=1&&(x!==tx||y!==ty||!g.solidAt(x,y))){found=[x,y];break}if(prev.size>3000)break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(prev.has(k)||g.solidAt(nx,ny))continue;prev.set(k,[x,y]);q.push([nx,ny])}}
  if(!found)return[];const out=[];let c=found;while(c){out.unshift(c);c=prev.get(c[0]+','+c[1])}return out.slice(1)}
 g.bot=()=>{const P=g.P,inv=g.inv,tod=g.T%120,night=g.isNight,day=g.day;IN.act=0;
  if(P.food<40&&inv.food)g.useItem('food');if(P.hp<55&&inv.band)g.useItem('band');while(inv.iron>=2&&inv.ammo<40&&(g.weps.pistol||g.weps.shotgun||g.weps.rifle))g.craftAmmo();
  const home=night||tod>68||(day===7&&tod>55);
  const ringDone=ring.every(([x,y])=>g.blk[g.idx(x,y)]===4||g.blk[g.idx(x,y)]===5);
  const woodNeed=ring.filter(([x,y])=>!g.blk[g.idx(x,y)]).length*4+12+(day>=5?spk.length*3:0);
  pT-=1/60;
  if(home&&good){goal=H;const d=Math.hypot(P.x-(H[0]*TS+16),P.y-(H[1]*TS+16));if(d<TS*1.2){
     // 壁を建てる・直す
     for(const [x,y] of ring){const i=g.idx(x,y),bb=g.blk[i];if(!bb){g.bsel=g.inv.stone>=4?5:4;g.buildAt(x,y)}else if((bb===4&&g.bhp[i]<120)||(bb===5&&g.bhp[i]<300))g.buildAt(x,y)}
     IN.mx=(H[0]*TS+16-P.x)/40;IN.my=(H[1]*TS+16-P.y)/40;return}}
  else{// 昼: 漁る→木
   if(pT<=0){pT=.5;let tg=null;
    if(good&&day>=2&&inv.wood<woodNeed){let bd=1e9;for(let y=4;y<56;y++)for(let x=4;x<56;x++){if(g.blk[g.idx(x,y)]!==1)continue;const d=Math.hypot(x*TS-P.x,y*TS-P.y);if(d<bd){bd=d;tg=[x,y]}}}
    if(good&&!tg&&day>=2&&inv.iron<8){let bd=1e9;for(let y=4;y<56;y++)for(let x=4;x<56;x++){if(g.blk[g.idx(x,y)]!==2)continue;const d=Math.hypot(x*TS-P.x,y*TS-P.y);if(d<bd){bd=d;tg=[x,y]}}}
    if(!tg){let bd=1e9;for(const c of g.crates){if(c.done||c.skip)continue;const d=Math.hypot(c.x*TS-P.x,c.y*TS-P.y);if(d<bd){bd=d;tg=[c.x,c.y]}}}
    if(!tg){let bd=1e9;for(let y=4;y<56;y++)for(let x=4;x<56;x++){const b=g.blk[g.idx(x,y)];if(b!==1&&b!==2)continue;const d=Math.hypot(x*TS-P.x,y*TS-P.y);if(d<bd){bd=d;tg=[x,y]}}}
    goal=tg;
    // 漁り終わったら作業
   }
   if(good&&day>=2&&!ringDone&&inv.wood>=4){const d=Math.hypot(P.x-(H[0]*TS+16),P.y-(H[1]*TS+16));if(d<TS*1.5)for(const [x,y] of ring){if(!g.blk[g.idx(x,y)]&&!(x===H[0]+2&&y===H[1])){g.bsel=g.inv.stone>=4?5:4;g.buildAt(x,y)}}}
   if(good&&day>=5&&ringDone){for(const [x,y] of ring2){if(!g.blk[g.idx(x,y)]&&g.inv.wood>=8){g.bsel=4;g.buildAt(x,y)}}}
   if(false){const d=Math.hypot(P.x-(H[0]*TS+16),P.y-(H[1]*TS+16));if(d<TS*4)for(const [x,y] of spk){if(!g.blk[g.idx(x,y)]&&g.inv.wood>=3&&g.inv.iron>=1){g.bsel=6;g.buildAt(x,y)}}}
   const t=g.actTarget();if(t&&goal&&Math.abs(t.x-goal[0])+Math.abs(t.y-goal[1])<=1){IN.act=1;IN.mx=0;IN.my=0;return}}
  qT-=1/60;if(goal&&qT<=0){path=bfs(goal[0],goal[1]);qT=.4;if(!path.length&&Math.abs((P.x/TS|0)-goal[0])+Math.abs((P.y/TS|0)-goal[1])>1){const c=g.crates.find(c=>c.x===goal[0]&&c.y===goal[1]);if(c)c.skip=1;pT=0}}
  if(path.length){const [nx,ny]=path[0],cx=nx*TS+16,cy=ny*TS+16;if(Math.hypot(cx-P.x,cy-P.y)<8)path.shift();IN.mx=(cx-P.x)/30;IN.my=(cy-P.y)/30;const l=Math.hypot(IN.mx,IN.my);if(l>1){IN.mx/=l;IN.my/=l}}else{IN.mx=0;IN.my=0}};
 const dl={};const oh=g.P;let t=0,ld=0;let lastHp=100;while(g.state==='play'&&t<900){g.step(1/60);t+=1/60;if(g.P.hp<lastHp-.5){const k=(g.isNight?'n':'d')+g.day+(Math.hypot(g.P.x-(H[0]*TS+16),g.P.y-(H[1]*TS+16))<TS*1.5?'H':'');dl[k]=(dl[k]||0)+Math.round(lastHp-g.P.hp)}lastHp=g.P.hp;if(g.day!==ld){ld=g.day;log.push([g.day,Math.round(g.P.hp),g.inv.wood,g.inv.ammo,g.inv.food,g.crates.filter(c=>c.done).length+'/'+g.crates.length,g.kills,Object.keys(g.weps).length])}}
 return{why:g.endWhy||'timeout',day:g.day,night:g.isNight,T:Math.round(g.T),kills:g.kills,built:g.built,dl,log}},SK);
console.log(JSON.stringify(r));}
console.log('errs',errs.slice(0,3));await b.close();
