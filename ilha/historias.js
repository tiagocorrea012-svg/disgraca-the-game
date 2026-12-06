'use strict';
// Memórias dos lugares: cada construção e cada canto da ilha ganha um bilhete para ler (E) que explica o que o lugar foi,
// um adereço que o segura, e um ar próprio (brasas, almas, esporos, poeira, fumaça de chaminé) que só roda por perto.
// Tudo parte de dados em TEXTOS; posições saem da geometria do mundo, então valem para todos os jogadores.
const TEXTOS={
 // cidade: o nome da casa vem de cidade.js
 'ARMAZÉM GERAL':['Caderno de fiado','Todo mundo aqui deve alguma coisa. Quem pagou foi embora, e ninguém lembra de tê-lo visto sair. O facão ficou pendurado porque ninguém veio buscar.'],
 'HOTEL ÚLTIMA NOITE':['Livro de hóspedes','Cada linha tem um nome diferente e a mesma data. A última linha está em branco, mas a caneta ainda está molhada.'],
 'FUNERÁRIA PAZ ETERNA':['Encomenda sem dono','Um caixão de adulto, pago adiantado. No campo do nome, só um espaço. O coveiro jurou que o tamanho confere com quem chegar primeiro.'],
 'SALOON DO ENFORCADO':['Aposta aberta','Quem passar a noite no fundo da ilha leva o pote. Ninguém voltou para cobrar, e o pote só cresce. Uma letra nova acrescenta: “Eu vou”.'],
 'XERIFE':['Mural de procurados','Todos os rostos têm olheiras e a mesma camiseta de dormir. Embaixo de cada um: “Visto acordado pela última vez às 03:07”.'],
 'ESCOLA VELHA':['Lousa','“Repita: eu estou acordado.” Escrito quatrocentas vezes. A letra vai ficando de criança, e na última linha já é a sua.'],
 'FERRARIA':['Ordem de serviço','Forjar doze grades para uma ponte. Pago. Entregue. A ponte não existe ainda. O ferreiro dizia que ela aparece “quando alguém rezar de verdade”.'],
 'CORTIÇO':['Aviso na porta','Não abra depois das três. O choro vem do quarto 4, mas o quarto 4 sempre esteve vazio. Quem dorme ali acorda com o rosto molhado.'],
 'PADARIA':['Receita do padeiro','O forno está quente há anos e a massa nunca estraga. Recado: “Coma só aquilo de que você se lembra de ter comido”.'],
 'BARBEARIA':['Espelho riscado','Cada reflexo atrasa um segundo. A navalha ficou aberta em cima da pia. Aviso na moldura: “Não fique de costas”.'],
 'CARPINTARIA':['Livro de encomendas','Um caixão pequeno, entregue. Um balanço, entregue. Uma cama, entregue. Nenhuma das casas do endereço existe mais.'],
 'GASOLINA':['Mapa riscado','Toda saída desenhada no mapa volta ao centro da ilha. Alguém escreveu na bomba: “vazio desde sempre”. E embaixo: “a estrada também volta”.'],
 'LANCHONETE DA VOVÓ':['Receita da vovó','O sabor é a memória que sobra. Se a comida não tem gosto de nada, é porque você já esqueceu quem era.'],
 // regiões: o marco de cada uma
 cemiterio:['Cemitério Invadido','As lápides não têm nomes, têm horários. Todas dizem 03:07, a hora em que a maioria dorme sem querer. Alguém varreu o caminho até o mausoléu hoje.'],
 floresta:['Floresta Morta','As gaiolas penduradas guardam o que os caçadores não quiseram matar. A madeira da árvore ancestral ainda lembra o choro, e devolve em eco.'],
 sangue:['Névoa de Sangue','Quem chora aqui não está triste, está avisando. O altar não pede sacrifício: ele só mostra o que a ilha já cobrou.'],
 espantalhos:['Campo dos Espantalhos','Cada espantalho foi um pedido de ajuda que ninguém ouviu. Eles vigiam uma colheita de coisas que ninguém plantou.'],
 ossario:['Ossário','Sempre sobra um osso na contagem. O portal de crânio não é uma entrada: é o que a ilha faz com quem desiste de acordar.'],
 ruinas:['Ruínas Antigas','O templo é mais velho que a ilha. O ídolo perdeu a cabeça porque a cabeça era a memória, e quem a achar vai querer devolvê-la.'],
 acampamento:['Acampamento Perdido','Sete tendas, sete diários, o mesmo último dia: “vimos uma ponte do outro lado da névoa”. Nenhum deles chegou lá.'],
 mirante:['Fim da Ilha','O arco ainda não leva a lugar nenhum. Falta alguém rezar no altar da capela pela última vez, e obedecer.'],
 // cantos da estrada: cada tipo tem variantes, usadas em rodízio
 sitio:[
  ['Sítio abandonado','A mesa ainda está posta para quatro, e a quinta cadeira, a menor, foi virada de costas. Ninguém ousou desvirar.'],
  ['Sítio abandonado','O relógio da sala parou às 03:07. O pêndulo, porém, continua balançando quando ninguém olha.'],
  ['Sítio abandonado','Na porta do celeiro, riscos de unha de dentro para fora. Na do lado de fora, riscos de unha também.']],
 acampamento_c:[
  ['Fogueira de viajante','A brasa nunca apaga: alguém a alimenta quando você olha para o outro lado. Cinco marcas na pedra, uma por noite sobrevivida.'],
  ['Fogueira de viajante','Duas canecas, uma ainda quente. Embaixo da pedra: “Fui adiante. Se me encontrar, finja que não me viu”.'],
  ['Fogueira de viajante','Um mapa queimado pela metade. O que sobrou mostra a capela, uma cruz no meio do mar e a palavra “ACORDE”.']],
 parada:[
  ['Carga perdida','O caminhão leva caixas lacradas com o mesmo destino: “Pouso das Almas”. A guia de entrega tem a sua assinatura, datada de amanhã.'],
  ['Carga perdida','O motorista deixou o rádio ligado, só estática. Se você escutar com atenção, a estática repete seu nome devagar.'],
  ['Carga perdida','Cada caixa pesa o mesmo que uma pessoa. O manifesto diz “objetos pessoais”.']],
 covas:[
  ['Covas de beira de estrada','Cada cova tem uma vela. As covas são rasas de propósito: quem foi enterrado aqui ainda tem de sair.'],
  ['Covas de beira de estrada','Quem cavou usou as mãos. As lápides são de madeira de cama, e em uma delas ainda dá para ver o colchão.'],
  ['Covas de beira de estrada','Flores frescas todas as manhãs, mas ninguém passa por aqui. A terra está mais alta do que ontem.']],
 bruxa:[
  ['Fogo das bruxas','No caldeirão ferve uma sopa de lembranças. Quem prova uma colher esquece o próprio nome por um dia.'],
  ['Fogo das bruxas','As gaiolas guardam vozes, não bichos. De noite elas cantam em coro uma canção de ninar que você conhece.'],
  ['Fogo das bruxas','A vassoura está encostada com o cabo para o céu. Nenhuma bruxa foi vista voando; todas foram vistas caindo.']],
 fazenda:[
  ['Roça','As abóboras não nascem da terra: são colocadas à noite, acesas, por quem não quer ser encontrado no escuro.'],
  ['Roça','O espantalho tem os braços abaixados desde ontem. O fazendeiro jura que ele os mantinha abertos.'],
  ['Roça','Plantaram a colheita ao contrário, de cima para baixo. O resultado cresce para dentro da terra, e cresce.']],
 capelinha:[
  ['Capelinha de estrada','Uma pequena luz para quem se perdeu. As velas são trocadas por alguém que ninguém vê, mas o cheiro de cera fresca está sempre aqui.'],
  ['Capelinha de estrada','Ex-votos: um braço de madeira, uma casa de madeira, uma cama de madeira. Pedidos de quem queria só voltar para casa.'],
  ['Capelinha de estrada','Uma frase rabiscada na parede: “Esta é a luz da capela de verdade, só que menor. Siga-a até o centro”.']],
 // moradas das regiões (rodízio)
 lenhador:[
  ['Diário do lenhador','Cortei madeira o dia inteiro. À noite, a madeira cortada estava de volta, e dessa vez tinha um rosto no tronco.'],
  ['Cepo marcado','Quinze riscos no cepo, um por árvore. A última árvore, a ancestral, ele não quis derrubar. “Ela ainda respira”, escreveu.'],
  ['Bilhete para o cão','Eu volto antes do escuro. Fique com a casinha e não deixe ninguém entrar. Se eu bater na porta, não abra.'],
  ['Lista de lenha','Para o inverno: três cordas. Para o velório: uma. Para o caso de a noite não acabar: tudo que sobrar.']],
 casa:[
  ['Carta não enviada','Querida, estou bem. A ilha é calma, só as noites demoram. Se um dia me escreverem, digam que me viram dormir tranquilo.'],
  ['Agenda','Todos os compromissos escritos com a mesma letra, de um dia que não existe. Na última página: “acordar”.'],
  ['Receituário','Remédio para o sono, remédio para acordar, remédio para lembrar. O último frasco está cheio e tem seu nome.']]};

