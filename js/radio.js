// Rádio Kysuce a dabing: moderátor, falošné reklamy, správy o tom, čo si vyviedol
import { G, R, pick } from './core.js';
import { newsKey } from './ohlas.js';
import { RAD, HIT } from './vysielanie.js';
import { talk as synth, sfx, nahraj, hraj, hlasitost } from './audio.js';
import { jamOn } from './doprava.js';
const $ = i => document.getElementById(i), SS = self.speechSynthesis;
/* nárečie: titulky ostávajú spisovne, hlas hovorí po našom */
const N = { 'čo': 'co', 'niečo': 'neco', 'nič': 'nic', 'prečo': 'preco', 'teraz': 'včil', 'ešte': 'ešče', 'keď': 'ked', 'áno': 'hej', 'veľmi': 'strašne', 'poď': 'poj', 'choď': 'iď', 'pozri': 'kukaj', 'sme': 'zme', 'všetci': 'šeci', 'všetko': 'šecko', 'všetkým': 'šeckým', 'dievča': 'dzivča', 'chlapec': 'ogar', 'chlapče': 'ogar', 'zemiaky': 'zemáky', 'zemiakmi': 'zemákami', 'ľudia': 'ludé', 'deti': 'decka', 'dobre': 'dobre', 'pekne': 'pjekne', 'potom': 'potem', 'cez': 'bez', 'lebo': 'bo', 'pretože': 'bo', 'niekto': 'nekdo', 'nikto': 'nikdo', 'kto': 'kdo', 'aký': 'jaký', 'ako': 'jak', 'tak': 'tak', 'ísť': 'ít', 'bol': 'byl', 'bola': 'byla', 'boli': 'byli', 'bolo': 'bylo', 'hovoria': 'vravja', 'povedal': 'pravil', 'dnes': 'dneska', 'odtiaľ': 'stadzál', 'kde': 'kaj', 'nie': 'ni', 'viem': 'vím', 'nemám': 'ni mám' };
export const nar = t => t.replace(/[A-Za-zÀ-ž]+/g, w => { const q = N[w.toLowerCase()]; return !q ? w : w[0] == w[0].toUpperCase() ? q[0].toUpperCase() + q.slice(1) : q; }).replace(/€/g, ' eur');
let vo = null; const load = () => { try { const L = SS.getVoices(); vo = L.find(v => /^sk/i.test(v.lang)) || L.find(v => /^cs/i.test(v.lang)) || null; } catch { } }; if (SS) { load(); try { SS.onvoiceschanged = load; } catch { } }
G.hasVoice = () => !!vo; let until = 0;
export function speak(t, pitch = 1, prio = 1) { // vráti odhad dĺžky v sekundách
  const len = 1.2 + t.length * .068; if (G.muted) return len; if (!vo || !G.set?.dab || document.hidden) { synth(t, pitch); return len; } if (!prio && SS.speaking) return 0;
  try { SS.cancel(); const u = new SpeechSynthesisUtterance(nar(t)); u.voice = vo; u.lang = vo.lang; u.pitch = Math.max(.1, Math.min(2, pitch)); u.rate = 1.08; u.volume = .95; G.duck = 1; u.onend = u.onerror = () => { if (utt == u) G.duck = 0; }; utt = u; until = performance.now() + len * 1400; SS.speak(u); } catch { synth(t, pitch); } return len;
}
let utt; export const hush = () => { try { SS?.cancel(); } catch { } G.duck = 0; };
G.unlockVoice = () => { if (!SS) return; load(); try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; SS.speak(u); } catch { } };

