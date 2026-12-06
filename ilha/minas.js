'use strict';
// Minas: uma por tipo de criatura. Cada mina é uma masmorra própria, fora da ilha, onde só aquela criatura vive.
// Entrada na ilha (boca de mina, E), salas em cobra ligadas por corredores, placas com a história da criatura, chefe no fim e a melhor arma no baú.
// Também: chefes de região espalhados pelo mapa. Tudo parte de dados (MINAS, BOSSES_MAPA); o resto é gerado.
// [id, nome da mina, tipo, força 1..7, tema, cor da névoa, piso, parede, chefe, escala, vida, arma, raridade, peça extra, fatos]
const MINAS=[
 ['zumbi','Mina dos Mortos','zumbi',1,'lama',0x10160c,0x3a3c2a,0x4c4c34,'Rei Podre',2.1,5,'machado',3,'mascara_coveiro',['Os zumbis seguem o cheiro de quem ainda dorme. Andam devagar porque tentam lembrar o caminho de casa.','Cada um carrega no bolso o que sobrou do último dia: uma chave, uma foto, uma conta por pagar.','O Rei Podre não manda. Ele só é o que todos queriam ser: o primeiro a desistir de acordar.']],
 ['esqueleto','Mina de Ossos','esqueleto',1,'ossos',0x0e0e12,0x5a5648,0x6c6654,'Capitão dos Ossos',2.1,5,'besta',3,'casaco_coveiro',['Os esqueletos perdem a carne, mas guardam o hábito: montam guarda, marcham, contam passos.','As mãos de osso procuram armas porque lembram que um dia precisaram se defender.','O Capitão dos Ossos jurou proteger a mina e esqueceu de quem. Protege o nada com perfeição.']],
 ['aranha','Mina Tecida','aranha',2,'teia',0x0a0a12,0x2c2a38,0x3a3848,'Rainha-Tecelã',2.4,6,'cajado',3,'amuleto_olho',['As aranhas tecem de dentro para fora: primeiro o casulo, depois o mundo ao redor dele.','Elas não caçam por fome. Tecem para guardar sonhos, e quem é pego sonha para sempre.','A Rainha-Tecelã nunca sai do centro. Cada fio da mina passa por ela, e ela sente seus passos.']],
 ['lenhador','Serraria Subterrânea','lenhador',2,'toras',0x120d06,0x4a3822,0x5a4428,'Gigante da Serra',2.3,6,'serra',4,'botas_cacador',['Os lenhadores derrubaram a floresta até derrubarem a si mesmos. Os machados ainda cantam.','As toras empilhadas ainda têm o rosto de quem as plantou.','O Gigante da Serra ouve a própria motosserra como quem escuta um coração.']],
 ['mumia','Mina de Areia','mumia',3,'sarcofagos',0x16110a,0x8a7448,0x9a8458,'Faraó Sem Rosto',2.2,7,'grimorio',4,'anel_runa',['As múmias foram embalsamadas com lembranças em vez de ervas. Quem as desenrola lê uma vida inteira.','Cada sarcófago está virado para a porta, esperando alguém que prometeu voltar.','O Faraó Sem Rosto perdeu o nome por vontade própria. Sem nome, nada pode chamá-lo de volta.']],
 ['bruxa','Mina do Caldeirão','bruxa',3,'ervas',0x0a160e,0x2e3a28,0x3a4a30,'Velha do Caldeirão',2.0,6,'cajado',4,'veu_vigilia',['As bruxas cozinham o que o medo deixa sobrar. A sopa muda de gosto com quem a olha.','As ervas penduradas são promessas secas: cada uma foi dada por alguém que não cumpriu.','A Velha do Caldeirão já foi curandeira. Parou de curar quando percebeu que ninguém queria melhorar.']],
 ['fantasma','Mina Sussurrante','fantasma',3,'velas',0x0a1018,0x2a3448,0x3a4660,'Dama de Névoa',2.2,6,'revolver',4,'amuleto_vela',['Os fantasmas não assombram um lugar, assombram um instante: repetem o último minuto como um disco riscado.','As velas flutuantes acendem sozinhas quando alguém chora perto. Estão acesas agora.','A Dama de Névoa guarda o minuto em que tudo poderia ter sido diferente.']],
 ['palhaco','Mina do Circo','palhaco',4,'circo',0x1a0a16,0x6a2a3a,0x8a3a48,'Mestre de Cerimônias',2.2,7,'revolver',4,'anel_corvo',['O circo sempre chega de noite e vai embora antes de a plateia acordar.','Os balões estão cheios de risadas guardadas. Estourá-los devolve o som a quem o perdeu.','O Mestre de Cerimônias nunca baixa o sorriso. Aplaudir só o faz crescer.']],
 ['enfermeira','Mina do Hospício','enfermeira',4,'camas',0x10141a,0x8a9098,0x9aa0a8,'Enfermeira-Chefe',2.1,7,'escopeta',4,'manto_vigilia',['As enfermeiras cuidam de quem não está doente, para que ninguém fique bom o bastante para ir embora.','As macas estão arrumadas com lençóis frescos. Ninguém lembra de ter visto o paciente sair.','A Enfermeira-Chefe segue um prontuário de uma só linha: “paciente não deve acordar”.']],
 ['lobisomem','Mina da Matilha','lobisomem',5,'garras',0x120d0a,0x3a2e26,0x4a3a2e,'Alfa da Alcateia',2.3,8,'escopeta',5,'couro_cacador',['Os lobisomens não se transformam com a lua, mas com o remorso. A lua só acende a luz.','As marcas de garra na parede estão na altura de uma criança: o medo vem de dentro de casa.','O Alfa da Alcateia foi o primeiro a morder o próprio reflexo. Desde então, caça tudo que o encara.']],
 ['vampiro','Mina Carmesim','vampiro',5,'caixoes',0x16060a,0x4a1018,0x5a1a22,'Conde Noturno',2.2,8,'rifle',5,'casaco_coveiro',['Os vampiros bebem tempo, não sangue. Cada vítima rende uma noite a mais de existência.','Os caixões forrados de veludo foram feitos sob medida para gente que nunca morreu de verdade.','O Conde Noturno recebe como anfitrião. Educado, até o último gole.']],
 ['chorona','Mina das Lágrimas','chorona',5,'poças',0x060e18,0x24384a,0x2e4a62,'Mãe das Poças',2.2,8,'grimorio',5,'amuleto_osso',['A Chorona e suas irmãs choram para não esquecer o som da própria voz.','As poças são lágrimas acumuladas. Nenhuma seca: sempre alguém chora lá em cima.','A Mãe das Poças só quer que alguém sente ao lado dela. Poucos sobrevivem a aceitar.']],
 ['remendado','Mina de Retalhos','remendado',6,'costura',0x0e0c10,0x4a3e4a,0x5a4a5a,'Costureiro-Mor',2.3,9,'rifle',5,'mascara_coveiro',['Os remendados são feitos de sobras: um braço aqui, um grito ali. Nenhuma peça lembra a outra.','As mesas de costura têm linhas de todas as cores, e nenhuma agulha vazia.','O Costureiro-Mor tenta criar alguém que valha a pena. Por isso nunca termina.']],
 ['carrasco','Mina do Cadafalso','carrasco',6,'correntes',0x0c0c0e,0x3a3a40,0x4a4a52,'Carrasco-Mor',2.4,9,'serra',5,'botas_coveiro',['Os carrascos só obedecem. A pergunta “por quê” foi cortada na primeira execução.','As correntes pendem na altura do pescoço de quem entra, qualquer que seja a altura.','O Carrasco-Mor nunca viu o rosto de ninguém. O capuz é dele, não das vítimas.']],
 ['demonio','Mina das Brasas','demonio',7,'brasas',0x1c0804,0x3a1a10,0x4a2418,'Senhor das Brasas',2.6,10,'bazuca',5,'anel_ferro',['O demônio não vem do inferno: nasce do que você jura que nunca vai fazer.','As rachaduras no chão respiram. Quem escuta o ritmo percebe que é o seu pulso.','O Senhor das Brasas é o fim da mina e o começo de um pesadelo pior. Quem o derrota ganha o direito de voltar a dormir.']]];

