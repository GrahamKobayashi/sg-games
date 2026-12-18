// ============ 定義 ============
const WS=2400,NB_=10,BLK=WS/NB_,ROAD=46;
const WEP=[{n:'25mm',rate:10,fl:.55,dmg:32,r:14,spr:7},{n:'40mm',rate:1.8,fl:.8,dmg:150,r:34,spr:4,clip:6,rl:3},{n:'105mm',rate:0,fl:1.4,dmg:700,r:85,spr:2,rl:6.5}];
const ZT={walk:{hp:40,spd:16,r:4.5,ag:280,dps:16,rew:1},run:{hp:26,spd:38,r:4,ag:340,dps:14,rew:2},brute:{hp:420,spd:17,r:8,ag:300,dps:34,rew:10}};
const NAMES=['カゲ','ハヤテ','ツムギ','ゲン'];
const MISSIONS=[
  {n:'夜明け前',obj:1,pop:90,rate:.9,horde:0,run:0,brute:0},
  {n:'駅前',obj:1,pop:120,rate:1.2,horde:45,run:.15,brute:0},
  {n:'病院',obj:2,pop:140,rate:1.4,horde:40,run:.2,brute:0},
  {n:'学校',obj:2,pop:160,rate:1.6,horde:36,run:.25,brute:.02},
  {n:'港',obj:2,pop:180,rate:1.9,horde:32,run:.3,brute:.03},
  {n:'団地',obj:3,pop:200,rate:2.1,horde:30,run:.3,brute:.04},
  {n:'発電所',obj:3,pop:220,rate:2.4,horde:27,run:.35,brute:.05},
  {n:'最後の灯',obj:3,pop:250,rate:2.8,horde:24,run:.4,brute:.06},
];
const UPS=[
  {id:'cool',n:'25mm 冷却',d:'過熱しにくくなる（熱 -15%）',max:4,c:60},
  {id:'clip',n:'40mm 弾倉',d:'弾倉 +2発',max:3,c:70},
  {id:'load',n:'105mm 装填',d:'装填が15%速く',max:4,c:90},
  {id:'armor',n:'地上班 防弾',d:'救出班の体力 +25',max:4,c:80},
  {id:'medic',n:'衛生兵',d:'作戦中、倒れていない班員が少しずつ回復',max:2,c:120},
];
// ============ 状態 ============
let state='title',T=0,mi=0,seed=1,daily=false,money=0,up={},totK=0,totC=0,cleared=0;
let blocks=[],roads=[],zs=[],hum=[],shells=[],fx=[],scorch=[],tracers=[],corpses=[],msgs=[];
let cam={x:0,y:0},rot=0,wsel=0,heat=0,over=0,clip=6,rl=[0,0,0],fireHeld=false,aimW={x:0,y:0},ffWarn=0,shake=0,flash=0;
let route=[],wpi=0,phase='move',hold=0,objs=[],lz=null,heliT=-1,spawnAcc=0,hordeT=0,mk=0,mc=0,M=null,rs=R;
let onUI=()=>{},onEnd=()=>{},onWin=()=>{};
const clipMax=()=>6+2*(up.clip||0),rlTime=()=>WEP[2].rl*Math.pow(.85,up.load||0),heatPer=()=>.055*Math.pow(.85,up.cool||0);
function say(s,w=''){msgs.push({s,t:0,w});if(msgs.length>4)msgs.shift();sfx.radio()}
// ============ 街 ============
function genCity(){const r=rs;blocks=[];
  for(let by=0;by<NB_;by++)for(let bx=0;bx<NB_;bx++){const x0=bx*BLK+ROAD/2,y0=by*BLK+ROAD/2,s=BLK-ROAD;const k=r();const b={x:x0,y:y0,s,kind:k<.12?'park':k<.2?'lot':'bld',parts:[],trees:[],cars:[]};
    if(b.kind==='bld'){const n=1+(r()*3|0);if(n===1)b.parts.push({x:x0+8,y:y0+8,w:s-16,h:s-16,t:.3+r()*.25});else for(let i=0;i<n;i++){const w=s*(.3+r()*.35),h=s*(.3+r()*.35);b.parts.push({x:x0+6+r()*(s-w-12),y:y0+6+r()*(s-h-12),w,h,t:.25+r()*.3})}
      for(const p of b.parts){p.ac=[];const na=r()*4|0;for(let i=0;i<na;i++)p.ac.push({x:p.x+6+r()*(p.w-12),y:p.y+6+r()*(p.h-12)})}}
    else if(b.kind==='park'){for(let i=0;i<14;i++)b.trees.push({x:x0+10+r()*(s-20),y:y0+10+r()*(s-20),r:6+r()*8})}
    else{for(let i=0;i<10;i++)b.cars.push({x:x0+12+(i%5)*(s-24)/4,y:y0+20+(i/5|0)*(s-40),a:Math.PI/2,hot:r()<.15})}
    blocks.push(b)}
  // 路上の車
  roads=[];for(let i=0;i<60;i++){const v=r()<.5,k=(1+r()*(NB_-1))|0,p=r()*WS;roads.push({x:v?k*BLK+(r()<.5?-10:10):p,y:v?p:k*BLK+(r()<.5?-10:10),a:v?Math.PI/2:0,hot:r()<.12,burn:r()<.05})}}
