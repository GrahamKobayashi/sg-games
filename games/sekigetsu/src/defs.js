// 定義: ブロック・品目・作成・屍・技能・漁りの表
// ---- ブロック ----
// shape: cube / cross(草) / door / ladder / spike / torch / water / leaves(切り抜きの立方体) / glass / frame
// mat: earth stone wood metal soft plant  → 道具の相性
// tiles: [上, 横, 下] (テクスチャ層の名前)
export const B = {};
export const BL = [];
function blk(id, key, o) { o.id = id; o.key = key; o.shape = o.shape || 'cube'; o.solid = o.solid !== false; o.opaque = o.opaque !== undefined ? o.opaque : (o.shape === 'cube'); BL[id] = o; B[key] = id; }
blk(0, 'air', { n: '空気', shape: 'none', solid: false, opaque: false, hp: 0 });
blk(1, 'grass', { n: '草地', tiles: ['grass_top', 'grass_side', 'dirt'], hp: 80, mat: 'earth', drop: [['dirt', 1]], nat: 1 });
blk(2, 'dirt', { n: '土', tiles: ['dirt'], hp: 80, mat: 'earth', drop: [['dirt', 1]], nat: 1 });
blk(3, 'stone', { n: '岩盤', tiles: ['stone'], hp: 500, mat: 'stone', drop: [['stone', 2, 4]], nat: 1 });
blk(4, 'sand', { n: '砂', tiles: ['sand'], hp: 60, mat: 'earth', drop: [['sand', 1]], nat: 1 });
blk(5, 'snowgrass', { n: '雪の地面', tiles: ['snow', 'snow_side', 'dirt'], hp: 80, mat: 'earth', drop: [['dirt', 1], ['snowball', 1]], nat: 1 });
blk(6, 'ash', { n: '焦土', tiles: ['ash_top', 'ash_side', 'dirt'], hp: 90, mat: 'earth', drop: [['dirt', 1]], nat: 1 });
blk(7, 'log', { n: '丸太', tiles: ['log_top', 'log_side', 'log_top'], hp: 260, mat: 'wood', drop: [['wood', 5, 8]], nat: 1, tree: 1 });
blk(8, 'leaves', { n: '葉', shape: 'leaves', tiles: ['leaves'], hp: 8, mat: 'plant', solid: false, opaque: false, drop: [['fiber', 0, 1]], nat: 1, tree: 1 });
blk(9, 'tallgrass', { n: '草', shape: 'cross', tiles: ['tallgrass'], hp: 1, mat: 'plant', solid: false, opaque: false, drop: [['fiber', 1, 2]], nat: 1 });
blk(10, 'berry', { n: '野苺の茂み', shape: 'cross', tiles: ['berry'], hp: 1, mat: 'plant', solid: false, opaque: false, drop: [['fiber', 1], ['berry', 1, 3]], nat: 1 });
blk(11, 'coal', { n: '石炭の鉱脈', tiles: ['ore_coal'], hp: 700, mat: 'stone', drop: [['coal', 3, 6], ['stone', 1]], nat: 1 });
blk(12, 'ironore', { n: '鉄の鉱脈', tiles: ['ore_iron'], hp: 800, mat: 'stone', drop: [['scrap', 3, 6], ['stone', 1]], nat: 1 });
blk(13, 'nitre', { n: '硝石の鉱脈', tiles: ['ore_nitre'], hp: 700, mat: 'stone', drop: [['nitre', 3, 6], ['stone', 1]], nat: 1 });
blk(14, 'bedrock', { n: '基盤', tiles: ['bedrock'], hp: 1e9, mat: 'stone', nat: 1 });
blk(15, 'asphalt', { n: '舗装', tiles: ['asphalt'], hp: 800, mat: 'stone', drop: [['stone', 1, 2]], nat: 1 });
blk(16, 'concrete', { n: 'コンクリート', tiles: ['concrete'], hp: 2500, mat: 'stone', drop: [['stone', 2, 3]] });
blk(17, 'brick', { n: '煉瓦', tiles: ['brick'], hp: 1400, mat: 'stone', drop: [['stone', 1, 3]] });
blk(18, 'plaster', { n: '漆喰の壁', tiles: ['plaster'], hp: 360, mat: 'stone', drop: [['stone', 1]] });
blk(19, 'planks', { n: '板張り', tiles: ['planks'], hp: 420, mat: 'wood', drop: [['wood', 2, 4]] });
blk(20, 'roof', { n: '瓦屋根', tiles: ['roof', 'roof', 'planks'], hp: 300, mat: 'stone', drop: [['stone', 1]] });
blk(21, 'glass', { n: '硝子', shape: 'glass', tiles: ['glass'], hp: 20, mat: 'soft', opaque: false, drop: [] });
// 自分で建てるもの(金槌で強化: 枠→木→石→コンクリ→鉄)
blk(22, 'frame', { n: '木の枠', shape: 'frame', tiles: ['frame'], hp: 120, mat: 'wood', opaque: false, drop: [['wood', 2]], up: 'woodblk', upCost: [['wood', 4]], built: 1 });
blk(23, 'woodblk', { n: '木の壁', tiles: ['woodwall'], hp: 500, mat: 'wood', drop: [['wood', 3]], up: 'cobble', upCost: [['stone', 10]], built: 1 });
blk(24, 'cobble', { n: '石積み', tiles: ['cobble'], hp: 1500, mat: 'stone', drop: [['stone', 6]], up: 'concp', upCost: [['cement', 6]], upPerk: ['build', 2], built: 1 });
blk(25, 'concp', { n: '打ちっ放し', tiles: ['concp'], hp: 3200, mat: 'stone', drop: [['stone', 6]], up: 'steel', upCost: [['iron', 8]], upPerk: ['build', 4], built: 1 });
blk(26, 'steel', { n: '鋼の壁', tiles: ['steel'], hp: 8000, mat: 'metal', drop: [['scrap', 6]], built: 1 });
blk(27, 'door', { n: '木の扉', shape: 'door', tiles: ['door'], hp: 600, mat: 'wood', opaque: false, drop: [['wood', 3]], built: 1 });
blk(28, 'irondoor', { n: '鉄の扉', shape: 'door', tiles: ['irondoor'], hp: 3000, mat: 'metal', opaque: false, drop: [['scrap', 5]], built: 1 });
blk(29, 'ladder', { n: '梯子', shape: 'ladder', tiles: ['ladder'], hp: 160, mat: 'wood', solid: false, opaque: false, drop: [['wood', 1]], built: 1 });
blk(30, 'spikes', { n: '木の杭', shape: 'spike', tiles: ['spike_w'], hp: 300, mat: 'wood', solid: false, opaque: false, drop: [['wood', 2]], built: 1, trap: 30 });
blk(31, 'ispikes', { n: '鉄の杭', shape: 'spike', tiles: ['spike_i'], hp: 900, mat: 'metal', solid: false, opaque: false, drop: [['scrap', 2]], built: 1, trap: 60 });
blk(32, 'torch', { n: '松明', shape: 'torch', tiles: ['torch'], hp: 10, mat: 'soft', solid: false, opaque: false, drop: [['torch', 1]], light: [1, .62, .3, 9], built: 1 });
blk(33, 'campfire', { n: '焚き火', shape: 'campfire', tiles: ['campfire'], hp: 200, mat: 'stone', solid: false, opaque: false, drop: [['campfire', 1]], light: [1, .55, .22, 11], station: 'fire', built: 1, heat: 1 });
blk(34, 'bench', { n: '作業台', tiles: ['bench_top', 'bench_side', 'planks'], hp: 600, mat: 'wood', drop: [['bench', 1]], station: 'bench', built: 1 });
blk(35, 'forge', { n: '炉', tiles: ['forge_top', 'forge_side', 'cobble'], hp: 1200, mat: 'stone', drop: [['forge', 1]], station: 'forge', light: [1, .45, .15, 6], built: 1, heat: 2 });
blk(36, 'chest', { n: '収納箱', tiles: ['chest_top', 'chest_side', 'planks'], hp: 400, mat: 'wood', drop: [['chest', 1]], store: 1, built: 1 });
blk(37, 'bedroll', { n: '寝袋', shape: 'slab', tiles: ['bedroll'], hp: 50, mat: 'soft', solid: false, opaque: false, drop: [['bedroll', 1]], built: 1 });
// 漁れるもの
blk(38, 'cabinet', { n: '戸棚', tiles: ['cab_top', 'cabinet', 'planks'], hp: 250, mat: 'wood', loot: 'house', drop: [['wood', 2]] });
blk(39, 'fridge', { n: '冷蔵庫', tiles: ['fridge_top', 'fridge', 'fridge_top'], hp: 400, mat: 'metal', loot: 'fridge', drop: [['scrap', 2]] });
blk(40, 'trash', { n: 'ごみの山', shape: 'cross', tiles: ['trash'], hp: 40, mat: 'soft', solid: false, opaque: false, loot: 'trash', drop: [] });
blk(41, 'crate', { n: '木箱', tiles: ['crate'], hp: 200, mat: 'wood', loot: 'crate', drop: [['wood', 2]] });
blk(42, 'car', { n: '廃車', tiles: ['car_top', 'car_side', 'car_top'], hp: 900, mat: 'metal', loot: 'car', drop: [['scrap', 3, 5]] });
blk(43, 'safe', { n: '銃の保管庫', tiles: ['safe_top', 'safe', 'safe_top'], hp: 2500, mat: 'metal', loot: 'gun', drop: [['scrap', 4]] });
blk(44, 'medcab', { n: '薬棚', tiles: ['cab_top', 'medcab', 'planks'], hp: 200, mat: 'wood', loot: 'med', drop: [['wood', 1]] });
blk(45, 'water', { n: '水', shape: 'water', tiles: ['water'], hp: 1e9, mat: 'soft', solid: false, opaque: false, nat: 1 });
blk(46, 'bookcase', { n: '本棚', tiles: ['cab_top', 'books', 'planks'], hp: 250, mat: 'wood', loot: 'book', drop: [['wood', 2]] });
blk(47, 'metal', { n: '鉄板', tiles: ['metal'], hp: 1800, mat: 'metal', drop: [['scrap', 2]] });
blk(48, 'snow', { n: '雪', tiles: ['snow'], hp: 50, mat: 'earth', drop: [['snowball', 1]], nat: 1 });
blk(49, 'deadlog', { n: '焦げた幹', tiles: ['dlog_top', 'dlog_side', 'dlog_top'], hp: 200, mat: 'wood', drop: [['wood', 3, 5], ['coal', 0, 1]], nat: 1, tree: 1 });
blk(50, 'pine', { n: '針葉', shape: 'leaves', tiles: ['pine'], hp: 8, mat: 'plant', solid: false, opaque: false, drop: [['fiber', 0, 1]], nat: 1, tree: 1 });
blk(51, 'hay', { n: '干し草', tiles: ['hay_top', 'hay', 'hay_top'], hp: 60, mat: 'plant', drop: [['fiber', 3, 5]] });
blk(52, 'pump', { n: '給油機', tiles: ['pump_top', 'pump', 'pump_top'], hp: 700, mat: 'metal', loot: 'pump', drop: [['scrap', 3]] });
blk(53, 'tile', { n: '床タイル', tiles: ['tile'], hp: 900, mat: 'stone', drop: [['stone', 1]] });
blk(54, 'stoneblk', { n: '岩塊', tiles: ['stone'], hp: 500, mat: 'stone', drop: [['stone', 3]], built: 1 });
blk(55, 'dirtblk', { n: '盛り土', tiles: ['dirt'], hp: 80, mat: 'earth', drop: [['dirt', 1]], built: 1 });
blk(56, 'boulder', { n: '岩', tiles: ['stone'], hp: 350, mat: 'stone', drop: [['stone', 3, 6], ['scrap', 0, 1]], nat: 1 });
blk(57, 'mushroom', { n: '茸', shape: 'cross', tiles: ['mushroom'], hp: 1, mat: 'plant', solid: false, opaque: false, drop: [['mushroom', 1]], nat: 1 });
blk(58, 'sandbag', { n: '土嚢', tiles: ['sandbag'], hp: 900, mat: 'earth', drop: [['sand', 2]], built: 1 });
blk(59, 'barbed', { n: '有刺鉄線', shape: 'spike', tiles: ['barbed'], hp: 500, mat: 'metal', solid: false, opaque: false, drop: [['scrap', 1]], built: 1, trap: 12, slow: 1 });
blk(60, 'pebble', { n: '小石', shape: 'cross', tiles: ['pebble'], hp: 1, mat: 'soft', solid: false, opaque: false, drop: [['stone', 1, 2]], nat: 1 });
blk(61, 'stick', { n: '枯れ枝', shape: 'cross', tiles: ['stick'], hp: 1, mat: 'plant', solid: false, opaque: false, drop: [['wood', 1, 2]], nat: 1 });
export const NB = BL.length;
// 素材ごとの道具の効き(1が基準)
export const TOOLMUL = {
  fist: { earth: .5, stone: .12, wood: .3, metal: .06, soft: 1, plant: 1 },
  axe: { earth: .5, stone: .35, wood: 2.2, metal: .2, soft: 1, plant: 2 },
  pick: { earth: .9, stone: 2.2, wood: .6, metal: 1.4, soft: 1, plant: 1 },
  shovel: { earth: 3, stone: .5, wood: .5, metal: .2, soft: 1, plant: 1.5 },
  melee: { earth: .3, stone: .2, wood: .5, metal: .15, soft: 1, plant: 1.2 },
  hammer: { earth: .3, stone: .3, wood: .6, metal: .2, soft: 1, plant: 1 },
  gun: { earth: .2, stone: .1, wood: .3, metal: .05, soft: 1, plant: 1 },
};