// chefes de região: um em cada borda da ilha, esperando
const BOSSES_MAPA=[
 {id:'b_cemiterio',regiao:'cemiterio',nome:'Guardião do Mausoléu',tipo:'esqueleto',nivel:7,esc:2.3,vida:8,arma:'besta'},
 {id:'b_floresta',regiao:'floresta',nome:'Mãe da Árvore Oca',tipo:'aranha',nivel:8,esc:2.5,vida:9,arma:'cajado'},
 {id:'b_sangue',regiao:'sangue',nome:'A Carpideira Rubra',tipo:'chorona',nivel:9,esc:2.3,vida:10,arma:'revolver'},
 {id:'b_espantalhos',regiao:'espantalhos',nome:'Rei dos Espantalhos',tipo:'palhaco',nivel:6,esc:2.3,vida:8,arma:'escopeta'},
 {id:'b_ossario',regiao:'ossario',nome:'Senhor do Ossário',tipo:'demonio',nivel:11,esc:2.6,vida:11,arma:'rifle'},
 {id:'b_ruinas',regiao:'ruinas',nome:'Sacerdote Sem Cabeça',tipo:'mumia',nivel:9,esc:2.4,vida:10,arma:'grimorio'},
 {id:'b_acampamento',regiao:'acampamento',nome:'Enfermeira da Expedição',tipo:'enfermeira',nivel:6,esc:2.2,vida:8,arma:'escopeta'},
 {id:'b_mirante',regiao:'mirante',nome:'Sentinela do Fim',tipo:'fantasma',nivel:10,esc:2.5,vida:10,arma:'bazuca'}];

