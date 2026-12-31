// Svet si pamätá: klebety, noviny v rádiu, obecný rozhlas, plagáty aj socha
import { THREE, G, p, mesh, on, dist2, rr, R, pick } from './core.js';
import { hAt, mkSign } from './world.js';
import { at } from './layout.js';
const X = G.x; X.log ||= []; X.cnt ||= {};
const last = {}; G.log = (k, x, z, n) => { X.cnt[k] = (X.cnt[k] || 0) + 1; if (last[k] && G.now - last[k] < 40) return; last[k] = G.now || .01; X.log.push({ k, m: n || G.placeName?.(x ?? G.player.x, z ?? G.player.z) || 'Krásno', d: X.day || 0, h: Math.floor(G.time), r: 0 }); if (X.log.length > 14) X.log.shift(); };
// klebeta (ulica) a správa (rádio); $ = miesto
const T = {
  stena: [['Videl si tú dieru v stene? Vraj tam vošiel sám dom.', 'Pri mieste $ chýba kus fasády. A slušnosť.'], ['Neznámy páchateľ poškodil budovu pri mieste $. Murár Emil hovorí o najlepšom roku kariéry.', 'Pri mieste $ pribudla v stene diera. Obec ju zapíše ako okno.']],
  vybuch: [['Počul si ten rachot? Mne spadla z poličky svätá Anna.', 'Vraj vybuchla kapusta. Už ani zeleninu nemôžeš veriť.'], ['Pri mieste $ zaznel výbuch. Hasiči prišli, dali si pivo a odišli.', 'Seizmológovia namerali pri mieste $ štyri stupne kapustovej stupnice.']],
  bitka: [['Tu sa už človek bojí vyjsť bez valašky.', 'Vraj niekoho vypleskali pri mieste $. Asi si zaslúžil.'], ['Pri mieste $ došlo k výmene názorov. Názor mal rúčku z jaseňa.', 'Polícia hľadá svedkov bitky pri mieste $. Svedkovia hľadajú zuby.']],
  kradez: [['Schovaj si peňaženku, chodí tu jeden v klobúku.'], ['Pri mieste $ zmizla peňaženka. Našla sa prázdna, takže v poriadku.']],
  auto: [['Už aj autá tu lietajú. Bez diaľnice!'], ['Pri mieste $ zhorelo vozidlo. Majiteľ tvrdí, že predtým bolo na tom horšie.']],
  plot: [['Mne niekto prešiel cez plot. Už tretíkrát.'], ['Združenie majiteľov plotov žiada zvýšenú ochranu. Pri mieste $ padol ďalší.']],
  misia: [['Vraj si pomohol. Alebo nepomohol. Tak či tak sa o tom hovorí.'], ['Dobrá správa: $ je vybavené. Kto to spravil, vie celá dolina, len úrad nie.']],
  semafor: [['Na moste cez Bystricu je vraj semafor. Náš prvý. Alebo druhý.', 'Stál som na červenej tak dlho, že mi vyšla STK.'], ['Na moste cez Bystricu mešká semafor. Vodiči založili spolok a volia predsedu.', 'Niekto pri mieste $ prešiel na červenú. Semafor sa cíti prehliadaný.']],
  povoden: [['Mám v pivnici pstruha. Teda, prenajímam mu ju.'], ['Kysuca sa vyliala z brehov. Vodohospodári odporúčajú vyššiu pivnicu.']],
  blato: [['Zase tam niekto uviazol v poli. Traktor má žatvu.'], ['Pri mieste $ zapadlo v blate auto. Vodič nadával po kysucky, blato nerozumelo.']],
  preteky: [['V noci tu jazdili jak v telke!'], ['Nelegálne preteky pri mieste $ skončili víťazstvom kohosi v klobúku.']], lupez: [['Počul si o tej lúpeži? Vraj partia od Imra.'], ['Smelá lúpež pri mieste $! Páchatelia zanechali lístok „Vrátime sa po zvyšok“.']],
  vojna: [['Čadčania sem už nechodia. Alebo až zajtra.'], ['Boj o štvrť $ pokračuje. Vlajka sa mení častejšie než počasie.']], kapusta: [['Tá nová kapustnica má grády, ogar.'], ['V okolí miesta $ sa opäť predáva podozrivo dobrá kapustnica.']], zviera: [['Kozy v škole! Konečne niekto dával pozor.'], ['Zvieratá sú späť na dvore. Koza Žofka dostala dvojku zo správania.']], foto: [['Nefoť ma, mám natáčky.'], ['Na pohľadniciach z Kysúc pribudol nový záber: $.']]
};
export const gossip = () => { const L = X.log.filter(q => (X.day || 0) - q.d < 3 && T[q.k]); if (!L.length) return ''; const q = pick(L.slice(-5)); return pick(T[q.k][0]).replace('$', q.m); };
export const news = () => { const q = X.log.find(q => !q.r && T[q.k]); if (!q) return ''; q.r = 1; return pick(T[q.k][1]).replace('$', q.m); };
export const newsKey = () => { const q = X.log.find(q => !q.r && T[q.k]); if (!q) return 'nic'; q.r = 1; return q.k; }; G.gossip = gossip;
on('ko', a => { if (!a.beast && a.killer === G.player || (!a.beast && a.prov)) G.log('bitka', a.x, a.z); }); on('crime', c => { if (c.a && !c.a.beast && c.w > .4) G.log('bitka', c.a.x, c.a.z); }); on('vehDead', v => { if (!v.rig) G.log('auto', v.x, v.z); }); on('broken', d => { if (d.o.name == 'plot') G.log('plot', d.x, d.z); });
let po, so, t = 0, d0 = -1; export function initOhlas() {
  const S = (x, z, ry) => { const g = new THREE.Group(); g.add(mesh([p('box', '#6b4c2f', [.14, 2.4, .14], [-.8, 1.2, 0]), p('box', '#6b4c2f', [.14, 2.4, .14], [.8, 1.2, 0]), p('box', '#e6d6ae', [1.9, 1.9, .08], [0, 1.75, 0])])); const a = mkSign('HĽADÁ SA', 1.7, .5, '#e6d6ae', '#7a1f14', 'odmena: polka prasaťa'); a.position.set(0, 2.35, .06); g.add(a); g.add(mesh([p('sph', '#e8b48c', [.5, .62, .1], [0, 1.62, .06]), p('box', '#1d1a17', [.95, .07, .1], [0, 1.92, .07]), p('box', '#1d1a17', [.55, .26, .1], [0, 2.05, .07]), p('box', '#4b3526', [.32, .07, .1], [0, 1.52, .11])])); g.position.set(x, hAt(x, z), z); g.rotation.y = ry; g.visible = false; G.scene.add(g); return g; };
  po = [S(...at('cen', -9, 11), 2.4), S(...at('obchod', -14, 13), 1.2), S(...at('kostol', -17, -9), 1.6)];
  so = new THREE.Group(); so.add(mesh([p('box', '#b9b3a4', [2.2, 1.2, 2.2], [0, .6, 0]), p('box', '#cfc9b9', [1.7, .3, 1.7], [0, 1.35, 0]), ...[['caps', [.55, .5, .4], [0, 2.75, 0]], ['caps', [.2, .5, .2], [-.15, 1.85, 0]], ['caps', [.2, .5, .2], [.15, 1.85, 0]], ['sph', [.36, .42, .38], [0, 3.42, 0]], ['cyl', [.66, .04, .66], [0, 3.6, 0]], ['taper', [.44, .22, .44], [0, 3.72, 0]], ['caps', [.17, .35, .17], [.38, 2.8, .12]], ['log', [.08, 2.2, .08], [.5, 2.9, .28]], ['box', [.08, .2, .42], [.5, 3.9, .38]], ['ico', [.5, .45, .5], [-.5, 2.6, .25]]].map(q => p(q[0], '#c9a14a', q[1], q[2], { g: -1 }))])); const n = mkSign('NÁŠ OGAR', 1.8, .5, '#b9b3a4', '#2a1d14', 'od vďačných Kysúc'); n.position.set(0, .7, 1.12); so.add(n); const [x, z] = at('cen', -11, -1); so.position.set(x, hAt(x, z), z); so.rotation.y = 1.2; so.visible = false; G.scene.add(so);
}
export function stepOhlas(dt) {
  if ((t -= dt) > 0) return; t = 1.5; const far = g => Math.hypot(g.position.x - G.player.x, g.position.z - G.player.z) > 40; for (const g of po) if (g.visible != (G.karma <= -40) && far(g)) g.visible = !g.visible; if (so.visible != (G.karma >= 60) && far(so)) so.visible = !so.visible;
  if (d0 != X.day && G.time > 7 && G.time < 9) { d0 = X.day; const n = G.damages(); if (n > 2 && !G.run) { G.announce(`Haló, haló! V obci máme ${n} dier v stenách. Páchateľ nech sa prihlási na úrade, dostane faktúru a kávu.`); G.sfx('rozhlas'); } }
}
