// スマホ: 左で移動、右で視点、ボタンで技
import { IN } from './input.js';
import { G } from './state.js';
export function initTouch() {
  const root = document.getElementById('touch');
  root.innerHTML = '<div id="stick"><i></i></div>';
  const stick = root.querySelector('#stick'), knob = stick.firstElementChild;
  const B = [['vfire', '射', 'right:24px;bottom:110px;width:84px;height:84px;font-size:28px'], ['valt', '副', 'right:118px;bottom:70px;width:62px;height:62px'], ['vutil', '移', 'right:120px;bottom:146px;width:58px;height:58px'], ['vspec', '必', 'right:44px;bottom:206px;width:58px;height:58px'], ['vjump', '跳', 'right:30px;bottom:24px;width:70px;height:70px'], ['vequip', '装', 'right:190px;bottom:22px;width:52px;height:52px'], ['vuse', '調', 'right:200px;bottom:110px;width:56px;height:56px']];
  for (const [k, t, st] of B) {
    const b = document.createElement('div'); b.className = 'tb'; b.textContent = t; b.style.cssText = st; b.dataset.k = k; root.appendChild(b);
    b.addEventListener('touchstart', e => { e.preventDefault(); IN[k] = true; b.style.background = 'rgba(255,176,64,.5)'; }, { passive: false });
    const up = e => { e.preventDefault(); IN[k] = false; b.style.background = ''; };
    b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false });
  }
  let sid = null, sx = 0, sy = 0, lid = null, lx = 0, ly = 0;
  stick.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; sid = t.identifier; const r = stick.getBoundingClientRect(); sx = r.left + r.width / 2; sy = r.top + r.height / 2; move(t); }, { passive: false });
  function move(t) { let dx = (t.clientX - sx) / 55, dy = (t.clientY - sy) / 55; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } IN.vx = dx; IN.vz = -dy; knob.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; }
  // 画面の右半分(ボタン以外)で視点
  const cv = document.getElementById('c');
  addEventListener('touchstart', e => { for (const t of e.changedTouches) { if (t.target === cv && t.clientX > innerWidth * .35 && lid === null) { lid = t.identifier; lx = t.clientX; ly = t.clientY; } } }, { passive: true });
  addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === sid) move(t);
      if (t.identifier === lid) { IN.tdx = (IN.tdx || 0) + (t.clientX - lx); IN.tdy = (IN.tdy || 0) + (t.clientY - ly); lx = t.clientX; ly = t.clientY; }
    }
  }, { passive: true });
  addEventListener('touchend', e => { for (const t of e.changedTouches) { if (t.identifier === sid) { sid = null; IN.vx = IN.vz = 0; knob.style.transform = ''; } if (t.identifier === lid) lid = null; } }, { passive: true });
}
export function showTouch(on) { document.getElementById('touch').classList.toggle('hide', !on); }
