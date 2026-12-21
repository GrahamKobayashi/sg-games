// プレイヤーの体と移動
import { P, G, perk } from './state.js';
import { solidAt, get, W, H } from './world.js';
import { B, BL } from './defs.js';
import { IN, down, press } from './input.js';
import { clamp } from './util.js';
export const PR = .3; // 体の半径
export const ph = () => P.crouch ? 1.3 : 1.75;
export const eyeH = () => P.crouch ? 1.15 : 1.6;
function collides(x, y, z, h) {
  const x0 = Math.floor(x - PR), x1 = Math.floor(x + PR), z0 = Math.floor(z - PR), z1 = Math.floor(z + PR), y0 = Math.floor(y), y1 = Math.floor(y + h - .001);
  for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (solidAt(xx, yy, zz)) return true;
  return false;
}
export function bodyHits(x, y, z, r, h) { // 指定の体がブロックに重なるか (建築の判定)
  const x0 = Math.floor(x - r), x1 = Math.floor(x + r), z0 = Math.floor(z - r), z1 = Math.floor(z + r), y0 = Math.floor(y), y1 = Math.floor(y + h - .001);
  for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (solidAt(xx, yy, zz)) return true; return false;
}
function inBlock(id) { const x = Math.floor(P.x), z = Math.floor(P.z); return get(x, Math.floor(P.y + .1), z) === id || get(x, Math.floor(P.y + 1), z) === id; }
export function updatePlayer(dt) {
  if (P.dead) return;
  // 視点
  const sens = (G.sens || 1) * .0022 * (G.aimZoom || 1);
  P.yaw -= (IN.mdx + IN.tlook.x * .6) * sens; P.pitch -= (IN.mdy + IN.tlook.y * .6) * sens * (G.invY ? -1 : 1);
  P.pitch = clamp(P.pitch, -1.55, 1.55);
  // 入力
  let fx = 0, fz = 0;
  if (!G.uiOpen) { if (down('KeyW')) fz -= 1; if (down('KeyS')) fz += 1; if (down('KeyA')) fx -= 1; if (down('KeyD')) fx += 1; fx += IN.tx; fz += IN.tz; }
  const ml = Math.hypot(fx, fz); if (ml > 1) { fx /= ml; fz /= ml; }
  const wantCrouch = !G.uiOpen && (down('KeyC') || down('ControlLeft'));
  if (wantCrouch) P.crouch = true; else if (P.crouch && !collides(P.x, P.y, P.z, 1.75)) P.crouch = false;
  P.sprint = !G.uiOpen && (down('ShiftLeft') || down('ShiftRight') || G.touchRun) && fz < -.3 && !P.crouch && P.st > 1 && !G.aim;
  P.ladder = inBlock(B.ladder); P.water = inBlock(B.water);
  const enc = G.overload ? .6 : 1;
  let sp = (P.crouch ? 1.7 : P.sprint ? 6.4 : 4.1) * enc * (G.aim ? .6 : 1) * (P.sick > 0 ? .9 : 1);
  if (P.water) sp *= .55; if (P.st <= 0) sp *= .8;
  if (G.slowT > 0) sp *= .45;
  const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
  const wx = (fx * c + fz * s) * sp, wz = (-fx * s + fz * c) * sp;
  const acc = P.ground ? 14 : P.water || P.ladder ? 6 : 2.2;
  P.vx += (wx - P.vx) * Math.min(1, acc * dt); P.vz += (wz - P.vz) * Math.min(1, acc * dt);
  // 跳ぶ・登る・泳ぐ
  const jump = !G.uiOpen && (down('Space'));
  if (P.ladder) { P.vy = 0; if (fz < -.2 || jump) P.vy = 3.2; else if (fz > .2 || P.crouch) P.vy = -3; }
  else if (P.water) { P.vy -= 9 * dt; P.vy = Math.max(P.vy, -3); if (jump) P.vy = Math.min(P.vy + 22 * dt, 3.2); }
  else { P.vy -= 24 * dt; if (jump && P.ground && P.st >= 4) { P.vy = 7.6; P.st -= 4; P.ground = false; G.sfx && G.sfx('jump'); } }
  P.vy = Math.max(P.vy, -40);
  // 動かす(軸ごと)
  const h = ph(); const preVy = P.vy;
  let nx = P.x + P.vx * dt; if (!collides(nx, P.y, P.z, h)) P.x = nx; else P.vx = 0;
  let nz = P.z + P.vz * dt; if (!collides(P.x, P.y, nz, h)) P.z = nz; else P.vz = 0;
  // しゃがみ中は縁から落ちない
  let ny = P.y + P.vy * dt; P.ground = false;
  if (!collides(P.x, ny, P.z, h)) P.y = ny; else { if (P.vy < 0) { P.y = Math.floor(ny) + 1; P.ground = true; if (P.y > ny + 1.01) P.y = Math.ceil(ny); } else P.y = Math.ceil(ny + h) - h - .001; if (P.vy < 0 && preVy < -11 && !P.water) { const d = (-preVy - 11) * 7; G.hurt && G.hurt(d, 'fall'); } P.vy = 0; }
  if (P.ground === false && P.vy <= 0 && collides(P.x, P.y - .05, P.z, h)) P.ground = true;
  P.x = clamp(P.x, 1.5, W - 1.5); P.z = clamp(P.z, 1.5, W - 1.5); if (P.y < 1) { P.y = 60; P.vy = 0; }
  // 持久
  const moving = Math.hypot(P.vx, P.vz) > .5;
  if (P.sprint && moving) P.st -= 9 * dt * (1 - perk('tough') * .05); else P.st += (P.ground ? 14 : 6) * dt * (P.drink > 10 ? 1 : .4);
  P.st = clamp(P.st, 0, P.maxSt);
  if (moving && P.ground) { P.bob += dt * sp * 1.7; const step = Math.floor(P.bob / Math.PI); if (step !== P._step) { P._step = step; G.sfx && G.sfx('step', null, { soft: P.crouch, mat: BL[get(Math.floor(P.x), Math.floor(P.y - .5), Math.floor(P.z))].mat }); } }
  // 杭と有刺鉄線
  const fb = get(Math.floor(P.x), Math.floor(P.y + .1), Math.floor(P.z)); if (BL[fb].trap) { G.hurt && G.hurt(BL[fb].trap * .25 * dt * 4, 'spike'); G.slowT = .3; }
  if (G.slowT > 0) G.slowT -= dt;
}
export function moveCamera(cam) {
  const bob = P.ground && Math.hypot(P.vx, P.vz) > .5 ? Math.sin(P.bob * 2) * .04 : 0;
  cam.position.set(P.x, P.y + eyeH() + bob, P.z);
  cam.rotation.order = 'YXZ'; cam.rotation.set(P.pitch + (G.recoil || 0), P.yaw, 0);
}
export function lookDir() { const cp = Math.cos(P.pitch), s = Math.sin(P.yaw), c = Math.cos(P.yaw); return { x: -s * cp, y: Math.sin(P.pitch), z: -c * cp }; }
export function eye() { return { x: P.x, y: P.y + eyeH(), z: P.z }; }
