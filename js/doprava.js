// Premávka: hustota rastie plynulo k ránu a k večeru, autá prichádzajú z diaľky; semafor na moste cez Bystricu
import { G, p, mesh, clamp, lerp, dist2, angDiff, rr, R, pick, addCol } from './core.js';
import { hAt, mainX, ROADS, BRIDGES, mostU } from './world.js';
import { HZ } from './layout.js';
import { Vehicle, trafficAI } from './actors.js';
import { sfx } from './audio.js';
const PI = Math.PI, bell = (t, c, a, b) => Math.exp(-(((t - c) / (t < c ? a : b)) ** 2));
// 0 = prázdna cesta, 1 = stojí všetko od Oškerdy po Čadcu
export const hustota = (t = G.time) => G.forceJam ? 1 : clamp((t > 21 || t < 4.5 ? .04 : .15) + .85 * bell(t, 7.3, 1, 1) + .88 * bell(t, 16.9, 2.1, 1.35), 0, 1);
export const jamOn = () => hustota() > .74;
const RANT = ['Od Oškerdy stojím od utorka!', 'Diaľnica bude, hovorili. V 2010.', 'Už som tu založil rodinu.', 'Mám rezeň, vydržím.', 'V Žiline ma čakajú. Od rána.', 'Choď cez trávu, ogar!', 'Vypol som motor aj nádej.', 'Volám do rádia, nech zahrajú niečo smutné.'], L = [];
const sofer = () => ({ hat: pick(['', 'siltovka', 'usianka']), shirt: pick(['#3d6ea5', '#8a4a3a', '#5b6b3a']) });
const slot = (z, d) => { const x = mainX(z), a = Math.atan2(mainX(z + 1) - mainX(z - 1), 2); return [x - Math.cos(a) * 1.9 * d, z + Math.sin(a) * 1.9 * d, a + (d > 0 ? 0 : PI)]; };
// smie sa auto objaviť na tomto mieste? Pred očami nikdy, za chrbtom od 75 m, po výjazde z budovy kdekoľvek ďalej
const skryte = (x, z, pre) => { const P = G.player, dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); return d > 150 || (d > 75 && (dx * Math.sin(G.cam.yaw) + dz * Math.cos(G.cam.yaw)) / d < -.25) || (pre && d > 30); };
const volne = (x, z) => !G.vehicles.some(o => Math.hypot(o.x - x, o.z - z) < 7.4);
function jamAI(v, dt, dp) {
  const d = v.dir, D = hustota(), tz = v.z + d * 7, [tx] = slot(tz, d), a = angDiff(v.h, Math.atan2(tx - v.x, tz - v.z)); v.ctl.s = clamp(a * 2.2, -1, 1); let ahead = 99; for (const o of L) if (o != v && o.dir == d) { const k = (o.z - v.z) * d; if (k > 0 && k < ahead) ahead = k; } const P = G.player, k = (P.z - v.z) * d; if (k > 0 && k < 8 + v.sp && Math.abs(P.x - v.x) < 1.9) ahead = Math.min(ahead, k);
  const chce = D > .74 ? (Math.sin(G.now * .45 + v.z * .02) > .1 ? 2.2 : 0) : lerp(10, 3.6, clamp((D - .15) / .59, 0, 1)) * v.tmp, sp = ahead < 6.6 ? 0 : Math.min(chce, (ahead - 5.6) * .8); v.ctl.t = v.sp < sp - .2 ? .7 : v.sp > sp + .6 ? -.6 : 0; v.ctl.b = sp == 0 ? 1 : 0; if (v.sp < 1.5) { if (dp < 22 && R() < dt * .03) { v.bub = pick(RANT); v.bubT = 4; } if (dp < 40 && R() < dt * .05) sfx('horn', v.x, v.z, .7); } if (v.bubT > 0) v.bubT -= dt;
}
let jt = 0, lp = null, said = 0;
export function stepJam(dt) {
  semafor(dt); if ((jt -= dt) > 0) return; jt = .3; const P = G.player, bol = lp, D = hustota(); lp = { x: P.x, z: P.z, t: G.time, r: !!G.room }; const pre = !bol || bol.r || Math.hypot(P.x - bol.x, P.z - bol.z) > 40 || Math.abs(G.time - bol.t) > .4; // obrazovka bola tmavá: cesta sa môže naplniť naraz
  for (let i = L.length - 1; i >= 0; i--) { const v = L[i]; if (!v.alive || v.ai != jamAI || Math.abs(v.z - P.z) > 190 || Math.abs(v.x - P.x) > 195) { L.splice(i, 1); if (v.alive && v.ai == jamAI) v.remove(); } }
  if (G.room || Math.abs(P.x - mainX(P.z)) > 165) return; if (!said && jamOn() && Math.abs(P.x - mainX(P.z)) < 40) { said = 1; G.toast('Kolóna na I/11 kvôli D3. Choď cez trávu.'); }
  const max = Math.round((G.touch ? 16 : 26) * D) - (rad.length > 4 && G.touch ? 4 : 0), hl = G.time < 12 ? 1 : -1; // ráno do Žiliny, večer domov
  for (let n = 0, k = 0; n < (pre ? 60 : 6) && L.length < max && k < (pre ? 30 : 1); n++) { const d = R() < .66 ? hl : -hl, z = P.z + (R() < .5 ? 1 : -1) * rr(pre ? 30 : 75, 172); if (Math.abs(z) > HZ - 30) continue; const [x, Z, h] = slot(z, d); if (!skryte(x, Z, pre) || !volne(x, Z)) continue; const v = new Vehicle(R() < .14 ? 'kamion' : 'stodvacina', x, Z, h); v.dir = d; v.tmp = rr(.88, 1.12); v.ai = jamAI; v.jam = 1; if (D < .74) { v.vx = Math.sin(h) * 5; v.vz = Math.cos(h) * 5; v.sp = 5; } if (!G.touch || L.length < 6) v.putDriver(sofer()); L.push(v); k++; }
}