// ---- 品目 ----
// k: res 素材 / food / drink / med / tool / melee / bow / gun / ammo / throw / block / book
export const IT = {};
function it(id, o) { o.id = id; o.st = o.st || (o.k === 'res' ? 500 : o.k === 'ammo' ? 300 : o.k === 'block' ? 100 : o.k === 'food' || o.k === 'drink' || o.k === 'med' ? 20 : 1); IT[id] = o; }
// 素材
it('wood', { n: '木材', k: 'res', ic: 'wood' });
it('stone', { n: '石', k: 'res', ic: 'stone' });
it('fiber', { n: '繊維', k: 'res', ic: 'fiber' });
it('dirt', { n: '土', k: 'res', ic: 'dirt', place: 'dirtblk' });
it('sand', { n: '砂', k: 'res', ic: 'sand' });
it('snowball', { n: '雪玉', k: 'res', ic: 'snow' });
it('scrap', { n: '鉄屑', k: 'res', ic: 'scrap' });
it('coal', { n: '石炭', k: 'res', ic: 'coal' });
it('nitre', { n: '硝石', k: 'res', ic: 'nitre' });
it('iron', { n: '鍛鉄', k: 'res', ic: 'iron', st: 200 });
it('cement', { n: 'セメント', k: 'res', ic: 'cement', st: 200 });
it('powder', { n: '火薬', k: 'res', ic: 'powder', st: 500 });
it('cloth', { n: '布', k: 'res', ic: 'cloth', st: 200 });
it('leather', { n: '革', k: 'res', ic: 'leather', st: 200 });
it('bone', { n: '骨', k: 'res', ic: 'bone', st: 200 });
it('parts', { n: '機械部品', k: 'res', ic: 'parts', st: 100 });
it('gunparts', { n: '銃の部品', k: 'res', ic: 'gunparts', st: 50 });
it('oil', { n: '油', k: 'res', ic: 'oil', st: 100 });
it('glassjar', { n: '空き瓶', k: 'res', ic: 'jar', st: 50 });
it('feather', { n: '羽根', k: 'res', ic: 'feather', st: 200 });
it('coin', { n: '古銭', k: 'res', ic: 'coin', st: 5000 });
// 食べ物・飲み物 (f:満腹 w:潤い h:体力)
it('can', { n: '缶詰', k: 'food', ic: 'can', f: 32, w: 6 });
it('meat', { n: '生肉', k: 'food', ic: 'meat', f: 10, sick: .35 });
it('steak', { n: '焼いた肉', k: 'food', ic: 'steak', f: 30, h: 4 });
it('stew', { n: '肉の煮込み', k: 'food', ic: 'stew', f: 55, w: 15, h: 10 });
it('berry', { n: '野苺', k: 'food', ic: 'berry', f: 4, w: 4 });
it('mushroom', { n: '茸', k: 'food', ic: 'mushroom', f: 6, sick: .1 });
it('bar', { n: '携行食', k: 'food', ic: 'bar', f: 22, h: 2 });
it('dirtywater', { n: '濁った水', k: 'drink', ic: 'dwater', w: 18, sick: .3, empty: 'glassjar' });
it('water', { n: '煮沸水', k: 'drink', ic: 'water', w: 30, empty: 'glassjar' });
it('tea', { n: '薬草茶', k: 'drink', ic: 'tea', w: 35, h: 8, cure: 1, empty: 'glassjar' });
it('soda', { n: '炭酸缶', k: 'drink', ic: 'soda', w: 22, st2: 20 });
// 医療
it('bandage', { n: '包帯', k: 'med', ic: 'bandage', h: 18, use: 1.2 });
it('medkit', { n: '救急箱', k: 'med', ic: 'medkit', h: 60, use: 2.2 });
it('pills', { n: '抗菌薬', k: 'med', ic: 'pills', h: 4, cure: 1, use: .6 });
// 道具
it('stoneaxe', { n: '石斧', k: 'tool', ic: 'stoneaxe', tool: 'axe', tool2: 'pick', dmg: 14, bdmg: 22, rate: .8, stam: 6, dur: 220, reach: 2.6 });
it('axe', { n: '鉄の斧', k: 'tool', ic: 'axe', tool: 'axe', dmg: 22, bdmg: 46, rate: .85, stam: 7, dur: 600, reach: 2.7 });
it('pickaxe', { n: 'つるはし', k: 'tool', ic: 'pickaxe', tool: 'pick', dmg: 22, bdmg: 46, rate: .95, stam: 8, dur: 600, reach: 2.7 });
it('shovel', { n: '円匙', k: 'tool', ic: 'shovel', tool: 'shovel', dmg: 16, bdmg: 40, rate: .75, stam: 6, dur: 500, reach: 2.7 });
it('hammer', { n: '金槌', k: 'tool', ic: 'hammer', tool: 'hammer', dmg: 12, bdmg: 20, rate: .55, stam: 4, dur: 600, reach: 3.2, repair: 1 });
it('steelpick', { n: '鋼のつるはし', k: 'tool', ic: 'steelpick', tool: 'pick', dmg: 30, bdmg: 90, rate: .95, stam: 8, dur: 1200, reach: 2.8 });
it('steelaxe', { n: '鋼の斧', k: 'tool', ic: 'steelaxe', tool: 'axe', dmg: 30, bdmg: 90, rate: .85, stam: 7, dur: 1200, reach: 2.8 });
// 近接
it('club', { n: '棍棒', k: 'melee', ic: 'club', tool: 'melee', dmg: 26, bdmg: 10, rate: .75, stam: 7, dur: 300, reach: 2.4, kb: 1 });
it('nailclub', { n: '釘の棍棒', k: 'melee', ic: 'nailclub', tool: 'melee', dmg: 38, bdmg: 12, rate: .75, stam: 7, dur: 400, reach: 2.4, kb: 1.2 });
it('pipe', { n: '鉄管', k: 'melee', ic: 'pipe', tool: 'melee', dmg: 48, bdmg: 14, rate: .8, stam: 8, dur: 700, reach: 2.6, kb: 1.4 });
it('machete', { n: '山刀', k: 'melee', ic: 'machete', tool: 'melee', dmg: 44, bdmg: 10, rate: .5, stam: 6, dur: 600, reach: 2.4, kb: .6 });
it('sledge', { n: '大槌', k: 'melee', ic: 'sledge', tool: 'melee', dmg: 95, bdmg: 40, rate: 1.4, stam: 16, dur: 800, reach: 2.7, kb: 3, stun: 1 });
it('knife', { n: '骨の小刀', k: 'melee', ic: 'knife', tool: 'melee', dmg: 15, bdmg: 4, rate: .38, stam: 3, dur: 200, reach: 2.1, butcher: 1 });
// 飛び道具
it('bow', { n: '弓', k: 'bow', ic: 'bow', dmg: 40, ammo: 'arrow', draw: .7, spd: 46, dur: 300, noise: 6 });
it('xbow', { n: '弩', k: 'bow', ic: 'xbow', dmg: 75, ammo: 'bolt', draw: 0, mag: 1, rel: 2.2, spd: 70, dur: 500, noise: 8 });
it('pistol', { n: '拳銃', k: 'gun', ic: 'pistol', dmg: 34, ammo: 'b9', mag: 12, rate: .2, rel: 1.6, spread: .025, recoil: .03, dur: 500, noise: 40, semi: 1 });
it('revolver', { n: '回転式拳銃', k: 'gun', ic: 'revolver', dmg: 62, ammo: 'b44', mag: 6, rate: .35, rel: 2.4, spread: .015, recoil: .06, dur: 600, noise: 50, semi: 1 });
it('shotgun', { n: '散弾銃', k: 'gun', ic: 'shotgun', dmg: 15, pel: 9, ammo: 'shell', mag: 2, rate: .45, rel: 2.0, spread: .09, recoil: .1, dur: 500, noise: 60, semi: 1 });
it('pump', { n: 'ポンプ式散弾銃', k: 'gun', ic: 'pumpsg', dmg: 15, pel: 9, ammo: 'shell', mag: 6, rate: .8, rel: 3.4, spread: .075, recoil: .1, dur: 700, noise: 60, semi: 1 });
it('smg', { n: '短機関銃', k: 'gun', ic: 'smg', dmg: 24, ammo: 'b9', mag: 30, rate: .085, rel: 2.0, spread: .035, recoil: .018, dur: 700, noise: 45, auto: 1 });
it('rifle', { n: '突撃銃', k: 'gun', ic: 'rifle', dmg: 44, ammo: 'b762', mag: 30, rate: .11, rel: 2.4, spread: .02, recoil: .03, dur: 900, noise: 70, auto: 1 });
it('hunting', { n: '猟銃', k: 'gun', ic: 'hunting', dmg: 110, ammo: 'b762', mag: 1, rate: .6, rel: 1.6, spread: .004, recoil: .08, dur: 500, noise: 70, semi: 1, scope: 1.8 });
it('sniper', { n: '狙撃銃', k: 'gun', ic: 'sniper', dmg: 160, ammo: 'b762', mag: 5, rate: .9, rel: 3, spread: .002, recoil: .1, dur: 700, noise: 80, semi: 1, scope: 4 });
it('lmg', { n: '軽機関銃', k: 'gun', ic: 'lmg', dmg: 40, ammo: 'b762', mag: 80, rate: .085, rel: 5, spread: .04, recoil: .025, dur: 1200, noise: 80, auto: 1 });
// 弾
it('arrow', { n: '石の矢', k: 'ammo', ic: 'arrow' });
it('bolt', { n: '鉄の矢弾', k: 'ammo', ic: 'bolt' });
it('b9', { n: '9mm弾', k: 'ammo', ic: 'b9' });
it('b44', { n: '.44弾', k: 'ammo', ic: 'b44' });
it('shell', { n: '散弾', k: 'ammo', ic: 'shell' });
it('b762', { n: '7.62mm弾', k: 'ammo', ic: 'b762' });
// 投げ物
it('molotov', { n: '火炎瓶', k: 'throw', ic: 'molotov', st: 10, fire: 1 });
it('pipebomb', { n: '筒爆弾', k: 'throw', ic: 'pipebomb', st: 10, boom: 1 });
// 置けるもの
it('torch', { n: '松明', k: 'block', ic: 'torch', place: 'torch', st: 50 });
it('frame', { n: '木の枠', k: 'block', ic: 'frame', place: 'frame', st: 250 });
it('stoneblk', { n: '岩塊', k: 'block', ic: 'stoneblk', place: 'stoneblk' });
it('door', { n: '木の扉', k: 'block', ic: 'door', place: 'door', st: 10 });
it('irondoor', { n: '鉄の扉', k: 'block', ic: 'irondoor', place: 'irondoor', st: 10 });
it('ladder', { n: '梯子', k: 'block', ic: 'ladder', place: 'ladder', st: 100 });
it('spikes', { n: '木の杭', k: 'block', ic: 'spikes', place: 'spikes', st: 50 });
it('ispikes', { n: '鉄の杭', k: 'block', ic: 'ispikes', place: 'ispikes', st: 50 });
it('barbed', { n: '有刺鉄線', k: 'block', ic: 'barbed', place: 'barbed', st: 50 });
it('sandbag', { n: '土嚢', k: 'block', ic: 'sandbag', place: 'sandbag', st: 100 });
it('campfire', { n: '焚き火', k: 'block', ic: 'campfire', place: 'campfire', st: 5 });
it('bench', { n: '作業台', k: 'block', ic: 'bench', place: 'bench', st: 5 });
it('forge', { n: '炉', k: 'block', ic: 'forge', place: 'forge', st: 5 });
it('chest', { n: '収納箱', k: 'block', ic: 'chest', place: 'chest', st: 10 });
it('bedroll', { n: '寝袋', k: 'block', ic: 'bedroll', place: 'bedroll', st: 1 });
// 書物: 読むと技能点
it('book', { n: '古い手引書', k: 'book', ic: 'book', st: 10 });
export const STACK = (id) => (IT[id] && IT[id].st) || 1;
export const isWeapon = (d) => d && (d.k === 'tool' || d.k === 'melee' || d.k === 'bow' || d.k === 'gun');