function inter(ix,iy){return{x:ix*BLK,y:iy*BLK}}
function pathTo(a,b){// 交差点a→bを道沿いにL字
  const p=[];if(a.ix!==b.ix)p.push(inter(b.ix,a.iy));p.push(inter(b.ix,b.iy));return p}
function genRoute(){const r=rs;const sx=1+(r()*2|0),sy=1+(r()*2|0);let cur={ix:sx,iy:sy};const start=inter(sx,sy);route=[];objs=[];
  const pts=[];for(let i=0;i<M.obj;i++){const p={ix:clamp(cur.ix+1+(r()*3|0),1,NB_-1),iy:clamp(cur.iy+(r()<.5?1:2)+(r()*2|0),1,NB_-1)};if(p.ix===cur.ix&&p.iy===cur.iy)p.ix=Math.min(NB_-1,p.ix+1);pts.push(p);cur=p}
  const end={ix:clamp(cur.ix+(r()<.5?2:-2),1,NB_-1),iy:clamp(cur.iy+1+(r()*2|0),1,NB_-1)};
  let a={ix:sx,iy:sy};route.push({...start,k:'start'});for(const p of pts){for(const q of pathTo(a,p))route.push({...q,k:'via'});route[route.length-1].k='obj';objs.push({x:route[route.length-1].x,y:route[route.length-1].y,done:false});a=p}
  for(const q of pathTo(a,end))route.push({...q,k:'via'});route[route.length-1].k='lz';lz={x:route[route.length-1].x,y:route[route.length-1].y}}
// ============ 開始 ============
function startMission(i){mi=i;M=daily?{...MISSIONS[4],n:'今日の作戦'}:MISSIONS[i];rs=rng((daily?today()*31:seed)+i*977);state='play';T=0;
  genCity();genRoute();zs=[];hum=[];shells=[];fx=[];scorch=[];tracers=[];corpses=[];msgs=[];mk=0;mc=0;heat=0;over=0;clip=clipMax();rl=[0,0,0];hold=0;heliT=-1;spawnAcc=0;hordeT=M.horde||999;phase='move';wpi=1;
  const s=route[0];for(let k=0;k<4;k++)hum.push({x:s.x+(k%2?8:-8),y:s.y+(k<2?8:-8),hp:100+25*(up.armor||0),max:100+25*(up.armor||0),sol:1,name:NAMES[k],cd:R(),id:k,off:{x:(k%2?10:-10),y:(k<2?8:-8)}});
  cam.x=s.x;cam.y=s.y;rot=R()*TAU;
  for(let k=0;k<M.pop;k++)spawnZ(null,true);
  say(`夜鷹、こちら地上班。降下完了。目標へ向かう`);onUI()}
function spawnZ(at,init){const L=hum.find(h=>h.sol&&h.hp>0)||{x:WS/2,y:WS/2};let x,y;
  if(at){x=at.x+(R()-.5)*90;y=at.y+(R()-.5)*90}else{const a=R()*TAU,d=init?340+R()*800:420+R()*300;x=L.x+Math.cos(a)*d;y=L.y+Math.sin(a)*d}
  x=clamp(x,10,WS-10);y=clamp(y,10,WS-10);const q=R();const k=q<M.brute?'brute':q<M.brute+M.run?'run':'walk';const d=ZT[k];
  zs.push({k,x,y,hp:d.hp,vx:0,vy:0,tgt:null,ag:at?1:0,t:R()*9,ph:R()*TAU,hot:.55+R()*.15})}
// ============ 射撃 ============
function fire(){if(state!=='play')return;const w=WEP[wsel];
  if(wsel===0){if(over>0||rl[0]>0)return;rl[0]=1/w.rate;heat+=heatPer();if(heat>=1){heat=1;over=2.4;sfx.heat();say('25mm 過熱')}sfx.g25()}
  else if(wsel===1){if(rl[1]>0)return;if(clip<=0)return;rl[1]=1/w.rate;clip--;sfx.g40();if(clip<=0){rl[1]=WEP[1].rl;sfx.reload()}}
  else{if(rl[2]>0)return;rl[2]=rlTime();sfx.g105();shake=Math.max(shake,3)}
  const a=R()*TAU,d=Math.sqrt(R())*w.spr;shells.push({x:aimW.x+Math.cos(a)*d,y:aimW.y+Math.sin(a)*d,t:w.fl*(.95+R()*.1),w:wsel})}