/* ---------- semafor na moste cez Bystricu (cesta z Krásna do Čadce) ---------- */
const B = BRIDGES.find(b => b.k == 'snp'), rad = []; let hlavy = [], faza = 0, ft = 0, zas = 0, caka = 0, pauza = 0, us = 0, rp = 0; const CYK = [[1, 13], [0, 4], [-1, 13], [0, 4]];
const NAD = ['Zelená tu bola naposledy na Ondreja.', 'Most je v poriadku. Semafor ostal po oprave.', 'Kto to riadi? Nikto. To vidím.', 'Ja som sem prišiel ako slobodný.', 'Trúb, možno sa zľakne!', 'V Čadci majú kruháč. Tu máme čas.', 'Vypni motor, ogar, toto je na dlho.', 'Pred chvíľou bliklo! Alebo sa mi zdalo.'];
const zelena = d => zas > 0 ? 0 : CYK[faza][0] == d; const smer = h => Math.cos(h - B.ry) > 0 ? 1 : -1, ciara = () => B.hz + 4;
G.semStop = v => { const dx = v.x - B.x, dz = v.z - B.z; if (dx * dx + dz * dz > 1600) return false; const w = dx * B.cs - dz * B.sn; if (Math.abs(w) > B.hx + 3) return false; const d = smer(v.h), s = mostU(B, v.x, v.z) * d + ciara() + v.T.len; return s > -11 && s < 1.4 && !zelena(d); };
export function initSemafor() {
  for (const d of [1, -1]) { const h = B.ry + (d > 0 ? 0 : PI), s = -(B.hz + 2.6) * d, bx = B.x + B.sn * s, bz = B.z + B.cs * s, o = B.hx + .5, x = bx - Math.cos(h) * o, z = bz + Math.sin(h) * o, g = mesh([p('cyl', '#59636b', [.16, 4.8, .16], [0, 2.4, 0]), p('box', '#59636b', [3.4, .12, .12], [1.6, 4.75, 0]), ...[[0, 2.75], [3, 4.4]].flatMap(([a, y]) => [p('box', '#15181b', [.42, 1.2, .3], [a, y, .1]), p('box', '#e8ecee', [.56, 1.34, .04], [a, y, -.06])]), p('box', '#e0a030', [.5, .5, .34], [-.35, .3, 0])]); g.position.set(x, hAt(x, z), z); g.rotation.y = h + PI; G.scene.add(g); addCol({ x, z, r: .16, y0: -5, y1: 5, noTop: 1 });
    const F = ['#ff2a1a', '#ffb020', '#3aff5a'].map((c, i) => { const m = mesh([[0, 2.75], [3, 4.4]].map(([a, y]) => p('cyl', c, [.28, .06, .28], [a, y + .37 - i * .37, .27], { r: [PI / 2, 0, 0], g: 2.4 }))); g.add(m); return m; }); hlavy.push({ d, F }); }
}
function zaraz(d, n) { // auta zoradené pred stop čiarou, postavené mimo dohľadu
  const pts = ROADS.snp.pts, t = -(ciara() + 3) * d, X = B.x + B.sn * t, Z = B.z + B.cs * t; let i = pts.reduce((b, q, j) => Math.hypot(q.x - X, q.z - Z) < Math.hypot(pts[b].x - X, pts[b].z - Z) ? j : b, 0); const krok = Math.sign((pts[i + 1].x - pts[i].x) * B.sn + (pts[i + 1].z - pts[i].z) * B.cs) == d ? 1 : -1, dl = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
  for (let k = 0; k < n; k++) { const f = k * 8.4 / dl, j = i - krok * Math.ceil(f), o = pts[j + krok], q0 = pts[j]; if (!q0 || !o) break; const e = Math.ceil(f) - f, h = Math.atan2(o.x - q0.x, o.z - q0.z), x = lerp(q0.x, o.x, e) - Math.cos(h) * 1.8, z = lerp(q0.z, o.z, e) + Math.sin(h) * 1.8; if (!skryte(x, z, 0) && dist2(G.player, { x, z }) < 95) break; if (!volne(x, z)) continue; const v = new Vehicle(k == 2 && R() < .5 ? 'traktor' : R() < .12 ? 'kamion' : 'stodvacina', x, z, h), ai = trafficAI(pts, rr(7.5, 9), j + krok, krok); v.ai = (v, dt, dp) => { ai(v, dt, dp); if (v.bubT > 0) v.bubT -= dt; else if (Math.abs(v.sp) < .5 && dp < 26 && R() < dt * .06) { v.bub = pick(NAD); v.bubT = 4.5; } if (Math.abs(v.sp) < .5 && dp < 40 && R() < dt * .035) sfx('horn', v.x, v.z, .6); }; v.putDriver(sofer()); rad.push(v); }
}
function semafor(dt) {
  const P = G.player, d = G.room ? 999 : Math.hypot(P.x - B.x, P.z - B.z); for (let i = rad.length - 1; i >= 0; i--) { const v = rad[i], q = dist2(v, P); if (!v.alive || P.veh == v) rad.splice(i, 1); else if (q > 235 || (q > 90 && Math.abs(mostU(B, v.x, v.z)) > 60 && skryte(v.x, v.z, 0) && q < 150)) { v.remove(); rad.splice(i, 1); } }
  pauza -= dt; if (d > 330) { rp = 0; return; } if ((ft += dt) > CYK[faza][1]) { ft = 0; faza = (faza + 1) % 4; }
  if (!rp && d < 260 && d > 125 && !G.run?.d.noRadio) { rp = 1; if (pauza <= 0 && R() < .3 + .55 * hustota()) { const s = mostU(B, P.x, P.z) > 0 ? -1 : 1; zaraz(s, 4 + (R() * (G.touch ? 2 : 4) | 0)); zaraz(-s, 2 + (R() * 2 | 0)); if (rad.length) { zas = 75; caka = rr(14, 26); pauza = 240; } } } if (d > 270) rp = 0;
  const v = P.veh, u = mostU(B, P.x, P.z), w = (P.x - B.x) * B.cs - (P.z - B.z) * B.sn; if (zas > 0) { zas -= dt; if (d < B.hz + 75 && (!v || Math.abs(v.sp) < 2)) { const c0 = caka; caka -= dt; if (c0 > 8 && caka <= 8) G.toast('Semafor na Bystrici zaspal. Môžeš trúbiť, čakať alebo ísť cez vodu.'); if (caka <= 0) { zas = 0; faza = 0; ft = 0; if (u > 0) faza = 2; G.log?.('semafor', B.x, B.z); } } }
  if (v && Math.abs(w) < B.hx + 1) { const D = smer(v.h), s = u * D + ciara(); if (us < 0 && s >= 0 && s < 6 && !zelena(D) && v.sp > 2) { if (!G.run) { G.kar(-1, true); if (R() < .3) G.wanted = Math.max(G.wanted, 1); } G.log?.('semafor', B.x, B.z); G.toast(pick(['Na červenú! Babka v okne si píše tvoju značku.', 'Červená. Semafor sa cíti prehliadaný.', 'Prešiel si na červenú. Za tebou to skúsia traja ďalší.'])); } us = s; } else us = 0;
  const or = zas <= 0 && ft > CYK[faza][1] - 2; for (const q of hlavy) { const z = zelena(q.d); q.F[2].visible = !!z && !or; q.F[1].visible = or && (z || CYK[(faza + 1) % 4][0] == q.d); q.F[0].visible = !z; }
}
G.semTest = () => ({ faza, zas, caka, rad: rad.length, B, L });
