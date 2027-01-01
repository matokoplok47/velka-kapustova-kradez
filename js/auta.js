// Viac druhov áut, zaparkované autá, cyklisti na cyklotrase a opitý vodič
import { G, p, clamp, angDiff, dist2, rr, R, pick, puff, emit } from './core.js';
import { ROADS, hAt } from './world.js';
import { K, C, at, pri } from './layout.js';
import { VT, Vehicle, Actor, trafficAI } from './actors.js';
import { AUTO, KOL, V } from './garaz.js';
import { turn } from './world.js';
import { sfx } from './audio.js';
const PI = Math.PI, B = (c, s, o, e) => p('box', c, s, o, e);
Object.assign(VT, {
  favorka: V('Favoritka 136', 23, 10, 2.4, 220, ['#c8281e', '#e8ecee', '#2f6fa8', '#d8c23a', '#3f4a50'], { L: 3.8, W: 1.6, hatch: 1, cl: 2.2, cz: -.6, h: .48 }, KOL(.31, .7, 1.2, -1.18)),
  fabka: V('Fabka kombi', 25, 10.5, 2.2, 260, ['#8f979d', '#1f3f66', '#e8ecee', '#7a1f2b', '#3f7a4a'], { L: 4.2, W: 1.66, hatch: 1, cl: 2.75, cz: -.62, h: .54 }, KOL(.34, .74, 1.3, -1.3), { len: 1.3 }),
  trabant: V('Trabant z povaly', 15, 6.5, 2.6, 130, ['#a9c9c4', '#e6dfc0', '#8fa6c0', '#c9b48a'], { L: 3.4, W: 1.46, cl: 1.8, cz: -.2, h: .46, kruh: 1, nar: '#c9cdd0' }, KOL(.28, .62, 1.08, -1.02, .16), { mass: 1, len: 1 }),
  suvko: V('Rodinné esuvéčko', 27, 10.5, 2, 340, ['#5a4632', '#e8ecee', '#15181b', '#8a9298', '#c85a1e'], { L: 4.4, W: 1.82, hatch: 1, cl: 2.7, cz: -.5, h: .68, ch: .6 }, KOL(.42, .82, 1.4, -1.35, .26), { len: 1.35, mass: 1.9, h: 1.8 }),
  meduza: V('Taliansky rodinný omyl', 22, 9, 2.3, 250, ['#e0b52a', '#4a9a9a', '#8a9298', '#c8281e'], { L: 3.95, W: 1.9, hatch: 1, cl: 2.9, cz: -.3, h: .56, ch: .68, kruh: 1 }, KOL(.33, .86, 1.25, -1.2), { len: 1.15 }),
  merdan: V('Merďan stodvadsaťštvorka', 27, 9.5, 2, 380, ['#e6dfc8', '#15181b', '#3f4a50', '#7a1f2b'], { L: 4.7, W: 1.74, cl: 2.05, cz: -.2, h: .5, led: 1, nar: '#8a9298' }, KOL(.34, .78, 1.48, -1.42, .22), { len: 1.45, mass: 1.8 }),
  kurier: V('Dodávka, čo nezvoní', 23, 9, 1.9, 360, ['#e8762a', '#f1efe8', '#c8281e', '#e8c81e'], { L: 4.9, W: 1.9, h: .72, hatch: 1, cl: 3.8, cz: -.42, ch: 1.1, pas: '#15181b' }, KOL(.36, .84, 1.6, -1.55, .22), { h: 2.2, len: 1.6, r: 1.05, mass: 2.3 }),
  pickup: V('Pikap na smreky', 25, 10, 2, 360, ['#3f5a3a', '#c8281e', '#e8ecee', '#2f3f5a'], {}, KOL(.42, .82, 1.55, -1.5, .28), { len: 1.55, mass: 2.1, h: 1.8, seat: [.38, .42, .2], bodyF: c => [p('rbox', c, [1.84, .6, 4.8], [0, .74, 0]), p('rbox', '#1a262c', [1.6, .66, 1.5], [0, 1.36, .35], { g: -1 }), p('rbox', c, [1.58, .1, 1.3], [0, 1.72, .32]), B('#15181b', [1.5, .05, 1.9], [0, 1.06, -1.35]), ...[-1, 1].map(s => B(c, [.12, .34, 2.1], [s * .86, 1.16, -1.35])), B(c, [1.84, .34, .12], [0, 1.16, -2.36]), ...[0, 1, 2, 3].map(i => p('log', '#6a4a30', [.3, 2.3, .3], [-.5 + i * .33, 1.24, -1.5], { r: [PI / 2, 0, 0] })), ...[-1, 1].flatMap(s => [B('#fff6d8', [.4, .18, .06], [s * .64, .86, 2.41], { g: 2 }), B('#d2281e', [.16, .34, .06], [s * .8, .86, -2.41], { g: 1 })]), B('#15181b', [1.9, .22, .16], [0, .5, 2.4]), B('#15181b', [1.9, .22, .16], [0, .5, -2.4])] }),
  autobus: V('Autobus na Oščadnicu', 17, 6, 1.25, 900, ['#c8281e', '#e8ecee', '#2f6fa8'], {}, KOL(.5, 1.1, 2.9, -2.6, .3), { len: 3.1, r: 1.3, mass: 5, h: 3, seat: [.7, .9, 3.3], bodyF: c => [p('rbox', c, [2.5, 1.3, 9], [0, 1.15, 0]), p('rbox', '#1a262c', [2.44, 1, 8.8], [0, 2.1, 0], { g: -1 }), p('rbox', '#f4f1ea', [2.5, .3, 9], [0, 2.75, 0]), ...[-3.2, -1.6, 0, 1.6, 3.1].flatMap(z => [-1, 1].map(s => B(c, [.08, 1, .14], [s * 1.24, 2.1, z]))), B('#ffd23a', [1.7, .3, .06], [0, 2.72, 4.52], { g: 1.6 }), B('#f4f1ea', [2.54, .16, 9.02], [0, 1.2, 0]), ...[-1, 1].flatMap(s => [B('#fff6d8', [.44, .24, .06], [s * .9, .85, 4.52], { g: 2 }), B('#d2281e', [.3, .3, .06], [s * 1, 1, -4.52], { g: 1 })])] })
});
// čo jazdí po cestách: škodovky sú stále doma, ale už nie samy
const MIX = ['stodvacina', 'stodvacina', 'felda', 'favorka', 'favorka', 'fabka', 'fabka', 'golf', 'audina', 'bavorak', 'trabant', 'suvko', 'suvko', 'meduza', 'merdan', 'kurier', 'pickup', 'transitka'];
G.autoMix = (kam = .1) => { const r = R(); return r < kam ? 'kamion' : r < kam + .05 ? 'autobus' : pick(MIX); };
const OSOB = MIX.filter(t => t != 'kurier');
const cyk = [], sofer = () => ({ hat: pick(['', 'siltovka', 'usianka', 'klobuk']), shirt: pick(['#3d6ea5', '#8a4a3a', '#5b6b3a', '#7a5a8a']), mustache: R() < .4 });

