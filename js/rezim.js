// Denný režim: ľudia vstávajú, chodia do roboty, do Tesca, večer do Lapeka a v nedeľu do kostola
import { G, dist2, angDiff, clamp, rr, R, pick } from './core.js';
import { hAt, ROADS } from './world.js';
import { K, at, fr } from './layout.js';
import { ROOMS, inRoom, route } from './places.js';
import { Actor } from './actors.js';
import { TOWN, SEATS } from './mesta.js';
export const DNI = ['Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota', 'Nedeľa']; export const den = () => (G.x.day || 0) % 7;
const W = { komad: fr('komad', -6.5, 17), skola: at('skola', 22, 14), urad: fr('radnica', -5, 11), tesco: fr('obchod', -3, 13), pila: at('pila', 8, 12), farma: at('farma', 4, 6), stanica: K(905, 1885), ihrisko: at('ihrisko', 26, 4), namestie: at('cen', -3, 5), policia: at('policia', 0, 9) };
// meno, domov (px v Krásne), robota, vzhľad, krčma 0..1, kostol
const O = [
  ['Štefan zo 4. bytovky', [905, 790], 'komad', { shirt: '#1f5fa8', pants: '#1f3a5c', hat: 'siltovka', hatC: '#1f5fa8', mustache: 1, belly: 1.3 }, 1, 0], ['Teta Hela', [960, 640], 'tesco', { shirt: '#7a5a8a', skirt: '#3b3f46', hat: 'satka', hatC: '#e0a030', belly: 1.2 }, 0, 1],
  ['Milan modrá bunda', [690, 1080], 'komad', { shirt: '#2f7fd0', sleeve: '#2f7fd0', pants: '#33373b', belly: 1.1 }, 1, 0], ['Učiteľka Soňa', [820, 540], 'skola', { shirt: '#b5522a', skirt: '#4a4238', hair: '#8a4a2a', glasses: 1 }, 0, 1],
  ['Rudo traktorista', [1100, 470], 'farma', { shirt: '#5b6b3a', pants: '#4a4238', hat: 'usianka', belly: 1.35, mustache: 1 }, 1, 1], ['Janka z úradu', [735, 850], 'urad', { shirt: '#c7b2c9', skirt: '#22385c', hair: '#d9b04a' }, 0, 0],
  ['Pišta pilčík', [800, 380], 'pila', { shirt: '#c8281e', pants: '#2f4a66', hat: 'prilba', badge: 1 }, 1, 0], ['Starká Mariša', [790, 1360], 'namestie', { shirt: '#e9e2cf', vest: '#7a1f2b', skirt: '#22385c', hat: 'satka', scale: .92 }, 0, 1],
  ['Výpravca Cyril', [890, 1690], 'stanica', { shirt: '#26324e', sleeve: '#26324e', pants: '#26324e', hat: 'siltovka', hatC: '#c8281e' }, .6, 0], ['Tréner Vlado', [680, 1230], 'ihrisko', { shirt: '#2f7f4a', pants: '#26324e', hair: '#777' }, .9, 0],
  ['Zdeno od susedov', [860, 1460], 'tesco', { shirt: '#c79a3b', pants: '#3b3f46', mustache: 1, belly: 1.4 }, 1, 1], ['Krista a jej káva', [1010, 860], 'namestie', { shirt: '#f2a7c0', skirt: '#3b3f46', hair: '#4b3526', glasses: 1 }, .3, 0]
];
const LINE = { robota: ['Do roboty musím, linka nečaká.', 'Ranná. Zas.', 'Dneska nadčas, zajtra maródka.', 'Šak idem, idem.'], krcma: ['Na jedno. Najviac na šesť.', 'Imro už čapuje!', 'Žene som povedal, že idem na schôdzu.'], kostol: ['Idem do kostola, ty by si mal tiež.', 'Omša o deviatej, kázeň do obeda.'], tesco: ['V Tescu majú akciu na masť.', 'Idem po rožky, kým sú.'], domov: ['Domov. Nohy v lavóri a telka.', 'Konečne padla.', 'Čaká ma rezeň.'], zahrada: ['Kapusta mi tento rok stojí.', 'Zase mi tu chodia prasatá.', 'Suseda má lepšie paradajky. Zatiaľ.'], prsi: ['Leje jak z krhly!', 'Aspoň netreba polievať.'], zapas: ['Dneska ich roztrháme! Asi 0:4.', 'Idem na Tatran, nadávať.'] };
export const OB = [];
export function plan(o, h = G.time, d = den()) { // kde má práve byť
  if (h < 5.4 || h > 22.6) return 'domov'; const we = d > 4; if (d == 6 && h > 8.4 && h < 11 && o.church) return 'kostol'; if (d == 5 && h > 13.8 && h < 16.2 && o.pub > .5) return 'zapas'; if (!we && h > 5.8 && h < 14 + (o.i % 3) * .4) return 'robota'; if (h > 17.4 + (o.i % 4) * .4 && h < 21.4 + (o.i % 3) * .4 && o.pub > .5 - (d == 4 ? .3 : 0)) return 'krcma'; if (h > 14 && h < 15.3 + (o.i % 4) * .3) return 'tesco'; return h > 20.4 || G.wx == 'burka' ? 'domov' : 'zahrada';
}
const target = (o, w) => w == 'domov' || w == 'zahrada' ? o.home : w == 'robota' ? o.at || W[o.work] : w == 'tesco' ? W.tesco : w == 'zapas' ? W.ihrisko : ROOMS[w].out, SEAT = { krcma: [[-5, 1.4], [-3.9, .2], [-2.2, 3.5], [-1, 2.2], [1.6, 2.5], [2.8, 1.2], [.3, -2], [1.6, -2], [-3, -2]], kostol: [[-3, 6.6], [3, 6.6], [-4, 4.6], [2.4, 4.6], [-2, 2.6], [4, 2.6]] };
export function initRezim() {
  Object.assign(SEAT, SEATS); TOWN.forEach((q, i) => { const a = new Actor({ x: q[1][0], z: q[1][1], look: q[3], name: q[0], roam: 3 }); const o = { a, i: i + 20, n: q[0], home: q[1], at: q[2], pub: q[4], bar: q[5], church: 0, w: 'zahrada' }; a.ob = o; OB.push(o); });
  const n = G.mobile ? 9 : O.length; O.slice(0, n).forEach((q, i) => { let [x, z] = K(...q[1]), b = null, bd = 1e9; for (const k in ROADS) if (!ROADS[k].hill) for (const r of ROADS[k].pts) { const d = Math.hypot(r.x - x, r.z - z); if (d < bd) { bd = d; b = r; } } const dx = x - b.x, dz = z - b.z, l = Math.hypot(dx, dz) || 1, h = [b.x + dx / l * 5.6, b.z + dz / l * 5.6]; const a = new Actor({ x: h[0], z: h[1], look: q[3], name: q[0], roam: 3 }); const o = { a, i, n: q[0], home: h, work: q[2], pub: q[4], church: q[5], w: 'zahrada' }; a.ob = o; OB.push(o); });
  // ostatní chodci sú v noci doma
  G.night = G.actors.filter(a => !a.beast && !a.fixed && !a.god && !a.ai && !a.ob && !a.hostile && !a.farmer);
}
const put = (a, x, z) => { a.x = x; a.z = z; a.y = hAt(x, z); a.home = { x, z }; a.vx = a.vz = 0; };
function arrive(o) { const a = o.a, w = o.w; o.path = null; a.trasa = null; a.state = 'idle'; a.t = rr(2, 6); if (ROOMS[w]) { const s = SEAT[w][o.i % SEAT[w].length]; put(a, ...inRoom(w, ...s)); a.roam = .6; } else if (w == 'domov') put(a, -9000, -9000 - o.i * 9); else { const [x, z] = target(o, w); a.home = { x, z }; a.roam = w == 'zahrada' ? 3 : 5; } }
let tk = 0, nt = -1; export function stepRezim(dt) {
  if ((tk -= dt) > 0) return; tk = .7; const P = G.player, night = G.time > 22.3 || G.time < 5.3 ? 1 : 0;
  if (night != nt) { for (const a of G.night) if (a.alive && a.state != 'gone' && (Math.hypot(a.x - P.x, a.z - P.z) > 45 || a.spi)) { if (night && !a.spi) { a.spi = a.home; put(a, -9000, -8000); } else if (!night && a.spi) { const h = a.spi; a.spi = 0; put(a, h.x, h.z); } } if (!night || G.night.every(a => a.spi || !a.alive || a.state == 'gone')) nt = night; }
  for (const o of OB) { const a = o.a; if (!a.alive || a.ai || a.hostile || a.state == 'down' || a.state == 'gone' || a.state == 'dance') continue; let w = plan(o); if (o.bar) w = w == 'krcma' ? o.bar : w == 'tesco' ? 'robota' : w == 'zapas' ? 'zahrada' : w;
    if (w != o.w) { const from = a.x > 1400 ? ROOMS[o.w]?.out : a.x < -5000 ? o.home : [a.x, a.z], to = target(o, w); o.w = w; if (a.x > 1400 || a.x < -5000) put(a, from[0], from[1]); const far = Math.hypot(to[0] - P.x, to[1] - P.z) > 110 && dist2(a, P) > 110; if (far || G.room) { put(a, to[0], to[1]); arrive(o); continue; } const r = route({ x: from[0], z: from[1] }, { x: to[0], z: to[1] }); o.path = r.map((q, i) => { const m = r[Math.min(r.length - 1, i + 1)], l = r[Math.max(0, i - 1)], h = Math.atan2(m.x - l.x, m.z - l.z); return i && i < r.length - 1 ? { x: q.x - Math.cos(h) * 4.2, z: q.z + Math.sin(h) * 4.2 } : { x: q.x, z: q.z }; }); o.pi = 1; a.trasa = o.path[1]; a.state = 'cesta'; }
    if (!o.path) continue; let q = o.path[o.pi]; if (!q) { arrive(o); continue; } const dp = dist2(a, P);
    if (dp > 118) { const step = 1.5 * .7 * 4; let d = Math.hypot(q.x - a.x, q.z - a.z); if (d < step) o.pi++; else { a.x += (q.x - a.x) / d * step; a.z += (q.z - a.z) / d * step; a.y = hAt(a.x, a.z); } }
    else { if (Math.hypot(q.x - a.x, q.z - a.z) < 2.2) o.pi++; if (a.state == 'idle') a.state = 'cesta'; o.st = Math.hypot(a.x - (o.lx || 0), a.z - (o.lz || 0)) < .25 ? (o.st || 0) + 1 : 0; o.lx = a.x; o.lz = a.z; if (o.st > 7) { o.st = 0; o.pi++; } }
    a.trasa = o.path[o.pi]; if (o.pi >= o.path.length) { arrive(o); continue; } if (dp < 13 && !(a.bubT > 0) && R() < .07) a.say(R() < .07 && G.nieale ? pick(G.nieale) : pick(LINE[G.wet > .4 && G.wx != 'jasno' && R() < .4 ? 'prsi' : o.bar == w ? 'krcma' : w] || LINE.domov), 3.5); }
}
export const kto = k => OB.filter(o => o.w == k).map(o => o.n);
