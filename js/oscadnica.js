// Medzi Krásnom a Čadcou: tunel Horelica na novej ceste, Horelica popri starej, Oščadnica v doline a smerové tabule
import { THREE, G, p, mesh, addCol } from './core.js';
import { solid, hAt, putSign, sign, win, chram, addCull } from './world.js';
import { C, K, TUN, mainX, pri, ROADS } from './layout.js';
const PI = Math.PI, B = (c, s, o, e) => p('box', c, s, o, e);
// smerová tabuľa: [x, z] pri ceste, smer jazdy (dx, dz), riadky so šípkami
function smer(x, z, dx, dz, L, c = '#1f6a3a') {
  const ry = Math.atan2(-dx, -dz), h = L.length * 1.25 + .3, y = solid([B('#8a9298', [.24, 2.6 + h, .24], [-3.9, (2.6 + h) / 2, -.16]), B('#8a9298', [.24, 2.6 + h, .24], [3.9, (2.6 + h) / 2, -.16]), B('#9aa3a8', [9.6, h + .2, .1], [0, 2.5 + h / 2, -.08])], x, z, ry, 0, 0, 0);
  L.forEach((t, i) => putSign(sign(t, 9.3, 1.18, /po starej|centrum|stanica|OŠČAD|KRÁSNO$/.test(t) ? '#1f4fa8' : c, '#fff'), x, y, z, ry, [0, 2.5 + h - .75 - i * 1.25, .02]));
}
const vedla = (x0, z, o = 9.6) => [x0 + o, z];

