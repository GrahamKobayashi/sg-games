/* ================= 武器・隊員・敵 ================= */
const WEAP={
  ar:{n:'突撃銃 燕七式',dmg:17,rof:9,mag:30,rel:2.0,spr:.03,sprM:.065,bloom:.006,rng:24,pel:1,snd:'ar',wall:1},
  smg:{n:'短機関銃 鼬',dmg:12.5,rof:13,mag:34,rel:1.6,spr:.05,sprM:.065,bloom:.004,rng:16,pel:1,snd:'smg',wall:.8},
  sg:{n:'散弾銃 獅子吼',dmg:12,rof:1.5,mag:6,rel:.42,shell:1,spr:.14,sprM:.16,bloom:0,rng:10,pel:8,snd:'sg',wall:1.6},
  sr:{n:'狙撃銃 千里眼',dmg:95,rof:.9,mag:5,rel:2.5,spr:.003,sprM:.08,bloom:0,rng:36,pel:1,snd:'sr',laser:1,wall:2.5,pierce:1},
  lmg:{n:'軽機関銃 天鼓',dmg:15,rof:10,mag:80,rel:4.0,spr:.045,sprM:.085,bloom:.003,rng:24,pel:1,snd:'lmg',wall:1.3},
  pdw:{n:'個人防衛火器 雀',dmg:13.5,rof:11,mag:36,rel:1.8,spr:.045,sprM:.06,bloom:.004,rng:18,pel:1,snd:'smg',wall:.8},
  e_ar:{n:'突撃銃',dmg:13,rof:7.5,mag:28,rel:2.1,spr:.035,sprM:.07,bloom:.006,rng:22,pel:1,snd:'ear',wall:1},
  e_sg:{n:'散弾銃',dmg:10,rof:1.3,mag:5,rel:.5,shell:1,spr:.15,sprM:.17,rng:9.5,pel:8,snd:'sg',wall:1.5},
  e_smg:{n:'短機関銃',dmg:10.5,rof:11,mag:30,rel:1.8,spr:.055,sprM:.07,bloom:.004,rng:15,pel:1,snd:'smg',wall:.8},
  e_sr:{n:'狙撃銃',dmg:68,rof:.5,mag:4,rel:2.8,spr:.004,sprM:.1,rng:34,pel:1,snd:'sr',laser:1,aimT:1.5,wall:2},
  e_pis:{n:'拳銃',dmg:15,rof:3,mag:12,rel:1.6,spr:.03,sprM:.05,rng:15,pel:1,snd:'pis',wall:.6},
  e_mini:{n:'回転式機関砲',dmg:7.5,rof:12,mag:120,rel:4.5,spr:.065,sprM:.08,bloom:.002,rng:20,pel:1,snd:'mini',spin:1,wall:1.2},
  e_boss:{n:'将の大砲',dmg:9,rof:12,mag:90,rel:3.5,spr:.05,sprM:.06,bloom:.002,rng:22,pel:1,snd:'mini',spin:.5,wall:1.5},
  e_drone:{n:'自爆',dmg:0,rof:0,mag:1,rel:1,spr:0,sprM:0,rng:0,pel:0}
};
const GADS={
  frag:{n:'破片手榴弾',d:'放物線で投げ、1.6秒で炸裂。壁も崩す。',ch:2,cd:16,ic:'✹'},
  smoke:{n:'煙幕弾',d:'9秒間、視線をさえぎる煙を張る。',ch:2,cd:14,ic:'☁'},
  breach:{n:'突破爆薬',d:'壁に貼り付けて爆破。厚い壁も一撃で崩す。',ch:2,cd:18,ic:'▣'},
  sensor:{n:'索敵子機',d:'落ちた場所から半径10mの敵を壁越しに8秒映す。',ch:2,cd:15,ic:'◎'},
  deploy:{n:'展開盾',d:'目の前に鋼の遮蔽を3枚立てる。',ch:2,cd:18,ic:'▤'},
  heal:{n:'治療弾',d:'着弾点の味方を5秒間回復し続ける。',ch:2,cd:15,ic:'✚'}
};
const OPS=[
  {id:'hayate',n:'疾風',en:'HAYATE',role:'突撃',w:'ar',gad:'frag',hp:100,ar:50,spd:4.3,col:'#3fd8e0',tx:'迷いなく前へ。何でもこなす隊の要。'},
  {id:'kiri',n:'霧島',en:'KIRISHIMA',role:'遊撃',w:'smg',gad:'smoke',hp:90,ar:35,spd:4.85,col:'#7de08b',tx:'速い足と煙で裏へ回る。近距離の連射が武器。'},
  {id:'iwaki',n:'岩城',en:'IWAKI',role:'突破',w:'sg',gad:'breach',hp:110,ar:70,spd:4.1,col:'#ffb43a',tx:'壁ごと吹き飛ばして踏み込む。一発が重い。'},
  {id:'senri',n:'千里',en:'SENRI',role:'狙撃',w:'sr',gad:'sensor',hp:90,ar:25,spd:4.15,col:'#b28bff',view:4,tx:'遠くから一撃。索敵子機で壁の向こうを暴く。'},
  {id:'temma',n:'天馬',en:'TEMMA',role:'制圧',w:'lmg',gad:'deploy',hp:115,ar:75,spd:3.85,col:'#ff7a5c',tx:'弾幕と展開盾で前線を作る。足は遅い。'},
  {id:'koharu',n:'小春',en:'KOHARU',role:'衛生',w:'pdw',gad:'heal',hp:95,ar:40,spd:4.45,col:'#ff9ccf',tx:'治療弾で仲間を立て直す。隊が倒れにくくなる。'}
];
const UNLOCK_AT={senri:2,temma:4,koharu:6};
const ETYPES={
  rifle:{n:'歩兵',hp:100,ar:20,spd:4.0,w:'e_ar',beh:'std',ic:'◆',tx:'突撃銃で撃ち合う基本の兵。遮蔽に隠れながら前へ出る。',col:'#ff5a4a'},
  rush:{n:'突撃兵',hp:110,ar:35,spd:4.75,w:'e_sg',beh:'rush',ic:'▲',tx:'散弾銃で一気に距離を詰めてくる。近寄られる前に倒す。',col:'#ff8a3a'},
  sniper:{n:'狙撃手',hp:85,ar:0,spd:3.8,w:'e_sr',beh:'snipe',ic:'✕',tx:'赤い照準線が伸びたら撃たれる合図。遮蔽へ隠れるか、線の外へ。',col:'#ff4d8d',view:6},
  gren:{n:'擲弾兵',hp:100,ar:30,spd:4.0,w:'e_smg',beh:'std',gad:'frag',ic:'●',tx:'遮蔽の裏にいると手榴弾を投げ込む。赤い円が出たら離れる。',col:'#ffb03a'},
  shield:{n:'盾兵',hp:130,ar:40,spd:3.4,w:'e_pis',beh:'shield',shield:1,ic:'■',tx:'正面の盾は弾を通さない。回り込むか、爆発で崩す。',col:'#c9c9d6'},
  drone:{n:'自爆機',hp:40,ar:0,spd:6.3,w:'e_drone',beh:'drone',fly:1,ic:'◇',tx:'低く飛んで突っ込み、近くで爆ぜる。遮蔽を越えるので撃ち落とす。',col:'#ffe14a'},
  heavy:{n:'重装兵',hp:340,ar:0,spd:2.9,w:'e_mini',beh:'heavy',dr:.3,ic:'⬢',tx:'回転式機関砲と分厚い装甲。弾の威力は3割減る。爆発と側面から。',col:'#ff3030'},
  elite:{n:'精鋭兵',hp:120,ar:50,spd:4.35,w:'e_ar',beh:'std',aimM:.72,reactM:.75,ic:'★',tx:'よく訓練された兵。狙いが正確で反応も速い。正面から撃ち合わず、遮蔽と数で崩す。',col:'#ff6fb0'},
  boss:{n:'黒鉄の将',hp:800,ar:0,spd:3.2,w:'e_boss',beh:'boss',dr:.3,boss:1,ic:'♛',tx:'敵の指揮官。倒すたびに大きく点が入る。自爆機を呼び、手榴弾を連投する。',col:'#ff2a2a'}
};
const CAMP1=[
  {t:'夜霧の荷揚げ',map:'harbor',mode:'tdm',goal:20,en:['rifle','rifle','rush','rifle','rush'],intro:['rifle','rush']},
  {t:'ネオンの裏通り',map:'alley',mode:'tdm',goal:20,en:['rifle','rush','sniper','rifle','rush'],intro:['sniper']},
  {t:'白い研究棟',map:'lab',mode:'dom',goal:80,en:['rifle','gren','sniper','rush','rifle'],intro:['gren']},
  {t:'錆びた終着駅',map:'station',mode:'tdm',goal:22,en:['shield','rifle','gren','sniper','rush'],intro:['shield']},
  {t:'雨中の制圧',map:'harbor',mode:'dom',goal:80,en:['drone','shield','rifle','rifle','rush'],intro:['drone']},
  {t:'鉄の巨人',map:'alley',mode:'tdm',goal:22,en:['heavy','rifle','sniper','gren','rush'],intro:['heavy']},
  {t:'吹雪の奪還',map:'lab',mode:'dom',goal:80,en:['heavy','rush','gren','sniper','drone']},
  {t:'黒鉄の将',map:'station',mode:'tdm',goal:25,en:['boss','shield','rifle','gren','rush'],intro:['boss']}
];
ETYPES.boss2=Object.assign({},ETYPES.boss,{n:'砂塵の将',hp:700,spd:3.5,col:'#ff7a2a',tx:'砂漠の部隊を束ねる将。足が速く、手榴弾と自爆機で遮蔽を剥がしにくる。倒すたびに大きく点が入る。'});
ETYPES.boss3=Object.assign({},ETYPES.boss,{n:'炉の将',hp:850,spd:2.9,dr:.34,col:'#ff4a1a',tx:'製鉄所の主。分厚い装甲で弾の威力を3割以上削る。爆発と側面、そして数で押し切れ。'});
const CAMPS=[
  {id:'c1',n:'黒鉄の将',star:1,tx:'港・路地・研究所・廃駅をめぐる最初の戦役。敵の種類を一つずつ覚えながら、黒鉄の将を討て。',ops:CAMP1,unl:['hayate','kiri','iwaki'],unlockAt:{senri:2,temma:4,koharu:6}},
  {id:'c2',n:'砂塵の行軍',star:2,tx:'砂漠の採石場から朝市の宿場へ。遠くから撃ち合う広い戦場と、木の壁が崩れる狭い町。精鋭兵が初めて現れる。',unl:['hayate','kiri','iwaki','senri'],unlockAt:{temma:2,koharu:4},ops:[
    {t:'砂の轍',map:'quarry',mode:'tdm',goal:20,k:1,en:['rifle','rifle','sniper','rush','rifle']},
    {t:'朝靄の宿場',map:'market',mode:'tdm',goal:20,k:1.5,en:['rush','rush','gren','rifle','shield']},
    {t:'採石場の拠点',map:'quarry',mode:'dom',goal:80,k:3.5,en:['sniper','sniper','rifle','drone','gren']},
    {t:'市の火',map:'market',mode:'dom',goal:80,k:4,en:['elite','rifle','rush','drone','rifle'],intro:['elite']},
    {t:'夜の埠頭へ',map:'harbor',mode:'tdm',goal:22,k:4.5,en:['elite','sniper','heavy','rush','rifle']},
    {t:'崩れた駅舎',map:'station',mode:'dom',goal:80,k:5.5,en:['heavy','elite','gren','drone','shield']},
    {t:'砂塵の将',map:'quarry',mode:'tdm',goal:25,k:6.5,en:['boss2','elite','sniper','rush','gren'],intro:['boss2']}]},
  {id:'c3',n:'鋼の夜',star:3,tx:'深夜の製鉄所を中心にした最後の戦役。6人全員と戦功480を持って始まるが、敵は最初から重い。',unl:['hayate','kiri','iwaki','senri','temma','koharu'],unlockAt:{},cr:480,ops:[
    {t:'炉の番人',map:'plant',mode:'tdm',goal:22,k:3,en:['rifle','elite','rush','rifle','rush'],intro:['elite']},
    {t:'路地の残響',map:'alley',mode:'dom',goal:80,k:3.5,en:['elite','sniper','drone','rush','rifle']},
    {t:'鋳鉄の回廊',map:'plant',mode:'dom',goal:80,k:4,en:['elite','rifle','rush','drone','rifle']},
    {t:'雪原の監視塔',map:'lab',mode:'tdm',goal:22,k:5.5,en:['sniper','sniper','elite','heavy','drone']},
    {t:'宿場の夜襲',map:'market',mode:'tdm',goal:22,k:6,en:['elite','elite','rush','rush','gren']},
    {t:'溶鉱炉',map:'plant',mode:'dom',goal:80,k:6,en:['heavy','rifle','rifle','rush','drone']},
    {t:'炉の将',map:'plant',mode:'tdm',goal:25,k:7.5,en:['boss3','rifle','elite','gren','rush'],intro:['boss3']}]}
];
let CAMP=CAMP1,CAMPI=0;
function setCamp(i){CAMPI=i||0;CAMP=CAMPS[CAMPI].ops}
const MODES={tdm:{n:'殲滅戦',tx:'先に規定の撃破数に届いた側の勝ち。倒されても数秒で復帰。'},dom:{n:'制圧戦',tx:'光る拠点に自分の隊だけが入っていると点が入る。拠点は50秒ごとに移る。'}};
const PERKS=[
  {id:'ap',n:'徹甲弾',tx:'与えるダメージ+12%。壁や装甲にさらに強い。'},
  {id:'mag',n:'拡張弾倉',tx:'弾倉の弾数+35%。'},
  {id:'quick',n:'早業',tx:'装填時間-28%。'},
  {id:'light',n:'軽装',tx:'移動速度+9%。撃ちながらでも足が鈍らない。'},
  {id:'plate',n:'重ね着',tx:'防弾+30。'},
  {id:'vital',n:'剛体',tx:'体力+25。'},
  {id:'medic',n:'自己治療',tx:'回復が2秒早く始まり、速さ2倍。'},
  {id:'pack',n:'投擲手',tx:'装備の数+1、再補充-25%。'},
  {id:'eye',n:'鷹の目',tx:'視界+18%。見失った敵が2秒残って見える。'},
  {id:'frenzy',n:'連撃',tx:'撃破すると4秒間、連射+30%・弾倉が少し戻る。'},
  {id:'grit',n:'不屈',tx:'一度の出撃につき1回、致命傷を体力1で耐える。'},
  {id:'lead',n:'隊長',tx:'味方の与ダメージ+12%、反応が速くなる。'},
  {id:'boom',n:'爆破専門',tx:'爆発の範囲+25%・威力+25%。'},
  {id:'steady',n:'冷静',tx:'集弾性+30%。'},
  {id:'back',n:'早期復帰',tx:'復帰までの時間-2秒。'},
  {id:'vamp',n:'戦意',tx:'撃破するたびに体力25と防弾15を回復。'}
];
const UPG=[
  {id:'fire',n:'火力',tx:'与ダメージ +7%/段',ic:'火'},
  {id:'armor',n:'防具',tx:'防弾 +12/段',ic:'盾'},
  {id:'move',n:'機動',tx:'移動 +3%・装填 -7%/段',ic:'疾'},
  {id:'gear',n:'装備',tx:'再補充 -15%/段、2段と4段で数+1',ic:'具'},
  {id:'squad',n:'分隊',tx:'味方の体力・射撃精度・反応が上がる',ic:'隊'}
];
const UPCOST=[120,220,340,480];

