/* ================= 品目 ================= */
const CAL={'9':'9粍','56':'5.6粍','77':'7.7粍','12':'12番'};
// c: wpn 武器 / ammo 弾 / arm 防具 / bag 背嚢 / med 医療 / thr 投擲 / cash 札束 / spc 特殊 / loot 戦利品
// r: 希少度 0〜4 ／ t: 出やすい入れ物の系統
const IT={
  p9:{n:'拳銃「鳩」',s:'鳩',w:2,h:1,c:'wpn',v:9000,r:0,side:1,g:{cal:'9',dmg:24,rof:4.5,mag:12,rel:1.5,spr:.035,sprM:.06,bloom:.01,rng:16,pel:1,snd:'pis',wall:.6,noise:24},d:'9粍の小型拳銃。予備の武器に。'},
  smg9:{n:'短機関銃「燕」',s:'燕',w:3,h:2,c:'wpn',v:26000,r:1,g:{cal:'9',dmg:19,rof:12,mag:30,rel:1.8,spr:.05,sprM:.07,bloom:.004,rng:17,pel:1,snd:'smg',wall:.8,noise:28},d:'連射の速い9粍。近い撃ち合い向き。'},
  sg12:{n:'散弾銃「猪」',s:'猪',w:4,h:1,c:'wpn',v:21000,r:1,g:{cal:'12',dmg:13,rof:1.4,mag:6,rel:.45,shell:1,spr:.13,sprM:.15,bloom:0,rng:11,pel:8,snd:'sg',wall:1.5,noise:34},d:'至近なら一撃。一粒弾なら遠くも狙える。'},
  ar56:{n:'突撃銃「隼」',s:'隼',w:4,h:2,c:'wpn',v:48000,r:2,g:{cal:'56',dmg:27,rof:9.5,mag:30,rel:2.1,spr:.03,sprM:.065,bloom:.006,rng:25,pel:1,snd:'ar',wall:1,noise:40},d:'5.6粍の主力小銃。何でもこなす。'},
  br77:{n:'自動小銃「羆」',s:'羆',w:4,h:2,c:'wpn',v:72000,r:3,g:{cal:'77',dmg:42,rof:6,mag:20,rel:2.4,spr:.028,sprM:.07,bloom:.012,rng:28,pel:1,snd:'lmg',wall:1.4,noise:44},d:'7.7粍の重い連射。装甲ごと撃ち抜く。'},
  dmr77:{n:'狙撃銃「梟」',s:'梟',w:5,h:2,c:'wpn',v:95000,r:3,g:{cal:'77',dmg:78,rof:1.4,mag:10,rel:2.6,spr:.004,sprM:.07,bloom:0,rng:38,pel:1,snd:'sr',wall:2.2,laser:1,noise:50},d:'遠くの一撃。止まって撃つと当たる。'},
  a9:{n:'9粍弾',s:'9粍',c:'ammo',v:60,st:60,cal:'9',pen:12,dk:1,r:0,d:'貫通12。安くて軽い。'},
  a9p:{n:'9粍 徹甲弾',s:'9徹',c:'ammo',v:180,st:60,cal:'9',pen:26,dk:.92,r:2,d:'貫通26。2級の防具まで抜ける。'},
  a56:{n:'5.6粍弾',s:'5.6',c:'ammo',v:120,st:60,cal:'56',pen:27,dk:1,r:1,d:'貫通27。'},
  a56p:{n:'5.6粍 徹甲弾',s:'5.6徹',c:'ammo',v:380,st:60,cal:'56',pen:43,dk:.92,r:3,d:'貫通43。4級も抜ける。'},
  a77:{n:'7.7粍弾',s:'7.7',c:'ammo',v:220,st:40,cal:'77',pen:37,dk:1,r:2,d:'貫通37。'},
  a77p:{n:'7.7粍 徹甲弾',s:'7.7徹',c:'ammo',v:700,st:40,cal:'77',pen:56,dk:.94,r:4,d:'貫通56。どんな装甲も通る。'},
  a12:{n:'12番 散弾',s:'散弾',c:'ammo',v:90,st:20,cal:'12',pen:6,dk:1,r:0,d:'8粒の散弾。防具に弱い。'},
  a12s:{n:'12番 一粒弾',s:'一粒',c:'ammo',v:300,st:20,cal:'12',pen:30,dk:1,slug:1,r:2,d:'重い一粒。威力70・貫通30。'},
  arm1:{n:'布の防弾着',s:'布甲',w:2,h:2,c:'arm',v:12000,cls:1,dur:35,r:0,d:'1級。拳銃弾をいくらか止める。'},
  arm2:{n:'警備用ベスト',s:'警備',w:2,h:3,c:'arm',v:28000,cls:2,dur:45,r:1,d:'2級。9粍はほぼ止まる。'},
  arm3:{n:'軍用プレート',s:'軍甲',w:3,h:3,c:'arm',v:62000,cls:3,dur:55,r:2,d:'3級。小銃弾にも耐える。'},
  arm4:{n:'重装甲「鎧」',s:'鎧',w:3,h:3,c:'arm',v:120000,cls:4,dur:70,spd:-.05,r:3,d:'4級。足が少し重くなる。'},
  arm5:{n:'特殊装甲「玄武」',s:'玄武',w:3,h:3,c:'arm',v:220000,cls:5,dur:85,spd:-.09,r:4,d:'5級。番人の装甲。徹甲弾以外はほぼ止める。'},
  hlm2:{n:'作業用ヘルメット',s:'作業帽',w:2,h:2,c:'helm',v:9000,cls:2,dur:20,r:0,d:'2級の兜。頭を拳銃弾から守る。'},
  hlm3:{n:'軍用ヘルメット',s:'軍帽',w:2,h:2,c:'helm',v:32000,cls:3,dur:30,r:2,d:'3級の兜。小銃弾もそれなりに弾く。'},
  hlm4:{n:'重装兜「鍬形」',s:'鍬形',w:2,h:2,c:'helm',v:85000,cls:4,dur:40,spd:-.02,r:3,d:'4級の兜。視界が少し狭いが頭は硬い。'},
  bag1:{n:'布の肩掛け',s:'肩掛',w:2,h:2,c:'bag',v:6000,gw:3,gh:2,r:0,d:'中は3×2。'},
  bag2:{n:'登山リュック',s:'リュック',w:3,h:3,c:'bag',v:24000,gw:4,gh:4,r:1,d:'中は4×4。'},
  bag3:{n:'軍用背嚢',s:'背嚢',w:3,h:4,c:'bag',v:58000,gw:5,gh:5,r:2,d:'中は5×5。'},
  band:{n:'包帯',s:'包帯',c:'med',v:1500,use:2,stop:1,heal:4,r:0,d:'出血を止める。'},
  ifak:{n:'応急セット',s:'応急',c:'med',v:6500,use:3,stop:1,heal:30,r:1,d:'出血を止め、体力30。'},
  kit:{n:'救急キット',s:'救急',w:2,h:1,c:'med',v:12000,use:3.5,heal:45,uses:3,r:1,d:'体力45 ×3回。'},
  surg:{n:'野戦医療箱',s:'医療箱',w:2,h:2,c:'med',v:30000,use:5,heal:100,uses:3,stop:1,r:2,d:'全快 ×3回。時間がかかる。'},
  stim:{n:'刺激剤',s:'刺激',c:'med',v:15000,use:1,stim:1,r:2,d:'20秒間、足が速くなり体力が戻る。'},
  frag:{n:'破片手榴弾',s:'手榴',c:'thr',v:6000,thr:'frag',r:1,d:'右クリック・G長押しで狙い、離して投げる。'},
  smk:{n:'発煙弾',s:'発煙',c:'thr',v:3000,thr:'smoke',r:0,d:'視線をさえぎる煙を張る。'},
  cash:{n:'札束',s:'¥',c:'cash',v:1000,st:100,r:0,d:'1枚1,000円。渡し舟の運賃になる。'},
  flare:{n:'信号弾',s:'信号',c:'spc',v:9000,r:2,d:'港町の灯台の崖下、沈み谷の管理所のヘリから脱出するのに要る。'},
  bolt:{n:'ボルト',s:'ボルト',c:'loot',v:2400,r:0,t:'p'},
  tape:{n:'絶縁テープ',s:'テープ',c:'loot',v:2200,r:0,t:'p'},
  wire:{n:'銅線',s:'銅線',c:'loot',v:4800,r:1,t:'p'},
  fuse:{n:'ヒューズ',s:'ヒューズ',c:'loot',v:5500,r:1,t:'e'},
  batt:{n:'乾電池',s:'電池',c:'loot',v:3200,r:0,t:'e'},
  match:{n:'マッチ',s:'マッチ',c:'loot',v:900,r:0,t:'h'},
  lighter:{n:'ライター',s:'ライタ',c:'loot',v:2600,r:0,t:'h'},
  soap:{n:'石鹸',s:'石鹸',c:'loot',v:1200,r:0,t:'h'},
  can:{n:'缶詰',s:'缶詰',c:'loot',v:1800,r:0,t:'h'},
  pill:{n:'薬瓶',s:'薬瓶',c:'loot',v:7000,r:1,t:'m'},
  syr:{n:'注射器',s:'注射',c:'loot',v:5200,r:1,t:'m'},
  coin:{n:'古銭',s:'古銭',c:'loot',v:12000,r:1,t:'v'},
  ring:{n:'銀の指輪',s:'指輪',c:'loot',v:16000,r:2,t:'v'},
  watch:{n:'懐中時計',s:'時計',c:'loot',v:26000,r:2,t:'v'},
  chip:{n:'演算チップ',s:'チップ',c:'loot',v:30000,r:2,t:'e'},
  usb:{n:'記憶棒',s:'記憶棒',c:'loot',v:20000,r:2,t:'e'},
  lens:{n:'光学レンズ',s:'レンズ',c:'loot',v:34000,r:3,t:'e'},
  docs:{n:'機密書類',s:'書類',c:'loot',v:40000,r:3,t:'v'},
  motor:{n:'小型モーター',s:'モーター',w:2,h:1,c:'loot',v:21000,r:1,t:'p'},
  radio:{n:'無線機',s:'無線機',w:1,h:2,c:'loot',v:27000,r:2,t:'e'},
  hdd:{n:'記録装置',s:'記録装置',w:2,h:1,c:'loot',v:25000,r:2,t:'e'},
  filter:{n:'濾過器',s:'濾過器',w:1,h:2,c:'loot',v:14000,r:1,t:'p'},
  tank:{n:'酸素ボンベ',s:'ボンベ',w:1,h:3,c:'loot',v:32000,r:2,t:'p'},
  tool:{n:'工具箱',s:'工具箱',w:2,h:2,c:'loot',v:28000,r:1,t:'p'},
  cell:{n:'蓄電池',s:'蓄電池',w:2,h:2,c:'loot',v:42000,r:2,t:'e'},
  cat:{n:'招き猫',s:'招き猫',w:2,h:2,c:'loot',v:54000,r:3,t:'v'},
  vase:{n:'古い壺',s:'壺',w:2,h:2,c:'loot',v:46000,r:3,t:'v'},
  gpu:{n:'演算基板',s:'演算基板',w:2,h:2,c:'loot',v:98000,r:4,t:'e'},
  gold:{n:'金の延べ棒',s:'金',w:1,h:2,c:'loot',v:140000,r:4,t:'v'}
};
for(const k in IT){const d=IT[k];d.id=k;d.w=d.w||1;d.h=d.h||1}
const RW=[10,5,2,.6,.15];
let IUID=1;
function mkItem(id,n){const d=IT[id],it={id,uid:IUID++,n:1};
  if(d.st)it.n=n||d.st;if(d.c==='wpn'){it.ammo=0;it.at=null}if(d.dur)it.dur=d.dur;if(d.uses)it.u=d.uses;return it}