// ---- 作成 ---- st: '' 手元 / fire 焚き火 / bench 作業台 / forge 炉
export const RECIPES = [
  { o: 'stoneaxe', i: [['stone', 6], ['wood', 3], ['fiber', 4]], st: '', t: 4, cat: '道具' },
  { o: 'club', i: [['wood', 8]], st: '', t: 3, cat: '武器' },
  { o: 'bow', i: [['wood', 6], ['fiber', 8]], st: '', t: 5, cat: '武器' },
  { o: 'arrow', n: 5, i: [['stone', 2], ['wood', 2], ['feather', 1]], st: '', t: 2, cat: '弾' },
  { o: 'arrow', n: 3, i: [['stone', 2], ['wood', 2], ['fiber', 2]], st: '', t: 2, cat: '弾', alt: 1 },
  { o: 'torch', n: 2, i: [['wood', 2], ['fiber', 2]], st: '', t: 2, cat: '建築' },
  { o: 'frame', n: 1, i: [['wood', 4]], st: '', t: 1, cat: '建築' },
  { o: 'campfire', i: [['stone', 12], ['wood', 4]], st: '', t: 4, cat: '設備' },
  { o: 'bedroll', i: [['fiber', 12], ['cloth', 2]], st: '', t: 4, cat: '設備' },
  { o: 'bandage', i: [['cloth', 2]], st: '', t: 2, cat: '医療' },
  { o: 'cloth', i: [['fiber', 5]], st: '', t: 2, cat: '素材' },
  { o: 'spikes', n: 2, i: [['wood', 6]], st: '', t: 2, cat: '建築' },
  { o: 'ladder', n: 2, i: [['wood', 4]], st: '', t: 2, cat: '建築' },
  { o: 'door', i: [['wood', 12]], st: '', t: 4, cat: '建築' },
  { o: 'stoneblk', i: [['stone', 4]], st: '', t: 1, cat: '建築' },
  { o: 'knife', i: [['bone', 4], ['fiber', 2]], st: '', t: 3, cat: '武器' },
  { o: 'bench', i: [['wood', 40], ['stone', 20], ['scrap', 6]], st: '', t: 8, cat: '設備', perk: ['build', 1] },
  { o: 'chest', i: [['wood', 20]], st: '', t: 4, cat: '設備' },
  { o: 'forge', i: [['stone', 60], ['scrap', 10], ['cloth', 4]], st: 'bench', t: 10, cat: '設備', perk: ['smith', 1] },
  // 焚き火
  { o: 'steak', i: [['meat', 1]], st: 'fire', t: 4, cat: '料理' },
  { o: 'stew', i: [['meat', 2], ['mushroom', 1], ['water', 1]], st: 'fire', t: 8, cat: '料理', perk: ['cook', 1] },
  { o: 'water', i: [['dirtywater', 1]], st: 'fire', t: 3, cat: '料理' },
  { o: 'tea', i: [['water', 1], ['berry', 2]], st: 'fire', t: 4, cat: '料理', perk: ['cook', 2] },
  { o: 'bar', i: [['berry', 3], ['mushroom', 2]], st: 'fire', t: 5, cat: '料理', perk: ['cook', 3] },
  // 作業台
  { o: 'nailclub', i: [['wood', 10], ['scrap', 6]], st: 'bench', t: 5, cat: '武器', perk: ['str', 1] },
  { o: 'pipe', i: [['scrap', 20], ['cloth', 2]], st: 'bench', t: 6, cat: '武器', perk: ['str', 2] },
  { o: 'sledge', i: [['iron', 12], ['wood', 10], ['leather', 2]], st: 'bench', t: 10, cat: '武器', perk: ['str', 4] },
  { o: 'machete', i: [['iron', 6], ['leather', 2]], st: 'bench', t: 6, cat: '武器', perk: ['str', 3] },
  { o: 'xbow', i: [['wood', 10], ['iron', 4], ['fiber', 10]], st: 'bench', t: 8, cat: '武器', perk: ['gun', 2] },
  { o: 'bolt', n: 4, i: [['iron', 1], ['wood', 1], ['feather', 1]], st: 'bench', t: 2, cat: '弾', perk: ['gun', 2] },
  { o: 'hammer', i: [['scrap', 10], ['wood', 4], ['leather', 1]], st: 'bench', t: 5, cat: '道具' },
  { o: 'hammer', i: [['stone', 12], ['wood', 6], ['fiber', 6]], st: '', t: 5, cat: '道具', alt: 1 },
  { o: 'shovel', i: [['iron', 4], ['wood', 4]], st: 'bench', t: 5, cat: '道具', perk: ['smith', 1] },
  { o: 'pickaxe', i: [['iron', 5], ['wood', 4]], st: 'bench', t: 5, cat: '道具', perk: ['smith', 1] },
  { o: 'axe', i: [['iron', 5], ['wood', 4]], st: 'bench', t: 5, cat: '道具', perk: ['smith', 1] },
  { o: 'steelpick', i: [['iron', 20], ['parts', 4], ['leather', 2]], st: 'bench', t: 10, cat: '道具', perk: ['smith', 4] },
  { o: 'steelaxe', i: [['iron', 20], ['parts', 4], ['leather', 2]], st: 'bench', t: 10, cat: '道具', perk: ['smith', 4] },
  { o: 'b9', n: 20, i: [['scrap', 4], ['powder', 4]], st: 'bench', t: 4, cat: '弾', perk: ['gun', 1] },
  { o: 'shell', n: 10, i: [['scrap', 6], ['powder', 4], ['cloth', 1]], st: 'bench', t: 4, cat: '弾', perk: ['gun', 2] },
  { o: 'b44', n: 12, i: [['scrap', 5], ['powder', 5]], st: 'bench', t: 4, cat: '弾', perk: ['gun', 2] },
  { o: 'b762', n: 20, i: [['scrap', 6], ['powder', 6]], st: 'bench', t: 5, cat: '弾', perk: ['gun', 3] },
  { o: 'pistol', i: [['gunparts', 3], ['iron', 4], ['parts', 2]], st: 'bench', t: 12, cat: '武器', perk: ['gun', 1] },
  { o: 'shotgun', i: [['gunparts', 4], ['iron', 6], ['wood', 6]], st: 'bench', t: 14, cat: '武器', perk: ['gun', 2] },
  { o: 'hunting', i: [['gunparts', 4], ['iron', 6], ['wood', 8]], st: 'bench', t: 14, cat: '武器', perk: ['gun', 2] },
  { o: 'smg', i: [['gunparts', 6], ['iron', 8], ['parts', 4]], st: 'bench', t: 16, cat: '武器', perk: ['gun', 3] },
  { o: 'rifle', i: [['gunparts', 8], ['iron', 12], ['parts', 6]], st: 'bench', t: 20, cat: '武器', perk: ['gun', 4] },
  { o: 'sniper', i: [['gunparts', 8], ['iron', 12], ['parts', 6]], st: 'bench', t: 20, cat: '武器', perk: ['gun', 5] },
  { o: 'powder', n: 4, i: [['coal', 2], ['nitre', 2]], st: '', t: 2, cat: '素材' },
  { o: 'cement', n: 2, i: [['stone', 6], ['sand', 2]], st: 'bench', t: 3, cat: '素材', perk: ['build', 2] },
  { o: 'ispikes', n: 2, i: [['iron', 3]], st: 'bench', t: 4, cat: '建築', perk: ['build', 3] },
  { o: 'barbed', n: 2, i: [['scrap', 6]], st: 'bench', t: 3, cat: '建築', perk: ['build', 1] },
  { o: 'sandbag', n: 2, i: [['sand', 6], ['cloth', 1]], st: '', t: 2, cat: '建築' },
  { o: 'irondoor', i: [['iron', 16]], st: 'bench', t: 8, cat: '建築', perk: ['build', 3] },
  { o: 'medkit', i: [['bandage', 2], ['pills', 1], ['oil', 1]], st: 'bench', t: 6, cat: '医療', perk: ['med', 2] },
  { o: 'pills', i: [['mushroom', 3], ['berry', 2]], st: 'fire', t: 5, cat: '医療', perk: ['med', 1] },
  { o: 'molotov', i: [['glassjar', 1], ['oil', 1], ['cloth', 1]], st: '', t: 3, cat: '武器', perk: ['boom', 1] },
  { o: 'pipebomb', i: [['scrap', 4], ['powder', 8], ['cloth', 1]], st: 'bench', t: 5, cat: '武器', perk: ['boom', 2] },
  // 炉
  { o: 'iron', n: 2, i: [['scrap', 5], ['coal', 1]], st: 'forge', t: 3, cat: '素材' },
  { o: 'glassjar', n: 2, i: [['sand', 4]], st: 'forge', t: 3, cat: '素材' },
  { o: 'parts', i: [['iron', 3], ['oil', 1]], st: 'forge', t: 5, cat: '素材', perk: ['smith', 2] },
  { o: 'gunparts', i: [['iron', 4], ['parts', 1]], st: 'forge', t: 6, cat: '素材', perk: ['smith', 3] },
];
export const STATION_N = { '': '手元', fire: '焚き火', bench: '作業台', forge: '炉' };

