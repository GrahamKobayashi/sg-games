// 全体の状態
export const G = {
  state: 'title', t: 0, dt: 0, paused: false, turbo: 1, fps: 60,
  day: 1, tod: 7.5, // 時刻(時)
  daySec: 720, diff: 1, seed: 1,
  blood: false, bloodN: 0, // 赤い月の夜か / 何回目か
  kills: 0, deaths: 0, noLock: false, noPause: false, soft: false, touch: false,
  msgs: [], heat: 0, nearStation: '', sleepOK: false,
  stats: { kills: 0, loot: 0, built: 0, crafted: 0, bloods: 0, deaths: 0, best: 0 },
};
export const P = {
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, ground: false, crouch: false, sprint: false, ladder: false, water: false,
  hp: 100, maxHp: 100, st: 100, maxSt: 100, food: 80, drink: 80, sick: 0, infect: 0,
  bag: [], belt: [], sel: 0, xp: 0, lv: 1, pts: 0, perks: {},
  spawn: null, flash: false, dead: false, bob: 0, hurtT: 0,
};
export const BAGN = 40, BELTN = 9;
export const perk = (id) => P.perks[id] || 0;
export const xpNeed = (lv) => 500 + lv * 260;
