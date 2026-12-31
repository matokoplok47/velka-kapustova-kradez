// Parcely pre dvor so zvieratami a starkin dom: rezervujú sa skôr, než sa popri uliciach postavia rodinné domy
import { G } from './core.js';
import { ROADS } from './layout.js';
export const LOT = {};
export function lot(id, road, f0, off, r, free, side) { // nájde voľné miesto najbližšie k f0 (0..1 pozdĺž ulice)
  const L = ROADS[road].pts, n = L.length; for (let k = 0; k < n; k++) for (const j of [1, -1]) { const i = Math.round(f0 * n) + k * j; if (i < 2 || i > n - 3) continue; const a = Math.atan2(L[i + 1].x - L[i - 1].x, L[i + 1].z - L[i - 1].z); for (const s of [1, -1]) { const x = L[i].x + Math.cos(a) * off * s, z = L[i].z - Math.sin(a) * off * s; const q = { x, z, ry: a + (s > 0 ? -Math.PI / 2 : Math.PI / 2), f: i / n }; if (!free(x, z, r)) continue; LOT[id] = q; if (!side || side.every(p => free(...inLot(id, p[0], p[1]), p[2]))) return q; LOT[id] = null; } } return null; }
export const inLot = (id, u, v) => { const q = LOT[id], c = Math.cos(q.ry), s = Math.sin(q.ry); return [q.x + u * c + v * s, q.z - u * s + v * c]; }; // u doprava, v smerom k ceste