// ---- 技能 ----
export const PERKS = [
  { id: 'str', n: '腕力', d: '近接の威力 +15%/段、持久の消費 -6%/段。作業台で 釘の棍棒(1)・鉄管(2)・山刀(3)・大槌(4)。' },
  { id: 'gun', n: '射撃', d: '銃と弓の威力 +10%/段、装填 -8%/段。拳銃と9mm弾(1)・散弾銃/猟銃/弩(2)・短機関銃と7.62mm弾(3)・突撃銃(4)・狙撃銃(5)。' },
  { id: 'mine', n: '採掘', d: '道具でブロックを壊す力 +20%/段。鉱脈・木からの取れ高 +15%/段。' },
  { id: 'build', n: '建築', d: '作業台(1)・セメントと打ちっ放しへの強化(2)・鉄の杭と鉄の扉(3)・鋼への強化(4)。建てたブロックの耐久 +8%/段。' },
  { id: 'smith', n: '鍛冶', d: '炉(1)・鉄の道具(1)・機械部品(2)・銃の部品(3)・鋼の道具(4)。作る道具と武器の品質 +1/段。' },
  { id: 'tough', n: '頑健', d: '最大体力 +12/段、最大持久 +10/段、被ダメージ -5%/段。' },
  { id: 'cook', n: '料理', d: '食べ物の効き +12%/段。肉の煮込み(1)・薬草茶(2)・携行食(3)。' },
  { id: 'loot', n: '漁り', d: '漁る速さ +20%/段、良い品が出やすくなる。' },
  { id: 'med', n: '医術', d: '回復の効き +15%/段。抗菌薬(1)・救急箱(2)。' },
  { id: 'sneak', n: '忍び足', d: 'しゃがみ中に気づかれにくい。寝ている屍への一撃 +50%/段。' },
  { id: 'boom', n: '爆薬', d: '火炎瓶(1)・筒爆弾(2)。爆発の威力 +20%/段。' },
];
export const PERK_MAX = 5;