/* ---------- cyklisti ---------- */
const DRUH = [
  { sp: 5.2, look: { shirt: '#e8762a', sleeve: '#e8762a', pants: '#15181b', hat: 'prilba', glasses: 1 }, t: ['Vľavo!', 'Strava nepustí!', 'Kde sa končí segment?', 'Mám dres za dvesto eur!'] },
  { sp: 3.4, look: { shirt: '#8a4a6a', skirt: '#33413a', hat: 'satka' }, t: ['Zvonček mám z kravy.', 'Veziem vajcia, pomaly!', 'Nepredbiehaj, mladý.'] },
  { sp: 9.5, blazon: 1, look: { shirt: '#3aff5a', sleeve: '#3aff5a', pants: '#7a1f9c', hat: '', hair: '#e8b21e', glasses: 1 }, t: ['BEZ BŔZD!', 'Uhni, letím do Čadce!', 'Energeťák mi dal krídla!', 'Mamááá!'] },
  { sp: 4.6, look: { shirt: '#3d6ea5', pants: '#4a4238', hat: 'klobuk', mustache: 1, belly: 1.3 }, t: ['Do krčmy idem na kole, z krčmy vedľa neho.', 'Dvanásť ich mám. Pív.'], opity: 1 },
  { sp: 7.6, look: { shirt: '#f4f1ea', sleeve: '#f4f1ea', pants: '#8a9298', hat: 'prilba', hair: '#999' }, t: ['Elektrika, ogar!', 'Mám 74 rokov a turbo.', 'Nabíjačka je u svokry.'] },
  { sp: 10.5, blazon: 1, look: { shirt: '#c8281e', pants: '#15181b', hat: 'usianka' }, t: ['Kto brzdí, ten prehráva!', 'Stávka je stávka!', 'Zavri oči a šliap!'] }];