function itemValue(it){const d=IT[it.id];let v=d.v*(d.st?it.n:1);if(d.dur)v*=.3+.7*it.dur/d.dur;if(d.uses)v*=it.u/d.uses;if(d.c==='wpn'&&it.ammo&&it.at)v+=IT[it.at].v*it.ammo;return Math.round(v)}

/* ----- 格子の入れ物 ----- */
function mkGrid(w,h){return{w,h,items:[]}}
function isz(e){const d=IT[e.it.id];return e.rot?[d.h,d.w]:[d.w,d.h]}
function gFits(g,x,y,w,h,ign){if(x<0||y<0||x+w>g.w||y+h>g.h)return false;for(const e of g.items){if(e===ign)continue;const[ew,eh]=isz(e);if(x<e.x+ew&&x+w>e.x&&y<e.y+eh&&y+h>e.y)return false}return true}
function gAt(g,x,y){for(const e of g.items){const[ew,eh]=isz(e);if(x>=e.x&&x<e.x+ew&&y>=e.y&&y<e.y+eh)return e}return null}
function gPlace(g,it){const d=IT[it.id];for(const rot of[0,1]){const w=rot?d.h:d.w,h=rot?d.w:d.h;if(rot&&w===h)continue;
  for(let y=0;y<=g.h-h;y++)for(let x=0;x<=g.w-w;x++)if(gFits(g,x,y,w,h)){const e={it,x,y,rot};g.items.push(e);return e}}return null}
// 重ねられる分は重ね、残りを置く。全部入れば true
function gAdd(g,it){const d=IT[it.id];if(d.st){for(const e of g.items)if(e.it.id===it.id&&e.it.n<d.st){const k=Math.min(d.st-e.it.n,it.n);e.it.n+=k;it.n-=k;if(it.n<=0)return true}}
  return !!gPlace(g,it)}
function gRemove(g,e){const i=g.items.indexOf(e);if(i>=0)g.items.splice(i,1)}
function gCount(g,id){let n=0;for(const e of g.items)if(e.it.id===id)n+=e.it.n;return n}
// 中身に合わせて縦に伸びる入れ物（遺体・置いた物）
function packGrid(items,w){const g=mkGrid(w||6,1);for(const it of items){let ok=false;while(!ok&&g.h<24){ok=gAdd(g,it);if(!ok)g.h++}}return g}

/* ----- 装備一式（プレイヤーとAI共通の形） ----- */
function mkKit(){return{wpn:null,side:null,helm:null,arm:null,bag:null,bagG:null,pock:mkGrid(4,1),sec:mkGrid(2,2)}}
function kitGrids(k){const a=[k.pock];if(k.bagG)a.push(k.bagG);if(k.sec)a.push(k.sec);return a}
function kitCount(k,id){let n=0;for(const g of kitGrids(k))n+=gCount(g,id);return n}
// id を n 個取り除く（重なりから）。取れた数を返す
function kitTake(k,id,n){let got=0;for(const g of kitGrids(k))for(let i=g.items.length-1;i>=0&&got<n;i--){const e=g.items[i];if(e.it.id!==id)continue;const d=IT[id];
  const t=d.st?Math.min(e.it.n,n-got):1;got+=t;if(d.st){e.it.n-=t;if(e.it.n<=0)g.items.splice(i,1)}else g.items.splice(i,1)}return got}
function kitAdd(k,it,noSec){for(const g of kitGrids(k)){if(noSec&&g===k.sec)continue;if(gAdd(g,it))return true}return false}
function kitAll(k){const a=[];for(const s of['wpn','side','helm','arm','bag'])if(k[s])a.push(k[s]);for(const g of kitGrids(k))for(const e of g.items)a.push(e.it);return a}
function kitValue(k,noSec){let v=0;for(const s of['wpn','side','helm','arm','bag'])if(k[s])v+=itemValue(k[s]);for(const g of kitGrids(k)){if(noSec&&g===k.sec)continue;for(const e of g.items)v+=itemValue(e.it)}return v}
function setBag(k,it){k.bag=it;k.bagG=it?(it.g||(it.g=mkGrid(IT[it.id].gw,IT[it.id].gh))):null}

/* ----- 入れ物の中身 ----- */
const LKIND={
  x:{n:'木箱',t:1.2,cnt:[1,3],pool:{p:3,h:2,ammo:2,med:.7,thr:.4,e:.6,cash:.4,helm:.25}},
  j:{n:'棚',t:1.0,cnt:[1,2],pool:{h:3,e:2,m:.8,v:.6,cash:.6,ammo:.5}},
  m:{n:'医療棚',t:1.0,cnt:[1,3],pool:{med:4,m:3}},
  w:{n:'武器箱',t:1.6,cnt:[1,2],pool:{wpn:2,ammo:4,arm:1.2,helm:.9,thr:1.5,bag:.5}},
  $:{n:'金庫',t:2.6,cnt:[2,3],pool:{v:4,cash:3,e:1},rb:1.2},
  J:{n:'ガラクタの山',t:1.6,cnt:[1,3],pool:{p:4,h:2,e:1}},
  q:{n:'鞄',t:.8,cnt:[1,3],pool:{h:1,p:1,e:1,m:1,v:.6,ammo:1,med:1,cash:1,spc:.3}},
  body:{n:'遺体',t:1.4},drop:{n:'置いた物',t:.3}
};
function rollPool(pool,rb,R){
  let tot=0;for(const k in pool)tot+=pool[k];let r=R()*tot,cat='h';for(const k in pool){r-=pool[k];if(r<=0){cat=k;break}}
  const cand=[];for(const id in IT){const d=IT[id];let ok=false;
    if(cat==='wpn'||cat==='ammo'||cat==='arm'||cat==='helm'||cat==='med'||cat==='thr'||cat==='bag'||cat==='cash'||cat==='spc')ok=d.c===cat;else ok=d.c==='loot'&&d.t===cat;
    if(ok&&d.id!=='arm5')cand.push([id,RW[d.r]*(d.r>=2?rb:1)])}
  let s=0;for(const c of cand)s+=c[1];let q=R()*s;for(const c of cand){q-=c[1];if(q<=0)return c[0]}return cand[0][0]}
function rollItem(id,R){const d=IT[id],it=mkItem(id);
  if(d.c==='ammo')it.n=Math.max(1,Math.round(d.st*(.15+R()*.35)));
  if(d.c==='cash')it.n=1+Math.floor(R()*R()*12);
  if(d.dur)it.dur=Math.round(d.dur*(.35+R()*.6));
  if(d.c==='wpn'){it.ammo=Math.floor(d.g.mag*R());it.at=it.ammo?defAmmo(d.g.cal):null}
  return it}
function defAmmo(cal){return{'9':'a9','56':'a56','77':'a77','12':'a12'}[cal]}
function fillLoot(L,R,rb){const k=LKIND[L.kind];const n=k.cnt[0]+Math.floor(R()*(k.cnt[1]-k.cnt[0]+1));const items=[];
  for(let i=0;i<n;i++)items.push(rollItem(rollPool(k.pool,(k.rb||1)*rb,R),R));
  L.g=packGrid(items,L.kind==='w'?5:4);L.searched=false}

