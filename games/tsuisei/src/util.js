// 汎用: 乱数・ノイズ・数学
export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export let R = Math.random;
export function setRand(f) { R = f; }
export const rnd = (a = 1, b) => (b === undefined ? R() * a : a + R() * (b - a));
export const rint = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = (arr) => arr[Math.floor(R() * arr.length)];
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const TAU = Math.PI * 2;
export function angDiff(a, b) { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
export function approach(v, t, s) { return v < t ? Math.min(t, v + s) : Math.max(t, v - s); }
export function dist2(ax, az, bx, bz) { const dx = ax - bx, dz = az - bz; return dx * dx + dz * dz; }
export function wpick(list, wf) {
  let s = 0; for (const x of list) s += wf(x);
  let r = R() * s; for (const x of list) { r -= wf(x); if (r <= 0) return x; }
  return list[list.length - 1];
}
// 2D 勾配ノイズ（シード付き）
export function makeNoise(seed) {
  const r = mulberry(seed), p = new Uint8Array(512), gx = new Float32Array(256), gy = new Float32Array(256);
  const perm = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  for (let i = 0; i < 256; i++) { const a = r() * TAU; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
  function n(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const X = xi & 255, Y = yi & 255;
    const g = (h, dx, dy) => gx[h] * dx + gy[h] * dy;
    const a = g(p[p[X] + Y], xf, yf), b = g(p[p[X + 1] + Y], xf - 1, yf);
    const c = g(p[p[X] + Y + 1], xf, yf - 1), d = g(p[p[X + 1] + Y + 1], xf - 1, yf - 1);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.4;
  }
  n.fbm = (x, y, oct = 4, lac = 2, gain = .5) => { let s = 0, amp = 1, f = 1, t = 0; for (let i = 0; i < oct; i++) { s += n(x * f, y * f) * amp; t += amp; amp *= gain; f *= lac; } return s / t; };
  n.ridge = (x, y, oct = 4) => { let s = 0, amp = 1, f = 1, t = 0; for (let i = 0; i < oct; i++) { s += (1 - Math.abs(n(x * f, y * f))) * amp; t += amp; amp *= .5; f *= 2; } return s / t; };
  return n;
}
export function fmtTime(t) { t = Math.floor(t); const m = Math.floor(t / 60), s = t % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
// 双曲線スタック (RoR2風の上限付き): 1 - 1/(1+k*n)
export const hyper = (k, n) => 1 - 1 / (1 + k * n);