const PAD = ['Au! Môj karbón!', 'To nič, mám druhé koleno.', 'Kto tu dal tú zem?!', 'Bežte bezo mňa!', 'Videl to niekto? Nie? Dobre.'];
function spadni(v) {
  if (v.pad > 0 || !v.driver) return; v.pad = rr(4.5, 7); v.seat.remove(v.driver.g); v.driver = null; const a = new Actor({ x: v.x + rr(-.6, .6), z: v.z + rr(-.6, .6), look: v.D.look, once: false, god: false, name: 'Cyklista', hp: 60 }); a.hurt(11, v.vx / (v.sp || 1), v.vz / (v.sp || 1), null, 3); a.say(pick(PAD), 4); v.jazdec = a; v.vx *= .3; v.vz *= .3; sfx('metal', v.x, v.z, .6); puff(v.x, v.y + .4, v.z, 8, 0xcfc4ae, 2, .8);
}
function bikeAI(v, dt, dp) {
  const D = v.D; if (v.bubT > 0) v.bubT -= dt; if (v.hp < 9000) { v.hp = 9999; spadni(v); }
  if (v.pad > 0) { v.ctl.t = 0; v.ctl.b = 1; v.body.rotation.z = 1.35; v.pad -= dt; if (v.pad <= 0) { const a = v.jazdec; if (a && a.alive !== false) { if (a.x > -5000 && dp < 90 && dist2(a, v) > 14) { v.pad = 1; a.goto?.(v.x, v.z, 3, dt); return; } a.remove(); } v.jazdec = null; v.body.rotation.z = 0; v.putDriver(D.look); v.t0 = G.now; } return; }
  const L = v.pts, q = L[v.i], o = L[clamp(v.i + v.dir, 0, L.length - 1)], a = Math.atan2(o.x - q.x, o.z - q.z), w = D.blazon ? Math.sin(G.now * 1.5 + v.f) * 1.9 : D.opity ? 1 + Math.sin(G.now * 2.1 + v.f) * 1.3 : 1.35, tx = q.x - Math.cos(a) * w, tz = q.z + Math.sin(a) * w; if (Math.hypot(tx - v.x, tz - v.z) < 3.4) { v.i += v.dir; if (v.i >= L.length || v.i < 0) { v.dir *= -1; v.i = clamp(v.i, 0, L.length - 1); } }
  const d = angDiff(v.h, Math.atan2(tx - v.x, tz - v.z)); v.ctl.s = clamp(d * 2.4, -1, 1); const sp = D.sp * (1 - Math.min(.6, Math.abs(d))); v.ctl.t = v.sp < sp ? .8 : 0; v.ctl.b = v.sp > sp + 1.5 ? 1 : 0;
  if (dp < 200 && G.now > (v.t0 || 0) + 2.5) { for (const u of cyk) if (u != v && u.driver && dist2(u, v) < 2.1) { const rel = Math.hypot(u.vx - v.vx, u.vz - v.vz); if (rel > 2.6) { spadni(v); spadni(u); } } if (D.blazon && R() < dt * .025) spadni(v); const P = G.player; if (!P.veh && dp < 1.5 && v.sp > 4) { spadni(v); } }
  if (dp < 20 && !(v.bubT > 0) && R() < dt * .12) { v.bub = pick(D.t); v.bubT = 3.2; if (R() < .4) sfx('blip', v.x, v.z, .6); }
  v.stuck = Math.abs(v.sp) < .5 ? (v.stuck || 0) + dt : 0; if (v.stuck > 4 && dp > 45) { v.x = q.x; v.z = q.z; v.h = a; v.stuck = 0; }
}
function novyCyklista(i) { const L = ROADS.nabrezie.pts, k = 3 + Math.floor((i + .5) / 6 * (L.length - 8)), v = new Vehicle('bicykel', L[k].x, L[k].z, 0, { keep: true }); Object.assign(v, { D: DRUH[i % DRUH.length], pts: L, i: k, dir: i % 2 ? 1 : -1, f: i * 2, hp: 9999, cyk: i }); v.putDriver(v.D.look); v.ai = bikeAI; cyk.push(v); }

