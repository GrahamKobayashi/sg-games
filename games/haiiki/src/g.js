/* ================= 保存 ================= */
const SAVEK='haiiki_save_v1';let SV=null;
const STASH_H=[0,14,20,28],SEC_SZ=[[2,2],[3,2],[3,3]];
function newSave(){
  IUID=1;const k=mkKit();
  k.wpn=mkItem('smg9');k.wpn.at='a9';k.wpn.ammo=30;k.side=mkItem('p9');k.side.at='a9';k.side.ammo=12;k.arm=mkItem('arm1');setBag(k,mkItem('bag1'));
  gAdd(k.pock,mkItem('band'));gAdd(k.pock,mkItem('band'));gAdd(k.pock,mkItem('ifak'));gAdd(k.pock,mkItem('a9',60));
  gAdd(k.bagG,mkItem('a9',60));
  const st=mkGrid(10,STASH_H[1]);
  for(const [id,n] of[['sg12'],['a12',20],['a12',20],['a9',60],['kit'],['frag'],['smk'],['band'],['band'],['cash',5],['flare']]){const it=mkItem(id,n);if(id==='sg12'){it.at='a12';it.ammo=6}gAdd(st,it)}
  return{v:1,money:45000,stash:st,kit:k,hide:{stash:1,med:0,sec:0,work:0,intel:0},sales:0,q:{i:0,p:0},stats:{raids:0,out:0,dead:0,mia:0,kills:0,best:0,earned:0},inRaid:false,th:'rand',seen:{}}}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVEK)||'null');if(!s||s.v!==1)return null;IUID=s.iuid||1e6;
  // 襲撃の途中で閉じたら、戦死として扱う
  if(s.inRaid){s.inRaid=false;if(!s.scavRun){const sec=s.kit.sec;s.kit=mkKit();s.kit.sec=sec;s.stats.dead++;s.lostNote=true}s.scavRun=false}
  // 保存すると背嚢と「背嚢の中」が別々の物として戻るので、つなぎ直す（実際に使われていた側＝bagGを正とする）
  if(s.kit.bag){if(s.kit.bagG)s.kit.bag.g=s.kit.bagG;else s.kit.bagG=s.kit.bag.g||(s.kit.bag.g=mkGrid(IT[s.kit.bag.id].gw,IT[s.kit.bag.id].gh))}else s.kit.bagG=null;
  return s}catch(e){return null}}
function writeSave(){if(!SV)return;SV.iuid=IUID;try{localStorage.setItem(SAVEK,JSON.stringify(SV))}catch(e){}}
const yen=n=>'¥'+Math.round(n).toLocaleString('ja-JP');

/* ================= 商人・依頼・隠れ家 ================= */
const SHOP=[
  ['p9',0],['smg9',0],['sg12',0],['a9',0,60],['a12',0,20],['arm1',0],['arm2',0],['hlm2',0],['bag1',0],['bag2',0],['band',0],['ifak',0],['kit',0],['frag',0],['smk',0],['cash',0,5],['flare',0],
  ['ar56',1],['a56',1,60],['a9p',1,60],['a12s',1,20],['arm3',1],['hlm3',1],['bag3',1],['surg',1],['stim',1],
  ['br77',2],['dmr77',2],['a77',2,40],['a56p',2,60],['a77p',2,40],['arm4',2],['hlm4',2]];
