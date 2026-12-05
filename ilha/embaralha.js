'use strict';
// A ilha se embaralha: quando todos estão dentro de uma casa, há 50% de a porta bater sozinha
// e tudo lá fora mudar de lugar. O grupo acorda em outra casa, com um cenário novo em volta.
// Online, quem decide é o anfitrião; os outros recebem a semente e montam o mesmo cenário.
const TEMAS=[
 {nome:'Floresta Morta',nevoa:0x4a5a50,luz:0x7fffb0,peca:'arvore',n:70},
 {nome:'Cemitério Invadido',nevoa:0x5a5878,luz:0x9ab0ff,peca:'tumulo',n:60},
 {nome:'Campo dos Espantalhos',nevoa:0x6a4a30,luz:0xff9a2a,peca:'abobora',n:55},
 {nome:'Névoa de Sangue',nevoa:0x8a1a24,luz:0xff2038,peca:'pilar',n:45},
 {nome:'Ossário',nevoa:0x6a6a5a,luz:0xe8e0b0,peca:'osso',n:55}];
const EMBARALHO={chance:.5,espera:[1.6,3.8],intervalo:60,raio:[6,32]};
function criarEmbaralho(ctx){
 const{scene,heroi,J,aviso,casas}=ctx;
 let todosAntes=false,conta=0,descanso=15,marcado=null,fechadaAntes=false,tema=-1,grupo=null,postos=[],sorteado=false;
 const sorte=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

 // ---------- cenário ----------
 const PECA={
  arvore(g,r,e){const H=2.4+r()*2.6,c=0x2a2028;add(g,prism(.07,.2,H,5),c,0,H/2,0);for(let i=0;i<4;i++){const a=r()*6.28,y=H*(.45+r()*.5),m=add(g,prism(.02,.07,.7+r()*.8,4),c,Math.sin(a)*.3,y,Math.cos(a)*.3);m.rotation.set(Math.cos(a)*.9,0,-Math.sin(a)*.9)}return .32},
  tumulo(g,r){if(r()<.5){add(g,Box(.55,.75,.14),0x6a6a78,0,.36,0).rotation.z=(r()-.5)*.35;add(g,Box(.62,.12,.2),0x4a4a58,0,.06,0)}else{const t=(r()-.5)*.4;add(g,Box(.11,1.15,.09),0x4a3828,0,.55,0).rotation.z=t;add(g,Box(.6,.11,.09),0x4a3828,-t*.35,.82,0).rotation.z=t}add(g,Box(.6,.1,1.1),0x2c241c,0,.03,.65);return .34},
  abobora(g,r){if(r()<.22){add(g,prism(.04,.05,1.8,4),0x5a4228,0,.9,0);add(g,Box(1.2,.06,.06),0x5a4228,0,1.35,0);add(g,Box(.46,.6,.24),0x6a3a20,0,1.14,0);add(g,Ico(.2),0xb09050,0,1.68,0);add(g,Cone(.3,.3,6),0x2a1c14,0,1.92,0);return .3}
   const n=1+(r()*3|0);for(let i=0;i<n;i++){const s=.14+r()*.16,x=(r()-.5)*.7,z=(r()-.5)*.7;add(g,Ico(s),i?0xc05a10:0xe0701a,x,s*.8,z).scale.y=.8;add(g,prism(.018,.026,.1,4),0x3a5a24,x,s*1.55,z)}return 0},
  pilar(g,r){const H=1.2+r()*2.4;add(g,prism(.22,.34,H,5),0x3a1c22,0,H/2,0).rotation.z=(r()-.5)*.25;add(g,Cone(.26,.5,5),0x5a1620,0,H+.2,0);for(let i=0;i<3;i++){const a=r()*6.28;add(g,Cone(.1,.35+r()*.3,4),0x4a1018,Math.sin(a)*.6,.18,Math.cos(a)*.6)}return .36},
  osso(g,r){if(r()<.25){for(const s of[-1,1])for(let i=0;i<4;i++){const m=add(g,prism(.025,.05,1.3-i*.15,5),0xd8d0b8,s*.42,.55-i*.05,i*.38-.55);m.rotation.z=s*.55}add(g,Box(.1,.1,1.6),0xc8c0a8,0,.08,0);return .55}
   for(let i=0;i<9;i++){const m=add(g,prism(.025,.025,.3+r()*.3,4),0xd0c8b0,(r()-.5)*.9,.04+r()*.14,(r()-.5)*.9);m.rotation.set(1.4+r()*.4,r()*3,r())}for(let i=0;i<2;i++)add(g,Ico(.13),0xe0d8c0,(r()-.5)*.6,.16,(r()-.5)*.6);return 0}};
 function desmontarCenario(){if(!grupo)return;scene.remove(grupo);grupo.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.material)o.material.dispose()});grupo=null;
  for(const o of postos){const i=ctx.obstaculos.indexOf(o);if(i>=0)ctx.obstaculos.splice(i,1)}postos=[]}
 function montarCenario(casa,qual,semente){desmontarCenario();const T=TEMAS[qual],r=sorte(semente),molde=new THREE.Group(),porta=casas.frente(casa);grupo=new THREE.Group();scene.add(grupo);tema=qual;
  const livre=(x,z)=>altura(x,z)>.25&&Math.hypot(x,z)>SEGURO+3&&Math.hypot(x,z)<RAIO-3&&Math.hypot(x-porta.x,z-porta.z)>3.2&&!casas.lista.some(c=>Math.abs(x-c.x)<12&&Math.abs(z-c.z)<12&&casas.dentroDe(c,{x,z},-1.8));
  for(let i=0,k=0;i<T.n*4&&k<T.n;i++){const a=r()*6.283,d=EMBARALHO.raio[0]+r()*(EMBARALHO.raio[1]-EMBARALHO.raio[0]),x=casa.x+Math.sin(a)*d,z=casa.z+Math.cos(a)*d;if(!livre(x,z))continue;k++;
   const g=new THREE.Group();g.position.set(x,altura(x,z),z);g.rotation.y=r()*6.283;molde.add(g);const raio=PECA[T.peca](g,r);if(raio){const o={x,z,r:raio};postos.push(o);ctx.obstaculos.push(o)}}
  molde.updateMatrixWorld(true);const l=[];molde.traverse(m=>{if(m.isMesh)l.push([m,m.matrixWorld,m.material.color])});
  if(l.length){const m=new THREE.Mesh(juntarGeometrias(l),new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;grupo.add(m)}
  for(let i=0;i<26;i++){const a=r()*6.283,d=7+r()*26,x=casa.x+Math.sin(a)*d,z=casa.z+Math.cos(a)*d,y=Math.max(0,altura(x,z));fumaca(grupo,x,y+.7,z,4+r()*4,.2,T.nevoa);if(i%3===0)aura(grupo,x,y+.5+r()*1.4,z,.9,T.luz,.5)}}

 // ---------- a troca ----------
 function aplicar(m){const destino=casas.lista[m.c|0];if(!destino||!TEMAS[m.tm|0]||J.bike)return;
  const antes=casas.dentro(heroi.position);if(antes)casas.porta(antes,false);som.tocar('pesado',.9);J.tranco=Math.max(J.tranco||0,.5);descanso=EMBARALHO.intervalo;
  setTimeout(()=>{ctx.dissolver(()=>{casas.porta(destino,false,true);destino.k=0;destino.eixo.rotation.y=0;montarCenario(destino,m.tm|0,m.s|0);
   const lugar=((ctx.eu_id()%3)-1)*.55,p=destino.mundo(lugar,destino.d/2-1.25),f=destino.mundo(lugar,destino.d/2+1);
   heroi.position.set(p.x,destino.y+.07*destino.s,p.z);J.chao=heroi.position.y;J.alt=J.vy=J.rolar=J.conj=0;J.vel.set(0,0);ctx.virarPara(Math.atan2(f.x-p.x,f.z-p.z));},destino,TEMAS[m.tm|0].nome);
   fechadaAntes=true;marcado=destino;sorteado=true;J.tens=Math.min(1,(J.tens||0)+.5);som.tocar('sussurro',.9);
   aviso('A ilha se mexeu · lá fora agora é: '+TEMAS[m.tm|0].nome,5);ctx.registrar('A ilha se embaralhou: '+TEMAS[m.tm|0].nome);ctx.salvar()},650)}
 function disparar(){const aqui=casas.dentro(heroi.position);if(!aqui)return false;
  const outras=casas.lista.map((c,i)=>i).filter(i=>casas.lista[i]!==aqui),temas=TEMAS.map((t,i)=>i).filter(i=>i!==tema);
  const m={t:'troca',c:outras[Math.random()*outras.length|0],tm:temas[Math.random()*temas.length|0],s:Math.random()*1e9|0};ctx.mandar(m);aplicar(m);return true}

 function atualizar(dt){descanso=Math.max(0,descanso-dt);const rede=ctx.rede();
  if(rede&&rede.convidado)return;
  const aqui=casas.dentro(heroi.position);let todos=!!aqui&&!J.bike;
  if(rede&&rede.ativo)for(const o of rede.outros.values())if(o.jogando&&!casas.dentro(o.h.position))todos=false;
  if(!todos){todosAntes=false;conta=0;sorteado=false;marcado=null;return}
  const fechada=!aqui.aberta,fechou=marcado===aqui&&fechada&&!fechadaAntes;marcado=aqui;fechadaAntes=fechada;
  if(!todosAntes){todosAntes=true;conta=EMBARALHO.espera[0]+Math.random()*(EMBARALHO.espera[1]-EMBARALHO.espera[0])}
  if(sorteado||descanso>0)return;
  // um sorteio por visita: quando a porta é fechada, ou pouco depois de todos entrarem
  if(fechou||(conta>0&&(conta-=dt)<=0)){sorteado=true;if(Math.random()<EMBARALHO.chance)disparar()}}
 return{atualizar,aplicar,disparar,montarCenario,desmontarCenario,get tema(){return tema},get postos(){return postos},zerar(){desmontarCenario();descanso=15;tema=-1}}}
