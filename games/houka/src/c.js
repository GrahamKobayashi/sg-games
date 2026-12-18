// ============ 定義 ============
const RAR=['#d8d4e8','#7ad870','#ff5a5a'],RARN=['並','良','稀'];
const ITEMS=[
 {id:'spd',k:'速',n:'早撃ちの引き金',r:0,d:'撃つ速さ +15%'},
 {id:'dmg',k:'鋼',n:'鋼の弾頭',r:0,d:'攻撃力 +12%'},
 {id:'mov',k:'足',n:'軽い長靴',r:0,d:'走る速さ +12%'},
 {id:'hp',k:'厚',n:'厚手の外套',r:0,d:'最大体力 +25'},
 {id:'reg',k:'癒',n:'薬草の袋',r:0,d:'体力が毎秒 1.2 ずつ戻る'},
 {id:'crit',k:'心',n:'見切りの眼',r:0,d:'会心（威力2倍）の確率 +10%'},
 {id:'leech',k:'吸',n:'蛭の護符',r:0,d:'当てるたびに体力 +1'},
 {id:'jmp',k:'翼',n:'羽根の靴紐',r:0,d:'空中でもう一回跳べる'},
 {id:'gold',k:'金',n:'招き猫の根付',r:0,d:'拾う銭 +20%'},
 {id:'msl',k:'導',n:'追尾弾',r:1,d:'当てると15%で追尾弾が飛ぶ（威力3倍）'},
 {id:'zap',k:'雷',n:'雷の鎖',r:1,d:'当てると20%で近くの3体へ稲妻'},
 {id:'boom',k:'爆',n:'火薬袋',r:1,d:'倒した敵が爆ぜて周りを巻き込む'},
 {id:'ice',k:'氷',n:'霜の弾',r:1,d:'当てた敵の足が鈍る'},
 {id:'shd',k:'盾',n:'鉄の胸当て',r:1,d:'4秒傷を受けないと戻る盾（体力の15%）'},
 {id:'prc',k:'貫',n:'徹甲弾',r:1,d:'弾が敵をもう1体貫く'},
 {id:'dbl',k:'双',n:'二連の銃',r:2,d:'弾が2発ずつ出る'},
 {id:'fire',k:'焔',n:'業火の弾',r:2,d:'当てた敵を3秒燃やす'},
 {id:'life',k:'命',n:'身代わり地蔵',r:2,d:'一度だけ、倒れても立ち上がる'},
];
const ITM=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const EN={
 oni:{n:'小鬼',hp:34,sp:95,dmg:9,cost:7,r:13,kind:'walk',col:'#d05a48'},
 fly:{n:'羽虫',hp:24,sp:105,dmg:7,cost:9,r:12,kind:'fly',col:'#b080e0'},
 spit:{n:'火吹き',hp:55,sp:50,dmg:10,cost:14,r:15,kind:'walk',ranged:1,col:'#f09040'},
 brute:{n:'岩甲',hp:190,sp:58,dmg:20,cost:28,r:22,kind:'walk',col:'#90a0b8'},
 boss:{n:'烽火の主',hp:1700,sp:70,dmg:22,cost:0,r:44,kind:'boss',col:'#ff5040'},
};
const STAGES=[
 {n:'黒松の尾根',sky:['#070a1c','#232850'],far:'#1c2046',mid:'#12142e',gr:'#1a1d36',edge:'#6a78b0',pt:'ember',moon:'#f4e8c8'},
 {n:'霧の湿原',sky:['#061214','#1f4040'],far:'#183634',mid:'#0e2422',gr:'#142a26',edge:'#6ab09a',pt:'fog',moon:'#dff4e0'},
 {n:'灰の採石場',sky:['#120c0c','#3e2e2a'],far:'#3a2a26',mid:'#241a18',gr:'#2a2020',edge:'#b0907a',pt:'ash',moon:'#f0d8c0'},
 {n:'凍てる峡谷',sky:['#060e20','#2e4a70'],far:'#28406a',mid:'#182a48',gr:'#1c2c46',edge:'#a8d0f0',pt:'snow',moon:'#eaf4ff'},
 {n:'焼けた砦',sky:['#160606','#4e140c'],far:'#401810',mid:'#260c08',gr:'#2a100c',edge:'#e07050',pt:'ember',moon:'#ffb080'},
];
const NUMK=['一','二','三','四','五','六'];
const DANG=['易','並','警','危','激','烈','狂','滅','終'];
const WW=3000,COL=40,NC=WW/COL+1;
// ============ 状態 ============
let state='title',daily=false,stage=0,T=0,stT=0,gold=0,kills=0,coef=1,seed=1,rand=R;
let gH=[],plats=[],chests=[],beacon=null,P=null,inv={},ST=null,invOrder=[];
let enemies=[],shots=[],eshots=[],tracers=[],parts=[],nums=[],waves=[],bolts=[];
let credits=0,camX=0,camY=0,shake=0,flash=0,endWhy='',won=false,evt=0,boss=null,dLvl=0;
let onEnd=()=>{},onPop=()=>{};
// ============ 地形 ============
function genMap(){const r=rng(seed*7919+stage*131);rand=r;
  const ph=[r()*9,r()*9,r()*9];gH=[];
  for(let i=0;i<NC;i++){const x=i*COL;let y=740+Math.sin(x*.0021+ph[0])*55+Math.sin(x*.0057+ph[1])*30+Math.sin(x*.013+ph[2])*10;gH.push(y)}
  // 段差
  for(let k=0;k<6;k++){const c=4+(r()*(NC-8)|0),w=3+(r()*6|0),d=(r()<.5?-1:1)*(30+r()*40);for(let i=c;i<Math.min(NC,c+w);i++)gH[i]+=d}
  for(let i=0;i<NC;i++)gH[i]=clamp(gH[i],600,830);
  plats=[];
  for(let tier=1;tier<=3;tier++){let x=60+r()*200;while(x<WW-200){const len=140+r()*200;if(r()<.75-tier*.1){let mg=1e9;for(let xx=x;xx<=x+len;xx+=COL)mg=Math.min(mg,groundY(xx));const y=mg-tier*112-r()*16;if(groundY(x+len*.5)-y>=95)plats.push({x0:x,x1:x+len,y:Math.round(y)})}x+=len+90+r()*220}}
  // 重なりすぎた足場を間引く
  plats=plats.filter((p,i)=>!plats.some((q,j)=>j<i&&q.x0<p.x1&&p.x0<q.x1&&Math.abs(q.y-p.y)<70));
  const surf=()=>{if(r()<.45&&plats.length){const p=plats[r()*plats.length|0];return{x:p.x0+20+r()*(p.x1-p.x0-40),y:p.y}}const x=80+r()*(WW-160);return{x,y:groundY(x)}};
  const start=r()<.5?160:WW-160;const bx=start<WW/2?WW-260-r()*500:260+r()*500;
  beacon={x:bx,y:groundY(bx),lit:0,on:false,done:false,ready:false,glow:0};
  chests=[];const cc=STAGE_CH;for(let i=0;i<cc.small+cc.big;i++){let s,tries=0;do{s=surf();tries++}while(tries<30&&(Math.abs(s.x-start)<160||Math.abs(s.x-bx)<120||chests.some(c=>Math.abs(c.x-s.x)<120&&Math.abs(c.y-s.y)<60)));
    chests.push({x:s.x,y:s.y,big:i>=cc.small,open:false,t:0})}
  return start}
