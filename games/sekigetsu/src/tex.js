// 手続き生成のブロック模様 (32×32 の層を重ねた配列テクスチャ)
import { BL } from './defs.js';
import { mulberry } from './util.js';
export const TS = 32;
export const LAYER = {};
const P = {}; // 名前 → 描き方
let R = mulberry(7);
const hex = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
class Tile {
  constructor() { this.d = new Uint8ClampedArray(TS * TS * 4); }
  set(x, y, c, a = 255) { x &= 31; y &= 31; const i = (y * TS + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
  get(x, y) { x &= 31; y &= 31; const i = (y * TS + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; }
  fill(c, n = .12, a = 255) { const b = hex(c); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const k = 1 + (R() - .5) * 2 * n; this.set(x, y, [b[0] * k, b[1] * k, b[2] * k], a); } return this; }
  rect(x0, y0, w, h, c, n = .08, a = 255) { const b = typeof c === 'number' ? hex(c) : c; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const k = 1 + (R() - .5) * 2 * n; this.set(x, y, [b[0] * k, b[1] * k, b[2] * k], a); } return this; }
  shade(x, y, k) { const c = this.get(x, y); this.set(x, y, [c[0] * k, c[1] * k, c[2] * k], c[3]); }
  speck(c, p, a = 255) { const b = hex(c); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) if (R() < p) this.set(x, y, b, a); return this; }
  blot(c, n, r0, r1) { const b = hex(c); for (let i = 0; i < n; i++) { const cx = R() * 32, cy = R() * 32, r = r0 + R() * (r1 - r0); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r * (.6 + R() * .4)) { const k = .9 + R() * .2; this.set(cx + x | 0, cy + y | 0, [b[0] * k, b[1] * k, b[2] * k]); } } return this; }
  clear() { this.d.fill(0); return this; }
  border(c, k = .7) { for (let i = 0; i < 32; i++) { this.shade(i, 0, k); this.shade(i, 31, k); this.shade(0, i, k); this.shade(31, i, k); } return this; }
}
function noiseFill(t, c1, c2, sc = 4) { const a = hex(c1), b = hex(c2); const g = []; for (let i = 0; i < 9 * 9; i++) g.push(R()); const s = 32 / 8; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const gx = x / s, gy = y / s, ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy; const v = g[iy * 9 + ix] * (1 - fx) * (1 - fy) + g[iy * 9 + ix + 1] * fx * (1 - fy) + g[(iy + 1) * 9 + ix] * (1 - fx) * fy + g[(iy + 1) * 9 + ix + 1] * fx * fy; const k = .9 + R() * .2; const m = mix(a, b, v); t.set(x, y, [m[0] * k, m[1] * k, m[2] * k]); } return t; }
// 継ぎ目なしにするため 8分割の格子を巻き込む
function wrapNoise(t, c1, c2) { const a = hex(c1), b = hex(c2); const N = 8, g = []; for (let i = 0; i < N * N; i++) g.push(R()); const G = (x, y) => g[((y % N + N) % N) * N + ((x % N + N) % N)]; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const gx = x / 4, gy = y / 4, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy; const v = G(ix, iy) * (1 - fx) * (1 - fy) + G(ix + 1, iy) * fx * (1 - fy) + G(ix, iy + 1) * (1 - fx) * fy + G(ix + 1, iy + 1) * fx * fy; const k = .9 + R() * .2; const m = mix(a, b, v); t.set(x, y, [m[0] * k, m[1] * k, m[2] * k]); } return t; }
const dirt = (t) => wrapNoise(t, 0x5a4030, 0x7a5a3e).speck(0x3e2c20, .05).speck(0x8a7a6a, .02);
P.dirt = dirt;
P.grass_top = (t) => wrapNoise(t, 0x4a6a2a, 0x6a8a3a).speck(0x7a9a48, .1).speck(0x3a5a22, .08);
P.grass_side = (t) => { dirt(t); for (let x = 0; x < 32; x++) { const h = 5 + (R() * 6 | 0); for (let y = 0; y < h; y++) t.set(x, y, mix(hex(0x5a7a32), hex(0x48662a), R())); } return t; };
P.stone = (t) => { wrapNoise(t, 0x6a6a68, 0x8a8a86).speck(0x5a5a58, .06); for (let i = 0; i < 6; i++) { let x = R() * 32, y = R() * 32; for (let j = 0; j < 10; j++) { t.shade(x | 0, y | 0, .75); x += R() * 2 - .5; y += R() * 2 - 1; } } return t; };
P.bedrock = (t) => wrapNoise(t, 0x202020, 0x484848).speck(0x101010, .1);
P.sand = (t) => wrapNoise(t, 0xc8b088, 0xd8c498).speck(0xa89070, .06);
P.snow = (t) => wrapNoise(t, 0xe8eef2, 0xffffff).speck(0xd0dae4, .06);
P.snow_side = (t) => { dirt(t); for (let x = 0; x < 32; x++) { const h = 6 + (R() * 5 | 0); for (let y = 0; y < h; y++) t.set(x, y, mix(hex(0xe8eef2), hex(0xffffff), R())); } return t; };
P.ash_top = (t) => wrapNoise(t, 0x2e2a26, 0x4a443c).speck(0x6a5a48, .04).speck(0x1a1814, .08).speck(0xa04a20, .006);
P.ash_side = (t) => { dirt(t); for (let x = 0; x < 32; x++) { const h = 4 + (R() * 4 | 0); for (let y = 0; y < h; y++) t.set(x, y, mix(hex(0x2e2a26), hex(0x4a443c), R())); } return t; };
P.log_side = (t) => { for (let x = 0; x < 32; x++) { const b = mix(hex(0x4a3422), hex(0x6a4a30), (Math.sin(x * 1.7) * .5 + .5) * .6 + R() * .4); for (let y = 0; y < 32; y++) { const k = .85 + R() * .3; t.set(x, y, [b[0] * k, b[1] * k, b[2] * k]); } } for (let i = 0; i < 40; i++) t.shade(R() * 32 | 0, R() * 32 | 0, .6); return t; };
P.log_top = (t) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 15.5); const ring = Math.sin(d * 1.6) * .5 + .5; let c = d > 14 ? hex(0x4a3422) : mix(hex(0x9a7a52), hex(0xb8946a), ring); const k = .92 + R() * .16; t.set(x, y, [c[0] * k, c[1] * k, c[2] * k]); } return t; };
P.dlog_side = (t) => { P.log_side(t); for (let i = 0; i < 1024; i++) { const x = i & 31, y = i >> 5; const c = t.get(x, y); t.set(x, y, [c[0] * .45, c[1] * .4, c[2] * .38]); } return t.speck(0x0a0806, .1); };
P.dlog_top = (t) => { P.log_top(t); for (let i = 0; i < 1024; i++) { const x = i & 31, y = i >> 5; const c = t.get(x, y); t.set(x, y, [c[0] * .4, c[1] * .36, c[2] * .34]); } return t; };
const leafy = (t, c1, c2, holes) => { t.clear(); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { if (R() < holes) continue; t.set(x, y, mix(hex(c1), hex(c2), R())); } for (let i = 0; i < 30; i++) { const x = R() * 32 | 0, y = R() * 32 | 0; t.set(x, y, mix(hex(c2), [255, 255, 200], .2)); } return t; };
P.leaves = (t) => leafy(t, 0x2e4a1e, 0x4a7030, .28);
P.pine = (t) => { t.clear(); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = ((x + y * 2) % 6 < 4) && R() > .18; if (v) t.set(x, y, mix(hex(0x1a3424), hex(0x2e4e34), R())); } return t; };
P.tallgrass = (t) => { t.clear(); for (let i = 0; i < 18; i++) { let x = 2 + R() * 28, h = 10 + R() * 20; const c = mix(hex(0x5a8030), hex(0x8aa848), R()); for (let y = 31; y > 31 - h; y--) { t.set(x | 0, y, mix(c, [30, 40, 20], (31 - y) / h * -.3 + .1)); x += (R() - .5) * .6; } } return t; };
P.berry = (t) => { P.tallgrass(t); for (let i = 0; i < 10; i++) { const x = 4 + R() * 24 | 0, y = 8 + R() * 18 | 0; t.set(x, y, [190, 30, 50]); t.set(x + 1, y, [150, 20, 40]); t.set(x, y + 1, [150, 20, 40]); } return t; };
P.mushroom = (t) => { t.clear(); for (let k = 0; k < 3; k++) { const cx = 6 + k * 10 + R() * 3, cy = 18 + R() * 8, r = 3 + R() * 2; for (let y = cy; y < 32; y++) { t.set(cx | 0, y | 0, [220, 210, 190]); t.set(cx + 1 | 0, y | 0, [200, 190, 170]); } for (let y = -r; y <= 0; y++) for (let x = -r - 1; x <= r + 1; x++) if (x * x / (r + 1) / (r + 1) + y * y / r / r <= 1) t.set(cx + x | 0, cy + y | 0, R() < .15 ? [240, 230, 220] : [150, 60, 40]); } return t; };
const ore = (t, c, n) => { P.stone(t); const b = hex(c); for (let i = 0; i < n; i++) { const x = R() * 30 | 0, y = R() * 30 | 0; t.set(x, y, b); t.set(x + 1, y, mix(b, [0, 0, 0], .2)); t.set(x, y + 1, mix(b, [255, 255, 255], .15)); t.set(x + 1, y + 1, b); } return t; };
P.ore_coal = (t) => ore(t, 0x141414, 26);
P.ore_iron = (t) => ore(t, 0xb06a3a, 22);
P.ore_nitre = (t) => ore(t, 0xe8e8d8, 24);
P.asphalt = (t) => wrapNoise(t, 0x2a2a2c, 0x38383a).speck(0x505052, .08).speck(0x18181a, .05);
P.concrete = (t) => wrapNoise(t, 0x8a8a86, 0x9a9a94).speck(0x6a6a66, .04);
P.concp = (t) => { wrapNoise(t, 0x8e8e8a, 0xa0a09a).speck(0x707070, .05); for (const [x, y] of [[4, 4], [27, 4], [4, 27], [27, 27]]) { t.set(x, y, [70, 70, 70]); t.set(x + 1, y, [80, 80, 80]); } return t.border(0x000000, .85); };
P.brick = (t) => { t.fill(0x9a9088, .05); for (let r = 0; r < 4; r++) { const off = r % 2 ? 8 : 0; for (let c = -1; c < 3; c++) t.rect(c * 16 + off + 1, r * 8 + 1, 15, 7, mix(hex(0x8a3a2a), hex(0xa85038), R()), .1); } return t; };
P.plaster = (t) => wrapNoise(t, 0xc8bca4, 0xd8ceb8).speck(0xa89c88, .03);
P.planks = (t) => { for (let r = 0; r < 4; r++) { const c = mix(hex(0x7a5634), hex(0x9a7048), R()); for (let y = r * 8; y < r * 8 + 8; y++) for (let x = 0; x < 32; x++) { const k = (y % 8 === 7 ? .55 : 1) * (.88 + R() * .2) * (1 + Math.sin(x * .7 + r * 3) * .04); t.set(x, y, [c[0] * k, c[1] * k, c[2] * k]); } const s = R() * 32 | 0; for (let y = r * 8; y < r * 8 + 7; y++) t.shade(s, y, .6); } return t; };
P.roof = (t) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const col = mix(hex(0x3a3a48), hex(0x4a4a5c), R()); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const k = (y === 7 ? .5 : 1 - y * .03) * (.92 + R() * .12); t.set(c * 8 + x + (r % 2) * 4, r * 8 + y, [col[0] * k, col[1] * k, col[2] * k]); } } return t; };
P.glass = (t) => { t.clear(); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const e = x < 2 || y < 2 || x > 29 || y > 29; if (e) t.set(x, y, [110, 110, 105]); else if ((x + y) % 13 < 2 && x > y - 10 && x < y + 6) t.set(x, y, [220, 235, 240], 120); else t.set(x, y, [150, 180, 190], 60); } return t; };
P.frame = (t) => { t.clear(); const c = hex(0x8a6a44); for (let i = 0; i < 32; i++) for (let w = 0; w < 3; w++) { t.set(i, w, c); t.set(i, 31 - w, c); t.set(w, i, c); t.set(31 - w, i, c); const d = i + w - 1; t.set(d, i, mix(c, [0, 0, 0], .15)); } for (let i = 0; i < 300; i++) { const x = R() * 32 | 0, y = R() * 32 | 0; const p = t.get(x, y); if (p[3]) t.shade(x, y, .85 + R() * .2); } return t; };
P.woodwall = (t) => { P.planks(t); for (let y = 0; y < 32; y++) { t.shade(0, y, .6); t.shade(31, y, .6); } for (const y of [3, 28]) for (let x = 0; x < 32; x++) t.set(x, y, mix(hex(0x5a3e24), [0, 0, 0], R() * .2)); return t; };
P.cobble = (t) => { t.fill(0x4a4844, .1); for (let i = 0; i < 14; i++) { const cx = R() * 32, cy = R() * 32, r = 4 + R() * 3; const col = mix(hex(0x7a7872), hex(0x9a968e), R()); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y < r * r) { const k = (1 - (x + y) / r * .12) * (.9 + R() * .15); t.set(cx + x | 0, cy + y | 0, [col[0] * k, col[1] * k, col[2] * k]); } } return t; };
P.steel = (t) => { wrapNoise(t, 0x5a6068, 0x6e747c).speck(0x80868e, .03); t.border(0, .6); for (const [x, y] of [[3, 3], [28, 3], [3, 28], [28, 28], [16, 3], [16, 28]]) { t.set(x, y, [150, 155, 160]); t.set(x + 1, y + 1, [40, 40, 45]); } for (let i = 0; i < 30; i++) t.set(R() * 32 | 0, R() * 32 | 0, [110, 60, 40]); return t; };
P.metal = (t) => { for (let x = 0; x < 32; x++) { const b = x % 8 < 2 ? .7 : 1; for (let y = 0; y < 32; y++) { const k = b * (.9 + R() * .15); t.set(x, y, [100 * k, 106 * k, 110 * k]); } } return t.speck(0x7a4a30, .05); };
P.door = (t) => { P.planks(t); t.border(0, .55); for (let x = 20; x < 24; x++) for (let y = 14; y < 18; y++) t.set(x, y, [200, 180, 90]); return t; };
P.irondoor = (t) => { P.steel(t); for (let x = 20; x < 24; x++) for (let y = 14; y < 18; y++) t.set(x, y, [40, 40, 40]); return t; };
P.ladder = (t) => { t.clear(); const c = hex(0x8a6a44); for (let y = 0; y < 32; y++) for (let w = 0; w < 3; w++) { t.set(3 + w, y, c); t.set(26 + w, y, c); } for (let r = 2; r < 32; r += 8) for (let x = 3; x < 29; x++) for (let w = 0; w < 2; w++) t.set(x, r + w, mix(c, [0, 0, 0], .15)); return t; };
const spike = (t, c) => { t.clear(); for (let k = 0; k < 6; k++) { const x0 = 2 + k * 5; for (let y = 6 + (k % 2) * 4; y < 32; y++) { const w = Math.max(0, (y - 6) / 26 * 2.2); for (let x = -w; x <= w; x++) t.set(x0 + x | 0, y, mix(hex(c), [0, 0, 0], x / 4 + .1)); } } return t; };
P.spike_w = (t) => spike(t, 0x8a6a44);
P.spike_i = (t) => spike(t, 0x7a8088);
P.barbed = (t) => { t.clear(); for (let r = 0; r < 4; r++) { const y0 = 6 + r * 7; for (let x = 0; x < 32; x++) { const y = y0 + Math.round(Math.sin(x * .8 + r) * 1.5); t.set(x, y, [120, 124, 128]); if (x % 5 === 0) { t.set(x, y - 1, [150, 150, 150]); t.set(x, y + 1, [90, 90, 90]); } } } return t; };
P.torch = (t) => { t.clear(); for (let y = 12; y < 32; y++) for (let x = 14; x < 18; x++) t.set(x, y, mix(hex(0x5a3a20), [0, 0, 0], R() * .3)); for (let y = 4; y < 14; y++) for (let x = 12; x < 20; x++) { const d = Math.hypot(x - 15.5, (y - 10) * .7); if (d < 4) t.set(x, y, mix([255, 240, 160], [255, 120, 30], d / 4)); } return t; };
P.campfire = (t) => { t.clear(); for (let y = 22; y < 32; y++) for (let x = 2; x < 30; x++) if ((x + y) % 7 < 5) t.set(x, y, mix(hex(0x5a3a20), [0, 0, 0], R() * .4)); for (let y = 4; y < 24; y++) for (let x = 6; x < 26; x++) { const d = Math.hypot(x - 16, (y - 22) * .6); if (d < 9 - (22 - y) * .3 && R() > .1) t.set(x, y, mix([255, 230, 140], [230, 80, 20], d / 9)); } return t; };
P.bench_top = (t) => { P.planks(t); for (let i = 0; i < 6; i++) t.rect(4 + i * 4, 8, 2, 14, 0x707680, .1); return t; };
P.bench_side = (t) => { P.planks(t); t.rect(0, 8, 32, 4, 0x3a2a1a); t.rect(2, 12, 4, 20, 0x5a3e24); t.rect(26, 12, 4, 20, 0x5a3e24); t.rect(8, 14, 16, 3, 0x7a8088); return t; };
P.forge_top = (t) => { P.cobble(t); t.rect(8, 8, 16, 16, 0x1a0a04); for (let y = 10; y < 22; y++) for (let x = 10; x < 22; x++) if (R() < .6) t.set(x, y, mix([255, 160, 40], [180, 40, 10], R())); return t; };
P.forge_side = (t) => { P.cobble(t); t.rect(9, 16, 14, 10, 0x0a0402); for (let y = 18; y < 26; y++) for (let x = 11; x < 21; x++) if (R() < .5) t.set(x, y, mix([255, 150, 40], [160, 30, 10], R())); return t; };
P.chest_top = (t) => { P.planks(t); return t.border(0, .5); };
P.chest_side = (t) => { P.planks(t); t.border(0, .5); t.rect(0, 10, 32, 2, 0x50545a); t.rect(14, 12, 4, 5, 0xb0a060); return t; };
P.bedroll = (t) => { t.fill(0x4a5a3a, .1); for (let y = 0; y < 32; y += 8) for (let x = 0; x < 32; x++) t.shade(x, y, .7); t.rect(0, 0, 32, 9, 0x8a7a5a, .1); return t; };
P.cabinet = (t) => { P.planks(t); t.border(0, .5); for (let y = 0; y < 32; y++) t.shade(16, y, .5); t.rect(12, 14, 2, 4, 0xc0b080); t.rect(18, 14, 2, 4, 0xc0b080); return t; };
P.cab_top = (t) => { P.planks(t); return t.border(0, .6); };
P.medcab = (t) => { t.fill(0xd8d8d0, .04); t.border(0, .6); t.rect(12, 6, 8, 20, 0xc03030); t.rect(6, 12, 20, 8, 0xc03030); return t; };
P.books = (t) => { P.planks(t); for (let r = 0; r < 3; r++) { let x = 2; while (x < 30) { const w = 2 + R() * 3 | 0, h = 6 + R() * 3 | 0; t.rect(x, r * 10 + 10 - h, w, h, mix(hex(0x5a2a20), hex(0x2a4a6a), R()).map((v) => v * (.6 + R() * .6)), .05); x += w + (R() < .2 ? 1 : 0); } t.rect(0, r * 10 + 10, 32, 1, 0x3a2a1a); } return t; };
P.fridge = (t) => { t.fill(0xe0e0da, .03); t.rect(0, 11, 32, 1, 0x909090); t.rect(26, 3, 2, 6, 0x808080); t.rect(26, 14, 2, 10, 0x808080); t.speck(0x9a7a5a, .02); return t.border(0, .8); };
P.fridge_top = (t) => t.fill(0xd0d0ca, .03).border(0, .8);
P.trash = (t) => { t.clear(); for (let i = 0; i < 14; i++) { const cx = R() * 32, cy = 14 + R() * 18, r = 3 + R() * 5; const col = [hex(0x1a1a1a), hex(0x3a4a2a), hex(0x6a5a3a), hex(0x8a8a8a)][R() * 4 | 0]; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y < r * r) t.set(cx + x | 0, cy + y | 0, col.map((v) => v * (.8 + R() * .3))); } return t; };
P.crate = (t) => { P.planks(t); t.border(0, .5); for (let i = 0; i < 32; i++) { t.set(i, i, [90, 64, 40]); t.set(i, 31 - i, [90, 64, 40]); } return t; };
P.car_side = (t) => { wrapNoise(t, 0x6a2a24, 0x7a3a2a); t.blot(0x8a4a28, 8, 2, 4); t.rect(2, 4, 28, 10, 0x1e2428); t.rect(4, 20, 6, 8, 0x1a1a1a); t.rect(22, 20, 6, 8, 0x1a1a1a); return t; };
P.car_top = (t) => { wrapNoise(t, 0x6a2a24, 0x7a3a2a); return t.blot(0x8a4a28, 10, 2, 4); };
P.safe = (t) => { t.fill(0x3a4048, .05); t.border(0, .6); t.rect(8, 8, 16, 16, 0x2a3038); for (let a = 0; a < 6.28; a += .2) t.set(16 + Math.cos(a) * 4 | 0, 16 + Math.sin(a) * 4 | 0, [180, 180, 170]); return t; };
P.safe_top = (t) => t.fill(0x3a4048, .05).border(0, .6);
P.water = (t) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = Math.sin(x * .4 + y * .2) * .5 + Math.sin(y * .5 - x * .1) * .5; t.set(x, y, mix(hex(0x1e4a5a), hex(0x3a7a8a), v * .25 + .5 + R() * .1), 180); } return t; };
P.hay = (t) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) t.set(x, y, mix(hex(0xb89a48), hex(0xd8bc68), R())); for (let i = 0; i < 80; i++) { const x = R() * 32 | 0, y = R() * 32 | 0; for (let k = 0; k < 5; k++) t.shade(x + k, y, .8); } t.rect(0, 9, 32, 1, 0x6a4a20); t.rect(0, 22, 32, 1, 0x6a4a20); return t; };
P.hay_top = (t) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) t.set(x, y, mix(hex(0xb89a48), hex(0xd8bc68), R())); return t; };
P.pump = (t) => { t.fill(0xb83a2a, .05); t.rect(6, 4, 20, 10, 0x1a1a1a); t.rect(8, 6, 16, 6, 0xd8c860); t.rect(10, 18, 12, 10, 0xd8d8d0); return t.border(0, .6); };
P.pump_top = (t) => t.fill(0xa83226, .05).border(0, .6);
P.tile = (t) => { t.fill(0xc8c4b8, .03); for (let i = 0; i < 32; i++) { t.set(i, 0, [140, 136, 128]); t.set(i, 16, [140, 136, 128]); t.set(0, i, [140, 136, 128]); t.set(16, i, [140, 136, 128]); } return t; };
P.sandbag = (t) => { t.fill(0x6a6248, .05); for (let r = 0; r < 4; r++) { const off = r % 2 ? 8 : 0; for (let c = -1; c < 3; c++) { const x0 = c * 16 + off, y0 = r * 8; for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { const d = Math.abs(y - 3.5) / 4 + Math.abs(x - 7.5) / 9; const k = (1.15 - d * .45) * (.9 + R() * .15); t.set(x0 + x, y0 + y, [168 * k, 152 * k, 112 * k]); } } } return t; };
P.pebble = (t) => { t.clear(); for (let k = 0; k < 4; k++) { const cx = 5 + R() * 22, cy = 24 + R() * 5, rx = 2.5 + R() * 3, ry = 1.8 + R() * 2; const c = mix(hex(0x7a7a76), hex(0x9a9a92), R()); for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (x * x / rx / rx + y * y / ry / ry <= 1) t.set(cx + x | 0, cy + y | 0, c.map((v) => v * (1 - y / ry * .15) * (.9 + R() * .15))); } return t; };
P.stick = (t) => { t.clear(); for (let k = 0; k < 3; k++) { let x = 4 + R() * 6, y = 27 + R() * 3; const a = (R() - .5) * .3; for (let i = 0; i < 22; i++) { t.set(x | 0, y | 0, mix(hex(0x5a3e24), hex(0x7a5634), R())); t.set(x | 0, (y | 0) + 1, hex(0x3a2614)); x += 1; y += a; } } return t; };
// 割れ目(壊れかけの重ね)
P.crack1 = (t) => crack(t, 3); P.crack2 = (t) => crack(t, 7); P.crack3 = (t) => crack(t, 13);
function crack(t, n) { t.clear(); const r = mulberry(91); for (let i = 0; i < n; i++) { let x = 16 + (r() - .5) * 12, y = 16 + (r() - .5) * 12, a = r() * 6.28; for (let j = 0; j < 14; j++) { t.set(x | 0, y | 0, [10, 8, 6], 220); x += Math.cos(a) * 1.2; y += Math.sin(a) * 1.2; a += (r() - .5) * 1.2; } } return t; }