const FRASES={'ARMAZÉM GERAL':'onde tudo se deve','HOTEL ÚLTIMA NOITE':'ninguém fez check-out','FUNERÁRIA PAZ ETERNA':'o último endereço','SALOON DO ENFORCADO':'a aposta que não fecha','XERIFE':'lei sem ninguém para cumprir','ESCOLA VELHA':'a aula ainda não acabou','FERRARIA':'forjando uma saída','CORTIÇO':'o quarto 4 está ouvindo','PADARIA':'o forno nunca esfria','BARBEARIA':'o espelho atrasa','CARPINTARIA':'madeira de quem já descansou','GASOLINA':'a estrada sempre volta','LANCHONETE DA VOVÓ':'sabor de lembrança','Cabana do Lenhador':'a floresta escuta','Casa da região':'alguém morou aqui','Cabana':'um abrigo, por enquanto'};
const AMBIENTE={
 brasa:{cor:0xff8a30,tam:.16,vy:1.3,vida:2.6,sway:.28,h:2.2,fade:1},
 fumaca:{cor:0x6a6a7a,tam:1.15,vy:.8,vida:5.5,sway:.55,h:3.4,fade:1,suave:.5},
 poeira:{vol:1,cor:0xfff0c8,tam:.075,vy:.02,vida:10,sway:.12,h:2.4,fade:1,suave:.7},
 esporo:{vol:1,cor:0x60ff90,tam:.14,vy:.14,vida:8,sway:.5,h:3.6,fade:1,suave:.8},
 cinza:{cor:0xc03040,tam:.15,vy:-.35,vida:9,sway:.45,h:6,fade:1,suave:.8},
 alma:{cor:0x80a8ff,tam:.26,vy:.5,vida:6.5,sway:.65,h:3.2,fade:1,suave:.9},
 vagalume:{vol:1,cor:0xffd060,tam:.18,vy:0,vida:5,sway:1,h:2.6,fade:2,suave:.9}};