/* ================= 試合 ================= */
const G={t:0,units:[],proj:[],sensors:[],heals:[],score:[0,0],time:180,goal:20,mode:'tdm',zoneI:0,zoneT:50,zoneHold:-1,intel:[[],[]],
  over:false,overT:0,win:false,player:null,feed:[],op:0,slowmo:0,camShake:0,events:[],od:null,perks:{},upg:{},boss:null,ot:false};
let UID=0;
function hasPerk(id){return !!G.perks[id]}
function unitDef(u){return u.kind==='op'?OPS.find(o=>o.id===u.def):ETYPES[u.def]}

function makeUnit(team,kind,def,isPlayer){
  const d=kind==='op'?OPS.find(o=>o.id===def):ETYPES[def];const w=WEAP[d.w];
  const u={id:UID++,team,kind,def,d,isPlayer:!!isPlayer,x:0,z:0,vx:0,vz:0,face:team?Math.PI:0,aim:team?Math.PI:0,hp:1,hpMax:d.hp,ar:0,arMax:d.ar||0,alive:false,rsp:1+RND()*.5,
    w:{d:w,ammo:w.mag,mag:w.mag,rel:0,cd:0,bloom:0,spin:0,aimT:0},gad:d.gad?{t:d.gad,ch:GADS[d.gad].ch,max:GADS[d.gad].ch,cd:0}:null,
    ai:{st:'push',tgt:null,react:0,path:null,pathT:0,goal:null,goalT:0,strafe:1,strT:0,think:RND()*.2,cover:null,coverT:0,lastSeen:null,aimErr:0,lane:0,gcd:4+RND()*4,hold:0},
    st:{k:0,d:0,dmg:0,shots:0,hits:0,cap:0},walk:0,recoil:0,hitT:0,lastHurt:-99,inv:0,grit:false,frenzy:0,name:'',seen:0,ghost:0,ghostX:0,ghostZ:0,dead:0,laser:0,fireFlash:0,
    mult:{dmg:1,spd:1,rel:1,spr:1,view:0,react:1,aim:1,regen:1,rsp:0}};
  u.name=kind==='op'?d.n:d.n;return u}

