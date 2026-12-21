import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{const S=__sg;S.G.noLock=true;S.G.noPause=true;localStorage.clear();S.newGame(1,1,1);});
await p.waitForTimeout(3000);
const r=await p.evaluate(()=>{const S=__sg,G=S.G,P=S.P,IN=S.IN,B=S.B;const out={};
  const run=(sec)=>{const dt=1/30;for(let i=0;i<sec*30;i++)S.step(dt);};
  const look=(x,y,z)=>{const ex=P.x,ey=P.y+1.6,ez=P.z;const dx=x-ex,dy=y-ey,dz=z-ez;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));};
  // 漁る: 一番近い戸棚
  const h=S.WD.pois.find(p=>p.k==='house');let cab=null;for(let y=h.y;y<h.y+8&&!cab;y++)for(let z=h.box[1];z<=h.box[3]&&!cab;z++)for(let x=h.box[0];x<=h.box[2];x++)if(S.BL[S.get(x,y,z)].loot&&S.get(x,y,z)!==B.trash){cab=[x,y,z];break;}
  // 戸棚の前 (空いている側) に立つ
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){if(!S.get(cab[0]+dx,cab[1],cab[2]+dz)&&!S.get(cab[0]+dx,cab[1]+1,cab[2]+dz)){P.x=cab[0]+dx*1.0+.5;P.z=cab[2]+dz*1.0+.5;P.y=cab[1];break;}}
  look(cab[0]+.5,cab[1]+.5,cab[2]+.5);
  out.lt=(()=>{const e={x:P.x,y:P.y+1.6,z:P.z};return JSON.stringify([P.x,P.y,P.z,cab]);})();IN.pressed.KeyE=true;S.step(1/30);out.search=JSON.stringify(S.SEARCH);const lt=S.lookTarget();out.lt2=lt?lt.kind+":"+(lt.b?lt.b.n:"")+":"+lt.x+","+lt.y+","+lt.z:null;out.ui=G.uiOpen;IN.pressed={};run(1.5);
  out.loot={open:!!G.open,items:G.open?G.open.items.filter(Boolean).map(s=>s.id+':'+s.n):null,block:S.BL[S.get(...cab)].n};
  if(G.open){S.closeInv();}
  // 作成
  S.add('fiber',20);S.add('stone',10);S.add('wood',10);
  const R=window.__sgR;
  return out;});
console.log(JSON.stringify(r));
// 鞄をクリックで作成
await p.evaluate(()=>{__sg.openInv('bag')});await p.waitForTimeout(300);
const recs=await p.$$('.rec');console.log('recipes',recs.length);
await recs[0].click();await p.waitForTimeout(200);
await p.click('text=作る ×1');await p.waitForTimeout(300);
console.log('queue',await p.evaluate(()=>__sg.G.queue.map(q=>q.r.o+':'+q.n+':'+q.t.toFixed(1))));
await p.waitForTimeout(5000);
console.log('after',await p.evaluate(()=>({axe:__sg.count('stoneaxe'),q:__sg.G.queue.length})));
await p.screenshot({path:'shots/smoke_inv.png'});
// 保存と読み込み
const s1=await p.evaluate(()=>{const S=__sg;S.closeInv();S.set(Math.floor(S.P.x)+2,Math.floor(S.P.y),Math.floor(S.P.z),S.B.cobble);S.save();return {len:localStorage.getItem('sekigetsu_v1').length,day:S.G.day,ax:S.count('stoneaxe')};});
console.log('save',JSON.stringify(s1));
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{__sg.G.noLock=true;__sg.load();});await p.waitForTimeout(3500);
console.log('load',JSON.stringify(await p.evaluate(()=>{const S=__sg;return {st:S.G.state,ax:S.count('stoneaxe'),blk:S.get(Math.floor(S.P.x)+2,Math.floor(S.P.y),Math.floor(S.P.z))===S.B.cobble};})));
// 死と復活
await p.evaluate(()=>{__sg.G.noPause=true;__sg.G.hurt(500,'zombie');});await p.waitForTimeout(1500);
await p.screenshot({path:'shots/smoke_dead.png'});
console.log('dead',JSON.stringify(await p.evaluate(()=>({dead:__sg.P.dead,bags:__sg.G.bags.length}))));
await p.click('#r1');await p.waitForTimeout(800);
console.log('resp',JSON.stringify(await p.evaluate(()=>({dead:__sg.P.dead,hp:__sg.P.hp,st:__sg.G.state}))));
console.log(errs.slice(0,10).join('\n'));process.exit(0);