function impact(s){const w=WEP[s.w];const d=Math.hypot(s.x-cam.x,s.y-cam.y);sfx.imp(s.w,d);
  for(const z of zs){if(z.hp<=0)continue;const dd=Math.hypot(z.x-s.x,z.y-s.y);if(dd<w.r+ZT[z.k].r){z.hp-=w.dmg*(1-.5*dd/(w.r+8));if(z.hp<=0)killZ(z,s.w);else{z.ag=1}}}
  for(const h of hum){if(h.hp<=0)continue;const dd=Math.hypot(h.x-s.x,h.y-s.y);if(dd<w.r*.9){const dm=w.dmg*(1-dd/w.r)*(h.sol?.6:1);h.hp-=dm;if(h.hp<=0)humDown(h,true);else sfx.hurt()}}
  fx.push({k:'boom',x:s.x,y:s.y,r:w.r,t:0,life:s.w===2?1.2:s.w===1?.6:.25});
  scorch.push({x:s.x,y:s.y,r:w.r*(s.w===0?.5:.8),t:0,life:s.w===2?40:s.w===1?22:8});if(scorch.length>140)scorch.shift();
  const n=s.w===2?40:s.w===1?14:4;for(let i=0;i<n;i++){const a=R()*TAU,v=(20+R()*80)*(s.w+1)*.7;fx.push({k:'deb',x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.5+R()*.8})}
  if(s.w===2){flash=.5;shake=Math.max(shake,10)}else if(s.w===1)shake=Math.max(shake,3)}
function killZ(z,w){z.hp=0;mk++;totK++;money+=ZT[z.k].rew;corpses.push({x:z.x,y:z.y,t:0,r:ZT[z.k].r,ph:z.ph})}
function humDown(h,ff){if(h.dead)return;h.dead=1;h.hp=0;sfx.down();corpses.push({x:h.x,y:h.y,t:0,r:5,hum:1});if(h.sol)say(ff?`${h.name}がやられた！ 誤射だ、夜鷹！`:`${h.name}が倒れた！`,'w');else say(ff?'民間人に誤射！':'民間人がやられた','w');onUI();
  if(!hum.some(x=>x.sol&&x.hp>0))lose()}
function lose(){if(state!=='play')return;state='end';sfx.lose();engine(false);onEnd(false)}
// ============ 進行 ============
function leader(){return hum.find(h=>h.sol&&h.hp>0)}
function gameTick(dt){if(state!=='play')return;T+=dt;rot+=dt*.035;
  // 武器
  for(let i=0;i<3;i++)if(rl[i]>0){rl[i]-=dt;if(rl[i]<=0){if(i===1&&clip<=0){clip=clipMax();sfx.ready()}if(i===2)sfx.ready()}}
  if(over>0){over-=dt;if(over<=0)heat=.3}else heat=Math.max(0,heat-dt*(fireHeld&&wsel===0?.16:.42));
  if(fireHeld)fire();
  for(const s of shells){s.t-=dt;if(s.t<=0){s.done=1;impact(s)}}shells=shells.filter(s=>!s.done);
  stepSquad(dt);stepZ(dt);
  // 湧き
  const alive=zs.length;spawnAcc+=dt*M.rate*1.6;while(spawnAcc>=1){spawnAcc--;if(alive<M.pop*1.8)spawnZ(null)}
  if(M.horde){hordeT-=dt;if(hordeT<=0){hordeT=M.horde*(.8+R()*.4);const L=leader();if(L){const a=R()*TAU;const at={x:L.x+Math.cos(a)*480,y:L.y+Math.sin(a)*480};const n=24+mi*6;for(let i=0;i<n;i++)spawnZ(at);
    const dir=['東','南東','南','南西','西','北西','北','北東'][((Math.round((a-rot+Math.PI/2)/(Math.PI/4))%8)+8)%8];say(`群れが来る！ ${dir}から ${n}体以上`,'w');ffWarn=0}}}
  for(const f of fx){f.t+=dt;if(f.k==='deb'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92}}fx=fx.filter(f=>f.t<f.life);
  for(const s of scorch)s.t+=dt;scorch=scorch.filter(s=>s.t<s.life);for(const c of corpses)c.t+=dt;corpses=corpses.filter(c=>c.t<30);if(corpses.length>300)corpses.splice(0,corpses.length-300);
  for(const t of tracers)t.t+=dt;tracers=tracers.filter(t=>t.t<.08);for(const m of msgs)m.t+=dt;msgs=msgs.filter(m=>m.t<7);
  shake*=Math.exp(-dt*8);flash=Math.max(0,flash-dt*1.4);
  // 照準内の味方
  const w=WEP[wsel];ffWarn=hum.some(h=>h.hp>0&&Math.hypot(h.x-aimW.x,h.y-aimW.y)<w.r*.95)?1:0}
