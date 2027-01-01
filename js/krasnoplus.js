// Krásno podľa satelitu a Street View: bytovky na 1. mája, vežiaky na Struhoch, Lesnícka, škôlka, ihriská
import { G, p, mesh, addCol } from './core.js';
import { solid, hAt, putSign, sign, win, addCull } from './world.js';
import { K } from './layout.js';
const PI = Math.PI, B = (c, s, o, e) => p('box', c, s, o, e);
const okno = (f, ...a) => f > 1 ? win(...a).slice(0, 2) : win(...a); // vyššie poschodia bez priečky, šetrí výkon
const nap = (q, ry, pos, ...a) => putSign(sign(...a), q[0], hAt(...q), q[1], ry, pos);
// spevnené plochy [x, z, š, d, natočenie]: antuka a modré ihrisko pri škole, kruh pred kultúrnym domom, parkoviská
export const DLAZBA3 = [[...K(651, 764), 22, 18, .52], [...K(611, 692), 15, 9, .85], [...K(585, 876), 17, 17, 0], [...K(806, 985), 18, 4, -.42], [...K(600, 1090), 10, 10, 0], [...K(742, 1243), 5, 14, 0], [...K(624, 1262), 34, 5, .53]];
// tu v skutočnosti dom nestojí (parkoviská, dvory, trávniky)
export const PRAZDNO = [[588, 1241, 24], [950, 690, 20], [1016, 672, 20], [755, 930, 20], [723, 1352, 16], [628, 1436, 20], [878, 507, 22], [580, 1310, 16], [735, 542, 16]].map(([u, v, r]) => [...K(u, v), r / 2]);
// bytovka: okná z oboch strán, zvislý pás schodiska, balkóny
function bytovka(u, v, w, d, fl, ry, c, acc, o = {}) {
  const Q = K(u, v), h = fl * 2.9 + .8, n = Math.round(w / 2.7), a = [B(c, [w, h, d], [0, h / 2, 0]), B('#6f6a62', [w + .1, .8, d + .1], [0, .4, 0]), B(o.roof || '#8a8f94', [w + .5, .35, d + .5], [0, h + .1, 0])];
  if (o.sikma) a.push(p('prism', o.sikma, [d + 1, 2.4, w + 1], [0, h + .2, 0], { r: [0, PI / 2, 0] }));
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n), sch = (i % 4) == 1; for (const s of [-1, 1]) { if (sch && s > 0) { a.push(B(acc, [w / n * .8, h - .3, .14], [x, h / 2, d / 2])); if (!o.dvere) a.push(B('#2f3438', [1.2, 2.2, .2], [x, 1.2, d / 2 + .05])); } for (let f = 0; f < fl; f++) { const y = 2.1 + f * 2.9; if (sch && s > 0 && !f) continue; a.push(...okno(f, x, y, s * d / 2, sch && s > 0 ? .9 : 1.5, 1.3)); if (o.balk && s < 0 && i % 2 && f) a.push(B(acc, [2.1, .9, .9], [x, y - .9, -d / 2 - .45])); } } }
  for (const s of [-1, 1]) a.push(B(acc, [.12, h - .6, d * .3], [s * w / 2, h / 2, 0]));
  solid(a, ...Q, ry, w / 2, d / 2, h, undefined, { c: o.m || c }); return Q;
}
// vežiak: osem poschodí, zasklené lodžie na rohoch
function vezak(u, v, ry, c, acc) {
  const Q = K(u, v), w = 10, d = 13, fl = 8, h = fl * 2.8 + 1, a = [B(c, [w, h, d], [0, h / 2, 0]), B(acc, [w + .12, 2.8, d + .12], [0, 1.4, 0]), B('#8a8f94', [w + .3, .4, d + .3], [0, h + .1, 0]), B('#a9aeb2', [4, 1.8, 4], [0, h + 1, 0]), B('#2f3438', [1.5, 2.2, .2], [0, 1.2, d / 2 + .1]), ...[-1, 1].map(s => B(acc, [.16, h - 3, 2], [s * w / 2, h / 2 + 1.2, 0]))];
  for (let f = 1; f < fl; f++) { const y = 1.6 + f * 2.8; for (const s of [-1, 1]) { for (const q of [-1, 1]) a.push(B('#8d979f', [2.6, 1.1, .7], [q * 3.3, y - .7, s * (d / 2 + .3)]), B('#b9cbd6', [2.6, 1.2, .5], [q * 3.3, y + .45, s * (d / 2 + .2)], { g: -1 })); a.push(...okno(f, 0, y, s * d / 2, 1.5, 1.3), ...okno(f, s * w / 2, y, -3.8, 1.4, 1.3, 1), ...okno(f, s * w / 2, y, 3.8, 1.4, 1.3, 1)); } }
  solid(a, ...Q, ry, w / 2, d / 2, h, undefined, { c });
}
// ihrisko s čiarami a plotom z pletiva
function kurt(i, c, siet) {
  const [x, z, w, d, ry] = DLAZBA3[i], y = Math.max(hAt(x, z), ...[-1, 1].flatMap(s => [-1, 1].map(t => hAt(x + s * w * .4, z + t * d * .4)))) + .09, a = [B(c, [w, .05, d], [0, 0, 0])], L = (sx, sz, u, v) => a.push(B('#f4f1ea', [sx, .06, sz], [u, .01, v])); L(w - 3, .15, 0, -d / 2 + 1.5); L(w - 3, .15, 0, d / 2 - 1.5); L(.15, d - 3, -w / 2 + 1.5, 0); L(.15, d - 3, w / 2 - 1.5, 0); L(.15, d - 3, 0, 0);
  if (siet) a.push(B('#f4f1ea', [.06, .9, d - 3], [0, .5, 0])); else for (const s of [-1, 1]) a.push(B('#fff', [.12, 2, .12], [s * (w / 2 - 1.6), 1, -1.5]), B('#fff', [.12, 2, .12], [s * (w / 2 - 1.6), 1, 1.5]), B('#fff', [.12, .12, 3.1], [s * (w / 2 - 1.6), 2, 0]));
  for (const s of [-1, 1]) for (let q = 0; q <= 4; q++) a.push(B('#4f7a5a', [.1, 3, .1], [s * w / 2, 1.5, (q / 4 - .5) * d])); for (const s of [-1, 1]) for (const q of [1, 2, 2.9]) a.push(B('#5f8f6a', [.04, .05, d], [s * w / 2, q, 0]));
  const m = mesh(a); m.position.set(x, y, z); m.rotation.y = ry; G.scene.add(m); addCull(m, x, z, 260);
}
function krasnoPlus() {
  // 1. mája: dlhý okrový blok s tehlovými pásmi, oproti nižšie bytovky
  bytovka(689, 840, 31, 7.6, 5, .998, '#e0a94e', '#b5483f'); bytovka(650, 808, 15, 8.4, 4, -.44, '#dd7f36', '#8f3f2a', { balk: 1 });
  bytovka(683, 788, 14.5, 8, 4, .04, '#d9cfa8', '#8d8a80', { balk: 1 }); bytovka(718, 764, 14.5, 8, 4, .04, '#e3cf86', '#a8a294', { balk: 1 }); bytovka(748, 740, 13, 8, 4, .04, '#b9bdc0', '#d98a80', { balk: 1 }); bytovka(752, 797, 14.5, 8.6, 4, 1.52, '#c3c5c2', '#8f979c', { balk: 1 });
  // čierna búdka s kebabom na križovatke
  { const Q = K(770, 735); solid([B('#23262a', [6, 2.9, 4.6], [0, 1.45, 0]), B('#15181a', [6.8, .25, 5.6], [0, 3.1, .2], { r: [.06, 0, 0] }), B('#15181a', [.14, 3, .14], [3, 1.5, 2.8]), B('#d2281e', [2, 1.3, .1], [-1.4, 1.5, 2.35], { g: .4 }), B('#ffc83a', [1.6, .9, .12], [-1.4, 1.5, 2.37], { g: .7 }), B('#8a9298', [1, 2.1, .1], [1.6, 1.1, 2.35])], ...Q, .75, 3.05, 2.35, 3, undefined, { c: '#23262a' }); nap(Q, .75, [0, 2.65, 2.75], 'PIZZA KEBAB', 3.4, .5, '#15181a', '#8fdc3a', 'aj halušky v placke'); }
  // Struhy: tri vežiaky pri ulici Doktora Hálka a dlhé trojposchodové pri Bystrici
  vezak(975, 470, .32, '#e2b3ac', '#b8323a'); vezak(1031, 461, .2, '#c5cabd', '#9dc08f'); vezak(1080, 449, .12, '#d6d3c6', '#c9a24a');
  bytovka(744, 503, 24, 7.8, 3, 1.38, '#c9c5b8', '#7a8a94', { roof: '#4f555b' }); bytovka(702, 540, 17, 7.4, 3, 1.38, '#d3c3a8', '#8a5a4a', { roof: '#5d4a46' });
  // Lesnícka: štátne lesy a tri bytovky s valbovou strechou
  { const Q = bytovka(717, 960, 12, 7, 2, PI - .4, '#a9aba8', '#4a3a30', { dvere: 1, sikma: '#6f7478' }); solid([p('cyl', '#1e5a38', [2.3, .16, 2.3], [0, 0, 0], { r: [PI / 2, 0, 0] }), p('cyl', '#f4f1ea', [1.7, .18, 1.7], [0, 0, 0], { r: [PI / 2, 0, 0] }), p('cone', '#2f7a45', [1.1, 1.3, .2], [0, 0, .06])], Q[0] + Math.sin(PI - .4) * 3.75, Q[1] + Math.cos(PI - .4) * 3.75, PI - .4, 0, 0, 0, hAt(...Q) + 4.3); nap(Q, PI - .4, [-3.4, 2.9, 3.68], 'ŠTÁTNE LESY', 3.6, .6, '#1e5a38', '#fff', 'stromy po dohode'); }
  [[743, 971, '#dfe0dc'], [762, 979, '#cfd2d2'], [780, 987, '#d9d3c4']].forEach(([u, v, c]) => bytovka(u, v, 7.6, 8, 2, PI - .4, c, '#8a8f94', { sikma: '#5a5f64' }));
  // COOP na Lesníckej: oranžový pás, prístavok, nápis
  { const Q = K(822, 960), r = -.38; solid([B('#dcd8c8', [14, 4.6, 9], [0, 2.3, 0]), B('#e8823c', [14.1, 1.3, 9.1], [0, 4.1, 0]), B('#6a3a30', [14.2, .35, 9.4], [0, 3.35, .1]), B('#b5623f', [14.1, .5, 9.1], [0, .25, 0]), B('#dcd8c8', [5, 3.2, 7], [-9.4, 1.6, -.6]), B('#6a3a30', [5.2, .2, 7.2], [-9.4, 3.3, -.6]), B('#26313a', [2, 2.3, .1], [-9.4, 1.2, 2.95], { g: -1 }), ...[-4.6, -1, 2.6].map(x => B('#8fb0a8', [3, 2.2, .12], [x, 1.9, 4.55], { g: -1 })), B('#eef1f2', [1.3, 2.4, .14], [5.6, 1.3, 4.56])], ...Q, r, 7.1, 4.6, 4.8, undefined, { c: '#e8823c' }); nap(Q, r, [0, 4.1, 4.66], 'COOP SUPERMARKET', 8, .95, '#e8823c', '#fff'); nap(Q, r, [5.6, 2.7, 4.66], 'INVENTÚRA', 1.4, .35, '#f4f1ea', '#c8281e', 'príďte zajtra'); addCol({ x: Q[0] - 9.4 * Math.cos(r), z: Q[1] + 9.4 * Math.sin(r), hx: 2.5, hz: 3.5, ry: r, y0: hAt(...Q) - 2, y1: hAt(...Q) + 3.2 }); }
  // materská škola: dve krídla, farebné kocky na štíte
  { const r = -.5, Q = K(788, 928), P = K(757, 906), f = [[-7.5, '#8fb84a'], [-3.6, '#e8823c'], [.6, '#4a90c2'], [4.6, '#e8c53a']]; solid([B('#e9e4d4', [19, 6.6, 10], [0, 3.3, 0]), B('#8a8f94', [19.4, .3, 10.4], [0, 6.7, 0]), ...f.map(([x, c], i) => B(c, [1.3, 6.4 - i % 2, .14], [x, 3.2, 5])), ...[2, 5].flatMap(y => [-5.5, -1.5, 2.6, 6.8].flatMap(x => win(x, y, 5, 1.9, 1.4))), ...[2, 5].flatMap(y => [-6, -2, 2, 6].flatMap(x => win(x, y, -5, 1.9, 1.4))), B('#8fb84a', [.14, 3, 4], [9.5, 4.6, 1]), B('#e8823c', [.16, 2.4, 2.6], [9.5, 2, -2.4]), B('#4a90c2', [.15, 2, 2], [9.5, 2.6, 3.2])], ...Q, r, 9.6, 5.1, 6.8, undefined, { c: '#e9e4d4' }); solid([B('#e9e4d4', [11, 5.4, 10], [0, 2.7, 0]), B('#8a8f94', [11.4, .3, 10.4], [0, 5.5, 0]), ...[-3, 3].flatMap(x => [1.9, 4.2].flatMap(y => win(x, y, 5, 2, 1.3))), B('#2f3438', [1.6, 2.4, .2], [0, 1.2, 5.05])], ...P, r, 5.6, 5.1, 5.5, undefined, { c: '#e9e4d4' }); nap(P, r, [0, 3.05, 5.2], 'MATERSKÁ ŠKOLA', 4.4, .6, '#e8c53a', '#3a2416', 'kapusta len v stredu'); }
  // ružový dom s náhradnými dielmi oproti barberovi
  { const Q = K(788, 1236), r = -1.62; const a = [B('#e3a29a', [11, 4, 8], [0, 2, 0]), p('pyr', '#8f4a36', [12.6, 3.8, 9.8], [0, 5.9, 0]), B('#3a2a22', [12, .3, 9], [0, 4.05, 0]), B('#d99a4a', [3.4, 1.7, 3], [.2, 5, 2.4]), p('prism', '#8f4a36', [4.4, 1.3, 3.8], [.2, 5.8, 2.6]), ...win(-.6, 5, 3.9, .9, 1.1), ...win(1, 5, 3.9, .9, 1.1), ...win(-1.8, 2.1, 4, 1.4, 1.3), ...win(.6, 2.1, 4, 1.4, 1.3), B('#e9ecea', [1.2, 2.4, .2], [3.6, 1.25, 4.05]), B('#15181a', [1.2, 2.3, .2], [-4.4, 1.2, 4.05]), B('#b59a6a', [11.1, .7, 8.1], [0, .35, 0])]; for (const x of [-5.3, -3.5, 2.6, 4.6]) a.push(B('#b0925f', [.6, 3.4, .14], [x, 2, 4.02])); solid(a, ...Q, r, 5.6, 4.1, 4.2, undefined, { c: '#e3a29a' }); nap(Q, r, [-.6, 3.4, 4.16], 'NÁHRADNÉ DIELY', 4.4, .6, '#1f3f8a', '#fff', 'na Fabiu vždy'); }
  // cykloapartmány pri štadióne
  { const Q = K(645, 1452), r = .47; solid([B('#cfc8ba', [17, 5.6, 9.5], [0, 2.8, 0]), B('#4a4f55', [17.8, .5, 10.3], [0, 5.8, 0]), B('#a8743f', [17.1, .9, 9.6], [0, 3, 0]), ...[1.7, 4.4].flatMap(y => [-6.4, -3.2, 3.2, 6.4].flatMap(x => win(x, y, 4.75, 1.7, 1.3))), B('#2f3438', [1.8, 2.4, .2], [0, 1.3, 4.8])], ...Q, r, 8.6, 4.9, 6, undefined, { c: '#cfc8ba' }); nap(Q, r, [0, 3.05, 4.95], 'CYKLOAPARTMÁNY', 4.6, .65, '#1e6a4a', '#fff', 'bicykel spí zadarmo'); }
  kurt(0, '#b5533a', 1); kurt(1, '#2f7f92');
  // kruhové námestie pred kultúrnym domom
  { const [x, z] = DLAZBA3[2], y = hAt(x, z) + .07, a = [p('cyl', '#c79a86', [17, .1, 17], [0, 0, 0]), p('cyl', '#d8b8a6', [12, .11, 12], [0, .005, 0]), p('cyl', '#b98472', [5, .12, 5], [0, .01, 0])]; for (let i = 0; i < 6; i++) { const q = PI * .55 + i * .5, X = Math.cos(q) * 7.6, Z = -Math.sin(q) * 7.6; a.push(B('#8a5a35', [2, .14, .6], [X, .55, Z], { r: [0, q + PI / 2, 0] }), B('#77736a', [1.6, .45, .4], [X, .25, Z], { r: [0, q + PI / 2, 0] })); } solid(a, x, z, 0, 0, 0, 0, y); }
  // detský vodný svet pri štadióne
  { const Q = K(600, 1090), y = hAt(...Q) + .1; solid([p('cyl', '#e9e4d4', [8, .5, 8], [0, .1, 0]), p('cyl', '#4fb3d4', [7.2, .1, 7.2], [0, .34, 0], { g: -1 }), B('#ffc83a', [1, .2, 4], [0, 1.5, -1.6], { r: [.6, 0, 0] }), B('#d2281e', [.14, 2.6, .14], [-.5, 1.3, -3.2]), B('#d2281e', [.14, 2.6, .14], [.5, 1.3, -3.2]), p('cyl', '#7fae4e', [.3, 2.6, .3], [2, 1.4, 1]), p('sph', '#8fc25a', [1.6, 1.2, 1.6], [2, 2.9, 1])], ...Q, .1, 0, 0, 0, y); addCol({ x: Q[0], z: Q[1], r: 4, y0: y - 2, y1: y + .5 }); const s = [Q[0] + 1, Q[1] + 6.2]; solid([B('#8a8f94', [.12, 2.4, .12], [-1.5, 1.2, 0]), B('#8a8f94', [.12, 2.4, .12], [1.5, 1.2, 0])], ...s, 1.4); nap(s, 1.4, [0, 2, .1], 'DETSKÝ VODNÝ SVET', 3.6, .9, '#2a7fb0', '#fff', 'dočasne zatvorené (od leta)'); }
}
(G.mestoPlus ||= []).push(krasnoPlus);