const TRUST=[0,150000,600000];
function trustLv(){return SV.sales>=TRUST[2]?2:SV.sales>=TRUST[1]?1:0}
function buyPrice(id,n){const d=IT[id];return Math.round(d.v*(d.st?(n||1):1)*(d.c==='cash'?1:1.05))}
function sellPrice(it){const d=IT[it.id];return Math.round(itemValue(it)*(d.c==='loot'?.62:d.c==='cash'?1:.5))}
const QUESTS=[
  {n:'初潜り',tx:'灰域から生きて脱出する。',k:'out',need:1,rw:15000,ri:[['band'],['band']]},
  {n:'部品集め',tx:'ボルトを3つ納品する。',k:'give',id:'bolt',need:3,rw:20000,ri:[['ifak']]},
  {n:'掃除',tx:'漁りを5人倒す。',k:'kill',f:'scav',need:5,rw:28000,ri:[['a9p',60]]},
  {n:'配電盤',tx:'配電盤を入れる（港町の工場か、沈み谷の変電所）。',k:'power',need:1,rw:30000,ri:[['stim']]},
  {n:'灯台守',tx:'信号弾を使って脱出する（港町の灯台の崖下か、沈み谷の管理所のヘリ）。',k:'exit',id:'5',need:1,rw:40000,ri:[['flare']]},
  {n:'医薬品',tx:'薬瓶を3つ納品する。',k:'give',id:'pill',need:3,rw:45000,ri:[['surg']]},
  {n:'同業者',tx:'潜りを3人倒す。',k:'kill',f:'rival',need:3,rw:70000,ri:[['a56p',60]]},
  {n:'番人狩り',tx:'保税倉庫の番人「錆鬼」を倒す。',k:'kill',f:'boss',need:1,rw:150000,ri:[['arm4']]},
  {n:'基板',tx:'演算基板を1つ納品する。',k:'give',id:'gpu',need:1,rw:120000,ri:[['a77p',40]]},
  {n:'大物',tx:'1回の潜りで ¥300,000 以上の品を持ち帰る。',k:'haul',need:300000,rw:200000,ri:[['bag3']]}
];
const HIDE={
  stash:{n:'倉庫',ic:'倉',tx:['','広さ 10×14','広さ 10×20','広さ 10×28'],cost:[null,null,{m:60000,it:[['bolt',4],['tape',3]]},{m:200000,it:[['tool',1],['motor',2],['wire',4]]}]},
  med:{n:'医務室',ic:'医',tx:['なし','体力の上限 +10','体力の上限 +20'],cost:[null,{m:40000,it:[['pill',2],['syr',2]]},{m:120000,it:[['cell',1],['filter',2]]}]},
  sec:{n:'隠し袋',ic:'袋',tx:['広さ 2×2','広さ 3×2','広さ 3×3'],cost:[null,{m:50000,it:[['tape',4],['wire',2]]},{m:180000,it:[['ring',2],['watch',1]]}]},
  work:{n:'工房',ic:'工',tx:['なし','潜るたびに ¥8,000','潜るたびに ¥20,000と部品'],cost:[null,{m:50000,it:[['bolt',5],['fuse',2]]},{m:150000,it:[['motor',2],['hdd',1]]}]},
  intel:{n:'情報網',ic:'網',tx:['なし','小地図に入れ物が出る','番人の居場所と金庫が出る'],cost:[null,{m:30000,it:[['radio',1],['batt',4]]},{m:100000,it:[['usb',2],['chip',1]]}]}
};
function stashCount(id){return gCount(SV.stash,id)}
function stashTake(id,n){let got=0;const g=SV.stash;for(let i=g.items.length-1;i>=0&&got<n;i--){const e=g.items[i];if(e.it.id!==id)continue;const d=IT[id];const t=d.st?Math.min(e.it.n,n-got):1;got+=t;if(d.st){e.it.n-=t;if(e.it.n<=0)g.items.splice(i,1)}else g.items.splice(i,1)}return got}
function canPay(c){if(SV.money<c.m)return false;for(const[id,n]of c.it)if(stashCount(id)<n)return false;return true}
function questProg(){const q=QUESTS[SV.q.i];if(!q)return null;if(q.k==='give')return Math.min(q.need,stashCount(q.id));return SV.q.p}
function questEvent(k,a){const q=QUESTS[SV.q.i];if(!q||q.k!==k)return;
  if(k==='kill'&&q.f!==a)return;if(k==='exit'&&q.id!==a)return;if(k==='haul'){SV.q.p=Math.max(SV.q.p,a);return}SV.q.p++}

