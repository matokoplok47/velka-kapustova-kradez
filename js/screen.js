// Veľkosť plochy, otáčanie telefónu a hra naležato aj tam, kde prehliadač nedovolí celú obrazovku
import { G } from './core.js';
const D = document.documentElement; let rot = false, lw = 0, lh = 0, cb = [];
try { rot = localStorage.getItem('kapusta_rot') == 1; } catch { }
G.W = innerWidth; G.H = innerHeight;
export const onSize = f => cb.push(f);
export function fit(force) { // volá sa pri každej snímke, takže nezmešká ani neskoré otočenie na iPhone
  const w = D.clientWidth || innerWidth, h = innerHeight || D.clientHeight; if (!force && w == lw && h == lh || !w || !h) return; lw = w; lh = h; const r = G.rot = rot && h > w;
  G.W = r ? h : w; G.H = r ? w : h; const s = D.style, c = D.classList; s.setProperty('--vw', G.W / 100 + 'px'); s.setProperty('--vh', G.H / 100 + 'px'); s.setProperty('--vm', Math.min(G.W, G.H) / 100 + 'px');
  c.toggle('rot', r); c.toggle('port', G.H > G.W); c.toggle('low', G.H <= 460); c.toggle('nar', G.W <= 700); c.toggle('sma', G.W <= 900 || G.H <= 520); scrollTo(0, 0); cb.forEach(f => f());
}
// bod dotyku v súradniciach hry (naležato je celá hra otočená o 90°)
export const pt = t => G.rot ? [t.clientY, lw - t.clientX] : [t.clientX, t.clientY];
export const inEl = (el, t) => { const r = el.getBoundingClientRect(); return G.rot ? [(t.clientY - r.top) / r.height, (r.right - t.clientX) / r.width] : [(t.clientX - r.left) / r.width, (t.clientY - r.top) / r.height]; };
const setRot = v => { rot = v; try { localStorage.setItem('kapusta_rot', v ? 1 : 0); } catch { } fit(true); };
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
export async function big() {
  const can = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (fsEl()) { setRot(false); try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { } return; }
  if (rot && G.rot) return setRot(false);
  const up = innerHeight > innerWidth; if (G.touch && up) { setRot(true); G.toast?.('Otoč telefón naležato. Rovnaké tlačidlo hru vráti.'); } else if (!can) G.toast?.('Viac miesta: otvor hru v prehliadači, Zdieľať, Pridať na plochu.');
  if (can) { try { await (D.requestFullscreen || D.webkitRequestFullscreen).call(D); } catch { } try { await screen.orientation.lock('landscape'); } catch { } fit(true); }
}
for (const e of ['resize', 'orientationchange']) addEventListener(e, () => { fit(); [120, 400, 900].forEach(t => setTimeout(fit, t)); }); visualViewport?.addEventListener('resize', () => fit());
// stránka sa nesmie priblížiť dvoma prstami ani dvojitým ťuknutím, inak by hra ostala rozhodená
for (const e of ['gesturestart', 'gesturechange']) document.addEventListener(e, q => q.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }); let lt = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (n - lt < 320 && !e.target.closest?.('button,input,textarea,a,label')) e.preventDefault(); lt = n; }, { passive: false });
fit(true);