function applyMods(u){
  const up=G.upg,P=G.perks;const m=u.mult;m.dmg=1;m.spd=1;m.rel=1;m.spr=1;m.view=0;m.react=1;m.aim=1;m.regen=1;m.rsp=0;
  if(u.team===0){
    if(u.isPlayer){
      m.dmg*=1+.07*(up.fire||0);u.arMax=u.d.ar+12*(up.armor||0);m.spd*=1+.03*(up.move||0);m.rel*=1-.07*(up.move||0);
      if(u.gad){u.gad.max=GADS[u.gad.t].ch+((up.gear||0)>=2?1:0)+((up.gear||0)>=4?1:0)+(P.pack?1:0);}
      if(P.ap)m.dmg*=1.12;if(P.quick)m.rel*=.72;if(P.light)m.spd*=1.09;if(P.plate)u.arMax+=30;u.hpMax=u.d.hp+(P.vital?25:0);
      if(P.steady)m.spr*=.7;if(P.eye)m.view+=3;if(P.back)m.rsp=-2;if(P.medic)m.regen=2;
      u.w.mag=Math.round(u.w.d.mag*(P.mag?1.35:1));
    }else{const sq=up.squad||0;u.hpMax=Math.round(u.d.hp*(1+.06*sq));m.aim*=1-.08*sq;m.react*=1-.07*sq;if(P.lead){m.dmg*=1.12;m.react*=.85}}
  }else{const od=G.od,k=od?od.k:0;u.hpMax=Math.round(u.d.hp*(1+.025*k));m.dmg*=1.1+.012*k;m.aim*=(.95-.025*k)*(u.d.aimM||1);m.react*=(.95-.025*k)*(u.d.reactM||1);}
}
const BASE_REACT=.5,BASE_AIM=.065;

function spawnUnit(u,first){
  const sp=W.spawns[u.team];let best=sp[0],bs=-1;
  for(let k=0;k<6;k++){const p=sp[Math.floor(RND()*sp.length)];let dmin=99;for(const v of G.units)if(v.alive&&v.team!==u.team)dmin=Math.min(dmin,Math.hypot(v.x-p[0],v.z-p[1]));
    let crowd=0;for(const v of G.units)if(v.alive&&v!==u&&Math.hypot(v.x-p[0],v.z-p[1])<.9)crowd++;const s=dmin-crowd*5+RND();if(s>bs){bs=s;best=p}}
  applyMods(u);u.x=best[0]+(RND()-.5)*.3;u.z=best[1]+(RND()-.5)*.3;u.vx=u.vz=0;u.alive=true;u.hp=u.hpMax;u.ar=u.arMax;u.inv=first?0:1.6;u.dead=0;u.fuse=0;
  u.face=u.aim=u.team?Math.PI:0;u.w.ammo=u.w.mag;u.w.rel=0;u.w.spin=0;u.w.aimT=0;u.grit=hasPerk('grit')&&u.isPlayer;if(u.gad)u.gad.ch=u.gad.max;
  const a=u.ai;a.st='push';a.tgt=null;a.path=null;a.pathT=0;a.goal=null;a.cover=null;a.hold=0;u.lastHurt=-99;u.laser=0;
  if(u.isPlayer&&!first)sfx('spawn');
}

function startMatch(od){
  G.od=od;G.t=0;G.units=[];G.proj=[];G.sensors=[];G.heals=[];G.score=[0,0];G.feed=[];G.over=false;G.overT=0;G.slowmo=0;G.camShake=0;G.events=[];G.ot=false;
  G.mode=od.mode;G.goal=od.goal;G.time=od.time||180;G.zoneI=0;G.zoneT=50;G.zoneHold=-1;G.intel=[[],[]];G.boss=null;G.zoneProg=0;G.spec=null;
  buildWorld(od.map);rebuildChunks(true);clearFx();
  const me=makeUnit(0,'op',od.pick,true);me.name=OPS.find(o=>o.id===od.pick).n;G.player=me;G.units.push(me);
  const others=OPS.filter(o=>o.id!==od.pick).map(o=>o.id);
  // 味方4人: 役割を散らす
  const allies=od.allies||others.slice(0,4);allies.forEach((a,i)=>{const u=makeUnit(0,'op',a);u.ai.lane=i%3;G.units.push(u)});
  const cnt={};od.en.forEach((e,i)=>{const u=makeUnit(1,'en',e);cnt[e]=(cnt[e]||0)+1;u.name=ETYPES[e].n+(od.en.filter(x=>x===e).length>1?' '+'壱弐参肆伍'[cnt[e]-1]:'');u.ai.lane=i%3;G.units.push(u);if(ETYPES[e].boss)G.boss=u});
  G.units.forEach(u=>{spawnUnit(u,true)});
}

/* ----- 当たり判定 ----- */
function rayCircle(x0,z0,dx,dz,cx,cz,r){const ox=cx-x0,oz=cz-z0,tc=ox*dx+oz*dz;if(tc<0)return -1;const d2=ox*ox+oz*oz-tc*tc;if(d2>r*r)return -1;return tc-Math.sqrt(r*r-d2)}
function damageCell(x,z,dmg,quiet){
  if(x<0||z<0||x>=W.w||z>=W.h)return;const i=cidx(x,z),t=W.t[i],P=CP[t];
  if(t===CT.CAR){const gr=W.gh[W.grp[i]];if(gr.hp<=0)return;gr.hp-=dmg;if(gr.hp<=0){gr.cells.forEach(([a,b])=>{W.t[cidx(a,b)]=CT.WRECK;markDirty(a,b)});
    const cx=(gr.x0+gr.x1+1)/2,cz=(gr.z0+gr.z1+1)/2;setTimeout0(()=>explode(cx,cz,4.2,130,-1,null,'car'),.05)}else if(!quiet&&RND()<.3)fxSpark(x+.5,.6,z+.5,0,1,[1,.8,.5],3);return}
  if(!P.hp)return;const before=W.hp[i];W.hp[i]-=dmg;
  if(W.hp[i]<=0){destroyCell(x,z)}else if(before>P.hp*.5&&W.hp[i]<=P.hp*.5){markDirty(x,z);fxDebris(x+.5,1.5,z+.5,t,6);if(!quiet)sfx('crack',x+.5,z+.5)}
}
function destroyCell(x,z){
  const i=cidx(x,z),t=W.t[i];if(!CP[t].hp)return;
  W.t[i]=CT.RUBBLE;W.hp[i]=0;markDirty(x,z);
  if(t===CT.GLASS){W.rub[i]|=4;fxGlass(x+.5,z+.5);sfx('glass',x+.5,z+.5);return}
  if(t===CT.BARREL){setTimeout0(()=>explode(x+.5,z+.5,3.6,110,-1,null,'barrel'),.08);return}
  W.rub[i]|=1;fxDebris(x+.5,CP[t].h*.6,z+.5,t,CP[t].h>2?16:8);fxDust(x+.5,z+.5,CP[t].h>2?1:.6);sfx(CP[t].h>2?'crumble':'break',x+.5,z+.5);
  if(t===CT.VEND){W.lights=W.lights.filter(l=>l.vend!==i)}
  if(W.neonSide[i]>=0){W.neonSide[i]=-1;W.lights=W.lights.filter(l=>!(Math.abs(l.x-(x+.5))<1.3&&Math.abs(l.z-(z+.5))<1.3&&l.y===1.9))}
}
const TIMERS=[];function setTimeout0(f,d){TIMERS.push({t:G.t+d,f})}