/* ================= 持ち物の画面 ================= */
const INV={sel:null,other:null,drag:null,rot:0,ctx:'hub',dirty:true};
function invDirty(){INV.dirty=true}
function cs(){return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cs'))||36}
const CATC={wpn:'#34414f',ammo:'#4f4426',arm:'#33463a',helm:'#33463a',bag:'#47392b',med:'#552c33',thr:'#46462a',cash:'#2c5236',spc:'#53345a',loot:'#36363c'};
const RARC=['#6b6f78','#4f8fd8','#b46cf0','#f0b23a','#ff6a4a'];
function itemHTML(it,w,h){const d=IT[it.id];const c=d.c==='loot'?['#36363c','#2d3b50','#3f2c52','#54401f','#5c2a22'][d.r]:CATC[d.c];
  let sub='';if(d.st)sub=`<u>${it.n}</u>`;else if(d.c==='wpn')sub=`<u>${it.ammo}/${d.g.mag}</u>`;else if(d.dur)sub=`<u>${Math.round(it.dur)}/${d.dur}</u>`;else if(d.uses)sub=`<u>${it.u}/${d.uses}</u>`;
  if(d.c==='bag'&&it.g&&it.g.items.length)sub=`<u>中身あり</u>`;
  const cls=d.cls?`<i>${d.cls}級</i>`:'';
  return`<div class="ic" style="background:${c};border-color:${RARC[d.r]}"><b>${d.s}</b>${cls}${sub}</div>`}
// 入れ物の格子を描く
function gridEl(g,label,key){const s=cs();const el=document.createElement('div');el.className='gwrap';
  el.innerHTML=`<div class="glab">${label}<span>${g.w}×${g.h}</span></div>`;
  const gr=document.createElement('div');gr.className='grid';gr.style.width=g.w*s+'px';gr.style.height=g.h*s+'px';gr._g=g;gr._key=key;
  for(const e of g.items){const[w,h]=isz(e);const d=document.createElement('div');d.className='it'+(INV.sel&&INV.sel.it===e.it?' sel':'');
    d.style.left=e.x*s+'px';d.style.top=e.y*s+'px';d.style.width=w*s+'px';d.style.height=h*s+'px';d.innerHTML=itemHTML(e.it,w,h);d._src={type:'grid',g,e,key};bindItem(d);gr.appendChild(d)}
  el.appendChild(gr);return el}
const SLOTN={wpn:'武器',side:'拳銃',helm:'兜',arm:'防具',bag:'背嚢'};
function slotEl(kit,slot){const s=cs();const el=document.createElement('div');el.className='slot';el._slot={kit,slot};
  const it=kit[slot];el.innerHTML=`<div class="glab">${SLOTN[slot]}</div>`;
  const box=document.createElement('div');box.className='sbox';box._slot={kit,slot};
  if(it){const d=document.createElement('div');d.className='it'+(INV.sel&&INV.sel.it===it?' sel':'');d.innerHTML=itemHTML(it);d._src={type:'slot',kit,slot};bindItem(d);box.appendChild(d)}
  else box.innerHTML='<em>なし</em>';el.appendChild(box);return el}
function kitPanel(kit,title){const p=document.createElement('div');p.className='ipanel';
  p.innerHTML=`<div class="ph">${title}<span class="num">${yen(kitValue(kit))}</span></div>`;
  const sl=document.createElement('div');sl.className='slots';for(const s of['wpn','side','helm','arm','bag'])sl.appendChild(slotEl(kit,s));p.appendChild(sl);
  const gs=document.createElement('div');gs.className='gs';gs.appendChild(gridEl(kit.pock,'懐','pock'));if(kit.bagG)gs.appendChild(gridEl(kit.bagG,'背嚢の中','bag'));if(kit.sec)gs.appendChild(gridEl(kit.sec,'隠し袋（死んでも残る）','sec'));
  p.appendChild(gs);return p}

/* ----- つまむ・動かす ----- */
// ワンボタン: 自分の品は足元へ捨て、足元や入れ物の品は拾う（ホイール押し込み / 品に乗せて X）
function quickDrop(src){if(INV.ctx!=='raid'||!src||!stillThere({it:srcItem(src),src}))return;if(isMine(src))dropItem(src);else quickMove(src);INV.hover=null;renderInv()}
function bindItem(el){
  el.addEventListener('pointerenter',()=>{INV.hover=el});el.addEventListener('pointerleave',()=>{if(INV.hover===el)INV.hover=null});
  el.addEventListener('pointerdown',ev=>{if(ev.button===1){ev.preventDefault();ev.stopPropagation();quickDrop(el._src);return}if(ev.button===2)return;ev.preventDefault();ev.stopPropagation();const r=el.getBoundingClientRect();
    INV.drag={el,src:el._src,sx:ev.clientX,sy:ev.clientY,ox:ev.clientX-r.left,oy:ev.clientY-r.top,on:false,id:ev.pointerId,rot:0};
});
  el.addEventListener('contextmenu',ev=>{ev.preventDefault();quickMove(el._src);renderInv()});
}
addEventListener('pointermove',ev=>{INV.ptr=[ev.clientX,ev.clientY];const D=INV.drag;if(!D||ev.pointerId!==D.id)return;const dx=ev.clientX-D.sx,dy=ev.clientY-D.sy;
  if(!D.on&&Math.hypot(dx,dy)>7){D.on=true;const it=srcItem(D.src),dd=IT[it.id],s=cs();const gh=document.createElement('div');gh.id='ghost';gh.className='it';
    const r0=D.src.type==='grid'?D.src.e.rot:0;D.rot=r0;gh.style.width=(r0?dd.h:dd.w)*s+'px';gh.style.height=(r0?dd.w:dd.h)*s+'px';gh.innerHTML=itemHTML(it);document.body.appendChild(gh);D.gh=gh;
    if(D.src.type==='slot'){D.ox=Math.min(D.ox,s/2);D.oy=Math.min(D.oy,s/2)}}
  if(D.on){ev.preventDefault();D.gh.style.left=(ev.clientX-D.ox)+'px';D.gh.style.top=(ev.clientY-D.oy)+'px';D.lx=ev.clientX;D.ly=ev.clientY;dragHover(ev.clientX,ev.clientY)}},{passive:false});
addEventListener('pointerup',ev=>{const D=INV.drag;if(!D||ev.pointerId!==D.id)return;INV.drag=null;
  if(D.on){D.gh.remove();clearHover();dropAt(D,ev.clientX,ev.clientY)}
  else{const it=srcItem(D.src);const now_=performance.now();if(INV.sel&&INV.sel.it===it&&now_-(INV.selT||0)<420){quickMove(D.src)}else{INV.sel={it,src:D.src};INV.selT=now_;sfx('click')}renderInv()}});
addEventListener('pointercancel',ev=>{const D=INV.drag;if(!D||ev.pointerId!==D.id)return;if(D.gh)D.gh.remove();INV.drag=null;clearHover()});
function srcItem(src){return src.type==='grid'?src.e.it:src.kit[src.slot]}
function targetAt(x,y){const els=document.elementsFromPoint(x,y);for(const el of els){if(el.id==='ghost')continue;if(el._slot)return{type:'slot',...el._slot,el};
  const gr=el.closest&&el.closest('.grid');if(gr&&gr._g)return{type:'grid',g:gr._g,el:gr};if(el.closest&&el.closest('.ipanel.ground'))return{type:'ground',el};if(el.closest&&el.closest('.ipanel.other'))return{type:'other',el}}return null}
function dragCell(D,t){const s=cs(),r=t.el.getBoundingClientRect();const it=srcItem(D.src),d=IT[it.id];const w=D.rot?d.h:d.w,h=D.rot?d.w:d.h;
  return{x:Math.round((D.lx-D.ox-r.left)/s),y:Math.round((D.ly-D.oy-r.top)/s),w,h}}
let hovEl=null;
function clearHover(){if(hovEl){hovEl.remove();hovEl=null}}
function dragHover(x,y){const D=INV.drag;const t=targetAt(x,y);clearHover();if(!t||t.type!=='grid')return;const c=dragCell(D,t),s=cs();const it=srcItem(D.src);
  const ok=canDropGrid(t.g,c.x,c.y,c.w,c.h,D.src,it);hovEl=document.createElement('div');hovEl.className='hov'+(ok?'':' bad');hovEl.style.left=c.x*s+'px';hovEl.style.top=c.y*s+'px';hovEl.style.width=c.w*s+'px';hovEl.style.height=c.h*s+'px';t.el.appendChild(hovEl)}
function canDropGrid(g,x,y,w,h,src,it){if(it.g&&it.g.items.length)return false;if(it.g===g)return false;
  const o=gAt(g,clamp(x,0,g.w-1),clamp(y,0,g.h-1));if(o&&o.it!==it&&o.it.id===it.id&&IT[it.id].st&&o.it.n<IT[it.id].st)return true;
  return gFits(g,x,y,w,h,src.type==='grid'&&src.g===g?src.e:null)}
addEventListener('keydown',e=>{if(e.code==='KeyR'&&INV.drag&&INV.drag.on){const D=INV.drag;D.rot=D.rot?0:1;const it=srcItem(D.src),d=IT[it.id],s=cs();D.gh.style.width=(D.rot?d.h:d.w)*s+'px';D.gh.style.height=(D.rot?d.w:d.h)*s+'px';dragHover(D.lx,D.ly);e.stopPropagation()}},true);
// 取り外し
function detach(src){const it=srcItem(src);if(src.type==='grid')gRemove(src.g,src.e);else{if(src.slot==='bag')setBag(src.kit,null);else src.kit[src.slot]=null}return it}
function attachBack(src,it){if(src.type==='grid'){src.g.items.push(src.e)}else{if(src.slot==='bag')setBag(src.kit,it);else src.kit[src.slot]=it}}
function slotOK(slot,it){const d=IT[it.id];if(slot==='wpn')return d.c==='wpn';if(slot==='side')return d.c==='wpn'&&!!d.side;return d.c===slot}
function dropAt(D,x,y){const t=targetAt(x,y);if(!t)return;const it=srcItem(D.src);
  if(t.type==='grid'){const c=dragCell(D,t);moveToGrid(D.src,t.g,c.x,c.y,D.rot)}
  else if(t.type==='slot'){moveToSlot(D.src,t.kit,t.slot)}
  else if(t.type==='other'&&INV.other){quickMove(D.src,true)}
  else if(t.type==='ground'||(t.type==='other'&&!INV.other)){if(isMine(D.src))dropItem(D.src)}
  afterInvChange();renderInv()}
function moveToGrid(src,g,x,y,rot){const it=srcItem(src),d=IT[it.id];if(it.g&&it.g.items.length){toast('中身を出してから動かす');return false}if(it.g===g)return false;
  if(!tradeOK(src,g))return false;
  const o=gAt(g,clamp(x,0,g.w-1),clamp(y,0,g.h-1));
  if(o&&o.it!==it&&o.it.id===it.id&&d.st){const k=Math.min(d.st-o.it.n,it.n);if(k<=0)return false;o.it.n+=k;it.n-=k;if(it.n<=0)detach(src);sfx('click');return true}
  const w=rot?d.h:d.w,h=rot?d.w:d.h;if(!gFits(g,x,y,w,h,src.type==='grid'&&src.g===g?src.e:null))return false;
  detach(src);g.items.push({it,x,y,rot:rot&&d.w!==d.h?1:0});sfx('click');return true}
function moveToSlot(src,kit,slot){const it=srcItem(src);if(!slotOK(slot,it)){toast(SLOTN[slot]+'には付けられない');return false}if(src.type==='slot'&&src.kit===kit&&src.slot===slot)return false;
  if(!tradeOK(src,null))return false;
  const cur=kit[slot];detach(src);
  if(cur){if(slot==='bag'&&cur.g&&cur.g.items.length){attachBack(src,it);toast('今の背嚢の中身を出してから');return false}
    if(slot==='bag')setBag(kit,null);else kit[slot]=null;
    // 入れ替え: 元の場所へ
    let ok=false;if(src.type==='slot'&&slotOK(src.slot,cur)){if(src.slot==='bag')setBag(src.kit,cur);else src.kit[src.slot]=cur;ok=true}
    else if(src.type==='grid'){ok=gAdd(src.g,cur)}
    if(!ok){if(slot==='bag')setBag(kit,cur);else kit[slot]=cur;attachBack(src,it);toast('入れ替える場所がない');return false}}
  if(slot==='bag')setBag(kit,it);else kit[slot]=it;sfx('click');return true}
// 商人の画面では、倉庫からしか売れない（動かせるのは自分の物だけ）
function tradeOK(src,g){return true}
function otherGrids(){if(INV.ctx==='hub')return[SV.stash];if(INV.other)return[INV.other.g];return[]}
function myKit(){return INV.ctx==='hub'?SV.kit:G.player.kit}
function isMine(src){const k=myKit();if(src.type==='slot')return src.kit===k;return kitGrids(k).includes(src.g)}
function quickMove(src,toOther){const it=srcItem(src),d=IT[it.id],k=myKit();
  if(isMine(src)&&!(toOther===false)){
    const og=otherGrids();if(!og.length){if(INV.ctx==='raid')dropItem(src);return}
    if(it.g&&it.g.items.length){toast('中身を出してから');return}
    for(const g of og){const c=Object.assign({},it);detach(src);if(gAdd(g,it)){sfx('click');afterInvChange();return}attachBack(src,it)}
    toast('入りきらない');return}
  // 相手側 → 自分へ（空いている装備欄を優先）
  for(const s of['wpn','side','helm','arm','bag'])if(!k[s]&&slotOK(s,it)&&(s!=='wpn'||!d.side||k.side)){if(moveToSlot(src,k,s)){afterInvChange();return}}
  detach(src);for(const g of[k.bagG,k.pock,k.sec]){if(!g)continue;if(gAdd(g,it)){sfx('pickup');afterInvChange();return}}
  attachBack(src,it);toast('持ちきれない');}
// 足元の山（置いた物）。なければ作る
function groundPile(create){const P=G.player;if(!P)return null;let best=null,bd=1.6;
  for(const l of G.lootList){if(l.kind!=='drop'||Math.abs((l.y||0)-P.y)>1)continue;const d=Math.hypot(l.x-P.x,l.z-P.z);if(d<bd){bd=d;best=l}}
  if(!best&&create){best={x:P.x,z:P.z,y:P.y,kind:'drop',g:mkGrid(6,3),searched:true};G.lootList.push(best)}return best}
// 下に空きの行を残す（引いて置けるように）
function growPile(L){let used=0;for(const e of L.g.items){const[w,h]=isz(e);used=Math.max(used,e.y+h)}L.g.h=clamp(used+2,3,24)}
function dropItem(src){if(INV.ctx!=='raid')return;const it=srcItem(src);if(it.g&&it.g.items.length){toast('中身を出してから');return}detach(src);
  const L=groundPile(true);let ok=false;while(!ok&&L.g.h<24){ok=gAdd(L.g,it);if(!ok)L.g.h++}growPile(L);sfx('click');afterInvChange()}
function afterInvChange(){INV.sel=null;if(INV.ctx==='raid'&&G.player){const u=G.player;if(u.w.it!==u.kit[u.slot]){equipW(u,u.kit[u.slot]?u.slot:(u.slot==='wpn'?'side':'wpn'))}
  const A=u.kit.arm;}if(SV)writeSave();invDirty()}

/* ----- 選んだ品の説明と操作 ----- */
function infoHTML(it){const d=IT[it.id];let st='';
  if(d.c==='wpn'){const g=d.g;st=`${CAL[g.cal]} ・ 威力${g.dmg}${g.pel>1?'×'+g.pel:''} ・ 連射${g.rof} ・ 装弾${g.mag} ・ 射程${g.rng}m<br>装填中: ${it.at?IT[it.at].n:'なし'} ${it.ammo}発`}
  if(d.cls)st=(d.c==='helm'?'頭を守る ・ ':'胸と腹を守る ・ ')+`${d.cls}級 ・ 耐久 ${Math.round(it.dur)}/${d.dur}${d.spd?' ・ 足 '+Math.round(d.spd*100)+'%':''}`;
  if(d.c==='bag')st=`中の広さ ${d.gw}×${d.gh}`;
  return`<b>${d.n}</b>${d.st?' ×'+it.n:''}<small>${d.d||''}</small><small>${st}</small><span class="num">${yen(itemValue(it))}</span>`}
function infoActions(sel){const it=sel.it,d=IT[it.id],src=sel.src,a=[];const mine=isMine(src);
  if(INV.ctx==='raid'&&mine&&d.c==='med')a.push(['use','使う']);
  if(src.type==='grid'&&['wpn','arm','helm','bag'].includes(d.c)&&mine)a.push(['equip','装備']);
  if(src.type==='slot')a.push(['unequip','外す']);
  if(src.type==='grid'&&d.w!==d.h)a.push(['rot','回す']);
  if(d.st&&it.n>1&&src.type==='grid')a.push(['split','半分に分ける']);
  if(INV.ctx==='shop'&&src.type==='grid'&&src.g===SV.stash)a.push(['sell','売る '+yen(sellPrice(it))]);
  else if(INV.ctx!=='shop')a.push(['move',mine?(otherGrids().length?'向こうへ':'地面に置く'):'取る']);
  if(INV.ctx==='raid'&&mine&&otherGrids().length)a.push(['drop','捨てる']);
  return a.map(([k,n])=>`<button class="btn sm" data-a="${k}">${n}</button>`).join('')}
function doAction(k){const sel=INV.sel;if(!sel)return;const it=sel.it,src=sel.src,d=IT[it.id];
  if(k==='use'){const P=G.player;if(src.type==='grid'&&startUse(P,src.e,src.g)){closeInvMaybe()}}
  if(k==='equip'){const kit=myKit();const slot=d.c==='wpn'?(d.side&&(!kit.side||kit.wpn)?'side':'wpn'):d.c;moveToSlot(src,kit,slot)}
  if(k==='unequip'){const kit=myKit();detach(src);let ok=false;for(const g of(INV.ctx==='hub'?[SV.stash]:[kit.bagG,kit.pock,...otherGrids()]))if(g&&gAdd(g,it)){ok=true;break}if(!ok){attachBack(src,it);toast('入れる場所がない')}else sfx('click')}
  if(k==='rot'){const e=src.e,g=src.g;const w=e.rot?d.w:d.h,h=e.rot?d.h:d.w;if(gFits(g,e.x,e.y,w,h,e))e.rot=e.rot?0:1;else{gRemove(g,e);const r=e.rot;e.rot=r?0:1;let ok=false;for(let y=0;y<=g.h-h&&!ok;y++)for(let x=0;x<=g.w-w&&!ok;x++)if(gFits(g,x,y,w,h)){e.x=x;e.y=y;ok=true}if(!ok)e.rot=r;g.items.push(e)}}
  if(k==='split'){const h=Math.floor(it.n/2);const n2=mkItem(it.id,h);if(gPlace(src.g,n2))it.n-=h;else toast('置く場所がない')}
  if(k==='sell'){const p=sellPrice(it);detach(src);SV.money+=p;SV.sales+=p;sfx('coin');toast('売った '+yen(p))}
  if(k==='move')quickMove(src);
  if(k==='drop')dropItem(src);
  afterInvChange();renderInv()}
function closeInvMaybe(){if(INV.ctx==='raid'&&INV.other===null)closeInv()}

/* ----- 画面の組み立て ----- */
function renderInv(){INV.dirty=false;
  if(INV.ctx==='raid')return renderRaidInv();
  renderHub()}
function infoBar(el){const box=el.querySelector('.info');if(!box)return;if(!INV.sel||!stillThere(INV.sel)){INV.sel=null;box.innerHTML='<div class="hint">品を押すと説明。引いて動かす・2回押すと移す。'+(INV.ctx==='raid'?'品に乗せて X かホイール押し込みで捨てる（足元の品なら拾う）。':'R で回す（引いている間）。')+'</div>';return}
  box.innerHTML=`<div class="desc">${infoHTML(INV.sel.it)}</div><div class="acts">${infoActions(INV.sel)}</div>`;box.querySelectorAll('button').forEach(b=>b.onclick=()=>doAction(b.dataset.a))}
function stillThere(sel){const s=sel.src;if(s.type==='slot')return s.kit[s.slot]===sel.it;return s.g.items.includes(s.e)}
function renderRaidInv(){const el=$('inv');const L=INV.other;const P=G.player;
  const left=el.querySelector('.ileft'),right=el.querySelector('.iright');left.innerHTML='';right.innerHTML='';
  left.appendChild(kitPanel(P.kit,'あなた'));
  const op=document.createElement('div');op.className='ipanel other';
  if(L){op.innerHTML=`<div class="ph">${L.name||LKIND[L.kind].n}<span class="num">${yen(L.g.items.reduce((a,e)=>a+itemValue(e.it),0))}</span></div>`;const gs=document.createElement('div');gs.className='gs';gs.appendChild(gridEl(L.g,L.g.items.length?'中身':'空っぽ','other'));op.appendChild(gs);
    if(L.g.items.length)op.insertAdjacentHTML('beforeend','<button class="btn sm" id="takeAll">全部取る</button>');}
  else op.innerHTML='<div class="ph">近くの物</div><div class="hint">入れ物や遺体の近くで E（調べる）を押すと、ここに中身が出る。</div>';
  right.appendChild(op);
  // 足元（地面に置いた物）
  const gp=groundPile(false);if(!(L&&L===gp)){const gpEl=document.createElement('div');gpEl.className='ipanel ground';
    if(gp&&gp.g.items.length){growPile(gp);gpEl.innerHTML=`<div class="ph">足元<span class="num">${yen(gp.g.items.reduce((a,e)=>a+itemValue(e.it),0))}</span></div>`;const gs=document.createElement('div');gs.className='gs';gs.appendChild(gridEl(gp.g,'地面','ground'));gpEl.appendChild(gs);gpEl.insertAdjacentHTML('beforeend','<div class="hint">2回押すと拾う。ここへ引くと捨てる。</div>')}
    else gpEl.innerHTML='<div class="ph">足元</div><div class="hint">何も落ちていない。ここへ引いた品や「捨てる」を押した品は足元に置かれ、あとで E で拾える。</div>';
    right.appendChild(gpEl)}const ta=$('takeAll');if(ta)ta.onclick=()=>{for(const e of L.g.items.slice())quickMove({type:'grid',g:L.g,e});renderInv()};
  infoBar(el)}

/* ===== 隠れ家（拠点） ===== */
let HUBTAB='gear';
function renderHub(){const el=$('hub');$('hMoney').textContent=yen(SV.money);$('hTrust').textContent='信用 '+'壱弐参'[trustLv()];
  document.querySelectorAll('#hTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===HUBTAB));
  const body=$('hBody');body.innerHTML='';INV.ctx=HUBTAB==='shop'?'shop':'hub';body.className='hb '+HUBTAB;
  if(HUBTAB==='gear'){const l=document.createElement('div');l.className='ileft';l.appendChild(kitPanel(SV.kit,'持ち出す装備'));
    const r=document.createElement('div');r.className='iright';const p=document.createElement('div');p.className='ipanel';
    p.innerHTML=`<div class="ph">倉庫<span class="num">${yen(SV.stash.items.reduce((a,e)=>a+itemValue(e.it),0))}</span></div>`;const gs=document.createElement('div');gs.className='gs';gs.appendChild(gridEl(SV.stash,'倉庫','stash'));p.appendChild(gs);
    p.insertAdjacentHTML('beforeend','<div class="row"><button class="btn sm" id="sortB">並べ直す</button></div>');r.appendChild(p);body.appendChild(l);body.appendChild(r);
    $('sortB').onclick=()=>{sortGrid(SV.stash);afterInvChange();renderInv()}}
  else if(HUBTAB==='shop'){const l=document.createElement('div');l.className='ileft';l.innerHTML=shopHTML();body.appendChild(l);
    const r=document.createElement('div');r.className='iright';const p=document.createElement('div');p.className='ipanel';p.innerHTML=`<div class="ph">倉庫（押して売る）</div>`;const gs=document.createElement('div');gs.className='gs';gs.appendChild(gridEl(SV.stash,'倉庫','stash'));p.appendChild(gs);
    const junk=SV.stash.items.filter(e=>IT[e.it.id].c==='loot');const jv=junk.reduce((a,e)=>a+sellPrice(e.it),0);
    p.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn sm" id="junkB" ${junk.length?'':'disabled'}>戦利品を全部売る ${yen(jv)}</button></div><div class="hint">隠れ家の強化や依頼で要る品も売れてしまうので注意。</div>`);r.appendChild(p);body.appendChild(r);
    body.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buy(b.dataset.buy,+b.dataset.n||0));
    $('junkB').onclick=()=>{let t=0;for(const e of junk){t+=sellPrice(e.it);gRemove(SV.stash,e)}SV.money+=t;SV.sales+=t;sfx('coin');toast('売った '+yen(t));afterInvChange();renderInv()}}
  else if(HUBTAB==='quest'){body.innerHTML=questHTML();const b=$('qDone');if(b)b.onclick=questTurnIn}
  else if(HUBTAB==='hide'){body.innerHTML=hideHTML();body.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>upgrade(b.dataset.up))}
  else if(HUBTAB==='raid'){body.innerHTML=raidHTML();bindRaidPrep()}
  if(HUBTAB==='gear'||HUBTAB==='shop'){body.insertAdjacentHTML('beforeend','<div class="info"></div>');infoBar(body)}
}
function sortGrid(g){const its=g.items.map(e=>e.it);const order=['wpn','helm','arm','bag','ammo','med','thr','cash','spc','loot'];
  its.sort((a,b)=>order.indexOf(IT[a.id].c)-order.indexOf(IT[b.id].c)||IT[b.id].w*IT[b.id].h-IT[a.id].w*IT[a.id].h||a.id.localeCompare(b.id));g.items=[];for(const it of its){if(!gAdd(g,it)){g.items.push({it,x:0,y:g.h,rot:0})}}}
