// Rádio Kysuce a dabing: moderátor, falošné reklamy, správy o tom, čo si vyviedol
import { G, rr, R, pick, dist2 } from './core.js';
import { news } from './ohlas.js';
import { DNI, den, kto } from './rezim.js';
import { WX } from './pocasie.js';
import { talk as synth, sfx } from './audio.js';
import { jamOn } from './places.js';
const $ = i => document.getElementById(i), SS = self.speechSynthesis;
/* nárečie: titulky ostávajú spisovne, hlas hovorí po našom */
const N = { 'čo': 'co', 'niečo': 'neco', 'nič': 'nic', 'prečo': 'preco', 'teraz': 'včil', 'ešte': 'ešče', 'keď': 'ked', 'áno': 'hej', 'veľmi': 'strašne', 'poď': 'poj', 'choď': 'iď', 'pozri': 'kukaj', 'sme': 'zme', 'všetci': 'šeci', 'všetko': 'šecko', 'všetkým': 'šeckým', 'dievča': 'dzivča', 'chlapec': 'ogar', 'chlapče': 'ogar', 'zemiaky': 'zemáky', 'zemiakmi': 'zemákami', 'ľudia': 'ludé', 'deti': 'decka', 'dobre': 'dobre', 'pekne': 'pjekne', 'potom': 'potem', 'cez': 'bez', 'lebo': 'bo', 'pretože': 'bo', 'niekto': 'nekdo', 'nikto': 'nikdo', 'kto': 'kdo', 'aký': 'jaký', 'ako': 'jak', 'tak': 'tak', 'ísť': 'ít', 'bol': 'byl', 'bola': 'byla', 'boli': 'byli', 'bolo': 'bylo', 'hovoria': 'vravja', 'povedal': 'pravil', 'dnes': 'dneska', 'odtiaľ': 'stadzál', 'kde': 'kaj', 'nie': 'ni', 'viem': 'vím', 'nemám': 'ni mám' };
export const nar = t => t.replace(/[A-Za-zÀ-ž]+/g, w => { const q = N[w.toLowerCase()]; return !q ? w : w[0] == w[0].toUpperCase() ? q[0].toUpperCase() + q.slice(1) : q; }).replace(/€/g, ' eur');
let vo = null; const load = () => { try { const L = SS.getVoices(); vo = L.find(v => /^sk/i.test(v.lang)) || L.find(v => /^cs/i.test(v.lang)) || null; } catch { } }; if (SS) { load(); try { SS.onvoiceschanged = load; } catch { } }
G.hasVoice = () => !!vo; let until = 0;
export function speak(t, pitch = 1, prio = 1) { // vráti odhad dĺžky v sekundách
  const len = 1.2 + t.length * .068; if (G.muted) return len; if (!vo || !G.set?.dab || document.hidden) { synth(t, pitch); return len; } if (!prio && SS.speaking) return 0;
  try { SS.cancel(); const u = new SpeechSynthesisUtterance(nar(t)); u.voice = vo; u.lang = vo.lang; u.pitch = Math.max(.1, Math.min(2, pitch)); u.rate = 1.08; u.volume = .95; G.duck = 1; u.onend = u.onerror = () => { if (cur == u) G.duck = 0; }; cur = u; until = performance.now() + len * 1400; SS.speak(u); } catch { synth(t, pitch); } return len;
}
let cur; export const hush = () => { try { SS?.cancel(); } catch { } G.duck = 0; };
G.unlockVoice = () => { if (!SS) return; load(); try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; SS.speak(u); } catch { } };

/* ---------- vysielanie ---------- */
const AD = ['Bolia vás kolená? Masť Jazvec! Neliečite sa, len voniate. V Tescu pri pečive.', 'Stavebniny U Bagra: cement, piesok, výhovorky. Diaľnicu nemáme, ale tehly áno.', 'Hľadáte lásku? Zoznamka Kopanica. Prvé rande grátis, druhé pomáhate kydať.', 'Autobazár Poctivý Jano. Každé auto je po babke. Babka jazdila rely.', 'Slivovica Tatova slza. Jeden pohárik a rozumiete aj po čadčiansky.', 'Potrebujete pôžičku? Fero Automat. Úrok malý, Fero veľký.', 'Wellness Žilinka! Oblátka, avokádo a pocit nadradenosti už od osemdesiat eur.', 'Nová telenovela Kapusta a vášeň. Dnes: Milka zistí, že otec prasaťa je švagor.', 'Krčma Lapek hľadá čašníka. Požiadavky: dve ruky. Stačí jedna, ak je poctivá.', 'Kurz angličtiny pre pokročilých ogarov. Lekcia prvá: Šak počkaj.'];
const JOK = ['Volá nám poslucháč z Povinej, vraj stojí v kolóne od rána. Zdravíme. Od včerajšieho rána.', 'Poslucháčka Hela hľadá sliepku. Reaguje na meno Dolores a na kukuricu.', 'Dostali sme list. Bol to šek za elektrinu.', 'Gratulujeme dedovi Vendelovi k osemdesiatke. Želá si pokoj a motorovku.', 'Práve som pozrel z okna. Pekné. Idem naspäť.', 'Jeden poslucháč sa pýta, kedy bude diaľnica. Ďalšia pesnička.'];
const HI = ['Počúvate Rádio Kysuce, stoštyri celé kapusta.', 'Rádio Kysuce. Signál máme všade, kde je kopec nízky.', 'Dobrý deň aj ostatným. Tu je Rádio Kysuce a váš Edo Vlnka.'];
let i = 0, tm = 1, on = false; const SONG = [0, 2, 0, 1];
function info() { const L = [`Je ${DNI[den()].toLowerCase()}, ${Math.floor(G.time)} hodín. ${WX[G.wx].n}${G.flood > .5 ? ', Kysuca je vonku z koryta' : ''}.`]; if (jamOn()) L.push('Na hlavnej stojí kolóna od Oškerdy po Vianoce.'); const k = kto('krcma'); if (k.length) L.push(`V Lapeku už sedí ${pick(k)}, tak ho nečakajte s večerou.`); const g = G.empNews?.(); if (g) L.push(g); return L.join(' '); }
function next() { const s = i++ % 6; if (s == 0) return ['Edo Vlnka', pick(HI)]; if (s == 1) return ['Správy', news() || 'Dnes sa nič nestalo. Redakcia je sklamaná, ale verí v teba.']; if (s == 2) return ['Reklama', pick(AD)]; if (s == 3) return null; if (s == 4) return ['Počasie a cesty', info()]; return ['Edo Vlnka', pick(JOK)]; }
export function stepRadio(dt) {
  if (G.duck && performance.now() > until) G.duck = 0; const P = G.player, v = P.veh, a = !!(v && !v.rig && !v.T.quiet && G.station == 0) || !!G.homeRadio; if (a != on) { on = a; if (!on) { if (G.radS) hush(); $('rad').className = ''; } else tm = .6; } if (!on) return; if (G.dialog || G.run?.d.noRadio) { $('rad').className = ''; return; } if ((tm -= dt) > 0) return;
  const q = next(); G.radioSong = SONG[(i / 6 | 0) % 4]; if (!q) { $('rad').className = ''; G.radS = 0; tm = 22; return; } $('radW').textContent = q[0]; $('radT').textContent = q[1]; $('rad').className = 'on'; G.radS = 1; tm = speak(q[1], q[0] == 'Reklama' ? 1.35 : q[0] == 'Správy' ? .85 : 1.05) + .9; if (!vo) tm = Math.max(tm, 3 + q[1].length * .05);
}
