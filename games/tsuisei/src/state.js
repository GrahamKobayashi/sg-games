// 共有状態
export const G = {
  state: 'title',      // title | select | play | pause | dead | win | levelup
  t: 0,                // 経過(実時間 秒、ステージ間も進む)
  runT: 0,             // ラン経過(危険度に使う、転送中は止まる)
  stage: 0,            // 0始まりの通算ステージ
  loop: 0,
  diff: 1,             // 難度 0易 1並 2難
  coeff: 1,
  gold: 0,
  lunar: 0,
  kills: 0,
  enemies: [],
  projs: [],
  inter: [],           // 調べられる物
  pickups: [],         // 落ちている品目・回復球
  allies: [],          // ドローン・砲台
  zones: [],           // 地面の効果(炎・氷)
  P: null,             // プレイヤー
  tp: null,            // 転送門
  dt: 0,
  timeScale: 1,
  bossBar: [],
  stats: { dmg: 0, taken: 0, items: 0, gold: 0, chests: 0, kills: 0, elites: 0, bosses: 0, maxHit: 0 },
  log: [],
  hooks: {},
  quality: 1,
  sim: false,          // 描画なしの高速シミュ
  seed: 1,
};
export const DIFFS = [
  { name: '穏', en: 'CALM', scale: 1, hp: 1, regen: 1.5, dmgTaken: .5, col: '#6fd2a0', desc: '敵の攻撃が半分。気楽に旅をしたい人へ。' },
  { name: '荒', en: 'STORM', scale: 2, hp: 1, regen: 1, dmgTaken: 1, col: '#f0c060', desc: '基準の難度。時間が経つほど敵が強くなる。' },
  { name: '嵐', en: 'TEMPEST', scale: 3, hp: 1, regen: .6, dmgTaken: 1, col: '#ff6070', desc: '危険度の上がりが速く、敵も硬い。自然回復も弱い。' },
];
export const LEVELS = ['平穏', '警戒', '緊迫', '危険', '激戦', '苛烈', '絶望', '終焉', '深淵', '星喰'];
export const RAR = {
  w: { name: '常', col: '#e8e8e8', dark: '#6a6a72', w: 79 },
  g: { name: '良', col: '#7ee07a', dark: '#2c6a2a', w: 20 },
  r: { name: '稀', col: '#ff5a5a', dark: '#7a1e1e', w: 1 },
  y: { name: '主', col: '#ffd84a', dark: '#7a6010', w: 0 },
  b: { name: '月', col: '#6ab4ff', dark: '#1c3a7a', w: 0 },
  o: { name: '装', col: '#ff9a30', dark: '#7a4010', w: 0 },
};
export function now() { return G.t; }