function shopHTML(){const lv=trustLv();let h=`<div class="ipanel"><div class="ph">よろず屋「鴉」<span>信用 ${'壱弐参'[lv]}${lv<2?' ・ 次まで '+yen(TRUST[lv+1]-SV.sales)+' 売る':''}</span></div><div class="shop">`;
  for(const[id,need,n]of SHOP){const d=IT[id],lock=need>lv,p=buyPrice(id,n);
    h+=`<div class="sh${lock?' lock':''}">${itemHTML(Object.assign(mkItemView(id,n)),1,1)}<div><b>${d.n}${n?' ×'+n:''}</b><small>${d.d||''}</small></div><button class="btn sm" data-buy="${id}" data-n="${n||0}" ${lock||SV.money<p?'disabled':''}>${lock?'信用'+'壱弐参'[need]:yen(p)}</button></div>`}
  return h+'</div></div>'}
function mkItemView(id,n){const it={id,n:n||1};const d=IT[id];if(d.c==='wpn'){it.ammo=0}if(d.dur)it.dur=d.dur;if(d.uses)it.u=d.uses;return it}
function buy(id,n){const p=buyPrice(id,n);if(SV.money<p)return;const it=mkItem(id,n||undefined);if(IT[id].c==='wpn'){it.at=defAmmo(IT[id].g.cal);it.ammo=0}
  if(!gAdd(SV.stash,it)){toast('倉庫に入らない');return}SV.money-=p;sfx('coin');toast('買った: '+IT[id].n);afterInvChange();renderInv()}