/* ================= 襲撃（レイド） ================= */
// 地図ごとの決まり（港町＝最初の地図、沈み谷＝広い地図）
const MAPDEF={
  port:{n:'港町',en:'HARBOR',sz:'96×80m',time:540,
    exn:{'1':'北の林道','2':'操車場の通用門','3':'西の切通し','4':'桟橋の渡し舟','5':'灯台の崖下','6':'地下水路'},
    exc:{'4':{k:'cash',n:5,tx:'札束5枚（運賃）が要る'},'5':{k:'flare',n:1,tx:'信号弾が要る'},'6':{k:'power',tx:'工場の配電盤を入れると開く'}},
    pw:'地下水路の脱出口が開いた',rich:[50,69,57,70],ups:[[75.5,36.5],[84.5,37.5],[46.5,6.5],[71.5,27.5],[69.5,37.5]],nUp:1,nScav:9,nScavS:7,nRiv:2,wave:2,keep:26,boss:'番人「錆鬼」',sea:1,
    tx:'封鎖された港町。工場・操車場・商店街・団地、南の港に番人の保税倉庫。'},
  tani:{n:'沈み谷',en:'DAM VALLEY',sz:'144×112m',time:840,
    exn:{'1':'西の峠','2':'南の沢','3':'東の尾根','4':'国道の検問','5':'管理所のヘリ','6':'旧坑道'},
    exc:{'4':{k:'cash',n:5,tx:'札束5枚（袖の下）が要る'},'5':{k:'flare',n:1,tx:'信号弾が要る'},'6':{k:'power',tx:'鉱山の変電所で配電盤を入れると開く'}},
    pw:'旧坑道の脱出口が開いた',rich:[112,141,34,62],ups:[[50.5,18.5],[80.5,7.5],[126.5,40.5],[128.5,12.5],[54.5,23.5],[100.5,8.5]],nUp:3,nScav:16,nScavS:12,nRiv:4,wave:3,keep:32,keepY:48,keepB:42,boss:'番人「白鷺」',sea:0,
    tx:'ダム湖に沈みかけた谷の町。川が町を東西に割り、橋は3本。鉱山・旅館・役場・病院（番人の根城）・国道。'}};
const RAID_T=540;
let MD=MAPDEF.port;
const FACT={
  scav:{n:'漁り',hp:80,spd:3.9,react:.95,aim:2.1,view:15,dm:.74,col:'#d8a24a'},
  rival:{n:'潜り',hp:100,spd:4.2,react:.5,aim:1.05,view:19,col:'#ff5a4a'},
  guard:{n:'番人の手下',hp:115,spd:3.9,react:.5,aim:1.1,view:18,col:'#c46aff'},
  boss:{n:'番人「錆鬼」',hp:320,spd:3.6,react:.4,aim:.9,view:20,col:'#ff2a6a',boss:1}
};
const SCAV_NAMES=['ヤス','ゲン','タツ','マサ','テツ','ノブ','カズ','ヒデ','シゲ','トク','ジロ','サブ','ケン','ユキ','ミツ','ハル'];
const RIVAL_NAMES=['黒狐','鉄砲百合','灰鷹','夜鴉','山猫','白狼','錆鉄','野分'];
const G={t:0,units:[],proj:[],sensors:[],heals:[],player:null,feed:[],slowmo:0,camShake:0,events:[],over:false,overT:0,res:null,
  time:RAID_T,raidT:RAID_T,mid:'port',ex:[],power:false,scavMode:false,scavAngry:false,lootList:[],noise:[],waveT:0,extract:null,act:null,kills:[],th:'dusk',raidNo:0};
let UID=0;
function hostile(a,b){if(a===b||a.team===b.team){if(G.scavAngry&&a.team===2&&b.team===2&&(a.isPlayer||b.isPlayer))return true;return false}return true}

/* ----- 部隊 ----- */
function makeUnit(team,fac,kit,isPlayer){
  const d=Object.assign({},FACT[fac]);
  const u={id:UID++,team,fac,d,kit,isPlayer:!!isPlayer,x:0,z:0,y:0,H:1.75*(d.boss?1.3:1),sc:d.boss?1.3:1,cr:false,pitch:0,aimPt:null,limp:0,armT:0,vx:0,vz:0,face:0,aim:0,hp:d.hp,hpMax:d.hp,alive:true,
    w:null,slot:'wpn',bleed:0,stimT:0,useT:0,useIt:null,
    ai:{st:'patrol',tgt:null,react:0,path:null,pathT:0,goal:null,goalT:0,strafe:1,strT:0,think:RND()*.3,cover:null,coverT:0,lastSeen:null,aimErr:0,gcd:4+RND()*4,heard:null,alertT:0,home:null,wait:0,lootQ:null,leaveT:0},
    st:{k:0,dmg:0,shots:0,hits:0},walk:0,recoil:0,hitT:0,lastHurt:-99,inv:0,name:d.n,seen:0,ghost:0,ghostX:0,ghostZ:0,dead:0,laser:0,fireFlash:0,flashT:0,
    mult:{dmg:d.dm||1,spd:1,rel:1,spr:1,view:0,react:1,aim:1}};
  equipW(u,kit.wpn?'wpn':'side');return u}
// 手に持つ武器を切り替える
function equipW(u,slot){const k=u.kit;if(u.w&&u.w.it)u.w.it.ammo=u.w.ammo;
  let it=k[slot];if(!it){slot=slot==='wpn'?'side':'wpn';it=k[slot]}u.slot=slot;
  if(!it){u.w={it:null,d:{n:'素手',dmg:0,rof:0,mag:0,rel:1,spr:0,sprM:0,rng:0,pel:0,cal:null,snd:'pis',noise:0},ammo:0,mag:0,rel:0,cd:0,bloom:0,aimT:0,pen:0};return}
  const g=IT[it.id].g,at=it.at||defAmmo(g.cal);it.at=at;const A=IT[at];
  const d=Object.assign({},g,{n:IT[it.id].n});if(A.slug){d.pel=1;d.dmg=70;d.spr=.02;d.sprM=.05;d.rng=22}d.dmg*=A.dk;
  u.w={it,d,ammo:it.ammo,mag:g.mag,rel:0,cd:.25,bloom:0,aimT:0,pen:A.pen}}
function armorOf(u){return u.kit.arm}

/* ----- 当たり判定・破壊 ----- */
function rayCircle(x0,z0,dx,dz,cx,cz,r){const ox=cx-x0,oz=cz-z0,tc=ox*dx+oz*dz;if(tc<0)return -1;const d2=ox*ox+oz*oz-tc*tc;if(d2>r*r)return -1;return tc-Math.sqrt(r*r-d2)}
function damageCell(x,z,dmg,quiet){
  if(x<0||z<0||x>=W.w||z>=W.h)return;const i=cidx(x,z),t=W.t[i],P=CP[t];
  if(t===CT.CAR){const gr=W.gh[W.grp[i]];if(gr.hp<=0)return;gr.hp-=dmg;if(gr.hp<=0){gr.cells.forEach(([a,b])=>{W.t[cidx(a,b)]=CT.WRECK;markDirty(a,b)});
    const cx=(gr.x0+gr.x1+1)/2,cz=(gr.z0+gr.z1+1)/2;setTimeout0(()=>explode(cx,cz,4.2,110,-1,null,'car',0),.05)}else if(!quiet&&RND()<.3)fxSpark(x+.5,.6,z+.5,0,1,[1,.8,.5],3);return}
  if(!P.hp)return;const before=W.hp[i];W.hp[i]-=dmg;
  if(W.hp[i]<=0){destroyCell(x,z)}else if(before>P.hp*.5&&W.hp[i]<=P.hp*.5){markDirty(x,z);fxDebris(x+.5,1.5,z+.5,t,6);if(!quiet)sfx('crack',x+.5,z+.5)}
}
function destroyCell(x,z){
  const i=cidx(x,z),t=W.t[i];if(!CP[t].hp)return;
  W.t[i]=CT.RUBBLE;W.hp[i]=0;markDirty(x,z);
  if(t===CT.GLASS){W.rub[i]|=4;fxGlass(x+.5,z+.5);sfx('glass',x+.5,z+.5);makeNoise(x+.5,z+.5,14,null);return}
  if(t===CT.BARREL){setTimeout0(()=>explode(x+.5,z+.5,3.6,100,-1,null,'barrel',0),.08);return}
  W.rub[i]|=1;fxDebris(x+.5,CP[t].h*.6,z+.5,t,CP[t].h>2?16:8);fxDust(x+.5,z+.5,CP[t].h>2?1:.6);sfx(CP[t].h>2?'crumble':'break',x+.5,z+.5);
  if(t===CT.VEND){W.lights=W.lights.filter(l=>l.vend!==i)}
  if(W.neonSide[i]>=0){W.neonSide[i]=-1;W.lights=W.lights.filter(l=>!(Math.abs(l.x-(x+.5))<1.3&&Math.abs(l.z-(z+.5))<1.3&&l.y===1.9))}
}
const TIMERS=[];function setTimeout0(f,d){TIMERS.push({t:G.t+d,f})}

/* ----- 音（AIが聞く） ----- */
function makeNoise(x,z,r,src){for(const v of G.units){if(!v.alive||v.isPlayer||v===src)continue;if(src&&!hostile(v,src))continue;const d=Math.hypot(v.x-x,v.z-z);if(d>r)continue;
  const err=d*.12;v.ai.heard={x:x+(RND()-.5)*err,z:z+(RND()-.5)*err,y:src?src.y:0,t:G.t};}
  if(src&&src.isPlayer===false&&G.player&&r>12)G.noise.push({x,z,t:G.t})}