function hurt(u,dmg,src,kind,dx,dz){
  if(!u.alive||u.inv>0||G.over&&G.overT>.2)return 0;
  if(src&&src.team===u.team&&src!==u)return 0;
  if(u.d.dr&&kind!=='ex')dmg*=1-u.d.dr;
  if(src&&src.mult)dmg*=src.mult.dmg;
  if(kind==='ex'&&src&&src.isPlayer&&hasPerk('boom'))dmg*=1.25;
  let real=dmg;if(u.ar>0&&kind!=='heal'){const ab=Math.min(u.ar,dmg*.6);u.ar-=ab;real=dmg-ab*.85}
  u.hp-=real;u.lastHurt=G.t;u.hitT=.12;
  if(src&&src!==u){src.st.dmg+=real;if(u.team===1&&src.isPlayer)fxDmgNum(u.x,u.z,real,kind==='ex'?2:(dmg>=60?1:0))}
  if(u.isPlayer){G.camShake=Math.max(G.camShake,Math.min(.5,real/60));if(src&&src!==u)G.events.push({t:'hurt',a:Math.atan2(src.z-u.z,src.x-u.x)});sfx('hurt')}
  if(u.hp<=0&&u.grit){u.grit=false;u.hp=1;u.inv=.8;if(u.isPlayer)toast('不屈 ― 致命傷を耐えた');}
  if(u.hp<=0)kill(u,src,kind);
  // 撃たれた方向を知る
  if(src&&src.team!==u.team&&u.alive)noteIntel(u.team,src.x,src.z,src,1.5);
  return real}

function kill(u,src,kind){
  u.alive=false;u.hp=0;u.dead=0;u.st.d++;u.rsp=(G.mode==='dom'?5.5:6.5)+(u.isPlayer?u.mult.rsp:0);if(u.d.boss)u.rsp=16;
  fxDeath(u);sfx(u.d.fly?'droneboom':'death',u.x,u.z);
  const team=u.team===0?1:0;let pts=1;if(u.d.boss)pts=G.mode==='tdm'?5:20;
  if(kind==='self')pts=0;if(G.mode==='tdm'&&!G.over)G.score[team]+=pts;else if(G.mode==='dom'&&u.d.boss&&!G.over)G.score[team]+=pts;
  if(src&&src!==u&&src.team!==u.team){src.st.k++;if(src.isPlayer){sfx('kill');G.events.push({t:'kill',boss:!!u.d.boss});if(hasPerk('frenzy')){src.frenzy=4;src.w.ammo=Math.min(src.w.mag,src.w.ammo+Math.ceil(src.w.mag*.3))}
    if(hasPerk('vamp')){src.hp=Math.min(src.hpMax,src.hp+25);src.ar=Math.min(src.arMax,src.ar+15)}}}
  G.feed.unshift({k:src&&src!==u?src:null,v:u,kind,t:G.t});if(G.feed.length>5)G.feed.pop();
  if(u.isPlayer){G.spec=src&&src!==u&&src.team!==u.team?src:null;G.events.push({t:'dead',by:src?src.name:''})}
}

/* ----- 射撃 ----- */
function fire(u){
  const w=u.w,d=w.d;if(w.rel>0||w.cd>0||w.ammo<=0)return false;
  if(d.spin&&w.spin<d.spin)return false;
  const moving=Math.hypot(u.vx,u.vz)>1;
  let spr=(moving?d.sprM:d.spr)+w.bloom;spr*=u.mult.spr;if(u.kind==='op'&&!u.isPlayer)spr*=1.05;
  const rof=d.rof*(u.frenzy>0?1.3:1);w.cd=1/rof;w.ammo--;w.bloom=Math.min(.09,w.bloom+(d.bloom||0));u.st.shots++;u.recoil=1;u.fireFlash=.06;
  const mx=u.x+Math.cos(u.aim)*.75,mz=u.z+Math.sin(u.aim)*.75;
  sfx(d.snd,u.x,u.z,u.isPlayer);fxMuzzle(u,mx,mz);
  let anyHit=false;
  for(let p=0;p<d.pel;p++){const g=(RND()+RND()+RND()-1.5)/1.5;const a=u.aim+g*spr;const r=traceShot(u,a,d,mx,mz);if(r)anyHit=true}
  if(anyHit)u.st.hits++;
  if(w.ammo<=0)startReload(u);
  // 銃声で位置がばれる
  noteIntel(u.team===0?1:0,u.x,u.z,u,d.snd==='pis'?.6:1);
  return true}
function startReload(u){const w=u.w;if(w.rel>0||w.ammo>=w.mag)return;w.rel=w.d.rel*u.mult.rel*(w.d.shell?1:1);if(u.isPlayer)sfx('reload');}
function traceShot(u,a,d,mx,mz){
  const dx=Math.cos(a),dz=Math.sin(a),rng=d.rng;let best=rng,hu=null;
  for(const v of G.units){if(!v.alive||v.team===u.team)continue;const t=rayCircle(u.x,u.z,dx,dz,v.x,v.z,v.d.fly?.36:.42);if(t>0&&t<best){best=t;hu=v}}
  let wallT=rng,wc=null,dmgK=1;const sx=Math.floor(u.x),sz=Math.floor(u.z);
  gridTrace(u.x,u.z,dx,dz,Math.min(rng,best),(cx,cz,t)=>{if(cx===sx&&cz===sz)return false;const tt=cellT(cx,cz),P=CP[tt];
    if(P.bul===1){wallT=t;wc=[cx,cz];return true}
    if(P.bul===3){destroyCell(cx,cz);dmgK*=.85;return false}
    if(P.bul===2){if(t<1.15)return false;if(hu&&hu.d.fly)return false;if(hu?best-t<1.75:RND()<.3){wallT=t;wc=[cx,cz];return true}}return false});
  let ex,ez,hit=false;const dmgBase=d.dmg*.85*dmgK*falloff(d,Math.min(best,wallT));
  if(hu&&best<=wallT){ex=u.x+dx*best;ez=u.z+dz*best;
    // 盾
    if(hu.d.shield){const ang=Math.abs(wrapA(Math.atan2(u.z-hu.z,u.x-hu.x)-hu.face));if(ang<1.05){fxSpark(ex,1,ez,a+Math.PI,1,[1,.85,.5],6);sfx('ting',ex,ez);fxTracer(mx,mz,ex,ez,u);return false}}
    hurt(hu,dmgBase,u,'gun',dx,dz);fxBlood(ex,ez,a,hu);hit=true;if(u.isPlayer)G.events.push({t:'hit',k:!hu.alive})}
  else{ex=u.x+dx*wallT;ez=u.z+dz*wallT;if(wc){damageCell(wc[0],wc[1],dmgBase*(d.wall||1)*(u.isPlayer&&hasPerk('ap')?1.5:1));const tt=cellT(wc[0],wc[1]);fxSpark(ex,.5+RND()*1.2,ez,a+Math.PI,1,tt===CT.CONT||tt===CT.CAR||tt===CT.TRAIN?[1,.85,.55]:[.8,.75,.65],4);if(RND()<.5)fxImpactDust(ex,ez,tt)}}
  fxTracer(mx,mz,ex,ez,u);
  // かすめた弾（自分の近く）
  const P=G.player;if(P&&P.alive&&u.team!==0&&!hit){const t=rayCircle(u.x,u.z,dx,dz,P.x,P.z,1.6);if(t>0&&t<Math.min(best,wallT))sfx('whiz',P.x,P.z)}
  return hit}
function falloff(d,dist){const r=dist/d.rng;return r<.55?1:lerp(1,.55,(r-.55)/.45)}

