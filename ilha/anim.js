'use strict';
// Animação procedural por estilo. Cada boneco volta à pose original a cada quadro,
// roda a animação parada do modelo e recebe por cima caminhada, corrida, ataque e reações.
// passo: passadas por metro · perna/joelho/braco: amplitude · quica: sobe-desce · inclina: tronco à frente
// gingado: balanço lateral · torce: giro do quadril · golpe: tipo de ataque
const ESTILOS={
 heroi:    {passo:2.5,perna:.62,joelho:1.0,braco:.5,quica:.055,inclina:.05,gingado:.025,torce:.09,golpe:'corte'},
 zumbi:    {passo:3.1,perna:.42,joelho:.55,braco:.1,quica:.05,inclina:.18,gingado:.15,torce:.1,manca:.65,golpe:'agarra'},
 esqueleto:{passo:3.0,perna:.55,joelho:.9,braco:.45,quica:.05,inclina:.06,gingado:.05,torce:.16,seco:9,golpe:'corte'},
 mumia:    {passo:3.4,perna:.3,joelho:.12,braco:.04,quica:.035,inclina:.04,gingado:.13,torce:.04,manca:.3,golpe:'agarra'},
 fantasma: {voa:1,inclina:.42,gingado:.1,golpe:'investida'},
 vampiro:  {passo:1.9,perna:.45,joelho:.6,braco:.12,quica:.015,inclina:.2,gingado:.015,torce:.05,golpe:'orbe',alcance:5},
 lobisomem:{passo:2.2,perna:.6,joelho:.7,braco:.55,quica:.1,inclina:.16,gingado:.03,torce:.09,golpe:'garras',lobo:1},
 bruxa:    {passo:3.6,perna:.18,joelho:.2,braco:.08,quica:.075,inclina:.14,gingado:.09,torce:.06,golpe:'feitico',alcance:10},
 demonio:  {passo:2.0,perna:.55,joelho:.8,braco:.25,quica:.09,inclina:.12,gingado:.05,torce:.1,golpe:'lanca'},
 aranha:   {passo:4.2,quica:.05,patas:1,golpe:'bote'},
 palhaco:  {passo:2.4,perna:.7,joelho:1.2,braco:.35,quica:.2,inclina:-.04,gingado:.14,torce:.18,golpe:'corte'},
 enfermeira:{passo:3.2,perna:.35,joelho:.6,braco:.2,quica:.03,inclina:.1,gingado:.12,torce:.14,manca:.45,seco:6,golpe:'estocada'},
 lenhador: {passo:2.3,perna:.55,joelho:.8,braco:.08,quica:.1,inclina:.16,gingado:.09,torce:.1,golpe:'serra'},
 carrasco: {passo:2.4,perna:.4,joelho:.55,braco:.1,quica:.09,inclina:.1,gingado:.07,torce:.08,manca:.2,golpe:'machado'},
 remendado:{passo:2.9,perna:.45,joelho:.6,braco:.15,quica:.11,inclina:.07,gingado:.19,torce:.13,golpe:'marreta'},
 chorona:  {passo:2.0,perna:.95,joelho:1.35,braco:.5,quica:.12,inclina:.05,gingado:.05,torce:.12,golpe:'garras'}};
// ---------- assinatura de cada membro ----------
// grupos ajustáveis no Estúdio. Cada linha: [junta, eixo, amplitude, ritmo, defasagem, estalo]
const MEMBROS={cabeca:'Cabeça',tronco:'Tronco',bracoE:'Braço esquerdo',bracoD:'Braço direito',pernaE:'Perna esquerda',pernaD:'Perna direita'};
const JUNTA={cab:r=>r.head,tro:r=>r.spine,pei:r=>r.chest,qua:r=>r.hips,oE:r=>r.armL.sh,cE:r=>r.armL.el,mE:r=>r.armL.hn,oD:r=>r.armR.sh,cD:r=>r.armR.el,mD:r=>r.armR.hn,pE:r=>r.legL.hp,jE:r=>r.legL.kn,fE:r=>r.legL.ft,pD:r=>r.legR.hp,jD:r=>r.legR.kn,fD:r=>r.legR.ft};
const GRUPO={cab:'cabeca',tro:'tronco',pei:'tronco',qua:'tronco',oE:'bracoE',cE:'bracoE',mE:'bracoE',oD:'bracoD',cD:'bracoD',mD:'bracoD',pE:'pernaE',jE:'pernaE',fE:'pernaE',pD:'pernaD',jD:'pernaD',fD:'pernaD'};
const BASE_SOLO=[['cab','y',.07,.6,0],['cab','x',.03,1.3,1],['pei','x',.018,1.9,0],['tro','z',.012,.7,2],['oE','z',.025,1.9,0],['oD','z',-.025,1.9,.4],['cE','x',.045,1.2,2],['cD','x',.045,1.1,4],['mE','x',.12,1.5,1],['mD','x',.12,1.35,3],['pE','z',.01,.8,0],['pD','z',-.01,.8,1.6]];
const SOLOS={
 heroi:[['cab','y',.12,.45,2,3],['mD','z',.12,2.1,0],['qua','z',.015,.7,0]],
 zumbi:[['cab','z',.26,1.1,0],['cab','x',.14,2.3,1,5],['oE','x',.16,1.4,2],['cE','x',.28,2.6,0],['mE','z',.4,3.1,1],['mD','x',.45,5.5,0,3],['qua','z',.06,.9,0],['jD','x',.07,2.2,1],['fE','y',.25,.8,0]],
 esqueleto:[['cab','z',.16,3.7,0,7],['cab','y',.35,1.1,2,7],['mE','x',.5,8,0,9],['mD','z',.35,6.5,1,9],['cE','x',.12,4.1,2,6],['pei','y',.1,2.9,0,6],['fD','x',.1,5,1,8]],
 mumia:[['cab','z',.12,.55,0],['mE','x',.3,1.8,0],['mD','x',.3,1.8,2.2],['cD','z',.1,.9,1],['tro','y',.12,.5,0],['fE','x',.08,1,0]],
 vampiro:[['cab','z',.1,.5,0],['mD','x',.45,2.8,0],['mD','z',.3,1.7,1],['cD','y',.2,1.1,0],['oE','z',.07,.8,0],['pei','y',.06,.45,1]],
 lobisomem:[['cab','y',.28,1.7,0,5],['cab','x',.12,5.5,0],['pei','x',.06,3.4,0],['mE','x',.4,4.2,0],['mD','x',.4,4.2,2.4],['oE','x',.07,3.4,1],['oD','x',.07,3.4,2.5],['fE','x',.07,2.2,0]],
 bruxa:[['cab','z',.15,1.3,0],['cD','x',.1,1.7,1],['mE','y',.8,2.6,0],['mE','z',.35,3.9,1],['cE','x',.16,2.2,0],['qua','y',.08,.8,0]],
 demonio:[['pei','x',.05,1.8,0],['cab','y',.18,.55,0],['mE','y',.35,2.1,0],['cD','z',.08,1.2,2],['qua','y',.05,.9,0],['pD','z',.03,.9,0]],
 palhaco:[['cab','z',.34,1.7,0],['cab','y',.25,3.3,1,4],['mD','z',.5,4.4,0],['cE','x',.2,3.1,0],['qua','z',.09,2.2,0],['fE','x',.25,4.4,0],['fD','x',.25,4.4,3.14]],
 enfermeira:[['cab','z',.28,7.5,0,10],['cE','x',.45,5.3,1,8],['mE','y',.6,9,0,11],['cD','x',.12,4.7,2,9],['pei','z',.1,3.9,0,8],['jE','x',.14,6.1,1,7]],
 lenhador:[['cab','y',.3,.8,0,3],['cab','z',.09,3.2,0],['pei','y',.07,1.6,0],['cD','x',.03,31,0],['cE','x',.03,29,1],['fD','x',.18,2.4,0]],
 carrasco:[['cab','y',.2,.33,0],['cab','z',.07,.5,1],['pei','x',.045,1.05,0],['oD','x',.05,.75,0],['mE','z',.2,.9,0],['qua','z',.025,.52,0]],
 remendado:[['cab','z',.2,2.6,0,6],['cab','x',.13,4.3,0],['pei','z',.05,2.2,0],['mE','x',.5,3.8,0],['cE','x',.18,1.9,1],['qua','y',.07,1.3,0]],
 chorona:[['mE','x',.3,9.5,0],['mD','x',.3,10.4,2],['cE','y',.12,6.1,0],['cD','y',.12,5.7,1],['cab','x',.07,3.2,0],['pei','z',.05,4.8,0],['fD','x',.1,2.5,0]]};
