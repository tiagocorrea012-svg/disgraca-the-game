'use strict';
// Ameaças e riscos: comportamentos especiais, eventos, baús amaldiçoados, mercador, chefes e a perda ao morrer.
const CONDUTAS={observador:'Observador',emboscador:'Emboscador',ladrao:'Ladrão',parasita:'Parasita',anulador:'Anulador',ceifador:'Ceifador'};
const EVENTOS={nevoa:['Névoa Negra','não se vê quase nada',70],eclipse:['Eclipse','o dia virou noite e algo veio caçar',60],meteoros:['Chuva de Meteoritos','recolha os fragmentos',55],mercador:['Mercador Misterioso','alguém espera ao lado da capela',110]};
const CHEFES=[
 {nome:'Coveiro Colossal',tipo:'carrasco',vida:7,custo:{osso:5},essencia:100,premio:3},
 {nome:'Mãe das Lamúrias',tipo:'bruxa',vida:11,custo:{alma:3,nucleo:1},essencia:200,premio:4},
 {nome:'Titã Desperto',tipo:'demonio',vida:18,custo:{cristal:3,sangue:2,nucleo:2},essencia:400,premio:5}];
const AMEACA={condutaChance:.18,aPartirDoDia:2,eventoCada:[150,260],baus:3,morte:{materiais:.35,essencia:.3},
 mercado:[['selo',60],['alma',90],['cristal',120],['selo_maior',220]]};
