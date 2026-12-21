// 構造: 地面につながらない塊は崩れる
import { BL, B } from './defs.js';
import { WD, W, H, get, set, idx, inside } from './world.js';
const grounding = (id, y) => { if (y <= 1) return true; const b = BL[id]; return b.nat && !b.tree && b.solid && id !== B.boulder; };
const carries = (id) => id && id !== B.water && BL[id].shape !== 'cross' && BL[id].shape !== 'leaves';
const N6 = [[0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]];
// (x,y,z) が消えた後に、周りの塊を調べる。崩れた位置の配列を返す
export function checkCollapse(x, y, z, limit = 2500) {
  const fallen = [];
  const seen = new Set();
  for (const [dx, dy, dz] of N6) {
    const sx = x + dx, sy = y + dy, sz = z + dz; if (!inside(sx, sy, sz)) continue;
    const si = idx(sx, sy, sz); if (seen.has(si)) continue;
    const id = get(sx, sy, sz); if (!carries(id) || grounding(id, sy)) continue;
    // 深さ優先 (下を先に)
    const stack = [si], comp = [si], vis = new Set([si]); let grounded = false;
    while (stack.length) {
      const i = stack.pop(); const cx = i % W, cz = ((i / W) | 0) % W, cy = (i / (W * W)) | 0;
      for (let k = 5; k >= 0; k--) { // 逆順に積むので下(k=0)が先に出る
        const nx = cx + N6[k][0], ny = cy + N6[k][1], nz = cz + N6[k][2]; if (!inside(nx, ny, nz)) { grounded = true; break; }
        const j = idx(nx, ny, nz); if (vis.has(j)) continue; const nid = WD.b[j]; if (!carries(nid)) continue;
        if (grounding(nid, ny)) { grounded = true; break; }
        vis.add(j); stack.push(j); comp.push(j);
      }
      if (grounded || comp.length > limit) { grounded = true; break; }
    }
    for (const i of vis) seen.add(i);
    if (!grounded) for (const i of comp) { const cx = i % W, cz = ((i / W) | 0) % W, cy = (i / (W * W)) | 0; fallen.push([cx, cy, cz, WD.b[i]]); }
  }
  for (const [fx, fy, fz] of fallen) set(fx, fy, fz, 0);
  // 倒れた木の葉も落とす
  const logs = fallen.filter((f) => BL[f[3]].tree);
  if (logs.length) { const done = new Set(); for (const [fx, fy, fz] of logs) for (let dy = -1; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const lx = fx + dx, ly = fy + dy, lz = fz + dz; const lid = get(lx, ly, lz); if (lid && BL[lid].shape === 'leaves') { const k = idx(lx, ly, lz); if (done.has(k)) continue; done.add(k); fallen.push([lx, ly, lz, lid]); set(lx, ly, lz, 0); } } }
  return fallen;
}
