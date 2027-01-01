// Povrch ciest: skutočný asfalt s krajnicami a čiarami, nie namaľovaný pás v tráve. Kvalita podľa triedy cesty.
import { THREE, G, U, SNAP, FLAT, FLAT_H, GLSL_NOISE } from './core.js';
import { ROADS, NAD, TUN, vTun, mainX } from './layout.js';
// trieda: 3 = I/11 (nový tmavý asfalt, vodiace čiary), 2 = privádzač D3, 1 = hlavná ulica s čiarou, 0 = bežná ulica, záplaty a praskliny
export const trieda = r => r.q || (r.mark ? 1 : 0);
function material(rank) {
  const m = new THREE.MeshStandardMaterial({ roughness: [.95, .9, .86, .8][rank], polygonOffset: true, polygonOffsetFactor: -1 - rank, polygonOffsetUnits: -3 - rank * 5 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aC; varying vec3 vC; varying vec3 vW; uniform float uSnap;').replace('#include <project_vertex>', SNAP).replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC; vW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vC; varying vec3 vW; uniform float uTime; uniform float uMokro; ${FLAT_H} ${GLSL_NOISE}`).replace('#include <opaque_fragment>', FLAT)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.28,uMokro*.8);')
      .replace('#include <color_fragment>', `
      float a=abs(vC.x), hw=vC.z, aa=max(fwidth(vC.x),.004), av=max(fwidth(vC.y),.01), far=smoothstep(.02,.12,aa); float g=mix(vn(vW.xz*26.),.5,far), b=vn(vW.xz*.9), z=vn(vW.xz*.23+9.);
      vec3 c=${['vec3(.135,.133,.13)', 'vec3(.105,.106,.11)', 'vec3(.12,.122,.128)', 'vec3(.062,.065,.072)'][rank]}*(.8+.22*g+.16*b+.1*z);
      ${rank < 2 ? `float pz=step(.78,vn(floor(vec2(vC.x*.55,vC.y*.22))*3.7+hw)); c=mix(c,c*.66,pz*.8*(1.-uFlat)); float tr=abs(fract(vC.y*.083+vn(vW.xz*.5)*.28)-.5); c=mix(c,vec3(.03),(1.-smoothstep(.004,.012+av*.1,abs(tr-.25)))*.55*(1.-far)*(1.-uFlat));` : ''}
      float ko=smoothstep(.55,0.,abs(a-hw*.5)-.45)*.1; c*=1.-ko; c=mix(c,vec3(.3,.29,.3)*${rank == 3 ? '.75' : '1.'},uFlat*.8);
      float op=1.-.28*smoothstep(.45,.8,vn(vW.xz*3.1)); vec3 bi=vec3(.8,.8,.76);
      #define CIARA(x,w) (1.-smoothstep((w)-aa,(w)+aa,abs(x)))*min(1.,(w)/aa*1.2)
      ${rank ? `float kr=CIARA(a-(hw-${rank == 1 ? '.34' : '.75'}),${rank == 1 ? '.06' : '.11'}); c=mix(c,bi,kr*op${rank == 1 ? '*smoothstep(.5-av,.5+av,fract(vC.y*.25)+.1)' : ''}); float st=CIARA(a,${rank == 3 ? '.1' : '.07'})*smoothstep(.45,.45+min(av*.15,.4),abs(fract(vC.y*${rank == 3 ? '.0833' : '.111'})-.5)*1.5+.12); c=mix(c,bi,st*op);` : ''}
      float ok=hw-a+(vn(vW.xz*1.7)-.5)*${rank > 1 ? '.06' : '.34'}; c=mix(vec3(.2,.17,.12)*(.8+.4*g),c,smoothstep(0.,${rank > 1 ? '.08' : '.25'},ok));
      float ml=uMokro*smoothstep(.56,.68,vn(vW.xz*.31+4.)); c=mix(c,c*.5,uMokro*.6); c=mix(c,vec3(.16,.19,.23),ml*.5*${rank > 1 ? '.35' : '1.'});
      c*=1.-.26*smoothstep(.5,.72,fb(vW.xz*.0042+uTime*vec2(.012,.007)))*(1.-uFlat);
      diffuseColor.rgb=c;`);
  }; m.customProgramCacheKey = () => 'voz' + rank; return m;
}
export function vozovka(hAt, BRIDGES, addCull) {
  const M = [0, 1, 2, 3].map(material), namoste = (x, z) => BRIDGES.some(b => { const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > 2500) return false; return Math.abs(dx * b.sn + dz * b.cs) < b.hz - 1.5 && Math.abs(dx * b.cs - dz * b.sn) < b.hx + 1; }); let tri = 0;
  for (const n in ROADS) { const r = ROADS[n]; if (r.dirt || r.lav) continue; const k = trieda(r), P = r.pts, hw = r.w / 2, S = r.w > 8 ? 6 : 4; let V = [], A = [], I = [], cx = 0, cz = 0, len = 0, start = true, cnt = 0;
    const von = () => { if (I.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, M[k]); m.receiveShadow = true; m.renderOrder = 1; G.scene.add(m); g.computeBoundingSphere(); const c = g.boundingSphere.center; addCull(m, c.x, c.z, 620); tri += I.length / 3; } V = []; A = []; I = []; start = true; };
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), q = i ? P[i - 1] : a, d = P[Math.min(P.length - 1, i + 2)], n2 = Math.max(1, Math.round(l / 2.6));
      for (let s = 0; s < n2 + (i == P.length - 2 ? 1 : 0); s++) { const t = s / n2, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, t1 = [(b.x - q.x) * (1 - t) + (d.x - a.x) * t, (b.z - q.z) * (1 - t) + (d.z - a.z) * t], L = Math.hypot(...t1) || 1, nx = t1[1] / L, nz = -t1[0] / L, skip = (n == 'main' && z > NAD.b - 2 && z < NAD.c + 2) || namoste(x, z);
        if (skip) { von(); continue; } if (cnt++ % 46 == 45) { /* nový kus, nadviaže posledným radom */ const lv = V.slice(-(S + 1) * 3), la = A.slice(-(S + 1) * 3); von(); V = lv; A = la; start = false; }
        const tu = n == 'main' && vTun(x, z), o = V.length / 3; for (let u = 0; u <= S; u++) { const e = (u / S * 2 - 1) * hw, X = x + nx * e, Z = z + nz * e; V.push(X, tu ? TUN.y + .03 : hAt(X, Z) + .05, Z); A.push(e, len + l * t, hw); }
        if (!start) for (let u = 0; u < S; u++) { const j = o + u, p = j - S - 1; I.push(p, j, p + 1, p + 1, j, j + 1); } start = false; } len += l; } von(); }
  G.vozTri = tri;
}
