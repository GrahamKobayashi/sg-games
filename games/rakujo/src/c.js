// ============ 定義 ============
const COLS=7,ACT=.13;
// セル: 0空 1木 2石 3鉄 4岩 5樽
const EK={
  ashi:{n:'足軽',spd:.62},
  nezumi:{n:'鼠',spd:.3},
  tate:{n:'盾足軽',spd:.8},
  yumi:{n:'弓足軽',spd:1.5},
};
const MAKI=[{id:'hammer',n:'鉄槌',d:'八回、鉄も石も一撃'},{id:'water',n:'水遁',d:'火を押し戻した'},{id:'idaten',n:'韋駄天',d:'しばらく素早く動ける'}];
// ============ 状態 ============
let state='title',T=0,seed=1,daily=false,dayNo=0;
let rows=new Map(),items=new Map(),enemies=[],rocks=[],barrels=[],arrows=[],parts=[],floats=[];
let pl,fireY=-5,camY=-3,grace=0,coins=0,killsN=0,combo=0,bestCombo=0,maxFloor=0,shake=0,banner={t:'',s:'',a:0},hammer=0,idaten=0,deathBy='';
let onUI=()=>{},onEnd=()=>{};
const key=(x,y)=>x+','+y;
const floorOf=y=>Math.max(0,Math.floor(y/2));
function row(r){let a=rows.get(r);if(!a){a=gen(r);rows.set(r,a)}return a}
function cell(x,y){if(x<0||x>=COLS)return{t:3,hp:99,wall:1};if(y<0)return{t:0};return row(y)[x]}
const solid=(x,y)=>cell(x,y).t>0;
function gen(r){const rr=rng(seed*7919+r*104729+13),a=[];const f=floorOf(r);
  if(r<=0){for(let c=0;c<COLS;c++)a.push({t:0,hp:0});return a}
  if(r%2===1){let iron=0;
    for(let c=0;c<COLS;c++){const k=rr();let t=1;
      const pg=r<4?.1:.07,pb=r>6?.04:0,pi=r<4?0:Math.min(.16,.03+f*.0025),ps=Math.min(.6,.22+f*.008);
      if(k<pg)t=0;else if(k<pg+pb)t=5;else if(k<pg+pb+pi&&iron<2)t=3,iron++;else if(k<pg+pb+pi+ps)t=2;
      a.push({t,hp:t===2?2:t===4?2:1})}
    if(a.every(c=>c.t===3||c.t===0)&&a.every(c=>c.t===3))a[3]={t:1,hp:1};
  }else{for(let c=0;c<COLS;c++)a.push({t:0,hp:0});
    if(r>=4){if(rr()<.16){const c=rr()*COLS|0;a[c]={t:4,hp:2}}if(rr()<.1){const c=rr()*COLS|0;if(!a[c].t)a[c]={t:1,hp:1}}
      // 敵
      let n=0;const p1=Math.min(.85,.45+f*.006),p2=Math.min(.6,.1+f*.006),p3=f>25?Math.min(.4,(f-25)*.01):0;if(rr()<p1)n++;if(rr()<p2)n++;if(rr()<p3)n++;
      const used=new Set();for(let i=0;i<n;i++){let x=rr()*COLS|0,g=0;while((used.has(x)||a[x].t)&&g++<10)x=rr()*COLS|0;if(used.has(x)||a[x].t)continue;used.add(x);
        const w=[['ashi',3],['nezumi',f>2?2:0],['tate',f>=8?2+f*.03:0],['yumi',f>=12?1.5+f*.02:0]];let tot=w.reduce((s,v)=>s+v[1],0),q=rr()*tot,k='ashi';for(const [id,v] of w){q-=v;if(q<0){k=id;break}}
        enemies.push({k,x,y:r,ax:x,ay:r,dir:rr()<.5?-1:1,mt:EK[k].spd*(.5+rr()),ft:0,sh:2+rr()*2,warn:0,hitT:0,t:rr()*9})}
      // 品
      const fx=rr()*COLS|0;if(!a[fx].t&&!used.has(fx)){const q=rr();if(q<.05)items.set(key(fx,r),'maki');else if(q<.11)items.set(key(fx,r),'onigiri');else if(q<.62)items.set(key(fx,r),'koban')}}
    else if(r===2){items.set(key(1,2),'koban');items.set(key(5,2),'koban')}}
  return a}
