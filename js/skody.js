// Viditeľné poškodenie: krčiace sa autá, diery v stenách, lešenie a opravy
import { THREE, V3, G, p, mesh, build, MAT, addDyn, addCol, delCol, puff, on, emit, near, clamp, rr, R, pick, dist2 } from './core.js';
import { hAt } from './world.js';
import { sfx } from './audio.js';
import { at, fr } from './layout.js';
const PI = Math.PI, X = G.x;

/* ---------- autá ---------- */
const _v = new V3();
export function dent(v, wx, wz, pow) { // wx, wz = smer od stredu auta k nárazu
  if (!v.body || pow < 3) return; if (!v.orig) { v.orig = v.body.geometry; v.body.geometry = v.orig.clone(); }
  const g = v.body.geometry, c = Math.cos(v.h), s = Math.sin(v.h), l = Math.hypot(wx, wz) || 1, lx = (wx * c - wz * s) / l, lz = (wx * s + wz * c) / l, T = v.T, L = T.len ? T.len + T.r : .7, cx = clamp(lx * L, -T.r * .85, T.r * .85), cz = clamp(lz * L, -L, L), cy = rr(.5, Math.min(1.2, T.h * .6)), rad = clamp(.6 + pow * .035, .7, 1.7), dep = clamp(pow * .02, .06, .42), P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = Math.hypot(x - cx, (y - cy) * .8, z - cz); if (d > rad) continue; const k = (1 - d / rad) ** .7, n = Math.sin(x * 17 + z * 11) * Math.cos(y * 19 + z * 7); P.setXYZ(i, x - lx * dep * k * (1 + n * .6), y - Math.abs(n) * dep * .3 * k, z - lz * dep * k * (1 + n * .6)); N.setXYZ(i, N.getX(i) + n * k * .7, N.getY(i) + n * k * .4, N.getZ(i) - n * k * .7); const q = 1 - .32 * k; C.setXYZ(i, C.getX(i) * q, C.getY(i) * q, C.getZ(i) * q); }
  P.needsUpdate = N.needsUpdate = C.needsUpdate = true; const f = v.hp / T.hp; v.loose ||= 0;
  if ((f < .75 && v.loose < 1) || (f < .45 && v.loose < 2)) { v.loose++; const m = mesh([p('box', v.loose > 1 ? '#9aa0a4' : '#d7dbde', [v.loose > 1 ? 1.1 : 1.6, .12, v.loose > 1 ? .9 : .14], [0, 0, 0], { g: -1 })]); addDyn(m, [.7, .06, .2], { x: v.x + wx / l * L, y: v.y + .7, z: v.z + wz / l * L }, null, { x: v.vx * .4 + rr(-2, 2), y: 4, z: v.vz * .4 + rr(-2, 2) }, { life: 18 }); if (v.T.hp > 200 && f < .45) sfx('glass', v.x, v.z); }
}
export function fixCar(v) { v.hp = v.T.hp; v.loose = 0; v.kol = null; v.mot = 0; if (v.orig) { v.body.geometry.dispose(); v.body.geometry = v.orig; v.orig = null; } puff(v.x, v.y + 1, v.z, 14, 0xfff0a0, 3, .5); sfx('metal', v.x, v.z); }
export const carCost = v => Math.max(5, Math.round((1 - v.hp / v.T.hp) * 90 + (v.kol ? v.kol.filter(k => k >= 1).length * 18 : 0) + (v.mot || 0) * 25));