for(const k in ESTILOS)ESTILOS[k].membros=Object.fromEntries(Object.keys(MEMBROS).map(m=>[m,{forca:1,ritmo:1}]));
const ESTILOS_FABRICA=JSON.parse(JSON.stringify(ESTILOS));
// aplica o que foi ajustado no Estúdio
function carregarAjustes(aj){for(const k in ESTILOS){const novo=JSON.parse(JSON.stringify(ESTILOS_FABRICA[k])),a=aj&&aj[k];if(a){for(const p in a)if(p!=='membros')novo[p]=a[p];if(a.membros)for(const m in a.membros)Object.assign(novo.membros[m]||{},a.membros[m])}Object.assign(ESTILOS[k],novo)}}
carregarAjustes(guardar.ler('disgraca.animacoes',null));
function assinatura(b,t,forca){if(!b.rg)return;for(const lista of[BASE_SOLO,SOLOS[b.tipo]||[]])for(const[j,eixo,amp,ritmo,def,estalo]of lista){const g=b.e.membros[GRUPO[j]];let q=t*ritmo*g.ritmo+def+b.pe;if(estalo)q=Math.floor(q*estalo/2)/(estalo/2);
 let v=Math.sin(q);if(estalo)v=v*Math.abs(v);JUNTA[j](b.rg).rotation[eixo]+=v*amp*g.forca*forca}}
const DURA_GOLPE={corte2:.55,finalizar:.85,marreta:.95,machado:1.15,lanca:.62,orbe:.75,esmaga:.95,serra:.8,tiro:.4,corte:.62,agarra:.75,garras:.42,bote:.6,investida:.7,feitico:.8,estocada:.6};
// golpes com arma: pose absoluta do braço direito (ombro x/z, cotovelo) e direção da arma no espaço do corpo
const POSES_GOLPE={
 corte:{prep:{sh:[-2.6,.55],el:-1.0,dir:[.55,.8,-.25]},bate:{sh:[-.85,-.3],el:-.2,dir:[-.5,-.35,1]},giro:.6},
 marreta:{prep:{sh:[-2.95,.25],el:-1.3,dir:[0,.55,-1]},bate:{sh:[-1.05,.12],el:-.15,dir:[0,-.8,1]},tronco:[-.25,.4]},
 machado:{prep:{sh:[-2.9,.3],el:-.7,dir:[.1,.75,-.8]},bate:{sh:[-1.45,.12],el:-.05,dir:[0,-.12,1]},tronco:[-.3,.3]},
 estocada:{prep:{sh:[-.95,.4],el:-1.7,dir:[0,.05,1]},bate:{sh:[-1.5,.12],el:-.1,dir:[0,-.08,1]},tronco:[-.05,.22]},
 lanca:{prep:{sh:[-.85,.5],el:-1.6,dir:[0,.05,1]},bate:{sh:[-1.5,.1],el:-.05,dir:[0,-.12,1]},tronco:[-.1,.25],avanca:.5},
 corte2:{prep:{sh:[-1.45,-.35],el:-1.35,dir:[-1,.25,.25]},bate:{sh:[-1.4,.95],el:-.15,dir:[1,0,.35]},giro:-.75},
 finalizar:{prep:{sh:[-2.95,.35],el:-.9,dir:[0,.7,-.85]},bate:{sh:[-1.05,.12],el:-.08,dir:[0,-.72,1]},tronco:[-.35,.55],avanca:.75,pulo:.42},
 orbe:{prep:{sh:[-1.7,.7],el:-1.6},bate:{sh:[-1.5,.12],el:-.05},tronco:[-.1,.15]},
 tiro:{prep:{sh:[-1.15,.04],el:-1.15,dir:[0,-.02,1]},bate:{sh:[-1.3,.04],el:-.85,dir:[0,.2,1]},tronco:[-.01,-.05]}};