/* ----- 投擲物 ----- */
function throwGadget(u,tx,tz){
  const g=u.gad;if(!g||g.ch<=0||!u.alive)return false;const t=g.t;
  let dx=tx-u.x,dz=tz-u.z,dist=Math.hypot(dx,dz);const maxD=t==='breach'?6:13;if(dist>maxD){dx*=maxD/dist;dz*=maxD/dist;dist=maxD}
  g.ch--;if(g.cd<=0)g.cd=GADS[t].cd*gadCdMul(u);
  if(t==='deploy'){placeDeploy(u);sfx('deploy',u.x,u.z);return true}
  const T=Math.max(.35,dist/12+.25),grav=20,y0=1.4;
  G.proj.push({t,x:u.x+Math.cos(u.aim)*.4,y:y0,z:u.z+Math.sin(u.aim)*.4,vx:dx/T,vz:dz/T,vy:(.15-y0+.5*grav*T*T)/T,fuse:t==='frag'?1.7:t==='breach'?9:6,owner:u,team:u.team,stuck:false,land:false,spin:RND()*6,tx:u.x+dx,tz:u.z+dz});
  sfx('throw',u.x,u.z);return true}
function gadCdMul(u){if(!u.isPlayer)return u.team===0?1:1.15;return(1-.15*(G.upg.gear||0))*(hasPerk('pack')?.75:1)}
function placeDeploy(u){const fx=Math.cos(u.aim),fz=Math.sin(u.aim),px=-fz,pz=fx;
  for(const o of[-1,0,1]){const x=Math.floor(u.x+fx*1.6+px*o),z=Math.floor(u.z+fz*1.6+pz*o);if(x<0||z<0||x>=W.w||z>=W.h)continue;const i=cidx(x,z);
    if(W.t[i]!==CT.FLOOR&&W.t[i]!==CT.INDOOR&&W.t[i]!==CT.RUBBLE)continue;let occ=false;for(const v of G.units)if(v.alive&&Math.floor(v.x)===x&&Math.floor(v.z)===z)occ=true;if(occ)continue;
    W.rub[i]=(W.rub[i]&2)|(W.t[i]===CT.INDOOR?2:0);W.t[i]=CT.DEPLOY;W.hp[i]=CP[CT.DEPLOY].hp;markDirty(x,z);fxDust(x+.5,z+.5,.4)}}
function updateProj(dt){
  const grav=20;
  for(let i=G.proj.length-1;i>=0;i--){const p=G.proj[i];p.fuse-=dt;p.spin+=dt*10;
    if(!p.stuck){
      const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;p.vy-=grav*dt;let ny=p.y+p.vy*dt;
      const cx=Math.floor(nx),cz=Math.floor(nz),tt=cellT(cx,cz),P=CP[tt];
      const blocks=P.solid&&tt!==CT.WATER&&(P.h>=1.5||ny<P.h+.05);
      if(blocks&&(cx!==Math.floor(p.x)||cz!==Math.floor(p.z))){
        if(p.t==='breach'&&P.hp){p.stuck=true;p.fuse=1.1;p.cell=[cx,cz];sfx('stick',p.x,p.z);continue}
        if(Math.floor(p.x)!==cx)p.vx*=-.45;if(Math.floor(p.z)!==cz)p.vz*=-.45;
        if(!(Math.floor(p.x)!==cx)&&!(Math.floor(p.z)!==cz)){p.vx*=-.45;p.vz*=-.45}
        sfx('bounce',p.x,p.z);
      }else{p.x=nx;p.z=nz}
      if(ny<.12){ny=.12;if(p.vy<-2){p.vy*=-.32;sfx('bounce',p.x,p.z)}else p.vy=0;p.vx*=.7;p.vz*=.7;
        if(!p.land){p.land=true;if(p.t==='smoke'||p.t==='heal'||p.t==='sensor')p.fuse=Math.min(p.fuse,p.t==='smoke'?.5:.15)}}
      if(cellT(Math.floor(p.x),Math.floor(p.z))===CT.WATER&&ny<.3){G.proj.splice(i,1);fxSplash(p.x,p.z);continue}
      p.y=ny;
      if(p.t==='breach'&&p.land&&!p.stuck){p.stuck=true;p.fuse=1.1}
    }
    if(p.fuse<=0){G.proj.splice(i,1);detonate(p)}}
  for(let i=G.sensors.length-1;i>=0;i--){const s=G.sensors[i];s.t-=dt;if(s.t<=0)G.sensors.splice(i,1)}
  for(let i=G.heals.length-1;i>=0;i--){const h=G.heals[i];h.t-=dt;if(h.t<=0){G.heals.splice(i,1);continue}
    for(const u of G.units)if(u.alive&&u.team===h.team&&Math.hypot(u.x-h.x,u.z-h.z)<h.r){u.hp=Math.min(u.hpMax,u.hp+22*dt);if(h.owner&&u!==h.owner)h.owner.st.dmg+=0}}
  for(let i=W.smokes.length-1;i>=0;i--){const s=W.smokes[i];s.t-=dt;s.den=s.t>8?(9.5-s.t)/1.5:s.t<1.5?s.t/1.5:1;s.r=Math.min(3.6,s.r+dt*3);if(s.t<=0)W.smokes.splice(i,1)}
  for(let i=TIMERS.length-1;i>=0;i--)if(G.t>=TIMERS[i].t){const f=TIMERS[i].f;TIMERS.splice(i,1);f()}
}
function detonate(p){
  const u=p.owner;
  if(p.t==='frag'){explode(p.x,p.z,4.2,115,p.team,u,'frag')}
  else if(p.t==='breach'){const c=p.cell;if(c){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)damageCell(c[0]+dx,c[1]+dz,(dx||dz)?260:900)}explode(p.x,p.z,3.4,95,p.team,u,'breach')}
  else if(p.t==='smoke'){W.smokes.push({x:p.x,z:p.z,r:.8,t:9.5,den:0});sfx('smoke',p.x,p.z);fxSmokeBurst(p.x,p.z)}
  else if(p.t==='heal'){G.heals.push({x:p.x,z:p.z,r:3.2,t:5,team:p.team,owner:u});sfx('heal',p.x,p.z)}
  else if(p.t==='sensor'){G.sensors.push({x:p.x,z:p.z,r:10,t:8,team:p.team});sfx('sensor',p.x,p.z)}
}
function explode(x,z,r,dmg,team,src,kind){
  if(src&&src.isPlayer&&hasPerk('boom')){r*=1.25}
  fxExplosion(x,z,r);sfx('boom',x,z);
  const P=G.player;if(P){const d=Math.hypot(P.x-x,P.z-z);G.camShake=Math.max(G.camShake,clamp(1.2-d/14,0,1)*.9)}
  for(const v of G.units){if(!v.alive)continue;if(team>=0&&v.team===team&&v!==src)continue;const d=Math.hypot(v.x-x,v.z-z);if(d>r)continue;
    if(!losClear(x,z,v.x,v.z,true)&&d>1.2)continue;let k=Math.pow(1-d/r,.6);if(v===src)k*=.5;hurt(v,dmg*k,src||null,'ex',v.x-x,v.z-z)}
  const cr=r*.62;for(let dz=-Math.ceil(cr);dz<=Math.ceil(cr);dz++)for(let dx=-Math.ceil(cr);dx<=Math.ceil(cr);dx++){
    const cx=Math.floor(x)+dx,cz=Math.floor(z)+dz,d=Math.hypot(cx+.5-x,cz+.5-z);if(d>cr)continue;damageCell(cx,cz,dmg*2.2*(1-d/cr*.6),true)}
  noteIntel(team===0?1:0,x,z,src,1);
}

/* ----- 情報（見た・聞いた敵の位置） ----- */
function noteIntel(team,x,z,who,w){if(team<0||team>1)return;const L=G.intel[team];for(const e of L)if(Math.hypot(e.x-x,e.z-z)<3){e.x=x;e.z=z;e.t=G.t;e.who=who;return}L.push({x,z,t:G.t,who,w});if(L.length>12)L.shift()}

