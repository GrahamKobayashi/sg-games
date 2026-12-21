// 品目の図柄 (canvas に手描き)
import { IT, B, BL } from './defs.js';
import { tileCanvas } from './tex.js';
const cache = {};
let TD = null;
export function setTileData(d) { TD = d; }
const S = 48;
function P(fn) { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; fn(g); return c; }
function cube(g, top, side, side2) { // ブロックの小さな立方体
  const t = TD && tileCanvas(TD, top), s = TD && tileCanvas(TD, side || top);
  g.save(); g.imageSmoothingEnabled = false;
  // 上
  g.setTransform(.71 * 0.6, .41 * 0.6, -.71 * 0.6, .41 * 0.6, 24, 6); if (t) g.drawImage(t, 0, 0, 32, 32);
  g.setTransform(.71 * 0.6, .41 * 0.6, 0, .82 * 0.6, 4.6, 15.4); if (s) { g.drawImage(s, 0, 0, 32, 32); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 32, 32); }
  g.setTransform(.71 * 0.6, -.41 * 0.6, 0, .82 * 0.6, 24, 26.6); if (s) { g.drawImage(s, 0, 0, 32, 32); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, 32, 32); }
  g.restore();
}
function flat(g, name) { const t = TD && tileCanvas(TD, name); if (t) { g.imageSmoothingEnabled = false; g.drawImage(t, 4, 4, 40, 40); } }
const L = (g, w, c, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const C = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function gunShape(g, len, stock, mag, barrel, col = '#4a4c50', wood = null, scope = false) {
  g.save(); g.translate(4, 18);
  R(g, col, 8, 6, len - 8, 7); // 機関部
  R(g, '#2a2c30', len - 2, 7, barrel, 4); // 銃身
  if (stock) { g.fillStyle = wood || col; g.beginPath(); g.moveTo(10, 8); g.lineTo(-2, 10); g.lineTo(-2, 18); g.lineTo(4, 18); g.lineTo(12, 13); g.fill(); }
  g.fillStyle = wood || '#3a2a20'; g.beginPath(); g.moveTo(14, 13); g.lineTo(11, 22); g.lineTo(16, 22); g.lineTo(19, 13); g.fill(); // 握り
  if (mag) R(g, '#2a2a2a', 22, 13, 5, mag);
  if (scope) { R(g, '#1a1a1a', 14, 1, 16, 4); R(g, '#1a1a1a', 18, 4, 2, 3); }
  g.restore();
}
function tool(g, head, headCol, handle = '#7a5634') { L(g, 4, handle, [12, 42, 34, 10]); head(g, headCol); }
const draw = {
  wood: (g) => { for (let i = 0; i < 3; i++) { R(g, '#8a6038', 6, 12 + i * 10, 36, 8); R(g, '#b08a5a', 38, 12 + i * 10, 4, 8); } },
  stone: (g) => { C(g, '#8a8a86', 18, 28, 10); C(g, '#9a9a94', 30, 24, 9); C(g, '#7a7a76', 26, 34, 8); },
  fiber: (g) => { for (let i = 0; i < 7; i++) L(g, 2, i % 2 ? '#8aa848' : '#6a8a38', [14 + i * 3, 42, 18 + i * 2 + Math.sin(i) * 6, 8 + i]); L(g, 3, '#c8b070', [14, 30, 36, 30]); },
  dirt: (g) => cube(g, 'dirt'), sand: (g) => { C(g, '#c8b088', 24, 30, 14); C(g, '#d8c498', 22, 26, 9); },
  snow: (g) => { C(g, '#e8eef2', 24, 26, 12); C(g, '#ffffff', 21, 23, 6); },
  scrap: (g) => { g.fillStyle = '#7a7e84'; g.beginPath(); g.moveTo(8, 30); g.lineTo(20, 12); g.lineTo(30, 22); g.lineTo(42, 14); g.lineTo(38, 36); g.lineTo(14, 40); g.fill(); g.fillStyle = '#9a5a30'; g.fillRect(20, 26, 8, 5); g.fillRect(32, 20, 4, 6); },
  coal: (g) => { C(g, '#1a1a1a', 20, 28, 10); C(g, '#2a2a2a', 30, 24, 9); C(g, '#555', 18, 25, 2); },
  nitre: (g) => { C(g, '#d8d8c8', 20, 28, 10); C(g, '#ececdc', 30, 24, 9); },
  iron: (g) => { g.fillStyle = '#8a9098'; g.beginPath(); g.moveTo(8, 32); g.lineTo(14, 18); g.lineTo(40, 18); g.lineTo(34, 32); g.fill(); g.fillStyle = '#aab0b8'; g.fillRect(14, 18, 26, 4); },
  cement: (g) => { R(g, '#b0aca0', 10, 12, 28, 30); R(g, '#8a867a', 10, 20, 28, 4); R(g, '#d0ccc0', 14, 26, 20, 10); },
  powder: (g) => { C(g, '#3a3a3a', 24, 32, 12); g.fillStyle = '#2a2a2a'; g.beginPath(); g.moveTo(12, 32); g.lineTo(24, 14); g.lineTo(36, 32); g.fill(); },
  cloth: (g) => { R(g, '#9a8a6a', 8, 14, 32, 22); R(g, '#b8a888', 8, 14, 32, 4); L(g, 1, '#6a5a3a', [8, 24, 40, 24]); },
  leather: (g) => { g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(24, 26, 16, 12, .3, 0, 7); g.fill(); },
  bone: (g) => { L(g, 5, '#e8e0c8', [12, 36, 36, 12]); C(g, '#e8e0c8', 10, 34, 4); C(g, '#e8e0c8', 14, 39, 4); C(g, '#e8e0c8', 34, 9, 4); C(g, '#e8e0c8', 39, 14, 4); },
  parts: (g) => { C(g, '#6a6e74', 24, 24, 13); C(g, '#2a2c30', 24, 24, 5); for (let a = 0; a < 6.28; a += .785) R(g, '#6a6e74', 24 + Math.cos(a) * 15 - 3, 24 + Math.sin(a) * 15 - 3, 6, 6); },
  gunparts: (g) => { gunShape(g, 22, 0, 0, 8, '#555a60'); R(g, '#c8a050', 30, 30, 10, 3); },
  oil: (g) => { R(g, '#3a3a3a', 14, 12, 20, 30); R(g, '#c83a2a', 14, 20, 20, 10); R(g, '#2a2a2a', 20, 6, 8, 6); },
  jar: (g) => { g.fillStyle = 'rgba(180,210,220,.55)'; g.fillRect(14, 12, 20, 30); R(g, '#9a9a9a', 16, 8, 16, 5); },
  feather: (g) => { g.fillStyle = '#d8d0c0'; g.beginPath(); g.ellipse(24, 22, 6, 16, .6, 0, 7); g.fill(); L(g, 1.5, '#8a8070', [12, 40, 34, 8]); },
  coin: (g) => { C(g, '#c8a040', 22, 26, 11); C(g, '#e0c060', 22, 26, 7); C(g, '#a88030', 28, 22, 8); },
  can: (g) => { R(g, '#9aa0a6', 13, 12, 22, 28); R(g, '#c8482a', 13, 18, 22, 14); R(g, '#e8d8a0', 18, 22, 12, 6); },
  meat: (g) => { g.fillStyle = '#c84a4a'; g.beginPath(); g.ellipse(22, 26, 14, 10, -.3, 0, 7); g.fill(); g.fillStyle = '#e8c0b0'; g.beginPath(); g.ellipse(18, 24, 5, 3, -.3, 0, 7); g.fill(); L(g, 4, '#e8e0c8', [32, 20, 42, 12]); },
  steak: (g) => { g.fillStyle = '#7a3a1e'; g.beginPath(); g.ellipse(22, 26, 14, 10, -.3, 0, 7); g.fill(); L(g, 2, '#3a1a0a', [12, 24, 30, 20]); L(g, 2, '#3a1a0a', [14, 30, 32, 26]); L(g, 4, '#e8e0c8', [32, 20, 42, 12]); },
  stew: (g) => { R(g, '#5a5a5a', 8, 22, 32, 16); C(g, '#9a5a2a', 24, 22, 14); C(g, '#c87a3a', 20, 20, 4); C(g, '#5a8a3a', 30, 22, 3); },
  berry: (g) => { for (const [x, y] of [[18, 26], [28, 24], [24, 32], [30, 33], [16, 34]]) C(g, '#b02838', x, y, 6); C(g, '#5a8a3a', 26, 16, 4); },
  mushroom: (g) => { R(g, '#e0d8c8', 20, 24, 8, 16); g.fillStyle = '#a04a2a'; g.beginPath(); g.ellipse(24, 24, 14, 9, 0, Math.PI, 0); g.fill(); C(g, '#f0e8e0', 20, 19, 2); },
  bar: (g) => { R(g, '#c8a060', 6, 18, 36, 14); R(g, '#5a3a20', 6, 18, 12, 14); },
  dwater: (g) => { g.fillStyle = 'rgba(110,100,70,.85)'; g.fillRect(14, 16, 20, 26); R(g, '#9a9a9a', 16, 8, 16, 6); },
  water: (g) => { g.fillStyle = 'rgba(80,160,210,.9)'; g.fillRect(14, 16, 20, 26); R(g, '#9a9a9a', 16, 8, 16, 6); R(g, 'rgba(255,255,255,.5)', 17, 18, 3, 20); },
  tea: (g) => { g.fillStyle = 'rgba(160,110,40,.9)'; g.fillRect(14, 16, 20, 26); R(g, '#9a9a9a', 16, 8, 16, 6); C(g, '#5a8a3a', 24, 28, 4); },
  soda: (g) => { R(g, '#2a6ac8', 15, 10, 18, 30); R(g, '#e8e8e8', 15, 18, 18, 4); R(g, '#9aa0a6', 15, 8, 18, 3); },
  bandage: (g) => { C(g, '#e8e4d8', 24, 26, 12); C(g, '#c8c4b8', 24, 26, 5); L(g, 6, '#e8e4d8', [24, 38, 42, 40]); },
  medkit: (g) => { R(g, '#d8d8d0', 8, 14, 32, 24); R(g, '#c83030', 21, 18, 6, 16); R(g, '#c83030', 16, 23, 16, 6); R(g, '#8a8a8a', 18, 10, 12, 4); },
  pills: (g) => { R(g, '#e8a030', 16, 14, 16, 26); R(g, '#e8e8e8', 14, 10, 20, 6); R(g, '#fff', 19, 22, 10, 8); },
  stoneaxe: (g) => tool(g, (g) => { g.fillStyle = '#8a8a86'; g.beginPath(); g.moveTo(26, 6); g.lineTo(40, 10); g.lineTo(38, 22); g.lineTo(28, 18); g.fill(); L(g, 2, '#c8b070', [28, 12, 34, 18]); }),
  axe: (g) => tool(g, (g) => { g.fillStyle = '#9aa0a8'; g.beginPath(); g.moveTo(28, 6); g.lineTo(42, 6); g.lineTo(44, 22); g.lineTo(32, 16); g.fill(); }),
  steelaxe: (g) => tool(g, (g) => { g.fillStyle = '#c8d0d8'; g.beginPath(); g.moveTo(28, 4); g.lineTo(44, 4); g.lineTo(46, 24); g.lineTo(32, 16); g.fill(); }, null, '#3a3a40'),
  pickaxe: (g) => tool(g, (g) => { L(g, 4, '#9aa0a8', [16, 6, 34, 10, 44, 26]); }),
  steelpick: (g) => tool(g, (g) => { L(g, 5, '#c8d0d8', [14, 4, 34, 10, 46, 28]); }, null, '#3a3a40'),
  shovel: (g) => { L(g, 4, '#7a5634', [10, 8, 30, 30]); g.fillStyle = '#8a9098'; g.beginPath(); g.moveTo(28, 26); g.lineTo(42, 32); g.lineTo(40, 44); g.lineTo(28, 40); g.fill(); L(g, 4, '#5a3a20', [6, 6, 14, 6]); },
  hammer: (g) => { L(g, 4, '#7a5634', [12, 42, 30, 14]); R(g, '#6a7078', 22, 6, 18, 9); },
  club: (g) => { L(g, 5, '#6a4a2c', [10, 40, 24, 24]); L(g, 9, '#8a6a44', [24, 24, 38, 10]); },
  nailclub: (g) => { L(g, 5, '#6a4a2c', [10, 40, 24, 24]); L(g, 9, '#8a6a44', [24, 24, 38, 10]); for (const [x, y] of [[26, 18], [32, 14], [36, 18], [30, 24], [40, 8]]) L(g, 1.5, '#c8c8c8', [x, y, x + 4, y - 4]); },
  pipe: (g) => { L(g, 6, '#6a6e74', [8, 40, 40, 8]); L(g, 7, '#2a2a2a', [8, 40, 14, 34]); },
  machete: (g) => { L(g, 5, '#2a2a2a', [8, 40, 16, 32]); g.fillStyle = '#b8c0c8'; g.beginPath(); g.moveTo(16, 30); g.lineTo(40, 6); g.lineTo(44, 12); g.lineTo(20, 34); g.fill(); },
  sledge: (g) => { L(g, 4, '#7a5634', [10, 42, 30, 16]); R(g, '#4a4e54', 22, 4, 20, 16); },
  knife: (g) => { L(g, 5, '#e0d8c0', [10, 38, 18, 30]); g.fillStyle = '#d8d0b8'; g.beginPath(); g.moveTo(18, 28); g.lineTo(38, 10); g.lineTo(22, 32); g.fill(); },
  bow: (g) => { g.strokeStyle = '#8a6038'; g.lineWidth = 4; g.beginPath(); g.arc(4, 24, 30, -1, 1); g.stroke(); L(g, 1, '#e8e0c8', [20, 0, 20, 48]); },
  xbow: (g) => { L(g, 5, '#6a4a2c', [8, 30, 40, 22]); g.strokeStyle = '#4a4e54'; g.lineWidth = 3; g.beginPath(); g.arc(36, 24, 12, 1.9, 4.4); g.stroke(); },
  pistol: (g) => gunShape(g, 22, 0, 6, 6),
  revolver: (g) => { gunShape(g, 24, 0, 0, 10, '#6a6e74', '#6a4a2c'); C(g, '#4a4e54', 18, 27, 5); },
  shotgun: (g) => gunShape(g, 26, 1, 0, 14, '#3a3c40', '#7a5634'),
  pumpsg: (g) => { gunShape(g, 26, 1, 0, 14, '#2a2c30', '#3a2a20'); R(g, '#5a3a20', 30, 30, 10, 4); },
  smg: (g) => gunShape(g, 24, 1, 12, 6, '#2e3034'),
  rifle: (g) => gunShape(g, 30, 1, 12, 10, '#3a3a34', '#6a4a2c'),
  hunting: (g) => gunShape(g, 30, 1, 0, 12, '#4a4e54', '#7a5634', true),
  sniper: (g) => gunShape(g, 30, 1, 6, 14, '#2a2c30', '#3a3a34', true),
  lmg: (g) => { gunShape(g, 32, 1, 0, 10, '#2a2c30'); R(g, '#4a4a3a', 22, 30, 10, 10); },
  arrow: (g) => { L(g, 2, '#8a6038', [8, 40, 38, 10]); g.fillStyle = '#8a8a86'; g.beginPath(); g.moveTo(38, 4); g.lineTo(44, 4); g.lineTo(42, 12); g.fill(); L(g, 3, '#d8d0c0', [8, 40, 12, 36]); },
  bolt: (g) => { L(g, 3, '#6a6e74', [8, 40, 40, 8]); L(g, 4, '#c83a2a', [8, 40, 12, 36]); },
  b9: (g) => { for (let i = 0; i < 3; i++) { R(g, '#c8a040', 12 + i * 9, 22, 7, 16); C(g, '#8a7a5a', 15.5 + i * 9, 22, 3.5); } },
  b44: (g) => { for (let i = 0; i < 3; i++) { R(g, '#c8a040', 12 + i * 9, 20, 7, 18); C(g, '#7a6a5a', 15.5 + i * 9, 20, 3.5); } },
  shell: (g) => { for (let i = 0; i < 3; i++) { R(g, '#c83a2a', 10 + i * 10, 14, 8, 20); R(g, '#c8a040', 10 + i * 10, 32, 8, 6); } },
  b762: (g) => { for (let i = 0; i < 3; i++) { R(g, '#c8a040', 12 + i * 9, 18, 6, 22); g.fillStyle = '#8a7a5a'; g.beginPath(); g.moveTo(12 + i * 9, 18); g.lineTo(15 + i * 9, 8); g.lineTo(18 + i * 9, 18); g.fill(); } },
  molotov: (g) => { g.fillStyle = 'rgba(160,200,140,.7)'; g.fillRect(16, 18, 16, 24); R(g, '#c8b080', 20, 8, 8, 12); C(g, '#ff9a30', 24, 7, 4); },
  pipebomb: (g) => { R(g, '#6a6e74', 12, 16, 24, 18); R(g, '#4a4e54', 10, 14, 4, 22); R(g, '#4a4e54', 34, 14, 4, 22); L(g, 1.5, '#c8a050', [36, 16, 42, 8]); },
  book: (g) => { R(g, '#5a2a20', 10, 10, 28, 30); R(g, '#e8e0c8', 34, 12, 4, 26); R(g, '#c8a050', 14, 16, 16, 3); },
  torch: (g) => flat(g, 'torch'), frame: (g) => flat(g, 'frame'), ladder: (g) => flat(g, 'ladder'), spikes: (g) => flat(g, 'spike_w'), ispikes: (g) => flat(g, 'spike_i'), barbed: (g) => flat(g, 'barbed'), campfire: (g) => flat(g, 'campfire'),
  stoneblk: (g) => cube(g, 'stone'), sandbag: (g) => cube(g, 'sandbag'), door: (g) => flat(g, 'door'), irondoor: (g) => flat(g, 'irondoor'),
  bench: (g) => cube(g, 'bench_top', 'bench_side'), forge: (g) => cube(g, 'forge_top', 'forge_side'), chest: (g) => cube(g, 'chest_top', 'chest_side'), bedroll: (g) => flat(g, 'bedroll'),
};
export function icon(id) {
  if (cache[id]) return cache[id];
  const d = IT[id]; const f = draw[d ? d.ic : id] || draw[id];
  const c = P((g) => { if (f) f(g); else { g.fillStyle = '#5a4a3a'; g.fillRect(6, 6, 36, 36); g.fillStyle = '#e9e2d4'; g.font = '700 26px sans-serif'; g.textAlign = 'center'; g.fillText((d ? d.n : '?')[0], 24, 34); } });
  cache[id] = c; return c;
}
export function iconInto(el, id) { const src = icon(id); const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').drawImage(src, 0, 0); el.appendChild(c); return c; }