/* ----- ダメージ（部位: head 頭 / thorax 胸 / stomach 腹 / arm 腕 / leg 脚） ----- */
const ZN={head:'頭',thorax:'胸',stomach:'腹',arm:'腕',leg:'脚'};
const ZST={};const ZM={head:2.3,thorax:1,stomach:.95,arm:.6,leg:.65};
function hurt(u,dmg,src,kind,pen,zone){
  if(!u.alive||u.inv>0)return 0;
  if(src&&src.isPlayer&&G.scavMode&&u.team===2&&!G.scavAngry){G.scavAngry=true;toast('漁りたちを敵に回した')}
  if(src&&src!==u&&!hostile(src,u))return 0;
  if(src&&src.mult)dmg*=src.mult.dmg;
  if(zone){dmg*=ZM[zone];ZST[zone]=(ZST[zone]||0)+1}
  let real=dmg,blocked=false;const A=zone==='head'?u.kit.helm:(zone==='thorax'||zone==='stomach'||kind==='ex')?u.kit.arm:null;
  if(A&&A.dur>0){const d=IT[A.id],df=A.dur/d.dur;
    if(kind==='gun'){const ec=d.cls*(.55+.45*df);const p=clamp(((pen||10)-ec*10+12)/26,.03,.97);
      if(RND()<p){real=dmg*(1-.06*d.cls*df);A.dur=Math.max(0,A.dur-dmg*.16)}else{blocked=true;real=dmg*(zone==='head'?.1:.14);A.dur=Math.max(0,A.dur-dmg*.3*(1-(pen||0)/120));if(src&&src.isPlayer)G.events.push({t:'armor'});if(u.isPlayer)sfx('ting')}}
    else if(kind==='ex'){real=dmg*(1-.07*d.cls*df);A.dur=Math.max(0,A.dur-dmg*.1)}}
  u.hp-=real;u.lastHurt=G.t;u.hitT=.12;
  if(kind==='gun'&&real>9&&!blocked){const bc={head:.1,thorax:.28,stomach:.35,arm:.25,leg:.3}[zone]||.25;if(RND()<bc*(u.isPlayer?1.15:1))u.bleed=1}
  if(zone==='leg'&&real>6)u.limp=Math.max(u.limp||0,4);if(zone==='arm'&&real>6)u.armT=Math.max(u.armT||0,3);
  if(src&&src!==u){src.st.dmg+=real;if(src.isPlayer)fxDmgNum(u.x,u.z,real,kind==='ex'?2:blocked?3:zone==='head'?1:real>=50?1:0,u.y+u.H+.3)}
  if(u.isPlayer){G.camShake=Math.max(G.camShake,Math.min(.5,real/60));if(src&&src!==u)G.events.push({t:'hurt',a:Math.atan2(src.z-u.z,src.x-u.x),zone});sfx('hurt');if(u.useT>0)cancelUse(u)}
  if(u.hp<=0){u.dz=zone;kill(u,src,kind)}
  else if(src&&!u.isPlayer){u.ai.heard={x:src.x,z:src.z,y:src.y,t:G.t};u.ai.alertT=12}
  return real}

function kill(u,src,kind){
  u.alive=false;u.hp=0;u.dead=0;u.useT=0;
  fxDeath(u);sfx('death',u.x,u.z);
  if(u.w&&u.w.it)u.w.it.ammo=u.w.ammo;
  if(src&&src!==u){src.st.k++;if(src.isPlayer){sfx('kill');G.events.push({t:'kill',boss:!!u.d.boss});G.kills.push(u.fac)}}
  G.feed.unshift({k:src&&src!==u?src:null,v:u,kind,t:G.t});if(G.feed.length>5)G.feed.pop();
  if(u.isPlayer){G.events.push({t:'dead',by:src?src.name:''});endRaid('dead',src?src.name:'')}
  else{ // 遺体を漁れるようにする
    const items=kitAll(u.kit);for(const it of items)if(it.g)delete it.g;
    G.lootList.push({x:u.x,z:u.z,y:u.y,kind:'body',g:packGrid(items,6),searched:false,name:u.name,u})}
  if(src&&src.isPlayer&&u.team===2&&G.scavMode)G.scavAngry=true;
}

/* ----- 射撃（3D） ----- */
function eyeY(u){return u.y+u.H-.14}
function fire(u){
  const w=u.w,d=w.d;if(!w.it||w.rel>0||w.cd>0||w.ammo<=0)return false;if(u.useT>0)return false;
  const moving=Math.hypot(u.vx,u.vz)>1;
  let spr=(moving?d.sprM:d.spr)+w.bloom;spr*=u.mult.spr*(u.cr?.8:1)*(u.armT>0?1.6:1)*(1-.55*(u.adsK||0));
  w.cd=1/d.rof;w.ammo--;w.bloom=Math.min(.09,w.bloom+(d.bloom||0));u.st.shots++;u.recoil=1;u.fireFlash=.06;u.flashT=1.2;
  if(u.isPlayer&&VIEW!=='top'){const id=w.it.id,kk=(id==='sg12'?.05:id==='dmr77'?.034:id==='br77'?.015:id==='p9'?.013:.009)*(1-.4*(u.adsK||0))*(u.cr?.8:1);CAM.pf=(CAM.pf||0)+kk;u.kr=(u.kr||0)+kk*.7;u.aim+=(RND()-.5)*kk*.5;G.camShake=Math.max(G.camShake||0,kk*4)}
  const ox=u.x+Math.cos(u.aim)*.15,oz=u.z+Math.sin(u.aim)*.15,oy=eyeY(u);
  let yaw=u.aim,pit=u.pitch||0;
  if(u.aimPt){const dx=u.aimPt[0]-ox,dy=u.aimPt[1]-oy,dz=u.aimPt[2]-oz,hl=Math.hypot(dx,dz);if(hl>.3){yaw=Math.atan2(dz,dx);pit=Math.atan2(dy,hl)}}
  const mx=u.x+Math.cos(u.aim)*.75,mz=u.z+Math.sin(u.aim)*.75;
  sfx(d.snd,u.x,u.z,u.isPlayer);fxMuzzle(u,mx,mz,oy-.15);
  let anyHit=false;
  for(let p=0;p<d.pel;p++){const g=(RND()+RND()+RND()-1.5)/1.5,g2=(RND()+RND()+RND()-1.5)/1.5;const a=yaw+g*spr,pp=pit+g2*spr*.75;const cp=Math.cos(pp);
    if(traceShot(u,ox,oy,oz,Math.cos(a)*cp,Math.sin(pp),Math.sin(a)*cp,d,mx,mz))anyHit=true}
  if(anyHit)u.st.hits++;
  if(w.ammo<=0)startReload(u);
  makeNoise(u.x,u.z,d.noise||30,u);
  return true}
function ammoAvail(u){const w=u.w;if(!w.it)return 0;if(!u.isPlayer)return 999;const cal=w.d.cal;let n=0;for(const id in IT)if(IT[id].c==='ammo'&&IT[id].cal===cal)n+=kitCount(u.kit,id);return n}
function startReload(u){const w=u.w;if(!w.it||w.rel>0||w.ammo>=w.mag||u.useT>0)return;if(u.isPlayer&&ammoAvail(u)<=0){if(!u.noAmmoT||G.t-u.noAmmoT>1.5){u.noAmmoT=G.t;sfx('click');toast('予備の弾がない（'+CAL[w.d.cal]+'）')}return}
  w.rel=w.d.rel*u.mult.rel;if(u.isPlayer)sfx('reload');}
// 装填完了: 持っている弾から詰める
function finishReload(u){const w=u.w,it=w.it;
  if(!u.isPlayer){if(w.d.shell){w.ammo++;if(w.ammo<w.mag)w.rel=w.d.rel}else w.ammo=w.mag;return}
  const cal=w.d.cal;let at=it.at;if(!at||kitCount(u.kit,at)<=0){let best=null,bn=0;for(const id in IT)if(IT[id].c==='ammo'&&IT[id].cal===cal){const n=kitCount(u.kit,id);if(n>bn){bn=n;best=id}}
    if(!best)return;if(at!==best&&w.ammo>0){const back=mkItem(at,w.ammo);if(!kitAdd(u.kit,back,false)){}w.ammo=0}at=best}
  if(at!==it.at){it.at=at;const keep=w.ammo;equipW(u,u.slot);u.w.ammo=keep;}
  const need=w.d.shell?1:u.w.mag-u.w.ammo;const got=kitTake(u.kit,at,need);u.w.ammo+=got;
  if(w.d.shell){sfx('shell');if(u.w.ammo<u.w.mag&&ammoAvail(u)>0)u.w.rel=u.w.d.rel*u.mult.rel}else sfx('reloaded')}
// 縦の円柱（足元 y、高さ H、半径 R）と光線: 当たる距離と部位
function rayBody(v,ox,oy,oz,dx,dy,dz){
  const R=.3*(v.sc||1),px=ox-v.x,pz=oz-v.z,a=dx*dx+dz*dz;if(a<1e-6)return null;const b=2*(px*dx+pz*dz),c=px*px+pz*pz-R*R;const disc=b*b-4*a*c;if(disc<0)return null;
  const sq=Math.sqrt(disc);let t0=(-b-sq)/(2*a),t1=(-b+sq)/(2*a);if(t1<0)return null;t0=Math.max(t0,0);
  const yb=v.y,yt=v.y+v.H;let ta=t0,tb=t1;
  if(Math.abs(dy)<1e-6){const y=oy;if(y<yb||y>yt)return null}else{let s0=(yb-oy)/dy,s1=(yt-oy)/dy;if(s0>s1){const q=s0;s0=s1;s1=q}ta=Math.max(ta,s0);tb=Math.min(tb,s1);if(ta>tb)return null}
  // 横のずれ（体の軸からの距離）
  const hl=Math.sqrt(a),lat=Math.abs(px*dz-pz*dx)/hl;
  // 部位は当たった高さで
  for(let t=ta;t<=tb+1e-4;t+=.05){const y=oy+dy*t,r=(y-yb)/v.H;let z;
    if(r>.84){if(lat>.15)continue;z='head'}else if(r>.62)z=lat>.2?'arm':'thorax';else if(r>.47)z=lat>.24?'arm':'stomach';else z='leg';
    return{t,z,y}}
  return null}