function newRun(d){daily=d;dayNo=today();seed=d?dayNo:(R()*1e9|0);state='play';T=0;
  rows=new Map();items=new Map();enemies=[];rocks=[];barrels=[];arrows=[];parts=[];floats=[];
  pl={x:3,y:0,ax:3,ay:0,face:1,hp:3,inv:0,act:0,ft:0,buf:null,sw:0,swd:0,land:0,air:false,hurtT:0};
  fireY=-5;camY=-4;grace=2.2;coins=0;killsN=0;combo=0;bestCombo=0;maxFloor=0;hammer=0;idaten=0;deathBy='';
  for(let r=0;r<16;r++)row(r);ban('天守 最上階','火が回る前に、床を割って下へ',2.2);onUI()}
// ============ 行動 ============
function enemyAt(x,y){for(const e of enemies)if(!e.dead&&e.x===x&&e.y===y)return e;return null}
function input(d){if(state!=='play')return;pl.buf=d}
function act(d){const dx=d==='L'?-1:d==='R'?1:0,dy=d==='D'?1:0;if(dx)pl.face=dx;const tx=pl.x+dx,ty=pl.y+dy;pl.sw=.16;pl.swd=d;
  if(tx<0||tx>=COLS){sfx.clang();addSpark(pl.x+dx*.5,pl.y+.5,'#ccc');return}
  const e=enemyAt(tx,ty);
  if(e){if(e.k==='tate'&&dy===0&&e.dir===-dx){sfx.clang();addSpark(tx-dx*.4,ty+.5,'#fff');e.hitT=.15;return}killEnemy(e,'hit');return}
  const c=cell(tx,ty);
  if(c.t){hitCell(tx,ty,c);return}
  if(dy===0){pl.x=tx;sfx.step();pickup()}}
function hitCell(x,y,c){const pw=hammer>0;if(pw&&c.t!==5){hammer--;if(!hammer)pw2('')}
  if(c.t===3&&!pw){sfx.clang();addSpark(x+.5,y+.5,'#ddd');shake=Math.max(shake,2);return}
  if(c.t===5){if(!c.lit){c.lit=1;barrels.push({x,y,t:1.1});sfx.fuse()}return}
  c.hp-=pw?99:1;if(c.hp>0){sfx.crack();debris(x,y,c.t,4);return}
  const t=c.t;c.t=0;sfx.smash(t);debris(x,y,t,12);shake=Math.max(shake,t===4?5:2.5);
  if(t===1&&R()<.06)items.set(key(x,y),'koban')}
function debris(x,y,t,n){const col=t===1?'#8a5a2c':t===2?'#8a8580':t===3?'#444':t===4?'#6a625a':'#a02a1a';for(let i=0;i<n;i++)parts.push({x:x+.5+(R()-.5)*.8,y:y+.5+(R()-.5)*.6,vx:(R()-.5)*5,vy:-R()*5-1,t:0,life:.7+R()*.5,c:col,s:.06+R()*.08,g:18})}
function addSpark(x,y,c){for(let i=0;i<6;i++)parts.push({x,y,vx:(R()-.5)*8,vy:(R()-.5)*8,t:0,life:.25,c,s:.04,g:0,glow:1})}
function killEnemy(e,how){e.dead=1;killsN++;sfx.hitE();for(let i=0;i<10;i++)parts.push({x:e.x+.5,y:e.y+.5,vx:(R()-.5)*6,vy:-R()*6,t:0,life:.6,c:'#c8b090',s:.07,g:16});
  if(how==='stomp'){combo++;bestCombo=Math.max(bestCombo,combo);sfx.stomp(combo);const g=combo>=2?combo:0;if(g){coins+=g;floats.push({x:e.x+.5,y:e.y,s:`連鎖${combo} +${g}`,t:0,c:'#ffd860'})}}
  else if(how==='hit'&&R()<.3)items.set(key(e.x,e.y),'koban');
  corpse(e);onUI()}
let corpses=[];function corpse(e){corpses.push({k:e.k,x:e.x,y:e.y,t:0,dir:e.dir})}
function pickup(){const k=key(pl.x,pl.y),it=items.get(k);if(!it)return;items.delete(k);
  if(it==='koban'){coins++;sfx.coin();floats.push({x:pl.x+.5,y:pl.y,s:'+1',t:0,c:'#ffd860'})}
  else if(it==='onigiri'){if(pl.hp<3){pl.hp++;sfx.heal();floats.push({x:pl.x+.5,y:pl.y,s:'♥',t:0,c:'#ff7a6a'})}else{coins+=3;sfx.coin();floats.push({x:pl.x+.5,y:pl.y,s:'+3',t:0,c:'#ffd860'})}}
  else if(it==='maki'){const m=MAKI[R()*MAKI.length|0];sfx.scroll();if(m.id==='hammer'){hammer=8;pw2('鉄槌 ×8')}if(m.id==='water'){fireY-=7;for(let i=0;i<30;i++)parts.push({x:R()*COLS,y:pl.y-2-R()*3,vx:(R()-.5)*2,vy:-3-R()*4,t:0,life:.8,c:'#7fd0ff',s:.08,g:-2})}if(m.id==='idaten')idaten=7;ban(m.n,m.d,1.4)}
  onUI()}
