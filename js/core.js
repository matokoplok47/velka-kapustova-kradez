// Jadro: zdieľaný stav, náhoda, stavebnica dielov, materiály, fyzika, častice
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, CANNON };

export const V3 = THREE.Vector3;
export const G = { actors: [], vehicles: [], destr: [], pickups: [], projectiles: [], dyn: [], sys: [], x: { day: 0 }, time: 9, paused: true, on: {} };
export const U = {
  uTime: { value: 0 }, uMokro: { value: 0 }, uNight: { value: 0 }, uPlayer: { value: new V3() },
  uSun: { value: new V3(.5, .6, .3) }, uSunCol: { value: new THREE.Color(1, .95, .85) }
};
// spoločné kúsky shaderov pre grafické štýly
export const FLAT_H = 'uniform float uFlat,uFlL;uniform vec3 uShC,uLitC;', FLAT = `if(uFlat>.01){vec3 dd=max(diffuseColor.rgb,vec3(.012));float L=dot(outgoingLight/dd,vec3(.3333));vec3 tt=mix(uShC,vec3(.8),smoothstep(.45,.49,L));tt=mix(tt,uLitC*1.12,smoothstep(.93,.97,L));outgoingLight=mix(outgoingLight,dd*tt*uFlL,uFlat*(1.-smoothstep(.7,.9,dot(totalEmissiveRadiance/dd,vec3(.3333)))));}
#include <opaque_fragment>`, SNAP = `#include <project_vertex>
 if(uSnap>0.&&gl_Position.w>.2){vec3 sn=gl_Position.xyz/gl_Position.w;sn.xy=floor(sn.xy*uSnap+.5)/uSnap;gl_Position.xyz=sn*gl_Position.w;}`;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function RNG(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const R = Math.random;
export const rr = (a, b) => a + R() * (b - a);
export const pick = a => a[R() * a.length | 0];
const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export const fbm = (x, y) => noise(x, y) * .5 + noise(x * 2.1, y * 2.1) * .28 + noise(x * 4.3, y * 4.3) * .15 + noise(x * 9, y * 9) * .07;

// udalosti medzi modulmi
export const on = (e, f) => (G.on[e] ||= []).push(f);
export const emit = (e, a) => (G.on[e] || []).forEach(f => f(a));

/* ---------- Stavebnica: každý model je zoznam dielov, pri zničení sa z dielov stanú trosky ---------- */
const prism = (() => {
  const g = new THREE.BufferGeometry(), a = [-.5, 0, .5], b = [.5, 0, .5], c = [0, 1, .5], d = [-.5, 0, -.5], e = [.5, 0, -.5], f = [0, 1, -.5];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...e, ...d, ...f, ...b, ...e, ...f, ...b, ...f, ...c, ...d, ...a, ...c, ...d, ...c, ...f, ...d, ...e, ...b, ...d, ...b, ...a], 3));
  g.computeVertexNormals(); return g;
})();
const ni = g => g.index ? g.toNonIndexed() : g;
const UG = {
  box: ni(new THREE.BoxGeometry(1, 1, 1)), rbox: ni(new RoundedBoxGeometry(1, 1, 1, 2, .16)),
  cyl: ni(new THREE.CylinderGeometry(.5, .5, 1, 10)), wheel: ni(new THREE.CylinderGeometry(.5, .5, 1, 18)), log: ni(new THREE.CylinderGeometry(.5, .5, 1, 7)),
  cone: ni(new THREE.ConeGeometry(.5, 1, 10)), pyr: ni(new THREE.ConeGeometry(.7071, 1, 4).rotateY(Math.PI / 4)), taper: ni(new THREE.CylinderGeometry(.32, .5, 1, 12)),
  sph: ni(new THREE.SphereGeometry(.5, 14, 10)), ico: ni(new THREE.IcosahedronGeometry(.5, 1)), caps: ni(new THREE.CapsuleGeometry(.5, 1, 4, 10)),
  tor: ni(new THREE.TorusGeometry(.42, .08, 6, 16)), prism
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _n = new THREE.Matrix3(), _v = new V3(), _c = new THREE.Color();
// p(tvar, farba, [rozmer], [pozícia], {r:[rx,ry,rz], g:žiara (0-1 v noci, 2 stále, -1 lesk), j:kývanie vrcholov})
export const p = (s, c, d, o, x = {}) => ({ s, c, d, o, r: x.r || [0, 0, 0], g: x.g || 0, j: x.j || 0 });
// Dve plochy presne na sebe blikajú (z-fighting). Neskorší diel preto vždy o kúsok vytlačíme pred ten skorší.
const FLATS = { box: [1, 1, 1], rbox: [1, 1, 1], prism: [0, 0, 1], cyl: [0, 1, 0], wheel: [0, 1, 0], log: [0, 1, 0], taper: [0, 1, 0] };
const _qa = new THREE.Quaternion(), _ea = new THREE.Euler(), _d = new V3();
export function tidy(parts) {
  const n = parts.length; if (n < 2 || n > 400 || parts[0].ok) return parts; const L = parts.map(q => ({ ...q, d: [...q.d], ok: 1 }));
  for (let j = 1; j < n; j++) { const B = L[j], fb = FLATS[B.s]; if (!fb) continue; const mn = Math.min(...B.d), step = Math.min(.022, mn * .14 + .002); _qa.setFromEuler(_ea.set(...B.r)).invert();
    for (let pass = 0; pass < 4; pass++) { let hit = false; for (let i = 0; i < j; i++) { const A = L[i], fa = FLATS[A.s]; if (!fa || (A.c === B.c && A.g === B.g) || Math.abs(A.r[0] - B.r[0]) + Math.abs(A.r[1] - B.r[1]) + Math.abs(A.r[2] - B.r[2]) > 1e-4) continue;
        _d.set(B.o[0] - A.o[0], B.o[1] - A.o[1], B.o[2] - A.o[2]).applyQuaternion(_qa); const e = [_d.x, _d.y + (B.s == 'prism' ? B.d[1] / 2 : 0) - (A.s == 'prism' ? A.d[1] / 2 : 0), _d.z]; const ov = k => (A.d[k] + B.d[k]) / 2 - Math.abs(e[k]); const o = [ov(0), ov(1), ov(2)]; if (o[0] < -.02 || o[1] < -.02 || o[2] < -.02) continue;
        for (let k = 0; k < 3; k++) { if (!fa[k] || !fb[k]) continue; const u = (k + 1) % 3, w = (k + 2) % 3; if (o[u] < .02 || o[w] < .02) continue; for (const s of [-1, 1]) { const df = (e[k] + s * B.d[k] / 2 - s * A.d[k] / 2) * s; if (Math.abs(df) < step * .75) { B.d[k] += 2 * (step - df); hit = true; } } } }
      if (!hit) break; } }
  return L;
}
export function build(parts, center) {
  if (!center) parts = tidy(parts);
  let n = 0; for (const q of parts) n += UG[q.s].attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), W = new Float32Array(n); let k = 0;
  for (const q of parts) {
    const g = UG[q.s], a = g.attributes.position, b = g.attributes.normal;
    _m.compose(_v.set(...(center ? [0, 0, 0] : q.o)), _q.setFromEuler(_e.set(...(center ? [0, 0, 0] : q.r))), new V3(...q.d)); _n.getNormalMatrix(_m); _c.set(q.c);
    for (let i = 0; i < a.count; i++, k++) {
      _v.fromBufferAttribute(a, i);
      if (q.j) { const h = hash(_v.x * 97 | 0, (_v.y * 53 | 0) * 31 + (_v.z * 89 | 0)) - .5; _v.x += h * q.j; _v.z -= h * q.j; _v.y += h * q.j * .5; }
      _v.applyMatrix4(_m).toArray(P, k * 3);
      _v.fromBufferAttribute(b, i).applyMatrix3(_n).normalize().toArray(N, k * 3);
      _c.toArray(C, k * 3); W[k] = q.g;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aGlow', new THREE.BufferAttribute(W, 1));
  return g;
}
// presun dielov (pre zlučovanie statických budov)
export function place(parts, x, y, z, ry = 0) {
  const base = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(1, 1, 1));
  return parts.map(q => {
    const v = new V3(...q.o).applyMatrix4(base), qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...q.r))), e = new THREE.Euler().setFromQuaternion(qq);
    return { ...q, o: [v.x, v.y, v.z], r: [e.x, e.y, e.z] };
  });
}