const ang=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k);

function boneco(raiz,tipo){
 const h=new THREE.Group(),eixo=G(h,0,.85,0),base=G(eixo,0,-.85,0);base.add(raiz);
 const rg=raiz.userData.rig,juntas=[];
 if(rg){for(const o of[rg.hips,rg.spine,rg.chest,rg.head,rg.armL.sh,rg.armL.el,rg.armL.hn,rg.armR.sh,rg.armR.el,rg.armR.hn,rg.legL.hp,rg.legL.kn,rg.legL.ft,rg.legR.hp,rg.legR.kn,rg.legR.ft])juntas.push([o,o.rotation.clone(),o.position.clone()])}
 const ud=raiz.userData;if(ud.arma)ud.arma.userData.arma=1;for(const o of[ud.arma,ud.ferrao,ud.balao,ud.serra])if(o)juntas.push([o,o.rotation.clone(),o.position.clone()]);
 const bracos=rg&&tipo!=='lenhador'?prepararBracos(h,rg,FOLGA[tipo]):null;
 const patas=raiz.userData.pernas,patasBase=patas?patas.map(p=>p.rotation.clone()):null;
 return{h,eixo,base,raiz,rg,bracos,juntas,arma:ud.arma,repouso:ud.repouso,balao:ud.balao,ferrao:ud.ferrao,serra:ud.serra,patas,patasBase,e:ESTILOS[tipo],tipo,fase:Math.random()*6,peso:0,corre:0,golpe:0,dura:1,tranco:0,pe:0}}
// ---------- física: pés no chão, pernas separadas, braços e itens fora do corpo ----------
const _v=new THREE.Vector3(),_i=new THREE.Matrix4();
// pontos de cada braço (antebraço, mão e o que ela segura) e volumes de cabeça e tronco
function caixaLocal(g,so){const cx=new THREE.Box3(),inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),m4=new THREE.Matrix4();
 const junta=m=>{if(!m.isMesh||!m.visible)return;m.geometry.computeBoundingBox();cx.union(m.geometry.boundingBox.clone().applyMatrix4(m4.multiplyMatrices(inv,m.matrixWorld)))};
 if(so)g.children.forEach(junta);else g.traverse(junta);return cx}
// quem tem cabelo solto, seringa longa ou barriga grande ganha volumes medidos à mão e mais folga
const FOLGA={chorona:1.3,enfermeira:1.36,remendado:1.36};
function prepararBracos(h,rg,folga){h.updateMatrixWorld(true);const cab=caixaLocal(rg.head),tro=caixaLocal(rg.spine,true);
 const lado=(a,s)=>{const pts=[],fora=new Set();a.el.traverse(o=>{if(o.userData.item||o.userData.arma)o.traverse(x=>fora.add(x))});a.el.traverse(m=>{if(!m.isMesh||fora.has(m))return;m.geometry.computeBoundingBox();const c=m.geometry.boundingBox,mid=c.getCenter(new THREE.Vector3()),tam=c.getSize(new THREE.Vector3()),eixo=tam.x>tam.y&&tam.x>tam.z?'x':tam.y>tam.z?'y':'z';
   for(const k of(folga?[-.5,-.25,0,.25,.5]:[-.5,0,.5])){const p=mid.clone();p[eixo]+=tam[eixo]*k;pts.push([m,p])}});return{a,s,pts,abre:0}};
 // cabeça sem os cabelos soltos, para não afastar demais
 const hc=cab.getCenter(new THREE.Vector3()),hr=cab.getSize(new THREE.Vector3()).multiplyScalar(.5).clampScalar(.1,.24);
 const tc=tro.getCenter(new THREE.Vector3()),tr=tro.getSize(new THREE.Vector3()).multiplyScalar(.5).clampScalar(.1,.36);
 if(folga){hc.set(0,.13,.02);hr.set(.2,.22,.21).multiplyScalar(folga);tr.x*=folga;tr.z*=folga}
 return{max:folga?2.1:1.3,lados:[lado(rg.armL,-1),lado(rg.armR,1)],vol:[[rg.head,hc,hr],[rg.spine,tc,tr]]}}
function dentro(l,vol){for(const[g,c,r]of vol){_i.copy(g.matrixWorld).invert();for(const[m,p]of l.pts){_v.copy(p).applyMatrix4(m.matrixWorld).applyMatrix4(_i).sub(c).divide(r);if(_v.lengthSq()<1.02)return true}}return false}
function fisica(b,dt){const rg=b.rg;
 for(const p of[rg.legL,rg.legR])p.kn.rotation.x=Math.max(0,p.kn.rotation.x);
 rg.legL.hp.rotation.z=Math.min(rg.legL.hp.rotation.z,-.025);rg.legR.hp.rotation.z=Math.max(rg.legR.hp.rotation.z,.025);
 b.h.updateWorldMatrix(true,true);
 if(b.bracos)for(const l of b.bracos.lados){const z=l.a.sh.rotation.z,x=l.a.sh.rotation.x;let n=0;
  const aplica=v=>{l.a.sh.rotation.z=z+l.s*v;l.a.sh.rotation.x=x-Math.max(0,v-.5)*.6;l.a.sh.updateWorldMatrix(false,true)};
  aplica(0);while(n<b.bracos.max&&dentro(l,b.bracos.vol)){n+=.13;aplica(n)}
  l.abre=n>=l.abre?n:Math.max(n,l.abre-dt*1.2);aplica(l.abre)}
 // pé mais baixo encosta no chão
 if(!b.e.voa){b.h.updateWorldMatrix(true,true);const chao=b.h.getWorldPosition(_v).y,esc=b.raiz.scale.y;let baixo=1e9;
  for(const p of[rg.legL,rg.legR])baixo=Math.min(baixo,p.ft.getWorldPosition(_v).y-chao);if(b.quatroK>.4)for(const a of[rg.armL,rg.armR])baixo=Math.min(baixo,a.hn.getWorldPosition(_v).y-chao-.06);
  const d=.09*esc-baixo;b.eixo.position.y+=(d>0?d:d*.8)/(b.h.scale.y||1)}}
