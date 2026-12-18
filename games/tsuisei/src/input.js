// 入力: キーボード・マウス(ポインタロック)・タッチ
export const IN = {
  keys: {}, pressed: {}, mdx: 0, mdy: 0, m0: false, m1: false, m0p: false, m1p: false, locked: false,
  sens: 1, invert: false, autoSprint: true, touch: false,
  // 仮想入力(タッチ・ボット)
  vx: 0, vz: 0, bot: null,
};
const BIND = { fwd: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', sprint: 'ControlLeft', util: 'ShiftLeft', spec: 'KeyR', equip: 'KeyQ', use: 'KeyE', map: 'Tab', ping: 'KeyF' };
export function initInput(canvas, onLockChange) {
  addEventListener('keydown', e => {
    if (e.repeat) return;
    IN.keys[e.code] = true; IN.pressed[e.code] = true;
    if (['Space', 'Tab', 'ControlLeft', 'KeyQ', 'KeyR'].includes(e.code) && IN.locked) e.preventDefault();
  });
  addEventListener('keyup', e => { IN.keys[e.code] = false; });
  addEventListener('blur', () => { IN.keys = {}; IN.m0 = IN.m1 = false; });
  canvas.addEventListener('mousedown', e => {
    if (!IN.locked && !IN.touch) { lock(canvas); }
    if (e.button === 0) { IN.m0 = true; IN.m0p = true; }
    if (e.button === 2) { IN.m1 = true; IN.m1p = true; }
  });
  addEventListener('mouseup', e => { if (e.button === 0) IN.m0 = false; if (e.button === 2) IN.m1 = false; });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => { if (IN.locked) { IN.mdx += e.movementX; IN.mdy += e.movementY; } });
  document.addEventListener('pointerlockchange', () => { IN.locked = document.pointerLockElement === canvas; onLockChange && onLockChange(IN.locked); });
}
export function lock(canvas) { try { const p = canvas.requestPointerLock({ unadjustedMovement: true }); if (p && p.catch) p.catch(() => { try { canvas.requestPointerLock(); } catch (e) { } }); } catch (e) { try { canvas.requestPointerLock(); } catch (e2) { } } }
export function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
export const key = (k) => !!IN.keys[BIND[k] || k] || (k === 'sprint' && !!IN.keys.ControlRight) || (k === 'util' && !!IN.keys.ShiftRight);
export const press = (k) => { const c = BIND[k] || k; if (IN.pressed[c]) { IN.pressed[c] = false; return true; } return false; };
export function endFrame() { IN.pressed = {}; IN.mdx = 0; IN.mdy = 0; IN.m0p = false; IN.m1p = false; }
export function moveVec() {
  if (IN.bot) return [IN.bot.mx || 0, IN.bot.mz || 0];
  let x = 0, z = 0;
  if (key('fwd')) z += 1; if (key('back')) z -= 1; if (key('left')) x -= 1; if (key('right')) x += 1;
  x += IN.vx; z += IN.vz;
  const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
  return [x, z];
}