const MINA_X=4000,MINA_Z=4000,CEL=1.5;
function criarMinas(ctx){const{scene,heroi,casas,obstaculos,J,aviso,selvagens,grupos}=ctx,entradas=[],mundoMinas=new Map(),alvos=[];
 J.minasLimpas=Array.isArray(J.minasLimpas)?J.minasLimpas:[];J.bossesMapa=Array.isArray(J.bossesMapa)?J.bossesMapa:[];
 let dentro=null,luz=null,chefesAtivos=[],mundoBoss=[];
 // ---------- gerador determinístico ----------
 const semente=n=>{let a=n*2654435761>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const GEO={c:new THREE.BoxGeometry(1,1,1).toNonIndexed(),cil:new THREE.CylinderGeometry(.5,.5,1,8).toNonIndexed(),cone:new THREE.ConeGeometry(.5,1,7).toNonIndexed(),ico:new THREE.IcosahedronGeometry(.5,0).toNonIndexed()};
 const Lote=()=>({p:[],c:[]});
 function forma(L,t,x,y,z,sx,sy,sz,cor,ry=0,rz=0){const a=GEO[t].attributes.position.array,co=new THREE.Color(cor),cs=Math.cos(ry),sn=Math.sin(ry),cz=Math.cos(rz),sz_=Math.sin(rz);
  for(let i=0;i<a.length;i+=3){let px=a[i]*sx,py=a[i+1]*sy,pz=a[i+2]*sz;if(rz){const qx=px*cz-py*sz_,qy=px*sz_+py*cz;px=qx;py=qy}L.p.push(x+px*cs+pz*sn,y+py,z-px*sn+pz*cs);L.c.push(co.r,co.g,co.b)}}
 const quad=(L,a,b,c,d,cor)=>{const co=new THREE.Color(cor);for(const v of[a,b,c,a,c,d]){L.p.push(v[0],v[1],v[2]);L.c.push(co.r,co.g,co.b)}};
 const malha=(L,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(L.c,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.frustumCulled=false;return m};
 const matSol=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:THREE.DoubleSide}),matBrilho=new THREE.MeshBasicMaterial({vertexColors:true});
 // ---------- planta: salas em cobra ----------
 function planta(M,rnd){const n=M.tier>=5?8:M.tier>=3?7:6,tam=[],snap=v=>Math.round(v/CEL)*CEL;
  for(let i=0;i<n;i++){const w=i===0?12:i===n-1?24:snap(14+rnd()*6),d=i===0?12:i===n-1?24:snap(14+rnd()*6);tam.push([snap(w),snap(d)])}
  const salas=[],corr=[];let cx=0,cz=0;
  for(let i=0;i<n;i++){const[w,d]=tam[i];salas.push({i,cx,cz,w,d,tipo:i===0?'entrada':i===n-1?'chefe':'luta'});
   if(i<n-1){const[w2,d2]=tam[i+1],gap=snap(9+rnd()*4);
    if(i%2===0){const x0=cx+w/2,x1=cx+w/2+gap;corr.push({x0,x1,z0:cz-CEL*1.5,z1:cz+CEL*1.5,eixo:'x'});cx=x1+w2/2}
    else{const z0=cz+d/2,z1=cz+d/2+gap;corr.push({x0:cx-CEL*1.5,x1:cx+CEL*1.5,z0,z1,eixo:'z'});cz=z1+d2/2}}}
  return{salas,corr}}
 const chave=(ix,iz)=>(ix+3000)*8000+(iz+3000);
 // ---------- peças de decoração ----------
 function decorar(M,P,S,rnd,L,B,obst){const T=M.tema,esc=(a,b)=>a+rnd()*(b-a),x0=S.cx-S.w/2+2.4,x1=S.cx+S.w/2-2.4,z0=S.cz-S.d/2+2.4,z1=S.cz+S.d/2-2.4;
  const ponto=()=>{for(let k=0;k<30;k++){const x=esc(x0,x1),z=esc(z0,z1);if(Math.abs(x-S.cx)>2.7&&Math.abs(z-S.cz)>2.7)return[x,z]}return null};
  const luzF=(x,y,z,cor,t=1)=>{forma(B,'cone',x,y,z,.22*t,.5*t,.22*t,cor);const a=aura(P.raiz,x,y+.1,z,2.4*t,cor,.5);if(a)P.aura.push(a)};
  const o=(x,z,r)=>obst.push({x:x+MINA_X,z:z+MINA_Z,r,mina:M.id});
  const pecas={
   ossos(x,z){for(let i=0;i<4;i++)forma(L,'ico',x+esc(-.5,.5),.14,z+esc(-.5,.5),esc(.25,.5),.2,esc(.25,.5),0xd8ceb4,rnd()*6);forma(L,'cil',x,.1,z,.08,.7,.08,0xcfc4a8,rnd()*3,1.4);o(x,z,.5)},
   caveira(x,z){forma(L,'ico',x,.3,z,.5,.44,.5,0xe0d6bc);forma(L,'c',x-.1,.36,z+.22,.1,.1,.06,0x1a1414);forma(L,'c',x+.1,.36,z+.22,.1,.1,.06,0x1a1414)},
   caixao(x,z){const r=rnd()*6;forma(L,'c',x,.4,z,.9,.8,2.1,0x4a2c1c,r);forma(L,'c',x,.84,z,.8,.1,2,0x5e3a26,r);forma(L,'c',x,.9,z,.12,.04,1.2,0xb08a38,r);o(x,z,.85)},
   poca(x,z,cor){const r=esc(.9,1.8);forma(L,'cil',x,.03,z,r*2,.05,r*1.6,cor||0x2a3a2a);forma(B,'cil',x,.05,z,r*1.3,.02,r,cor?cor:0x2a4a2a)},
   pilar(x,z){forma(L,'cil',x,2.2,z,.9,4.4,.9,M.parede);forma(L,'c',x,.2,z,1.4,.4,1.4,0x2a2a2e);forma(L,'c',x,4.2,z,1.3,.4,1.3,0x2a2a2e);o(x,z,.8)},
   caixote(x,z){forma(L,'c',x,.4,z,.8,.8,.8,0x6a4a2a,rnd()*3);if(rnd()<.6)forma(L,'c',x+.1,1.1,z,.6,.6,.6,0x7a5a34,rnd()*3);o(x,z,.65)},
   cama(x,z){const r=Math.round(rnd())*1.5708;forma(L,'c',x,.45,z,.9,.12,2,0x9aa0a8,r);forma(L,'c',x,.58,z,.8,.14,1.8,0xe8e8ee,r);forma(L,'c',x,.72,z-.7*Math.cos(r),.5,.12,.4,0xf4f4f8,r);o(x,z,.9)},
   vela(x,z){const y=esc(1.4,2.6);forma(L,'cil',x,y,z,.1,.3,.1,0xe8dcc0);forma(B,'cone',x,y+.26,z,.1,.2,.1,0x80b0ff);const a=aura(P.raiz,x,y+.3,z,1.2,0x80b0ff,.55);if(a)P.aura.push(a)},
   balao(x,z){const y=esc(2,3.2),c=[0xd02a3a,0xe8c030,0x3a6ad0,0x40b060][rnd()*4|0];forma(L,'ico',x,y,z,.7,.8,.7,c);forma(L,'cil',x,y/2-.3,z,.015,y-.6,.015,0xe8e8e8)},
   listra(x,z){for(let i=0;i<5;i++)forma(L,'cil',x,.4+i*.8,z,.9,.8,.9,i%2?0xe8e8e8:0xb02a3a);o(x,z,.65)},
   tora(x,z){const r=rnd()*6;for(let i=0;i<3;i++)forma(L,'cil',x+(i-1)*.5*Math.cos(r),.35+(i===1?.5:0),z-(i-1)*.5*Math.sin(r),.7,1.8,.7,0x6a4a2a,r,1.5708);o(x,z,.9)},
   gaiola(x,z){for(const[a,b]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]])forma(L,'cil',x+a,.8,z+b,.06,1.6,.06,0x4a4a52);forma(L,'c',x,1.62,z,.95,.07,.95,0x4a4a52);forma(L,'c',x,.05,z,.95,.07,.95,0x4a4a52);o(x,z,.6)},
   corrente(x,z){const h=M.tier>=5?4.4:4.2;forma(L,'cil',x,h-1.2,z,.05,2.4,.05,0x3a3a42);forma(L,'cil',x,h-2.5,z,.35,.08,.35,0x3a3a42,0,0)},
   forca(x,z){forma(L,'c',x,1.7,z,.25,3.4,.25,0x4a3422);forma(L,'c',x+.9,3.3,z,2,.22,.22,0x4a3422);forma(L,'cil',x+1.6,2.5,z,.04,1.6,.04,0xc8b890);forma(L,'ico',x+1.6,1.6,z,.3,.3,.3,0xc8b890);o(x,z,.6)},
   sarcofago(x,z){const r=Math.round(rnd())*1.5708;forma(L,'c',x,.5,z,1.2,1,2.4,0x9a8458,r);forma(L,'c',x,1.05,z,1.1,.18,2.3,0xb09a68,r);forma(L,'c',x,1.16,z,.18,.05,1.6,0xe8c040,r);o(x,z,1)},
   mesa(x,z){forma(L,'c',x,.9,z,1.8,.12,1,0x5a4a3a);for(const[a,b]of[[-.8,-.4],[.8,-.4],[-.8,.4],[.8,.4]])forma(L,'c',x+a,.45,z+b,.1,.9,.1,0x3a2c20);forma(L,'cil',x,1.05,z,.1,.16,.1,0xc8c8d0);o(x,z,1)},
   brasa(x,z){forma(B,'cil',x,.03,z,esc(1.2,2.4),.04,esc(.3,.5),0xff5a20,rnd()*3)},
   estatua(x,z){forma(L,'cil',x,.9,z,.7,1.8,.7,0x6a7a8a);forma(L,'ico',x,2.05,z,.6,.6,.6,0x7a8a9a);forma(B,'ico',x,1.7,z+.2,.1,.2,.1,0x80c0ff);o(x,z,.7)},
   rocha(x,z){forma(L,'ico',x,.6,z,esc(1.2,2),esc(1,1.6),esc(1.2,2),M.parede+0x101010,rnd()*6);o(x,z,.9)},
   casulo(x,z){const y=esc(1.8,3);forma(L,'cil',x,y+1,z,.02,4.4-y,.02,0xdcdce4);forma(L,'ico',x,y,z,.5,1.2,.5,0xe4e4ec);forma(B,'ico',x,y-.1,z,.2,.3,.2,0x8a60d0)},
   ovo(x,z){forma(B,'ico',x,.3,z,.6,.7,.6,0x70e080);const a=aura(P.raiz,x,.5,z,1.6,0x70e080,.45);if(a)P.aura.push(a)},
   erva(x,z){for(let i=0;i<4;i++)forma(L,'cone',x+(i-1.5)*.12,3.7,z,.1,.7,.1,[0x4a8a3a,0x6a9a3a][i%2]);forma(L,'cil',x,4.2,z,.02,.6,.02,0x6a5a3a)},
   caldeirao(x,z){forma(L,'cil',x,.5,z,1.3,1,1.3,0x2a2a30);forma(B,'cil',x,.95,z,1.1,.05,1.1,0x60f050);const a=aura(P.raiz,x,1.3,z,2.4,0x60f050,.6);if(a)P.aura.push(a);o(x,z,.8)},
   garras(x,z){for(let i=0;i<3;i++)forma(L,'c',x+i*.18,1,z,.04,1.3,.02,0x1a120e,0,i*.08-.08)},
   costura(x,z){forma(L,'c',x,.9,z,1.6,.1,.9,0x5a4a3a);forma(L,'c',x,1.0,z,.5,.08,.35,0xc8a8a0,.3);forma(L,'cil',x+.5,1.08,z,.03,.4,.03,0xd0d0d8,0,1.5);o(x,z,.9)},
   tocha(x,z){forma(L,'cil',x,.8,z,.1,1.6,.1,0x3a2a1a);luzF(x,1.75,z,0xff8a30)}};
  const lista={lama:['poca','caixote','ossos','rocha','tora','poca'],ossos:['ossos','caveira','caveira','pilar','rocha','ossos'],teia:['casulo','casulo','ovo','rocha','casulo','ossos'],toras:['tora','tora','caixote','rocha','tora'],sarcofagos:['sarcofago','pilar','sarcofago','ossos','sarcofago'],ervas:['erva','caldeirao','caixote','erva','poca','erva'],
   velas:['vela','vela','vela','estatua','vela','pilar','vela'],circo:['balao','balao','listra','caixote','balao','listra'],camas:['cama','cama','cama','mesa','cama','caixote'],garras:['garras','ossos','rocha','garras','caveira'],caixoes:['caixao','caixao','pilar','vela','caixao'],
   'poças':['poca','poca','estatua','poca','vela'],costura:['costura','mesa','costura','caveira','caixote'],correntes:['corrente','corrente','gaiola','forca','corrente'],brasas:['brasa','brasa','rocha','brasa','pilar','brasa']}[T]||['rocha'];
  const cores={lama:0x2a4a2a,ossos:0x2a2a30,teia:0x2a2a38,toras:0x2a2418,sarcofagos:0x3a3220,ervas:0x2a4a24,velas:0x203048,circo:0x4a1a2a,camas:0x6a1a1a,garras:0x3a1a14,caixoes:0x5a0c14,'poças':0x2a5a8a,costura:0x2a2230,correntes:0x2a2a30,brasas:0x4a1a0c};
  const n=S.tipo==='entrada'?4:S.tipo==='chefe'?10:8+(rnd()*4|0);
  for(let k=0;k<n;k++){const p=ponto();if(!p)continue;const nome=lista[rnd()*lista.length|0];if(nome==='poca')pecas.poca(p[0],p[1],cores[T]);else pecas[nome](p[0],p[1])}
  // estalactites, tochas nas paredes e um brilho do tema
  for(let k=0;k<7;k++){const x=esc(S.cx-S.w/2+1,S.cx+S.w/2-1),z=esc(S.cz-S.d/2+1,S.cz+S.d/2-1),h=esc(.8,1.8);forma(L,'cone',x,4.4-h/2,z,esc(.4,.9),h,esc(.4,.9),M.parede-0x080808,0)}
  for(const[tx,tz]of[[x0-1,z0-1],[x1+1,z0-1],[x0-1,z1+1],[x1+1,z1+1]])pecas.tocha(tx,tz);
  if(S.tipo==='chefe'){for(const s of[[-1,-1],[1,-1],[-1,1],[1,1]])pecas.pilar(S.cx+s[0]*(S.w/2-3.6),S.cz+s[1]*(S.d/2-3.6));
   for(let a=0;a<12;a++){const r=5.2,an=a/12*6.283;forma(B,'cil',S.cx+Math.cos(an)*r,.03,S.cz+Math.sin(an)*r,.5,.04,.5,M.cor2)}}}
 // ---------- construção da mina ----------
 function construir(M,idx){const rnd=semente(idx*977+31),pl=planta(M,rnd),P={raiz:new THREE.Group(),aura:[],obst:[],pl,celulas:new Map(),placas:[],saida:null,bau:null};
  P.raiz.position.set(MINA_X,0,MINA_Z);P.raiz.visible=false;scene.add(P.raiz);
  const L=Lote(),B=Lote(),W=[];
  const piso=new THREE.Color(M.piso);
  // células de chão (altura de teto 4.4 nas salas, 3.2 nos corredores)
  const marca=(x0,x1,z0,z1,h)=>{for(let x=x0;x<x1-.01;x+=CEL)for(let z=z0;z<z1-.01;z+=CEL){const ix=Math.round(x/CEL),iz=Math.round(z/CEL),k=chave(ix,iz);if(!P.celulas.has(k))P.celulas.set(k,{ix,iz,h})}};
  for(const S of pl.salas)marca(S.cx-S.w/2,S.cx+S.w/2,S.cz-S.d/2,S.cz+S.d/2,4.4);
  for(const c of pl.corr)marca(c.x0,c.x1,c.z0,c.z1,3.2);
  const cor=(base,j)=>{const c=new THREE.Color(base),f=1+(rnd()-.5)*j;return c.multiplyScalar(f).getHex()};
  for(const c of P.celulas.values()){const x0=c.ix*CEL,x1=x0+CEL,z0=c.iz*CEL,z1=z0+CEL,h=c.h;
   quad(L,[x0,0,z0],[x0,0,z1],[x1,0,z1],[x1,0,z0],cor(M.piso,.28));
   quad(L,[x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1],cor(M.parede-0x181818,.2));
   const viz=(a,b)=>P.celulas.has(chave(c.ix+a,c.iz+b));
   const par=(a,b,A,Bv,C,D)=>{quad(L,[A[0],0,A[1]],[A[0],1.3,A[1]],[C[0],1.3,C[1]],[C[0],0,C[1]],cor(M.parede-0x141414,.18));quad(L,[A[0],1.3,A[1]],[A[0],h,A[1]],[C[0],h,C[1]],[C[0],1.3,C[1]],cor(M.parede,.2))};
   if(!viz(-1,0))par(-1,0,[x0,z0],0,[x0,z1]);if(!viz(1,0))par(1,0,[x1,z1],0,[x1,z0]);if(!viz(0,-1))par(0,-1,[x1,z0],0,[x0,z0]);if(!viz(0,1))par(0,1,[x0,z1],0,[x1,z1])}
  // vigas de madeira nos corredores, a cada três passos
  for(const c of pl.corr){const longo=c.eixo==='x'?c.x1-c.x0:c.z1-c.z0;for(let t=CEL*1.5;t<longo-1;t+=CEL*3){if(c.eixo==='x'){const x=c.x0+t,zc=(c.z0+c.z1)/2;forma(L,'c',x,1.6,zc-1.6,.3,3.2,.3,0x5a3e26);forma(L,'c',x,1.6,zc+1.6,.3,3.2,.3,0x5a3e26);forma(L,'c',x,3.1,zc,.34,.3,3.5,0x4a321e)}
    else{const z=c.z0+t,xc=(c.x0+c.x1)/2;forma(L,'c',xc-1.6,1.6,z,.3,3.2,.3,0x5a3e26);forma(L,'c',xc+1.6,1.6,z,.3,3.2,.3,0x5a3e26);forma(L,'c',xc,3.1,z,3.5,.3,.34,0x4a321e)}}}
  M.cor2=new THREE.Color(M.piso).offsetHSL(0,.2,.25).getHex();
  for(const S of pl.salas)decorar(M,P,S,rnd,L,B,P.obst);
  // início: portal de saída; chefe: altar e baú
  const s0=pl.salas[0],sN=pl.salas[pl.salas.length-1];
  P.saida={x:s0.cx-s0.w/2+2.4,z:s0.cz};
  const ar=Lote(),br=Lote();forma(br,'cil',P.saida.x,.1,P.saida.z,2.4,.05,2.4,0x80c0ff);for(const s of[-1,1])forma(L,'cil',P.saida.x,1.5,P.saida.z+s*1.2,.3,3,.3,0x4a4a52);forma(br,'c',P.saida.x,3.1,P.saida.z,.2,.2,2.6,0xa0d8ff);const a0=aura(P.raiz,P.saida.x,1.5,P.saida.z,3.4,0x80c0ff,.5);if(a0)P.aura.push(a0);
  P.bauPos={x:sN.cx+sN.w/2-3,z:sN.cz};forma(L,'c',P.bauPos.x,.25,P.bauPos.z,3,.5,3,0x2a2a30);forma(L,'c',P.bauPos.x,.8,P.bauPos.z,1.3,.6,.8,0x5a3a1a);forma(L,'c',P.bauPos.x,1.15,P.bauPos.z,1.4,.14,.9,0x7a5a2a);
  forma(B,'c',P.bauPos.x,.9,P.bauPos.z+.42,.2,.2,.05,0xffd060);
  // placas de história: sala 0, meio e chefe
  const fatos=M.fatos;[[s0,0],[pl.salas[pl.salas.length>>1],1],[sN,2]].forEach(([S,i])=>{const px=S.cx,pz=S.cz-S.d/2+1.5;forma(L,'c',px,.7,pz,1.3,1.4,.3,0x5a5a62);forma(L,'c',px,1.45,pz,1.5,.12,.4,0x3a3a42);forma(B,'c',px,.95,pz+.17,.8,.04,.02,0xe8d8a0);const a=aura(P.raiz,px,1,pz+.4,1.4,0xe8d8a0,.4);if(a)P.aura.push(a);P.obst.push({x:px+MINA_X,z:pz+MINA_Z,r:.8,mina:M.id});
   P.placas.push({x:px,z:pz+.9,tit:i===0?M.nome:i===1?'Sobre os '+M.tipo+'s':M.chefe,txt:fatos[i]})});
  P.raiz.add(malha(L,matSol));P.raiz.add(malha(B,matBrilho));
  for(const o of P.obst)obstaculos.push(o);
  return P}
 // ---------- interação ----------
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 function alvoPerto(){const hp=heroi.position;let m=null,md=2.6;
  if(!dentro){md=4.6;for(const e of entradas){const d=dist(e,hp);if(d<md){md=d;m={tipo:'entrar',M:e.M,e}}}}
  else{const P=dentro.P,M=dentro.M;if(dist({x:P.saida.x+MINA_X,z:P.saida.z+MINA_Z},hp)<md){m={tipo:'sair'};md=0}
   for(const p of P.placas){const d=dist({x:p.x+MINA_X,z:p.z+MINA_Z},hp);if(d<md){md=d;m={tipo:'placa',p}}}
   if(dist({x:P.bauPos.x+MINA_X,z:P.bauPos.z+MINA_Z},hp)<2.8&&!P.bauAberto&&P.chefeMorto)m={tipo:'bau'}}
  return m}
 const dica=()=>{const a=alvoPerto();if(!a)return'';return a.tipo==='entrar'?'<kbd>E</kbd> Entrar · '+a.M.nome+' (força '+a.M.tier+')':a.tipo==='sair'?'<kbd>E</kbd> Voltar à ilha':a.tipo==='placa'?'<kbd>E</kbd> Ler a inscrição':a.tipo==='bau'?'<kbd>E</kbd> Abrir o baú':''};
 function entrar(M){let P=mundoMinas.get(M.id);if(!P){P=construir(M,M.idx);mundoMinas.set(M.id,P)}
  dentro={M,P};P.raiz.visible=true;P.chefeMorto=J.minasLimpas.includes(M.id)&&!P.chefeVivo;P.bauAberto=P.bauAberto||false;
  heroi.position.set(MINA_X+P.saida.x+2.6,0,MINA_Z+P.saida.z);J.chao=0;if(ctx.encaixar)ctx.encaixar();scene.userData.mina={cor:M.nevoa,d:.034};
  if(!luz){luz=new THREE.PointLight(0xffc890,1.5,17,1.6);scene.add(luz)}luz.visible=true;
  povoar(M,P);aviso(M.nome+' · força '+M.tier+' de 7',4);som.tocar('coro',.5);ctx.salvar()}
 function sair(){if(!dentro)return;const{M,P}=dentro,e=entradas.find(k=>k.M===M);limpar(M);P.raiz.visible=false;dentro=null;scene.userData.mina=null;if(luz)luz.visible=false;
  heroi.position.set(e.fx,Math.max(0,altura(e.fx,e.fz)),e.fz);J.chao=heroi.position.y;if(ctx.encaixar)ctx.encaixar();aviso('De volta à ilha',2.5)}
 function limpar(M){for(let i=selvagens.length-1;i>=0;i--){const e=selvagens[i];if(e.mina===M.id){if(e.h.parent)e.h.parent.remove(e.h);selvagens.splice(i,1)}}for(let i=grupos.length-1;i>=0;i--)if(grupos[i].mina===M.id)grupos.splice(i,1);chefesAtivos=chefesAtivos.filter(c=>!c.e.mina||c.e.mina!==M.id)}
 function nascer(tipo,nivel,x,z,M){const g={tipo,n:1,x,z,nivel,t:0,vivos:1,temporario:true,mina:M.id},e=ctx.criar(tipo,nivel,x,z,false);grupos.push(g);e.grupo=g;e.casa={x,z};e.mina=M.id;selvagens.push(e);return e}
 function povoar(M,P){limpar(M);const salas=P.pl.salas,rnd=semente(Date.now()&0xffff);
  salas.forEach((S,i)=>{if(S.tipo==='entrada')return;
   if(S.tipo==='luta'){const n=1+(i>1?1:0)+(M.tier>=4&&i>2?1:0);for(let k=0;k<n;k++){const a=k*2.1+rnd()*2,r=2+rnd()*2.5;nascer(M.tipo,Math.min(14,2+M.tier*2+i-1),MINA_X+S.cx+Math.cos(a)*r,MINA_Z+S.cz+Math.sin(a)*r,M)}}
   else if(!J.minasLimpas.includes(M.id)||true){if(P.chefeMorto&&P.bauAberto)return;const e=nascer(M.tipo,Math.min(16,5+M.tier*2),MINA_X+S.cx,MINA_Z+S.cz,M);fazerChefe(e,{nome:M.chefe,esc:M.esc,vida:M.vida,aliados:[M.tipo,2],aoMorrer:()=>{P.chefeMorto=true;P.chefeVivo=false;aviso(M.chefe+' caiu · o baú se abriu para você',5);ctx.salvar()}});P.chefeVivo=true;P.chefeMorto=false}})}
 function fazerChefe(e,d){e.h.scale.setScalar(d.esc);e.vezes=d.vida;e.max=e.vida=Math.round(e.max*d.vida);e.nome=d.nome;e.furia=30;e.chefeMapa=true;e.aoMorrer=d.aoMorrer;e.estado='';chefesAtivos.push({e,d,fase:0})}
 function abrirBau(){const{M,P}=dentro,primeira=!J.minasLimpas.includes(M.id),bp={x:MINA_X+P.bauPos.x,z:MINA_Z+P.bauPos.z};P.bauAberto=true;
  if(primeira){J.minasLimpas.push(M.id);ctx.equip.largar(bp.x-1.2,bp.z+1.4,M.rar,M.arma);ctx.equip.largar(bp.x+1.2,bp.z+1.4,Math.max(3,M.rar-1),M.peca);ctx.ouro(60*M.tier);J.essencia+=100*M.tier;
   aviso('Baú aberto · '+(ARMAS[M.arma]?ARMAS[M.arma].nome:M.arma)+' '+RARIDADES[M.rar].nome+' e uma peça rara',6)}
  else{ctx.equip.largar(bp.x,bp.z+1.4,Math.max(2,M.rar-2));ctx.ouro(15*M.tier);aviso('Baú vazio de lendas, mas ainda cheio de ouro',4)}
  som.tocar('nivel',.8);ctx.salvar()}
 function usar(){const a=alvoPerto();if(!a)return false;
  if(a.tipo==='entrar')entrar(a.M);else if(a.tipo==='sair')sair();else if(a.tipo==='placa')ctx.mostrar(a.p.tit,a.p.txt);else if(a.tipo==='bau')abrirBau();return true}
 // ---------- entradas na ilha ----------
 const ONDE=(()=>{const lista=[],rnd=semente(77);MINAS.forEach((m,i)=>{lista.push(m)});return lista})();
 function bocaDeMina(e){const{x,z,M}=e,g=new THREE.Group();g.position.set(x,Math.max(0,altura(x,z)),z);g.rotation.y=Math.atan2(-x,-z);const mad=0x4a3220,pedra=0x58546a;
  const L=Lote(),B=Lote();for(const s of[-1,1]){forma(L,'c',s*1.7,1.7,0,.5,3.4,.5,mad);forma(L,'ico',s*3.3,1.1,-.6,2.8,2.2,2.6,pedra);forma(L,'ico',s*4.4,.7,.2,2,1.4,2,pedra-0x101010)}
  forma(L,'c',0,3.5,0,4.2,.5,.5,mad);forma(L,'ico',0,3.6,-.9,5.2,2.4,3,pedra);forma(L,'c',0,1.7,-1,3,3.2,.2,0x050408);forma(B,'c',0,1.7,-.9,2.4,2.6,.04,M.nevoa+0x0a0608);
  for(let i=0;i<4;i++)forma(L,'c',0,.05,1+i*.9,2.6,.06,.12,0x6a6a72);forma(L,'c',-1.4,.5,2.6,.9,.6,1.3,0x6a6a72);
  for(const s of[-1,1]){forma(B,'cone',s*1.7,3,.4,.2,.4,.2,0xffa040);const a=aura(g,s*1.7,3,.4,2.6,0xffa040,.5)}
  g.add(malha(L,matSol),malha(B,matBrilho));
  const t=typeof letreiro==='function'?letreiro(M.nome.toUpperCase(),4.4,'#e8c890'):null;if(t){t.position.set(0,4.6,.3);g.add(t)}
  scene.add(g);obstaculos.push({x:x+Math.sin(g.rotation.y)*0-Math.cos(g.rotation.y)*1.7,z:z+Math.sin(g.rotation.y)*1.7,r:.5,mina:M.id},{x:x+Math.cos(g.rotation.y)*1.7,z:z-Math.sin(g.rotation.y)*1.7,r:.5,mina:M.id});
  const lado=g.rotation.y,fx=x+Math.sin(lado)*3.4,fz=z+Math.cos(lado)*3.4;e.fx=fx;e.fz=fz;e.g=g}
 MINAS.forEach((a,i)=>{const[id,nome,tipo,tier,tema,nevoa,piso,parede,chefe,esc,vida,arma,rar,peca,fatos]=a,M={id,nome,tipo,tier,tema,nevoa,piso,parede,chefe,esc,vida,arma,rar,peca,fatos,idx:i};a.M=M;
  let x=0,z=0,k=0;const rmin=58+(tier-1)*30,rmax=Math.min(RAIO-34,rmin+34);
  do{[x,z]=ctx.sitio(rmin,rmax,5)}while(++k<120&&(regiaoDe(x,z)||Math.hypot(x,z+66)<64||entradas.some(e=>Math.hypot(e.x-x,e.z-z)<46)||(typeof CANTOS!=='undefined'&&CANTOS.some(c=>Math.hypot(c.x-x,c.z-z)<22))));
  const e={x,z,M};entradas.push(e);bocaDeMina(e);aura(scene,x,Math.max(0,altura(x,z))+3,z,7,0xffa040,.25)});
 // ---------- chefes de região ----------
 const arenas=BOSSES_MAPA.map(b=>{const q=REGIOES.find(r=>r.id===b.regiao),L=Math.hypot(q.x,q.z)||1;let x=q.x+q.x/L*13,z=q.z+q.z/L*13;if(altura(x,z)<.5){x=q.x-q.x/L*13;z=q.z-q.z/L*13}
  const g=new THREE.Group();g.position.set(x,Math.max(0,altura(x,z)),z);const l=Lote(),br=Lote();for(let i=0;i<8;i++){const a=i/8*6.283;forma(l,'c',Math.cos(a)*8,1.2,Math.sin(a)*8,.7,2.4+(i%2)*.8,.7,0x4a4658,a);forma(br,'cone',Math.cos(a)*8,2.8+(i%2)*.8,Math.sin(a)*8,.2,.4,.2,q.cor)}
  g.add(malha(l,matSol),malha(br,matBrilho));scene.add(g);aura(scene,x,g.position.y+1.5,z,12,q.cor,.2);return{b,x,z,q,vivo:null}});
 function atualizarBossesMapa(dt){if(dentro)return;const hp=heroi.position;
  for(const A of arenas){if(J.bossesMapa.includes(A.b.id))continue;const d=dist(A,hp);
   if(!A.vivo&&d<75&&J.etapa>=99){const e=ctx.criar(A.b.tipo,A.b.nivel,A.x,A.z,true);e.grupo={tipo:A.b.tipo,n:1,x:A.x,z:A.z,nivel:A.b.nivel,t:0,vivos:1,temporario:true};grupos.push(e.grupo);e.casa={x:A.x,z:A.z};e.arena=A;selvagens.push(e);A.vivo=e;
    fazerChefe(e,{nome:A.b.nome,esc:A.b.esc,vida:A.b.vida,aliados:[A.b.tipo,2],aoMorrer:()=>{J.bossesMapa.push(A.b.id);A.vivo=null;const p=e.h.position;ctx.equip.largar(p.x,p.z,4,A.b.arma);ctx.equip.largar(p.x+1.4,p.z,3);ctx.ouro(150);J.essencia+=250;aviso(A.b.nome+' foi derrotado · '+J.bossesMapa.length+' de '+BOSSES_MAPA.length+' chefes de região',6);ctx.salvar()}});
    aviso(A.b.nome+' desperta em '+A.q.nome,4);som.tocar('coro',.7)}
   else if(A.vivo&&(d>150||!selvagens.includes(A.vivo))){if(selvagens.includes(A.vivo)){const e=A.vivo;if(e.h.parent)e.h.parent.remove(e.h);selvagens.splice(selvagens.indexOf(e),1);chefesAtivos=chefesAtivos.filter(c=>c.e!==e)}A.vivo=null}}}
 // fases dos chefes: aliados a 2/3 e 1/3 da vida
 function fases(){for(let i=chefesAtivos.length-1;i>=0;i--){const c=chefesAtivos[i],e=c.e;if(!selvagens.includes(e)){chefesAtivos.splice(i,1);continue}const q=e.vida/e.max,f=q<.34?2:q<.67?1:0;if(c.fase<f){c.fase=f;e.furia=30;if(c.d.aliados)ctx.reforco(e,c.d.aliados[0],c.d.aliados[1]);aviso(e.nome+(f===1?' ruge e chama o que restou':' perde o controle'),3.5);som.tocar('coro',.6)}}}
 function atualizar(dt){
  if(dentro){if(heroi.position.x<MINA_X-500){const M=dentro.M;limpar(M);dentro.P.raiz.visible=false;dentro=null;scene.userData.mina=null;if(luz)luz.visible=false}
   else if(luz)luz.position.set(heroi.position.x,heroi.position.y+2.4,heroi.position.z)}
  for(const a of mundoMinas.values())if(a.raiz.visible)for(const s of a.aura)if(s.material)s.material.opacity=Math.max(.3,(s.userData.o0||(s.userData.o0=s.material.opacity))*(.85+Math.sin(performance.now()*.006+s.position.x)*.15));
  atualizarBossesMapa(dt);fases()}
 // ---------- chão da mina ----------
 const zona=(x,z)=>x>MINA_X-300;
 const pisavel=(x,z)=>{if(!dentro)return false;const P=dentro.P,r=.34;for(const[a,b]of[[0,0],[r,r],[-r,r],[r,-r],[-r,-r]]){const ix=Math.floor((x-MINA_X+a)/CEL),iz=Math.floor((z-MINA_Z+b)/CEL);if(!P.celulas.has(chave(ix,iz)))return false}return true};
 function validar(){const probs=[];for(const M of ONDE.map(a=>a.M)){const P=construir(M,M.idx),ini=P.pl.salas[0],q=[[Math.floor((ini.cx)/CEL),Math.floor(ini.cz/CEL)]],vis=new Set([chave(q[0][0],q[0][1])]);
   while(q.length){const[a,b]=q.pop();for(const[da,db]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=chave(a+da,b+db);if(!vis.has(k)&&P.celulas.has(k)){vis.add(k);q.push([a+da,b+db])}}}
   const alc=p=>vis.has(chave(Math.floor(p.x/CEL),Math.floor(p.z/CEL)));
   for(const S of P.pl.salas)if(!alc({x:S.cx,z:S.cz}))probs.push(M.id+': sala '+S.i+' isolada');if(!alc(P.saida))probs.push(M.id+': saída isolada');if(!alc(P.bauPos))probs.push(M.id+': baú isolado');
   for(const p of P.placas)if(!alc(p))probs.push(M.id+': placa isolada');
   P.raiz.parent.remove(P.raiz);for(const o of P.obst){const i=obstaculos.indexOf(o);if(i>=0)obstaculos.splice(i,1)}}
  return probs}
 return{usar,dica,atualizar,zona,pisavel,sair,entrar,validar,entradas,arenas,get dentro(){return dentro},get chefesAtivos(){return chefesAtivos},get limpas(){return J.minasLimpas},get chefesMapa(){return J.bossesMapa},MINAS:MINAS.map(a=>a.M)}}
