'use strict';
// Cena aérea: ao ler a placa de um lugar, a câmera sobrevoa a região e conta a história dele.
// Na primeira visita aparecem também os pontos de interesse.
const HISTORIAS={
 capela:['Capela','O último chão que o pesadelo ainda não conseguiu tomar.','Quem reza aqui não é ouvido por Deus. Mas também não é encontrado.'],
 pouso:['Pouso das Almas','Uma cidade inteira sentou para jantar numa noite de outubro.','Os pratos continuam na mesa. Ninguém voltou para tirá-los.'],
 cemiterio:['Cemitério Invadido','A família do mausoléu pagou caro para descansar em paz.','Alguém de dentro destrancou a porta.'],
 floresta:['Floresta Morta','A árvore oca já era velha quando o primeiro barco encalhou.','As gaiolas nunca foram para pássaros.'],
 sangue:['Névoa de Sangue','Os canais do altar não secam, mesmo sem ninguém para enchê-los.','A chorona ainda procura quem a deitou ali.'],
 espantalhos:['Campo dos Espantalhos','O celeiro queimou com a colheita e com os colhedores.','Na manhã seguinte havia um espantalho a mais para cada um.'],
 ossario:['Ossário','Nenhum bicho da ilha era grande o bastante para deixar essas costelas.','O que quer que fosse, ainda está com fome.'],
 ruinas:['Ruínas Antigas','Antes da capela houve um templo, e antes do templo, a pergunta.','O ídolo perdeu a cabeça para parar de responder.'],
 acampamento:['Acampamento Perdido','Ergueram a paliçada para segurar o que vinha da mata.','O portão foi fechado por fora.'],
 mirante:['Fim da Ilha','Daqui se via a luz do continente.','Faz muito tempo que ela se apagou. A ponte ficou esperando.'],
 ponte:['Ponte Final','Tábuas demais para um mar tão estreito.','Do outro lado alguém também espera que ela se abra.'],
 cabana:['Casa Isolada','Quem escolhe morar longe dos vizinhos tem os seus motivos.','A luz ainda acende sozinha.']};
const MARCO0=0;const MARCO={cemiterio:'Mausoléu',floresta:'Árvore oca',sangue:'Altar de sangue',espantalhos:'Celeiro queimado',ossario:'Portal de ossos',ruinas:'Templo caído',acampamento:'Paliçada e guarita',mirante:'Torre do fim'};