function questHTML(){const q=QUESTS[SV.q.i];let h='<div class="ipanel wide"><div class="ph">鴉からの依頼</div>';
  if(!q)return h+'<div class="hint">すべての依頼を果たした。鴉はもう何も言わない。</div></div>';
  const p=questProg(),done=p>=q.need;
  h+=`<div class="quest"><small>依頼 ${SV.q.i+1} / ${QUESTS.length}</small><b>${q.n}</b><p>${q.tx}</p><div class="bar"><div style="width:${Math.min(100,p/q.need*100)}%"></div></div><span class="num">${q.k==='haul'?yen(p)+' / '+yen(q.need):p+' / '+q.need}</span>
    <p class="rw">報酬: ${yen(q.rw)}${q.ri.map(r=>' ・ '+IT[r[0]].n+(r[1]?' ×'+r[1]:'')).join('')}</p><button class="btn pri" id="qDone" ${done?'':'disabled'}>${q.k==='give'?'納品する':'報告する'}</button></div>`;
  h+='<div class="qlist">'+QUESTS.map((x,i)=>`<span class="${i<SV.q.i?'done':i===SV.q.i?'cur':''}">${i<SV.q.i?'✓ ':''}${x.n}</span>`).join('')+'</div>';return h+'</div>'}
function questTurnIn(){const q=QUESTS[SV.q.i];if(!q||questProg()<q.need)return;if(q.k==='give')stashTake(q.id,q.need);
  SV.money+=q.rw;for(const[id,n]of q.ri){const it=mkItem(id,n);if(!gAdd(SV.stash,it)){SV.money+=sellPrice(it)}}SV.q.i++;SV.q.p=0;sfx('win');banner('依頼達成',q.n+' ・ '+yen(q.rw),'gold',2400);writeSave();renderInv()}