/* ---------- Shadery ---------- */
// Tieň sa ku kraju mapy tieňov plynulo stratí, inak je na zemi vidno hranu, ktorá chodí s hráčom
{ const k = 'return mix( 1.0, shadow, shadowIntensity );', s = THREE.ShaderChunk.shadowmap_pars_fragment, i = s.indexOf(k); if (i > 0) THREE.ShaderChunk.shadowmap_pars_fragment = s.slice(0, i) + 'vec2 sEd = abs( shadowCoord.xy - 0.5 ) * 2.0; return mix( 1.0, shadow, shadowIntensity * ( 1.0 - smoothstep( 0.8, 0.98, max( sEd.x, sEd.y ) ) ) );' + s.slice(i + k.length); else console.warn('tien: iná verzia three'); }
// Výšková hmla: v doline sedí hustejšie
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogDepth=-mvPosition.z; vFogW=(inverse(viewMatrix)*mvPosition).xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW; uniform float fogDensity;\n#endif';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
 float fh=exp(-max(vFogW.y,0.)*.03)*1.05+.3;
 float ff=1.-exp(-vFogDepth*fogDensity*fh);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(ff,0.,.91));
#endif`;
export const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.15+vn(p*9.1)*.07;}`;
export function patch(mat, { wind = 0, glow = true } = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      ${glow ? 'attribute float aGlow;' : ''} varying float vGl; varying vec3 vOP; uniform float uTime,uSnap;`).replace('#include <project_vertex>', SNAP)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vGl=${glow ? 'aGlow' : '0.'}; vOP=position;
      ${wind ? `#ifdef USE_INSTANCING
        vec3 ip=instanceMatrix[3].xyz; float hh=max(position.y-1.,0.);
        float w=sin(uTime*1.1+ip.x*.07+ip.z*.05)*.6+sin(uTime*2.7+ip.x*.3+position.y)*.25;
        transformed.x+=w*hh*hh*${wind.toFixed(4)}; transformed.z+=w*.6*hh*hh*${wind.toFixed(4)};
      #endif`: ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vGl; varying vec3 vOP; uniform float uNight,uTime; ${FLAT_H} ${GLSL_NOISE}`).replace('#include <opaque_fragment>', FLAT)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float okn=0.; if(vGl>.3&&vGl<1.05&&vOP.x<1400.&&abs(diffuseColor.r-1.)+abs(diffuseColor.g-.694)+abs(diffuseColor.b-.254)<.09){ okn=1.; float de=1.-smoothstep(.05,.45,uNight); vec3 vd=normalize(vOP-cameraPosition), nn=normalize(cross(dFdx(vOP),dFdy(vOP))); float up=reflect(vd,nn).y; vec3 sk=mix(vec3(.10,.13,.10),mix(vec3(.50,.60,.66),vec3(.16,.33,.56),smoothstep(.1,.7,up)),smoothstep(-.04,.1,up+(vn(vOP.xz*.6+vOP.y*.4)-.5)*.12)); float za=step(.62,h21(floor(vOP.xz*.31)+floor(vOP.y*.33)*7.)); vec3 sklo=mix(vec3(.035,.045,.055),sk,.62); sklo=mix(sklo,vec3(.52,.49,.44),za*.45); diffuseColor.rgb=mix(diffuseColor.rgb,sklo,de*(1.-uFlat*.35)); }
      { vec3 fw=fwidth(vOP); float px=max(fw.x,max(fw.y,fw.z)), n1=mix(vn(vOP.xz*3.1+vOP.y*2.3),.5,smoothstep(.1,.3,px)), n2=mix(vn(vec2(vOP.x+vOP.z,vOP.y)*vec2(1.3,9.)),.5,smoothstep(.03,.1,px)); if(vGl>-.5) diffuseColor.rgb*=mix(.86+.17*n1+.09*n2,1.,uFlat); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      if(vGl<-.5) roughnessFactor=.22; if(okn>.5) roughnessFactor=.16;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*(vGl>1.5?3.:max(vGl,0.)*uNight*2.4);
      { float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.); totalEmissiveRadiance+=diffuseColor.rgb*rim*.14*(1.-uNight*.7); }`);
  };
  mat.customProgramCacheKey = () => 'p' + wind + glow; return mat;
}
export const MAT = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: .02 }));
export const MAT_TREE = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true }), { wind: .0035 });
export const MAT_GLASS = new THREE.MeshStandardMaterial({ color: 0x8fd6e8, roughness: .05, metalness: .3, transparent: true, opacity: .45 });
export function mesh(parts, mat = MAT) { const m = new THREE.Mesh(Array.isArray(parts) ? build(parts) : parts, mat); m.castShadow = m.receiveShadow = true; return m; }
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