function criarAmeacas(ctx){
 const{scene,heroi,J,aviso,selvagens}=ctx;
 let chefes=0,restos=null,evento=null,espera=90,baus=[],diaBaus=0,mercador=null,frags=[],brumas=[],meteoroT=0,vitrine=0;
 const entre=(a,b)=>a+Math.random()*(b-a),um_=l=>l[Math.random()*l.length|0];
 const longe=(min,max)=>{for(let i=0;i<150;i++){const a=Math.random()*6.283,d=entre(min,max),x=Math.cos(a)*d,z=Math.sin(a)*d;if(altura(x,z)>.5&&!ctx.casas.dentro({x,z})&&ctx.obstaculos.every(o=>o.off||Math.hypot(o.x-x,o.z-z)>o.r+1))return{x,z}}return{x:min,z:8}};
 const marco=(x,z,cor,monta)=>{const g=new THREE.Group();g.position.set(x,Math.max(0,altura(x,z)),z);monta(g);aura(g,0,.8,0,1.6,cor,.45);scene.add(g);return{g,x,z}};
 const perto=(o,r=2)=>o&&Math.hypot(o.x-heroi.position.x,o.z-heroi.position.z)<r;

 // ---------- baús amaldiçoados ----------
 function novoBau(){const{x,z}=longe(30,75);baus.push(marco(x,z,0xa020c0,g=>{add(g,Box(.85,.45,.55),0x2a1430,0,.24,0);add(g,Box(.9,.2,.6),0x3c1c46,0,.56,0);for(const s of[-.3,.3])add(g,Box(.08,.7,.62),0x8a7030,s,.36,0);add(g,Ico(.09),0xe040ff,0,.45,.31,glow(0xc020ff,2.4))}))}
 function abrirBau(k){const b=baus.splice(k,1)[0];scene.remove(b.g);ctx.corromper(18);const m=ctx.materiais();for(const id of['po','alma',um_(['cristal','essencia','sangue'])]){m[id]=(m[id]||0)+1}J.essencia+=70;ctx.largar(b.x+.8,b.z+.5,ctx.sortear(2));
  ctx.surgir('bau',2,6,11);ctx.surgir('bau',1,6,11);som.tocar('risada',.9);aviso('O baú estava amaldiçoado · riqueza e companhia',4);ctx.registrar('Abriu um baú amaldiçoado');ctx.salvar()}

 // ---------- eventos ----------
 function comecar(id){terminar();const E=EVENTOS[id];if(!E)return;evento={id,t:E[2]};aviso(E[0]+' · '+E[1],5);som.tocar(id==='mercador'?'sussurro':'coro',.9);ctx.registrar('Evento: '+E[0]);
  if(id==='nevoa')for(let i=0;i<22;i++){const s=fumaca(scene,0,0,0,entre(4,8),.55,0x08060c);brumas.push({s,a:Math.random()*6.283,d:entre(3.5,13),y:entre(.4,2.6)})}
  if(id==='eclipse'){ctx.surgir('eclipse',1);ctx.surgir('eclipse',1);ctx.surgir('eclipse',2)}
  if(id==='mercador'){mercador=marco(6.5,10,0xffb040,g=>{add(g,Cone(.55,1.5,7),0x2a1c3a,0,.75,0);add(g,Ico(.24),0x1a1224,0,1.62,0);add(g,Cone(.46,.5,7),0x4a2a5a,0,1.95,0);for(const s of[-.08,.08])add(g,Ico(.03),0xffd060,s,1.64,.2,glow(0xffb020,3));add(g,Box(.5,.55,.35),0x5a3c20,.65,.3,0)})}}
 function terminar(){for(const b of brumas){scene.remove(b.s);b.s.material.dispose()}brumas=[];if(mercador){scene.remove(mercador.g);mercador=null}evento=null}
 function negociar(){const[id,preco]=AMEACA.mercado[vitrine];vitrine=(vitrine+1)%AMEACA.mercado.length;if(!J.adm&&J.essencia<preco){aviso('"'+MATERIAIS[id][0]+' custa '+preco+' de essência" · E vê a próxima oferta',3);return}if(!J.adm)J.essencia-=preco;const m=ctx.materiais();m[id]=(m[id]||0)+1;som.tocar('pegar');aviso('Comprou '+MATERIAIS[id][0]+' por '+preco+' · E compra a próxima oferta',3);ctx.salvar()}

 // ---------- chefes ----------
 const chefeVivo=()=>selvagens.some(e=>e.chefe!==undefined);
 const proximoChefe=()=>CHEFES[Math.min(chefes,CHEFES.length-1)];
 const podeInvocar=()=>{const C=proximoChefe(),m=ctx.materiais();return!chefeVivo()&&(J.adm||(J.essencia>=C.essencia&&Object.entries(C.custo).every(([k,q])=>(m[k]||0)>=q)))};
 const textoChefe=()=>{const C=proximoChefe(),m=ctx.materiais();return C.nome+' · '+C.essencia+' essência, '+Object.entries(C.custo).map(([k,q])=>(m[k]||0)+'/'+q+' '+MATERIAIS[k][0]).join(', ')};
 function invocarChefe(){if(!podeInvocar())return false;const i=Math.min(chefes,CHEFES.length-1),C=CHEFES[i],e=ctx.surgir('chefe',3,21,28,C.tipo);if(!e){aviso('O ritual não encontrou espaço · tente de novo',3);return false}
  if(!J.adm){J.essencia-=C.essencia;const m=ctx.materiais();for(const[k,q]of Object.entries(C.custo))m[k]-=q}
  e.chefe=i;e.conduta=null;e.h.scale.setScalar(1.9+i*.25);e.max=e.vida=Math.round(e.max*C.vida);e.nome=C.nome;e.estado='';e.furia=30;som.tocar('coro');J.tranco=.6;aviso(C.nome+' despertou fora da capela',5);ctx.registrar('Invocou '+C.nome);ctx.salvar();return true}

 // ---------- comportamentos ----------
 function dar(e){e.conduta=null;if(e.alma||e.chefe!==undefined||ctx.dia()<AMEACA.aPartirDoDia||Math.random()>AMEACA.condutaChance)return;
  const l=Object.keys(CONDUTAS).filter(k=>k!=='ceifador'||ctx.dia()>=5);e.conduta=um_(l);e.nome=e.nome+' · '+CONDUTAS[e.conduta];if(e.conduta==='ceifador'){ctx.vestir(e,Math.max(3,e.rar|0));e.nome='Ceifador'}}
 function bateu(e){if(e.conduta==='ladrao'){const m=ctx.materiais(),tem=Object.keys(m).filter(k=>m[k]>0&&k!=='nucleo');if(tem.length){const k=um_(tem);m[k]--;e.roubo=k;e.fuga=7;aviso('O Ladrão levou '+MATERIAIS[k][0]+' · alcance-o',3)}}
  else if(e.conduta==='parasita'){J.mana=Math.max(0,J.mana-22);e.vida=Math.min(e.max,e.vida+e.max*.12)}}
 function depois(dt){const hp=heroi.position;
  for(const e of selvagens){if(e.surge>0)continue;if(e.conduta===undefined){if(!ctx.convidado())dar(e);continue}if(!e.conduta)continue;
   const p=e.h.position,d=Math.hypot(p.x-hp.x,p.z-hp.z),brava=e.furia>0||e.estado==='ataca',some=()=>ctx.andar(e,p.x*2-hp.x,p.z*2-hp.z,4.6,dt);
   if(e.conduta==='emboscador'){if(!brava&&d>4.5){e.h.visible=false;e.oculto=true}else if(e.oculto){e.oculto=false;e.h.visible=true;materializar(scene,e.b.raiz,'surge',.5);ctx.enfurecer(e);som.tocar('risada',.7)}}
   else if(e.conduta==='observador'){if(!brava&&d<9)some()}
   else if(e.conduta==='ladrao'&&e.fuga>0){e.fuga-=dt;some()}
   else if(e.conduta==='anulador'&&d<9&&!J.adm)for(const m of MAGIAS)J.recargas[m.id]=Math.max(J.recargas[m.id]||0,.5)}}
 function morte(e){if(e.alma)return;if(e.roubo){const m=ctx.materiais();m[e.roubo]=(m[e.roubo]||0)+2;ctx.coleta('Recuperou o roubo, e mais um','#ffd066')}
  if(e.chefe!==undefined){const C=CHEFES[e.chefe],m=ctx.materiais();m.nucleo=(m.nucleo||0)+e.chefe+1;ctx.ponto(3+e.chefe*2);J.essencia+=C.essencia*2;ctx.largar(e.h.position.x,e.h.position.z,C.premio);ctx.largar(e.h.position.x+1,e.h.position.z,C.premio-1);chefes=Math.max(chefes,e.chefe+1);som.tocar('sino');aviso(C.nome+' caiu · núcleo, pontos e relíquias',6);ctx.registrar('Derrotou '+C.nome);ctx.salvar()}}

 // ---------- morrer custa caro ----------
 function guardarRestos(r){if(restos&&restos.m)scene.remove(restos.m.g);restos=r;if(r)r.m=marco(r.x,r.z,0x60e0ff,g=>{add(g,Box(.4,.3,.3),0x5a4630,0,.16,0);add(g,Ico(.12),0x80f0ff,0,.55,0,glow(0x40d0ff,2.6))})}
 function morreu(){const m=ctx.materiais(),itens={};let algo=false;for(const k in m){const q=k==='nucleo'?0:Math.ceil(m[k]*AMEACA.morte.materiais);if(q>0){m[k]-=q;itens[k]=q;algo=true}}
  const ess=J.adm?0:Math.floor(J.essencia*AMEACA.morte.essencia);J.essencia-=ess;if(!algo&&!ess)return;guardarRestos({x:heroi.position.x,z:heroi.position.z,itens,ess});ctx.registrar('Caiu e deixou pertences para trás');setTimeout(()=>aviso('Parte dos seus pertences ficou onde você caiu · volte para buscar',5),4200)}
 function recolher(){const m=ctx.materiais();for(const k in restos.itens)m[k]=(m[k]||0)+restos.itens[k];J.essencia+=restos.ess;guardarRestos(null);som.tocar('pegar');aviso('Pertences recuperados',3);ctx.salvar()}

 function usar(p){const k=baus.findIndex(b=>perto(b));if(k>=0){abrirBau(k);return true}if(perto(mercador,2.4)){negociar();return true}return false}
 function atualizar(dt,t){const hp=heroi.position;
  if(diaBaus!==ctx.dia()){diaBaus=ctx.dia();while(baus.length<AMEACA.baus)novoBau()}
  for(const b of baus){b.g.visible=Math.hypot(b.x-hp.x,b.z-hp.z)<70}
  if(perto(restos,1.5))recolher();
  if(!ctx.convidado()){if(evento){evento.t-=dt;if(evento.t<=0)terminar()}else if((espera-=dt)<=0){espera=entre(...AMEACA.eventoCada);const dia=scene.userData.dia>.5;comecar(um_(Object.keys(EVENTOS).filter(k=>k!=='eclipse'||dia)))}}
  if(evento){if(evento.id==='eclipse')scene.userData.dia=Math.min(scene.userData.dia,.08);
   for(const b of brumas){b.a+=dt*.12;b.s.position.set(hp.x+Math.cos(b.a)*b.d,hp.y+b.y,hp.z+Math.sin(b.a)*b.d)}
   if(evento.id==='meteoros'&&(meteoroT-=dt)<=0){meteoroT=entre(3,5.5);const a=Math.random()*6.283,d=entre(5,18),x=hp.x+Math.cos(a)*d,z=hp.z+Math.sin(a)*d;if(altura(x,z)>.2&&!ctx.casas.dentro({x,z})){const v=new THREE.Vector3(x,altura(x,z)+.3,z);ctx.explosao(v);som.tocar('explosao',.5);if(frags.length<12)frags.push(marco(x,z,0xff7020,g=>{add(g,Ico(.2),0xff8a30,0,.22,0,glow(0xff5010,2.2))}))}}
   if(mercador)mercador.g.rotation.y=Math.atan2(hp.x-mercador.x,hp.z-mercador.z)}
  for(let i=frags.length-1;i>=0;i--)if(perto(frags[i],1.3)){scene.remove(frags[i].g);frags.splice(i,1);const m=ctx.materiais(),id=Math.random()<.3?'cristal':'essencia';m[id]=(m[id]||0)+1;ctx.coleta('Fragmento de meteoro · '+MATERIAIS[id][0],'#ff9a50');som.tocar('pegar',.7)}}
 const dica=()=>baus.some(b=>perto(b))?'<kbd>E</kbd> Abrir o baú amaldiçoado':perto(mercador,2.4)?'<kbd>E</kbd> Negociar':'';
 const salvar=()=>({chefes,restos:restos?{x:restos.x,z:restos.z,itens:restos.itens,ess:restos.ess}:null});
 function carregar(d){d=d||{};chefes=d.chefes|0;guardarRestos(d.restos&&Number.isFinite(d.restos.x)?{x:d.restos.x,z:d.restos.z,itens:d.restos.itens||{},ess:d.restos.ess|0}:null);terminar()}
 return{atualizar,depois,usar,dica,bateu,morte,morreu,salvar,carregar,comecar,terminar,invocarChefe,podeInvocar,textoChefe,get evento(){return evento},get baus(){return baus},get restos(){return restos},get chefes(){return chefes}}}