function tunel() {
  const { a, b } = TUN, N = Math.round((b - a) / 10), S = (b - a) / N; let L = [], X0 = mainX((a + b) / 2), Z0 = (a + b) / 2;
  for (let i = 0; i < N; i++) {
    const z0 = a + i * S, z1 = z0 + S, x0 = mainX(z0), x1 = mainX(z1), x = (x0 + x1) / 2, z = (z0 + z1) / 2, ry = Math.atan2(x1 - x0, S), l = Math.hypot(x1 - x0, S) + .25, c = Math.cos(ry), s = Math.sin(ry);
    const A = (col, [w, h, d], [u, y, v], o = {}) => L.push(B(col, [w, h, d], [x - X0 + u * c + v * s, y, z - Z0 - u * s + v * c], { ...o, r: [0, ry, o.rz || 0] }));
    A('#44464a', [11.6, .2, l], [0, -.08, 0]); A('#eceae0', [.18, .03, l * .5], [0, .04, 0]); for (const q of [-1, 1]) { A('#9a978c', [1, .24, l], [q * 5, .06, 0]); A('#c9c6ba', [.5, 5.2, l], [q * 5.7, 2.5, 0]); A(i % 2 ? '#d8d5c9' : '#cfccc0', [.52, 1.2, l], [q * 5.68, 1, 0]); A('#b9b6aa', [2.6, .4, l], [q * 4.6, 5.7, 0]); A('#fff0c0', [.3, .12, 3.4], [q * 2.9, 6, 0], { g: 2.2 }); if (i % 4 == 1) A('#2fae5a', [.1, .5, 1], [q * 5.42, 2.6, 0], { g: 1.2 }); } A('#a5a297', [7.2, .4, l], [0, 6.35, 0]);
    for (const q of [-1, 1]) addCol({ x: x + q * 5.75 * c, z: z - q * 5.75 * s, hx: .45, hz: l / 2, ry, y0: -4, y1: 7 });
  }
  const m = mesh(L); m.position.set(X0, 0, Z0); G.scene.add(m); addCull(m, X0, Z0, 420);
  for (const [z, d, t] of [[a, -1, 'TUNEL HORELICA'], [b, 1, 'TUNEL HORELICA']]) { // portály
    const x = mainX(z), o = d * .4, P = [...[-1, 1].flatMap(q => [B('#b5b2a6', [9, 11, 1.4], [q * 10, 5, 0]), B('#8f8c80', [9.2, .5, 1.8], [q * 10, 10.6, 0]), B('#a5a296', [1.2, 8, 9], [q * 14.6, 2.6, d * 4.6], { r: [d * .42, 0, 0] })]), B('#b5b2a6', [11.4, 4.6, 1.4], [0, 8.6, 0]), B('#8f8c80', [11.6, .5, 1.8], [0, 10.9, 0]), B('#e8b21e', [11, .34, 1.5], [0, 6.3, 0]), ...[-3, 0, 3].map(q => B(q ? '#38ff6a' : '#ffd23a', [.5, .5, .1], [q, 5.85, d * .8], { g: 2 }))];
    solid(P, x, z + o, 0, 0, 0, 0, 0); for (const q of [-1, 1]) addCol({ x: x + q * 10, z: z + o, hx: 4.4, hz: .8, ry: 0, y0: -4, y1: 10.6 }); putSign(sign(t, 8.4, 1.1, '#1f3f66', '#fff', 'dĺžka: krátka. Čakanie naň: 14 rokov'), x, 0, z + o, d > 0 ? 0 : PI, [0, 8.5, .78]);
  }
}
function oscadnica() {
  { const [x, z, r] = pri('osc', [505, -1318], 17); chram(x, z, '#f7f5ee', '#2f6fa8', 20, 'ihlan', r, 0, 1); putSign(sign('KOSTOL NANEBOVZATIA', 4.4, .6, '#7a5a2a', '#fff6e0', 'Oščadnica'), x, hAt(x, z), z, r, [4.6, 2.2, 9]); }
  { // kaštieľ s parkom
    const [x, z, r] = pri('osc', [440, -1335], 22), a = [B('#f0dfb8', [20, 7, 10], [0, 3.5, 0]), B('#fff6e0', [20.4, .4, 10.4], [0, 3.7, 0]), p('pyr', '#8a3a2a', [22, 4.4, 12], [0, 9.2, 0]), B('#f0dfb8', [6, 9, 2], [0, 4.5, 5.4]), p('prism', '#8a3a2a', [6.6, 2, 2.6], [0, 9, 5.4]), B('#4a2c1a', [1.8, 3, .2], [0, 1.5, 6.5]), B('#b9b2a2', [5, .4, 2.4], [0, .2, 7.4])]; for (const u of [-8, -5, 5, 8]) for (const y of [2, 5.4]) a.push(...win(u, y, 5, 1.3, 1.8), ...win(u, y, -5, 1.3, 1.8)); a.push(...win(0, 6, 6.4, 1.6, 2)); const y = solid(a, x, z, r, 10.2, 5.4, 9); putSign(sign('KAŠTIEĽ OŠČADNICA', 5, .7, '#5a3d28', '#fff6e0', 'galéria, park a jeden páv'), x, y, z, r, [0, 4, 6.56]);
  }
  { const [x, z, r] = pri('osc', [425, -1250], 12), y = solid([B('#eceae2', [15, 4.4, 9], [0, 2.2, 0]), B('#e8762a', [15.4, 1, 9.4], [0, 4.4, 0]), B('#9fc0cf', [9, 2.2, .2], [-1.5, 1.6, 4.5], { g: -1 }), B('#26313a', [2, 2.6, .2], [5, 1.3, 4.5]), ...[0, 1, 2].map(i => B('#3f7fd0', [1.1, .8, .8], [-6 + i * 1.3, .4, 5.4]))], x, z, r, 7.7, 4.7, 5); putSign(sign('POTRAVINY JEDNOTA', 7, .8, '#e8762a', '#fff'), x, y, z, r, [0, 4.4, 4.78]); }
  { // zjazdovka na kopci nad dedinou
    const ax = 500, az = -1188, bx = 500, bz = -1250, n = 16, w = 15, V = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 6; j++) { const t = i / n, x = ax + (bx - ax) * t + (j / 6 - .5) * w + Math.sin(t * 5) * 2, z = az + (bz - az) * t; V.push(x, hAt(x, z) + .16, z); if (i < n && j < 6) { const k = i * 7 + j; I.push(k, k + 1, k + 7, k + 1, k + 8, k + 7); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xf2f6fa, roughness: .8, side: THREE.DoubleSide })); m.receiveShadow = true; G.scene.add(m);
    const P = [0, .33, .66, 1].map(t => [ax + 11, az + (bz - az) * t]), ys = P.map(q => hAt(...q)); P.forEach(([x, z]) => solid([p('cyl', '#5f8a6a', [.35, 7, .35], [0, 3.5, 0]), B('#3a3f45', [3, .25, .4], [0, 7, 0])], x, z, 0, .3, .3, 7)); const L = []; for (let i = 0; i < 3; i++) { const dz = P[i + 1][1] - P[i][1], dy = ys[i + 1] - ys[i], l = Math.hypot(dz, dy); for (const s of [-1.3, 1.3]) { L.push(B('#22262b', [.05, .05, l], [s, ys[i] + 7.1 + dy / 2, P[i][1] - az + dz / 2], { r: [-Math.atan2(dy, dz), 0, 0] })); for (const t of [.3, .8]) { const y = ys[i] + 7 + dy * t, z = P[i][1] - az + dz * t; L.push(B('#22262b', [.06, 1.6, .06], [s, y - .8, z]), B('#c8281e', [1.3, .1, .5], [s, y - 1.6, z]), B('#c8281e', [1.3, .6, .1], [s, y - 1.3, z + .25])); } } } const q = mesh(L); q.position.set(ax + 11, 0, az); G.scene.add(q); addCull(q, ax + 11, az, 420);
    putSign(sign('SKI OŠČADNICA', 5.4, 1, '#1f4fa8', '#fff', 'sneh dovezený z Poľska, platí sa aj za pozeranie'), ax - 11, hAt(ax - 11, bz), bz, PI, [0, 2.2, 0]); solid([B('#5a3d28', [.2, 2, .2], [-2, 1, .1]), B('#5a3d28', [.2, 2, .2], [2, 1, .1])], ax - 11, bz, PI, 0, 0, 0);
  }
}
function horelica() {
  { const [x, z, r] = pri('stara', [255, -1440], 9.5), y = solid([B('#f4f1e6', [4, 3.6, 5], [0, 1.8, 0]), p('prism', '#8a3a2a', [4.6, 2, 5.6], [0, 3.6, 0]), B('#f4f1e6', [1.1, 2, 1.1], [0, 5.6, 1.4]), p('pyr', '#8a3a2a', [1.5, 1.5, 1.5], [0, 7.3, 1.4]), p('sph', '#e8c14a', [.3, .3, .3], [0, 8.2, 1.4], { g: .4 }), B('#4a2c1a', [1.2, 2.2, .2], [0, 1.1, 2.5]), B('#6aa0ff', [.6, 1.1, .1], [-1.3, 2, 2.52], { g: .5 }), B('#6aa0ff', [.6, 1.1, .1], [1.3, 2, 2.52], { g: .5 })], x, z, r, 2.1, 2.6, 6); putSign(sign('KAPLNKA HORELICA', 2.6, .4, '#7a5a2a', '#fff6e0'), x, y, z, r, [0, 2.75, 2.62]); }
  { const x = 338, z = -1492, y = Math.max(.1, hAt(x, z)) + .1, W = (s, o) => B('#f4f4ee', s, o), a = [W([24, .05, .2], [0, 0, -17]), W([24, .05, .2], [0, 0, 17]), W([.2, .05, 34], [-12, 0, 0]), W([.2, .05, 34], [12, 0, 0]), W([24, .05, .2], [0, 0, 0])]; for (const s of [-1, 1]) a.push(W([.14, 2, .14], [-2.4, 1, s * 17]), W([.14, 2, .14], [2.4, 1, s * 17]), W([4.9, .14, .14], [0, 2, s * 17])); solid(a, x, z, .5, 0, 0, 0, y); putSign(sign('TJ HORELICA', 4, .7, '#1e6a4a', '#fff', 'trávnik kosí koza'), x - 10, y, z + 12, PI + .5, [0, 1.8, 0]); }
}
function tabule() {
  const M = z => mainX(z);
  smer(...vedla(M(-1130), -1130), 0, -1, ['↑  ČADCA po novej, tunel', '←  ČADCA po starej', '→  OŠČADNICA']);
  smer(M(-1285) - 9.6, -1285, 0, 1, ['↑  KRÁSNO, ŽILINA', '←  OŠČADNICA', '→  ČADCA po starej']);
  smer(312 - 1, -1160, 0, -1, ['↑  ČADCA po starej', '→  OŠČADNICA, po novej'], '#1f4fa8'); smer(300, -1252, 0, 1, ['↑  KRÁSNO po starej', '←  ŽILINA po novej', '←  OŠČADNICA']);
  smer(412, -1226, -1, 0, ['↑  ČADCA po starej', '←  KRÁSNO, ŽILINA', '→  ČADCA po novej, tunel']);
  smer(...vedla(M(-385), -385), 0, -1, ['↑  ČADCA po novej, tunel', '→  KRÁSNO', '↖  ČADCA po starej']);
  { const [x, z] = C(1262, 715); smer(x - 4, z + 5, .8, .6, ['↑  ŽILINA po novej, tunel', '→  ČADCA centrum', '→  ŽILINA po starej']); }
  { const [x, z] = C(1222, 804); smer(x, z + 2, 1, 0, ['→  ŽILINA po novej, tunel', '←  SKALITÉ, POĽSKO']); }
  { const [x, z] = C(1080, 1392); smer(x + 10, z + 4, 0, -1, ['↖  ČADCA centrum', '↗  TURZOVKA, stanica'], '#1f4fa8'); }
  { const [x, z] = C(1118, 1230); smer(x - 11, z, 0, 1, ['↑  KRÁSNO po starej', '↑  OŠČADNICA']); }
  { const [x, z] = K(1436, -560); smer(x + 8, z, 0, -1, ['↑  ČADCA po starej', '→  MM ARÉNA']); }
}
// konce sveta sú vidno: závora a tabuľa namiesto neviditeľnej steny
function zavora(x, z, ry, w, t, sub) { const L = []; for (const q of [-1, 1]) L.push(B('#b5b2a6', [1, 1.1, .8], [q * (w / 2 - .4), .5, 0])); for (let i = 0; i < 7; i++) L.push(B(i % 2 ? '#fff' : '#d2281e', [w / 7, .5, .18], [-w / 2 + (i + .5) * w / 7, 1.2, 0])); L.push(B('#8a9298', [.16, 4, .16], [-2.4, 2, -.2]), B('#8a9298', [.16, 4, .16], [2.4, 2, -.2])); const y = solid(L, x, z, ry, w / 2, .5, 2.4); putSign(sign(t, 5.6, 1.1, '#e8b21e', '#15181b', sub), x, y, z, ry, [0, 3.2, 0]); }
function konce() {
  zavora(mainX(-2384), -2384, 0, 12, 'SKALITÉ, POĽSKO: UZÁVERA', 'colník hľadá pečiatku od roku 2004'); zavora(mainX(1882), 1882, PI, 12, 'BRATISLAVA: UZÁVERA', 'tam ťa aj tak nikto nečaká');
  const e = (n, i, t, sub) => { const P = ROADS[n].pts, a = P.at(i ? -3 : 2), b = P.at(i ? -6 : 5); zavora(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z), ROADS[n].w + 3, t, sub); }; e('cstred', 0, 'MAKOV: UZÁVERA', 'cez cestu prechádza stádo'); e('bystricka', 1, 'BYSTRICA: UZÁVERA', 'skanzen má inventúru'); e('osc', 1, 'DEDOVÁ: LEN PRE DOMÁCICH', 'a ani tých tam nechcú');
  { const P = ROADS.c487.pts.filter(q => q.z > -2372), a = P[0], b = P[3]; zavora(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z), 10, 'TURZOVKA: UZÁVERA', 'oprava jamy jamou'); }
}
(G.mestoPlus ||= []).push(() => { konce(); tunel(); horelica(); oscadnica(); tabule(); });
export const PRAZDNO_OS = [...[[['osc', [505, -1318], 17], 15], [['osc', [440, -1335], 22], 16], [['osc', [425, -1250], 12], 10], [['stara', [255, -1440], 9.5], 6]].map(([q, r]) => [...pri(...q).slice(0, 2), r]), [338, -1492, 22], [311, -1160, 9], [300, -1252, 9], [412, -1226, 9], [500, -1218, 24], [500, -1245, 20], [...C(1081, 1297), 8]];