// armas apontadas por direção (sem torcer o braço) e balão com mola
const _q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_qh=new THREE.Quaternion(),_d=new THREE.Vector3(),_e=new THREE.Vector3(),_Y=new THREE.Vector3(0,1,0),_pa=new THREE.Vector3(),_pb=new THREE.Vector3(),_pc=new THREE.Vector3();
const _mi=new THREE.Matrix4();
function apontarMundo(g,dw){g.parent.updateWorldMatrix(true,false);_d.copy(dw).transformDirection(_mi.copy(g.parent.matrixWorld).invert());_e.copy(_Y).applyQuaternion(g.quaternion);g.quaternion.premultiply(_q2.setFromUnitVectors(_e,_d))}
function armas(b,dt,t,op){b.h.updateWorldMatrix(true,true);b.h.getWorldQuaternion(_qh);
 if(b.arma){let dir=null;const rep=b.tipo==='heroi'&&op.armado&&POSE_FOGO[op.arma]&&!(op.morte>0)?_pc.set(0,-.03,1).normalize():b.repouso&&b.repouso.dir&&!(op.morte>0)?_pc.fromArray(b.repouso.dir).normalize():null,m=b.mira;
  if(b.golpe>0&&m){const atual=rep?rep.clone():_e.copy(_Y).transformDirection(b.arma.matrixWorld).applyQuaternion(_q2.copy(_qh).invert()).clone();
   const va=m.A?_pa.fromArray(m.A).normalize():atual,vb=m.B?_pb.fromArray(m.B).normalize():atual;if(b.espelho){if(m.A)va.x*=-1;if(m.B)vb.x*=-1}dir=va.clone().lerp(vb,m.q);dir.y+=Math.sin(m.q*Math.PI)*Math.max(0,.3-va.dot(vb))*1.4;dir.normalize()}
  else dir=rep;if(b.golpe<=0)b.mira=null;if(dir)apontarMundo(b.arma,dir.applyQuaternion(_qh))}
 if(b.balao){const g=b.balao;g.getWorldPosition(_pa);const bl=b.bal||(b.bal={p:_pa.clone(),dir:new THREE.Vector3(0,1,0),v:new THREE.Vector3()});
  const vel=_pb.copy(_pa).sub(bl.p).divideScalar(Math.max(dt,1e-3));bl.p.copy(_pa);if(vel.length()>10)vel.setLength(10);
  const alvo=_pc.set(-vel.x*.12+Math.sin(t*.9+b.pe)*.14,1,-vel.z*.12+Math.cos(t*.7+b.pe)*.1).normalize();
  bl.v.addScaledVector(alvo.sub(bl.dir),dt*14).multiplyScalar(Math.max(0,1-dt*3.2));bl.dir.addScaledVector(bl.v,dt).normalize();apontarMundo(g,bl.dir)}}
function golpear(b,tp,dura){b.tp=tp||b.e.golpe;b.bateu=false;b.impactou=false;b.dura=dura||DURA_GOLPE[b.tp];b.golpe=b.dura;b.combo=(b.combo||0)+1}
function tranco(b){b.tranco=.32}
// devolve o instante do golpe em que o dano acontece (progresso 0..1)
const IMPACTO=.52;

// cada família cai do seu jeito
function morrer(b,t,m){const E=b.eixo,rg=b.rg,x=clamp(m*1.7,0,1),quique=Math.sin(clamp((m-.59)/.22,0,1)*Math.PI)*.1,k=x*x*(2.2-1.2*x)-quique,fim=suave(clamp((m-.45)/.55,0,1));
 if(b.e.patas){E.rotation.z=k*Math.PI;E.position.y-=k*.45;if(b.patas)b.patas.forEach((p,i)=>p.rotation.z+=(i%2?-1:1)*(k*.9+Math.sin(t*28+i)*.18*(1-fim)));return}
 if(b.e.voa){E.position.y+=k*.5-fim*1.1;E.rotation.y=k*k*9;E.scale.set(1-k*.55,1+k*.5-fim,1-k*.55);return}
 const joelhos=['carrasco','remendado','chorona','vampiro'].includes(b.tipo),lado=b.tipo==='palhaco'||b.tipo==='enfermeira',desmonta=b.tipo==='esqueleto';
 if(joelhos){const j=suave(clamp(m*2.4,0,1));rg.hips.position.y-=.42*j;for(const p of[rg.legL,rg.legR]){p.hp.rotation.x-=.15*j;p.kn.rotation.x+=1.55*j}E.rotation.x=fim*1.45;E.position.y-=fim*.45;E.position.z+=fim*.2}
 else if(lado){E.rotation.z=k*1.5;E.rotation.y=k*1.2;E.position.y-=k*.6}
 else if(desmonta){rg.hips.position.y-=.78*k;rg.spine.rotation.x+=1.1*k;rg.head.position.y-=fim*.25;rg.head.position.z+=fim*.5;rg.head.rotation.z+=fim*2;for(const p of[rg.legL,rg.legR]){p.hp.rotation.x-=1.4*k;p.kn.rotation.x+=2.4*k}rg.armL.sh.rotation.z+=1.2*k;rg.armR.sh.rotation.z-=1.2*k}
 else{E.rotation.x=-k*1.52;E.position.y-=k*.64}
 if(!desmonta&&!joelhos){rg.armL.sh.rotation.z+=1.1*k;rg.armR.sh.rotation.z-=.8*k;rg.armL.sh.rotation.x+=Math.sin(k*3)*.7;rg.legL.kn.rotation.x+=.5*k;rg.legR.hp.rotation.x-=.35*k}
 rg.head.rotation.x+=(joelhos?.5:-.35)*k;rg.head.rotation.z+=.35*fim}