/* ---------- Kolízie (priestorová mriežka) ---------- */
const CELL = 12, grid = new Map(), key = (i, j) => i * 4096 + j;
export function addCol(c) { // {x,z,r} alebo {x,z,hx,hz,ry}, y0,y1, ref
  const e = c.r || Math.hypot(c.hx, c.hz); c.cells = []; if (c.hx) { c.cs = Math.cos(c.ry || 0); c.sn = Math.sin(c.ry || 0); }
  for (let i = Math.floor((c.x - e) / CELL); i <= Math.floor((c.x + e) / CELL); i++) for (let j = Math.floor((c.z - e) / CELL); j <= Math.floor((c.z + e) / CELL); j++) {
    const k = key(i + 100, j + 100); if (!grid.has(k)) grid.set(k, new Set()); grid.get(k).add(c); c.cells.push(k);
  } return c;
}
export function delCol(c) { c && c.cells.forEach(k => grid.get(k)?.delete(c)); }
const seen = new Set();
export function near(x, z, r, f) {
  seen.clear();
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
    const s = grid.get(key(i + 100, j + 100)); if (s) for (const c of [...s]) if (!seen.has(c)) { seen.add(c); f(c); }
  }
}
export function inside(c, x, z, pad = 0) {
  const dx = x - c.x, dz = z - c.z; if (c.r) return Math.hypot(dx, dz) < c.r + pad;
  return Math.abs(dx * c.cs - dz * c.sn) < c.hx + pad && Math.abs(dx * c.sn + dz * c.cs) < c.hz + pad;
}
// vytlačí kruh von z prekážok; onHit vráti true = prekážku ignoruj
export function collide(o, r, h, onHit) {
  let hit = false;
  near(o.x, o.z, r, c => {
    if (c.floor || o.y >= c.y1 - .35 || o.y + h < c.y0) return;
    const dx = o.x - c.x, dz = o.z - c.z; let px, pz, d;
    if (c.r) { d = Math.hypot(dx, dz); if (d > c.r + r) return; const k = d || .01; px = dx / k; pz = dz / k; d = c.r + r - d; }
    else {
      const lx = dx * c.cs - dz * c.sn, lz = dx * c.sn + dz * c.cs, qx = clamp(lx, -c.hx, c.hx), qz = clamp(lz, -c.hz, c.hz); let ex = lx - qx, ez = lz - qz, e = Math.hypot(ex, ez);
      if (e > r) return;
      if (e < 1e-4) { const a = c.hx - Math.abs(lx), b = c.hz - Math.abs(lz); if (a < b) { ex = Math.sign(lx) || 1; ez = 0; d = a + r; } else { ez = Math.sign(lz) || 1; ex = 0; d = b + r; } } else { ex /= e; ez /= e; d = r - e; }
      px = ex * c.cs + ez * c.sn; pz = -ex * c.sn + ez * c.cs;
    }
    if (onHit && onHit(c, px, pz)) return;
    o.x += px * d; o.z += pz * d; hit = true;
    if (o.vx !== undefined) { const vn = o.vx * px + o.vz * pz; if (vn < 0) { o.vx -= px * vn; o.vz -= pz * vn; } }
  }); return hit;
}

