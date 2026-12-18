// 定義: 口径・銃座・敵・作戦・研究
export const CAL = ['7.62', '12.7', '14.5', '20', '25', '30', '40', '57', '76', '90', '105', '120'];
export const MAXLV = CAL.length;
export const LVCOL = ['#7d8a52', '#a39a45', '#3f8a74', '#4a6aa8', '#7a55a6', '#b0473a', '#cf7426', '#c9a028', '#b8c2c8', '#e8c850', '#f2ecd8', '#ff6a30'];
export const dmgMul = (lv) => Math.pow(2.25, lv - 1);
// 特殊弾
export const SPEC = {
  ap: { n: '徹甲', c: '#6ab4ff', d: '装甲の7割を無視する' },
  inc: { n: '焼夷', c: '#ff5a3a', d: '当たった敵を燃やす（威力の4割を3秒で）' },
  he: { n: '榴弾', c: '#ffd040', d: '当たった所で小さく炸裂する' },
};

// 銃座: rof=毎秒, dmg=1発, rpc=1箱の弾数, rng=射程(m)
export const WEP = {
  hmg: { n: '重機関銃', s: '重機', rof: 9, dmg: 12, rpc: 24, rng: 165, spd: 300, spread: .010, air: 1, gnd: 1, cost: 0, up: 70, d: '速い連射。何にでも撃てる万能の主力。' },
  cannon: { n: '機関砲', s: '機関砲', rof: 3.4, dmg: 40, rpc: 8, rng: 185, spd: 240, spread: .006, splash: 2.6, air: 1, gnd: 1, cost: 110, up: 80, d: '20mmの炸裂弾。小さく爆ぜて歩兵の群れに強い。' },
  mortar: { n: '迫撃砲', s: '迫撃', rof: .55, dmg: 95, rpc: 4, rng: 200, minr: 35, spd: 0, splash: 7.5, air: 0, gnd: 1, cost: 150, up: 90, d: '山なりに撃つ。密集した所へ大きな爆発。空と近くには撃てない。' },
  at: { n: '対戦車砲', s: '対戦車', rof: .5, dmg: 320, rpc: 2, rng: 210, spd: 420, pierce: 3, apx: .5, air: 0, gnd: 1, cost: 180, up: 100, d: '一撃が重く、装甲の半分を無視して貫通する。戦車狩り。' },
  aa: { n: '対空機関砲', s: '対空', rof: 13, dmg: 9, rpc: 36, rng: 220, spd: 340, spread: .012, air: 1, gnd: 1, airx: 2.6, gndx: .5, cost: 150, up: 80, d: '連装の高射機関砲。空の敵に2.6倍、地上には半分。' },
  flame: { n: '火炎放射器', s: '火炎', rof: 10, dmg: 9, rpc: 40, rng: 48, spd: 0, cone: .38, burn: 1, air: 0, gnd: 1, cost: 130, up: 70, d: '近くを扇形に焼き払う。燃え移る。防壁に迫る群れの最後の盾。' },
  rocket: { n: '多連装ロケット', s: 'ロケット', rof: 4, salvo: 8, reload: 5.5, dmg: 60, rpc: 8, rng: 230, minr: 30, spd: 120, splash: 5, air: 0, gnd: 1, cost: 260, up: 120, d: '8発を一気に撃ち込み、長く装填する。広い範囲を耕す。' },
};
export const WEP_ORDER = ['hmg', 'cannon', 'mortar', 'at', 'aa', 'flame', 'rocket'];
export const WEP_MAXLV = 10;
export const wepDmgLv = (lv) => 1 + .28 * (lv - 1);
export const wepRofLv = (lv) => 1 + .05 * (lv - 1);