function traceShot(u,ox,oy,oz,dx,dy,dz,d,mx,mz){
  const rng=d.rng*1.8;let best=rng,hu=null,hz=null,hy=0;
  for(const v of G.units){if(!v.alive||v===u||(!hostile(u,v)&&!u.isPlayer))continue;if(Math.abs(v.x-ox)>rng||Math.abs(v.z-oz)>rng)continue;const r=rayBody(v,ox,oy,oz,dx,dy,dz);if(r&&r.t>0&&r.t<best){best=r.t;hu=v;hz=r.z;hy=r.y}}
  let wallT=rng,wc=null,ground=false;const sx=Math.floor(ox),sz=Math.floor(oz);
  trace3(ox,oy,oz,dx,dy,dz,Math.min(rng,best),(cx,cz,ta,tb)=>{const ya=oy+dy*ta,yb=oy+dy*tb;
    const k=cellHit(cx,cz,ya,yb,false);
    if(k===0){ // 地面
      if(dy<0&&yb<0&&!(W.stI[cz*W.w+cx]>=0)){const tg=-oy/dy;if(tg>=ta-1e-4&&tg<=tb+1e-4){wallT=tg;ground=true;return true}}
      return false}
    if(cx===sx&&cz===sz&&ta<.3)return false;
    if(k===1){wallT=ta;wc=[cx,cz];return true}
    if(k===3){destroyCell(cx,cz);return false}
    if(k===4){if(RND()<.35){wallT=ta;wc=[cx,cz];return true}return false}
    if(k===2){if(ta<.9&&Math.abs(ya-u.y)<1.3)return false;wallT=ta;wc=[cx,cz];return true}
    return false});
  let ex,ey,ez,hit=false;const dist=Math.min(best,wallT),dmgBase=d.dmg*falloff(d,dist);
  if(hu&&best<=wallT){ex=ox+dx*best;ey=oy+dy*best;ez=oz+dz*best;
    hurt(hu,dmgBase,u,'gun',u.w.pen*(dist>d.rng*.7?.85:1),hz);fxBlood(ex,ez,Math.atan2(dz,dx),hu,ey);hit=true;if(u.isPlayer)G.events.push({t:'hit',k:!hu.alive,head:hz==='head'})}
  else{ex=ox+dx*wallT;ey=oy+dy*wallT;ez=oz+dz*wallT;const a=Math.atan2(dz,dx);
    if(wc){const up=ey>UPY-SLAB-.05;if(!up)damageCell(wc[0],wc[1],dmgBase*(d.wall||1));const tt=cellT(wc[0],wc[1]);fxSpark(ex,ey,ez,a+Math.PI,1,tt===CT.CONT||tt===CT.CAR||tt===CT.TRAIN?[1,.85,.55]:[.8,.75,.65],4);if(RND()<.5)fxImpactDust(ex,ez,tt,ey)}
    else if(ground){fxImpactDust(ex,ez,CT.FLOOR,ey+.05)}}
  fxTracer(mx,oy-.12,mz,ex,ey,ez,u);
  const P=G.player;if(P&&P.alive&&u!==P&&!hit){const t=rayCircle(ox,oz,dx/Math.hypot(dx,dz),dz/Math.hypot(dx,dz),P.x,P.z,1.6);if(t>0&&t<Math.min(best,wallT)*Math.hypot(dx,dz)&&Math.abs(P.y-u.y)<2)sfx('whiz',P.x,P.z)}
  return hit}
function falloff(d,dist){const r=dist/d.rng;return r<.55?1:r<1?lerp(1,.6,(r-.55)/.45):lerp(.6,.35,Math.min(1,(r-1)/.8))}

/* ----- 投擲物 ----- */
function throwGadget(u,tx,tz,t){
  if(!u.alive)return false;
  let dx=tx-u.x,dz=tz-u.z,dist=Math.hypot(dx,dz);const maxD=13;if(dist>maxD){dx*=maxD/dist;dz*=maxD/dist;dist=maxD}
  const T=Math.max(.35,dist/12+.25),grav=20,y0=u.y+u.H-.35,ty=(arguments[4]===undefined?u.y:arguments[4]);
  G.proj.push({t,x:u.x+Math.cos(u.aim)*.4,y:y0,z:u.z+Math.sin(u.aim)*.4,vx:dx/T,vz:dz/T,vy:(ty+.15-y0+.5*grav*T*T)/T,fuse:t==='frag'?1.8:6,owner:u,team:u.team,stuck:false,land:false,spin:RND()*6,tx:u.x+dx,tz:u.z+dz});
  sfx('throw',u.x,u.z);return true}
function updateProj(dt){
  const grav=20;
  for(let i=G.proj.length-1;i>=0;i--){const p=G.proj[i];p.fuse-=dt;p.spin+=dt*10;
    if(!p.stuck){
      const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;p.vy-=grav*dt;let ny=p.y+p.vy*dt;
      const cx=Math.floor(nx),cz=Math.floor(nz),tt=cellT(cx,cz);
      const blocks=cellHit(cx,cz,ny-.05,ny+.05,false)!==0&&!(W.stI[cz*W.w+cx]>=0);
      if(!blocks&&p.vy>0&&upAt(cx,cz)&&p.y<UPY-SLAB&&ny>=UPY-SLAB-.05){p.vy*=-.3;ny=p.y}
      if(blocks&&(cx!==Math.floor(p.x)||cz!==Math.floor(p.z))){
        if(Math.floor(p.x)!==cx)p.vx*=-.45;if(Math.floor(p.z)!==cz)p.vz*=-.45;
        if(!(Math.floor(p.x)!==cx)&&!(Math.floor(p.z)!==cz)){p.vx*=-.45;p.vz*=-.45}
        sfx('bounce',p.x,p.z);
      }else{p.x=nx;p.z=nz}
      const fl=floorUnder(p.x,p.z,p.y);if(ny<fl+.12){ny=fl+.12;if(p.vy<-2){p.vy*=-.32;sfx('bounce',p.x,p.z)}else p.vy=0;p.vx*=.7;p.vz*=.7;
        if(!p.land){p.land=true;if(p.t==='smoke')p.fuse=Math.min(p.fuse,.5)}}
      if(cellT(Math.floor(p.x),Math.floor(p.z))===CT.WATER&&ny<.3){G.proj.splice(i,1);fxSplash(p.x,p.z);continue}
      p.y=ny;
    }
    if(p.fuse<=0){G.proj.splice(i,1);detonate(p)}}
  for(let i=W.smokes.length-1;i>=0;i--){const s=W.smokes[i];s.t-=dt;s.den=s.t>8?(9.5-s.t)/1.5:s.t<1.5?s.t/1.5:1;s.r=Math.min(3.6,s.r+dt*3);if(s.t<=0)W.smokes.splice(i,1)}
  for(let i=TIMERS.length-1;i>=0;i--)if(G.t>=TIMERS[i].t){const f=TIMERS[i].f;TIMERS.splice(i,1);f()}
}
// その位置・高さの下にある床
function floorUnder(x,z,y){const cx=Math.floor(x),cz=Math.floor(z);if(cx<0||cz<0||cx>=W.w||cz>=W.h)return 0;const i=cz*W.w+cx;
  if(W.stI[i]>=0)return stairY(x,z,W.stI[i]);if(W.up[i]&&y>=UPY-.25)return UPY;return 0}
function detonate(p){
  if(p.t==='frag'){explode(p.x,p.z,4.2,110,-2,p.owner,'frag',p.y)}
  else if(p.t==='smoke'){W.smokes.push({x:p.x,z:p.z,y:p.y,r:.8,t:9.5,den:0});sfx('smoke',p.x,p.z);fxSmokeBurst(p.x,p.z,p.y)}
}
function explode(x,z,r,dmg,team,src,kind,y){y=y||0;
  fxExplosion(x,z,r,y);sfx('boom',x,z);
  const P=G.player;if(P){const d=Math.hypot(P.x-x,P.z-z);G.camShake=Math.max(G.camShake,clamp(1.2-d/14,0,1)*.9)}
  for(const v of G.units){if(!v.alive)continue;const d=Math.hypot(v.x-x,v.z-z,(v.y+.9-y-.3)*1.3);if(d>r)continue;
    if(!los3(x,y+.35,z,v.x,v.y+v.H*.6,v.z,true)&&d>1.2)continue;let k=Math.pow(1-d/r,.6);if(v===src)k*=.6;
    if(src&&v!==src&&!hostile(src,v))continue;hurt(v,dmg*k,v===src?null:src,'ex')}
  const cr=r*.62;for(let dz=-Math.ceil(cr);dz<=Math.ceil(cr);dz++)for(let dx=-Math.ceil(cr);dx<=Math.ceil(cr);dx++){
    const cx=Math.floor(x)+dx,cz=Math.floor(z)+dz,d=Math.hypot(cx+.5-x,cz+.5-z);if(d>cr||y>UPY-.5)continue;damageCell(cx,cz,dmg*2.2*(1-d/cr*.6),true)}
  makeNoise(x,z,45,src);
}

/* ----- 治療 ----- */
function startUse(u,e,g){const d=IT[e.it.id];if(u.useT>0||!u.alive)return false;if(u.w.rel>0)u.w.rel=0;u.useT=d.use;u.useMax=d.use;u.useIt={e,g};if(u.isPlayer)sfx('reload');return true}
function cancelUse(u){u.useT=0;u.useIt=null}
function finishUse(u){const {e,g}=u.useIt;u.useIt=null;const it=e.it,d=IT[it.id];
  if(d.stop)u.bleed=0;if(d.heal)u.hp=Math.min(u.hpMax,u.hp+d.heal);if(d.stim){u.stimT=20}
  if(d.uses){it.u--;if(it.u<=0)gRemove(g,e)}else gRemove(g,e);
  if(u.isPlayer){sfx('heal');invDirty()}}
// 状況に合う医療品を探す（出血→止血、体力→回復）
function pickMed(k,want){const gs=kitGrids(k);let best=null;
  const score=(d)=>want==='stop'?(d.stop?(d.heal<10?3:2):0):want==='stim'?(d.stim?3:0):(d.heal>=20?(d.heal>=100?1.5:d.uses?2.5:2):0);
  for(const g of gs)for(const e of g.items){const d=IT[e.it.id];if(d.c!=='med')continue;const s=score(d);if(s>0&&(!best||s>best.s))best={e,g,s}}return best}

/* ================= AI ================= */
function viewR(u){return(u.isPlayer?22:u.d.view)+(u.mult?u.mult.view:0)}
function inBush(v){return cellT(Math.floor(v.x),Math.floor(v.z))===CT.BUSH}
function canSee(a,b){const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>viewR(a))return false;
  if(inBush(b)&&d>2.6&&b.flashT<=0)return false;
  if(!a.isPlayer&&d>4.5){const off=Math.abs(wrapA(Math.atan2(dz,dx)-a.face));const cone=a.ai.alertT>0||a.ai.tgt?1.45:1.05;if(off>cone)return false}
  const ey=eyeY(a);return los3(a.x,ey,a.z,b.x,b.y+b.H*.9,b.z)||los3(a.x,ey,a.z,b.x,b.y+b.H*.6,b.z)}