/* ---------- Tuhé telesá (cannon-es): kmene, trosky, kapusty ---------- */
export const phys = new CANNON.World({ gravity: new CANNON.Vec3(0, -15, 0) });
// do fyziky patria len budovy v okolí hráča; zvyšok mapy by ju len brzdil
let STAT = null, ox = 1e9, oz = 1e9; export function okolie() {
  const P = G.player; if (!STAT) { STAT = phys.bodies.filter(b => b.mass == 0 && b.shapes[0]?.type != CANNON.Shape.types.HEIGHTFIELD && b.shapes[0]?.type != CANNON.Shape.types.PLANE).map(b => ({ b, v: true })); ox = 1e9; }
  if (Math.hypot(P.x - ox, P.z - oz) < 30) return; ox = P.x; oz = P.z; for (const s of STAT) { const v = Math.hypot(s.b.position.x - ox, s.b.position.z - oz) < 110; if (v != s.v) { s.v = v; v ? phys.addBody(s.b) : phys.removeBody(s.b); } }
}
phys.broadphase = new CANNON.SAPBroadphase(phys); phys.allowSleep = true; phys.solver.iterations = 6; phys.defaultContactMaterial.friction = .5; phys.defaultContactMaterial.restitution = .15;
export const GRP = { G: 1, SMALL: 2, KIN: 4, BIG: 8 };
export function addDyn(obj, half, pos, quat, vel, o = {}) {
  const b = new CANNON.Body({ mass: o.mass || 5, position: new CANNON.Vec3(pos.x, pos.y, pos.z), shape: o.sphere ? new CANNON.Sphere(half[0]) : new CANNON.Box(new CANNON.Vec3(...half.map(v => Math.max(v, .05)))), linearDamping: .08, angularDamping: .15, collisionFilterGroup: o.big ? GRP.BIG : GRP.SMALL, collisionFilterMask: o.big ? 15 : GRP.G | GRP.KIN | GRP.BIG, sleepSpeedLimit: .4, sleepTimeLimit: .5 });
  if (quat) b.quaternion.set(quat.x, quat.y, quat.z, quat.w); if (vel) b.velocity.set(vel.x, vel.y, vel.z);
  const a = o.spin ?? 4; b.angularVelocity.set(rr(-a, a), rr(-a, a), rr(-a, a)); phys.addBody(b); G.scene.add(obj);
  const d = { obj, body: b, life: o.life || 14, off: o.off || 0, own: o.own !== false, upd: o.upd, end: o.end, small: !o.big }; G.dyn.push(d);
  const small = G.dyn.filter(q => q.small); if (small.length > (G.maxDebris || 90)) small[0].life = Math.min(small[0].life, .3);
  return d;
}
export function stepDyn(dt) {
  if (G.dyn.length) { okolie(); phys.step(1 / 60, dt, 3); }
  for (let i = G.dyn.length - 1; i >= 0; i--) {
    const d = G.dyn[i]; d.life -= dt; d.upd && d.upd(d, dt);
    d.obj.position.copy(d.body.position); d.obj.quaternion.copy(d.body.quaternion); if (d.off) d.obj.translateY(-d.off);
    if (d.life < .6 && !d.end) d.obj.scale.setScalar(Math.max(d.life / .6, .01));
    if (d.life <= 0 || d.body.position.y < -30) { phys.removeBody(d.body); G.scene.remove(d.obj); if (d.own) d.obj.geometry?.dispose(); G.dyn.splice(i, 1); d.end && d.end(d); }
  }
}