// 敵: hp, arm(装甲), spd(m/s), r(当たり半径), h(中心高さ), stop(停止して撃つ距離 m・防壁から), atk
export const EN = {
  rifle: { n: '小銃兵', hp: 55, arm: 0, spd: 4.3, r: .7, h: .95, stop: 55, dps: 1.5, bounty: 3, cost: 1, kind: 'inf' },
  sprint: { n: '突撃兵', hp: 40, arm: 0, spd: 7.6, r: .7, h: .95, stop: 0, boom: 22, bounty: 3, cost: 1.1, kind: 'inf' },
  shield: { n: '盾兵', hp: 130, arm: 9, spd: 3.1, r: .85, h: .95, stop: 45, dps: 1.8, bounty: 6, cost: 2.2, kind: 'inf' },
  rpg: { n: '対戦車兵', hp: 75, arm: 0, spd: 3.8, r: .7, h: .95, stop: 72, shot: 16, rate: 5, bounty: 6, cost: 2.4, kind: 'inf' },
  bike: { n: 'バイク兵', hp: 100, arm: 3, spd: 13, r: 1.2, h: .8, stop: 0, boom: 30, bounty: 6, cost: 3, kind: 'veh' },
  jeep: { n: '機銃車', hp: 320, arm: 6, spd: 8, r: 2.0, h: 1.0, stop: 66, dps: 5, bounty: 14, cost: 6, kind: 'veh' },
  apc: { n: '装甲兵員車', hp: 900, arm: 15, spd: 5.5, r: 2.6, h: 1.3, stop: 82, dps: 4, drop: 4, bounty: 30, cost: 14, kind: 'veh' },
  tank: { n: '戦車', hp: 2200, arm: 32, spd: 3.6, r: 3.0, h: 1.4, stop: 100, shot: 32, rate: 5, bounty: 70, cost: 32, kind: 'veh' },
  spg: { n: '自走砲', hp: 1100, arm: 14, spd: 4.2, r: 2.8, h: 1.4, stop: 150, shot: 62, rate: 7, bounty: 60, cost: 26, kind: 'veh' },
  heli: { n: '攻撃ヘリ', hp: 800, arm: 7, spd: 10, r: 3.2, h: 0, stop: 74, shot: 11, burst: 4, rate: 5, bounty: 42, cost: 18, kind: 'air', alt: 14 },
  drone: { n: '自爆ドローン', hp: 45, arm: 0, spd: 17, r: .9, h: 0, stop: 0, boom: 18, bounty: 4, cost: 1.4, kind: 'air', alt: 9 },
  // 主
  b_lion: { n: '超重戦車「鉄獅子」', hp: 5100, arm: 48, spd: 2.2, r: 5.2, h: 2.2, stop: 100, shot: 26, rate: 3.4, bounty: 600, cost: 0, kind: 'veh', boss: 1 },
  b_hawk: { n: '大型攻撃ヘリ「荒鷲」', hp: 5400, arm: 18, spd: 7, r: 6, h: 0, stop: 88, shot: 11, burst: 8, rate: 4, bounty: 650, cost: 0, kind: 'air', alt: 18, boss: 1, spawn: 'drone' },
  b_fort: { n: '陸上要塞「城塞」', hp: 12000, arm: 52, spd: 1.3, r: 8, h: 3.0, stop: 115, shot: 38, rate: 1.6, bounty: 900, cost: 0, kind: 'veh', boss: 1, spawn: 'rifle' },
  b_ship: { n: '強襲揚陸艦「海神」', hp: 11000, arm: 46, spd: 0, r: 13, h: 5, stop: 999, shot: 18, rate: 4.5, bounty: 1200, cost: 0, kind: 'ship', boss: 1, spawn: 'apc' },
};

// 戦域
export const THEATERS = [
  { id: 'desert', n: '砂漠の峠', sub: '第一戦域', sky: ['#4a6fa0', '#f2b27a'], fog: '#d9a37a', sun: '#ffd2a0', ground: ['#b88a5a', '#9a7048', '#c8a070'], road: '#8a6a4a', pal: 0,
    types: ['rifle', 'sprint', 'shield', 'rpg', 'bike', 'jeep', 'apc', 'tank'], boss: 'b_lion' },
  { id: 'snow', n: '雪の渓谷', sub: '第二戦域', sky: ['#7d93b0', '#dfe6ee'], fog: '#c8d2de', sun: '#ffffff', ground: ['#e8eef2', '#b8c4cc', '#f4f8fa'], road: '#8a929a', pal: 1,
    types: ['rifle', 'sprint', 'shield', 'rpg', 'bike', 'jeep', 'apc', 'tank', 'heli', 'drone'], boss: 'b_hawk' },
  { id: 'ruin', n: '廃墟の街', sub: '第三戦域', sky: ['#4a4e58', '#a89a88'], fog: '#8e8a84', sun: '#ffe0b0', ground: ['#6e6a64', '#5a5650', '#827c72'], road: '#45434a', pal: 2,
    types: ['rifle', 'sprint', 'shield', 'rpg', 'bike', 'jeep', 'apc', 'tank', 'spg', 'heli', 'drone'], boss: 'b_fort' },
  { id: 'port', n: '夜の港', sub: '第四戦域', sky: ['#05070e', '#1c2640'], fog: '#141a2a', sun: '#8aa4ff', ground: ['#3a3e46', '#2a2e36', '#4a4e56'], road: '#22252c', pal: 3, night: 1,
    types: ['rifle', 'sprint', 'shield', 'rpg', 'bike', 'jeep', 'apc', 'tank', 'spg', 'heli', 'drone'], boss: 'b_ship' },
];
export const MISSIONS_PER = 6;
export function missionInfo(ti, mi) {
  const g = ti * MISSIONS_PER + mi, th = THEATERS[ti];
  const boss = mi === MISSIONS_PER - 1;
  const waves = boss ? 6 + Math.ceil(ti / 2) : 6 + Math.min(4, Math.floor(mi / 2)) + ti;
  const names = [['砂塵', '涸れ川', '岩窓', '日没', '蜃気楼', '獅子の峠'], ['白い朝', '凍河', '吹雪', '氷柱', '雪崩', '鷲の巣'], ['瓦礫', '時計塔', '地下鉄', '灰の雨', '大通り', '城塞'], ['埠頭', '灯台', 'クレーン', '霧笛', '潮目', '海神']];
  return { g, ti, mi, th, boss, waves, name: names[ti][mi], hpMul: Math.pow(1.21, g), cash: 160 + g * 10 };
}

