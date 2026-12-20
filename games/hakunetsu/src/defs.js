// 武器・機体・屍・作戦・施設の定義
// 武器: dmg(直撃・中心) r(爆風半径) ap(装甲貫通) spd(弾速m/s) rof(毎秒) mag(弾倉) rl(装填秒) spread(散布m) heat(1発の発熱 0..1)
export const WEP = {
  g25: { n: '25mm 回転砲', s: '25mm', dmg: 38, r: 2.4, ap: 4, spd: 620, rof: 24, heat: .011, cool: .32, spread: 1.4, tracer: 1, desc: '連射で群れを薙ぐ。撃ち続けると過熱して止まる。', ret: 'g' },
  c40: { n: '40mm 機関砲', s: '40mm', dmg: 160, r: 6, ap: 10, spd: 520, rof: 2.6, mag: 8, rl: 3.2, spread: .9, tracer: 1, desc: '一発ごとに小さく爆ぜる主力。8発で装填。', ret: 'c' },
  h105: { n: '105mm 榴弾砲', s: '105', dmg: 1100, r: 14, ap: 30, spd: 300, rof: 1, mag: 1, rl: 5.5, spread: 1.6, desc: '大群も巨躯も吹き飛ぶ。味方の近くには撃てない。', ret: 'h', big: 1 },
  c30: { n: '30mm 精密砲', s: '30mm', dmg: 95, r: 1.4, ap: 26, spd: 800, rof: 6, mag: 30, rl: 2.6, spread: .35, tracer: 1, desc: '貫通弾。装甲の屍を一体ずつ確実に。味方の傍でも安全。', ret: 'p' },
  rkt: { n: 'ロケット斉射', s: 'RKT', dmg: 260, r: 7, ap: 14, spd: 240, rof: 9, mag: 8, rl: 8, spread: 6, desc: '八発を照準の周りに撒く。広い範囲の掃除に。', ret: 'r', rocket: 1 },
  msl: { n: '誘導弾', s: 'MSL', dmg: 2600, r: 8, ap: 40, spd: 170, rof: 1, mag: 1, rl: 10, spread: 0, desc: '照準の下の目標を追いかける。巨躯・巣・主に。', ret: 'm', guided: 1 },
  inc: { n: '焼夷弾', s: 'INC', dmg: 80, r: 4, ap: 6, spd: 320, rof: 1.2, mag: 3, rl: 6, spread: 1.2, desc: '着弾点を12秒燃やす。通り道を塞ぐ。', ret: 'i', fire: 1 },
};
export const WEP_ORDER = ['g25', 'c40', 'h105', 'c30', 'rkt', 'inc', 'msl'];
// 解放条件: 地域r 作戦m をクリア / 物資
export const WEP_UNLOCK = { g25: null, c40: null, h105: { r: 0, m: 1, cost: 0 }, c30: { r: 0, m: 3, cost: 400 }, rkt: { r: 1, m: 0, cost: 700 }, inc: { r: 1, m: 2, cost: 900 }, msl: { r: 2, m: 0, cost: 1400 } };
export const wepUpCost = (lv) => Math.round(120 * Math.pow(lv, 1.55));

export const AIR = [
  { id: 'karasu', n: '軽攻撃機「鴉」', slots: 2, radius: 230, alt: 270, w: .055, noise: 1, zoom: [26, 13], cost: 0, req: null, desc: '低く小さく回る。枠は二つ。' },
  { id: 'washi', n: '中型攻撃機「鷲」', slots: 3, radius: 250, alt: 300, w: .05, noise: .8, zoom: [26, 13, 6.5], cost: 1500, req: { r: 0, hangar: 2 }, desc: '枠三つ。センサーの倍率が上がり、映像のノイズが減る。' },
  { id: 'hou', n: '重攻撃機「鵬」', slots: 4, radius: 270, alt: 330, w: .045, noise: .6, zoom: [27, 13, 6], cost: 4200, req: { r: 1, hangar: 4 }, desc: '枠四つ。大きくゆっくり回る、空飛ぶ砲台。' },
];