/* ================= AI ================= */
function viewR(u){return 17+(u.d.view||0)+(u.mult?u.mult.view:0)}
function canSee(a,b){const d=Math.hypot(a.x-b.x,a.z-b.z);if(d>viewR(a))return false;if(b.inv>1.3&&d>6)return false;return losClear(a.x,a.z,b.x,b.z)}
function zoneP(){return W.zones[G.zoneI]}
function aiThink(u,dt){
  const a=u.ai,d=u.d;a.think=.12+RND()*.08;
  // 目標の選択
  let best=null,bs=1e9;
  for(const v of G.units){if(!v.alive||v.team===u.team)continue;const dist=Math.hypot(v.x-u.x,v.z-u.z);if(dist>viewR(u)+2)continue;
    const vis=canSee(u,v);if(!vis)continue;let s=dist+(v===a.tgt?-4:0)+v.hp/40;if(v.d.shield&&Math.abs(wrapA(Math.atan2(u.z-v.z,u.x-v.x)-v.face))<1.05)s+=7;if(v.d.fly)s-=3;if(s<bs){bs=s;best=v}}
  if(best){if(best!==a.tgt){a.tgt=best;a.react=BASE_REACT*u.mult.react*(u.kind==='op'&&!u.isPlayer?1.05:1)*(.75+RND()*.5)+(Math.abs(wrapA(Math.atan2(best.z-u.z,best.x-u.x)-u.face))>1.6?.2:0);a.aimErr=(BASE_AIM*u.mult.aim)*(1.6+RND())}
    a.lastSeen={x:best.x,z:best.z,t:G.t};noteIntel(u.team,best.x,best.z,best,1)}
  else if(a.tgt&&(!a.tgt.alive||G.t-(a.lastSeen?a.lastSeen.t:0)>.6))a.tgt=null;
  // 状態
  const hpF=u.hp/u.hpMax,t=a.tgt;
  if(d.beh==='drone'){aiDrone(u);return}
  if(t){
    const dist=Math.hypot(t.x-u.x,t.z-u.z);
    if((hpF<.4||u.w.rel>.6)&&a.st!=='cover'&&d.beh!=='rush'&&d.beh!=='heavy'&&d.beh!=='boss'){const c=findCover(u,t);if(c){a.st='cover';a.cover=c;a.coverT=2.5+RND()*2;a.path=null}}
    if(a.st!=='cover'&&a.st!=='fight'&&dist>7&&d.beh!=='rush'&&d.beh!=='heavy'&&d.beh!=='boss'&&RND()<.55){const c=findCover(u,t,true);if(c){a.st='cover';a.cover=c;a.coverT=1.5+RND()*2.5;a.path=null}}
    if(a.st!=='cover')a.st='fight';
    // 投擲
    if(u.gad&&u.gad.ch>0&&a.gcd<=0&&(!u.isPlayer||BOT.on))aiGadget(u,t,dist);
  }else{
    if(a.st==='fight')a.st='push';
    if(a.st==='cover'&&a.coverT<=0)a.st='push';
    if(u.gad&&u.gad.ch>0&&a.gcd<=0&&(!u.isPlayer||BOT.on))aiGadget(u,null,0);
  }
  if(u.w.ammo<u.w.mag*.35&&!t&&u.w.rel<=0)startReload(u);
  // 目的地
  if(a.st==='push'){a.goalT-=.15;if(!a.goal||a.goalT<=0||Math.hypot(a.goal[0]-u.x,a.goal[1]-u.z)<1.2){a.goal=pickGoal(u);a.goalT=3+RND()*3;a.path=null}}
}
function pickGoal(u){
  const a=u.ai;
  if(G.mode==='dom'){const z=zoneP();const ang=RND()*TAU,r=RND()*2.4;
    if(u.d.beh==='snipe'){const L=watchSpot(u,z.x,z.z);if(L)return L}
    return[z.x+Math.cos(ang)*r,z.z+Math.sin(ang)*r]}
  // 殲滅戦: 新しい情報があればそこへ、なければ担当の通り道へ
  const L=G.intel[u.team];let best=null,bs=1e9;for(const e of L){const age=G.t-e.t;if(age>7)continue;const d=Math.hypot(e.x-u.x,e.z-u.z)+age*2;if(d<bs){bs=d;best=e}}
  if(u.d.beh==='snipe'){const tgt=best?[best.x,best.z]:[W.zones[0].x,W.zones[0].z];const s=watchSpot(u,tgt[0],tgt[1]);if(s)return s}
  if(best&&(u.d.beh==='rush'||RND()<.75))return[best.x+(RND()-.5)*2,best.z+(RND()-.5)*2];
  const zs=[W.zones[0],W.zones[1],W.zones[2]],lane=[zs[1],zs[0],zs[2]][a.lane]||zs[0];
  // 相手陣地寄りへ少しずつ
  const es=W.spawns[u.team?0:1][0],prog=clamp(G.t/90,0,.5)*(RND()<.4?1:0);
  return[lerp(lane.x,es[0],prog)+(RND()-.5)*4,lerp(lane.z,es[1],prog)+(RND()-.5)*4]}
function watchSpot(u,tx,tz){ // 狙撃手: 目標が見える遠めの位置
  let best=null,bs=-1e9;for(let k=0;k<14;k++){const ang=RND()*TAU,r=10+RND()*10,x=tx+Math.cos(ang)*r,z=tz+Math.sin(ang)*r;
    if(!walkC(Math.floor(x),Math.floor(z)))continue;if(!losClear(x,z,tx,tz,true))continue;const own=W.spawns[u.team][0];
    const s=-Math.hypot(x-own[0],z-own[1])*.6-Math.hypot(x-u.x,z-u.z)*.4+coverScore(Math.floor(x),Math.floor(z))*3;if(s>bs){bs=s;best=[Math.floor(x)+.5,Math.floor(z)+.5]}}return best}
function coverScore(x,z){let n=0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=cellT(x+dx,z+dz);if(CP[t].bul===2||CP[t].bul===1)n++}return n}
function findCover(u,t,low){
  let best=null,bs=1e9;const ux=Math.floor(u.x),uz=Math.floor(u.z);
  for(let dz=-5;dz<=5;dz++)for(let dx=-5;dx<=5;dx++){const x=ux+dx,z=uz+dz;if(!walkC(x,z))continue;const d=Math.hypot(dx,dz);if(d>5.5)continue;
    const cx=x+.5,cz=z+.5;const hid=!losClear(t.x,t.z,cx,cz,true);let lowC=false;if(low&&hid)continue;
    if(!hid){const ax=t.x-cx,az=t.z-cz,al=Math.hypot(ax,az);const nx=Math.floor(cx+ax/al*.9),nz=Math.floor(cz+az/al*.9);if(CP[cellT(nx,nz)].bul===2)lowC=true}
    if(!hid&&!lowC)continue;let crowd=0;for(const v of G.units)if(v.alive&&v!==u&&v.team===u.team&&Math.hypot(v.x-cx,v.z-cz)<1.2)crowd++;
    const s=d+(hid?0:1.5)+crowd*4;if(s<bs){bs=s;best=[cx,cz]}}return best}