export function buildTiles() {
  const names = new Set(['crack1', 'crack2', 'crack3']);
  for (const b of BL) if (b && b.tiles) for (const n of b.tiles) names.add(n);
  const list = [...names];
  const data = new Uint8Array(TS * TS * 4 * list.length);
  list.forEach((n, i) => { R = mulberry(1000 + i * 77); const t = new Tile(); (P[n] || ((t) => t.fill(0xff00ff)))(t); data.set(t.d, i * TS * TS * 4); LAYER[n] = i; });
  return { data, count: list.length };
}
// ブロックの面ごとの層 (面: 0 +x,1 -x,2 +y,3 -y,4 +z,5 -z)
export const FACE_L = new Uint16Array(64 * 6);
export function buildFaceLayers() {
  for (const b of BL) { if (!b || !b.tiles) continue; const t = b.tiles; const top = LAYER[t[0]], side = LAYER[t[1] || t[0]], bot = LAYER[t[2] || t[0]]; for (let f = 0; f < 6; f++) FACE_L[b.id * 6 + f] = f === 2 ? top : f === 3 ? bot : side; }
}
// UIの図柄用: 層を 2D canvas に描く
export function tileCanvas(data, name, size = 32) { const i = LAYER[name]; if (i === undefined) return null; const c = document.createElement('canvas'); c.width = c.height = TS; const im = c.getContext('2d').createImageData(TS, TS); im.data.set(data.subarray(i * TS * TS * 4, (i + 1) * TS * TS * 4)); c.getContext('2d').putImageData(im, 0, 0); return c; }
