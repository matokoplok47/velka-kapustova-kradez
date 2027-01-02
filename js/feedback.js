// Nastavenia ovládania, celá obrazovka a zber nápadov a chýb
import { G, U } from './core.js';
import { big } from './screen.js';
import { cur, STYLES } from './styles.js';
const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
export const VERSION = '3.3', REPO = 'matokoplok47/velka-kapustova-kradez';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };

/* ---------- nastavenia ---------- */
G.set = Object.assign({ sens: 1, size: 1, auto: 1, help: 1, fx: 1, fxe: 0, dab: 1 }, load('kapusta_set', {}));
function initSet() {
  const S = [['sens', 'Citlivosť kamery', .4, 2.2, .1], ['size', 'Veľkosť tlačidiel', .8, 1.35, .05]], T = [['auto', 'Kamera sa otáča sama za tebou'], ['help', 'Pomoc pri mierení a úderoch'], ['fx', 'Štýlové misie menia grafiku'], ['fxe', 'Filtre pri udalostiach, opitosti a hľadaní'], ['dab', 'Dabing v nárečí (hlas z tvojho zariadenia)']], ap = () => { document.documentElement.style.setProperty('--bs', G.set.size); save('kapusta_set', G.set); };
  $('setL').replaceChildren(...S.map(([k, n, a, b, s]) => { const l = el('label', 'rng'), i = el('input'), o = el('b', '', Math.round(G.set[k] * 100) + ' %'); Object.assign(i, { type: 'range', min: a, max: b, step: s, value: G.set[k] }); i.oninput = () => { G.set[k] = +i.value; o.textContent = Math.round(i.value * 100) + ' %'; ap(); }; l.append(el('span', '', n), o, i); return l; }), ...T.map(([k, n]) => { const l = el('label', 'chk'), i = el('input'); i.type = 'checkbox'; i.checked = !!G.set[k]; i.onchange = () => { G.set[k] = i.checked ? 1 : 0; ap(); }; l.append(i, el('span', '', n)); return l; })); ap();
  document.querySelectorAll('.setB').forEach(b => b.onclick = () => $('set').className = 'on'); $('setX').onclick = () => $('set').className = '';
  document.querySelectorAll('.fsB').forEach(b => b.onclick = () => big());
  const ios = /iPhone|iPad|Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1, solo = navigator.standalone || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches; if (ios && !solo && self === top) $('pwa').className = 'on';
}