/* ---------- Ničiteľné objekty ---------- */
// o: hp, tough (rýchlosť*hmotnosť na prerazenie), hx,hz,h
// pôdorys viditeľných častí vo výške tela: kolízia nikdy nie je väčšia než to, čo vidíš
export function obrys(parts) { let X = 0, Z = 0; for (const q of parts) { const [a, b, c] = q.d, rot = q.r[0] || q.r[1] || q.r[2], m = rot ? Math.max(a, b, c) : 0, h = (m || b) / 2; if (q.o[1] - h > 1.9 || q.o[1] + h < .2) continue; X = Math.max(X, Math.abs(q.o[0]) + (m || a) / 2); Z = Math.max(Z, Math.abs(q.o[2]) + (m || c) / 2); } return [X, Z]; }
export function addDestr(parts, x, y, z, ry, o) { if (Array.isArray(parts) && o.hx) { const [X, Z] = obrys(parts); if (X > .05 && Z > .05) o = { ...o, hx: Math.min(o.hx, X + .04), hz: Math.min(o.hz, Z + .04) }; }
  const d = { parts, x, y, z, ry, o, hp: o.hp || 30, alive: true, extra: o.extra, kind: 'destr' };
  d.mesh = mesh(parts, o.mat || MAT); d.mesh.position.set(x, y, z); d.mesh.rotation.y = ry; if (o.extra) d.mesh.add(...[].concat(o.extra)); G.scene.add(d.mesh);
  d.addC = () => { d.col = o.noCol ? null : addCol({ x, z, hx: o.hx, hz: o.hz, ry, y0: y - 2, y1: y + o.h, ref: d }); }; d.addC(); G.destr.push(d); return d;
}
export function breakDestr(d, dx = 0, dz = 0, pow = 4) {
  if (!d.alive) return; d.alive = false; d.deadT = 0; delCol(d.col); d.mesh.visible = false;
  const step = Math.max(1, d.parts.length / (G.maxDebris ? G.maxDebris * .36 : 30)), pl = place(d.parts, d.x, d.y, d.z, d.ry);
  for (let i = 0; i < pl.length; i += step) {
    const q = pl[i | 0], m = new THREE.Mesh(build([{ ...q, r: [0, 0, 0], o: [0, 0, 0] }]), d.o.mat || MAT); m.castShadow = true;
    const rx = q.o[0] - d.x, rz = q.o[2] - d.z;
    addDyn(m, q.d.map(v => v / 2), { x: q.o[0], y: q.o[1] + .1, z: q.o[2] }, new THREE.Quaternion().setFromEuler(new THREE.Euler(...q.r)), { x: dx * pow + rx * .8 + rr(-1.5, 1.5), y: rr(1, 3 + pow * .4), z: dz * pow + rz * .8 + rr(-1.5, 1.5) }, { mass: 4, life: rr(9, 16) });
  }
  puff(d.x, d.y + d.o.h * .4, d.z, 14, d.o.dust || 0xb59a74, 3, 1.6); emit('sfx', { n: d.o.glass ? 'glass' : 'crash', x: d.x, z: d.z });
  emit('broken', d); d.o.onBreak && d.o.onBreak(d);
}
export function hurtDestr(d, dmg, dx, dz) { if (!d.alive) return; d.hp -= dmg; puff(d.x, d.y + 1, d.z, 3, d.o.dust || 0xb59a74, 1.5, .8); if (d.hp <= 0) breakDestr(d, dx, dz, 5); }
export function reviveFar(px, pz, dt) {
  for (const d of G.destr) if (!d.alive && !d.o.once) { d.deadT += dt; if (d.deadT > 150 && Math.hypot(d.x - px, d.z - pz) > 130) { d.alive = true; d.hp = d.o.hp || 30; d.mesh.visible = true; d.addC(); } }
}