let pw2=()=>{};
function hurt(by){if(pl.inv>0||state!=='play')return;pl.hp--;pl.inv=1.3;pl.hurtT=.3;sfx.hurt();shake=8;combo=0;onUI();if(pl.hp<=0)die(by)}
function die(by){if(state!=='play')return;state='end';deathBy=by;sfx.die();onEnd()}
function ban(t,s,a=2){banner={t,s,a}}
// ============ 進行 ============
function tick(dt){if(state==='title'){T+=dt;return}
  stepParts(dt);if(state!=='play')return;T+=dt;
  pl.act-=dt;pl.inv-=dt;pl.sw-=dt;pl.land-=dt;pl.hurtT-=dt;if(idaten>0)idaten-=dt;
  // 重力
  const below=pl.y+1;const sup=solid(pl.x,below);const eb=enemyAt(pl.x,below);
  if(!sup){pl.air=true;pl.ft+=dt;if(pl.ft>=.055){pl.ft=0;if(eb){killEnemy(eb,'stomp');}else{pl.y++;pickup();const f=floorOf(pl.y);if(f>maxFloor){maxFloor=f;sfx.floor(f);if(f%10===0)ban(`${f}階`,f%50===0?'まだ下がある':'',1.2);onUI()}}}}
  else{if(pl.air){pl.air=false;pl.land=.12;sfx.land();if(!eb)combo=0}pl.ft=0;
    if(pl.buf&&pl.act<=0){const d=pl.buf;pl.buf=null;pl.act=idaten>0?ACT*.55:ACT;act(d)}}
  if(pl.air&&pl.buf==='L'||pl.air&&pl.buf==='R'){/* 空中では横移動を受け付けない */}
  pl.ax=lerp(pl.ax,pl.x,1-Math.exp(-dt*28));pl.ay=lerp(pl.ay,pl.y,1-Math.exp(-dt*30));
  // 生成
  for(let r=pl.y;r<pl.y+16;r++)row(r);
  stepEnemies(dt);stepRocks(dt);stepBarrels(dt);stepArrows(dt);
  // 火
  if(grace>0)grace-=dt;else{const gap=pl.y-fireY;let sp=1.1+Math.min(2.6,maxFloor*.014);if(gap>7)sp*=1+(gap-7)*.35;fireY+=sp*dt}
  if(fireY>pl.y+.15)die('fire');
  if(pl.y-fireY<3&&R()<dt*1.2)sfx.roar();
  for(const e of enemies)if(!e.dead&&e.y<fireY-.2)e.dead=1;
  enemies=enemies.filter(e=>!e.dead&&e.y>pl.y-30);
  // 古い行を捨てる
  if(rows.size>80){for(const k of rows.keys())if(k<pl.y-30)rows.delete(k)}
  camY=lerp(camY,pl.ay-VIEW*.36,1-Math.exp(-dt*6))}
function stepEnemies(dt){for(const e of enemies){if(e.dead)continue;e.t+=dt;e.hitT-=dt;e.ax=lerp(e.ax,e.x,1-Math.exp(-dt*18));e.ay=lerp(e.ay,e.y,1-Math.exp(-dt*24));
  if(e.y>pl.y+14)continue;
  // 落下
  if(!solid(e.x,e.y+1)&&!enemyAt(e.x,e.y+1)){e.ft+=dt;if(e.ft>=.07){e.ft=0;if(pl.x===e.x&&pl.y===e.y+1){killEnemy(e,'crush');continue}e.y++}continue}e.ft=0;
  if(e.k==='yumi'){if(e.y===pl.y&&Math.abs(pl.x-e.x)<=6){e.dir=Math.sign(pl.x-e.x)||e.dir;let clear=true;for(let x=e.x+e.dir;x!==pl.x;x+=e.dir)if(solid(x,e.y))clear=false;
      if(clear){e.sh-=dt;if(e.sh<.5&&e.warn<=0)e.warn=.5;if(e.sh<=0){e.sh=2.4;arrows.push({x:e.x+.5+e.dir*.4,y:e.y,dir:e.dir});sfx.arrow()}}}
    e.warn-=dt}
  e.mt-=dt;if(e.mt>0)continue;e.mt=EK[e.k].spd;const nx=e.x+e.dir;
  if(nx<0||nx>=COLS||solid(nx,e.y)||enemyAt(nx,e.y)||(e.k!=='nezumi'&&!solid(nx,e.y+1)&&!enemyAt(nx,e.y+1))){e.dir=-e.dir;continue}
  if(pl.x===nx&&pl.y===e.y){if(!e.wind){e.wind=1;e.mt=.42;continue}e.wind=0;hurt(e.k);e.dir=-e.dir;continue}e.wind=0;
  if(e.k==='yumi'&&R()<.6)continue;
  e.x=nx}}