function aiThink(u,dt){
  const a=u.ai,d=u.d;a.think=.14+RND()*.1;
  let best=null,bs=1e9;
  for(const v of G.units){if(!v.alive||!hostile(u,v))continue;const dist=Math.hypot(v.x-u.x,v.z-u.z);if(dist>viewR(u)+2)continue;
    if(!canSee(u,v))continue;let s=dist+(v===a.tgt?-4:0);if(s<bs){bs=s;best=v}}
  if(best){if(best!==a.tgt){a.tgt=best;a.react=BASE_REACT*d.react*u.mult.react*(.75+RND()*.5)+(a.alertT>0?0:.35)+(Math.abs(wrapA(Math.atan2(best.z-u.z,best.x-u.x)-u.face))>1.6?.25:0);a.aimErr=BASE_AIM*d.aim*(1.6+RND());a.aimHead=RND()<({scav:.04,rival:.15,guard:.1,boss:.15}[u.fac]||.08)}
    a.lastSeen={x:best.x,z:best.z,y:best.y,t:G.t};a.alertT=14;
    for(const f of G.units)if(f!==u&&f.alive&&!f.isPlayer&&f.team===u.team&&Math.hypot(f.x-u.x,f.z-u.z)<14&&!f.ai.tgt){f.ai.heard={x:best.x,z:best.z,y:best.y,t:G.t};f.ai.alertT=10}}
  else if(a.tgt&&(!a.tgt.alive||G.t-(a.lastSeen?a.lastSeen.t:0)>.8)){if(a.tgt.alive&&a.lastSeen)a.heard={x:a.lastSeen.x,z:a.lastSeen.z,y:a.lastSeen.y,t:G.t};a.tgt=null}
  const hpF=u.hp/u.hpMax,t=a.tgt;
  if(t){const dist=Math.hypot(t.x-u.x,t.z-u.z);
    if((hpF<.4||u.w.rel>.6)&&a.st!=='cover'&&!d.boss){const c=findCover(u,t);if(c){a.st='cover';a.cover=c;a.coverT=2.5+RND()*2;a.path=null}}
    if(a.st!=='cover'&&a.st!=='fight'&&dist>7&&RND()<.5&&!d.boss){const c=findCover(u,t,true);if(c){a.st='cover';a.cover=c;a.coverT=1.5+RND()*2.5;a.path=null}}
    if(a.st!=='cover')a.st='fight';
    if(u.gren>0&&a.gcd<=0&&dist>5&&dist<12&&(t.ai&&t.ai.st==='cover'||RND()<.3)){a.gcd=10+RND()*6;u.gren--;G.events.push({t:'tele',x:t.x,z:t.z});throwGadget(u,t.x,t.z,'frag',t.y)}
  }else{
    if(a.st==='fight'||a.st==='cover'&&a.coverT<=0)a.st=a.heard&&G.t-a.heard.t<10?'alert':'patrol';
    if(a.heard&&G.t-a.heard.t<1&&a.st!=='exit')a.st='alert';
    // 手当て
    if(u.bleed||hpF<.55){if(u.useT<=0&&(u.meds||0)>0&&G.t-u.lastHurt>3){u.meds--;u.useT=3;u.useMax=3;u.aiHeal=1}}
  }
  if(u.w.ammo<u.w.mag*.35&&!t&&u.w.rel<=0)startReload(u);
  if(a.st==='alert'&&a.heard){a.goal=[a.heard.x,a.heard.z];if(Math.hypot(a.heard.x-u.x,a.heard.z-u.z)<1.5||G.t-a.heard.t>12){a.heard=null;a.st='patrol';a.wait=2+RND()*2;a.goal=null}}
  if(a.st==='patrol'||a.st==='exit'){a.goalT-=.15;if(a.wait>0){a.wait-=.15;a.goal=null}
    else if(!a.goal||a.goalT<=0||Math.hypot(a.goal[0]-u.x,a.goal[1]-u.z)<1.6){if(a.goal){a.wait=1.5+RND()*3.5;a.goal=null;afterGoal(u)}else{a.goal=pickGoal(u);a.goalT=12+RND()*6;a.path=null}}}
}
// 目的地に着いたとき（潜りは漁る）
function afterGoal(u){const a=u.ai;if(u.fac==='rival'&&a.lootQ&&a.lootQ.length){const L=a.lootQ.shift();if(L.g&&L.g.items.length&&Math.hypot(L.x-u.x,L.z-u.z)<2.5&&Math.abs((L.y||0)-u.y)<1.2){
  const e=L.g.items[Math.floor(RND()*L.g.items.length)];gRemove(L.g,e);if(!u.kit.bagG||!gAdd(u.kit.bagG,e.it))gAdd(u.kit.pock,e.it);a.wait=2+RND()*2;makeNoise(u.x,u.z,4,u)}}}
function pickGoal(u){const a=u.ai;
  if(u.fac==='rival'){
    if(a.st==='exit'||G.t>a.leaveT){a.st='exit';const ex=G.ex.filter(e=>!e.cond&&e.open);let b=null,bd=1e9;for(const e of ex){const d=Math.hypot(e.x-u.x,e.z-u.z);if(d<bd){bd=d;b=e}}
      if(b){if(bd<2){u.extracted=true}a.goalY=0;return[b.x,b.z]}}
    if(a.lootQ&&a.lootQ.length){a.goalY=a.lootQ[0].y||0;return[a.lootQ[0].x,a.lootQ[0].z]}}
  a.goalY=a.homeY||0;
  if(u.fac==='boss'||u.fac==='guard'){const h=a.home;const ang=RND()*TAU,r=RND()*(u.fac==='boss'?3:6);return walkTo(h[0]+Math.cos(ang)*r,h[1]+Math.sin(ang)*r)}
  const h=a.home;for(let k=0;k<8;k++){const ang=RND()*TAU,r=3+RND()*11;const p=[h[0]+Math.cos(ang)*r,h[1]+Math.sin(ang)*r];if(walkC(Math.floor(p[0]),Math.floor(p[1]),u.y))return p}return[h[0],h[1]]}
function walkTo(x,z){if(walkC(Math.floor(x),Math.floor(z)))return[x,z];return[Math.floor(x)+.5,Math.floor(z)+.5]}
function coverScore(x,z){let n=0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=cellT(x+dx,z+dz);if(CP[t].bul===2||CP[t].bul===1)n++}return n}
function findCover(u,t,low){
  let best=null,bs=1e9;const ux=Math.floor(u.x),uz=Math.floor(u.z);
  const te=eyeY(t);
  for(let dz=-5;dz<=5;dz++)for(let dx=-5;dx<=5;dx++){const x=ux+dx,z=uz+dz;const cy=cellSurf(x,z,u.y);if(cy===null||W.stI[z*W.w+x]>=0)continue;const d=Math.hypot(dx,dz);if(d>5.5)continue;
    const cx=x+.5,cz=z+.5;const hid=!los3(t.x,te,t.z,cx,cy+1.45,cz,true);let lowC=false;if(low&&hid)continue;
    if(!hid&&!los3(t.x,te,t.z,cx,cy+.7,cz,true))lowC=true;
    if(!hid&&!lowC)continue;let crowd=0;for(const v of G.units)if(v.alive&&v!==u&&v.team===u.team&&Math.hypot(v.x-cx,v.z-cz)<1.2)crowd++;
    const s=d+(hid?0:1.5)+crowd*4+Math.abs(cy-u.y)*3;if(s<bs){bs=s;best=[cx,cz]}}return best}
const BASE_REACT=.5,BASE_AIM=.065;
// 敵の方向すぐ前に低い遮蔽があるか（しゃがむと隠れられる）
function lowCoverToward(u,t){const a=Math.atan2(t.z-u.z,t.x-u.x);const nx=Math.floor(u.x+Math.cos(a)*.9),nz=Math.floor(u.z+Math.sin(a)*.9);return cellHit(nx,nz,u.y+.3,u.y+.8,false)===2||(CP[cellT(nx,nz)].bul===2&&u.y<.5)}