// 研究（勲章で）
export const RES = [
  // 補給
  { id: 'belt', br: 0, n: '補給帯', d: '箱が流れてくる間隔 -10%', max: 5, cost: [2, 3, 5, 7, 10] },
  { id: 'base', br: 0, n: '基準口径', d: '流れてくる箱の口径 +1段', max: 3, cost: [6, 14, 26] },
  { id: 'depot', br: 0, n: '弾薬庫拡張', d: '弾薬庫の棚 +1段（5つ）', max: 2, cost: [4, 10] },
  { id: 'queue', br: 0, n: '給弾口', d: '各銃座に待たせられる箱 +1', max: 1, cost: [5] },
  { id: 'loader', br: 0, n: '給弾手', d: '弾の切れた銃座へ、箱を自動で運ぶ兵が付く', max: 1, cost: [8] },
  { id: 'sorter', br: 0, n: '整理兵', d: '同じ口径の箱を、ときどき自動で合わせる', max: 1, cost: [12] },
  { id: 'ap', br: 0, n: '徹甲弾', d: '補給帯に徹甲弾の箱が混ざる', max: 1, cost: [4] },
  { id: 'inc', br: 0, n: '焼夷弾', d: '補給帯に焼夷弾の箱が混ざる', max: 1, cost: [6] },
  { id: 'he', br: 0, n: '榴弾', d: '補給帯に榴弾の箱が混ざる', max: 1, cost: [8] },
  // 火器
  { id: 'w_mortar', br: 1, n: '迫撃砲', d: '銃座に迫撃砲を建てられる', max: 1, cost: [3] },
  { id: 'w_at', br: 1, n: '対戦車砲', d: '銃座に対戦車砲を建てられる', max: 1, cost: [5] },
  { id: 'w_aa', br: 1, n: '対空機関砲', d: '銃座に対空機関砲を建てられる', max: 1, cost: [4] },
  { id: 'w_flame', br: 1, n: '火炎放射器', d: '銃座に火炎放射器を建てられる', max: 1, cost: [6] },
  { id: 'w_rocket', br: 1, n: '多連装ロケット', d: '銃座に多連装ロケットを建てられる', max: 1, cost: [10] },
  { id: 'slots', br: 1, n: '銃座の増設', d: '建てられる銃座 +1（最大4）', max: 2, cost: [5, 9] },
  { id: 'main', br: 1, n: '主銃座の改良', d: '主銃座の威力 +15%', max: 5, cost: [2, 3, 5, 7, 10] },
  { id: 'vet', br: 1, n: '熟練兵', d: '建てた銃座が Lv+1 から始まる', max: 3, cost: [6, 10, 15] },
  // 防御
  { id: 'wall', br: 2, n: '防壁', d: '防壁の耐久 +20%', max: 5, cost: [2, 4, 6, 8, 11] },
  { id: 'cash', br: 2, n: '軍資金', d: '作戦開始時の資金 +80', max: 3, cost: [3, 6, 9] },
  { id: 'loot', br: 2, n: '戦利品', d: '撃破で得る資金 +12%', max: 3, cost: [4, 7, 11] },
  { id: 'wire', br: 2, n: '鉄条網', d: '防壁の前で敵の足が 25% 鈍る', max: 1, cost: [7] },
  // 支援
  { id: 's_repair', br: 3, n: '応急修理', d: '防壁を 25% 直す（待ち 70秒）', max: 1, cost: [4] },
  { id: 's_drop', br: 3, n: '補給投下', d: '基準より2段上の箱を3つ投下（待ち 60秒）', max: 1, cost: [5] },
  { id: 's_arty', br: 3, n: '砲撃支援', d: '視界をタップした所へ10発の砲撃（待ち 50秒）', max: 1, cost: [7] },
  { id: 's_air', br: 3, n: '航空攻撃', d: '攻撃機が戦場を横一文字に焼き払う（待ち 90秒）', max: 1, cost: [12] },
  { id: 'fever', br: 3, n: '熱狂', d: '熱狂射撃の時間 +2秒', max: 3, cost: [3, 6, 9] },
];
export const RES_BR = ['補給', '火器', '防御', '支援'];
export const SUPPORTS = {
  s_repair: { n: '修理', ic: '修', cd: 70 },
  s_drop: { n: '投下', ic: '投', cd: 60 },
  s_arty: { n: '砲撃', ic: '砲', cd: 50, aim: 1 },
  s_air: { n: '空爆', ic: '空', cd: 90, aim: 1 },
};
// 銃座の位置 (x, z) — 0 が主銃座
export const SLOT_POS = [[0, 0], [-8.5, .6], [8.5, .6], [-17, 1.4], [17, 1.4]];
export const WALL_Z = -4.2; // 防壁の線

// 見やすさのため敵を大きめに描く(当たり判定も同じ倍率)
export const ESCALE = { inf: 1.5, veh: 1.25, air: 1.3, ship: 1 };
for (const k in EN) { const d = EN[k]; d.sc = d.boss ? 1 : ESCALE[d.kind]; d.r *= d.sc; d.h *= d.sc; }