/* ---------- nápady a chyby ---------- */
const errs = []; addEventListener('error', e => { errs.push(`${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}`); if (errs.length > 5) errs.shift(); }); addEventListener('unhandledrejection', e => { errs.push('promise: ' + (e.reason?.message || e.reason)); if (errs.length > 5) errs.shift(); });
let list = load('kapusta_napady', []), kind = 'napad', db = null, snap = null; const KN = { napad: 'Nápad', bug: 'Bug', miesto: 'Miesto nesedí' };
const info = () => { const P = G.player, r = n => Math.round(n * 10) / 10; return { v: VERSION, x: r(P.x), z: r(P.z), y: r(P.y), yaw: r(G.cam.yaw), cas: r(G.time || 0), miestnost: G.room ? 'interiér' : '', styl: cur().id, kvalita: G.q, mierka: G.scale || 1, fps: Math.round(G.fps?.() || 0), misia: G.run?.d.id || '', auto: P.veh?.type || '', okno: `${innerWidth}x${innerHeight}${G.rot ? ' otočené' : ''}@${devicePixelRatio}`, dotyk: !!G.touch, ua: navigator.userAgent.slice(0, 160), chyby: errs.slice() }; };
const line = q => `[${KN[q.k]}] ${q.t}\n  ${new Date(q.at).toLocaleString('sk')}, x ${q.i.x}, z ${q.i.z}, štýl ${q.i.styl}, grafika ${q.i.kvalita}, ${q.i.fps} fps, ${q.i.okno}${q.i.misia ? ', misia ' + q.i.misia : ''}${q.i.chyby.length ? '\n  chyby: ' + q.i.chyby.join(' | ') : ''}`;
const gh = q => `https://github.com/${REPO}/issues/new?labels=${q.k == 'napad' ? 'enhancement' : 'bug'}&title=${encodeURIComponent(`${KN[q.k]}: ${q.t.slice(0, 70)}`)}&body=${encodeURIComponent(line(q))}`;
async function push(q) { if (!db || q.db) return; try { await db.doc('napady/' + q.id).set({ k: q.k, t: q.t, at: q.at, i: q.i, done: false }); q.db = 1; save('kapusta_napady', list); paint(); } catch (e) { console.warn('zápis nápadu', e?.message); } }
function paint() {
  $('fbL').replaceChildren(...(list.length ? list.slice().reverse().map(q => { const d = el('div', 'it'), s = el('span', '', q.t), n = el('small', '', `${KN[q.k]}, ${new Date(q.at).toLocaleDateString('sk')}${q.db ? ', uložené v cloude' : ', uložené v tomto zariadení'}`), a = el('a', '', 'Na GitHub'), b = el('button', 'ghost', 'Zmazať'); s.append(n); a.href = gh(q); a.target = '_blank'; a.rel = 'noopener'; b.onclick = async () => { list = list.filter(w => w != q); save('kapusta_napady', list); if (q.db && db) try { await db.doc('napady/' + q.id).delete(); } catch { } paint(); }; const c = el('span', 'acts'); c.append(a, b); d.append(s, c); return d; }) : [el('p', '', 'Zatiaľ nič. Prvý nápad býva najhorší, tak ho rýchlo napíš.')]));
  $('fbC').style.display = list.length ? '' : 'none'; document.querySelectorAll('#fbK button').forEach(b => b.className = b.dataset.k == kind ? 'sel' : ''); $('fbT').placeholder = { napad: 'Čo by v hre nemalo chýbať?', bug: 'Čo sa stalo a čo si práve robil?', miesto: 'Čo na tomto mieste v skutočnosti vyzerá inak?' }[kind];
}
G.feedback = o => { if (o) { snap = info(); G.fbP = G.paused; G.paused = true; document.exitPointerLock?.(); $('fb').className = 'on'; $('fbI').textContent = `Priloží sa aj miesto na mape, štýl, grafika a zariadenie (${snap.okno}, ${snap.fps} fps). Nič osobné.`; paint(); } else { $('fb').className = ''; G.paused = G.fbP || false; if (!G.paused) G.relock(); } };
export function initFeedback() {
  initSet(); document.querySelectorAll('.fbB').forEach(b => b.onclick = () => G.feedback(true)); $('fbX').onclick = () => G.feedback(false); document.querySelectorAll('#fbK button').forEach(b => b.onclick = () => { kind = b.dataset.k; paint(); });
  $('fbS').onclick = () => { const t = $('fbT').value.trim().slice(0, 1500); if (!t) { $('fbT').focus(); return; } const q = { id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), k: kind, t, at: Date.now(), i: snap || info() }; list.push(q); save('kapusta_napady', list); $('fbT').value = ''; paint(); push(q); $('fbM').textContent = 'Uložené. Ďakujem, ogar.'; setTimeout(() => $('fbM').textContent = '', 3500); };
  $('fbC').onclick = async () => { const t = list.map(line).join('\n\n'); try { await navigator.clipboard.writeText(t); $('fbM').textContent = 'Skopírované do schránky.'; } catch { const a = $('fbT'); a.value = t; a.select(); $('fbM').textContent = 'Označené, skopíruj ručne.'; } };
  $('fbT').addEventListener('keydown', e => e.stopPropagation()); $('fbT').addEventListener('keyup', e => e.stopPropagation()); addEventListener('keydown', e => { if (e.code == 'KeyN' && !e.repeat && !G.menu && !$('fb').className && !G.choice) { e.preventDefault(); G.feedback(true); } });
  if (window.claude?.use) window.claude.use('db').then(d => { db = d; if (d) list.filter(q => !q.db).forEach(push); }).catch(() => { });
}
