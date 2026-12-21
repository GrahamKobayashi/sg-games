// 入力: キーボード・マウス・タッチ
import { G } from './state.js';
export const IN = { keys: {}, pressed: {}, mdx: 0, mdy: 0, lmb: false, rmb: false, lmbP: false, rmbP: false, wheel: 0, locked: false, mx: 0, my: 0, tx: 0, tz: 0, tlook: { x: 0, y: 0 } };
const canvas = () => document.getElementById('c');
export function initInput() {
  addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; const k = e.code; if (!IN.keys[k]) IN.pressed[k] = true; IN.keys[k] = true; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'F1', 'KeyF'].includes(k) || (e.ctrlKey && k === 'KeyS')) e.preventDefault(); });
  addEventListener('keyup', (e) => { IN.keys[e.code] = false; });
  addEventListener('blur', () => { IN.keys = {}; IN.lmb = IN.rmb = false; });
  addEventListener('mousemove', (e) => { if (IN.locked || G.noLock) { IN.mdx += e.movementX || 0; IN.mdy += e.movementY || 0; } IN.mx = e.clientX; IN.my = e.clientY; });
  addEventListener('mousedown', (e) => { if (!IN.locked && !G.noLock) return; if (e.button === 0) { IN.lmb = true; IN.lmbP = true; } if (e.button === 2) { IN.rmb = true; IN.rmbP = true; } });
  addEventListener('mouseup', (e) => { if (e.button === 0) IN.lmb = false; if (e.button === 2) IN.rmb = false; });
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('wheel', (e) => { if (IN.locked) IN.wheel += Math.sign(e.deltaY); }, { passive: true });
  document.addEventListener('pointerlockchange', () => { IN.locked = document.pointerLockElement === canvas(); if (!IN.locked && G.onUnlock) G.onUnlock(); });
}
export function lock() { if (G.touch || G.noLock) return; const c = canvas(); try { const p = c.requestPointerLock({ unadjustedMovement: true }); if (p && p.catch) p.catch(() => { try { c.requestPointerLock(); } catch (e) { } }); } catch (e) { try { c.requestPointerLock(); } catch (e2) { } } }
export function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
export function endFrame() { IN.pressed = {}; IN.mdx = IN.mdy = 0; IN.lmbP = IN.rmbP = false; IN.wheel = 0; IN.tlook.x = IN.tlook.y = 0; }
export const press = (k) => !!IN.pressed[k];
export const down = (k) => !!IN.keys[k];
// ---- タッチ ----
export function initTouch() {
  const root = document.getElementById('touch'); root.classList.remove('hide');
  const stick = document.getElementById('stick'), knob = document.getElementById('knob');
  let sid = null, sx = 0, sy = 0, lid = null, lx = 0, ly = 0;
  const view = document.getElementById('view');
  view.addEventListener('touchstart', (e) => { for (const t of e.changedTouches) { if (t.clientX < innerWidth * .4 && sid === null) { sid = t.identifier; sx = t.clientX; sy = t.clientY; stick.style.left = (sx - 60) + 'px'; stick.style.top = (sy - 60) + 'px'; stick.classList.add('on'); } else if (lid === null) { lid = t.identifier; lx = t.clientX; ly = t.clientY; } } e.preventDefault(); }, { passive: false });
  view.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { if (t.identifier === sid) { let dx = t.clientX - sx, dy = t.clientY - sy; const d = Math.hypot(dx, dy), m = 50; if (d > m) { dx *= m / d; dy *= m / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; IN.tx = dx / m; IN.tz = dy / m; } else if (t.identifier === lid) { IN.tlook.x += (t.clientX - lx) * 2.2; IN.tlook.y += (t.clientY - ly) * 2.2; lx = t.clientX; ly = t.clientY; } } e.preventDefault(); }, { passive: false });
  const end = (e) => { for (const t of e.changedTouches) { if (t.identifier === sid) { sid = null; IN.tx = IN.tz = 0; knob.style.transform = ''; stick.classList.remove('on'); } else if (t.identifier === lid) lid = null; } };
  view.addEventListener('touchend', end); view.addEventListener('touchcancel', end);
  // ボタン: data-k にキー名 / data-m にマウス
  for (const b of root.querySelectorAll('[data-k],[data-m]')) {
    const k = b.dataset.k, m = b.dataset.m;
    b.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('on'); if (k) { if (!IN.keys[k]) IN.pressed[k] = true; IN.keys[k] = true; } if (m === 'l') { IN.lmb = true; IN.lmbP = true; } if (m === 'r') { IN.rmb = true; IN.rmbP = true; } }, { passive: false });
    const up = (e) => { e.preventDefault(); b.classList.remove('on'); if (k) IN.keys[k] = false; if (m === 'l') IN.lmb = false; if (m === 'r') IN.rmb = false; };
    b.addEventListener('touchend', up); b.addEventListener('touchcancel', up);
  }
}
