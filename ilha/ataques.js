'use strict';
// Como cada criatura luta: golpe de perto e manobras próprias (feitiços, botes, arremessos, ondas de choque).
// Quase tudo se esquiva: rolando, pulando (o que vem pelo chão) ou saindo do lugar.
function criarAtaques(ctx){const{scene,heroi,J,casas,aplicar,andar,perseguir,encarar,investir,volDe,panDe,pisavel,magia}=ctx;
 const marcas=[];
 const pos=a=>a==='heroi'?heroi.position:a.h.position;
 const vivo=e=>ctx.selvagens.includes(e);
 const tocar=(nome,p,v=1)=>som.tocar(nome,volDe(p)*v,panDe(p));
 // quanto a criatura se apressa conforme a ilha desperta
 const ritmo=e=>Math.min(1.8,1+.075*(e.forca||0)+.012*Math.min(20,J.nivel-1))*(1-.12*(scene.userData.dia||0));
 const folego=e=>Math.max(.62,1-.045*(e.forca||0));
 const corpo=a=>{const q=pos(a);return new THREE.Vector3(q.x,q.y+1.1,q.z)};
 const mao=e=>new THREE.Vector3(e.h.position.x+Math.sin(e.h.rotation.y)*.5,e.h.position.y+1.35,e.h.position.z+Math.cos(e.h.rotation.y)*.5);
 // dano no alvo se ele ainda estiver onde o golpe cai; rente ao chão, um pulo escapa
 function cair(e,a,p,raio,mult,rente,extra){if(a!=='heroi'&&!a.remoto&&!(a.vida>0))return false;const q=pos(a);if(Math.hypot(q.x-p.x,q.z-p.z)>raio)return false;if(rente&&a==='heroi'&&J.alt>.3)return false;
  const antes=J.vida+J.escudo;aplicar(e,a,mult);if(extra&&a==='heroi'&&J.vida+J.escudo<antes)extra();return true}
 const lentidao=(s,aviso)=>()=>{J.lento=Math.max(J.lento||0,s);ctx.aviso(aviso,1.6)};
 function projetil(e,a,cor,mult,{desvio=0,raio=1.35,poca,extra}={}){const de=mao(e),para=corpo(a);if(desvio){const dx=para.x-de.x,dz=para.z-de.z,c=Math.cos(desvio),s=Math.sin(desvio);para.x=de.x+dx*c-dz*s;para.z=de.z+dx*s+dz*c}
  lancarOrbe(scene,de,para,p=>{poca?poca(p):magia.explosaoDe(p,cor,10,3,.5);cair(e,a,p,raio,mult,false,extra)},cor)}
 // marca no chão que estoura depois de um instante
 function praga(e,a,cor,mult,espera){const q=pos(a),x=q.x,z=q.z,m=luzChao(1.7,cor);m.position.set(x,altura(x,z)+.15,z);scene.add(m);tocar('praga',q);
  marcas.push({t:0,dura:espera,m,f(){const p=new THREE.Vector3(x,altura(x,z)+.4,z);magia.explosaoDe(p,cor,24,6,1);magia.onda({x,z},cor,2.4,.5);tocar('explosao',p,.8);cair(e,a,p,1.75,mult,true)}})}
 // onda de choque que corre pelo chão: pule por cima dela
 function choque(e,cor,raio,mult){const x=e.h.position.x,z=e.h.position.z,alvos=['heroi'];magia.onda({x,z},cor,raio,.65);magia.onda({x,z},0xffffff,raio*.8,.65);tocar('pesado',e.h.position);tocar('explosao',e.h.position,.5);if(volDe(e.h.position)>.55)J.tranco=Math.max(J.tranco||0,.25);
  let antes=0;const feitos=new Set();marcas.push({t:0,dura:.65,passo(k){const r=.2+raio*(1-Math.pow(1-k,3));for(const a of alvos.concat(ctx.outros())){if(feitos.has(a))continue;const q=pos(a),d=Math.hypot(q.x-x,q.z-z);if(d<=r&&d>=antes-.35){feitos.add(a);cair(e,a,q,99,mult,true)}}antes=r}})}
 function saltar(e,a,{prepara=.35,dura=.45,alto=1.1,mult=1,passa=0,extra}={}){const p=e.h.position,q=pos(a),d=Math.hypot(q.x-p.x,q.z-p.z)||1;
  e.salto={t:-prepara,dura,alto,a,mult,extra,x0:p.x,z0:p.z,x1:q.x+(q.x-p.x)/d*passa,z1:q.z+(q.z-p.z)/d*passa,bateu:false};golpear(e.b,alto?'bote':'investida',prepara+dura+.2);e.b.bateu=true;e.pendente=null}
 function sumirAtras(e,a){const q=pos(a),y=a==='heroi'?ctx.yaw():a.h.rotation.y,x=q.x-Math.sin(y)*1.8,z=q.z-Math.cos(y)*1.8;if(!pisavel(x,z)||Math.hypot(x,z)<SEGURO+.5||casas.dentro({x,z}))return false;
  magia.explosaoDe(e.h.position.clone().setY(e.h.position.y+1),0x8a0a1a,22,3,.8);tocar('salto',e.h.position);e.h.position.set(x,altura(x,z),z);magia.explosaoDe(new THREE.Vector3(x,altura(x,z)+1,z),0x8a0a1a,22,3,.8);encarar(e,q,1);e.recarga=.45;return true}
 // golpe especial que acontece no instante do impacto da animação
 function armar(e,a,anim,dura,f){golpear(e.b,anim,dura);e.pendente=null;e.especial=()=>f(e,a);if(Math.random()<.7)som.voz(e.tipo,volDe(e.h.position),panDe(e.h.position))}
 // manobras: [distância mínima, máxima, recarga mín, máx, ação]
 const MANOBRAS={
  zumbi:[[2.2,4.6,6,10,(e,a)=>saltar(e,a,{prepara:.45,dura:.38,alto:.45,mult:1})],[0,1.8,7,11,(e,a)=>armar(e,a,'agarra',1,()=>cair(e,a,e.h.position,2.6,.8,false,lentidao(2.2,'Mãos podres seguram suas pernas')))]],
  esqueleto:[[4.5,11,3.5,6,(e,a)=>armar(e,a,'orbe',.8,()=>{tocar('arremesso',e.h.position);projetil(e,a,0xe8e0c8,.75,{raio:1.1})})],[1.6,3,5,8,(e,a)=>saltar(e,a,{prepara:.2,dura:.3,alto:0,mult:1.1})]],
  aranha:[[3.5,7.5,4,7,(e,a)=>saltar(e,a,{prepara:.4,dura:.5,alto:1.3,mult:1.2})],[4,10,6,9,(e,a)=>armar(e,a,'bote',.7,()=>{tocar('arremesso',e.h.position);projetil(e,a,0x6aff2a,.6,{poca:p=>veneno(scene,p,altura(p.x,p.z)),extra:lentidao(3,'O veneno pesa nas pernas')})})]],
  mumia:[[3,9,6,9,(e,a)=>armar(e,a,'feitico',.9,()=>praga(e,a,0xd8b040,1,1.15))],[0,1.9,6,9,(e,a)=>armar(e,a,'agarra',1,()=>cair(e,a,e.h.position,2.7,.9,false,lentidao(2.8,'As ataduras prendem você')))]],
  fantasma:[[3,9,4,6.5,(e,a)=>{tocar('salto',e.h.position);saltar(e,a,{prepara:.45,dura:.42,alto:0,mult:1.15,passa:2.5})}]],
  vampiro:[[4,13,6,10,(e,a)=>sumirAtras(e,a)]],
  lobisomem:[[3.6,9,4,6.5,(e,a)=>{som.voz('lobisomem',volDe(e.h.position),panDe(e.h.position));saltar(e,a,{prepara:.42,dura:.46,alto:1.4,mult:1.3})}]],
  demonio:[[5,14,4,6,(e,a)=>armar(e,a,'orbe',.9,()=>{tocar('fogo',e.h.position);projetil(e,a,0xff7a10,1,{raio:1.7,poca:p=>{magia.explosaoDe(p,0xff6a10,24,6,.9);magia.onda(p,0xff8a20,2.2,.5);tocar('explosao',p,.7)}})})],[0,4,8,12,(e,a)=>armar(e,a,'machado',1.15,()=>choque(e,0xff4a10,5.5,.9))],[4,12,9,14,(e,a)=>armar(e,a,'feitico',1,()=>praga(e,a,0xff3010,1.2,1))]],
  palhaco:[[4,11,3.5,6,(e,a)=>armar(e,a,'orbe',.75,()=>{tocar('arremesso',e.h.position);projetil(e,a,0xdfe8ff,.8,{raio:1.1});if(e.forca>2)for(const s of[-.22,.22])projetil(e,a,0xdfe8ff,.6,{desvio:s,raio:1})})],[2,4,6,9,(e,a)=>saltar(e,a,{prepara:.25,dura:.5,alto:1.8,mult:1.1,passa:1.4})]],
  enfermeira:[[2.2,5.5,5,8,(e,a)=>saltar(e,a,{prepara:.55,dura:.28,alto:0,mult:1,extra:()=>{J.vigor=0;lentidao(2.5,'A agulha esvazia seu fôlego')()}})]],
  lenhador:[[0,2.4,5,8,(e,a)=>armar(e,a,'serra',1,()=>{for(let i=0;i<3;i++)marcas.push({t:0,dura:i*.22+.01,f(){if(vivo(e)){tocar('impacto',e.h.position);cair(e,a,e.h.position,2.6,.5)}}})})],[4,8,8,12,(e,a)=>saltar(e,a,{prepara:.6,dura:.55,alto:0,mult:1.2})]],
  remendado:[[0,3.4,5,8,(e,a)=>armar(e,a,'marreta',1.1,()=>choque(e,0x8ae06a,5,.85))],[4,10,7,11,(e,a)=>saltar(e,a,{prepara:.6,dura:.65,alto:2.2,mult:1.1})]],
  carrasco:[[0,4.5,6,9,(e,a)=>armar(e,a,'machado',1.3,()=>choque(e,0xc8a0ff,6.5,1))],[5,11,8,12,(e,a)=>armar(e,a,'lanca',.9,()=>{tocar('arremesso',e.h.position);projetil(e,a,0x9090a8,1.1,{raio:1.3,extra:lentidao(2.5,'A corrente puxa você')})})]]};
 // feitiços da bruxa
 const FEITICOS=[
  (e,a)=>{tocar('feitico',e.h.position);projetil(e,a,0x4aff6a,1,{raio:1.35})},
  (e,a)=>{tocar('feitico',e.h.position);for(const s of[-.3,0,.3])projetil(e,a,0xb04aff,.7,{desvio:s,raio:1.1})},
  (e,a)=>praga(e,a,0x4aff6a,1.25,1.05),
  (e,a)=>{tocar('feitico',e.h.position);projetil(e,a,0x4ad0ff,.6,{extra:lentidao(3,'Um mau-olhado pesa sobre você')})}];
 function bruxa(e,a,ad,dt,vm){const q=pos(a);
  // antes do primeiro feitiço ela chora sem parar; quando o choro estoura, ataca
  if(!e.chorou){e.lamento=(e.lamento||0)+dt;e.dePe=Math.min(1,.3+e.lamento/2.6*.7);encarar(e,q,dt*.5);if(e.lamento<2.6&&!(e.ferida&&e.lamento>1))return[0,0];e.chorou=true;e.dePe=0;e.recarga=.25;som.voz('grito',volDe(e.h.position),panDe(e.h.position))}
  e.dePe=0;e.sossego=0;
  if(e.b.golpe>0)return[0,0];
  if(ad>11.5||casas.separa(e.h.position,q))return[perseguir(e,q,vm,dt),vm>2.9?1:0];
  if(ad<4.2&&e.recarga>.35){const p=e.h.position,v=andar(e,p.x*2-q.x,p.z*2-q.z,vm*1.15,dt);return[v,v>2.9?1:0]}
  encarar(e,q,dt);if(e.recarga<=0){e.recarga=2.5*folego(e);const i=(e.feitico=((e.feitico===undefined?(Math.random()*4|0):e.feitico+1+(Math.random()*3|0)))%4);armar(e,a,'feitico',.85,()=>FEITICOS[i](e,a))}return[0,0]}
 // perseguir e atacar; devolve [velocidade, correndo]
 function lutar(e,a,ad,dt){const q=pos(a),vm=TIPOS[e.tipo][4]*ritmo(e);
  if(e.tipo==='bruxa')return bruxa(e,a,ad,dt,vm);
  if(e.b.golpe>0)return[0,0];
  if(casas.separa(e.h.position,q))return[perseguir(e,q,vm,dt),vm>2.9?1:0];
  e.manobra=(e.manobra===undefined?R(1,3.5):e.manobra)-dt;
  if(e.manobra<=0){const pode=(MANOBRAS[e.tipo]||[]).filter(m=>ad>=m[0]&&ad<m[1]);if(pode.length){const m=pode[Math.random()*pode.length|0];e.manobra=R(m[2],m[3])*folego(e);if(m[4](e,a)!==false)return[0,0]}else e.manobra=.35}
  if(ad>(e.b.e.alcance||1.75)){let alvo=q;if(ad>3.2&&ad<14){const p=e.h.position,l=e.flanco||(e.flanco=R(-1,1)||.5),k=l*Math.min(3.2,(ad-3)*.55);alvo={x:q.x-(q.z-p.z)/ad*k,z:q.z+(q.x-p.x)/ad*k,y:q.y}}return[perseguir(e,alvo,vm,dt),vm>2.9?1:0]}
  encarar(e,q,dt);if(e.recarga<=0){e.recarga=(e.b.e.golpe==='marreta'||e.b.e.golpe==='machado'?2.4:e.b.e.alcance?2.2:1.7)*folego(e);investir(e,a)}return[0,0]}
 // sem presa: a bruxa choraminga baixinho para quem chega perto, e volta a chorar do começo depois de um tempo
 function ocioso(e,d,dt){if(e.tipo!=='bruxa')return;e.sossego=(e.sossego||0)+dt;if(e.sossego>7){e.chorou=false;e.lamento=0;e.ferida=false}e.dePe=!e.chorou&&d<24?.12:0}
 // quem se escondeu atrás de uma porta fechada: a criatura esmurra por 10 a 20 s e depois vai embora para o lado de trás
 function sitiar(e,c,dt){const p=e.h.position,s=e.cerco||(e.cerco={t:0,total:0,dura:R(10,20),bate:R(.2,1),lado:R(-.55,.55)}),vm=TIPOS[e.tipo][4]*ritmo(e);s.total+=dt;
  const rumo=casas.ateAPorta(c,p,s.lado);let v=0;
  if(rumo&&Math.hypot(rumo.x-p.x,rumo.z-p.z)>.35)v=andar(e,rumo.x,rumo.z,vm,dt);
  if(!v){encarar(e,casas.frente(c),dt);s.t+=dt;if((s.bate-=dt)<=0){s.bate=R(1,2.4);golpear(e.b);e.pendente=null;const q=casas.frente(c);marcas.push({t:0,dura:.38,f(){if(vivo(e)&&!c.aberta){tocar('batida',q,1.15);if(Math.random()<.35)som.voz(e.tipo,volDe(p),panDe(p));if(casas.dentro(heroi.position)===c)J.tranco=Math.max(J.tranco||0,.12)}}})}}
  if(s.t>=s.dura||s.total>30){const lado=Math.random()<.5?-1:1,meio=c.mundo(lado*(c.w/2+4),c.d/2+2),fim=c.mundo(lado*R(4,14),-(c.d/2+R(20,28)));e.retira=[meio,c.mundo(lado*(c.w/2+4),-c.d/2-3),fim];e.desiste=38;e.furia=0;e.cerco=null;e.preso_=0;som.voz(e.tipo,volDe(p)*.8,panDe(p))}
  return[v,v>2.9?1:0]}
 function retirar(e,dt){e.desiste-=dt;const r=e.retira;if(!r||!r.length)return[0,0];const v=andar(e,r[0].x,r[0].z,Math.max(2,TIPOS[e.tipo][4]),dt),p=e.h.position;e.preso_=(e.preso_||0)+dt;if(!v||Math.hypot(p.x-r[0].x,p.z-r[0].z)<.8||e.preso_>9){r.shift();e.preso_=0}return[v,v>2.9?1:0]}
 // bote em andamento; devolve true enquanto a criatura estiver nele
 function voando(e,dt){const s=e.salto;if(!s)return false;s.t+=dt;const p=e.h.position;
  if(s.t<0){encarar(e,{x:s.x1,z:s.z1},dt);return true}
  const k=Math.min(1,s.t/s.dura),x=s.x0+(s.x1-s.x0)*k,z=s.z0+(s.z1-s.z0)*k;if(pisavel(x,z)&&(e.tipo==='fantasma'||!casas.separa(p,{x,z,y:p.y}))){p.x=x;p.z=z}e.alt=Math.sin(k*Math.PI)*s.alto;
  if(!s.bateu&&k>.55&&cair(e,s.a,p,1.35,s.mult,s.alto<.2,s.extra))s.bateu=true;
  if(k>=1){if(!s.bateu)cair(e,s.a,p,1.7,s.mult,s.alto<.2,s.extra);if(s.alto>1){magia.onda(p,0x8a7aa8,1.6,.45);tocar('aterrissa',p)}e.salto=null;e.alt=0;e.recarga=Math.max(e.recarga,.8)}
  return true}
 function impactar(e){if(!e.especial||!e.b.impactou)return;e.b.impactou=false;const f=e.especial;e.especial=null;f()}
 function interromper(e){e.especial=null;e.salto=null;e.alt=0}
 function atualizar(dt){for(let i=marcas.length-1;i>=0;i--){const m=marcas[i];m.t+=dt;const k=Math.min(1,m.t/m.dura);if(m.m){m.m.rotation.y+=dt*3;m.m.material.opacity=.35+k*.65;m.m.scale.set(1.7*(.6+k*.4),1,1.7*(.6+k*.4))}if(m.passo)m.passo(k);if(k>=1){if(m.m){scene.remove(m.m);m.m.material.dispose()}if(m.f)m.f();marcas.splice(i,1)}}}
 return{lutar,sitiar,retirar,ocioso,voando,impactar,interromper,atualizar,ritmo,folego,manobras:MANOBRAS}}