/* ---------- opitý vodič ---------- */
let op = null, ot = 70; const OPI = ['Som triezvy ako kapusta!', 'Cesta sa hýbe, nie ja!', 'Len dve! Teda vedrá!', 'Kto mi zahol ulicu?', 'Domov trafí aj auto samo.', 'Policajt? To je môj švagor!'];
const cesty = () => ['snp', 'stara', 'cstred', 'cmost', 'osc', 'maja', 'nhl', 'c487'].filter(n => ROADS[n]);
function opity() {
  const P = G.player, L = cesty().flatMap(n => ROADS[n].pts.map((q, i) => ({ n, i, d: dist2(q, P) }))).filter(q => q.d > 80 && q.d < 150 && q.i > 4 && q.i < ROADS[q.n].pts.length - 5); if (!L.length) return; const q = pick(L), pts = ROADS[q.n].pts, A = pts[q.i], near = pts.reduce((b, o, i) => dist2(o, P) < dist2(pts[b], P) ? i : b, 0), dir = near > q.i ? 1 : -1, Q = pts[q.i + dir], v = new Vehicle(pick(['felda', 'favorka', 'fabka', 'trabant']), A.x, A.z, Math.atan2(Q.x - A.x, Q.z - A.z), { hp: 420 }), ai = trafficAI(pts, 11, q.i, dir), f = rr(0, 6);
  v.opity = 1; v.putDriver({ hat: 'klobuk', shirt: '#efe7d2', vest: '#3b2a1c', mustache: 1, belly: 1.35 }); let vek = 0; v.ai = (u, dt, dp) => { ai(u, dt, dp); vek += dt; u.ctl.s = clamp(u.ctl.s * .8 + Math.sin(vek * 1.25 + f) * .55 + Math.sin(vek * 2.7) * .2, -1, 1); if (u.ctl.b && R() < .8) { u.ctl.b = 0; u.ctl.t = .6; } if (Math.sin(vek * .5) > .96) u.ctl.t = 0; if (u.bubT > 0) u.bubT -= dt; else if (dp < 26 && R() < dt * .25) { u.bub = pick(OPI); u.bubT = 3.4; if (R() < .5) sfx('horn', u.x, u.z, .6); } if (dp < 45 && !u.vid) { u.vid = 1; G.toast('Pozor, opitý vodič! Zastav ho a zober mu kľúče (nasadni).'); } if (u.hp < 120) { u.ctl.t = 0; u.ctl.b = 1; } if (dp > 260 || vek > 160 && dp > 90) { u.remove(); op = null; } }; op = v;
}
// kto mu vezme auto, urobí dobrý skutok (volá enter v main.js)
G.zoberKluce = v => { if (!v.opity) return false; v.opity = 0; op = null; G.kar?.(6, true); G.money(15); G.toast('Zobral si mu kľúče. +15 € od jeho ženy, aj s poďakovaním.'); G.x.cnt && (G.x.cnt.opiti = (G.x.cnt.opiti || 0) + 1); return true; };
G.testOpity = () => { opity(); return op; }; G.cyklisti = cyk;

/* ---------- zaparkované autá ---------- */
export function rozmery() { // kolízia áut podľa karosérie
  for (const k in VT) { const T = VT[k]; if (T.rig || !T.wheels || T.ride == 'bike' || T.lean) continue; let W = 0, L = 0; for (const q of T.bodyF ? T.bodyF('#fff') : T.body) { const rot = q.r[0] || q.r[1] || q.r[2], w = rot ? 0 : q.d[0]; if (w > .9) W = Math.max(W, Math.abs(q.o[0]) + w / 2); if (!rot) L = Math.max(L, Math.abs(q.o[2]) + q.d[2] / 2); } for (const w of T.wheels) W = Math.max(W, Math.abs(w[0]) + w[4] / 2); T.r = Math.round(W * 100) / 100; T.len = Math.round((L - W) * 100) / 100; }
  VT.suvko.ter = VT.pickup.ter = 'suv';
}
export function initAuta() {
  const put = (x, z, h, t = pick(OSOB)) => { if (!G.vehicles.some(v => dist2(v, { x, z }) < 4.5)) new Vehicle(t, x, z, h, { keep: true }); };
  for (const i of [0, 1, 3, 4, 7, 9, 12]) { const q = turn(476, -1210, -PI / 2, -19.5 + i * 3, 23); put(...q, i % 3 ? -PI / 2 : PI / 2); } // aréna
  const kraj = (n, x, z, t) => { const q = pri(n, [x, z], ROADS[n].w / 2 + 2.6); put(q[0], q[1], q[2] + PI / 2 * (R() < .5 ? 1 : -1), t); };
  kraj('osc', 603, -1736); kraj('osc', 682, -1915, 'pickup'); kraj('osc2', 731, -1806); kraj('stara', 403, -2033, 'trabant'); kraj('stara', 442, -1820); kraj('jantova', ...K(1050, 1352)); kraj('u5', ...K(1020, 1536), 'meduza'); kraj('u7', ...K(800, 1732)); kraj('u1', ...K(905, 462), 'fabka'); kraj('kollar', ...C(534, 1040)); kraj('dobrov', ...C(840, 940), 'suvko'); kraj('kukuc', ...C(1000, 975)); kraj('bottu', ...C(300, 900), 'favorka');
  for (let i = 0; i < (G.touch ? 4 : 6); i++) novyCyklista(i);
}
let ct = 0; export function stepAuta(dt) {
  if ((ct -= dt) > 0) return; ct = 1; for (let i = cyk.length - 1; i >= 0; i--) { const v = cyk[i]; if (v.ai != bikeAI || !v.alive) { cyk.splice(i, 1); v.keep = false; const n = v.cyk; setTimeout(() => { if (cyk.every(c => c.cyk != n) && cyk.length < 6) novyCyklista(n); }, 60000); } }
  if (op && (!op.alive || (op.ai == null))) op = null; if (!op && !G.room && !G.run && !G.ev && (ot -= 1) < 0) { ot = rr(150, 300); opity(); }
}