/* ---------- vysielanie: nahrávky, volania do štúdia a pesničky (zoznam je vo vysielanie.js) ---------- */
const X = G.x; X.radio ||= {}; const KTO = { E: 'Edo Vlnka', S: 'Správy', R: 'Reklama', D: 'Dedo na linke', B: 'Babka na linke', J: 'Mladý na linke', G: 'Pani na linke', F: 'Chlap na linke', T: 'Tonka z Oščadnice', M: 'MC Kolóna' };
// náhodne, ale kým nezaznie všetko z druhu, nič sa neopakuje (pamätá si to aj po uložení)
const vrece = (druh, L) => { const u = X.radio[druh] ||= []; let V = L.filter(q => !u.includes(q)); if (!V.length) { const p = u[u.length - 1]; u.length = 0; V = L.filter(q => q != p); } const q = pick(V.length ? V : L); u.push(q); return q; };
const nah = k => { const L = Object.keys(RAD).filter(q => RAD[q].k == k); return L.length ? { id: vrece(k, L) } : null; };
const HRAJ = { 1: ['polka', 'honky', 'clowns', 0], 2: ['golf', 'synth', 'now', 'thugs', 1], 3: ['kolona', 'home', 'surr', 2], 4: ['valcik', 'polka', 'honky', 'clowns', 0], 5: ['rap', 'dnb', 'golf', 'thugs', 'reign'] }; let slovo = 0; // číslo = pôvodná syntetická melódia
const PRG = ['hi', 'song', 's', 'r', 'v', 'song', 'p', 'r', 'vtip', 'song', 's', 'v', 'r', 'song', 'vtip', 'p', 'r', 'song', 'hi', 'v']; let pi = 0, rad = [];
const pocas = () => (jamOn() && R() < .7 && nah('p:kolona')) || (G.time > 17 && R() < .4 && nah('p:krcma')) || nah('p:' + (G.flood > .5 ? 'povoden' : G.wx)) || nah('p:jasno');
function dalsie(st) {
  if (st > 3 && (slovo ^= 1)) { const q = nah('t' + st); if (q) return q; } // medzi pesničkami hovorí moderátor stanice
  if (st) { const q = vrece('st' + st, HRAJ[st]); return typeof q == 'number' ? { syn: q, d: 45 } : { hit: q }; }
  if (rad.length) return rad.shift(); const k = PRG[pi++ % PRG.length]; if (k == 'song') { const h = vrece('hit', Object.keys(HIT).filter(h => RAD['u_' + h])); rad.push({ hit: h }); return { id: 'u_' + h }; } if (k == 's') return nah('s:' + newsKey()) || nah('s:nic'); if (k == 'p') return pocas(); if (k == 'v') sfx('zvoni'); return nah(k);
}
let cur = null, tm = 1, bolo = -1; const pam = {}, el = () => $('rad'), tit = (a, b) => { if (a) { if ($('radW').textContent != a) $('radW').textContent = a; if ($('radT').textContent != b) $('radT').textContent = b; } const c = a ? 'on' : ''; if (el().className != c) el().className = c; };
function pusti(q, od = 0) { cur = { ...q, t: od, w: 0, ok: 0, d: q.hit ? HIT[q.hit][2] : q.id ? RAD[q.id].d : q.d }; if (q.syn !== undefined) { cur.ok = 1; G.radioSong = q.syn; return; } if (q.id) G.radioSong = pick([0, 2]); const c = cur; nahraj(`radio/${q.hit ? 'h_' + q.hit : q.id}.mp3`).then(b => { if (c != cur) return; c.buf = b; }).catch(() => { c.zle = 1; }); }
function stop() { if (!cur) return; cur.zv?.stop(); cur = null; G.rec = 0; G.radS = 0; tit(''); }
G.radNow = () => cur && { id: cur.id, hit: cur.hit, syn: cur.syn, t: cur.t, d: cur.d, hra: !!cur.zv, ok: cur.ok, zle: cur.zle };
export function stepRadio(dt) {
  if (G.duck && performance.now() > until) G.duck = 0; const P = G.player, v = P.veh, st = v && !v.rig && !v.T.quiet && G.station < 6 && !G.run?.d.noRadio ? G.station : !v && G.homeRadio ? 0 : -1;
  if (st != bolo) { if (cur && bolo >= 0) pam[bolo] = cur.hit && cur.d - cur.t > 12 ? { hit: cur.hit, od: cur.t } : null; stop(); bolo = st; tm = .5; if (st >= 0 && pam[st]) { pusti(pam[st], pam[st].od); pam[st] = null; } }
  if (st < 0) return; hlasitost(G.dialog || G.duck ? .16 : 1);
  if (!cur) { if ((tm -= dt) > 0) return; const q = dalsie(st); if (!q) return; pusti(q); }
  const c = cur; if (!c.ok) { c.w += dt; if (c.buf) { c.zv = hraj(c.buf, c.t, c.hit ? .62 : 1.15); c.ok = 1; } else if (c.zle || c.w > 9) { if (c.hit) { pusti({ syn: [0, 2, 1][R() * 3 | 0], d: 40 }); return; } c.ok = 1; } else return; }
  c.t += dt; const r = c.id && RAD[c.id]; G.rec = c.hit || (r && r.k == 'v') ? 1 : 0; G.radS = r && r.k != 'v' ? 1 : 0;
  if (G.dialog || G.paused) tit(''); else if (r) { let l = r.l[0]; for (const q of r.l) if (q[2] <= c.t + .05) l = q; tit(r.k == 'r' ? 'Reklama' : KTO[l[0]], l[1]); } else if (c.hit && c.t < 7) tit('Hrá', `${HIT[c.hit][0]} (${HIT[c.hit][1]})`); else tit('');
  if (c.zv?.koniec || c.t > c.d + (c.zv ? 3 : .6)) { stop(); tm = r?.k == 'v' ? 1 : .55; }
}