/* ---------- Častice ---------- */
const PN = 700, pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 4), ps = new Float32Array(PN), pt = Array.from({ length: PN }, () => ({ l: 0 })); let pi = 0, pMesh;
export function initParticles() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.setAttribute('col', new THREE.BufferAttribute(pc, 4)); g.setAttribute('sz', new THREE.BufferAttribute(ps, 1));
  pMesh = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uH: G.uH = { value: 700 } },
    vertexShader: 'attribute vec4 col;attribute float sz;varying vec4 vC;uniform float uH;void main(){vC=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=sz*uH/max(-m.z,.3);}',
    fragmentShader: 'varying vec4 vC;uniform float uNight;void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;if(r>1.)discard;float a=1.-smoothstep(.35,1.,r);float hot=step(1.5,vC.r);vec3 c=vC.rgb*mix(1.1-d.y*.6,1.,hot)*mix(1.-uNight*.8,1.,hot);gl_FragColor=vec4(c,vC.a*a);}'
  })); pMesh.frustumCulled = false; pMesh.renderOrder = 5; G.scene.add(pMesh);
}
export function part(x, y, z, vx, vy, vz, col, size, life, grav = -6, hot = 0, grow = 1) {
  const i = pi = (pi + 1) % PN, q = pt[i]; Object.assign(q, { x, y, z, vx, vy, vz, l: life, L: life, g: grav, s: size, w: grow }); _c.set(col); const h = hot || 1; pc[i * 4] = _c.r * h; pc[i * 4 + 1] = _c.g * h; pc[i * 4 + 2] = _c.b * h;
}
export function puff(x, y, z, n, col, sp = 2, size = 1, o = {}) { for (let i = 0; i < n; i++) part(x + rr(-.4, .4), y + rr(-.3, .4), z + rr(-.4, .4), rr(-sp, sp), rr(0, sp), rr(-sp, sp), col, size * rr(.4, 1), rr(.5, 1.2) * (o.life || 1), o.g ?? -1.5, o.hot || 0, o.grow ?? 2); }
export function stepParticles(dt) {
  for (let i = 0; i < PN; i++) {
    const q = pt[i]; if (q.l <= 0) { ps[i] = 0; continue; } q.l -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const t = Math.max(q.l / q.L, 0);
    pp[i * 3] = q.x; pp[i * 3 + 1] = q.y; pp[i * 3 + 2] = q.z; ps[i] = q.s * lerp(q.w, 1, t); pc[i * 4 + 3] = Math.min(1, t * 1.6) * .85;
  } const a = pMesh.geometry.attributes; a.position.needsUpdate = a.col.needsUpdate = a.sz.needsUpdate = true;
}