const STAGE_CH={small:7,big:2};
function groundY(x){const f=clamp(x/COL,0,NC-1.001),i=f|0,t=f-i;return gH[i]+(gH[i+1]-gH[i])*t}
// 足場：降りてくる時だけ乗れる
function landOn(x,py,ny,hw=8,drop=false){let best=null;if(!drop)for(const p of plats){if(x+hw<p.x0||x-hw>p.x1)continue;if(py<=p.y+.5&&ny>=p.y&&(best===null||p.y<best))best=p.y}const gy=groundY(x);if(ny>=gy&&(best===null||gy<best))best=gy;return best}
function onPlat(x,y){for(const p of plats)if(x>=p.x0-6&&x<=p.x1+6&&Math.abs(y-p.y)<1)return p;return null}
// ============ 強さ ============
function calcST(){const c=id=>inv[id]||0;const hpMax=100+25*c('hp');
  ST={fr:3.6*(1+.15*c('spd')),dmg:12*(1+.12*c('dmg')),sp:205*(1+.12*c('mov')),hpMax,reg:.5+1.2*c('reg'),crit:.05+.1*c('crit'),leech:c('leech'),jumps:2+c('jmp'),gold:1+.2*c('gold'),
    msl:1-Math.pow(.85,c('msl')),zap:1-Math.pow(.8,c('zap')),boom:c('boom'),ice:c('ice'),shd:.15*c('shd')*hpMax,prc:c('prc'),dbl:c('dbl'),fire:c('fire')};
  if(P){const d=ST.hpMax-P.hpMax;P.hpMax=ST.hpMax;if(d>0)P.hp+=d;P.hp=Math.min(P.hp,P.hpMax);P.shMax=ST.shd}}
const coefNow=()=>(1+T*.0062)*Math.pow(1.16,stage);
const chestCost=big=>Math.round((big?60:25)*(1+(coef-1)*1.25));
function rollItem(big,boss){const x=rand();let r=boss?(x<.25?2:1):big?(x<.2?2:1):(x<.8?0:x<.985?1:2);const pool=ITEMS.filter(i=>i.r===r);return pool[rand()*pool.length|0]}