function aiGadget(u,t,dist){
  const a=u.ai,g=u.gad.t;a.gcd=2+RND()*2;
  if(g==='frag'||g==='breach'){
    if(!t){const L=G.intel[u.team];for(const e of L){if(G.t-e.t>2.5)continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d>5&&d<12&&!losClear(u.x,u.z,e.x,e.z,true)){
      if(g==='breach'&&d>6)continue;if(friendNear(u,e.x,e.z,3.5))continue;const ok=u.d===ETYPES.gren||u.d.boss?enemyTelegraph(u,e.x,e.z):true;if(ok){throwGadget(u,e.x,e.z);a.gcd=8+RND()*4}return}}}
    else if(dist>4.5&&dist<12&&(t.ai.st==='cover'||RND()<.25)){if(friendNear(u,t.x,t.z,3.5))return;if(u.team===1)enemyTelegraph(u,t.x,t.z);throwGadget(u,t.x,t.z);a.gcd=7+RND()*4}}
  else if(g==='smoke'){if(u.hp<u.hpMax*.5&&t){throwGadget(u,(u.x+t.x)/2,(u.z+t.z)/2);a.gcd=8}}
  else if(g==='heal'){for(const v of G.units)if(v.alive&&v.team===u.team&&v.hp<v.hpMax*.55&&Math.hypot(v.x-u.x,v.z-u.z)<10){throwGadget(u,v.x,v.z);a.gcd=6;return}}
  else if(g==='sensor'){if(!t&&RND()<.5){const L=G.intel[u.team];const e=L[L.length-1];if(e&&G.t-e.t<4&&Math.hypot(e.x-u.x,e.z-u.z)<13){throwGadget(u,e.x,e.z);a.gcd=10}}}
  else if(g==='deploy'){if(t&&dist>6&&!coverScore(Math.floor(u.x),Math.floor(u.z))){u.aim=Math.atan2(t.z-u.z,t.x-u.x);throwGadget(u,t.x,t.z);a.gcd=12}}
}
function enemyTelegraph(u,x,z){G.events.push({t:'tele',x,z,tt:G.t});return true}
function friendNear(u,x,z,r){for(const v of G.units)if(v.alive&&v.team===u.team&&Math.hypot(v.x-x,v.z-z)<r)return true;return false}
function aiDrone(u){const a=u.ai;let best=null,bd=1e9;for(const v of G.units){if(!v.alive||v.team===u.team)continue;const d=Math.hypot(v.x-u.x,v.z-u.z);if(d<bd){bd=d;best=v}}
  a.tgt=best;if(best){a.goal=[best.x,best.z];if(bd<1.7&&!u.fuse){u.fuse=.5;sfx('stick',u.x,u.z)}}}

/* 毎フレームの行動 */
function aiUpdate(u,dt){
  const a=u.ai,d=u.d;a.think-=dt;a.gcd-=dt;a.coverT-=dt;a.react-=dt;
  if(a.think<=0)aiThink(u,dt);
  let mvx=0,mvz=0;const t=a.tgt&&a.tgt.alive?a.tgt:null;
  // 狙う
  if(t){const lead=d.beh==='snipe'?0:.08;const ax=t.x+t.vx*lead,az=t.z+t.vz*lead;const dist0=Math.hypot(t.x-u.x,t.z-u.z);const want=Math.atan2(az-u.z,ax-u.x)+(a.aimErr+BASE_AIM*u.mult.aim*.6*clamp(dist0/12,0,1.6))*Math.sin(G.t*3.1+u.id*1.7);
    a.aimErr*=Math.pow(.55,dt);const turn=(d.beh==='heavy'||d.beh==='boss'?3.5:d.shield?2.2:9)*dt;u.aim+=clamp(wrapA(want-u.aim),-turn,turn);
    const dist=Math.hypot(t.x-u.x,t.z-u.z),inR=dist<u.w.d.rng*1.02;
    if(u.w.d.spin)u.w.spin=Math.min(u.w.d.spin,u.w.spin+dt);
    if(u.w.d.aimT){if(inR&&a.react<=0){u.w.aimT+=dt;u.laser=Math.min(1,u.w.aimT/u.w.d.aimT);if(u.w.aimT>=u.w.d.aimT&&Math.abs(wrapA(want-u.aim))<.06){fire(u);u.w.aimT=0;u.laser=0}}else{u.w.aimT=Math.max(0,u.w.aimT-dt*2);u.laser=u.w.aimT/u.w.d.aimT}}
    else if(inR&&a.react<=0&&Math.abs(wrapA(want-u.aim))<.25){
      a.bT=(a.bT||0)-dt;if(a.bT<=0){a.bOn=!a.bOn;a.bT=a.bOn?(.35+RND()*.5)*(dist<7?2.5:1):(.25+RND()*.4)*(dist>14?1.5:1)}
      if(u.w.ammo>0&&(a.bOn||u.w.d.pel>1||u.w.d.rof<4))fire(u)}
  }else{u.laser=0;u.w.aimT=0;if(u.w.d.spin)u.w.spin=Math.max(0,u.w.spin-dt*.5);
    const sp=Math.hypot(u.vx,u.vz);if(sp>.5){const want=Math.atan2(u.vz,u.vx);u.aim+=clamp(wrapA(want-u.aim),-6*dt,6*dt)}}
  // 動く
  let tx=null,tz=null;
  if(d.beh==='drone'){if(a.goal){tx=a.goal[0];tz=a.goal[1]}}
  else if(a.st==='cover'&&a.cover){tx=a.cover[0];tz=a.cover[1];if(Math.hypot(tx-u.x,tz-u.z)<.4){tx=null;if(u.w.ammo<u.w.mag&&u.w.rel<=0)startReload(u)}}
  else if(a.st==='fight'&&t){const dist=Math.hypot(t.x-u.x,t.z-u.z),rng=u.w.d.rng;
    let want=d.beh==='rush'?1.5:d.beh==='snipe'?rng*.75:d.beh==='heavy'||d.beh==='boss'?8:d.beh==='shield'?4:rng*.5;
    if(G.mode==='dom'){const z=zoneP();if(Math.hypot(z.x-u.x,z.z-u.z)>z.r+1&&d.beh!=='snipe'){tx=z.x;tz=z.z}}
    if(tx===null){a.strT-=dt;if(a.strT<=0){a.strT=.6+RND()*1.2;a.strafe=RND()<.5?-1:1;if(RND()<.25)a.strafe=0}
      const ang=Math.atan2(t.z-u.z,t.x-u.x);let fwd=dist>want+1.5?1:dist<want-2?-.6:0;if(d.beh==='snipe'&&u.laser>0)fwd=0;
      const shF=t.d.shield&&Math.abs(wrapA(Math.atan2(u.z-t.z,u.x-t.x)-t.face))<1.05;if(shF&&a.strafe===0)a.strafe=1;const s=d.beh==='snipe'&&u.laser>0?0:a.strafe*(shF?1:.8);mvx=Math.cos(ang)*fwd-Math.sin(ang)*s;mvz=Math.sin(ang)*fwd+Math.cos(ang)*s;
      if(fwd>0&&!walkLine(u.x,u.z,t.x,t.z,.3)){tx=t.x;tz=t.z;mvx=mvz=0}}}
  else if(a.goal){tx=a.goal[0];tz=a.goal[1]}
  if(tx!==null){
    if(d.fly){mvx=tx-u.x;mvz=tz-u.z}
    else{a.pathT-=dt;if(!a.path||a.pathT<=0||(a.pathGoal&&Math.hypot(a.pathGoal[0]-tx,a.pathGoal[1]-tz)>1.5)){a.path=walkLine(u.x,u.z,tx,tz,.34)?[[tx,tz]]:findPath(u.x,u.z,tx,tz);a.pathT=1.2+RND()*.6;a.pathGoal=[tx,tz]}
      if(a.path&&a.path.length){const p=a.path[0];const dx=p[0]-u.x,dz=p[1]-u.z,dl=Math.hypot(dx,dz);if(dl<.45&&a.path.length>1)a.path.shift();else{mvx=dx;mvz=dz}
        if(dl<.3&&a.path.length===1){mvx=mvz=0}}}
  }
  const ml=Math.hypot(mvx,mvz);if(ml>0){mvx/=ml;mvz/=ml}
  let spd=d.spd*u.mult.spd*(t?(u.w.d===WEAP.lmg||u.w.d.spin?.6:.78):1);if(d.beh==='snipe'&&u.laser>0)spd*=.3;
  return[mvx*spd,mvz*spd]}

/* ================= 1コマの更新 ================= */
function moveUnit(u,vx,vz,dt){
  const ac=u.d.fly?8:14;u.vx+=(vx-u.vx)*Math.min(1,ac*dt);u.vz+=(vz-u.vz)*Math.min(1,ac*dt);
  const r=u.d.fly?.3:.34;let nx=u.x+u.vx*dt,nz=u.z+u.vz*dt;
  if(u.d.fly){nx=clamp(nx,.5,W.w-.5);nz=clamp(nz,.5,W.h-.5);
    // 自爆機は低い遮蔽の上を飛ぶが高い壁は越えられない
    const hi=(x,z)=>{const P=CP[cellT(x,z)];return P.solid&&P.h>1.5};
    if(hi(Math.floor(nx),Math.floor(u.z)))nx=u.x;if(hi(Math.floor(u.x),Math.floor(nz)))nz=u.z;u.x=nx;u.z=nz;return}
  // x
  u.x=nx;resolve(u,r);u.z=nz;resolve(u,r);
}
function resolve(u,r){
  const x0=Math.floor(u.x-r),x1=Math.floor(u.x+r),z0=Math.floor(u.z-r),z1=Math.floor(u.z+r);
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){if(!solidAt(x,z))continue;
    const qx=clamp(u.x,x,x+1),qz=clamp(u.z,z,z+1),dx=u.x-qx,dz=u.z-qz,d=Math.hypot(dx,dz);
    if(d<r){if(d>1e-4){u.x+=dx/d*(r-d);u.z+=dz/d*(r-d)}else{const cx=x+.5,cz=z+.5,ax=u.x-cx,az=u.z-cz;if(Math.abs(ax)>Math.abs(az))u.x=ax>0?x+1+r:x-r;else u.z=az>0?z+1+r:z-r}}}}