// ---- 屍 ----
// sp: 昼の歩き / run: 夜と赤い月の走り, bd: ブロックへの一撃, ar: 装甲(割合)
export const ZT = {
  walker: { n: '歩屍', hp: 110, sp: 1.15, run: 3.6, dmg: 11, bd: 22, rate: 1.1, h: 1.8, xp: 40, col: [0x6e7a5e, 0x3c4556, 0x4a3a30], skin: 0x8a9a7e, w: 10 },
  woman: { n: '女屍', hp: 90, sp: 1.25, run: 3.9, dmg: 10, bd: 16, rate: .95, h: 1.68, xp: 40, col: [0x7a3d44, 0x5c5068, 0x8a7a58], skin: 0x9aa088, w: 8, slim: 1 },
  crawler: { n: '這い屍', hp: 80, sp: 1.3, run: 2.6, dmg: 9, bd: 14, rate: .9, h: .7, xp: 45, col: [0x4a4a3a], skin: 0x7a8a6e, w: 3, crawl: 1 },
  fat: { n: '肥満屍', hp: 420, sp: .85, run: 2.6, dmg: 24, bd: 55, rate: 1.4, h: 1.95, xp: 110, col: [0x6a6450, 0x2e3a4a], skin: 0x8f9a74, w: 3, fat: 1, min: 3 },
  feral: { n: '野良', hp: 220, sp: 2.2, run: 4.6, dmg: 17, bd: 30, rate: .85, h: 1.85, xp: 90, col: [0x2c2a2a, 0x3a2820], skin: 0x6e7e62, w: 2, eyes: 1, min: 6 },
  spitter: { n: '吐き屍', hp: 160, sp: 1.0, run: 2.8, dmg: 10, bd: 18, rate: 1.2, h: 1.8, xp: 90, col: [0x506a3a], skin: 0x9ab070, w: 2, spit: 1, min: 4 },
  screamer: { n: '叫び女', hp: 140, sp: 1.6, run: 3.8, dmg: 9, bd: 14, rate: 1, h: 1.75, xp: 80, col: [0xb8b0a0], skin: 0xa8aa98, w: 0, scream: 1, slim: 1 },
  dog: { n: '屍犬', hp: 75, sp: 4.2, run: 6.2, dmg: 9, bd: 8, rate: .6, h: .8, xp: 50, col: [0x4a3a30], skin: 0x5a4a3c, w: 2, dog: 1, min: 2 },
  soldier: { n: '兵屍', hp: 380, sp: 1.2, run: 3.9, dmg: 18, bd: 34, rate: 1, h: 1.85, xp: 140, col: [0x4c5638, 0x3a4430], skin: 0x7e8a70, w: 2, ar: .3, min: 9, helm: 1 },
  bomber: { n: '爆屍', hp: 650, sp: .95, run: 2.9, dmg: 30, bd: 90, rate: 1.4, h: 2.05, xp: 300, col: [0x2a2a2a], skin: 0x7a7e6a, w: 0, fat: 1, bomb: 1, min: 20 },
};
// 漁りの表: [品目, 個数min, max, 重み]
export const LOOT = {
  house: [['can', 1, 2, 6], ['soda', 1, 1, 4], ['cloth', 1, 3, 6], ['bandage', 1, 2, 3], ['glassjar', 1, 2, 4], ['dirtywater', 1, 1, 3], ['b9', 4, 12, 3], ['shell', 2, 5, 2], ['coin', 5, 40, 5], ['parts', 1, 1, 1], ['oil', 1, 1, 2], ['torch', 1, 2, 2], ['book', 1, 1, 1], ['knife', 1, 1, .4], ['bar', 1, 1, 1]],
  fridge: [['can', 1, 2, 4], ['soda', 1, 2, 6], ['water', 1, 1, 3], ['meat', 1, 2, 2], ['stew', 1, 1, .3], ['dirtywater', 1, 1, 3]],
  trash: [['cloth', 1, 2, 6], ['glassjar', 1, 1, 6], ['scrap', 1, 3, 5], ['can', 1, 1, 2], ['bone', 1, 2, 3], ['feather', 1, 3, 3], ['oil', 1, 1, 1], ['coin', 1, 10, 4], ['b9', 2, 5, 1]],
  crate: [['scrap', 2, 6, 5], ['parts', 1, 2, 3], ['oil', 1, 2, 3], ['powder', 2, 6, 2], ['iron', 1, 3, 2], ['b762', 4, 10, 1], ['shell', 3, 6, 2], ['cloth', 2, 4, 3], ['hammer', 1, 1, .5], ['pickaxe', 1, 1, .3], ['axe', 1, 1, .3], ['shovel', 1, 1, .3], ['pipe', 1, 1, .4], ['gunparts', 1, 1, .5], ['cement', 2, 5, 1]],
  car: [['scrap', 2, 5, 6], ['parts', 1, 2, 4], ['oil', 1, 3, 4], ['coin', 5, 30, 3], ['b9', 4, 10, 2], ['cloth', 1, 2, 2], ['soda', 1, 1, 2], ['gunparts', 1, 1, .4]],
  gun: [['pistol', 1, 1, 3], ['revolver', 1, 1, 1.5], ['shotgun', 1, 1, 2], ['pump', 1, 1, .8], ['hunting', 1, 1, 1.5], ['smg', 1, 1, .8], ['rifle', 1, 1, .5], ['sniper', 1, 1, .25], ['lmg', 1, 1, .12], ['b9', 15, 40, 5], ['b44', 8, 20, 2], ['shell', 8, 20, 4], ['b762', 15, 40, 3], ['gunparts', 1, 3, 4], ['pipebomb', 1, 2, 1], ['molotov', 1, 2, 1]],
  med: [['bandage', 1, 3, 6], ['pills', 1, 2, 4], ['medkit', 1, 1, 2], ['tea', 1, 1, 1], ['cloth', 1, 3, 3]],
  book: [['book', 1, 1, 3], ['coin', 2, 15, 3], ['cloth', 1, 1, 2]],
  pump: [['oil', 2, 5, 6], ['parts', 1, 2, 3], ['scrap', 2, 4, 3], ['soda', 1, 2, 2]],
  zombie: [['cloth', 1, 2, 5], ['coin', 2, 20, 4], ['b9', 3, 8, 2], ['shell', 2, 4, 1], ['b762', 3, 8, .8], ['bandage', 1, 1, 2], ['can', 1, 1, 2], ['bone', 1, 3, 3], ['gunparts', 1, 1, .3], ['pills', 1, 1, .6], ['parts', 1, 1, .8], ['book', 1, 1, .15]],
  soldier: [['b762', 10, 30, 5], ['gunparts', 1, 2, 3], ['medkit', 1, 1, 2], ['pipebomb', 1, 1, 1], ['rifle', 1, 1, .3], ['bar', 1, 2, 2]],
};
export const LOOT_N = { house: [2, 4], fridge: [1, 3], trash: [1, 2], crate: [2, 4], car: [1, 3], gun: [2, 4], med: [1, 3], book: [1, 2], pump: [1, 3], zombie: [1, 3], soldier: [2, 4] };
export const DAYLENS = [{ n: '短い (1日8分)', s: 480 }, { n: '標準 (1日12分)', s: 720 }, { n: '長い (1日20分)', s: 1200 }, { n: 'とても長い (1日40分)', s: 2400 }];
export const DIFFS = [{ n: '漂流者', zhp: .75, zdmg: .6, horde: .7 }, { n: '生存者', zhp: 1, zdmg: 1, horde: 1 }, { n: '狂気', zhp: 1.3, zdmg: 1.5, horde: 1.35 }];