// peso e nervos das criaturas: mola no tronco, atraso da cabeça, tiques e o corpo inteiro no golpe
function terror(b,t,dt,w,c,f){const rg=b.rg,E=b.eixo,s=Math.min(dt,.033);
 const alvo=w*(.07+c*.2);b.mv=(b.mv||0)+((alvo-(b.ma||0))*62-(b.mv||0)*6.5)*s;b.ma=(b.ma||0)+b.mv*s;
 rg.spine.rotation.x+=b.ma+Math.sin(t*1.7+b.pe)*.035;rg.head.rotation.x-=b.ma*.75-b.mv*.07;rg.armL.sh.rotation.x+=b.mv*.14;rg.armR.sh.rotation.x+=b.mv*.1;
 rg.chest.rotation.z+=Math.sin(f-.8)*.085*w;rg.head.rotation.z+=Math.sin(f-1.7)*.13*w;rg.armL.el.rotation.x-=Math.max(0,Math.sin(f-1.2))*.22*w;rg.armR.el.rotation.x-=Math.max(0,-Math.sin(f-1.4))*.16*w;
 rg.chest.scale.multiplyScalar(1);E.position.x+=Math.sin(f)*.045*w+Math.sin(t*.8+b.pe)*.015;
 // caçada: cabeça avançada e braço livre buscando a presa
 if(c>.05){rg.head.position.z+=c*.045;rg.armL.sh.rotation.x-=c*w*(.6+Math.sin(f*2)*.12);rg.armL.hn.rotation.x-=c*.35}
 // tiques repentinos
 if((b.tique=(b.tique===undefined?R(1,5):b.tique)-dt)<-.3){b.tique=R(1.4,5.5);b.lado=Math.random()<.5?-1:1}
 if(b.tique<0){const k=Math.sin(-b.tique/.3*Math.PI);rg.head.rotation.z+=k*.55*(b.lado||1);rg.head.rotation.y+=Math.sin(t*47)*.13*k;(b.lado>0?rg.armR:rg.armL).sh.rotation.z+=k*.22*(b.lado||1)}
 if(b.golpe>0){const k=1-b.golpe/b.dura,arma=suave(Math.min(1,k/.4))*(1-suave(clamp((k-.4)/.14,0,1))),solta=suave(clamp((k-.4)/.16,0,1))*(1-suave(clamp((k-.68)/.32,0,1))),volta=k>.56?Math.sin((k-.56)*24)*(1-k)*.22:0,lado=b.combo%2?1:-1;
  rg.hips.position.y-=arma*.13+solta*.07;rg.legL.hp.rotation.x-=solta*.6+arma*.12;rg.legL.kn.rotation.x+=solta*.5+arma*.35;rg.legR.hp.rotation.x+=solta*.35-arma*.1;rg.legR.kn.rotation.x+=arma*.4;
  rg.chest.rotation.y+=lado*(-arma*.5+solta*.42+volta*.5);rg.spine.rotation.x+=-arma*.2+solta*.26+volta;rg.head.rotation.x+=arma*.25-solta*.35-volta;rg.head.rotation.z+=Math.sin(t*38)*arma*.09;
  E.position.z+=solta*.28-arma*.14;E.position.x+=Math.sin(t*55)*arma*.014}}
// o sobrevivente acompanha a mira: cabeça primeiro, tronco junto e o braço da lanterna apontando
// olhar: {rel (rad, mira em relação ao corpo), pitch, luz} · giro: -1/1 enquanto as pernas se ajeitam
const _amortece=(a,b,dt,v)=>a+(b-a)*(1-Math.exp(-dt*v));
function mirarCorpo(b,dt,f,w,op){const rg=b.rg,m=op.olhar,E=b.eixo;
 b.ok=_amortece(b.ok||0,m?1:0,dt,9);b.ag=_amortece(b.ag||0,op.agachado?1:0,dt,10);
 // passinhos no lugar para o quadril alcançar a mira
 b.gk=_amortece(b.gk||0,op.giro&&w<.5?1:0,dt,11);if(op.giro)b.gs=(op.giro>0)!==!!b.espelho?1:-1;
 if(b.gk>.01){b.gf=(b.gf||0)+dt*10.5;for(const[p,fa]of[[rg.legL,0],[rg.legR,Math.PI]]){const l=Math.max(0,Math.sin(b.gf+fa))*b.gk*(1-w);p.hp.rotation.x-=.5*l;p.kn.rotation.x+=.95*l;p.ft.rotation.x-=.4*l;p.hp.rotation.y+=b.gs*.3*l}
  E.position.y+=Math.abs(Math.sin(b.gf))*.028*b.gk;rg.hips.rotation.y+=Math.sin(b.gf)*.05*b.gk;rg.spine.rotation.z+=Math.sin(b.gf)*.035*b.gk}
 // agachado: joelhos dobrados, tronco baixo, passo curto
 const a=b.ag;if(a>.01){rg.hips.position.y-=.3*a;for(const p of[rg.legL,rg.legR]){p.hp.rotation.x-=.92*a;p.kn.rotation.x+=1.5*a;p.ft.rotation.x-=.55*a}rg.spine.rotation.x+=.42*a;rg.head.rotation.x-=.3*a;rg.armR.sh.rotation.x-=.3*a;rg.armR.el.rotation.x-=.45*a;rg.armR.sh.rotation.z+=.14*a}
 if(m){b.orel=_amortece(b.orel||0,clamp(b.espelho?-m.rel:m.rel,-1.9,1.9),dt,15);b.opit=_amortece(b.opit===undefined?m.pitch:b.opit,m.pitch,dt,15);b.olz=_amortece(b.olz||0,m.luz?1:0,dt,3.4)}
 const k=b.ok;if(k<.01)return;
 const rel=b.orel||0,el=(b.opit||0)-.1,luz=b.olz||0,tronco=.18+.2*luz,peito=.2+.17*luz;
 rg.spine.rotation.y+=rel*tronco*k;rg.chest.rotation.y+=rel*peito*k;
 if(w<.5)rg.hips.rotation.y+=rel*.07*luz*k;
 const cy=clamp(rel*(1-tronco-peito),-1.25,1.25),cx=clamp(el*(.8-.2*luz),-.5,.75);
 rg.head.rotation.y+=(cy-rg.head.rotation.y)*k;rg.head.rotation.x+=(cx-rg.head.rotation.x*.45)*k;rg.head.rotation.z*=1-.75*k;
 rg.spine.rotation.x+=el*.22*luz*k;rg.spine.rotation.z-=rel*el*.08*luz*k;
 const l=luz*k;if(l>.01){const br=rg.armL,mix=(o,e,v)=>o.rotation[e]+=(v-o.rotation[e])*l;
  mix(br.sh,'x',-1.02+el*.68+Math.sin(f)*.05*w-.18*a-(op.olhos?.32:0));mix(br.sh,'y',clamp(rel*.12,-.2,.2));mix(br.sh,'z',op.olhos?-.24:-.07);mix(br.el,'x',-.55);mix(br.el,'y',0);mix(br.el,'z',0);mix(br.hn,'x',0);mix(br.hn,'z',0)}}