function criarHistorias(ctx){const{scene,heroi,casas,obstaculos,J}=ctx,notas=[],emissores=[];
 const madeira=new THREE.MeshStandardMaterial({color:0x4a3626,flatShading:true,roughness:1}),papel=new THREE.MeshStandardMaterial({color:0xd8ccaa,flatShading:true,roughness:.95,emissive:0x3a2a10,emissiveIntensity:.35}),
  tinta=new THREE.MeshBasicMaterial({color:0x2a2018}),pedra=new THREE.MeshStandardMaterial({color:0x4a4048,flatShading:true,roughness:1}),
  gCx=new THREE.BoxGeometry(.46,.5,.42),gFolha=new THREE.BoxGeometry(.34,.012,.25),gLinha=new THREE.BoxGeometry(.24,.004,.012);
 J.bilhetes=Array.isArray(J.bilhetes)?J.bilhetes:[];
 // ---------- cartão de leitura ----------
 const cartao=document.createElement('div');cartao.id='bilhete';cartao.innerHTML='<small></small><p></p><i>E · fechar</i>';document.body.appendChild(cartao);
 const cTit=cartao.querySelector('small'),cTxt=cartao.querySelector('p');let aberta=null,tempo=0;
 // ---------- ar de cada lugar: partículas só por perto ----------
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function emissor(x,y,z,tipo,n,rx,rz,opc){const T=Object.assign({},AMBIENTE[tipo],opc||{}),g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),cor=new Float32Array(n*3),est=[];
  for(let i=0;i<n;i++){const vy=T.vy*rnd(.6,1.4),t=Math.random();est.push({t,fa:Math.random()*6.28,dx:rnd(-rx,rx),dz:rnd(-rz,rz),y:vy*T.vida*t,alt:rnd(0,T.h),vy})}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(cor,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({map:texPonto,size:T.tam,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));
  m.frustumCulled=false;m.visible=false;scene.add(m);const e={m,g,pos,cor,est,T,x,y,z,rx,rz,n,c:new THREE.Color(T.cor),vis:false,tempo:Math.random()*100};emissores.push(e);return e}
 function atualizarEmissor(e,dt){e.tempo+=dt;const T=e.T,r=e.c.r,gg=e.c.g,b=e.c.b;
  for(let i=0;i<e.n;i++){const p=e.est[i];p.t+=dt/T.vida;if(p.t>=1){p.t-=1;p.dx=rnd(-e.rx,e.rx);p.dz=rnd(-e.rz,e.rz);p.y=0;p.alt=rnd(0,T.h);p.fa=Math.random()*6.28}
   p.y+=p.vy*dt;
   const sw=Math.sin(e.tempo*(.7+p.fa*.1)+p.fa)*T.sway,cw=Math.cos(e.tempo*(.6+p.fa*.08)+p.fa*1.7)*T.sway;
   e.pos[i*3]=e.x+p.dx+sw*(.4+p.t);e.pos[i*3+1]=e.y+(T.vol?p.alt+p.y:T.vy<0?T.h+p.y:p.y);e.pos[i*3+2]=e.z+p.dz+cw*(.4+p.t);
   let f=T.fade===2?Math.pow(Math.sin(p.t*3.1416*2),2):Math.sin(p.t*3.1416);f=Math.max(0,f)*(T.suave||.8);e.cor[i*3]=r*f;e.cor[i*3+1]=gg*f;e.cor[i*3+2]=b*f}
  e.g.attributes.position.needsUpdate=true;e.g.attributes.color.needsUpdate=true}
 // ---------- bilhetes ----------
 const sobre=(x,z,y)=>{const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);return g};
 function pousar(id,tit,txt,x,z,y,giro,casa){const g=sobre(x,z,y);g.rotation.y=giro;
  const cx=new THREE.Mesh(gCx,madeira);cx.position.y=.25;cx.castShadow=true;g.add(cx);
  const f=new THREE.Mesh(gFolha,papel);f.position.set(.02,.512,0);f.rotation.y=.25;g.add(f);for(let i=0;i<4;i++){const l=new THREE.Mesh(gLinha,tinta);l.position.set(.02,.52,-.08+i*.052);l.scale.x=i===3?.5:1;f.add(l);l.position.set(0,.008,-.08+i*.052)}
  const luz=aura(g,0,.8,0,1.2,0xffe0a0,.4);const lido=J.bilhetes.includes(id);if(luz&&lido)luz.material.opacity=.12;
  const ob={x,z,r:.42,baixo:true,movel:true,andar:0};obstaculos.push(ob);
  notas.push({id,tit,txt,g,x,z,y,luz,casa,lido,ob});return notas[notas.length-1]}
 const livreFora=(px,pz,folga)=>altura(px,pz)>.4&&!naTrilha(px,pz,.5)&&!casas.dentro({x:px,z:pz})&&obstaculos.every(o=>o.off||Math.hypot(o.x-px,o.z-pz)>(o.r||0)+folga);
 function fora(x,z,ini){for(let d=0;d<16;d+=1.4)for(let i=0;i<16;i++){const a=ini+i*.39,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(livreFora(px,pz,1.2))return{x:px,z:pz}}return null}
 function dentro(c,evitar){const cand=[];for(let u=-c.w/2+1;u<=c.w/2-1;u+=.4)for(let v=-c.d/2+1;v<=c.d/2-1.7;v+=.4){if(Math.abs(u)<1.05&&v>c.d/2-3)continue;const q=c.mundo(u,v);let folga=9;
   for(const o of obstaculos){if(o.off||o.parede||(o.andar!==undefined&&o.andar!==0))continue;folga=Math.min(folga,Math.hypot(o.x-q.x,o.z-q.z)-(o.r||0))}for(const e of evitar)folga=Math.min(folga,Math.hypot(e.x-q.x,e.z-q.z)-.7);
   const s=Math.min(folga,1.2)+(v<0?.25:0)-Math.abs(u)*.01;if(folga>.55)cand.push({s,u,v,x:q.x,z:q.z})}
  cand.sort((a,b)=>b.s-a.s);for(const k of cand.slice(0,8)){obstaculos.push({x:k.x,z:k.z,r:.42,baixo:true,andar:0});const r=razaoAndavel(c,obstaculos);obstaculos.pop();if(r>=.95)return k}return null}
 const chegada=(x,z)=>Math.atan2(-x,-z);
 // casas da cidade e das regiões
 let rod=0,rodC=0;const facao=typeof FACAO_CASA!=='undefined'&&FACAO_CASA?[FACAO_CASA]:[];
 casas.lista.forEach(c=>{let par=TEXTOS[c.nome];if(!par){if(c.nome==='Cabana do Lenhador')par=TEXTOS.lenhador[rod++%TEXTOS.lenhador.length];else if(c.nome==='Casa da região')par=TEXTOS.casa[rodC++%TEXTOS.casa.length]}
  if(!par)return;const p=dentro(c,facao.concat(notas.filter(n=>n.casa===c)));if(!p)return;
  pousar('c'+c.id,par[0],par[1],p.x,p.z,c.y+.07*c.s,c.ry+(p.v<0?0:3.14),c);
  // poeira dentro de toda casa; chaminé com fumaça nas que têm fogo aceso
  emissor(c.x,c.y+.4*c.s,c.z,'poeira',14,c.w*c.s*.38,c.d*c.s*.38,{h:2.3});
  if(['Cabana do Lenhador','Cabana'].includes(c.nome)){const q=c.mundo(c.w/4,-c.d*.2),topo=c.y+(ANDAR*(c.andares||1)+1.85)*c.s;emissor(q.x,topo,q.z,'fumaca',9,.15,.15,{h:3.2})}
  if(['FERRARIA','PADARIA','LANCHONETE DA VOVÓ','CORTIÇO'].includes(c.nome)){const q=c.mundo(c.w/2-1.15,-c.d/2+1.15),topo=c.y+(ANDAR*(c.andares||1)+.1)*c.s;
   const ch=new THREE.Group();ch.position.set(q.x,topo-.7*c.s,q.z);ch.rotation.y=c.ry;ch.scale.setScalar(c.s);scene.add(ch);const fuste=new THREE.Mesh(new THREE.BoxGeometry(.7,2.9,.7),pedra);fuste.position.y=1.3;fuste.castShadow=true;ch.add(fuste);
   const boca=new THREE.Mesh(new THREE.BoxGeometry(.9,.14,.9),pedra);boca.position.y=2.78;ch.add(boca);
   emissor(q.x,topo+2.2*c.s,q.z,'fumaca',9,.2,.2,{h:3.2});if(c.nome==='FERRARIA')emissor(q.x,topo+2.1*c.s,q.z,'brasa',12,.25,.25,{h:2.4})}
  if(c.nome==='FUNERÁRIA PAZ ETERNA')emissor(c.x,c.y+2.8*c.s,c.z,'alma',16,c.w*c.s*.5,c.d*c.s*.5,{cor:0x5aff80,h:4.5});
  if(c.nome==='ESCOLA VELHA')emissor(c.x,c.y+3*c.s,c.z,'cinza',16,c.w*c.s*.5,c.d*c.s*.5,{cor:0xff3a40,h:3.4})});
 // marcos das regiões e cantos de estrada: bilhete perto, ar próprio no espaço todo
 const AR_REG={cemiterio:['alma',0x7aa0ff,16],floresta:['esporo',0x60ff90,18],sangue:['cinza',0xc03040,18],espantalhos:['vagalume',0xffc050,18],ossario:['alma',0xe8d8a0,14],ruinas:['esporo',0x60e8d0,14],acampamento:['vagalume',0xffa850,12],mirante:['alma',0xb090ff,10]};
 for(const q of REGIOES){const L=Math.hypot(q.x,q.z)||1,ix=q.x-q.x/L*8.5,iz=q.z-q.z/L*8.5,p=fora(ix,iz,Math.atan2(q.z,q.x)+3.14),t=TEXTOS[q.id];
  if(p&&t)pousar('r'+q.id,t[0],t[1],p.x,p.z,Math.max(0,altura(p.x,p.z)),chegada(p.x,p.z));
  const a=AR_REG[q.id];if(a){const cx=q.id==='mirante'?q.x:q.x,cz=q.id==='mirante'?q.z+4:q.z;emissor(cx,Math.max(0,altura(cx,cz)),cz,a[0],a[0]==='vagalume'?44:48,a[2],a[2],{cor:a[1]})}}
 const rodK={};const AR_CANTO={sitio:['vagalume',0xffc050,6],acampamento:['brasa',0xff8a30,1.6],parada:['vagalume',0xffb040,6],covas:['alma',0x7aa0ff,5],bruxa:['brasa',0x60f050,1.8],fazenda:['vagalume',0xffa030,7],capelinha:['vagalume',0xffd890,4]};
 for(const q of CANTOS){const chave=q.tipo==='acampamento'?'acampamento_c':q.tipo,vars=TEXTOS[chave],t=vars&&vars[(rodK[chave]=(rodK[chave]||0)+1)%vars.length],a=AR_CANTO[q.tipo];
  if(t){const p=fora(q.x+3.2,q.z+2.6,1.2);if(p)pousar('k'+Math.round(q.x)+'_'+Math.round(q.z),t[0],t[1],p.x,p.z,Math.max(0,altura(p.x,p.z)),chegada(p.x-q.x,p.z-q.z)+3.14)}
  if(a)emissor(q.x,Math.max(0,altura(q.x,q.z)),q.z,a[0],a[0]==='brasa'?16:20,a[2],a[2],{cor:a[1]})}
 // ---------- interação ----------
 const perto=()=>{let m=null,md=1.9;for(const n of notas){const d=Math.hypot(n.x-heroi.position.x,n.z-heroi.position.z);if(d<md&&Math.abs(heroi.position.y-n.y)<2.4){md=d;m=n}}return m};
 const dica=()=>{if(aberta)return'';const n=perto();return n?'<kbd>E</kbd> '+(n.lido?'Reler o bilhete':'Ler o bilhete'):''};
 function fechar(){aberta=null;cartao.classList.remove('on')}
 function usar(){if(aberta){fechar();return true}const n=perto();if(!n)return false;aberta=n;tempo=Math.max(7,n.txt.length*.085);cTit.textContent=n.tit;cTxt.textContent=n.txt;cartao.classList.add('on');som.tocar('abrir',.35);
  if(!n.lido){n.lido=true;J.bilhetes.push(n.id);if(n.luz)n.luz.material.opacity=.12;ctx.recompensa(5);ctx.salvar()}return true}
 let casaAntes=null;
 function atualizar(dt){const hp=heroi.position;
  {const c=casas.dentro(hp);if(c&&c!==casaAntes&&(J.etapa===undefined||J.etapa>=99)&&FRASES[c.nome]){const v=J.visitas||(J.visitas=[]),id='v'+c.id;if(!v.includes(id)){v.push(id);ctx.aviso(c.nome.charAt(0)+c.nome.slice(1).toLowerCase()+' · '+FRASES[c.nome],4.5)}}casaAntes=c||null}
  if(aberta){tempo-=dt;if(tempo<=0||Math.hypot(aberta.x-hp.x,aberta.z-hp.z)>3.6)fechar()}
  for(const n of notas){const d=Math.hypot(n.x-hp.x,n.z-hp.z);n.g.visible=d<46;if(n.luz&&!n.lido)n.luz.material.opacity=.32+Math.sin(performance.now()*.003+n.x)*.1}
  for(const e of emissores){const d=Math.hypot(e.x-hp.x,e.z-hp.z),v=d<e.rx+e.rz+44;if(v!==e.vis){e.vis=v;e.m.visible=v}if(v)atualizarEmissor(e,dt)}}
 function mostrar(tit,txt){aberta={x:heroi.position.x,z:heroi.position.z};tempo=Math.max(7,txt.length*.085);cTit.textContent=tit;cTxt.textContent=txt;cartao.classList.add('on');som.tocar('abrir',.35)}
 return{atualizar,usar,dica,fechar,mostrar,notas,emissores,get lidos(){return J.bilhetes.length},get aberta(){return aberta}}}
