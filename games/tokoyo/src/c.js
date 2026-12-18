// ============ 定義 ============
const TS=32,MW=84,MH=84,CX=42,CY=42;
const BIO=[{n:'草原',g:['#56763a','#5a7a3c','#527236'],d:'#3a5226'},{n:'黒森',g:['#2c3e2a','#30442c','#283a26'],d:'#1a2618'},{n:'沼',g:['#3a3a2a','#3e3e2c','#363626'],d:'#262418'}];
// 塞ぎ 1木 2岩 3銅鉱 4鉄の泥 5茂み(実) 6枯れ木 7祭壇 8作業台 9焚き火
const BK={1:{n:'木',hp:4,solid:1,tool:'axe',tier:0},2:{n:'岩',hp:5,solid:1,tool:'pick',tier:0,hand:1},3:{n:'銅鉱',hp:6,solid:1,tool:'pick',tier:1},4:{n:'鉄の泥',hp:7,solid:1,tool:'pick',tier:1},5:{n:'茂み',hp:1,solid:0},6:{n:'枯れ木',hp:5,solid:1,tool:'axe',tier:0},7:{n:'祭壇',solid:1},8:{n:'作業台',solid:1},9:{n:'焚き火',solid:0}};
const RES={wood:'木',stone:'石',hide:'皮',meat:'生肉',cooked:'焼き肉',berry:'木の実',antler:'鹿の角',horn:'硬い角',core:'木霊の核',copper:'銅鉱',bone:'骨',heart:'樹の心',iron:'鉄屑',eye:'沼の目'};
const RORD=['wood','stone','berry','meat','cooked','hide','antler','core','copper','bone','iron','eye','horn','heart'];
const GEAR={
 axe:{n:'石斧',k:'w',dmg:9,spd:.55,rng:42},
 club:{n:'棍棒',k:'w',dmg:16,spd:.6,rng:44,cost:{wood:6}},
 pick:{n:'角の鶴嘴',k:'t',dmg:10,spd:.65,rng:42,cost:{horn:1,wood:4},need:'horn'},
 csword:{n:'銅の剣',k:'w',dmg:28,spd:.5,rng:48,cost:{copper:8,wood:2},need:'copper'},
 katana:{n:'鉄の刀',k:'w',dmg:46,spd:.45,rng:52,cost:{iron:10,copper:2,wood:2},need:'iron'},
 leather:{n:'革の鎧',k:'a',arm:6,cost:{hide:6}},
 carmor:{n:'銅の鎧',k:'a',arm:14,cost:{copper:10,hide:2},need:'copper'},
 iarmor:{n:'鉄の鎧',k:'a',arm:26,cost:{iron:14,hide:2},need:'iron'},
 wshield:{n:'木の盾',k:'s',blk:14,cost:{wood:8}},
 cshield:{n:'銅の盾',k:'s',blk:30,cost:{copper:6,wood:4},need:'copper'},
};
const WEPORD=['katana','csword','club','axe'],ARMORD=['iarmor','carmor','leather'],SHORD=['cshield','wshield'];
const PLACE={bench:{n:'作業台',cost:{wood:10},b:8,d:'ここで物を作る。倒れたらここで目覚める'},fire:{n:'焚き火',cost:{wood:5,stone:3},b:9,d:'肉を焼ける。夜の灯り'}};
const FOOD={cooked:{n:'焼き肉',hp:35,st:0,t:240},berry:{n:'木の実',hp:0,st:30,t:200}};
const ET={
 deer:{n:'鹿',hp:22,sp:70,dmg:0,r:12,col:'#b08a5a',bio:0,flee:1,drop:[['hide',1,1],['meat',1,1],['antler',.55,1]]},
 boar:{n:'猪',hp:30,sp:62,dmg:7,r:12,col:'#7a5a44',bio:0,drop:[['hide',1,1],['meat',.8,1]]},
 kodama:{n:'木霊',hp:46,sp:58,dmg:10,r:11,col:'#6a8a6a',bio:1,throw:1,drop:[['core',.6,1],['wood',.5,2]]},
 bones:{n:'骸骨',hp:64,sp:56,dmg:15,r:12,col:'#d8d4c4',bio:1,drop:[['bone',1,2],['copper',.2,1]]},
 drown:{n:'沼の屍',hp:120,sp:52,dmg:24,r:13,col:'#6a7a5a',bio:2,arm:4,drop:[['eye',.5,1],['iron',.35,1]]},
 blob:{n:'泥塊',hp:80,sp:44,dmg:14,r:14,col:'#5a6a3a',bio:2,drop:[['eye',.35,1]]},
 b1:{n:'蒼角の主',hp:340,sp:86,dmg:15,r:24,col:'#8ab0e0',boss:1,drop:[['horn',1,3]]},
 b2:{n:'老樹の主',hp:1150,sp:40,dmg:26,r:30,col:'#8a6a3a',boss:2,drop:[['heart',1,1],['copper',1,6]]},
 b3:{n:'沼の主',hp:1650,sp:62,dmg:28,r:32,col:'#7a9a4a',boss:3,drop:[]},
};
const ALTARS=[{bio:0,need:'antler',n:3,boss:'b1'},{bio:1,need:'core',n:4,boss:'b2'},{bio:2,need:'eye',n:4,boss:'b3'}];
const DAY=240,DUSK=170;
// ============ 状態 ============
let state='title',seed=1,blk=null,bhp=null,bio=null,altars=[],P=null,inv={},gear={},E=[],parts=[],floats=[],projs=[],hazards=[],tomb=null,bench=null,beaten=[0,0,0],deaths=0,T=0,removed=new Set(),placed=[];
let shake=0,hurtF=0,won=false,lastBio=-1,boss=null;
let onMsg=()=>{},onWin=()=>{};
const idx=(x,y)=>y*MW+x,inMap=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
const solidAt=(x,y)=>!inMap(x,y)||(blk[idx(x,y)]&&BK[blk[idx(x,y)]].solid);
const bioAt=(x,y)=>inMap(x,y)?bio[idx(x,y)]:2;
// ============ 土地 ============
function genMap(s){seed=s;const r=rng(s);blk=new Uint8Array(MW*MH);bhp=new Float32Array(MW*MH);bio=new Uint8Array(MW*MH);const ph=[r()*9,r()*9,r()*9];
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const d=Math.hypot(x-CX,y-CY)+Math.sin(x*.17+ph[0])*2.5+Math.cos(y*.15+ph[1])*2.5;bio[idx(x,y)]=d<15?0:d<27?1:2}
  for(let i=0;i<MW*MH;i++){const x=i%MW,y=i/MW|0,b=bio[i],n=Math.sin(x*.21+ph[2])*Math.cos(y*.19+ph[0]),q=r();
    if(Math.hypot(x-CX,y-CY)<3)continue;
    if(b===0){if(q<.06+(n>.5?.18:0))blk[i]=1;else if(q<.085)blk[i]=2;else if(q<.12)blk[i]=5}
    else if(b===1){if(q<.22+(n>.3?.2:0))blk[i]=1;else if(q<.25)blk[i]=2;else if(q<.28)blk[i]=3;else if(q<.3)blk[i]=5}
    else{if(q<.1+(n>.4?.12:0))blk[i]=6;else if(q<.13)blk[i]=4;else if(q<.145)blk[i]=2}
    if(blk[i])bhp[i]=BK[blk[i]].hp||1}
  for(let i=0;i<MW*MH;i++){const x=i%MW,y=i/MW|0;if(x<1||y<1||x>=MW-1||y>=MH-1){blk[i]=bio[i]===2?6:1;bhp[i]=99}}
  altars=[];const rad=[9,21,33];for(let k=0;k<3;k++){for(let t=0;t<60;t++){const a=r()*TAU,d=rad[k]+r()*3,x=Math.round(CX+Math.cos(a)*d),y=Math.round(CY+Math.sin(a)*d);if(!inMap(x,y)||x<5||y<5||x>MW-6||y>MH-6||bio[idx(x,y)]!==k)continue;
      for(let yy=-3;yy<=3;yy++)for(let xx=-3;xx<=3;xx++){const j=idx(x+xx,y+yy);blk[j]=0}blk[idx(x,y)]=7;altars.push({...ALTARS[k],x,y});break}}}
// ============ 保存 ============
function saveGame(){if(state!=='play')return;try{localStorage.setItem('tokoyo_save',JSON.stringify({seed,T,inv,gear,beaten,deaths,bench,tomb,P:{x:P.x,y:P.y,hp:P.hp,st:P.st,food:P.food},rm:[...removed],pl:placed}))}catch(e){}}
function loadGame(){let s;try{s=JSON.parse(localStorage.getItem('tokoyo_save')||'null')}catch(e){}if(!s)return false;genMap(s.seed);for(const i of s.rm){blk[i]=0;removed.add(i)}placed=s.pl||[];for(const [i,b] of placed){blk[i]=b}
  initRun();T=s.T;inv=s.inv;gear=s.gear;beaten=s.beaten;deaths=s.deaths;bench=s.bench;tomb=s.tomb;Object.assign(P,s.P);P.food=s.P.food||{};calcP();return true}