function aiUpdate(u,dt){
  const a=u.ai,d=u.d;a.think-=dt;a.gcd-=dt;a.coverT-=dt;a.react-=dt;a.alertT-=dt;
  if(a.think<=0)aiThink(u,dt);
  let mvx=0,mvz=0;const t=a.tgt&&a.tgt.alive?a.tgt:null;
  if(u.useT>0){u.useT-=dt;if(u.useT<=0&&u.aiHeal){u.aiHeal=0;u.bleed=0;u.hp=Math.min(u.hpMax,u.hp+45)}if(t)u.useT=0;else return[0,0]}
  if(t){const ax=t.x+t.vx*.08,az=t.z+t.vz*.08;const dist0=Math.hypot(t.x-u.x,t.z-u.z);const want=Math.atan2(az-u.z,ax-u.x)+(a.aimErr+BASE_AIM*d.aim*.6*clamp(dist0/12,0,1.6))*Math.sin(G.t*3.1+u.id*1.7);
    a.aimErr*=Math.pow(.55,dt);const turn=(d.boss?4:9)*dt;u.aim+=clamp(wrapA(want-u.aim),-turn,turn);
    // 縦の狙い: 見えている部位（胸→頭→腹→脚）
    const ey=eyeY(u);let py=null;const order=a.aimHead?[.9,.72,.55,.3]:[.72,.9,.55,.3];
    if((a.visT=(a.visT||0)-dt)<=0){a.visT=.2;a.py=null;for(const r of order){const yy=t.y+t.H*r;if(los3(u.x,ey,u.z,t.x,yy,t.z,true)){a.py=r;break}}}
    py=t.y+t.H*(a.py===null||a.py===undefined?.72:a.py);
    const vErr=(a.aimErr+BASE_AIM*d.aim*.5*clamp(dist0/12,0,1.6))*Math.sin(G.t*2.3+u.id*2.9)*.5;
    u.pitch=Math.atan2(py-ey,Math.max(.5,dist0))+vErr;u.aimPt=null;
    const dist=Math.hypot(t.x-u.x,t.z-u.z),inR=dist<u.w.d.rng*1.02;
    if(inR&&a.react<=0&&Math.abs(wrapA(want-u.aim))<.25){
      a.bT=(a.bT||0)-dt;if(a.bT<=0){a.bOn=!a.bOn;a.bT=a.bOn?(.35+RND()*.5)*(dist<7?2.5:1):(.3+RND()*.45)*(dist>14?1.5:1)}
      if(u.w.ammo>0&&(a.bOn||u.w.d.pel>1||u.w.d.rof<5))fire(u)}
  }else{u.laser=0;
    if(a.heard&&G.t-a.heard.t<3&&a.st!=='patrol'){const want=Math.atan2(a.heard.z-u.z,a.heard.x-u.x);u.aim+=clamp(wrapA(want-u.aim),-5*dt,5*dt)}
    else{const sp=Math.hypot(u.vx,u.vz);if(sp>.5){const want=Math.atan2(u.vz,u.vx);u.aim+=clamp(wrapA(want-u.aim),-5*dt,5*dt)}else if(a.wait>0)u.aim+=Math.sin(G.t*.7+u.id)*dt*.8}}
  let tx=null,tz=null;
  if(a.st==='cover'&&a.cover){tx=a.cover[0];tz=a.cover[1];if(Math.hypot(tx-u.x,tz-u.z)<.4){tx=null;if(u.w.ammo<u.w.mag&&u.w.rel<=0)startReload(u)}}
  else if(a.st==='fight'&&t){const dist=Math.hypot(t.x-u.x,t.z-u.z),rng=u.w.d.rng;
    let want=u.w.d.pel>1?3:d.boss?7:rng*.5;
    if(d.boss&&Math.hypot(u.x-a.home[0],u.z-a.home[1])>14){tx=a.home[0];tz=a.home[1]}
    else{a.strT-=dt;if(a.strT<=0){a.strT=.6+RND()*1.2;a.strafe=RND()<.5?-1:1;if(RND()<.25)a.strafe=0}
      const ang=Math.atan2(t.z-u.z,t.x-u.x);let fwd=dist>want+1.5?1:dist<want-2?-.6:0;
      const s=a.strafe*.8;mvx=Math.cos(ang)*fwd-Math.sin(ang)*s;mvz=Math.sin(ang)*fwd+Math.cos(ang)*s;
      if(fwd>0&&(Math.abs(t.y-u.y)>.5||!walkLine(u.x,u.z,t.x,t.z,.3,u.y))){tx=t.x;tz=t.z;mvx=mvz=0}}}
  else if(a.goal){tx=a.goal[0];tz=a.goal[1]}
  if(tx!==null){a.pathT-=dt;if(!a.path||a.pathT<=0||(a.pathGoal&&Math.hypot(a.pathGoal[0]-tx,a.pathGoal[1]-tz)>1.5)){const ty=a.st==='fight'&&t?t.y:a.st==='alert'&&a.heard&&a.heard.y!==undefined?a.heard.y:a.st==='cover'?u.y:(a.goalY!==undefined?a.goalY:u.y);
      a.path=Math.abs(ty-u.y)<.3&&walkLine(u.x,u.z,tx,tz,.34,u.y)?[[tx,tz,u.y]]:findPath(u.x,u.z,tx,tz,null,u.y,ty);a.pathT=1.5+RND()*.8;a.pathGoal=[tx,tz];if(!a.path&&a.st==='patrol')a.goal=null}
    if(a.path&&a.path.length){const p=a.path[0];const dx=p[0]-u.x,dz=p[1]-u.z,dl=Math.hypot(dx,dz);if(dl<.45&&a.path.length>1)a.path.shift();else{mvx=dx;mvz=dz}
      if(dl<.3&&a.path.length===1){mvx=mvz=0}}}
  u.cr=a.st==='cover'&&a.cover&&Math.hypot(a.cover[0]-u.x,a.cover[1]-u.z)<.6&&!(t&&u.w.rel<=0&&a.bOn&&RND()<.02);
  if(!u.cr&&t&&a.st==='fight'&&Math.hypot(mvx,mvz)<.1&&u.fac!=='scav'){u.cr=lowCoverToward(u,t)}
  const ml=Math.hypot(mvx,mvz);if(ml>0){mvx/=ml;mvz/=ml}
  let spd=d.spd*u.mult.spd*(t?.78:a.st==='patrol'?(u.fac==='rival'?.75:.5):a.st==='exit'?.85:.9);
  return[mvx*spd,mvz*spd]}

/* ================= 1コマの更新 ================= */
function moveUnit(u,vx,vz,dt){
  const ac=14;u.vx+=(vx-u.vx)*Math.min(1,ac*dt);u.vz+=(vz-u.vz)*Math.min(1,ac*dt);
  const r=.34;let nx=u.x+u.vx*dt,nz=u.z+u.vz*dt;
  u.x=nx;resolve(u,r);u.z=nz;resolve(u,r);
  const c=cellSurf(Math.floor(u.x),Math.floor(u.z),u.y,u.x,u.z);if(c!==null)u.y=c;
}
function resolve(u,r){
  const x0=Math.floor(u.x-r),x1=Math.floor(u.x+r),z0=Math.floor(u.z-r),z1=Math.floor(u.z+r);
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
    const qx=clamp(u.x,x,x+1),qz=clamp(u.z,z,z+1);if(cellSurf(x,z,u.y,qx,qz)!==null)continue;const dx=u.x-qx,dz=u.z-qz,d=Math.hypot(dx,dz);
    if(d<r){if(d>1e-4){u.x+=dx/d*(r-d);u.z+=dz/d*(r-d)}else{const cx=x+.5,cz=z+.5,ax=u.x-cx,az=u.z-cz;if(Math.abs(ax)>Math.abs(az))u.x=ax>0?x+1+r:x-r;else u.z=az>0?z+1+r:z-r}}}}

function updateUnit(u,dt,input){
  if(!u.alive){u.dead+=dt;return}
  u.inv=Math.max(0,u.inv-dt);u.hitT=Math.max(0,u.hitT-dt);u.recoil=Math.max(0,u.recoil-dt*8);u.fireFlash=Math.max(0,u.fireFlash-dt);u.flashT=Math.max(0,u.flashT-dt);
  const w=u.w;w.cd=Math.max(0,w.cd-dt);w.bloom=Math.max(0,w.bloom-dt*.12);
  if(w.rel>0){w.rel-=dt;if(w.rel<=0){w.rel=0;finishReload(u)}}
  if(u.bleed){u.hp-=1.1*dt;if(u.hp<=0){kill(u,null,'bleed');return}}
  if(u.stimT>0){u.stimT-=dt;u.hp=Math.min(u.hpMax,u.hp+2.5*dt)}
  if(u.isPlayer&&u.useT>0){u.useT-=dt;if(u.useT<=0)finishUse(u)}
  u.limp=Math.max(0,u.limp-dt);u.armT=Math.max(0,u.armT-dt);u.H+=((u.cr?1.25:1.75)*(u.sc||1)-u.H)*Math.min(1,dt*10);
  let mv;
  if(input){mv=input(u,dt)}else mv=aiUpdate(u,dt);
  {const k=(u.limp>0?.72:1)*(u.cr?.55:1)*(1-.42*(u.adsK||0));mv[0]*=k;mv[1]*=k}
  for(const v of G.units){if(v===u||!v.alive||Math.abs(v.y-u.y)>1)continue;const dx=u.x-v.x,dz=u.z-v.z,d=Math.hypot(dx,dz);if(d<.72&&d>1e-3){const k=(.72-d)*4;mv[0]+=dx/d*k;mv[1]+=dz/d*k}}
  moveUnit(u,mv[0],mv[1],dt);
  const sp=Math.hypot(u.vx,u.vz);u.walk+=sp*dt*2.2;
  // 足音
  if(u.isPlayer&&sp>.6){u.stepT=(u.stepT||0)-dt;if(u.stepT<=0){u.stepT=.4;makeNoise(u.x,u.z,u.cr?1.5:sp>3?7.5:2.2,u)}}
  u.face+=clamp(wrapA(u.aim-u.face),-12*dt,12*dt);
}

/* ----- 出現 ----- */
function farFrom(pts,x,z,minD){return pts.filter(p=>Math.hypot(p[0]-x,p[1]-z)>=minD)}
function scavKit(R,rich){const k=mkKit();const r=R();
  k.wpn=mkItem(r<.32?'sg12':r<.62?'p9':r<.9?'smg9':'ar56');if(IT[k.wpn.id].side){k.side=k.wpn;k.wpn=null}
  const W_=k.wpn||k.side;W_.at=defAmmo(IT[W_.id].g.cal);W_.ammo=IT[W_.id].g.mag;
  if(R()<.35+rich*.2)k.arm=rollItem(R()<.7?'arm1':'arm2',R);
  if(R()<.15)k.helm=rollItem('hlm2',R);
  if(R()<.55)setBag(k,mkItem(R()<.75?'bag1':'bag2'));
  const n=1+Math.floor(R()*3);for(let i=0;i<n;i++){const it=rollItem(rollPool({h:2,p:2,e:1,m:.7,v:.3,cash:1,med:.8},1,R),R);if(!kitAdd(k,it,true))break}
  kitAdd(k,mkItem(W_.at,10+Math.floor(R()*20)),true);
  return k}
function rivalKit(R){const k=mkKit();const r=R();
  k.wpn=mkItem(r<.5?'ar56':r<.75?'smg9':r<.9?'br77':'dmr77');k.wpn.at=defAmmo(IT[k.wpn.id].g.cal);if(R()<.35)k.wpn.at={'9':'a9p','56':'a56p','77':'a77p'}[IT[k.wpn.id].g.cal];k.wpn.ammo=IT[k.wpn.id].g.mag;
  k.side=mkItem('p9');k.side.at='a9';k.side.ammo=12;
  k.arm=rollItem(R()<.45?'arm2':R()<.8?'arm3':'arm4',R);{const h=R();if(h<.7)k.helm=rollItem(h<.35?'hlm2':h<.62?'hlm3':'hlm4',R)}setBag(k,mkItem(R()<.6?'bag2':'bag3'));
  kitAdd(k,mkItem(k.wpn.at,20+Math.floor(R()*30)),true);kitAdd(k,mkItem(R()<.5?'ifak':'band'),true);if(R()<.4)kitAdd(k,mkItem('kit'),true);
  const n=Math.floor(R()*3);for(let i=0;i<n;i++)kitAdd(k,rollItem(rollPool({e:2,v:1.5,p:1,cash:1},1.3,R),R),true);
  return k}