/* ---------- budovy ---------- */
const PATCH = [], ray = new THREE.Raycaster(), o3 = new V3(), d3 = new V3(), MAXP = G.mobile ? 34 : 60; X.dmg ||= [];
const isWall = c => !c.r && !c.ref && !c.floor && c.hx > 1.4 && c.hz > 1.4 && c.y1 - c.y0 > 5.4;
function surface(x, y, z, nx, nz) { // presný bod na fasáde
  o3.set(x + nx * 3.2, y, z + nz * 3.2); d3.set(-nx, 0, -nz); ray.set(o3, d3); ray.far = 7; const L = (G.chunks || []).filter(c => Math.abs(c.x - x) < 62 && Math.abs(c.z - z) < 62).map(c => c.m), h = ray.intersectObjects(L, false)[0]; if (!h) return null; const n = h.face.normal; if (Math.abs(n.y) > .5) return null; return { x: h.point.x, y: h.point.y, z: h.point.z, ry: Math.atan2(n.x, n.z) };
}
function patchMesh(s) {
  const L = [p('ico', '#241d19', [s * 1.5, s * 1.25, .14], [0, 0, .01], { j: .3 }), p('ico', '#120e0c', [s * .95, s * .8, .2], [rr(-.1, .1), rr(-.1, .1), .02], { j: .3 })], n = 7 + s * 4 | 0;
  for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rr(-.2, .2), r = s * rr(.62, .8); L.push(p('box', pick(['#a5522f', '#8f4427', '#b8643c']), [rr(.2, .34), .13, .12], [Math.cos(a) * r, Math.sin(a) * r * .84, .05], { r: [0, 0, rr(-.35, .35)] })); }
  for (let i = 0; i < 5; i++) { let a = rr(0, 6.28), x = Math.cos(a) * s * .7, y = Math.sin(a) * s * .6; for (let k = 0; k < 3; k++) { const l = s * rr(.3, .6); a += rr(-.6, .6); L.push(p('box', '#3a322c', [l, .035, .05], [x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, .012], { r: [0, 0, a] })); x += Math.cos(a) * l; y += Math.sin(a) * l; } }
  return mesh(L);
}
const pile = s => mesh(Array.from({ length: 8 }, (_, i) => p(i % 3 ? 'box' : 'ico', pick(['#a5522f', '#c9c1ae', '#8f4427', '#d8d0bd']), [rr(.15, .45), rr(.12, .3), rr(.15, .4)], [rr(-s, s), .1, rr(0, s * .8)], { r: [rr(-.4, .4), rr(0, 3), rr(-.4, .4)] })));
function addPatch(q, save = true) { const g = new THREE.Group(), m = patchMesh(q.s); m.castShadow = false; g.add(m); g.position.set(q.x, q.y, q.z); g.rotation.y = q.ry; const h = hAt(q.x, q.z); if (q.y - h < 7) { const r = pile(q.s); r.position.y = h - q.y; g.add(r); } G.scene.add(g); q.g = g; PATCH.push(q); if (PATCH.length > MAXP) drop(PATCH[0]); if (save) sync(); }
// záplata musí celá sedieť na múre: hľadá najväčšiu veľkosť, pri ktorej je múr pod stredom aj pod okrajmi
const sedi = q => { const nx = Math.sin(q.ry), nz = Math.cos(q.ry), L = (G.chunks || []).filter(c => Math.abs(c.x - q.x) < 62 && Math.abs(c.z - q.z) < 62).map(c => c.m), ok = (u, v) => { o3.set(q.x + nz * u + nx * .9, q.y + v, q.z - nx * u + nz * .9); d3.set(-nx, 0, -nz); ray.set(o3, d3); ray.far = 1.35; const h = ray.intersectObjects(L, false)[0]; return h && Math.abs(h.face.normal.y) < .5; }; if (!ok(0, 0)) return 0; for (let s = q.s; s > .28; s *= .72) { const a = s * .72; if (ok(a, 0) && ok(-a, 0) && ok(0, a * .8) && ok(0, -a * .8)) return s; } return 0; };
const drop = q => { G.scene.remove(q.g); q.sc && G.scene.remove(q.sc); q.who?.remove?.(); const i = PATCH.indexOf(q); if (i >= 0) PATCH.splice(i, 1); }, sync = () => { X.dmg = PATCH.slice(-30).map(q => [q.x, q.y, q.z, q.ry, q.s, q.b].map(v => Math.round(v * 100) / 100)); };
const gt = () => (X.day || 0) * 24 + (G.time || 0);
G.damages = () => PATCH.length; G.repairAll = () => { while (PATCH.length) drop(PATCH[0]); sync(); };
export function wall(c, x, y, z, nx, nz, pow) { // náraz do steny; pow 1..30
  if (!isWall(c)) return false; const s = clamp(.25 + pow * .055, .3, 1.9), old = PATCH.find(q => Math.hypot(q.x - x, q.z - z) < q.s * .8 + .3 && Math.abs(q.y - y) < 1.2 + q.s); puff(x + nx * .3, y, z + nz * .3, 6 + pow * .6 | 0, 0xcfc4ae, 2.5, 1.2);
  for (let i = 0; i < Math.min(8, pow / 3 | 0); i++) addDyn(new THREE.Mesh(build([p('box', pick(['#a5522f', '#cfc7b4', '#8f4427']), [.3, .16, .18], [0, 0, 0])]), MAT), [.15, .08, .09], { x: x + nx * .6, y, z: z + nz * .6 }, null, { x: nx * rr(2, 6) + rr(-2, 2), y: rr(1, 5), z: nz * rr(2, 6) + rr(-2, 2) }, { life: rr(12, 20), mass: 2 });
  if (old) { if (old.s < 1.9) { const n = { ...old, s: Math.min(1.9, old.s + s * .35), b: gt() }; n.s = Math.max(old.s, sedi(n)); drop(old); addPatch(n); } } else { const q = surface(x, y, z, nx, nz); if (!q) return true; q.s = s; q.b = gt(); q.s = sedi(q); if (q.s) addPatch(q); }
  sfx(pow > 14 ? 'crash' : 'chop', x, z); if (pow > 6) { G.log?.('stena', x, z); scare(x, z, 24); } if (pow > 5) emit('crime', { w: clamp(pow * .02, .1, .5) }); return true;
}
const REA = ['Ježišmária, moja fasáda!', 'Práve sme maľovali!', 'Volám starostovi!', 'Toto poisťovňa neuzná.', 'Točím to na mobil!', 'V Žiline by sa toto nestalo.', 'Kto to zaplatí? No kto?!'];
export function scare(x, z, r) { let n = 0; for (const a of G.actors) { if (a.beast || a.hostile || a.ai || a.tmpAI || a.state == 'down' || Math.hypot(a.x - x, a.z - z) > r) continue; if (n++ < 3 && !(a.bubT > 0)) a.say(pick(REA), 4); if (a.god || a.fixed) continue; if (R() < .55) { a.state = 'flee'; a.t = rr(3, 6); } else { a.state = 'idle'; a.t = 6; a.h = Math.atan2(x - a.x, z - a.z); } } }
on('wall', e => wall(e.c, e.x, e.y, e.z, e.nx, e.nz, e.pow));
on('boom', e => { let n = 0; near(e.x, e.z, e.r, c => { if (n > 4 || !isWall(c)) return; const dx = e.x - c.x, dz = e.z - c.z, lx = dx * c.cs - dz * c.sn, lz = dx * c.sn + dz * c.cs, qx = clamp(lx, -c.hx, c.hx), qz = clamp(lz, -c.hz, c.hz); let ex = lx - qx, ez = lz - qz; const d = Math.hypot(ex, ez); if (d > e.r || d < .01) return; if (Math.abs(ex) > Math.abs(ez)) { ex = Math.sign(ex); ez = 0; } else { ez = Math.sign(ez); ex = 0; } n++; wall(c, c.x + qx * c.cs + qz * c.sn, clamp(e.y + 1, hAt(e.x, e.z) + 1, c.y1 - 1), c.z - qx * c.sn + qz * c.cs, ex * c.cs + ez * c.sn, -ex * c.sn + ez * c.cs, 26 * (1 - d / e.r) + 6); }); G.log?.('vybuch', e.x, e.z); scare(e.x, e.z, 45); });
/* opravy: asi po minúte lešenie a murár, po štyroch minútach hotovo */
const les = (h) => mesh([...[-1.7, 1.7].flatMap(x => [.35, 1.35].map(z => p('box', '#9aa3a8', [.08, h, .08], [x, h / 2, z]))), ...Array.from({ length: Math.ceil(h / 2) }, (_, i) => p('box', '#a8763f', [3.7, .08, 1.1], [0, 1.9 + i * 2, .85])), p('box', '#9aa3a8', [3.9, .07, .07], [0, 1, 1.35], { r: [0, 0, .5] })]);
let rt = 0; export function stepSkody(dt) {
  if ((rt -= dt) > 0) return; rt = 2; const P = G.player, now = gt(); let ch = 0; for (const q of [...PATCH]) { const age = now - q.b, pd = Math.hypot(q.x - P.x, q.z - P.z), far = G.room || pd > 34 || (pd > 9 && ((q.x - P.x) * Math.sin(G.cam.yaw) + (q.z - P.z) * Math.cos(G.cam.yaw)) / pd < -.2); if (age > 1.5 && !q.sc && far) { const h = hAt(q.x, q.z), m = les(clamp(q.y - h + 1.6, 2.4, 7)); m.position.set(q.x, h, q.z); m.rotation.y = q.ry; G.scene.add(m); q.sc = m; const nx = Math.sin(q.ry), nz = Math.cos(q.ry); G.mkWorker?.(q, q.x + nx * 2.2, q.z + nz * 2.2, q.ry + PI); } if (q.sc && age > 5.5 && (far || pd > 3)) { puff(q.x, q.y, q.z, 14, 0xe8e0cc, 2.5, 1); if (pd < 40) q.who?.say?.('Hotovo. Do zajtra to zase zbúraš.', 3); drop(q); ch = 1; } } if (ch) sync();
}
export function initSkody() { for (const q of X.dmg.splice(0)) { const n = { x: q[0], y: q[1], z: q[2], ry: q[3], s: q[4], b: q[5] }; n.s = sedi(n); if (n.s) addPatch(n, false); } sync(); }