function hideHTML(){let h='<div class="ipanel wide"><div class="ph">隠れ家の強化</div><div class="hides">';
  for(const k in HIDE){const H=HIDE[k],lv=SV.hide[k],nx=H.cost[lv+1];
    h+=`<div class="hd2"><i>${H.ic}</i><div><b>${H.n} <small>段 ${lv}</small></b><p>今: ${H.tx[lv]}</p>`;
    if(nx){h+=`<p>次: ${H.tx[lv+1]}</p><p class="req">${yen(nx.m)}${nx.it.map(([id,n])=>{const have=stashCount(id);return` ・ <span class="${have>=n?'ok':'ng'}">${IT[id].n} ${have}/${n}</span>`}).join('')}</p><button class="btn sm" data-up="${k}" ${canPay(nx)?'':'disabled'}>強化する</button>`}
    else h+='<p class="req">最大</p>';h+='</div></div>'}
  return h+'</div><div class="hint">要る品は倉庫に入っている物から使う。</div></div>'}
function upgrade(k){const H=HIDE[k],lv=SV.hide[k],c=H.cost[lv+1];if(!c||!canPay(c))return;SV.money-=c.m;for(const[id,n]of c.it)stashTake(id,n);SV.hide[k]=lv+1;
  if(k==='stash')SV.stash.h=STASH_H[lv+1];if(k==='sec'){const[w,h]=SEC_SZ[lv+1];SV.kit.sec.w=w;SV.kit.sec.h=h}
  sfx('win');banner(H.n+' を強化した',H.tx[lv+1],'gold',2200);writeSave();renderInv()}
