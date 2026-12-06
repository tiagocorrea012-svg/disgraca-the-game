'use strict';
// Sobrevivência e RPG: dias, raridades, materiais, atributos, corrupção, eventos e a tela da mochila.
// Os números ficam em dados.js. O jogo entrega em ctx o que este módulo precisa.
function criarRPG(ctx){
 const{scene,heroi,J,selvagens,grupos}=ctx,$=s=>document.querySelector(s),B=BALANCO,C=B.corrupcao,L=B.luaDeSangue;
 const novo=()=>({dias:1,pontos:null,atr:{forca:0,vitalidade:0,inteligencia:0,agilidade:0,dominacao:0,espirito:0},mat:{},corr:0,best:{},log:[],lua:false});
 let R_=novo(),diaVisto=null,horaVista=null,tCaca=25,tLua=8,tCristal=12,tSus=20,tAluc=30,tMani=45,tBest=0,tHud=0,aba='atributos';
 const fantasmas=[],cristais=[];
 const entre=(a,b)=>a+Math.random()*(b-a);
 const noite=()=>{const h=ctx.relogio().hora;return h>=18||h<6};
 const dist=p=>Math.hypot(p.x-heroi.position.x,p.z-heroi.position.z);
 function registrar(txt){R_.log.unshift({d:R_.dias,txt});if(R_.log.length>30)R_.log.pop()}

 // ---------- atributos ----------
 const A=k=>R_.atr[k]||0;
 const gastos=()=>Object.values(R_.atr).reduce((s,v)=>s+v,0);
 function aplicarAtributos(){const b=ctx.equip().bonus();
  J.armaK=b.arma;J.espinhos=b.espinhos;J.atrVida=A('vitalidade')*8+Math.round(b.vida);J.atrMana=A('inteligencia')*8+Math.round(b.mana);
  J.fisico=(1+A('forca')*.03)*(1+b.dano);
  const abissal=Math.max(0,R_.corr-50)/50*.3;
  J.arcano=(1+A('inteligencia')*.025)*(1+b.magia)*(1+abissal);
  J.passo=1+Math.min(.2,A('agilidade')*.008)+Math.min(.18,b.vel);
  J.esquiva=Math.min(.25,A('agilidade')*.01);
  J.critico=.04+A('agilidade')*.008+b.crit;
  J.defesa=Math.min(.6,Math.min(.3,A('vitalidade')*.008)+b.defesa);
  J.captura=A('dominacao')*.012+b.captura;
  J.almaDano=1+A('dominacao')*.03;
  J.regenMana=1+A('espirito')*.02}
 function investir(k){if(!ATRIBUTOS[k]||R_.pontos<1||A(k)>=B.maxAtributo)return;R_.atr[k]++;R_.pontos--;aplicarAtributos();if(k==='vitalidade')J.vida+=8;som.tocar('clique',.8);ctx.pintar();pintar();ctx.salvar()}
 function subiuNivel(){R_.pontos+=B.pontosPorNivel;registrar('Aura desperta: '+AURAS[J.nivel-1][0]);setTimeout(()=>ctx.aviso('+'+B.pontosPorNivel+' pontos de atributo · '+(window.TOQUE?'abra o grimório':'tecla O'),3),3100)}

 // ---------- salvamento ----------
 const salvar=()=>({dias:R_.dias,pontos:R_.pontos,atr:Object.assign({},R_.atr),mat:Object.assign({},R_.mat),corr:Math.round(R_.corr*10)/10,best:R_.best,log:R_.log.slice(0,20),lua:R_.lua});
 function carregar(d){R_=novo();if(d){const n=v=>Number.isFinite(v)?v:0;R_.dias=Math.max(1,d.dias|0);R_.corr=Math.max(0,Math.min(99,n(d.corr)));for(const k in R_.atr)R_.atr[k]=Math.max(0,Math.min(B.maxAtributo,(d.atr&&d.atr[k])|0));for(const k in MATERIAIS){const q=(d.mat&&d.mat[k])|0;if(q>0)R_.mat[k]=Math.min(999,q)}R_.best=d.best&&typeof d.best==='object'?d.best:{};R_.log=Array.isArray(d.log)?d.log.slice(0,30):[];R_.pontos=d.pontos==null?null:Math.max(0,d.pontos|0);R_.lua=!!d.lua}
  // quem já tinha nível antes da expansão recebe os pontos atrasados
  if(R_.pontos===null)R_.pontos=Math.max(0,(J.nivel-1)*B.pontosPorNivel-gastos());
  diaVisto=horaVista=null;J.crise=false;aplicarAtributos();limpar()}
 function limpar(){for(const f of fantasmas)ctx.remover(f.e);fantasmas.length=0;for(const c of cristais)scene.remove(c.g);cristais.length=0}

 // ---------- raridade ----------
 const geoSelo=new THREE.RingGeometry(.8,.92,6,1);geoSelo.rotateX(-Math.PI/2);
 function sortear(minimo=0){const d=R_.dias,mult=(noite()?1.3:1)*(R_.lua?L.raridade:1);
  const pesos=RARIDADES.map((r,i)=>i<minimo||d<r.dia&&i>minimo?0:r.peso*(i?(1+(d-1)*.09*i)*mult:1));let q=Math.random()*pesos.reduce((s,v)=>s+v,0);
  for(let i=0;i<pesos.length;i++)if((q-=pesos[i])<0)return i;return minimo}
 // dá à criatura a cor e o selo da raridade (convidados recebem a raridade do anfitrião)
 function vestir(e,rar,traco){e.rar=Math.max(0,Math.min(RARIDADES.length-1,rar|0));e.traco=TRACOS[traco]?traco:null;const r=RARIDADES[e.rar];
  if(e.selo){e.h.remove(e.selo);e.selo.material.dispose();e.selo=null}
  if(!e.rar)return;
  const m=new THREE.Mesh(geoSelo.clone(),new THREE.MeshBasicMaterial({color:r.cor,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.y=.13;m.scale.setScalar(.9+e.rar*.07);e.h.add(m);e.selo=m;
  if(e.rar>=3){const s=aura(e.h,0,1.1,0,1.6+e.rar*.25,r.cor,.16+e.rar*.025);s.userData.op=s.material.opacity}}
 function batizar(e,minimo=0){const rar=sortear(minimo),chaves=Object.keys(TRACOS),traco=rar>=2?chaves[Math.random()*chaves.length|0]:null;
  e.nivel+=Math.floor((R_.dias-1)/B.diasPorNivel);vestir(e,rar,traco);e.max=Math.round(ctx.vidaMax(e.tipo,e.nivel,e.rar)*(1+.2*(e.forca||0)));e.vida=e.max}

 // ---------- criaturas extras: caçadores, lua de sangue e manifestações ----------
 function liberadas(){const l=[];for(const d in B.desbloqueio)if(R_.dias>=+d)l.push(...B.desbloqueio[d]);return l}
 function surgir(rotulo,minimo,dmin=17,dmax=27,tipo){const hp=heroi.position;
  for(let q=0;q<14;q++){const a=Math.random()*6.283,d=entre(dmin,dmax),x=hp.x+Math.sin(a)*d,z=hp.z+Math.cos(a)*d;if(!ctx.pisavel(x,z)||altura(x,z)<.2||ctx.casas.dentro({x,z})||Math.hypot(x,z)<SEGURO+5)continue;
   const l=liberadas(),t=tipo||l[Math.random()*l.length|0],nivel=1+Math.floor(R_.dias/3),g={tipo:t,n:1,x,z,nivel,t:0,vivos:1,temporario:true,caca:rotulo},e=ctx.criar(t,nivel,x,z,true);
   grupos.push(g);e.grupo=g;e.casa={x,z};if(t==='chorona')e.estado='';batizar(e,minimo);selvagens.push(e);ctx.selar(x,z,TIPOS[t][7],2.2,rotulo==='sangue'?0xff2030:0x9050ff);return e}
  return null}
 const vivosDe=r=>grupos.filter(g=>g.caca===r&&g.vivos>0).length;
 function recolherCacadores(){for(let i=selvagens.length-1;i>=0;i--){const e=selvagens[i];if(e.grupo&&e.grupo.caca&&dist(e.h.position)>26){selvagens.splice(i,1);e.grupo.vivos=0;e.sumindo=1.2;ctx.partindo.push(e);materializar(scene,e.b.raiz,'some',1.2)}}}

 // ---------- eventos ----------
 function luaDeSangue(on){if(R_.lua===on)return;R_.lua=on;if(on){tLua=6;ctx.aviso('LUA DE SANGUE · a caçada começou',6);som.tocar('coro',1);som.tocar('espanto',.7);registrar('A Lua de Sangue subiu')}else{ctx.aviso('A Lua de Sangue se pôs · você sobreviveu',5);registrar('Sobreviveu à Lua de Sangue')}}
 function anoiteceu(){const d=R_.dias;if(d<L.aPartirDoDia)return;if(d%L.garantidaCada===0||Math.random()<L.chance)setTimeout(()=>{if(noite())luaDeSangue(true)},4500)}
 function amanheceu(){R_.dias++;registrar('Dia '+R_.dias+' começou');if(R_.lua)luaDeSangue(false);
  const novos=(B.desbloqueio[R_.dias]||[]).map(t=>TIPOS[t][0]),rar=RARIDADES.find(r=>r.dia===R_.dias);
  setTimeout(()=>ctx.aviso('Dia '+R_.dias+' sobrevivido'+(novos.length?' · novos caçadores: '+novos.join(', '):rar?' · surgem criaturas '+rar.nome.toLowerCase()+'s':''),6),4300);recolherCacadores();ctx.salvar()}

 // ---------- saque, bestiário ----------
 function ganhar(mat,q=1){R_.mat[mat]=Math.min(999,(R_.mat[mat]||0)+q)}
 function ficha(tipo){return R_.best[tipo]||(R_.best[tipo]={v:0,m:0,c:0,r:0})}
 function morte(e){if(e.alma)return;const r=RARIDADES[e.rar||0],f=ficha(e.tipo);f.v=1;f.m++;f.r=Math.max(f.r,e.rar||0);
  const mult=(R_.lua?L.saque:1),caiu={};
  for(const[mat,p]of SAQUE[e.tipo]||[]){if(mat==='po'&&!noite())continue;let q=0;for(let i=0;i<mult;i++)if(Math.random()<p*(1+(r.premio-1)*.25)*(1+ctx.equip().bonus().saque))q++;if((e.rar||0)>=3&&q)q++;if(q)caiu[mat]=q}
  if((e.rar||0)>=2&&Math.random()<.25*(e.rar-1))caiu.alma=(caiu.alma||0)+1;
  if(R_.lua&&Math.random()<L.chanceCristal)caiu.sangue=1;
  const txt=Object.entries(caiu).map(([m,q])=>{ganhar(m,q);return q+'× '+MATERIAIS[m][0]});
  if(txt.length)coleta('+ '+txt.join(' · '),RARIDADES[Math.max(...Object.keys(caiu).map(m=>MATERIAIS[m][1]))].css);
  if((e.rar||0)>=3)registrar(r.nome+': '+e.nome+' caiu');
  if(e.traco==='explosivo'){const p=e.h.position;som.tocar('explosao',Math.max(0,1-dist(p)/26));ctx.explodir(p,r.cor);if(dist(p)<3.2)ctx.ferirJogador(16+e.nivel*2)}}
 function captura(e){const f=ficha(e.tipo);f.v=1;f.c++;f.r=Math.max(f.r,e.rar||0);registrar('Capturou '+e.nome+' ('+RARIDADES[e.rar||0].nome+')')}
 const premio=e=>RARIDADES[e.rar||0].premio*(R_.lua?L.essencia:1);
 let tColeta=null;
 function coleta(txt,cor){let el=$('#coleta');if(!el){el=document.createElement('div');el.id='coleta';$('#hud').appendChild(el)}el.textContent=txt;el.style.color=cor;el.className='on';clearTimeout(tColeta);tColeta=setTimeout(()=>el.className='',3200)}

 // ---------- cristais da madrugada: valem muito e fazem barulho ----------
 function brotarCristal(){const hp=heroi.position;for(let q=0;q<10;q++){const a=Math.random()*6.283,d=entre(11,24),x=hp.x+Math.sin(a)*d,z=hp.z+Math.cos(a)*d;if(!ctx.pisavel(x,z)||altura(x,z)<.2||ctx.casas.dentro({x,z})||Math.hypot(x,z)<SEGURO+4)continue;
   const g=new THREE.Group();g.position.set(x,altura(x,z),z);const mat=new THREE.MeshBasicMaterial({color:0xc070ff});for(const[ox,oz,h,i]of[[0,0,.75,.05],[.17,.08,.45,-.4],[-.15,.1,.38,.45]]){const m=new THREE.Mesh(new THREE.ConeGeometry(.1,h,5),mat);m.position.set(ox,h/2,oz);m.rotation.z=i;g.add(m)}
   aura(g,0,.45,0,1.7,0xa040ff,.55);scene.add(g);cristais.push({g,t:B.cristais.vida});return}}
 function colher(i){const c=cristais[i];cristais.splice(i,1);scene.remove(c.g);ganhar('cristal');coleta('+ 1× Cristal amaldiçoado · o estalo ecoa pela ilha',RARIDADES[3].css);som.tocar('pegar');som.tocar('unhas',.7);corromper(2);
  ctx.onda(c.g.position,0xb060ff,9,1.1);for(const e of selvagens)if(dist(e.h.position)<22)ctx.provocar(e)}

 // ---------- corrupção ----------
 const estagio=()=>R_.corr>=76?3:R_.corr>=51?2:R_.corr>=26?1:0;
 function corromper(q){if(J.adm&&q>0)return;const antes=estagio();if(q>0)q*=1-Math.min(.85,A('espirito')*.025+ctx.equip().bonus().espirito);R_.corr=Math.max(0,Math.min(100,R_.corr+q));const agora=estagio();
  if(agora>antes){ctx.aviso(['','Sussurros: algo começa a falar com você','Alucinações: não confie no que vê','Corrupção alta: manifestações e magia instável'][agora],5);som.tocar(agora<2?'sussurro':'coro',.8)}
  if(R_.corr>=100)crise()}
 function crise(){R_.corr=65;ctx.aviso('COLAPSO · algo atravessou para este lado',6);som.tocar('espanto',1);som.tocar('risada',.9);J.tranco=Math.max(J.tranco||0,.5);registrar('Colapso de corrupção');J.crise=true;J.vida=Math.max(1,J.vida-20);surgir('mancha',3,7,12,'demonio')}
 function alucinar(){const hp=heroi.position,y=ctx.yaw()+(Math.random()<.5?1:-1)*entre(.15,.6),d=entre(7,13),x=hp.x+Math.sin(y)*d,z=hp.z+Math.cos(y)*d;if(!ctx.pisavel(x,z)||ctx.casas.dentro({x,z})||ctx.casas.dentro(hp))return;
  const l=['fantasma','chorona','enfermeira','palhaco','carrasco'],e=ctx.criar(l[Math.random()*l.length|0],1,x,z,false);e.h.rotation.y=Math.atan2(hp.x-x,hp.z-z);if(e.tipo==='chorona')e.dePe=1;fantasmas.push({e,t:entre(1.6,3.2),some:false});som.tocar(Math.random()<.5?'sussurro':'risada',.6)}
 function lancou(id){const p=C.porMagia[id];if(p)corromper(p);
  // magia instável quando a corrupção está alta
  if(estagio()===3&&Math.random()<.12){if(Math.random()<.5){J.mana=Math.max(0,J.mana-18);ctx.aviso('A magia escapa · mana queimada',2)}else{J.vida=Math.max(1,J.vida-12);ctx.aviso('A magia morde de volta',2)}$('#vinheta').classList.add('dor');J.dorT=.28}}

 // ---------- fabricação ----------
 const pode=r=>Object.entries(r.custo).every(([m,q])=>(R_.mat[m]||0)>=q);
 function fabricar(id){const r=RECEITAS.find(x=>x.id===id);if(!r||!pode(r))return;if(id==='pocao'&&J.pocoes>=9)return ctx.aviso('Não cabe mais poção',2);for(const[m,q]of Object.entries(r.custo))R_.mat[m]-=q;
  if(id==='pocao')J.pocoes++;else if(id==='elixir')corromper(C.elixir);else if(id==='rito')R_.pontos++;else if(id==='oferta')J.essencia+=90;else if(MATERIAIS[id])R_.mat[id]=(R_.mat[id]||0)+(r.qtd||1);
  som.tocar('nivel',.7);registrar('Fabricou: '+r.nome);ctx.pintar();pintar();ctx.salvar()}
 function purificar(){if(R_.corr<1||(!J.adm&&J.essencia<C.custoAltar))return;if(!J.adm)J.essencia-=C.custoAltar;corromper(C.altar);som.tocar('conjurar',.8);ctx.pintar();ctx.salvar()}

 // ---------- quadro a quadro ----------
 function atualizar(dt,t){const rel=ctx.relogio(),h=rel.hora,hp=heroi.position,n=noite(),seguro=Math.hypot(hp.x,hp.z)<SEGURO,casa=ctx.casas.dentro(hp),anfitriao=!ctx.rede().convidado;
  if(diaVisto===null){diaVisto=rel.dia;horaVista=h;if(!n)R_.lua=false}
  if(rel.dia!==diaVisto){if(rel.dia>diaVisto)amanheceu();diaVisto=rel.dia}
  if(horaVista<18&&h>=18)anoiteceu();horaVista=h;
  if(R_.lua&&!n)luaDeSangue(false);
  J.percepcao=R_.lua?L.percepcao:1;
  scene.userData.sangue=(scene.userData.sangue||0)+((R_.lua?1:0)-(scene.userData.sangue||0))*Math.min(1,dt*.6);
  // corrupção
  let q=0;if(seguro)q+=C.capela;else{if(n&&J.apagada&&!casa)q+=C.escuro;else if(n&&!casa)q+=C.noite;else if(!n&&!J.apagada)q+=C.dia;if(R_.lua&&!casa)q+=C.sangue;
   if(selvagens.some(e=>C.entidades.includes(e.tipo)&&dist(e.h.position)<10))q+=C.entidade}
  if(q)corromper(q*dt);
  const st=estagio();
  if(st>=1&&(tSus-=dt)<=0){tSus=entre(22,45)-st*4;som.tocar(Math.random()<.7?'sussurro':'unhas',.35+st*.15)}
  if(st>=2&&(tAluc-=dt)<=0){tAluc=entre(28,60)-(st-2)*10;alucinar()}
  if(st>=3&&anfitriao&&!seguro&&(tMani-=dt)<=0){tMani=entre(60,95);if(vivosDe('mancha')<2&&surgir('mancha',2,10,16,'fantasma'))ctx.aviso('Algo veio atrás da sua corrupção',3)}
  for(let i=fantasmas.length-1;i>=0;i--){const f=fantasmas[i];f.t-=dt;posar(f.e.b,t,dt,{de_pe:f.e.dePe});if(!f.some&&(f.t<=0||dist(f.e.h.position)<4.5)){f.some=true;f.t=.7;materializar(scene,f.e.b.raiz,'some',.7)}else if(f.some&&f.t<=-.1){ctx.remover(f.e);fantasmas.splice(i,1)}}
  // caçadores noturnos e lua de sangue (quem simula é o anfitrião)
  if(anfitriao&&n&&!seguro){if(R_.dias>=B.cacada.aPartirDoDia&&(tCaca-=dt)<=0){tCaca=B.cacada.intervalo*entre(.7,1.3)*(h<6?.7:1);if(vivosDe('noite')<B.cacada.maximo&&surgir('noite',0)){som.tocar('unhas',.5)}}
   if(R_.lua&&(tLua-=dt)<=0){tLua=L.intervalo*entre(.7,1.3);if(vivosDe('sangue')<L.extras){const e=surgir('sangue',Math.random()<.4?1:0,15,24);if(e)e.furia=14}}}
  // cristais
  if(h>=B.cristais.inicio&&h<B.cristais.fim&&(tCristal-=dt)<=0){tCristal=B.cristais.intervalo*entre(.6,1.4);if(cristais.length<B.cristais.maximo)brotarCristal()}
  for(let i=cristais.length-1;i>=0;i--){const c=cristais[i];c.t-=dt;c.g.visible=dist(c.g.position)<45;c.g.scale.setScalar(1+Math.sin(t*3+i*2)*.07);if(dist(c.g.position)<1.2)colher(i);else if(c.t<=0||!n){scene.remove(c.g);cristais.splice(i,1)}}
  // raridades e habilidades
  for(const e of selvagens){if(e.rar===undefined){if(anfitriao)batizar(e);else continue}
   if(e.selo){e.selo.rotation.y=t*(.8+e.rar*.2);e.selo.material.opacity=.55+Math.sin(t*3+e.b.pe)*.2}
   if(!e.traco||!anfitriao||e.surge>0)continue;
   if(e.traco==='regenera'&&e.vida<e.max)e.vida=Math.min(e.max,e.vida+e.max*.025*dt);
   else if(e.traco==='apagador'){e.sopro=Math.max(0,(e.sopro||0)-dt);if(!e.sopro&&!J.apagada&&e.furia>0&&dist(e.h.position)<6){e.sopro=22;J.apagada=true;som.tocar('sussurro',.9);ctx.aviso(e.nome+' soprou a sua luz · F acende',3)}}}
  if((tBest-=dt)<=0){tBest=1;for(const e of selvagens)if(e.rar!==undefined&&dist(e.h.position)<14){const f=ficha(e.tipo);f.v=1;f.r=Math.max(f.r,e.rar)}}
  if((tHud-=dt)<=0){tHud=.2;pintarHud()}}
 function pintarHud(){let el=$('#corrupcao');if(!el){el=document.createElement('div');el.id='corrupcao';el.innerHTML='<span></span><b><i></i></b><em></em>';$('#hud').appendChild(el)}
  const c=Math.round(R_.corr),st=estagio();el.hidden=c<1&&!R_.lua;el.className='e'+st+(R_.lua?' lua':'');el.firstChild.textContent='Corrupção '+c+'%';el.querySelector('i').style.width=c+'%';el.lastChild.textContent=R_.lua?'☾ Lua de Sangue':['','Sussurros','Alucinações','Manifestações'][st]}

 // ---------- tela da mochila ----------
 const tela=document.createElement('section');tela.id='mochila';tela.className='tela escura';tela.hidden=true;
 tela.innerHTML='<div class="painel caixa"><header><div><div class="rotulo" id="mresumo"></div><h2>Sobrevivência</h2></div><button class="botao" data-sair>Fechar</button></header><nav></nav><div id="mcorpo"></div></div>';document.body.appendChild(tela);
 const ABAS=[['maos','Inventário'],['magias','Magias'],['atributos','Atributos'],['mochila','Fabricar'],['bestiario','Bestiário'],['registro','Registro']];
 const pct=v=>Math.round(v*100)+'%';
 function pintar(){const rol=$('#mcorpo').scrollTop;aplicarAtributos();
  tela.querySelector('nav').innerHTML=ABAS.map(([k,n])=>`<button class="botao ${aba===k?'on':''}" data-aba="${k}">${n}${k==='atributos'&&R_.pontos?' ('+R_.pontos+')':''}</button>`).join('');
  $('#mresumo').textContent=R_.dias+(R_.dias>1?' dias':' dia')+' na ilha · '+J.ouro+' de ouro · aura '+AURAS[rankAura(J.aura||0)][0]+' · corrupção '+Math.round(R_.corr)+'%';
  let h='';
  if(aba==='equip')aba='maos';
  if(aba==='maos')h=ctx.bolsa().html();else if(aba==='magias')h=ctx.inventario(aba);
  else if(aba==='atributos')h=`<p class="rotulo">Pontos livres: ${R_.pontos}</p><ul>`+Object.entries(ATRIBUTOS).map(([k,[n,d]])=>`<li><div class="info">${n} <b>${A(k)}</b><div class="rotulo">${d}</div></div><button class="botao" data-atr="${k}" ${R_.pontos<1||A(k)>=B.maxAtributo?'disabled':''}>+1</button></li>`).join('')+'</ul><dl>'+[['Vida máxima',ctx.maxVida()],['Mana máxima',ctx.maxMana()],['Dano com armas','+'+pct(J.fisico-1)],['Dano mágico','+'+pct(J.arcano-1)],['Crítico',pct(J.critico)],['Esquiva',pct(J.esquiva)],['Defesa',pct(J.defesa)],['Captura extra','+'+pct(J.captura)]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')+'</dl>';
  else if(aba==='mochila'){const l=Object.entries(MATERIAIS).filter(([k])=>R_.mat[k]);h='<div class="itens">'+(l.map(([k,[n,r]])=>`<div style="--rar:${RARIDADES[r].css}">${icone(k)}<b>${R_.mat[k]}</b><span>${n}</span><small>${RARIDADES[r].nome}</small></div>`).join('')||'<p class="rotulo">Vazia · derrote criaturas e procure cristais de madrugada</p>')+'</div><p class="rotulo">Fabricar</p><ul>'+RECEITAS.map(r=>`<li><div class="info">${icone(r.id)}${r.nome}<div class="rotulo">${r.desc} · ${Object.entries(r.custo).map(([m,q])=>(R_.mat[m]||0)+'/'+q+' '+MATERIAIS[m][0]).join(', ')}</div></div><button class="botao" data-fab="${r.id}" ${pode(r)?'':'disabled'}>Criar</button></li>`).join('')+'</ul>'}
  else if(aba==='bestiario'){const ids=Object.keys(TIPOS),v=ids.filter(k=>R_.best[k]&&R_.best[k].v);h=`<p class="rotulo">${v.length} de ${ids.length} encontradas</p><ul>`+ids.map(k=>{const f=R_.best[k];if(!f||!f.v)return'<li class="oculta"><div class="info">???<div class="rotulo">ainda não encontrada</div></div></li>';const r=RARIDADES[f.r]||RARIDADES[0];return`<li><div class="info">${TIPOS[k][0]}<div class="rotulo">derrotadas ${f.m|0} · capturadas ${f.c|0} · maior raridade <em style="color:${r.css}">${r.nome}</em></div></div></li>`}).join('')+'</ul>'}
  else h='<ul>'+(R_.log.map(l=>`<li><div class="info">${ctx.esc(l.txt)}<div class="rotulo">dia ${l.d|0}</div></div></li>`).join('')||'<li class="rotulo">Nada aconteceu ainda</li>')+'</ul>';
  if(J.adm)h+='<p><button class="botao fraco" data-adm="lua">Adm · Lua de Sangue</button> <button class="botao fraco" data-adm="corr">Adm · +25 corrupção</button> <button class="botao fraco" data-adm="mat">Adm · materiais</button> <button class="botao fraco" data-adm="peca">Adm · equipamento</button></p>';
  $('#mcorpo').innerHTML=h;$('#mcorpo').scrollTop=rol}
 tela.addEventListener('click',ev=>{if(aba==='maos'&&ctx.bolsa().clique(ev.target))return pintar();const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mao){ctx.mexer(d.mao,d.v);pintar()}else if(d.sair!==undefined)ctx.ir('jogo');else if(d.aba){aba=d.aba;$('#mcorpo').scrollTop=0;pintar()}else if(d.atr)investir(d.atr);else if(d.fab)fabricar(d.fab);
  else if(d.adm){if(d.adm==='lua'){if(!noite())ctx.relogio().avancar((18.2-ctx.relogio().hora+24)%24);horaVista=ctx.relogio().hora;luaDeSangue(!R_.lua)}else if(d.adm==='corr'){const a=J.adm;J.adm=false;corromper(25);J.adm=a}else if(d.adm==='peca')ctx.equip().largar(heroi.position.x+1.8,heroi.position.z+.4,2+(Math.random()*4|0));else for(const k in MATERIAIS)ganhar(k,5);pintar()}});
 const abrir=a=>{if(typeof a==='string')aba=a;ctx.ir('mochila');pintar()};
 for(const[pai,antes]of[['#pausa','#continuar'],['#livro aside','#ficha']]){const b=document.createElement('button');b.type='button';b.className='botao fraco abreMochila';b.textContent='Atributos e mochila';b.onclick=abrir;$(pai).insertBefore(b,$(antes))}

 // altar da capela também purifica
 const pur=document.createElement('button');pur.type='button';pur.className='botao';pur.id='purificar';$('#melhorias').after(pur);
 const pintarPur=()=>{pur.textContent='Purificar corrupção ('+Math.round(R_.corr)+'%) · '+C.custoAltar+' essência';pur.disabled=R_.corr<1||(!J.adm&&J.essencia<C.custoAltar)};
 pur.onclick=()=>{purificar();ctx.pintarAltar();pintarPur()};

 aplicarAtributos();
 return{recalcular:aplicarAtributos,coleta,registrar,sortear,salvar,carregar,atualizar,batizar,vestir,morte,captura,premio,subiuNivel,lancou,corromper,abrir,pintar,pintarPur,investir,fabricar,surgir,luaDeSangue,estagio,
  bebeu:()=>corromper(C.pocao),get estado(){return R_},get lua(){return R_.lua},fantasmas,cristais}}