function stepSquad(dt){const L=leader();if(!L)return;const sol=hum.filter(h=>h.hp>0);
  // 近くの屍の数
  let near=0;for(const z of zs)if(z.hp>0&&Math.abs(z.x-L.x)<70&&Math.abs(z.y-L.y)<70)near++;
  if(up.medic)for(const h of sol)if(h.sol)h.hp=Math.min(h.max,h.hp+dt*1.2*up.medic);
  if(phase==='move'){const wp=route[wpi];const dx=wp.x-L.x,dy=wp.y-L.y,d=Math.hypot(dx,dy);const spd=near>3?0:near>0?14:26;
    if(d<4){if(wp.k==='obj'){phase='rescue';hold=9;say('建物に着いた。生存者を探す、援護を頼む')}else if(wp.k==='lz'){phase='lz';hold=22;heliT=22;say('回収地点に着いた。ヘリが来るまで持たせてくれ');sfx.heli()}else wpi++}
    else{L.x+=dx/d*spd*dt;L.y+=dy/d*spd*dt;L.dir=Math.atan2(dy,dx)}}
  else if(phase==='rescue'){hold-=dt;if(hold<=0){const o=objs.find(o=>!o.done);if(o)o.done=true;const n=2+(R()*3|0);for(let i=0;i<n;i++)hum.push({x:L.x+(R()-.5)*30,y:L.y+(R()-.5)*30,hp:45,max:45,sol:0,cd:0,id:hum.length,off:{x:(R()-.5)*30,y:(R()-.5)*30}});
      say(`生存者${n}人を確保。次へ向かう`);phase='move';wpi++;onUI()}}
  else if(phase==='lz'){hold-=dt;heliT=hold;if(hold<=0){win()}}
  // 隊列と射撃
  for(const h of hum){if(h.hp<=0||h===L)continue;const tx=L.x+h.off.x,ty=L.y+h.off.y,dx=tx-h.x,dy=ty-h.y,d=Math.hypot(dx,dy);if(d>2){const sp=Math.min(d*3,40);h.x+=dx/d*sp*dt;h.y+=dy/d*sp*dt}}
  for(const h of hum){if(h.hp<=0||!h.sol)continue;h.cd-=dt;if(h.cd>0)continue;let best=null,bd=115;for(const z of zs){if(z.hp<=0)continue;const d=Math.abs(z.x-h.x)+Math.abs(z.y-h.y);if(d<bd){bd=d;best=z}}
    if(best){h.cd=.32+R()*.15;best.hp-=8;best.ag=1;tracers.push({x:h.x,y:h.y,x2:best.x,y2:best.y,t:0});sfx.rifle(Math.hypot(h.x-cam.x,h.y-cam.y));if(best.hp<=0)killZ(best,9)}else h.cd=.2}}
function stepZ(dt){const hs=hum.filter(h=>h.hp>0);if(!hs.length)return;
  for(const z of zs){if(z.hp<=0)continue;const d=ZT[z.k];z.t+=dt;
    if(!z.tgt||z.tgt.hp<=0||(z.t*3|0)%7===0){let best=null,bd=z.ag?1e9:d.ag;for(const h of hs){const dd=Math.abs(h.x-z.x)+Math.abs(h.y-z.y);if(dd<bd){bd=dd;best=h}}z.tgt=best}
    let vx,vy,sp;if(z.tgt){const dx=z.tgt.x-z.x,dy=z.tgt.y-z.y,dd=Math.hypot(dx,dy)||1;if(dd<7){if(z.tgt.dead){z.tgt=null;continue}z.tgt.hp-=d.dps*dt;if(z.tgt.hp<=0)humDown(z.tgt,false);else if(R()<dt*2)sfx.hurt();continue}vx=dx/dd;vy=dy/dd;sp=d.spd}
    else{vx=Math.cos(z.ph+z.t*.2);vy=Math.sin(z.ph+z.t*.2);sp=d.spd*.35}
    z.x+=vx*sp*dt+Math.sin(z.t*2+z.ph)*2*dt;z.y+=vy*sp*dt+Math.cos(z.t*1.7+z.ph)*2*dt}
  zs=zs.filter(z=>z.hp>0)}
function win(){if(state!=='play')return;state='won';const civ=hum.filter(h=>!h.sol&&h.hp>0).length,sol=hum.filter(h=>h.sol&&h.hp>0).length;mc=civ;totC+=civ;cleared++;
  const bonus=60+mi*20+civ*25+sol*15;money+=bonus;sfx.win();engine(false);onWin({civ,sol,bonus})}