// 屍: hp spd(m/s) dps ap(装甲) sz(大きさ倍) heat
export const ZT = {
  walk: { n: '歩き屍', hp: 70, spd: 1.6, dps: 12, ar: 0, sz: 1, heat: .42, w: 1, sw: .55 },
  run: { n: '走り屍', hp: 50, spd: 4.4, dps: 10, ar: 0, sz: .95, heat: .47, w: 1, sw: 1 },
  crawl: { n: '這い屍', hp: 60, spd: 1.05, dps: 11, ar: 0, sz: 1, heat: .4, w: 1, sw: .4, crawl: 1 },
  bloat: { n: '膨れ', hp: 150, spd: 1.0, dps: 6, ar: 0, sz: 1.35, heat: .86, w: 1.7, sw: .4, boom: { dmg: 120, r: 7 } },
  armor: { n: '装甲屍', hp: 260, spd: 1.5, dps: 12, ar: 14, sz: 1.08, heat: .38, w: 1.15, sw: .6 },
  brute: { n: '巨躯', hp: 1400, spd: 1.25, dps: 40, ar: 22, sz: 2.1, heat: .55, w: 1.25, sw: .45 },
  scream: { n: '叫び', hp: 90, spd: 1.7, dps: 6, ar: 0, sz: .95, heat: .6, w: .85, sw: .7, scream: 1 },
  mother: { n: '母体', hp: 11000, spd: 1.15, dps: 90, ar: 24, sz: 4.2, heat: .95, w: 1.5, sw: .35, boss: 1 },
};
export const ZKEYS = Object.keys(ZT);

// 地域と作戦
// type: escort rescue defend nest convoy boss
export const REGIONS = [
  {
    id: 'kogai', n: '北部郊外', sub: '第一地域', theme: 'suburb', diff: 1, pool: { walk: 1, run: .25 },
    ms: [
      { type: 'escort', n: '最初の夜', d: '地上班を回収地点まで届けろ。屍は鈍いが、数が多い。', pool: { walk: 1 }, len: 1 },
      { type: 'rescue', n: '薬局の三人', d: '薬局に立て籠もる三人を連れ出し、ヘリへ。', civ: 3, pool: { walk: 1, run: .2 } },
      { type: 'defend', n: '給水塔', d: '給水塔の陣地を150秒守れ。105mmが届いた。', dur: 150, pool: { walk: 1, run: .3, crawl: .25 } },
      { type: 'nest', n: '温床', d: '住宅街に巣が三つ。巣を焼き払え。巣は熱い。家に巣食ったものは屋根ごと撃て。', nests: 3, pool: { walk: 1, run: .3, bloat: .15 } },
      { type: 'convoy', n: '北の道', d: '燃料車三台を町の外まで。止まった車は囲まれる。', trucks: 3, pool: { walk: 1, run: .35, bloat: .15, crawl: .2 } },
      { type: 'boss', n: '母体', d: '地上班の陣地へ巨大な熱源が来る。母体を倒せ。', dur: 9999, pool: { walk: 1, run: .35, crawl: .3, bloat: .15 }, boss: 'mother' },
    ]
  },
  {
    id: 'wangan', n: '湾岸工業地帯', sub: '第二地域', theme: 'harbor', diff: 1.3, pool: { walk: 1, run: .35, armor: .2 },
    ms: [
      { type: 'escort', n: '倉庫通り', d: '倉庫の間を抜けて桟橋へ。装甲屍は25mmが効きにくい。', pool: { walk: 1, run: .35, armor: .25 }, len: 1.2 },
      { type: 'rescue', n: '管制室', d: '港湾管制室の四人を救出。叫ぶ屍が群れを呼ぶ。先に黙らせろ。', civ: 4, pool: { walk: 1, run: .35, scream: .08, armor: .15 } },
      { type: 'convoy', n: '積荷', d: '物資車四台を護衛。巨躯が道を塞ぎに来る。', trucks: 4, pool: { walk: 1, run: .4, armor: .2, brute: .03 } },
      { type: 'nest', n: 'コンテナの巣', d: 'コンテナ置き場に巣が四つ。', nests: 4, pool: { walk: 1, run: .4, bloat: .2, scream: .05 } },
      { type: 'defend', n: '燃料タンク', d: 'タンク脇の陣地を180秒。膨れを近づけるな。', dur: 180, pool: { walk: 1, run: .45, bloat: .25, armor: .2, brute: .03 } },
      { type: 'boss', n: '岸壁の母体', d: '海から上がった母体。周りの群れごと沈めろ。', dur: 9999, pool: { walk: 1, run: .45, armor: .25, scream: .05, bloat: .15 }, boss: 'mother' },
    ]
  },
  {
    id: 'kyushi', n: '旧市街', sub: '第三地域', theme: 'city', diff: 1.6, pool: { walk: 1, run: .45, armor: .3, crawl: .25 },
    ms: [
      { type: 'rescue', n: '病院', d: '病院の屋上から五人。高い建物が射線を切る。旋回を待て。', civ: 5, pool: { walk: 1, run: .45, armor: .3, scream: .06 } },
      { type: 'escort', n: '大通り', d: '大通りを駅まで。両脇のビルから群れが溢れる。', pool: { walk: 1, run: .5, armor: .3, brute: .04, crawl: .3 }, len: 1.35 },
      { type: 'nest', n: '地下街の口', d: '地下街の入口に巣が五つ。', nests: 5, pool: { walk: 1, run: .5, bloat: .25, armor: .3, scream: .06 } },
      { type: 'convoy', n: '撤退路', d: '五台の車列で市街を抜ける。', trucks: 5, pool: { walk: 1, run: .5, armor: .3, brute: .05, bloat: .2 } },
      { type: 'defend', n: '放送局', d: '放送局の屋上で救援信号を流す。200秒守れ。', dur: 200, pool: { walk: 1, run: .55, armor: .35, brute: .05, scream: .06, crawl: .3 } },
      { type: 'boss', n: '最後の拠点', d: '我々の拠点に三体の母体。拠点を守り抜け。', dur: 9999, pool: { walk: 1, run: .55, armor: .35, bloat: .2, brute: .05, scream: .05 }, boss: 'mother', bosses: 3, base: 1 },
    ]
  },
];
export const MT_N = { escort: '護衛', rescue: '救出', defend: '防衛', nest: '巣の破壊', convoy: '車列護衛', boss: '主', endless: '自由作戦', daily: '今日の作戦', basedef: '拠点防衛' };