// op: vel (m/s), corre 0..1, conj 0..1, ler 0..1, rolar 0..1, de_pe 0..1 (Chorona)
function posar(b,t,dt,op={}){const e=b.e,rg=b.rg,vel=op.vel||0;
 b.peso+=((vel>.15?1:0)-b.peso)*Math.min(1,dt*8);b.corre+=((op.corre||0)-b.corre)*Math.min(1,dt*6);
 const w=b.peso,c=b.corre,M_=e.membros;
 if(e.passo)b.fase+=dt*(vel*e.passo*(1-c*.28))*(op.re?-1:1);else b.fase+=dt*3;
 let f=b.fase;if(e.seco)f=Math.floor(f*e.seco/3)/(e.seco/3);
 for(const[o,r,p]of b.juntas){o.rotation.copy(r);o.position.copy(p)}
 if(b.patas)b.patas.forEach((p,i)=>p.rotation.copy(b.patasBase[i]));
 b.raiz.userData.tick(t+b.pe);
 // o sobrevivente é montado espelhado: luz na mão esquerda, arma e magia na direita (na bike não, o guidão usa o rig direto)
 if(b.tipo==='heroi'){b.espelho=!op.bike;b.raiz.scale.x=Math.abs(b.raiz.scale.x)*(b.espelho?-1:1)}
 const E=b.eixo;E.position.set(0,.85,0);E.rotation.set(0,0,0);E.scale.set(1,1,1);
 // respiração para ninguém ficar duro
 E.scale.y=1+Math.sin(t*1.9+b.pe)*.006*(1-w);
 assinatura(b,t,1-w*.35-(op.morte||0));
 if(e.voa){E.position.y+=Math.sin(t*2.1+b.pe)*.1;E.rotation.x=e.inclina*w;E.rotation.z=Math.sin(t*1.4+b.pe)*e.gingado}
 else if(e.patas){if(b.patas)b.patas.forEach((p,i)=>{const lado=i%2?1:-1,fa=f+((i>>1)%2?Math.PI:0)+(i%2?Math.PI:0);p.rotation.y=b.patasBase[i].y+Math.sin(fa)*.3*w;p.rotation.z=b.patasBase[i].z+lado*Math.max(0,Math.cos(fa))*.32*w});
  E.position.y+=Math.abs(Math.sin(f*2))*e.quica*w;E.rotation.z=Math.sin(f)*.03*w;
  // parada, a aranha arfa e tateia o chão
  const q=1-w;if(q>.05){E.position.y+=Math.sin(t*2.3+b.pe)*.022*q;E.rotation.x=Math.sin(t*1.1+b.pe)*.03*q;if(b.patas)b.patas.forEach((p,i)=>{const bate=Math.pow(Math.max(0,Math.sin(t*1.7+i*2.4+b.pe)),12);p.rotation.z+=(i%2?1:-1)*bate*.3*q;p.rotation.y+=Math.sin(t*.9+i)*.03*q})}}
 else if(rg){const A=e.perna*(1+c*.45),s=Math.sin(f),co=Math.cos(f);
  for(const[perna,fa,lado]of[[rg.legL,0,-1],[rg.legR,Math.PI,1]]){const m=(e.manca&&lado>0?1-e.manca:1)*M_[lado<0?'pernaE':'pernaD'].forca,sn=Math.sin(f+fa),cs=Math.cos(f+fa);
   perna.hp.rotation.x+=(-sn*A*m-c*.12)*w;perna.kn.rotation.x+=(Math.max(0,cs)*e.joelho*m*(1+c*.5)+.06)*w;perna.ft.rotation.x+=(sn*.22-Math.max(0,cs)*.25)*w*m}
  rg.armL.sh.rotation.x+=s*e.braco*(1+c*.8)*w*M_.bracoE.forca;rg.armR.sh.rotation.x-=Math.sin(f+.35)*e.braco*(1+c*.8)*w*M_.bracoD.forca;
  rg.armL.hn.rotation.x+=Math.sin(f-.9)*e.braco*.55*w;rg.armR.hn.rotation.x-=Math.sin(f-1.15)*e.braco*.55*w;
  rg.armL.el.rotation.x-=(Math.max(0,-s)*.4+c*.9)*w*Math.min(1,e.braco*2);rg.armR.el.rotation.x-=(Math.max(0,s)*.4+c*.9)*w*Math.min(1,e.braco*2);
  rg.hips.rotation.y+=s*e.torce*w;rg.chest.rotation.y-=s*e.torce*1.5*w;rg.head.rotation.y+=s*e.torce*.45*w;
  rg.spine.rotation.x+=(e.inclina+c*.2)*w;rg.head.rotation.x-=(e.inclina+c*.16)*.6*w;
  E.position.y+=(Math.abs(co)-.45)*e.quica*(1+c*.8)*w;
  // o gingado fica no tronco; as pernas andam retas, sem cruzar nem girar com o quadril
  E.rotation.z=s*e.gingado*.2*w;rg.spine.rotation.z+=s*e.gingado*.7*w;rg.head.rotation.z-=s*e.gingado*.4*w;
  for(const p of[rg.legL,rg.legR]){p.hp.rotation.y-=s*e.torce*w;p.ft.rotation.x+=(-(p.hp.rotation.x+p.kn.rotation.x)*.85-p.ft.rotation.x)*.7*w}
  if(e.manca)E.position.y-=Math.max(0,s)*e.manca*.09*w}
 if(rg&&!e.voa&&!(op.morte>0)&&!op.bike&&!(op.rolar>0)&&!op.longe){descanso(b,t,w,op);embalo(b,dt,vel,w,c)}
 if(rg&&b.tipo==='heroi'&&op.armado!==undefined&&!(op.morte>0)&&!op.bike&&!(op.rolar>0))maosDoHeroi(b,dt,op);
 // a Chorona nunca anda agachada: ao se mover, levanta (também quando é uma alma sua)
 if(b.tipo==='chorona'&&w>(op.de_pe||0))op=Object.assign({},op,{de_pe:w});
 // Chorona: levanta do choro para correr
 if(op.de_pe>0){const k=suave(op.de_pe),mix=(o,x,y,z)=>{o.rotation.x+=(x-o.rotation.x)*k;if(y!=null)o.rotation.y+=(y-o.rotation.y)*k;if(z!=null)o.rotation.z+=(z-o.rotation.z)*k};
  rg.hips.position.y+=(.98-rg.hips.position.y)*k;const s=Math.sin(f)*w;
  mix(rg.spine,.45,0,0);mix(rg.head,-.4,0,Math.sin(t*23)*.08);
  mix(rg.legL.hp,-s*1.0,0,0);mix(rg.legR.hp,s*1.0,0,0);mix(rg.legL.kn,.15+Math.max(0,Math.cos(f))*1.35*w);mix(rg.legR.kn,.15+Math.max(0,-Math.cos(f))*1.35*w);mix(rg.legL.ft,0);mix(rg.legR.ft,0);
  mix(rg.armL.sh,.5+s*.4,0,-.65);mix(rg.armR.sh,.5-s*.4,0,.65);mix(rg.armL.el,-.45,0,0);mix(rg.armR.el,-.45,0,0)}
 // arma em repouso (o carrasco arrasta o machado)
 if(b.repouso&&rg&&!(op.morte>0)){const P=b.repouso,a=rg.armR;a.sh.rotation.x=P.sh[0]+Math.sin(f)*.06*w;a.sh.rotation.z=P.sh[1];a.sh.rotation.y=0;a.el.rotation.x=P.el}
 // o lobisomem trota em pé, encurvado como predador: passada longa, braços contrários às pernas
 if(e.lobo&&rg&&w>0){const k=suave(Math.min(1,w)),mix=(o,ei,v)=>o.rotation[ei]+=(v-o.rotation[ei])*k,base=o=>{for(const[j,r]of b.juntas)if(j===o)return r;return o.rotation};
  for(const[perna,fa]of[[rg.legL,0],[rg.legR,Math.PI]]){const sn=Math.sin(f+fa),cs=Math.cos(f+fa),ar=Math.max(0,cs);
   mix(perna.hp,'x',base(perna.hp).x-sn*(.46+c*.2)-ar*.18-c*.06);mix(perna.kn,'x',base(perna.kn).x+ar*(.62+c*.3)-Math.max(0,sn)*.3);mix(perna.ft,'x',base(perna.ft).x-ar*.18+sn*.26)}
  for(const[braco,s,lado]of[[rg.armL,Math.sin(f),-1],[rg.armR,-Math.sin(f),1]]){mix(braco.sh,'x',-.42-c*.18+s*(.42+c*.3));mix(braco.sh,'z',lado*(.36+c*.08));mix(braco.sh,'y',0);mix(braco.el,'x',-.72-c*.25-Math.max(0,-s)*.35);mix(braco.hn,'x',.15+s*.2)}
  mix(rg.spine,'x',base(rg.spine).x+.14+c*.2+Math.cos(f*2)*.05);mix(rg.spine,'z',Math.sin(f)*.045);mix(rg.head,'x',base(rg.head).x-.16-c*.2-Math.cos(f*2)*.05);mix(rg.head,'y',Math.sin(t*1.3+b.pe)*.1);mix(rg.head,'z',-Math.sin(f)*.03);
  E.position.set(0,.85+(Math.abs(Math.cos(f))-.6)*(.07+c*.09)*k,0);E.rotation.set(c*.14*k,0,0)}
 // ataque: preparação, estouro e retorno
 if(b.golpe>0){b.golpe=Math.max(0,b.golpe-dt);const k=1-b.golpe/b.dura,
   g=k<.4?-suave(k/.4):k<.56?-1+Math.pow((k-.4)/.16,2.2)*2:1-suave((k-.56)/.44),prep=Math.max(0,-g),bate=Math.max(0,g),tp=b.tp||e.golpe,alt=b.combo%2?1:-1;if(!b.bateu&&k>=IMPACTO){b.bateu=true;b.impactou=true}
  if(tp==='bote'){E.rotation.x=-prep*.55+bate*.25;E.position.z+=bate*.75-prep*.2;E.position.y+=prep*.22;if(b.ferrao)b.ferrao.rotation.x+=prep*1.1+bate*1.7}
  else if(tp==='investida'){E.position.z+=bate*1.1-prep*.4;E.rotation.x=bate*.5-prep*.35;E.scale.setScalar(1+bate*.12)}
  else if(rg){const R_=rg.armR,L_=rg.armL;
   if(POSES_GOLPE[tp]){const P=POSES_GOLPE[tp],a=R_,[A,B,q]=k<.4?[null,P.prep,suave(k/.4)]:k<.56?[P.prep,P.bate,suave((k-.4)/.16)]:[P.bate,null,suave((k-.56)/.44)],mx=(cur,f)=>{const va=A?f(A):cur,vb=B?f(B):cur;return va+(vb-va)*q},env=Math.max(prep,bate);
    a.sh.rotation.x=mx(a.sh.rotation.x,p=>p.sh[0]);a.sh.rotation.z=mx(a.sh.rotation.z,p=>p.sh[1]);a.sh.rotation.y*=1-env;a.el.rotation.x=mx(a.el.rotation.x,p=>p.el);a.el.rotation.y*=1-env;a.el.rotation.z*=1-env;a.hn.rotation.set(a.hn.rotation.x*(1-env),0,0);
    const tr=P.tronco||[0,0];rg.spine.rotation.x+=tr[0]*prep+tr[1]*bate;rg.chest.rotation.y+=(P.giro||0)*(bate-prep);E.position.z+=(P.avanca||0)*bate;E.position.y+=(P.pulo||0)*prep;if(P.prep.dir)b.mira={A:A&&A.dir,B:B&&B.dir,q};if(b.tipo==='heroi'&&tp!=='tiro')corpoNoGolpe(b,P,prep,bate)}
   
   else if(tp==='agarra'){for(const a of[R_,L_]){a.sh.rotation.x+=-prep*.6-bate*1.25;a.el.rotation.x+=prep*-.8+bate*.3}rg.head.rotation.x+=-prep*.4+bate*.5;rg.spine.rotation.x+=bate*.35}
   else if(tp==='garras'){const a=alt>0?R_:L_;a.sh.rotation.x+=-prep*1.9-bate*1.0;a.sh.rotation.z+=alt*(-prep*.8+bate*.8);rg.chest.rotation.y+=alt*(-prep*.7+bate*.75);rg.spine.rotation.x+=bate*.2}
   else if(tp==='serra'){rg.spine.rotation.y+=-prep*.6+bate*.75;rg.spine.rotation.x+=-prep*.12+bate*.35;rg.spine.rotation.z+=bate*Math.sin(t*60)*.03;if(b.serra){b.serra.position.z+=bate*.28;b.serra.rotation.x+=prep*.35-bate*.2}}
   
   else if(tp==='feitico'){for(const a of b.tipo==='heroi'?[R_]:[R_,L_]){a.sh.rotation.x+=-prep*1.4-bate*1.0;a.sh.rotation.z+=(a===R_?-1:1)*prep*.5}E.position.y+=prep*.3}
   E.position.z+=bate*.4-prep*.12;E.rotation.x+=bate*.1}}
 if(rg&&b.tipo!=='heroi'&&!(op.morte>0))terror(b,t,dt,w,c,f);
 // a bruxa chora com o rosto nas mãos, sacudindo os ombros
 if(rg&&op.lamento>0){const k=suave(Math.min(1,op.lamento*1.6))*(1-w),sol=Math.pow(Math.max(0,Math.sin(t*8.5)),3),mix=(o,ei,v)=>o.rotation[ei]+=(v-o.rotation[ei])*k;
  for(const[a,s]of[[rg.armL,-1],[rg.armR,1]]){mix(a.sh,'x',-1.05-sol*.1);mix(a.sh,'z',-s*.16);mix(a.el,'x',-1.85);mix(a.hn,'x',-.2)}rg.spine.rotation.x+=(.3+sol*.12)*k;rg.head.rotation.x+=(.3+sol*.14)*k;rg.head.rotation.z+=Math.sin(t*2.1)*.16*k;rg.chest.rotation.z+=Math.sin(t*26)*.025*sol*k}
 // conjurar, ler e rolar
 if(rg&&op.conj>0){const k=Math.min(1,op.conj*5),trem=Math.sin(t*31)*.035;rg.armL.sh.rotation.x+=(-1.6+trem-rg.armL.sh.rotation.x)*k;rg.armL.sh.rotation.z+=(.12-rg.armL.sh.rotation.z)*k;rg.armL.el.rotation.x+=(-.12-rg.armL.el.rotation.x)*k;
  rg.armR.sh.rotation.z-=.35*k;rg.chest.rotation.y-=.28*k;rg.spine.rotation.x-=.09*k;rg.legL.hp.rotation.x-=.28*k;rg.legR.hp.rotation.x+=.22*k;rg.legL.kn.rotation.x+=.22*k;E.position.y-=.05*k}
 if(rg&&op.ler>0){const k=Math.min(1,op.ler*6);rg.hips.position.y-=.42*k;for(const p of[rg.legL,rg.legR]){p.hp.rotation.x-=1.15*k;p.kn.rotation.x+=2.0*k;p.ft.rotation.x-=.5*k}rg.legR.hp.rotation.x+=.7*k;
  for(const a of[rg.armL,rg.armR]){a.sh.rotation.x+=(-.75-a.sh.rotation.x)*k;a.el.rotation.x+=(-1.15-a.el.rotation.x)*k}rg.head.rotation.x+=.42*k;rg.spine.rotation.x+=.2*k}
 if(rg&&!e.voa&&!(op.morte>0)&&!(op.rolar>0)&&!op.bike)pulo(b,t,dt,w,op);else b.noAr=false;
 if(rg&&b.tipo==='heroi'&&!(op.morte>0)&&!(op.rolar>0)&&!op.bike){mirarCorpo(b,dt,f,w,op);if(op.re)rg.spine.rotation.x-=.13*w}
 if(op.rolar>0)rolamento(b,op.rolar);
 if(rg&&op.guardada!==undefined&&!(op.morte>0))coldre(b,dt,op);
 if(rg&&b.tranco>0&&!(op.morte>0))baque(b);
 if(!(op.morte>0))molas(b,t,dt,op);
 if(rg&&op.rolar>0)apoiarRolando(b,op.rolar);
 if(rg&&!(op.morte>0)&&!(op.rolar>0)&&!(op.pulo>0)&&!op.longe&&!op.bike)fisica(b,dt);
 if(b.arma||b.balao)armas(b,dt,t,op);
 if(op.morte>0)morrer(b,t,op.morte);
 if(b.tranco>0){b.tranco=Math.max(0,b.tranco-dt);const k=Math.sin(b.tranco/.32*Math.PI);E.rotation.x-=k*.28;E.position.z-=k*.18;E.rotation.z+=Math.sin(t*45)*k*.05;if(rg)rg.head.rotation.x-=k*.45}
}
