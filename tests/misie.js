// prejde všetky misie a udalosti; argument 1 = zlá cesta
(async()=>{const {b,pg,errs}=await require('./harness.js')({q:0});await pg.waitForFunction('window.__G&&__G.ready',null,{timeout:90000});
const r=await pg.evaluate(async PICK=>{const G=__G,A=G.api,P=G.player,out=[];window.__off=true;window.pickc=PICK;G.manual=true;G.start();G.announce=()=>{};const RI=['krcma','urad','kostol','obchod','komad','senk','mens','trend','trend2','cyklo','dom','kebab','zalozna','stavky','bistro','zdroj','automega','okres','moda','retro','stredisko','nemocnica','cina'];const tp=(x,z,y)=>{if(x>500){if(P.veh)A.act.veh();const k=RI[Math.round(z/80)];if(G.room?.id!=k)A.setRoom(k)}else if(G.room)A.setRoom(null);const o=P.veh||P;o.x=x;o.z=z;o.y=A.hAt(x,z)+.1;o.vx=o.vz=0;P.x=x;P.z=z;P.y=o.y;if(y)P.y=y+.05};
const go=(isEv,id,max)=>{let t=0,seen=new Set();const sim0=performance.now();while((isEv?G.ev:G.run)&&t<max){const M=isEv?G.ev:G.run;G.step(1/30);t+=1/30;G.hp=100;P.down=0;P.safe=1;if(M.obj&&!seen.has(M.obj.replace(/\d+/g,'')))seen.add(M.obj.replace(/\d+/g,''));G.adv=true;if(G.choice){G.choice.sel=(window.pickc||0)%G.choice.o.length;continue}const m=M.marks[0];if(document.getElementById('job').className){if((t*30|0)%24==0)window.jk&&jk();continue}A.K.KeyE=0;G.input.a=0;
if(/Zámok/.test(M.obj)&&G.cook){A.K.KeyE=G.cook.good&&(t*30|0)%4<2?1:0;continue}
if(/Zlož obrancov|Vybav stráž|Zlož Grófa/.test(M.obj)){for(const a of M.ents)if(a.hostile&&a.alive&&!a.dead&&a.state!='down')a.hurt(40,1,0,P);continue}
if(/zvieratá/.test(M.obj)){for(const a of M.ents)if(a.ai&&!a.home2){a.fol=1;}}
if(/Priveď ich/.test(M.obj)&&m){if((t*30|0)%12==0)for(const a of M.ents)if(!a.home2){a.x=m.x;a.z=m.z}}
if(G.cook){A.K.KeyE=G.cook.t<G.cook.z?1:0;continue}
if(/Nasadni na|Nasadni do|Osedlaj/.test(M.obj)&&m){A.enter(m);continue}
if(/Nasadni späť/.test(M.obj)){const v=G.vehicles.find(v=>v.T.jump&&v.god);if(v)A.enter(v);continue}
if(/Zvaľ stromy/.test(M.obj)){if((t*30|0)%60==0){if(G.room)A.setRoom(null);P.x=-330;P.z=60;const q=A.trees.find(q=>q.alive&&Math.hypot(q.x-P.x,q.z-P.z)<120);A.fell(q,1,0)}continue}
if(/Vylep/.test(M.obj)&&P.veh)A.act.veh();
if(/chybné|wellness so|trafo/.test(M.obj)&&m){G.explode(m.x,m.y+1,m.z,7,P);continue}
if(/Rozbi|Chyť|Zastav kam|zlodeja/.test(M.obj)&&m){m.hurt(m.kind=='veh'?20:20,1,0,P);continue}
if(/Skroť|Vyžeň|Vytiahni/.test(M.obj)){G.weapon=5;if(m)tp(m.x+3,m.z);G.input.a=1;continue}
if(/hygieny|hliadku/.test(M.obj)){G.wanted=0;continue}
if(/UFO/.test(M.obj)&&m){m.hp-=5;continue}
if(/kravu/.test(M.obj)&&m){tp(m.x-2,m.z);continue}
if(/zemiaky/.test(M.obj)){const q=M.ents.find(q=>q.alive&&q.f<1);if(q)tp(q.x,q.z);continue}
if(m&&(t*30|0)%12==0){tp(m.x,m.z,m.x>500?m.y:0);if(m.o?.high)P.y=m.y+.1}}
return `${id}: t=${t.toFixed(0)} ${isEv?'':G.done[id]?'OK':'NIE'} ${Math.round(performance.now()-sim0)}ms | ${[...seen].join(' > ')}`};
const {jobKey}=await import('https://x.test/js/extra.js');window.jk=()=>{for(let i=0;i<3;i++)if(window.__jh?.()==i)jobKey(i)};window.jk=()=>{jobKey(9);const n=[0,1,2];jobKey(G.jobNext()??5)};for(const m of A.MISSIONS){if(P.veh)A.act.veh();if(!(m.need||[]).every(q=>G.done[q]))out.push(m.id+' LOCKED');A.startMission(m);out.push(go(false,m.id,900)+' K'+Math.round(G.karma)+' €'+G.cash)}
for(const e of A.EVENTS){if(P.veh)A.act.veh();const c=G.cash;A.triggerEvent(e);out.push(go(true,e.id,130)+' cash+'+(G.cash-c))}
return out},process.env.ZLA?1:0);console.log(r.join('\n'));if(!process.env.ZLA&&r.some(q=>/ NIE | LOCKED/.test(q)))process.exitCode=1;console.log([...new Set(errs)].filter(e=>!/GPU stall|ERR_FAILED/.test(e)).slice(0,8).join('\n'));await b.close()})()
