// Grafické štýly: každý mení svetlo, oblohu, materiály, kontúry, výsledný obraz aj vzhľad menu
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { G, U, lerp } from './core.js';
import { PLACES } from './layout.js';
import { hAt } from './world.js';
const C = h => new THREE.Color(h), $ = i => document.getElementById(i);
export const STYLES = [
  { id: 'povodny', n: 'Pôvodný', d: 'To, čo poznáš. Mäkké svetlo, tráva, trocha GTA.' },
  { id: 'vecernicek', n: 'Večerníček', d: 'Maľovaná rozprávka na dobrú noc. O nelegálnej kapustnici.', flat: 1, sh: '#8f86ab', lit: '#fff3d6', bl: .6, sky: 1, top: 0x7fb6bd, hor: 0xf3dcab, fog: 1.1, f: 'Patrick Hand' },
  { id: 'podmalba', n: 'Podmaľba na skle', d: 'Jánošík, hrubé čierne kontúry, červená a zlatá. Svätý obrázok zo šopy.', flat: 1, sh: '#6d6a8c', lit: '#fff6df', bl: 0, nl: 1.05, sky: 3, top: 0x1d4f93, hor: 0x3d7fb8, fog: .35, f: 'Baloo 2' },
  { id: 'komiks', n: 'Komiks', d: 'Tuš, bodky a ostré tiene. Ako obálka GTA, keby vyšla v Čadci.', flat: 1, sh: '#7378b4', lit: '#fff8e4', bl: .25, sky: 1, top: 0x1f97ea, hor: 0xbfeaf6, fog: .5, f: 'Baloo 2' },
  { id: 'drama', n: 'Vážna dráma', d: 'Severská kriminálka. Všetko smrteľne vážne, a práve preto smiešne.', sky: 5, top: 0x8d999e, hor: 0xc0c8c8, fog: 2.3, sun: .4, hemi: 1.5, f: 'EB Garamond' },
  { id: 'pohladnica', n: 'Pohľadnica 1972', d: 'Vyblednutý ORWO film. Pozdrav z Kysúc, počasie dobré, kapusta tiež.', top: 0x2597b4, hor: 0xe4ecd2, fog: .7, sun: 1.12, hemi: 1.15, f: 'Patrick Hand' },
  { id: 'vhs', n: 'Svadba na VHS', d: 'Ujo Laco kúpil kameru. Rok 1994, dátum cez obraz a vlniaca sa páska.', fog: 1.2, f: 'VT323' },
  { id: 'ps1', n: 'Prvá PlayStation', d: 'Veľké pixely, trasúce sa steny a hmla dvadsať metrov pred nosom.', snap: 1, top: 0x4c5f86, hor: 0x7f8ba6, fog: 4.6, grass: 0, f: 'Press Start 2P' },
  { id: 'maketa', n: 'Maketa z pivnice', d: 'Celé Kysuce ako modelová železnica. Všetko je malé, aj primátor.', fov: -20, dist: 2.7, up: .3, fog: .35, sun: 1.15, top: 0x5aa7de, hor: 0xd9e8ee, f: 'Baloo 2' },
  { id: 'plagat', n: 'Budovateľský plagát', d: 'Päť farieb, lúče slnka a kapusta pre všetkých. Splníme na 104 %.', flat: 1, sh: '#4a4a52', lit: '#ffffff', bl: 0, nl: 1.05, sky: 2, top: 0xc5281c, hor: 0xf0dfb4, fog: .5, f: 'Oswald' },
  { id: 'modrotlac', n: 'Modrotlač', d: 'Indigo a biela, ryté čiary, kvietky na oblohe. Dedina na babkinej zástere.', flat: 1, sh: '#5c5c5c', lit: '#ffffff', bl: 0, nl: 1.05, sky: 4, top: 0x101c50, hor: 0x101c50, fog: .3, f: 'EB Garamond' }
];
Object.assign(U, { uFlat: { value: 0 }, uShC: { value: C('#888') }, uLitC: { value: C('#fff') }, uFlL: { value: 1 }, uSnap: { value: 0 }, uSkyM: { value: 0 } });
const HEAD = `varying vec2 v;uniform sampler2D tDiffuse,tZ;uniform vec2 uR;uniform float uT,uN,uK;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float iz(vec2 p){return (1.-texture2D(tZ,clamp(p,.001,.999)).r*(899.75/900.))/.25;}
vec3 S(vec2 p){return texture2D(tDiffuse,clamp(p,.001,.999)).rgb;}
vec3 sat(vec3 c,float s){return clamp(mix(vec3(lum(c)),c,s),0.,1.);}
// hrana z hĺbky: na rovine je 1/z lineárne, takže druhá derivácia nájde len obrysy a lomy
float edge(vec2 p,float w,float t){p=(floor(p*uR)+.5)/uR;vec2 e=max(1.,floor(w*uK+.5))/uR;float c=iz(p),l=abs(iz(p+vec2(e.x,0.))+iz(p-vec2(e.x,0.))-2.*c)+abs(iz(p+vec2(0.,e.y))+iz(p-vec2(0.,e.y))-2.*c);float z=1./c;t*=1.+z*.012;return smoothstep(t,t*2.6,l/c)*(1.-smoothstep(120.,330.,z)*.6);}
bool isSky(vec2 p){return iz(p)<.00125;}
`;
const FS = {
  vecernicek: `void main(){float b=floor(uT*5.);vec2 px=uK/uR;vec2 w=(vec2(vn(v*uR/uK*.035+b*3.1),vn(v*uR/uK*.035+b*5.7+40.))-.5)*4.*px;vec2 u=v+w;vec3 c=S(u);
    vec3 a=(S(u+px*vec2(2.5,1.))+S(u-px*vec2(2.5,1.))+S(u+px*vec2(-1.,2.5))+S(u+px*vec2(1.,-2.5)))*.25;c=mix(c,a,.55);float g=fb(v*uR/uK*vec2(.012,.05)+3.);c*=.9+.24*g;c=mix(c,vec3(.98,.9,.74),.1);c=sat(c,1.38);c=pow(c,vec3(.92,.96,1.04));
    float e=edge(u,1.15,.012)*(.45+.7*vn(v*uR/uK*.06));c=mix(c,c*vec3(.34,.24,.26),clamp(e,0.,1.)*.85);float p=vn(v*uR/uK*.55)*.5+h(floor(v*uR/uK*.9))*.5;c*=.93+.11*p;float m=smoothstep(0.,.055,min(min(v.x,1.-v.x)*uR.x/uR.y,min(v.y,1.-v.y))+(fb(v*9.)-.5)*.05);c=mix(vec3(.96,.91,.8),c,m);gl_FragColor=vec4(c,1.);}`,
  podmalba: `vec3 near(vec3 c){vec3 P[11];P[0]=vec3(.75,.11,.08);P[1]=vec3(.92,.65,.13);P[2]=vec3(.17,.42,.17);P[3]=vec3(.1,.3,.58);P[4]=vec3(.97,.92,.79);P[5]=vec3(.4,.2,.1);P[6]=vec3(.93,.72,.54);P[7]=vec3(.5,.66,.24);P[8]=vec3(.42,.65,.8);P[9]=vec3(.13,.1,.12);P[10]=vec3(.55,.53,.5);vec3 b=P[0];float d=9.;for(int i=0;i<11;i++){vec3 q=c-P[i];float k=dot(q*q,vec3(.9,1.3,.8));if(k<d){d=k;b=P[i];}}return b;}
    void main(){vec2 px=uK/uR;vec2 u=v+(vec2(vn(v*uR/uK*.02),vn(v*uR/uK*.02+30.))-.5)*5.*px;vec3 s=S(u);vec3 c=sat(pow(s,vec3(.88)),1.45);vec3 q=near(c);float k=isSky(u)?.35:.72;c=mix(c,q,k);c*=.9+.2*fb(v*uR/uK*vec2(.03,.015));
    float e=max(edge(u,1.7,.012),edge(u,1.,.007));c=mix(c,vec3(.05,.035,.05),clamp(e*1.2,0.,1.));
    float cr=vn(v*uR/uK*.018+9.),ck=abs(fract(cr*6.)-.5);c=mix(c,c*.72,smoothstep(.022,.0,ck)*.5*step(.45,vn(v*7.)));float gl=smoothstep(.06,.0,abs(v.x*.8+v.y*.35-.62))*.09+smoothstep(.015,.0,abs(v.x*.8+v.y*.35-.74))*.08;c+=gl;c*=1.-uN*.25;gl_FragColor=vec4(c,1.);}`,
  komiks: `void main(){vec2 u=v,px=uK/uR;vec3 c=S(u);bool sk=isSky(u);float l=lum(c);float gs=1.-smoothstep(.03,.16,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)));c=sat(pow(c,vec3(.82)),1.45);c=mix(c,l*1.18*vec3(.98,.94,1.12),gs*(sk?0.:.75));c=mix(c,floor(c*6.+.5)/6.,.4);vec2 g=mat2(.707,-.707,.707,.707)*(v*uR/uK)/6.6;vec2 f=fract(g)-.5;float dt=length(f);
    float sh=1.-smoothstep(.07,.36,l);if(!sk){float r=sqrt(sh)*.52;c=mix(c,c*vec3(.5,.46,.74),smoothstep(r+.07,r-.07,dt)*step(.02,sh));}
    else{float r=smoothstep(.5,.92,l)*.44;c=mix(c,vec3(1.,.97,.88),smoothstep(r+.07,r-.07,dt)*.55);}
    float hi=smoothstep(.72,.95,l)*(sk?0.:1.);c=mix(c,c*vec3(1.05,1.02,.9)+.03,hi);float w=1.35;float e=max(edge(u,w,.011),edge(u,.8,.006)*.8);vec2 q=(v*uR/uK);float ht=smoothstep(.55,.3,abs(fract((q.x+q.y)*.13)-.5)*2.)*smoothstep(.17,.06,l)*(sk?0.:1.);c=mix(c,vec3(.04,.03,.09),clamp(max(e*1.25,ht*.9),0.,1.));c=mix(c,c*vec3(1.,.975,.9),.7);c*=.97+.05*h(floor(q));gl_FragColor=vec4(c,1.);}`,
  drama: `void main(){vec2 px=uK/uR;vec3 c=S(v);vec3 st=vec3(0.);for(int i=-6;i<=6;i++){vec3 s=S(v+vec2(float(i)*9.*px.x,0.));st+=max(s-.78,0.)*(1.-abs(float(i))/7.);}c+=st*vec3(.10,.16,.22);float l=lum(c);c=mix(vec3(l),c,.5);c=pow(c,vec3(.8))*1.06;c=mix(c*vec3(.72,.9,1.),c*vec3(1.05,.98,.88),smoothstep(.25,.8,l));c=c*.88+vec3(.022,.034,.042);c=mix(c,c*c*(3.-2.*c),.35);vec2 q=v-.5;c*=1.-dot(q,q)*.75;float g=h(v*uR+fract(uT)*91.)-.5;c+=g*.055*(1.-l*.6);float b=.075;c*=smoothstep(b-.0015,b,v.y)*smoothstep(b-.0015,b,1.-v.y);gl_FragColor=vec4(c,1.);}`,
  pohladnica: `void main(){vec2 px=uK/uR;vec3 c;vec2 o=px*vec2(.7,.3);c.r=S(v+o).r;c.g=S(v).g;c.b=S(v-o).b;vec3 a=(S(v+px*5.)+S(v-px*5.)+S(v+px*vec2(5.,-5.))+S(v+px*vec2(-5.,5.)))*.25;c=mix(c,max(c,a),.28);c=pow(max(c,0.),vec3(.66,.69,.74));c=mix(c,c*c*(3.-2.*c),.6);float l=lum(c);c=sat(c,1.4);
    c=mix(vec3(.085,.09,.11),vec3(1.03,.99,.88),vec3(pow(c.r,.94),c.g,c.b*.94+.04));c=mix(c,c*vec3(.9,1.06,1.02),smoothstep(.0,.14,c.b-c.r)*.85);c=mix(c,c*vec3(1.06,.99,.91),smoothstep(.02,.25,c.r-c.b)*.7);
    vec2 q=v*uR/uK;vec2 g=mat2(.96,-.26,.26,.96)*q/2.4;float d=length(fract(g)-.5);c*=1.-(1.-l)*.13*smoothstep(.5,.2,d);c*=.975+.04*vn(q*.6);vec2 e=v-.5;c*=1.-dot(e,e)*.16;c=mix(c,vec3(1.,.9,.7),smoothstep(.75,.0,length(v-vec2(1.02,1.02)))*.2*(1.-uN));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,
  vhs: `vec3 yq(vec3 c){return vec3(dot(c,vec3(.299,.587,.114)),dot(c,vec3(.596,-.274,-.322)),dot(c,vec3(.211,-.523,.312)));}
    void main(){vec2 u=v;float ln=floor(v.y*288.);float t=floor(uT*25.);float tb=pow(vn(vec2(v.y*3.+uT*.7,t*.05)),10.)*.05;u.x+=(h(vec2(ln,t))-.5)*.0016+tb*sin(uT*30.+v.y*40.);float bt=smoothstep(.055,.0,v.y);u.x+=bt*(.05*sin(v.y*90.+uT*9.)+.07*(h(vec2(ln,t))-.3));u.y=(floor(u.y*288.)+.5)/288.;vec2 p=vec2(1./430.,0.);
    float y=0.;vec2 iq=vec2(0.);for(int i=-2;i<=2;i++)y+=yq(S(u+p*float(i)*.55)).x*(i==0?.36:.16);for(int i=0;i<8;i++)iq+=yq(S(u+p*(float(i)*1.6-6.8))).yz;iq/=8.;float ys=yq(S(u-p*2.2)).x;y+=(y-ys)*.55;y=pow(max(y,0.),.86)*.9+.075;iq*=1.28;iq=mat2(.995,-.09,.09,.995)*iq;
    vec3 c=vec3(y+.956*iq.x+.621*iq.y,y-.272*iq.x-.647*iq.y,y-1.106*iq.x+1.703*iq.y);c+=(h(vec2(floor(v.x*430.),ln)+t)-.5)*.075;float dr=step(.9985,h(vec2(ln*1.37,t*.731)))*step(h(vec2(ln,t+3.)),v.x)*step(v.x,h(vec2(ln,t+3.))+.03+.1*h(vec2(t,ln)));c+=dr*.75;c=mix(c,vec3(h(vec2(floor(v.x*300.),ln)+t)),bt*.55);c*=.94+.09*sin(v.y*288.*6.283);c*=vec3(1.05,.98,1.02);vec2 e=v-.5;c*=1.-dot(e,e)*.55;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,
  ps1: `float by(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
    void main(){float H=190.;vec2 r=vec2(floor(H*uR.x/uR.y),H);vec2 q=floor(v*r);vec3 c=S((q+.5)/r);c=mix(c,c*c*(3.-2.*c),.75)*1.06;float d=(by(q*.5)*.25+by(q))-.5;c=floor(c*13.+d*1.05+.5)/13.;c=sat(c,1.12);c*=vec3(1.02,.99,.97);vec2 f=fract(v*r);c*=.965+.035*step(.12,f.y);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,
  maketa: `uniform float uF;void main(){vec2 px=uK/uR;float z=1./iz(v);float cc=clamp(abs(1./uF-1./z)*uF*1.25-.34,0.,1.);cc=max(cc,smoothstep(.24,.52,abs(v.y-.45))*.6);vec3 c=vec3(0.);float w=0.;float rr=cc*8.5;float j=h(v*uR)*6.28;for(int i=0;i<22;i++){float a=float(i)*2.39996+j*.25,r=sqrt((float(i)+.5)/22.)*rr;vec2 p=v+vec2(cos(a),sin(a))*r*px;vec3 s=S(p);float zz=1./iz(p);float k=(zz<uF*.8&&z>zz)?1.:mix(1.,clamp((abs(1./uF-1./zz)*uF*1.5)*rr/8.,.12,1.),step(zz,z));k*=1.+3.*smoothstep(.78,1.,lum(s));c+=s*k;w+=k;}c/=w;c=sat(c,1.42);c=mix(c,c*c*(3.-2.*c),.4);c=c*vec3(1.05,1.02,.95)+.015;vec2 e=v-.5;c*=1.-dot(e,e)*.5;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,
  plagat: `void main(){vec2 px=uK/uR;vec2 q=v*uR/uK;vec3 s=S(v+(vec2(vn(q*.03),vn(q*.03+20.))-.5)*3.*px);bool sk=isSky(v);float l=lum(s)+(vn(q*.8)-.5)*.055;vec3 K=vec3(.12,.1,.1),R=vec3(.76,.15,.1),W=vec3(.945,.88,.71),O=vec3(.86,.58,.2),T=vec3(.24,.42,.4);vec3 c;
    if(sk){c=mix(W,R,smoothstep(.12,.2,s.r-s.g));if(s.r-s.g>.1&&s.g>.38)c=O;if(l<.12)c=K;}
    else{float rg=s.r-s.g,gb=s.g-s.b,gr=s.g-s.r;if(l<.17)c=K;else if(rg>.13&&s.r>s.b+.08)c=l<.36?mix(K,R,.72):(gb>.16&&l>.5?O:R);else if(gr>.015&&gb>.05)c=l<.33?T*.62:(l<.52?T:mix(T,W,.38));else if(l>.6)c=W;else if(gb>.1)c=O;else if(l<.36)c=mix(K,T,.45);else c=mix(T,W,.45);float z=1./iz(v);c=mix(c,W,smoothstep(60.,340.,z)*.6);}
    float e=edge(v,1.3,.014);c=mix(c,K,clamp(e,0.,1.));float g=h(floor(q*.8))*.5+vn(q*.35)*.5;c*=.94+.1*g;c=mix(c,W,step(.987,vn(q*.4+50.))*.5);gl_FragColor=vec4(c*(1.-uN*.18),1.);}`,
  modrotlac: `void main(){vec2 px=uK/uR;vec2 q=v*uR/uK;vec2 wb=(vec2(vn(q*.025),vn(q*.025+20.))-.5);vec2 u=v+wb*3.*px;vec3 s=S(u);bool sk=isSky(u);vec3 B=vec3(.055,.09,.31),M=vec3(.16,.27,.62),W=vec3(.945,.95,.93);float l=pow(lum(s),.85);vec3 c;
    if(sk){c=mix(B,W,smoothstep(.45,.6,l));}
    else{float c0=iz(u);float gx=(iz(u+vec2(3.*px.x,0.))-iz(u-vec2(3.*px.x,0.)))/c0,gy=(iz(u+vec2(0.,3.*px.y))-iz(u-vec2(0.,3.*px.y)))/c0;float z=1./c0;vec2 qq=q+wb*7.;float a=abs(gy)>abs(gx)*1.6+.002?qq.y:(gx>0.?qq.x*.8+qq.y*.6:qq.x*.8-qq.y*.6);float f=abs(fract(a/5.6)-.5)*2.;float t=clamp(l*1.5-.16,0.,1.);t=mix(t,.62,smoothstep(70.,300.,z)*.55);t+=(vn(q*.09)-.5)*.14;float ln=smoothstep(t+.13,t-.13,f);if(t>.86)ln=1.;if(t<.12)ln=0.;c=mix(B,W,ln);c=mix(c,M,(1.-ln)*smoothstep(.25,.6,t)*.35);}
    float e=edge(u,1.5,.013);float dk=step(.42,l);c=mix(c,mix(W,B,dk),clamp(e*1.15,0.,1.));c*=.95+.08*vn(q*.7);c=mix(c,W,.02);float th=sin(q.x*2.1)*sin(q.y*2.1);c+=th*.018;gl_FragColor=vec4(c*(1.-uN*.15),1.);}`
};
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
/* scéna do vlastného cieľa s hĺbkou; nahradí RenderPass aj čistiaci prechod */
export class ScenePass extends Pass {
  constructor(scene, cam, clean, q, id) { super(); this.z = /iz\(|edge\(|isSky\(/.test(FS[id]); this.s = scene; this.c = cam; this.q = q; this.quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null } }, vertexShader: VS, fragmentShader: clean.fragmentShader })); }
  setSize(w, h) { this.rt?.dispose(); let d = null; if (this.z) { d = new THREE.DepthTexture(w, h); d.type = THREE.UnsignedIntType; } this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.q > 1 ? 4 : this.q ? 2 : 0, depthTexture: d }); }
  render(r, wb) { const a = r.autoClear; r.autoClear = true; r.setRenderTarget(this.rt); r.render(this.s, this.c); r.autoClear = a; this.quad.material.uniforms.tDiffuse.value = this.rt.texture; r.setRenderTarget(this.renderToScreen ? null : wb); this.quad.render(r); }
  dispose() { this.rt?.dispose(); this.quad.material.dispose(); this.quad.dispose(); }
}
export class StylePass extends Pass {
  constructor(id, sp) { super(); this.sp = sp; this.needsSwap = false; this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tDiffuse: { value: null }, tZ: { value: null }, uR: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 }, uN: { value: 0 }, uK: { value: 1 }, uF: { value: 8 } }, vertexShader: VS, fragmentShader: HEAD + FS[id] }); this.quad = new FullScreenQuad(this.m); }
  setSize(w, h) { this.m.uniforms.uR.value.set(w, h); this.m.uniforms.uK.value = h / 720; }
  render(r, wb, rb) { const u = this.m.uniforms; u.tDiffuse.value = rb.texture; u.tZ.value = this.sp.rt.depthTexture || null; u.uT.value = G.now % 500; u.uN.value = U.uNight.value; u.uF.value = G.focus || 8; r.setRenderTarget(this.renderToScreen ? null : wb); this.quad.render(r); }
  dispose() { }
}
const PC = {}; export const stylePass = (id, sp) => { const q = PC[id] ||= new StylePass(id, sp); q.sp = sp; return q; };
export const cur = () => STYLES[G.sty || 0];
const a1 = new THREE.Color(), nt = C(0x0a1330);
export function styleSky(scene, sun, hemi) { // po výpočte denného cyklu
  const s = cur(), n = U.uNight.value; U.uFlat.value = s.flat || 0; U.uSkyM.value = s.sky || 0; U.uSnap.value = s.snap ? 95 : 0; U.uFlL.value = lerp(1, s.nl || .72, G.room ? 0 : n); if (G.grass && (s.flat || s.grass === 0)) G.grass.visible = false; if (!G.sty) return;
  if (s.flat) { U.uShC.value.set(s.sh); U.uLitC.value.set(s.lit); } if (s.sun) sun.intensity *= s.sun; if (s.hemi) hemi.intensity *= s.hemi;
  if (s.top !== undefined) { const t = G.skyMat.uniforms.uTop.value, h = G.skyMat.uniforms.uHor.value, k = s.flat ? 1 : .75, d = s.sky == 2 || s.sky == 4 ? .1 : .82; t.lerp(a1.set(s.top).lerp(nt, n * d), k); h.lerp(a1.set(s.hor).lerp(nt, n * d), k); if (!G.room) scene.fog.color.copy(h).lerp(t, .15); G.uSky.value.copy(h).lerp(t, .3); }
  if (s.fog && !G.room) scene.fog.density *= s.fog;
}
/* prekrytie, písma a výber štýlu */
const OV = { drama: '<p>založené na skutočnej kapustnici</p>', pohladnica: '<b>Pozdrav z Kysúc</b>', vhs: '<i>PLAY ►</i><em></em>', podmalba: '', vecernicek: '', plagat: '' };
let loaded = {}; const ID = Object.fromEntries(STYLES.map((q, i) => [q.id, i])), HL = { vhs: 'Ujo Laco nahráva. Usmej sa.', plagat: 'Budujeme! Splníme na 104 %.', komiks: 'BUM! PRÁSK! Ide do tuhého.', drama: 'Zrazu je to celé strašne vážne.', podmalba: 'Kapustnica ti ukázala, ako to videl Jánošík.', vecernicek: '18:45. Je čas na Večerníček.', maketa: 'Zhora je celé Krásno ako maketa z pivnice.', ps1: 'Načítavam... rok 1998.', modrotlac: 'Vidíš svet vzorom babkinej zástery.' }, seen = {};
const font = s => { if (s.f && s.f != 'Baloo 2' && !loaded[s.f]) { loaded[s.f] = 1; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${s.f.replace(/ /g, '+')}${/Garamond|Oswald/.test(s.f) ? ':wght@600' : ''}&subset=latin-ext&display=swap`; document.head.append(l); } };
function show(i, first) { G.sty = i; const s = cur(); document.body.dataset.sty = s.id; font(s); $('ov').innerHTML = OV[s.id] || ''; if (!first) G.api.setupPost(); }
export function applyStyle(i, first) {
  G.base = (i + STYLES.length) % STYLES.length; const s = STYLES[G.base]; try { localStorage.setItem('kapusta_styl', G.base); } catch { } $('styN').textContent = (G.base ? G.base + '/10 ' : '') + s.n; document.querySelectorAll('.styB').forEach(b => b.textContent = 'Štýl: ' + s.n); document.querySelectorAll('#styG button').forEach((b, k) => b.className = k == G.base ? 'sel' : ''); if (!first) G.styHold = G.now + 6; show(G.base, first);
}
/* kedy sa svet na chvíľu prekreslí do iného štýlu */
function special() {
  const P = G.player; if (G.menu) return; if (G.set?.fx && G.run?.d.sty) return G.run.d.sty; if (G.run || !G.set?.fxe) return; // udalosti, opitosť a hľadanie menia obraz len keď si to zapneš, v misii nikdy
  if (G.dead?.()) return 'modrotlac'; const m = G.ev?.d.sty; if (m) return m; if (G.trip > 0) return 'podmalba'; if (G.drunk > 0) return 'vhs'; if (G.room) return; if (G.wanted >= 4) return 'drama'; if (G.tower) return 'maketa'; if (G.time > 18.75 && G.time < 19.3) return 'vecernicek';
}
let evT = 0, town = '', townT = 0; const TW = [['cen', 'Pozdrav z Krásna'], ['cnam', 'Pozdrav z Čadce'], ['knam', 'Pozdrav z KNM'], ['zil', 'Pozdrav zo Žiliny'], ['osada', 'Pozdrav z osady'], ['farma', 'Pozdrav z farmy'], ['komad', 'Pozdrav z KOMADu']];
export function stepStyle(dt) {
  if ((evT -= dt) > 0) return; evT = .35; { const P = G.player, [x, z] = PLACES.veza; G.tower = !G.menu && Math.hypot(P.x - x, P.z - z) < 4.5 && P.y > hAt(x, z) + 6; } const e = G.now < (G.styHold || 0) ? null : special(), i = e ? ID[e] : G.base; if (i != G.sty) { show(i); if (e && !seen[e]) { seen[e] = 1; G.toast(HL[e]); } if (e == 'vecernicek') G.sfx?.('win'); }
  const b = document.querySelector('#ov b'); if (!b) return; const P = G.player; let n = '', nd = 170; if (!G.room) for (const [k, t] of TW) { const d = Math.hypot(P.x - PLACES[k][0], P.z - PLACES[k][1]) * (k == 'cen' || k == 'cnam' || k == 'knam' ? 1 : 2.4); if (d < nd) { nd = d; n = t; } } if (n && n != town && G.now > 9) { town = n; b.textContent = n; townT = G.now + 5; } b.className = G.menu || (G.now < townT && !G.dialog) ? 'on' : ''; if (G.menu) b.textContent = 'Pozdrav z Kysúc';
}
export function initStyles() {
  let v = 5; try { v = +(localStorage.getItem('kapusta_styl') ?? 5); } catch { } $('styG').innerHTML = STYLES.map((s, i) => `<button><img src="img/s${i}.jpg" alt="" loading="lazy" width="320" height="180"><b>${i ? i + '. ' : ''}${s.n}${i == 5 ? ' (hlavný)' : ''}</b><small>${s.d}</small></button>`).join('');
  document.querySelectorAll('#styG button').forEach((b, k) => b.onclick = () => { applyStyle(k); $('styC').className = 'on'; }); const open = o => $('sty').className = o ? 'on' : ''; document.querySelectorAll('.styB').forEach(b => b.onclick = () => open(1)); $('styX').onclick = () => { open(0); if (G.paused && !G.menu) G.api.act.pause(false); };
  $('styL').onclick = () => applyStyle(G.base - 1); $('styR').onclick = () => applyStyle(G.base + 1); $('styO').onclick = () => $('styC').className = '';
  setInterval(() => { const e = document.querySelector('#ov em'); if (e) { const s = G.now | 0, z = n => String(n).padStart(2, '0'); e.textContent = `SP  ${z(s / 3600 | 0)}:${z((s / 60 | 0) % 60)}:${z(s % 60)}   31.12.1994`; } }, 500); applyStyle(v >= 0 && v < STYLES.length ? v : 5, true);
}