function stepRocks(dt){// 支えを失った岩
  for(let r=Math.floor(camY)-2;r<pl.y+14;r++){const a=rows.get(r);if(!a)continue;for(let x=0;x<COLS;x++){const c=a[x];if(c.t===4&&!solid(x,r+1)){c.wob=(c.wob||0)+dt;if(c.wob>.45){a[x]={t:0,hp:0};rocks.push({x,y:r,ay:r,ft:0})}}else if(c.t===4)c.wob=0}}
  for(const k of rocks){k.ft+=dt;k.ay=lerp(k.ay,k.y,1-Math.exp(-dt*30));if(k.ft<.075)continue;k.ft=0;
    const e=enemyAt(k.x,k.y+1);if(e){killEnemy(e,'rock');coins+=2;floats.push({x:k.x+.5,y:k.y,s:'岩落とし +2',t:0,c:'#ffd860'})}
    if(pl.x===k.x&&pl.y===k.y+1){hurt('rock');k.done=1;debris(k.x,k.y,4,14);continue}
    if(solid(k.x,k.y+1)){k.done=1;const a=row(k.y);a[k.x]={t:4,hp:2};sfx.rock();shake=Math.max(shake,5);continue}k.y++}
  rocks=rocks.filter(k=>!k.done)}
function stepBarrels(dt){for(const b of barrels){b.t-=dt;if(R()<dt*20)parts.push({x:b.x+.5,y:b.y+.1,vx:(R()-.5)*2,vy:-2-R()*2,t:0,life:.3,c:'#ffd070',s:.03,g:0,glow:1});if(b.t<=0){b.done=1;explode(b.x,b.y)}}barrels=barrels.filter(b=>!b.done)}
function explode(x,y){sfx.boom();shake=12;const c0=cell(x,y);if(!c0.wall){c0.t=0}
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const cx=x+dx,cy=y+dy;if(cx<0||cx>=COLS||cy<0)continue;const c=cell(cx,cy);if(c.t===5&&!c.lit){c.lit=1;barrels.push({x:cx,y:cy,t:.18})}else if(c.t&&c.t!==3&&c.t!==5){c.t=0}
    const e=enemyAt(cx,cy);if(e){killEnemy(e,'boom');coins+=1}if(pl.x===cx&&pl.y===cy)hurt('boom')}
  for(let i=0;i<40;i++){const a=R()*TAU,v=2+R()*7;parts.push({x:x+.5,y:y+.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.4+R()*.5,c:R()<.5?'#ffb040':'#ff5a1f',s:.08+R()*.1,g:4,glow:1})}
  for(let i=0;i<10;i++)parts.push({x:x+.5+(R()-.5)*2,y:y+.5+(R()-.5)*2,vx:(R()-.5),vy:-1-R(),t:0,life:1.4,c:'#2a2220',s:.35+R()*.3,g:-.5,smoke:1})}
function stepArrows(dt){for(const a of arrows){a.x+=a.dir*7*dt;const cx=Math.floor(a.x);if(cx<0||cx>=COLS||solid(cx,a.y)){a.done=1;addSpark(a.x,a.y+.5,'#cba');continue}
  if(cx===pl.x&&a.y===pl.y){a.done=1;hurt('arrow')}}arrows=arrows.filter(a=>!a.done)}
function stepParts(dt){for(const p of parts){p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.t<p.life);if(parts.length>500)parts.splice(0,parts.length-500);
  for(const f of floats)f.t+=dt;floats=floats.filter(f=>f.t<1.1);for(const c of corpses)c.t+=dt;corpses=corpses.filter(c=>c.t<.6);banner.a-=dt*.6;shake*=Math.exp(-dt*10)}