function criarCinema(ctx){const{scene,camera,heroi,J,casas,mundo}=ctx,DURA=11;
 const tela=document.createElement('div');tela.id='cine';tela.hidden=true;
 tela.innerHTML='<div class="faixa cima"></div><div class="faixa baixo"></div><div class="pontos"></div><div class="texto"><h2></h2><p></p><p></p></div><small></small>';
 document.body.appendChild(tela);
 const titulo=tela.querySelector('h2'),linhas=tela.querySelectorAll('p'),camada=tela.querySelector('.pontos'),rodape=tela.querySelector('small');
 let cena=null;const v=new THREE.Vector3(),luar=new THREE.HemisphereLight(0xbfc8ff,0x4a3a5a,0);scene.add(luar);
 function lugar(nome){if(CENAS_CIN[nome]){const k=CENAS_CIN[nome],h=k.em==='heroi';return{id:nome,x:h?heroi.position.x:k.x,z:h?heroi.position.z:k.z,r:k.r,dur:k.dur,cena:true}}const q=REGIOES.find(r=>r.id===nome);if(q)return{id:q.id,x:q.x,z:q.z,r:q.r};
  if(nome==='pouso')return{id:'pouso',x:0,z:-55,r:30};if(nome==='capela')return{id:'capela',x:0,z:2,r:18};if(nome==='ponte')return{id:'ponte',x:0,z:PONTE.z0+12,r:26};
  if(nome.startsWith('cabana')){const c=casas.lista.filter(k=>k.nome==='Cabana')[+nome.slice(6)];if(c)return{id:'cabana',chave:nome,x:c.x,z:c.z,r:13}}return null}
 function pontos(l){if(l.cena)return[];const p=[],poe=(nome,x,z,alto=3)=>p.push({nome,x,z,y:Math.max(0,altura(x,z))+alto});
  if(l.id==='pouso'){const ja=new Set();for(const c of casas.lista)if(Math.hypot(c.x-l.x,c.z-l.z)<l.r+14&&!ja.has(c.nome)&&ja.size<6){ja.add(c.nome);poe(c.nome,c.x,c.z,5)}}
  else if(l.id==='capela'){poe('Capela',0,0,7);poe('Fonte que cura',mundo.fonte.x,mundo.fonte.z,2);poe('Altar do saber',mundo.atril.x,mundo.atril.z,2)}
  else if(l.id==='ponte')poe('Ponte final',0,PONTE.z0+8,3);else if(l.id==='cabana')poe('Cabana',l.x,l.z,5);
  else{poe(MARCO[l.id],l.x,l.z,7);for(const a of ARMAS_NO_MAPA)if(a.em===l.id)poe('Arma vigiada: '+ARMAS[a.arma].nome,l.x+a.d[0],l.z+a.d[1],2);
   const dentro=o=>Math.hypot(o.x-l.x,o.z-l.z)<l.r+6;const n=ctx.nos().find(dentro);if(n)poe('Coleta: '+MATERIAIS[n.mat][0],n.x,n.z,1.5);
   const b=ctx.baus().find(o=>o.tipo==='bau'&&!o.estado&&dentro(o));if(b)poe('Baú',b.x,b.z,1.8)}
  return p}
 function iniciar(nome){if(cena)return false;const l=lugar(nome);if(!l)return false;const chave=l.chave||l.id,primeira=!l.cena&&!(J.visto||[]).includes(chave);
  if(primeira){(J.visto||(J.visto=[])).push(chave)}
  const H=l.cena?CENAS_CIN[l.id].t:HISTORIAS[l.id];titulo.textContent=H[0];linhas[0].textContent=H[1];linhas[1].textContent=H[2];rodape.textContent=(window.TOQUE?'toque':'E')+' para voltar';
  camada.innerHTML='';const marcas=primeira?pontos(l).map((p,i)=>{const e=document.createElement('b');e.textContent=p.nome;e.style.transitionDelay=(2+i*.7)+'s';camada.appendChild(e);return Object.assign(p,{e})}):[];
  cena={l,dur:l.dur||DURA,t:0,marcas,primeira,y:Math.max(0,altura(l.x,l.z)),de:Math.atan2(heroi.position.x-l.x,heroi.position.z-l.z),q:scene.userData.q,nevoa:scene.fog.density};
  tela.hidden=false;tela.className='';document.body.classList.add('cinema');ctx.soltar();som.tocar('coro',.55);ctx.salvar();return true}
 function terminar(){if(!cena)return;scene.userData.q=cena.q;scene.fog.density=cena.nevoa;luar.intensity=0;cena=null;tela.hidden=true;document.body.classList.remove('cinema')}
 const pular=()=>{if(cena&&cena.t>.8)terminar()};
 tela.addEventListener('pointerdown',pular);
 // chamado no fim de cada quadro: toma a câmera enquanto a cena durar
 const fila=[];function evento(id){if(!CENAS_CIN[id]||(J.cenas||(J.cenas=[])).includes(id))return false;J.cenas.push(id);if(!iniciar(id))fila.push(id);return true}
 // chegada a um lugar-chave pela primeira vez: a câmera sobe e mostra o lugar, como numa abertura de jogo
 let _ch=0,auto=true;const CHAVES=['capela','pouso','ponte',...REGIOES.map(r=>r.id)];
 function chegada(t){if(!auto||t<_ch)return;_ch=t+.6;if((J.etapa===undefined?99:J.etapa)<99||heroi.position.x>1000||J.bike||casas.dentro(heroi.position)||!ctx.seguro||!ctx.seguro())return;
  for(const id of CHAVES){if((J.visto||[]).includes(id))continue;const l=lugar(id);if(l&&Math.hypot(heroi.position.x-l.x,heroi.position.z-l.z)<l.r*.75){iniciar(id);return}}}
 function quadro(t){if(!cena){if(fila.length)iniciar(fila.shift());else chegada(t);return}if(cena.ini===undefined)cena.ini=t;cena.t=t-cena.ini;const{l}=cena,k=Math.min(1,cena.t/cena.dur),s=k*k*(3-2*k),ang=cena.de+s*1.9,raio=l.r*(1.4-.65*s)+7,alto=l.r*(.95-.45*s)+10;
  camera.position.set(l.x+Math.sin(ang)*raio,cena.y+alto,l.z+Math.cos(ang)*raio);camera.lookAt(l.x,cena.y+1.5,l.z);camera.updateMatrixWorld();
  const q=cena.q||{chunk:42,nuvens:170,grama:1};scene.userData.q=Object.assign({},q,{chunk:Math.max(q.chunk,l.r*2+55),nuvens:0});mundo.atualizar(t,0,{x:l.x,y:cena.y,z:l.z});scene.fog.density=.009;luar.intensity=.9*Math.min(1,cena.t/1.2);
  for(const m of cena.marcas){v.set(m.x,m.y,m.z).project(camera);const fora=v.z>1||Math.abs(v.x)>.95||Math.abs(v.y)>.72;m.e.style.left=(v.x+1)*50+'%';m.e.style.top=(1-v.y)*50+'%';m.e.style.visibility=fora?'hidden':''}
  tela.className=(cena.t>.05?'on ':'')+(cena.t>cena.dur-.9?'fim':'');if(cena.t>=cena.dur)terminar()}
 return{evento,iniciar,pular,terminar,quadro,chegada,get auto(){return auto},set auto(v){auto=!!v},get ativo(){return!!cena},get marcas(){return cena?cena.marcas.length:0}}}
