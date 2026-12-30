// 架空の島「環ノ島」。町・街道・会社・荷。名前はすべて創作
export const W = 14000, H = 11000;      // 実寸(m)。表示距離は SCALE 倍
export const SCALE = 20;
export const TOWNS = [
  { id: 'shiomi', name: '潮見', en: 'SHIOMI', x: 3500, z: 8300, h: 9, rot: .12, nx: 3, nz: 3, sp: 180, kind: 'port', desc: '南西の港町。すべての荷はここから始まる' },
  { id: 'takatsu', name: '鷹津', en: 'TAKATSU', x: 7000, z: 6000, h: 32, rot: -.1, nx: 4, nz: 4, sp: 180, kind: 'city', desc: '島でいちばん大きな街。工場と問屋が集まる' },
  { id: 'shirasu', name: '白洲', en: 'SHIRASU', x: 11300, z: 7200, h: 10, rot: .2, nx: 3, nz: 3, sp: 180, kind: 'industry', desc: '東の埋立地。煙突と油槽の街' },
  { id: 'sugimiya', name: '杉宮', en: 'SUGIMIYA', x: 1900, z: 4900, h: 58, rot: -.25, nx: 3, nz: 2, sp: 170, kind: 'forest', desc: '杉林に囲まれた製材の町' },
  { id: 'toge', name: '峠原', en: 'TOGEHARA', x: 4900, z: 3500, h: 215, rot: .35, nx: 3, nz: 2, sp: 170, kind: 'mountain', desc: '山あいの宿場。冬の朝は路面が凍る' },
  { id: 'kirigadai', name: '霧ヶ台', en: 'KIRIGADAI', x: 11000, z: 3500, h: 128, rot: 0, nx: 3, nz: 2, sp: 180, kind: 'farm', desc: '霧の高原。牛と麦と風車' },
  { id: 'kitanagi', name: '北凪', en: 'KITANAGI', x: 7900, z: 1250, h: 9, rot: -.08, nx: 3, nz: 2, sp: 180, kind: 'north', desc: '雪の漁港。朝いちばんの魚が待っている' },
  { id: 'misaki', name: '美岬', en: 'MISAKI', x: 7700, z: 9950, h: 14, rot: .05, nx: 2, nz: 2, sp: 170, kind: 'south', desc: '大橋の先の小島。柑橘と灯台' },
];
// type: exp=自動車道 nat=国道 mt=山道
export const TRUNKS = [
  { id: 'e1a', name: '環島道', no: 'E1', type: 'exp', a: 'shiomi', b: 'takatsu', lim: 80 },
  { id: 'e1b', name: '環島道', no: 'E1', type: 'exp', a: 'takatsu', b: 'shirasu', lim: 80 },
  { id: 'e2', name: '北凪道', no: 'E2', type: 'exp', a: 'takatsu', b: 'kitanagi', lim: 80 },
  { id: 'r1a', name: '浜街道', no: '1', type: 'nat', a: 'shiomi', b: 'misakig', lim: 60 },
  { id: 'r1b', name: '浜街道', no: '1', type: 'nat', a: 'misakig', b: 'shirasu', lim: 60 },
  { id: 'r9', name: '美岬大橋', no: '9', type: 'nat', a: 'misakig', b: 'misaki', lim: 60 },
  { id: 'r2', name: '杉街道', no: '2', type: 'nat', a: 'shiomi', b: 'sugimiya', lim: 60 },
  { id: 'r3', name: '七曲り', no: '3', type: 'mt', a: 'sugimiya', b: 'toge', lim: 40 },
  { id: 'r4', name: '鷹ノ背道', no: '4', type: 'nat', a: 'toge', b: 'takatsu', lim: 50 },
  { id: 'r5', name: '雪見峠', no: '5', type: 'mt', a: 'toge', b: 'kitanagi', lim: 40 },
  { id: 'r6', name: '高原道路', no: '6', type: 'nat', a: 'takatsu', b: 'kirigadai', lim: 60 },
  { id: 'r7', name: '風車街道', no: '7', type: 'nat', a: 'kirigadai', b: 'shirasu', lim: 60 },
  { id: 'r8', name: '東浜街道', no: '8', type: 'nat', a: 'kirigadai', b: 'kitanagi', lim: 60 },
];
export const JUNCS = [{ id: 'misakig', name: '大橋口', x: 7500, z: 8350, h: 16 }];
// 車線幅 lw, 片側車線 n, 路肩 sh, 中央分離 md
export const RT = {
  exp: { lw: 3.6, n: 2, sh: 2.6, md: 2.6, gmax: .042, name: '自動車道' },
  nat: { lw: 3.5, n: 1, sh: 1.4, md: 0, gmax: .062, name: '国道' },
  mt: { lw: 3.4, n: 1, sh: .9, md: 0, gmax: .078, name: '山道' },
  st: { lw: 3.6, n: 1, sh: 1.2, md: 0, gmax: .05, name: '街路' },
};
for (const k in RT) { const t = RT[k]; t.hw = t.lw * t.n + t.sh + t.md / 2; }
// 会社: ship=出す荷 recv=受ける荷
export const COMPANIES = {
  kouun: { name: '潮見港運', col: '#1f5f8b', ship: ['cont', 'coffee', 'parts', 'tea'], recv: ['timber', 'steel', 'cont', 'milk', 'citrus'] },
  nagihama: { name: '凪浜水産', col: '#1a8a8a', ship: ['fish', 'ice'], recv: ['ice', 'box', 'fuel'] },
  takaju: { name: '鷹津重機', col: '#c8541e', ship: ['machine', 'excav', 'parts'], recv: ['steel', 'parts', 'chem'] },
  yakumo: { name: '八雲電器', col: '#5a3fa0', ship: ['elec', 'glass'], recv: ['parts', 'glass', 'chem', 'box'] },
  marutsuji: { name: '丸辻商店', col: '#b8323a', ship: ['daily', 'box', 'beer'], recv: ['fish', 'milk', 'citrus', 'daily', 'tea', 'veg', 'beer', 'elec', 'coffee', 'furn'] },
  shirokasei: { name: '白洲化成', col: '#3a7a4a', ship: ['chem', 'fuel', 'resin'], recv: ['fuel', 'chem', 'cont'] },
  isogane: { name: '磯鉄製鋼', col: '#4a4f58', ship: ['steel', 'pipe'], recv: ['coal', 'machine', 'parts'] },
  sugisei: { name: '杉宮製材所', col: '#7a5228', ship: ['timber', 'board', 'furn'], recv: ['machine', 'fuel', 'parts'] },
  yamabiko: { name: '山びこ採石', col: '#6d6458', ship: ['stone', 'coal', 'cement'], recv: ['excav', 'fuel', 'pipe'] },
  mineyu: { name: '峯湯酒造', col: '#8a2a4a', ship: ['sake', 'water'], recv: ['glass', 'rice', 'box'] },
  kiribiyori: { name: '霧日和牧場', col: '#3f8f4f', ship: ['milk', 'veg', 'rice'], recv: ['feed', 'machine', 'daily'] },
  kazamura: { name: '風村発電', col: '#2f79b8', ship: ['blade', 'elec'], recv: ['pipe', 'cement', 'machine', 'resin'] },
  hokuto: { name: '北斗浜冷蔵', col: '#285a9a', ship: ['fish', 'crab', 'ice'], recv: ['box', 'daily', 'veg', 'fuel', 'sake'] },
  yukimi: { name: '雪見製紙', col: '#7c8fa6', ship: ['paper', 'feed'], recv: ['timber', 'chem', 'board'] },
  hinata: { name: 'ひなた果樹園', col: '#e08a1a', ship: ['citrus', 'juice'], recv: ['box', 'feed', 'daily', 'cement'] },
};
export const DEPOTS = {
  shiomi: ['kouun', 'nagihama', 'marutsuji', 'isogane'], takatsu: ['takaju', 'yakumo', 'marutsuji', 'kouun', 'mineyu', 'yukimi'],
  shirasu: ['shirokasei', 'isogane', 'kouun', 'yakumo'], sugimiya: ['sugisei', 'yamabiko', 'marutsuji'], toge: ['mineyu', 'yamabiko', 'sugisei'],
  kirigadai: ['kiribiyori', 'kazamura', 'marutsuji'], kitanagi: ['hokuto', 'yukimi', 'nagihama'], misaki: ['hinata', 'marutsuji'],
};
// body: box reefer cont tank flat / t=積荷トン / rate=単価倍率 / frag=壊れやすさ / need=必要技能
export const CARGO = {
  cont: { name: '海上コンテナ', body: 'cont', t: 20, rate: 1, frag: .5 }, coffee: { name: 'コーヒー豆', body: 'box', t: 14, rate: 1.02, frag: .5 },
  parts: { name: '機械部品', body: 'box', t: 17, rate: 1.05, frag: .8 }, tea: { name: '茶葉', body: 'box', t: 9, rate: 1, frag: .4 },
  fish: { name: '鮮魚', body: 'reefer', t: 15, rate: 1.22, frag: .8, urgent: 1 }, ice: { name: '氷', body: 'reefer', t: 18, rate: 1.05, frag: .5 },
  machine: { name: '工作機械', body: 'flat', t: 24, rate: 1.25, frag: 1.3, need: ['frag', 1] }, excav: { name: '油圧ショベル', body: 'flat', t: 27, rate: 1.35, frag: .7, need: ['heavy', 1] },
  elec: { name: '家電', body: 'box', t: 11, rate: 1.2, frag: 1.4, need: ['frag', 1] }, glass: { name: '板ガラス', body: 'box', t: 16, rate: 1.4, frag: 2.2, need: ['frag', 2] },
  daily: { name: '日用品', body: 'box', t: 10, rate: 1, frag: .5 }, box: { name: '段ボール', body: 'box', t: 7, rate: .96, frag: .3 }, beer: { name: '瓶ビール', body: 'box', t: 19, rate: 1.12, frag: 1.5 },
  chem: { name: '工業薬品', body: 'tank', t: 20, rate: 1.4, frag: 1, need: ['haz', 1] }, fuel: { name: '軽油', body: 'tank', t: 22, rate: 1.45, frag: 1, need: ['haz', 1] }, resin: { name: '樹脂ペレット', body: 'tank', t: 18, rate: 1.08, frag: .4 },
  steel: { name: '鋼板コイル', body: 'flat', t: 25, rate: 1.15, frag: .4 }, pipe: { name: '鋼管', body: 'flat', t: 21, rate: 1.12, frag: .5 },
  coal: { name: '石炭', body: 'cont', t: 24, rate: 1.05, frag: .1 }, timber: { name: '杉丸太', body: 'flat', t: 22, rate: 1.08, frag: .3 }, board: { name: '合板', body: 'flat', t: 18, rate: 1.05, frag: .5 }, furn: { name: '家具', body: 'box', t: 9, rate: 1.15, frag: 1.2 },
  stone: { name: '切石', body: 'flat', t: 26, rate: 1.12, frag: .3 }, cement: { name: '粉セメント', body: 'tank', t: 23, rate: 1.1, frag: .2 },
  sake: { name: '清酒', body: 'box', t: 15, rate: 1.22, frag: 1.6, need: ['frag', 1] }, water: { name: '湧き水', body: 'tank', t: 21, rate: 1.02, frag: .2 },
  milk: { name: '生乳', body: 'tank', t: 19, rate: 1.18, frag: .5, urgent: 1 }, veg: { name: '高原野菜', body: 'reefer', t: 13, rate: 1.1, frag: .8, urgent: 1 }, rice: { name: '米', body: 'box', t: 20, rate: 1.02, frag: .3 }, feed: { name: '飼料', body: 'box', t: 18, rate: .98, frag: .2 },
  blade: { name: '風車の羽根', body: 'flat', t: 14, rate: 1.6, frag: 1.6, need: ['heavy', 2] }, crab: { name: '活けガニ', body: 'reefer', t: 12, rate: 1.45, frag: 1.3, urgent: 1, need: ['urg', 1] },
  paper: { name: 'ロール紙', body: 'box', t: 22, rate: 1.04, frag: .6 }, citrus: { name: '柑橘', body: 'reefer', t: 14, rate: 1.08, frag: .9 }, juice: { name: '果汁', body: 'tank', t: 18, rate: 1.1, frag: .3 },
};