function bossKit(R,boss){const k=mkKit();
  k.wpn=mkItem(boss?'br77':'ar56');k.wpn.at=boss?'a77p':'a56';k.wpn.ammo=IT[k.wpn.id].g.mag;
  k.arm=boss?mkItem('arm5'):rollItem('arm3',R);k.helm=boss?mkItem('hlm4'):rollItem('hlm3',R);if(boss)k.arm.dur=Math.round(IT.arm5.dur*.9);
  setBag(k,mkItem('bag3'));
  kitAdd(k,mkItem(k.wpn.at,30),true);
  if(boss){kitAdd(k,mkItem('gold'),true);kitAdd(k,mkItem('docs'),true);kitAdd(k,mkItem('surg'),true);kitAdd(k,mkItem('cash',15),true)}else{kitAdd(k,mkItem('ifak'),true);kitAdd(k,rollItem(rollPool({v:2,e:2},1.5,R),R),true)}
  return k}
function spawnAI(fac,kit,x,z,team,name,y){const u=makeUnit(team,fac,kit,false);u.y=y||0;u.ai.homeY=u.y;const j=y?0:.6;u.x=x+(RND()-.5)*j;u.z=z+(RND()-.5)*j;u.face=u.aim=RND()*TAU;u.ai.home=[x,z];u.name=name;
  u.meds=fac==='scav'?(RND()<.5?1:0):fac==='rival'?2:3;u.gren=fac==='rival'?(RND()<.6?1:0):fac==='guard'?1:fac==='boss'?3:0;
  if(fac==='rival'){u.ai.leaveT=G.t+200+RND()*200;u.ai.lootQ=W.loot.filter(L=>L.kind!=='J'&&(!L.lv||RND()<.5)).sort(()=>RND()-.5).slice(0,8).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,4)}
  G.units.push(u);return u}
function spawnScavGroup(p,R){const n=1+Math.floor(R()*R()*3);for(let i=0;i<n;i++){const nm=SCAV_NAMES[Math.floor(R()*SCAV_NAMES.length)];spawnAI('scav',scavKit(R,0),p[0]+(i?R()*2-1:0),p[1]+(i?R()*2-1:0),2,'漁り '+nm)}}

/* ----- 襲撃の開始 ----- */
// opts: {th, kit, scav, hpMax, seed}
function startRaid(opts){
  const R=opts.seed!==undefined?mulberry(opts.seed):RND;
  G.t=0;G.units=[];G.proj=[];G.feed=[];G.over=false;G.overT=0;G.slowmo=0;G.camShake=0;G.events=[];G.res=null;G.kills=[];G.noise=[];G.lootList=[];
  G.mid=MAPDEF[opts.map]?opts.map:'port';MD=MAPDEF[G.mid];G.raidT=MD.time;
  G.time=opts.scav?Math.round(MD.time*(.45+R()*.25)):MD.time;G.power=false;G.scavMode=!!opts.scav;G.scavAngry=false;G.extract=null;G.act=null;G.waveT=120;G.th=opts.th;TIMERS.length=0;
  buildWorld(opts.th,G.mid);rebuildChunks(true);clearFx();
  // 入れ物の中身
  for(const L of W.loot){const rr=MD.rich,rb=(L.x>rr[0]&&L.x<rr[1]&&L.z>rr[2]&&L.z<rr[3])?1.8:1;fillLoot(L,R,rb);if(opts.scav&&R()<.35){L.g.items.length=Math.floor(L.g.items.length*R())}}
  // 脱出地点: 条件付き3つ＋普通の3つから2つ（1つは閉鎖）
  const norm=['1','2','3'].sort(()=>R()-.5);
  G.ex=['1','2','3','4','5','6'].map(id=>{const p=W.ex[id];return{id,n:MD.exn[id],x:p.x,z:p.z,r:2.2,cond:MD.exc[id]||null,open:id!==norm[2]}});
  // プレイヤー
  const openEx=G.ex.filter(e=>e.open);const cand=W.spP.filter(p=>openEx.every(e=>Math.hypot(e.x-p[0],e.z-p[1])>32)&&(!W.bossAt||Math.hypot(W.bossAt[0]-p[0],W.bossAt[1]-p[1])>(MD.keepB||0)));const sp=(cand.length?cand:W.spP)[Math.floor(R()*(cand.length||W.spP.length))];
  const me=makeUnit(opts.scav?2:0,'rival',opts.kit,true);me.name=opts.scav?'あなた（漁り）':'あなた';me.hp=me.hpMax=opts.hpMax||100;me.x=sp[0];me.z=sp[1];
  me.face=me.aim=Math.atan2(W.h/2-sp[1],W.w/2-sp[0]);G.player=me;G.units.push(me);
  // 漁り
  const qs=farFrom(W.spQ,sp[0],sp[1],MD.keep).sort(()=>R()-.5).slice(0,opts.scav?MD.nScavS:MD.nScav);for(const q of qs)spawnScavGroup(q,R);
  // 2階・高所の漁り
  for(const q of farFrom(MD.ups,sp[0],sp[1],MD.keep-4).sort(()=>R()-.5).slice(0,MD.nUp))spawnAI('scav',scavKit(R,0),q[0],q[1],2,'漁り '+SCAV_NAMES[Math.floor(R()*SCAV_NAMES.length)],UPY);
  // 潜り（2組）
  const ys=farFrom(W.spY,sp[0],sp[1],MD.keepY||MD.keep).sort(()=>R()-.5).slice(0,MD.nRiv);ys.forEach((y,i)=>{const n=R()<.55?1:2;for(let k=0;k<n;k++)spawnAI('rival',rivalKit(R),y[0]+k,y[1],10+i,'潜り「'+RIVAL_NAMES[Math.floor(R()*RIVAL_NAMES.length)]+'」')});
  // 番人
  if(R()<.75&&W.bossAt){const b=W.bossAt;spawnAI('boss',bossKit(R,true),b[0],b[1],5,MD.boss);for(let k=0;k<2;k++)spawnAI('guard',bossKit(R,false),b[0]+(k?3:-3),b[1]+1,5,'手下 '+'壱弐'[k])}
}
function endRaid(kind,by){if(G.over)return;G.over=true;G.overT=0;G.slowmo=kind==='dead'?1.2:0;G.res={kind,by,t:G.raidT-G.time};G.events.push({t:'end',kind})}

/* ----- 脱出 ----- */
function exReady(e,u){if(!e.open)return'閉鎖されている';if(!e.cond)return'';const c=e.cond;
  if(c.k==='power')return G.power?'':c.tx;if(kitCount(u.kit,c.k)<(c.n||1))return c.tx;return''}
function updateExtract(dt){const P=G.player;if(!P||!P.alive||G.over)return;
  let inE=null;for(const e of G.ex)if(Math.hypot(P.x-e.x,P.z-e.z)<e.r&&P.y<1){inE=e;break}
  if(!inE){G.extract=null;return}
  const why=exReady(inE,P);if(why){G.extract={e:inE,why,t:0};return}
  if(!G.extract||G.extract.e!==inE||G.extract.why)G.extract={e:inE,why:'',t:0};
  G.extract.t+=dt;if(G.extract.t>=7){const c=inE.cond;if(c&&c.k!=='power')kitTake(P.kit,c.k,c.n||1);G.res_ex=inE.n;endRaid('out',inE.n)}}

function updateRaid(dt,input){
  if(G.over){G.overT+=dt}
  G.t+=dt;
  if(!G.over){G.time-=dt;if(G.time<=0){G.time=0;endRaid('mia','')}
    // 増援の漁り
    G.waveT-=dt;if(G.waveT<=0){G.waveT=110+RND()*40;const P=G.player;const qs=farFrom(W.spQ,P.x,P.z,26).sort(()=>RND()-.5).slice(0,MD.wave);for(const q of qs)spawnScavGroup(q,RND);}}
  for(const u of G.units)updateUnit(u,dt,u.isPlayer&&input?input:null);
  // 脱出した潜り
  for(let i=G.units.length-1;i>=0;i--){const u=G.units[i];if(u.extracted&&u.alive&&!u.isPlayer){G.units.splice(i,1)}}
  updateProj(dt);updateExtract(dt);
  const P=G.player;
  for(const u of G.units){if(u===P){u.seen=1;continue}
    const vis=P&&P.alive&&canSeeP(P,u);
    if(vis){u.seen=Math.min(1,u.seen+dt*8);u.ghost=1.2;u.ghostX=u.x;u.ghostZ=u.z}else{if(u.ghost>0)u.ghost-=dt;u.seen=Math.max(0,u.seen-dt*5)}}
}
// プレイヤーから見えるか（視界の多角形と同じ考え方）
function canSeeP(P,u){const dx=u.x-P.x,dz=u.z-P.z,d=Math.hypot(dx,dz);if(d<2.2)return true;
  if(u.alive&&inBush(u)&&d>2.6&&u.flashT<=0)return false;
  const off=Math.abs(wrapA(Math.atan2(dz,dx)-P.aim));const R=off<VCONE?viewR(P):VNEAR;if(d>R)return false;if(Math.abs(u.y-P.y)>1.2||VIEW!=='top')return los3(P.x,eyeY(P),P.z,u.x,u.y+u.H*.85,u.z)||los3(P.x,eyeY(P),P.z,u.x,u.y+u.H*.5,u.z);return losClear(P.x,P.z,u.x,u.z)}
const VCONE=.95,VNEAR=6.5;