// 施設 lv0..5
export const FAC = {
  barracks: { n: '兵舎', d: (lv) => `地上班 ${squadSize(lv)}人・体力 +${lv * 12}%`, max: 5 },
  armory: { n: '武器庫', d: (lv) => `小銃の威力 +${lv * 14}%${lv >= 2 ? '・機関銃手' : ''}${lv >= 4 ? '・擲弾兵' : ''}`, max: 5 },
  infirmary: { n: '医務室', d: (lv) => `${lv >= 1 ? '衛生兵が同行・' : ''}倒れた仲間の持ちこたえ +${lv * 20}%`, max: 5 },
  hangar: { n: '整備場', d: (lv) => `武器の改良上限 Lv${Math.min(5, 1 + lv)}${lv >= 2 ? '・中型機' : ''}${lv >= 4 ? '・重攻撃機' : ''}`, max: 5 },
  radio: { n: '通信所', d: (lv) => [lv >= 1 && '補給投下', lv >= 2 && '敵味方識別と地図', lv >= 3 && '空爆', lv >= 4 && '支援の待ち時間 -25%'].filter(Boolean).join('・') || '支援なし', max: 5 },
  depot: { n: '倉庫', d: (lv) => `作戦の物資 +${lv * 12}%`, max: 5 },
};
export const FAC_ORDER = ['barracks', 'armory', 'infirmary', 'hangar', 'radio', 'depot'];
export const facCost = (lv) => Math.round(150 * Math.pow(lv + 1, 1.7));
export const facReq = (lv) => 4 + lv * 7; // 生存者
export function squadSize(lv) { return 4 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0); }

export const SUP = {
  drop: { n: '補給投下', key: 'radio', lv: 1, cd: 45, d: '照準の位置へ医療箱。近くの味方を回復・倒れた者を起こす。' },
  strike: { n: '空爆', key: 'radio', lv: 3, cd: 70, d: '照準を通る線に爆弾を六発。向きは機首の方向。' },
};

// 拠点防衛: 13x13 の格子(1マス6m)。中央3x3は司令部
export const BG = 13, BCELL = 6;
export const BD = {
  wall: { n: '防壁', s: '壁', cost: 30, sz: 1, d: '屍を止める土嚢の箱。囲み過ぎると群れは壁を叩き壊しに来る。', max: () => 60 },
  tower: { n: '監視塔', s: '塔', cost: 160, sz: 1, d: '小銃兵が上から撃つ。壊されると兵も落ちる。', max: (f) => 2 + f.barracks },
  mg: { n: '機関銃座', s: '銃', cost: 240, sz: 1, d: '機関銃手が近づく群れを薙ぐ。武器庫Lv2から。', max: (f) => f.armory >= 2 ? f.armory : 0 },
  mine: { n: '地雷', s: '雷', cost: 50, sz: 1, d: '踏まれると爆ぜる。一回きりだが、戦いの後に埋め直す。', max: () => 12 },
};
export const BD_ORDER = ['wall', 'tower', 'mg', 'mine'];