function raidHTML(){const k=SV.kit;const warn=[];if(!k.wpn&&!k.side)warn.push('武器を持っていない');else{const w=k.wpn||k.side,cal=IT[w.id].g.cal;let n=w.ammo;for(const id in IT)if(IT[id].c==='ammo'&&IT[id].cal===cal)n+=kitCount(k,id);if(n<IT[w.id].g.mag)warn.push('弾が少ない（'+CAL[cal]+'）')}
  if(!['band','ifak','surg'].some(id=>kitCount(k,id)))warn.push('止血できる医療品がない');if(!k.arm)warn.push('防具がない');
  const th=SV.th||'rand',mp=MAPDEF[SV.map]?SV.map:'port';
  return`<div class="ipanel wide"><div class="ph">灰域へ潜る</div>
  <div class="rp"><div><h4>潜り方</h4><label class="opt"><input type="radio" name="rm" value="main" checked><b>本潜り</b><small>自分の装備で潜る。死ねば隠し袋以外すべて失う。</small></label>
  <label class="opt"><input type="radio" name="rm" value="scav"><b>素潜り</b><small>漁りに紛れて潜る。装備はその場の寄せ集め、途中から始まる。失う物はない。持ち帰った品は倉庫へ。</small></label></div>
  <div><h4>地図</h4>${Object.keys(MAPDEF).map(m=>{const d=MAPDEF[m];return`<label class="opt"><input type="radio" name="mp" value="${m}" ${mp===m?'checked':''}><b>${d.n}</b><small>${d.sz}・制限 ${fmtT(d.time)}。${d.tx}</small></label>`}).join('')}</div>
  <div><h4>時間帯</h4>${['rand','dusk','night','fog'].map(t=>`<label class="opt sm"><input type="radio" name="th" value="${t}" ${th===t?'checked':''}><b>${t==='rand'?'おまかせ':THEMES[t].name}</b></label>`).join('')}</div>
  <div><h4>持ち出す装備</h4><p class="num">${yen(kitValue(k))}</p>${warn.length?'<p class="warn">'+warn.map(w=>'⚠ '+w).join('<br>')+'</p>':'<p class="okc">準備よし</p>'}
  <p class="hint">制限時間 ${fmtT(MAPDEF[mp].time)}（素潜りは途中から）。光る輪（脱出地点）に7秒とどまれば帰れる。時間切れは行方不明＝すべて失う。</p></div></div>
  <div class="row"><button class="btn pri big" id="goRaid">出発</button></div></div>`}
function bindRaidPrep(){document.querySelectorAll('input[name=th]').forEach(r=>r.onchange=()=>{SV.th=r.value;writeSave()});
  document.querySelectorAll('input[name=mp]').forEach(r=>r.onchange=()=>{SV.map=r.value;writeSave();renderInv()});
  $('goRaid').onclick=()=>{const scav=document.querySelector('input[name=rm]:checked').value==='scav';initAudio();sfx('click');launchRaid(scav)}}