function updateUnit(u,dt,input){
  if(!u.alive){u.dead+=dt;u.rsp-=dt;if(u.rsp<=0&&!G.over)spawnUnit(u);return}
  u.inv=Math.max(0,u.inv-dt);u.hitT=Math.max(0,u.hitT-dt);u.recoil=Math.max(0,u.recoil-dt*8);u.fireFlash=Math.max(0,u.fireFlash-dt);u.frenzy=Math.max(0,u.frenzy-dt);
  const w=u.w;w.cd=Math.max(0,w.cd-dt);w.bloom=Math.max(0,w.bloom-dt*.12);
  if(w.rel>0){w.rel-=dt;if(w.rel<=0){if(w.d.shell){w.ammo++;if(w.ammo<w.mag)w.rel=w.d.rel*u.mult.rel;if(u.isPlayer)sfx('shell')}else{w.ammo=w.mag;if(u.isPlayer)sfx('reloaded')}}}
  if(u.gad&&u.gad.ch<u.gad.max){u.gad.cd-=dt;if(u.gad.cd<=0){u.gad.ch++;u.gad.cd=u.gad.ch<u.gad.max?GADS[u.gad.t].cd*gadCdMul(u):0}}
  // 自然回復
  const rd=u.isPlayer&&hasPerk('medic')?3:5;if(G.t-u.lastHurt>rd&&u.hp<u.hpMax&&!u.d.fly)u.hp=Math.min(u.hpMax,u.hp+6*u.mult.regen*dt);
  let mv;
  if(input){mv=input(u,dt)}else mv=aiUpdate(u,dt);
  // 押し合い
  for(const v of G.units){if(v===u||!v.alive||v.d.fly!==u.d.fly)continue;const dx=u.x-v.x,dz=u.z-v.z,d=Math.hypot(dx,dz);if(d<.72&&d>1e-3){const k=(.72-d)*4;mv[0]+=dx/d*k;mv[1]+=dz/d*k}}
  moveUnit(u,mv[0],mv[1],dt);
  const sp=Math.hypot(u.vx,u.vz);u.walk+=sp*dt*2.2;
  // 体の向き
  u.face+=clamp(wrapA(u.aim-u.face),-12*dt,12*dt);
  // 回復箱
  for(const m of W.meds)if(m.cd<=0&&Math.hypot(m.x-u.x,m.z-u.z)<.8&&(u.hp<u.hpMax||u.ar<u.arMax)&&!u.d.fly){m.cd=25;u.hp=Math.min(u.hpMax,u.hp+60);u.ar=Math.min(u.arMax,u.ar+30);if(u.isPlayer){sfx('pickup');toast('救急箱 +60')}}
  if(u.d.boss)bossUpdate(u,dt);
  if(u.fuse){u.fuse-=dt;if(u.fuse<=0){u.fuse=0;explode(u.x,u.z,2.6,58,u.team,u,'drone');if(u.alive){u.hp=0;kill(u,null,'self')}}}
}
function bossUpdate(u,dt){u.bt=(u.bt||6)-dt;if(u.bt<=0&&u.ai.tgt){u.bt=12+RND()*3;
  // 自爆機を2機呼ぶ
  let n=0;for(const v of G.units)if(v.summon&&v.alive)n++;if(n<2)for(let k=0;k<2;k++){const d=makeUnit(1,'en','drone');d.summon=true;d.name='将の自爆機';applyMods(d);d.x=u.x+(k?1:-1);d.z=u.z;d.alive=true;d.hp=d.hpMax;d.rsp=1e9;G.units.push(d)}
  sfx('summon',u.x,u.z)}
  u.bg=(u.bg||4)-dt;if(u.bg<=0&&u.ai.tgt){u.bg=7+RND()*2;const t=u.ai.tgt;for(let k=0;k<2;k++){const tx=t.x+(RND()-.5)*4,tz=t.z+(RND()-.5)*4;enemyTelegraph(u,tx,tz);u.gad={t:'frag',ch:1,max:1,cd:0};throwGadget(u,tx,tz)}u.gad=null}}

function updateMatch(dt,input){
  if(G.over){G.overT+=dt}
  G.t+=dt;
  if(!G.over){G.time-=dt;
    if(G.mode==='dom'){G.zoneT-=dt;if(G.zoneT<=0){G.zoneI=(G.zoneI+1)%3;G.zoneT=50;G.events.push({t:'zone'});sfx('zone')}
      const z=zoneP();const n=[0,0];for(const u of G.units)if(u.alive&&!u.d.fly&&Math.hypot(u.x-z.x,u.z-z.z)<z.r)n[u.team]++;
      const hold=n[0]&&!n[1]?0:n[1]&&!n[0]?1:n[0]&&n[1]?2:-1;
      if(hold===0||hold===1){G.zoneProg=(G.zoneProg||0)+dt*(1+Math.min(2,n[hold]-1)*.25);while(G.zoneProg>=1){G.zoneProg-=1;G.score[hold]++;for(const u of G.units)if(u.alive&&u.team===hold&&Math.hypot(u.x-z.x,u.z-z.z)<z.r)u.st.cap++}}
      if(hold!==G.zoneHold){if(hold===0&&G.zoneHold!==0)sfx('capture');G.zoneHold=hold}}
    // 勝敗
    const g=G.goal;if(G.score[0]>=g||G.score[1]>=g||G.time<=0){
      if(G.time<=0&&G.score[0]===G.score[1]&&!G.ot){G.ot=true;G.time=30;G.events.push({t:'ot'})}
      else endMatch(G.score[0]>G.score[1])}}
  for(const u of G.units)updateUnit(u,dt,u.isPlayer&&input?input:null);
  // 消えた召喚機
  for(let i=G.units.length-1;i>=0;i--){const u=G.units[i];if(u.summon&&!u.alive&&u.dead>1)G.units.splice(i,1)}
  updateProj(dt);
  for(const m of W.meds)m.cd-=dt;
  // 敵の見え方（プレイヤー視点）
  const P=G.player;
  for(const u of G.units){if(u.team===0){u.seen=1;continue}
    let vis=false;if(u.alive&&P){const d=Math.hypot(u.x-P.x,u.z-P.z);if(P.alive?(d<viewR(P)&&losClear(P.x,P.z,u.x,u.z)):false)vis=true;
      if(!vis&&d<2.2)vis=true;for(const s of G.sensors)if(s.team===0&&Math.hypot(u.x-s.x,u.z-s.z)<s.r)vis=true;
      const K=!P.alive&&G.spec&&G.spec.alive?G.spec:null;
      if(!vis&&K&&(u===K||(Math.hypot(u.x-K.x,u.z-K.z)<viewR(K)&&losClear(K.x,K.z,u.x,u.z))))vis=true;
      if(!vis&&!P.alive&&!K){for(const v of G.units)if(v.team===0&&v.alive&&Math.hypot(u.x-v.x,u.z-v.z)<viewR(v)&&losClear(v.x,v.z,u.x,u.z)){vis=true;break}}}
    if(vis){u.seen=Math.min(1,u.seen+dt*8);u.ghost=hasPerk('eye')?2:0;u.ghostX=u.x;u.ghostZ=u.z}else{if(u.ghost>0)u.ghost-=dt;u.seen=Math.max(0,u.seen-dt*(u.ghost>0?0:5))}}
}
function endMatch(win){if(G.over)return;G.over=true;G.win=win;G.overT=0;G.slowmo=1.4;G.events.push({t:'end',win})}
