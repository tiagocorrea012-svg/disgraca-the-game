'use strict';
// Teste dentro do navegador. Abra o jogo por um servidor estático na raiz do projeto (ex.: python -m http.server),
// entre em ilha/index.html numa janela anônima (o teste cria sobreviventes e mexe no save) e rode no console:
//   fetch('../testes/jogo.js').then(r=>r.text()).then(eval)
(async()=>{const j=window.jogo,J=j.J,r=[],erros=[];const ouvir=e=>erros.push(e.message);addEventListener('error',ouvir);
 const diz=(ok,t,extra)=>r.push((ok?'ok    ':'FALHA ')+t+(extra!==undefined?' · '+extra:''));
 const passa=(n,dt=.05)=>{for(let i=0;i<n;i++)j.atualizar(dt)};
 try{j.congelar();j.cinema.auto=false;if(!J.comecou){J.id=null;j.comecar()}j.ir('jogo');J.chegada=0;if(!J.adm)j.administrar();j.acordarTudo();passa(100);
  diz(j.selvagens.every(e=>Number.isFinite(e.h.position.x+e.h.position.y+e.h.position.z)),'criaturas em posições válidas',j.selvagens.length);
  for(let m=0;m<MAGIAS.length;m++){j.magia.escolher(m);j.magia.lancar();passa(30)}diz(true,MAGIAS.length+' magias lançadas');
  // chefes: a vida multiplicada precisa continuar depois dos primeiros quadros
  j.heroi.position.set(0,1,3.4);const antes=new Set(j.selvagens);diz(j.ameacas.invocarChefe(),'chefe invocado');const b=j.selvagens.find(e=>!antes.has(e)&&e.chefe!==undefined);
  const nasce=b.max;passa(60);diz(b.max>=nasce&&b.vida>b.max*.9,'chefe mantém a vida de chefe',nasce+' → '+b.max);
  diz(!j.capturar(b)&&j.selvagens.includes(b),'chefe não pode ser capturado');
  // capela: nenhuma criatura hostil entra no santuário
  for(const e of j.selvagens)e.furia=30;j.heroi.position.set(0,1,3);passa(200);diz(!j.selvagens.some(e=>Math.hypot(e.h.position.x,e.h.position.z)<SEGURO-.5),'santuário sem invasores');
  // mapa fixo: a assinatura precisa ser igual em toda carga da página
  const mapa=j.obstaculos.map(o=>o.x.toFixed(2)+','+o.z.toFixed(2)).join(';');const antigo=sessionStorage.getItem('disgraca.mapa');sessionStorage.setItem('disgraca.mapa',mapa);diz(!antigo||antigo===mapa,'mapa igual entre cargas',antigo?'comparado':'rode de novo após recarregar');
  // save
  J.essencia=J.essReal=321;j.administrar();J.essencia=321;J.pocoes=6;j.salvar();const d=JSON.parse(localStorage['disgraca.herois2']);const h=d.lista.find(q=>q.id===J.id);diz(h&&h.dados.essencia===321&&h.dados.pocoes===6,'save grava essência e poções');
  J.essencia=0;J.pocoes=0;j.carregar(h.dados);diz(J.essencia===321&&J.pocoes===6,'save volta igual');
  // tomos antigos: o save guarda o id de cada um
  const T=j.tomos,lidos=()=>T.filter(k=>k.lido).map(k=>k.id).join();T.forEach(k=>k.lido=false);
  j.carregar({v:2,tomosLidos:['tomo_07','tomo_03','tomo_99']});diz(lidos()==='tomo_03,tomo_07','save de tomos por id',lidos());
  j.salvar();const s=JSON.parse(localStorage['disgraca.herois2']).lista.find(q=>q.id===J.id).dados;diz(s.tomosLidos.join()==='tomo_03,tomo_07','save grava os ids',s.tomosLidos.join());
  // ouro: zumbi morto dá ouro e o save guarda
  const o0=J.ouro,z=j.criar('zumbi',1,j.heroi.position.x+3,j.heroi.position.z,false);j.selvagens.push(z);j.matar(z);j.salvar();diz(J.ouro>o0&&JSON.parse(localStorage['disgraca.herois2']).lista.find(q=>q.id===J.id).dados.ouro===J.ouro,'zumbi dá ouro e o save guarda',J.ouro-o0);
  // baús: abrir levanta a tampa e dá ouro
  const bau=j.objetos.lista.find(q=>q.tipo==='bau'&&!q.estado),o1=J.ouro;j.heroi.position.set(bau.x+.9,bau.g.position.y,bau.z);diz(j.objetos.usar(j.heroi.position),'baú abre');passa(40);diz(bau.tampa.rotation.x<-1&&J.ouro>o1,'tampa levanta e vem ouro',J.ouro-o1);
  // moto: montar, acelerar além da bicicleta, descer
  const moto=j.bikes.lista.find(q=>q.moto);j.heroi.position.set(moto.x+.8,moto.y,moto.z);diz(j.bikes.usar()&&J.bike===moto,'monta na moto');let topo=0;const de=[moto.x,moto.z];for(const o of j.obstaculos)if(o.x<de[0]+2&&o.x>de[0]-40&&Math.abs(o.z-de[1])<3.5){o.r=0;o.z+=1e5}for(let i=0;i<60;i++){j.bikes.guiar(.05,-1,0);topo=Math.max(topo,moto.vel);passa(1)}diz(topo>9.5&&Math.hypot(moto.x-de[0],moto.z-de[1])>5,'moto anda mais que a bicicleta',topo.toFixed(1)+' m/s, '+Math.hypot(moto.x-de[0],moto.z-de[1]).toFixed(1)+' m');j.bikes.usar();passa(40);diz(!J.bike&&['caindo','caida'].includes(moto.estado),'desce da moto',moto.estado);
  // loja: comprar com ouro, faltar ouro, vender, e o mercador da porta do Armazém
  J.adm=false;const L=j.loja;J.armas=['maos'];J.arma='maos';J.ouro=10;L.escolher('armas',3);diz(!L.negocio()&&J.ouro===10,'sem ouro não compra');
  J.ouro=500;L.escolher('armas',3);diz(L.negocio()&&J.ouro===425&&J.arma==='facao','compra e empunha o facão',J.ouro);
  J.pocoes=8;L.escolher('provisoes',0,5);diz(L.negocio()&&J.pocoes===9&&J.ouro===405,'poção respeita o limite',J.pocoes+' poções, '+J.ouro);
  L.escolher('pecas',3);L.negocio();L.escolher('pecas',3);L.negocio();L.escolher('vender',0);const o2=J.ouro,n=j.equip.itens.length;diz(L.negocio()&&J.ouro>o2&&j.equip.itens.length===n-1,'vende peça sobrando',J.ouro-o2);
  j.heroi.position.set(L.posicao.x+1.2,1,L.posicao.z);diz(L.usar()&&!document.querySelector('#loja').hidden&&document.querySelectorAll('#lgrade .oferta').length===9,'E perto do mercador abre a loja');j.ir('jogo');J.adm=true;
  // mapa: cada região tem cenário, criaturas e baús, e dá para chegar andando pela trilha
  const vazias=REGIOES.filter(q=>j.obstaculos.filter(o=>Math.hypot(o.x-q.x,o.z-q.z)<q.r).length<12||!j.grupos.some(g=>Math.hypot(g.x-q.x,g.z-q.z)<q.r)||j.objetos.lista.filter(o=>o.tipo==='bau'&&Math.hypot(o.x-q.x,o.z-q.z)<q.r).length<2).map(q=>q.id);diz(!vazias.length,REGIOES.length+' regiões com cenário, criaturas e baús',vazias.join());
  const presas=[];for(const q of REGIOES){const L=Math.hypot(q.x,q.z);let ruim=0;for(let d=16;d<L-5;d+=2){const[x,z]=pontoTrilha(q,d);if(altura(x,z)<-.3||j.obstaculos.some(o=>!o.off&&!o.parede&&!o.baixo&&o.base===undefined&&Math.hypot(o.x-x,o.z-z)<o.r*.5))ruim++}if(ruim>6)presas.push(q.id+':'+ruim)}diz(!presas.length,'trilhas livres até as regiões',presas.join(' '));
  // invocação: luz sobe do chão e some sozinha; nada de desenho no chão
  const antesLuz=j.scene.children.length;j.selar(j.heroi.position.x,j.heroi.position.z+3,1.5,1.2);diz(j.scene.children.length===antesLuz+3&&typeof pentagrama==='undefined','invocação ergue coluna de luz');const novos=j.scene.children.slice(antesLuz);passa(40);diz(novos.every(o=>!o.parent||!o.visible),'a luz some depois',novos.filter(o=>o.parent&&o.visible).length+' restam');
  // lista de lugares do master, placas, coleta e mapa em papel
  const M=j.mapa,tem=n=>M.placas.some(p=>p.nome===n);diz(REGIOES.every(q=>tem(q.id))&&['capela','pouso','ponte','cabana0'].every(tem),'placas nos lugares',M.placas.length);
  diz(['armazem','hotel'].every(t=>j.casas.lista.some(c=>c.tipo===t))&&M.nos.length===REGIOES.length*3,'armazém, hotel e pontos de coleta',M.nos.length);
  const no=M.nos[0],antesM=j.rpg.estado.mat[no.mat]||0;j.heroi.position.set(no.x+1.2,1,no.z);diz(M.usar()&&(j.rpg.estado.mat[no.mat]||0)>antesM&&!M.usar(),'coleta uma vez e esgota',no.mat);
  j.ir('jogo');dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));const cv=document.querySelector('#pcv'),cores=new Set();const px=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;for(let i=0;i<px.length;i+=4004)cores.add(px[i]>>4);
  diz(!document.querySelector('#papel').hidden&&cores.size>5&&getComputedStyle(document.querySelector('#bussola')).display==='none','M abre o mapa em papel, sem radar na tela',cores.size+' tons');dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));M.mao.aproximar(2);M.mao.desenhar();diz(M.mao.zoom>1.5&&document.querySelector('#pmao').width>100,'mapa na mão com zoom',M.mao.zoom.toFixed(1)+'x');dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));await new Promise(r=>setTimeout(r,900));diz(document.querySelector('#papel').hidden,'M guarda o mapa');
  j.ir('jogo');dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));diz(!document.querySelector('#pausa').hidden,'Esc pausa');
  // inventário em grade, largar coisas e besta
  j.ir('jogo');J.pocoes=3;j.rpg.abrir('maos');const B=j.bolsa,celas=()=>document.querySelectorAll('#mcorpo .grade .cela').length;diz(B&&celas()>=40,'inventário em quadradinhos',celas());
  const E2=j.equip,p=E2.adquirir('capuz_cacador')||E2.itens.find(i=>i.base==='capuz_cacador'),antesN=E2.itens.length;B.escolher('p'+p.id);j.rpg.abrir('maos');document.querySelector('#mcorpo [data-faz=largar]').click();diz(E2.itens.length===antesN-1&&E2.quedas.some(q=>q.i===p),'largar peça no chão');
  B.escolher('pocao');j.rpg.abrir('maos');document.querySelector('#mcorpo [data-faz=largarpocao]').click();diz(J.pocoes===2,'largar poção',J.pocoes);j.ir('jogo');passa(40);diz(J.pocoes===2&&E2.itens.length===antesN-1,'o largado não volta sozinho');
  j.rpg.estado.mat.virote=0;const b2=E2.adquirir('besta');diz(b2&&j.rpg.estado.mat.virote===12&&!!ARMAS.besta&&!!j.eu().raiz.userData.armas.besta,'besta com virotes');
  // revólver: gasta balas, enche o tambor e dispara
  j.ir('jogo');j.rpg.estado.mat.bala=0;const rv=j.equip.adquirir('revolver');diz(rv&&j.rpg.estado.mat.bala===12&&!!j.eu().raiz.userData.armas.revolver,'revólver com balas');
  J.armas=['maos','revolver'];J.magia=0;j.magia.empunhar('revolver');J.adm=false;J.tambores={};J.recarga=0;J.atq=0;J.chegada=0;j.heroi.position.set(0,1,20);j.atacar();passa(30);diz(J.tambores.revolver===6&&j.rpg.estado.mat.bala===6,'enche o tambor',J.tambores.revolver+'/'+j.rpg.estado.mat.bala);J.recarga=0;J.atq=0;J.fila=false;passa(10);j.atacar();passa(30);diz(J.tambores.revolver<6,'dispara e gasta do tambor',J.tambores.revolver);J.adm=true;
  // armas espalhadas com guardas, escopeta/rifle/bazuca e vida sobre a cabeça
  const sem=ARMAS_NO_MAPA.filter(a=>!j.magia.itens.some(i=>i.tipo===a.arma&&Math.hypot(i.x,i.z)>100)||!j.grupos.some(g=>g.guarda===a.arma)).map(a=>a.arma);diz(!sem.length,'armas longe e vigiadas',sem.join());
  for(const arma of['escopeta','rifle','bazuca']){J.adm=true;J.armas=['maos',arma];j.magia.empunhar(arma);j.olhar(0);J.tambores={[arma]:ARMAS[arma].tambor};J.recarga=0;J.combo=0;J.rolar=0;J.atq=0;J.fila=false;passa(30);J.atq=0;J.recarga=0;J.chegada=0;j.heroi.position.set(30,altura(30,40),40);j.heroi.rotation.y=0;const al=j.criar('carrasco',9,30,43,false);j.selvagens.push(al);j.fortalecer(al);passa(4);al.h.position.set(30,altura(30,43),43);J.atq=0;J.recarga=0;J.fila=false;j.olhar(0);const v0=al.vida;for(let t=0;t<4&&al.vida>=v0;t++){J.atq=0;J.recarga=0;J.fila=false;J.tambores={[arma]:ARMAS[arma].tambor};al.h.position.set(30,altura(30,43),43);j.olhar(0);j.atacar();passa(45)}diz(al.vida<v0,arma+' fere',Math.round(v0-al.vida));const k=j.selvagens.indexOf(al);if(k>=0){j.selvagens.splice(k,1);al.h.parent.remove(al.h)}}
  const al2=j.criar('zumbi',3,31,44,false);al2.max=al2.vida=99999;j.selvagens.push(al2);j.ir('jogo');j.heroi.position.set(31,altura(31,39),39);j.olhar(0);passa(60);diz(!!document.querySelector('#vidas span')&&j.vidas.atualizar()>0,'vida sobre a cabeça',j.vidas.atualizar());
  // degraus nas portas, desvio de obstáculo, memória e audição
  // casas: da porta se alcança quase todo o chão livre, apesar dos móveis e divisórias
  const andavel=j.casas.lista.map(c=>{const obs=j.obstaculos.filter(b=>b.r<3&&!b.andar&&!c.portas.includes(b)&&Math.hypot(b.x-c.x,b.z-c.z)<(c.w+c.d)*c.s+4),S=.15,W=c.w/2,D=c.d/2,livre=(u,v)=>{const p=c.mundo(u,v);return!obs.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.r+.28)};const ini=[0,Math.round((D+.8)/S)],vis=new Set([ini.join()]),fila=[ini];let d=0,t=0;while(fila.length){const[i,k]=fila.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=k+b,u=x*S,v=y*S,q=x+','+y;if(vis.has(q)||v>D+1.2||v<-D+.2||Math.abs(u)>(v<D-.2?W-.2:1)||!livre(u,v))continue;vis.add(q);fila.push([x,y]);if(v<D-.3)d++}}for(let i=Math.ceil((-W+.2)/S);i*S<W-.2;i++)for(let k=Math.ceil((-D+.2)/S);k*S<D-.3;k++)if(livre(i*S,k*S))t++;return d/Math.max(1,t)});diz(andavel.every(v=>v>.9),'interiores sem cômodo bloqueado',Math.round(Math.min(...andavel)*100)+'%');
  const alta=j.casas.lista.filter(c=>c.frente),pe=alta.map(c=>{const m=c.mundo(0,c.d/2+c.frente.L*.5),h=j.casas.piso(m.x,m.z);return h!==null&&h<c.y+.07*c.s&&h>=c.frente.pe-.05});diz(alta.length>0&&pe.every(Boolean),'degraus nas portas altas',alta.length);
  const ob={x:60,z:63,r:1.4};j.obstaculos.push(ob);const an=j.criar('zumbi',3,60,59,false);an.h.position.set(60,altura(60,59),59);for(let i=0;i<160;i++)j.andar(an,60,68,3,.05);diz(an.h.position.z>66,'inimigo contorna obstáculo',an.h.position.z.toFixed(1));j.obstaculos.splice(j.obstaculos.indexOf(ob),1);an.h.parent.remove(an.h);
  // motosserra, guardar a magia apertando de novo e o cão que se adota com ossos
  {J.adm=true;j.ir('jogo');j.magia.empunhar('serra');diz(J.arma==='serra'&&!!ARMAS.serra,'empunha a motosserra');j.magia.escolher(0);const m1=J.modo;j.magia.escolher(0);diz(m1==='magia'&&J.modo==='arma','apertar a magia de novo guarda',m1+' → '+J.modo);
  J.adm=false;J.cao=false;const c=j.cao;c.atualizar(.05);j.heroi.position.set(c.g.position.x+.8,c.g.position.y,c.g.position.z);j.rpg.estado.mat.osso=9;c.usar();const nao=!J.cao;j.rpg.estado.mat.osso=12;c.usar();diz(nao&&J.cao&&j.rpg.estado.mat.osso===2,'cão exige 10 ossos',j.rpg.estado.mat.osso);
  J.adm=true;j.heroi.position.x+=14;passa(80);const dc=Math.hypot(c.g.position.x-j.heroi.position.x,c.g.position.z-j.heroi.position.z);diz(dc<6,'cão acompanha',dc.toFixed(1)+' m');}
  // placas: a cena aérea abre, mostra pontos só na primeira visita e devolve a câmera
  {j.ir('jogo');J.visto=[];const p=j.mapa.placas.find(q=>q.nome==='cemiterio');j.heroi.position.set(p.x+.6,altura(p.x,p.z),p.z+.6);passa(2);const abriu=j.mapa.usar()&&j.cinema.ativo,n=j.cinema.marcas;passa(60);j.cinema.pular();j.cinema.iniciar('cemiterio');const n2=j.cinema.marcas;passa(240);diz(abriu&&n>=2&&n2===0&&!j.cinema.ativo,'placa abre a cena aérea',n+' pontos, depois '+n2);}
  // aura no lugar de nível, mais forte à noite, e conquistas
  {const de=forcaDaAura(900,false,3),noi=forcaDaAura(900,true,3);diz(de>1&&noi>de,'aura fortalece mais à noite',de.toFixed(2)+' / '+noi.toFixed(2));J.adm=false;J.feitos=[];J.abates=1;J.cao=true;const n=j.conquistas.conferir();j.conquistas.abrir();diz(n>=2&&document.querySelectorAll('#feitos li.feita').length===J.feitos.length,'conquistas registradas',J.feitos.length);document.getElementById('feitos').hidden=true;J.adm=true}
  // save ilegível vai para uma cópia
  const guardado=localStorage['disgraca.teste'];localStorage['disgraca.teste']='{quebrado';diz(guardar.ler('disgraca.teste',7)===7&&localStorage['disgraca.teste.corrompido']==='{quebrado','save ilegível é preservado');localStorage.removeItem('disgraca.teste');localStorage.removeItem('disgraca.teste.corrompido');
 }catch(e){diz(false,'exceção',e.stack.slice(0,400))}
 {const C=j.campanha,etapa0=J.etapa;J.etapa=99;J.missoes=[];J.cenas=[];j.heroi.position.set(0,0,3);for(let i=0;i<20;i++)j.atualizar(.05);diz(C.feitas.includes('m00_arma'),'campanha conclui a missão do facão','');diz(!!C.atual()&&C.atual().cap===0,'objetivo atual mostrado','');
  diz(MISSOES.every(m=>CAPITULOS[m.cap])&&new Set(MISSOES.map(m=>m.id)).size===MISSOES.length,'missões com IDs únicos e capítulo válido',MISSOES.length+' missões');
  diz(Object.keys(CENAS_CIN).length===10,'10 cenas do master em dados','');j.cinema.evento('memoria1');diz(j.cinema.ativo&&J.cenas.includes('memoria1'),'cena CIN_006 toca uma vez','');j.cinema.terminar();diz(j.cinema.evento('memoria1')===false,'cena não repete','');
  j.ameacas.carregar({chefes:0});j.administrar();j.ameacas.invocarChefe();const bo=j.selvagens.find(e=>e.chefe!==undefined);if(bo){const n=j.selvagens.length;bo.vida=bo.max*.5;for(let i=0;i<5;i++)j.atualizar(.05);diz(bo.fase===1&&j.selvagens.length>n,'chefe muda de fase e chama aliados',bo.fase+' / +'+(j.selvagens.length-n))}J.adm=false;
  diz(typeof som.mix==='function'&&document.querySelectorAll('#mixer input').length===4,'mixer de áudio na pausa','');
  {const C=j.casas,sal=C.lista.find(c=>c.nome==='SALOON DO ENFORCADO'),h=j.heroi.position;if(sal.aberta)C.porta(sal,false,true);const fora=sal.mundo(0,sal.d/2+1.3);h.set(fora.x,sal.y,fora.z);C.usar(h);for(let i=0;i<40;i++)j.atualizar(.05);
   const l=(()=>{const v=new THREE.Vector3(),m=sal.eixo.children.find(k=>k.isMesh);sal.eixo.updateWorldMatrix(true,true);m.getWorldPosition(v);return C.local(sal,{x:v.x,z:v.z}).v-sal.d/2})();diz(sal.aberta&&l<0,'porta aberta de fora gira para dentro, longe de quem abriu',l.toFixed(2));
   const pas=sal.mundo(0,sal.d/2+.3);h.set(pas.x,sal.y,pas.z);C.usar(h);diz(sal.aberta,'porta não fecha com alguém na passagem','');const lon=sal.mundo(0,sal.d/2+1.35);h.set(lon.x,sal.y,lon.z);C.usar(h);diz(!sal.aberta,'porta fecha com a passagem livre','')}
  {const f=j.magia.itens.find(i=>i.tipo==='facao'&&j.casas.dentro({x:i.x,z:i.z}));let m=9;for(const ob of j.obstaculos)if(!ob.off){const d=Math.hypot(ob.x-f.x,ob.z-f.z)-(ob.r||0);if(d<m)m=d}diz(!!f&&m>.9,'facão no armazém com folga dos móveis',m.toFixed(2)+' m')}
  {j.dormirTudo();for(let i=0;i<200;i++)j.atualizar(.05);J.etapa=0;J.graca=0;const hp=j.heroi.position;hp.set(0,0,cidZ(-30));for(let i=0;i<300;i++)j.atualizar(.05);diz(j.selvagens.filter(e=>!e.alma&&!(e.grupo&&e.grupo.temporario)).length===0,'nada nasce antes do facão','')}
  {const A=j.armarios,H=j.historias,hp=j.heroi.position,tipos={};for(const a of A.lista)tipos[a.conteudo]=(tipos[a.conteudo]||0)+1;
   diz(A.lista.length>=j.casas.lista.length&&tipos.teia>0&&(tipos.bala||0)+(tipos.cartucho||0)+(tipos.virote||0)>0,'armários: um por casa, uns com munição e outros com teia',JSON.stringify(tipos));
   const a=A.lista.find(a=>a.conteudo!=='teia'&&!a.aberto);hp.set(a.ponto.x,a.g.position.y,a.ponto.z);const mat0=Object.assign({},j.rpg.estado.mat);const ab=J.armarios.length;const u=A.usar();diz(u&&a.aberto&&J.armarios.length===ab+1&&(j.rpg.estado.mat[a.conteudo]|0)>(mat0[a.conteudo]|0),'armário abre com E e dá munição',a.conteudo);
   diz(!A.usar()&&J.armarios.length===ab+1,'armário aberto não dá munição de novo','');const q=A.lista.find(a=>a.conteudo==='teia'&&!a.aberto);hp.set(q.ponto.x,q.g.position.y,q.ponto.z);diz(A.usar()&&q.aberto,'armário de teia abre vazio','');
   const nomes=['ARMAZÉM GERAL','FUNERÁRIA PAZ ETERNA','ESCOLA VELHA'].every(n=>H.notas.some(k=>k.casa&&k.casa.nome===n));diz(H.notas.length>=60&&nomes,'bilhetes em casas, regiões e cantos',H.notas.length+'');
   let bom=0;for(const n of H.notas){hp.set(n.x+.9,n.y,n.z);if(H.dica().includes('<kbd>E</kbd>')&&H.usar()&&H.aberta===n)bom++;H.fechar()}diz(bom===H.notas.length,'todo bilhete pode ser lido com E',bom+'/'+H.notas.length);
   diz(H.emissores.length>=60,'cada lugar tem seu ar próprio (partículas)',H.emissores.length+'');
   const base=ARMAS_NO_MAPA.every(m=>{const i=j.magia.itens.find(it=>it.tipo===m.arma&&Math.hypot(it.g.position.x-(REGIOES.find(r=>r.id===m.em).x+m.d[0]),it.g.position.z-(REGIOES.find(r=>r.id===m.em).z+m.d[1]))<12);return i&&i.g.position.y>Math.max(0,altura(i.g.position.x,i.g.position.z))+.5});diz(base,'armas do mapa ficam em suportes, para pegar com E','')}
  J.etapa=etapa0}
   {const hp=j.heroi.position,C=j.cinema;j.ir('jogo');C.terminar();J.visto=(J.visto||[]).filter(k=>k!=='floresta');C.auto=true;J.etapa=99;const q=REGIOES.find(x=>x.id==='floresta');hp.set(q.x,Math.max(0,altura(q.x,q.z)),q.z);j.selvagens.forEach(e=>{if(e.h)e.h.position.set(9000,0,9000)});C.chegada(1e7+performance.now());
    diz(C.ativo&&J.visto.includes('floresta'),'chegada a um lugar-chave abre a câmera aérea sozinha','');C.terminar();C.auto=false}
   {const hp=j.heroi.position,M=j.minas;diz(M.entradas.length===15&&M.arenas.length===8,'15 minas e 8 chefes de região',M.entradas.length+' / '+M.arenas.length);
    diz(M.validar().length===0,'toda mina é conexa: salas, saída e baú alcançáveis',M.validar().join(' | '));
    const e0=M.entradas[0];hp.set(e0.fx,0,e0.fz);passa(2);const dc=M.dica();diz(dc.includes('Entrar'),'entrada da mina pede E',dc.replace(/<[^>]+>/g,''));
    M.usar();passa(5);diz(!!M.dentro&&hp.x>3700,'entra na mina e vai para o subterrâneo',hp.x.toFixed(0));
    const P=M.dentro.P;diz(M.chefesAtivos.length>=1,'chefe da mina desperta',M.chefesAtivos.length+'');
    hp.set(4000+P.saida.x+1,0,4000+P.saida.z);passa(2);diz(M.dica().includes('Voltar'),'portal de saída avisa','');
    M.chefesAtivos.slice().forEach(c=>j.matar(c.e));passa(5);diz(P.chefeMorto,'chefe da mina cai e libera o baú','');
    hp.set(4000+P.bauPos.x-1.5,0,4000+P.bauPos.z);passa(2);const ob=J.minasLimpas.length;M.usar();diz(P.bauAberto&&J.minasLimpas.length===ob+1,'baú da mina dá recompensa e marca a mina','');
    hp.set(4000+P.saida.x+1,0,4000+P.saida.z);passa(2);M.usar();passa(3);diz(!M.dentro&&hp.x<1000,'sai da mina de volta à ilha',hp.x.toFixed(0))}
 removeEventListener('error',ouvir);diz(!erros.length,'sem erros na página',erros.slice(0,5).join(' | ')||undefined);
 const t=r.join('\n');console.log(t);return t})()
