'use strict';
// Mapa em papel (tecla M), placas de localização, pontos de coleta, arenas e a ponte final.
// Os lugares saem de REGIOES e das construções; mudar a ilha muda o mapa sozinho.
const ARENAS=['cemiterio','sangue','ossario'];
// ponto de coleta: o material que cada região dá
const COLETA={cemiterio:'osso',floresta:'seda',sangue:'sangue',espantalhos:'carne',ossario:'cristal',ruinas:'po',acampamento:'ferro',mirante:'essencia'};
const PONTE={x:0,z0:299,z1:372};

// placa velha: madeira cinzenta e rachada, tinta gasta aplicada à mão, em baixa resolução
function textoPlaca(linhas,larg=256,alt=64){const c=document.createElement('canvas');c.width=larg;c.height=alt;const g=c.getContext('2d'),r=Math.random;
 g.fillStyle='#4e4236';g.fillRect(0,0,larg,alt);const tabuas=alt>60?3:2;
 for(let i=0;i<tabuas;i++){g.fillStyle=['#574a3c','#463b31','#5e5142'][i%3];g.fillRect(0,i*alt/tabuas,larg,alt/tabuas-2);g.fillStyle='#1a120c';g.fillRect(0,(i+1)*alt/tabuas-2,larg,2)}
 for(let i=0;i<150;i++){g.fillStyle=r()<.6?'rgba(18,12,8,.45)':'rgba(150,138,116,.22)';g.fillRect(r()*larg,r()*alt,4+r()*38,1)}
 g.textAlign='center';g.textBaseline='middle';
 linhas.forEach((t,i)=>{let s=Math.min(34,alt/linhas.length*(i?.55:.74));const fonte=()=>g.font='bold '+s+'px "Courier New",monospace';fonte();while(g.measureText(t).width>larg-28&&s>8){s--;fonte()}
  let x=larg/2-g.measureText(t).width/2;for(const l of t){const w=g.measureText(l).width;g.save();g.translate(x+w/2,alt*(i+.5)/linhas.length+r()*3-1.5);g.rotate(r()*.14-.07);g.fillStyle='rgba(205,190,156,'+(.5+r()*.35)+')';g.fillText(l,0,0);g.restore();x+=w}});
 // tinta descascada, manchas, rachaduras e pregos enferrujados
 for(let i=0;i<240;i++){g.fillStyle=r()<.5?'#4e4236':'#463b31';g.fillRect(r()*larg,r()*alt,1+r()*3,1+r()*2)}
 for(let i=0;i<12;i++){const x=r()*larg,y=r()*alt,q=g.createRadialGradient(x,y,0,x,y,8+r()*26);q.addColorStop(0,r()<.5?'rgba(20,26,12,.55)':'rgba(30,14,6,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,larg,alt)}
 g.strokeStyle='#140d08';for(let i=0;i<4;i++){let x=r()<.5?0:larg,y=r()*alt;const s=x?-1:1;g.lineWidth=1+r()*1.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=s*(6+r()*14);y+=r()*8-4;g.lineTo(x,y)}g.stroke()}
 for(const x of[7,larg-8])for(const y of[7,alt-8]){g.fillStyle='#6a3418';g.fillRect(x-2,y-2,5,5);g.fillStyle='rgba(90,40,14,.5)';g.fillRect(x-1,y+3,2,12)}
 const tx=new THREE.CanvasTexture(c);tx.magFilter=THREE.NearestFilter;return tx}
function tabuleta(g,linhas,w,h,y,ry=0,seta=false){const o=G(g,0,y,0);o.rotation.y=ry;o.rotation.z=(Math.random()-.5)*.12;const tx=textoPlaca(linhas,256,Math.max(32,Math.round(256*h/w))),mat=new THREE.MeshStandardMaterial({map:tx,roughness:1,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.17}),desvio=seta?w/2+.07:0;
 peca(o,new THREE.BoxGeometry(w,h,.08),tabua(0x3a2a1c),desvio,0,0);for(const s of[1,-1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(w*.98,h*.94),mat);f.position.set(desvio,0,s*.046);if(s<0)f.rotation.y=Math.PI;o.add(f)}
 // lascas nas pontas
 for(let i=0;i<4;i++){const m=peca(o,new THREE.ConeGeometry(.05,.16+Math.random()*.12,3),tabua(0x3a2a1c),desvio+(i%2?1:-1)*w*.5,(i<2?1:-1)*h*(.15+Math.random()*.25),0);m.rotation.z=(i%2?-1:1)*1.5708}
 if(seta){const p=peca(o,new THREE.ConeGeometry(h*.52,h*.55,3),tabua(0x3a2a1c),desvio+w/2+h*.2,0,0);p.rotation.z=-1.5708;p.scale.z=.2}return o}

function criarMapa(ctx){const{scene,heroi,J,casas,obstaculos,aviso}=ctx,placas=[],nos=[];
 const livre=(x,z,r)=>altura(x,z)>.35&&!casas.dentro({x,z})&&!obstaculos.some(o=>!o.off&&Math.abs(o.x-x)<o.r+r&&Math.abs(o.z-z)<o.r+r);
 // ponto livre perto do desejado, sempre na mesma ordem (os dois computadores chegam ao mesmo lugar)
 const perto=(x,z,r=.5)=>{for(let k=0;k<60;k++){const a=k*2.4,d=k*.22,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(livre(px,pz,r))return[px,pz]}return[x,z]};
 const base=(x,z)=>{const g=new THREE.Group();g.position.set(x,Math.max(0,altura(x,z)),z);scene.add(g);return g};
 function placa(nome,x,z,ry,linhas){const[px,pz]=perto(x,z,.4),g=base(px,pz);g.rotation.y=ry;for(const s of[-1.05,1.05])peca(g,cil(.08,.11,2.3,6),tabua(0x3e2a18),s,1.15,0);tabuleta(g,linhas,2.5,.85,1.9);peca(g,new THREE.BoxGeometry(2.75,.1,.24),tabua(0x2e1e10),0,2.42,0);g.rotation.z=(Math.random()-.5)*.07;{const t=new THREE.Group();t.position.set(1.75,0,.35);g.add(t);tocha(t);aura(g,1.75,2.4,.35,2.8,0xff8820,.42)}
  for(const s of[-1.05,1.05])obstaculos.push({x:px+Math.cos(ry)*s,z:pz-Math.sin(ry)*s,r:.16});placas.push({nome,x:px,z:pz,g})}
 // poste com setas na saída da capela: uma para cada lugar
 {const[x,z]=perto(3.6,16.5,.4),g=base(x,z);peca(g,cil(.11,.15,4.3,7),tabua(0x3e2a18),0,2.15,0);
  const destinos=[{nome:'Pouso das Almas',x:0,z:-55}].concat(REGIOES);destinos.forEach((q,i)=>tabuleta(g,[q.nome+' · '+Math.round(Math.hypot(q.x-x,q.z-z))+' m'],1.75,.3,1.25+i*.34,Math.atan2(-(q.z-z),q.x-x),true));obstaculos.push({x,z,r:.3});placas.push({nome:'capela',x,z,g,setas:destinos.length})}
 // entrada de cada região, ao lado da trilha, de frente para quem chega
 for(const q of REGIOES){const L=Math.hypot(q.x,q.z),[x,z]=pontoTrilha(q,L-q.r-3);placa(q.id,x+q.z/L*3,z-q.x/L*3,Math.atan2(-q.x,-q.z),[q.nome.toUpperCase(),ARENAS.includes(q.id)?'arena · cuidado':'área de risco'])}
 placa('pouso',-6,-27,0,['POUSO DAS ALMAS','Armazém · Hotel']);placa('capela',-4,17,0,['CAPELA','santuário']);
 casas.lista.filter(c=>c.nome==='Cabana').forEach((c,i)=>{const q=c.mundo(c.w/2+1.5,c.d/2+1.2);placa('cabana'+i,q.x,q.z,c.ry,['CASA ISOLADA','nº '+(i+1)])});
 // arenas: roda de braseiros
 for(const id of ARENAS){const q=REGIOES.find(r=>r.id===id);for(let i=0;i<8;i++){const a=i/8*6.283+.39,x=q.x+Math.cos(a)*8.5,z=q.z+Math.sin(a)*8.5;if(altura(x,z)<.3||naTrilha(x,z))continue;const g=base(x,z);peca(g,cil(.22,.36,1.35,7),MT('pedra',0x5c587c),0,.67,0);peca(g,cil(.4,.24,.28,8),ferro(0x3a3440),0,1.48,0);add(g,Cone(.2,.46,6),q.cor,0,1.84,0,glow(q.cor,2.4));aura(g,0,1.85,0,2.2,q.cor,.45);obstaculos.push({x,z,r:.42})}}
 // pontos de coleta: três por região, voltam depois de um tempo
 for(const q of REGIOES){const mat=COLETA[q.id],cor=RARIDADES[MATERIAIS[mat][1]].cor;for(let i=0;i<3;i++){const a=i*2.094+1.1,[x,z]=perto(q.x+Math.cos(a)*q.r*.42,q.z+Math.sin(a)*q.r*.42,.6),g=base(x,z);
   peca(g,new THREE.DodecahedronGeometry(.36,0),MT('pedra',0x54506e),0,.14,0).scale.y=.55;const brotos=G(g,0,.2,0);for(let k=0;k<6;k++){const b=k*1.047,m=add(brotos,new THREE.OctahedronGeometry(.1,0),cor,Math.cos(b)*.2,.12+(k%3)*.07,Math.sin(b)*.2,glow(cor,1.5));m.scale.y=2;m.rotation.set(Math.sin(b)*.4,0,-Math.cos(b)*.4)}const halo=aura(g,0,.5,0,1.4,cor,.4);nos.push({id:q.id,mat,x,z,g,brotos,halo,volta:0})}}
 // a ponte final: tabuleiro sobre o mar, fechada até a última oração
 const portao=[],barras=[];
 {const g=new THREE.Group();scene.add(g);const y=.75,P=MT('pedra',0x6a6490),T=tabua(0x5a4028),comp=PONTE.z1-PONTE.z0;
  for(let z=PONTE.z0;z<PONTE.z1;z+=1.2)peca(g,new THREE.BoxGeometry(4.6,.18,1.12),T,PONTE.x,y,z+.6).rotation.y=R(-.015,.015);
  for(const s of[-1,1]){peca(g,new THREE.BoxGeometry(.18,.16,comp),T,PONTE.x+s*2.35,y+1,PONTE.z0+comp/2);for(let z=PONTE.z0;z<=PONTE.z1;z+=6){peca(g,new THREE.BoxGeometry(.5,4.4,.5),P,PONTE.x+s*2.45,y-.7,z);add(g,Ico(.14),0xb090ff,PONTE.x+s*2.45,y+1.7,z,glow(0x8060ff,2.2))}}
  for(const x of[-2,-1,0,1,2]){barras.push(peca(g,cil(.07,.08,1.9,6),ferro(0x4a4450),x*.95,y+.9,PONTE.z0+1));const o={x:x*.95,z:PONTE.z0+1,r:.55};obstaculos.push(o);portao.push(o)}
  for(const h of[.6,1.4])barras.push(peca(g,new THREE.BoxGeometry(4.4,.1,.1),ferro(0x4a4450),0,y+h,PONTE.z0+1))}
 placa('ponte',3.8,PONTE.z0-5,Math.PI,['PONTE FINAL','fechada']);

 const achar=()=>nos.find(n=>!n.volta&&Math.hypot(n.x-heroi.position.x,n.z-heroi.position.z)<1.9);
 const placaPerto=()=>placas.find(p=>Math.hypot(p.x-heroi.position.x,p.z-heroi.position.z)<2.7);
 function usar(){const n=achar();if(!n){const p=placaPerto();return!!(p&&ctx.cena&&ctx.cena(p.nome))}const m=ctx.materiais(),q=1+(Math.random()<.35);m[n.mat]=Math.min(999,(m[n.mat]||0)+q);n.volta=150;n.brotos.visible=n.halo.visible=false;som.tocar('pegar');ctx.coleta(q+'× '+MATERIAIS[n.mat][0],RARIDADES[MATERIAIS[n.mat][1]].css);ctx.salvar();return true}
 const dica=()=>{const n=achar();return n?'<kbd>E</kbd> Coletar '+MATERIAIS[n.mat][0]:placaPerto()?'<kbd>E</kbd> Observar o lugar':''};
 function atualizar(dt){const hp=heroi.position;for(const n of nos){if(n.volta&&(n.volta-=dt)<=0){n.volta=0;n.brotos.visible=n.halo.visible=true}n.g.visible=Math.hypot(n.x-hp.x,n.z-hp.z)<55}for(const p of placas)p.g.visible=Math.hypot(p.x-hp.x,p.z-hp.z)<60}

 // ---------- o mapa em papel ----------
 const N=1100,K=N/(2*(PONTE.z1+14)),P=(x,z)=>[N/2+x*K,N/2+z*K];let fundo=null;
 function desenharFundo(){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  g.fillStyle='#d9c499';g.fillRect(0,0,N,N);for(let i=0;i<2600;i++){g.fillStyle=rnd()<.5?'rgba(120,88,45,.07)':'rgba(255,246,214,.09)';g.beginPath();g.ellipse(rnd()*N,rnd()*N,2+rnd()*22,2+rnd()*13,rnd()*3,0,7);g.fill()}
  // mar em traços e terra em tom mais claro, contorno tirado do próprio relevo
  const passo=5,terra=(i,k)=>{const x=(i-N/2)/K,z=(k-N/2)/K;return Math.hypot(x,z)<RAIO-20||altura(x,z)>0};
  for(let i=0;i<N;i+=passo)for(let k=0;k<N;k+=passo){const t=terra(i,k);g.fillStyle=t?'rgba(232,214,168,.75)':'rgba(96,112,120,.34)';g.fillRect(i,k,passo,passo);if(t!==terra(i+passo,k)||t!==terra(i,k+passo)){g.fillStyle='#4a3520';g.fillRect(i+1,k+1,4,4)}}
  g.strokeStyle='rgba(60,72,84,.5)';g.lineWidth=1.4;for(let i=0;i<260;i++){const x=rnd()*N,y=rnd()*N;if(terra(x,y)||terra(x+24,y)||terra(x-8,y))continue;g.beginPath();g.arc(x,y,6,3.5,5.9);g.arc(x+12,y,6,3.5,5.9);g.stroke()}
  // trilhas tracejadas
  g.strokeStyle='#7a4a24';g.lineWidth=3;g.setLineDash([11,7]);for(const q of REGIOES){const L=Math.hypot(q.x,q.z);g.beginPath();for(let d=14;d<=L-4;d+=4){const p=P(...pontoTrilha(q,d));d===14?g.moveTo(...p):g.lineTo(...p)}g.stroke()}g.setLineDash([]);
  g.strokeStyle='rgba(110,70,36,.85)';g.lineWidth=2.4;for(const l of ESTRADAS){g.beginPath();l.forEach(([x,z],i)=>{const p=P(x,z);i?g.lineTo(...p):g.moveTo(...p)});g.stroke()}
  for(const q of CANTOS){const[x,y]=P(q.x,q.z);g.strokeStyle='#3a2410';g.fillStyle='#6a4428';g.lineWidth=2;if(q.tipo==='capelinha'){g.beginPath();g.moveTo(x,y-11);g.lineTo(x,y+6);g.moveTo(x-6,y-5);g.lineTo(x+6,y-5);g.stroke()}else g.fillRect(x-3.5,y-3.5,7,7)}
  // Pouso das Almas e as construções
  {const[a,b]=P(-47,-81.6),[d,e]=P(47,-30.4);g.fillStyle='rgba(150,105,70,.22)';g.fillRect(a,b,d-a,e-b);g.strokeStyle='rgba(90,55,30,.6)';g.lineWidth=2;g.strokeRect(a,b,d-a,e-b)}
  for(const casa of casas.lista){g.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v],i)=>{const q=casa.mundo(casa.w/2*u,casa.d/2*v),p=P(q.x,q.z);i?g.lineTo(...p):g.moveTo(...p)});g.closePath();g.fillStyle='#8a4a30';g.fill();g.strokeStyle='#3a2410';g.lineWidth=1.5;g.stroke()}
  const tinta='#3a2410',linha=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},bola=(x,y,r,cheia)=>{g.beginPath();g.arc(x,y,r,0,7);cheia?g.fill():g.stroke()};
  const DESENHO={cemiterio:(x,y)=>{for(const[a,b]of[[-16,4],[0,-7],[16,5]]){linha(x+a,y+b-10,x+a,y+b+9);linha(x+a-6,y+b-4,x+a+6,y+b-4)}},
   floresta:(x,y)=>{for(const[a,b]of[[-18,5],[-3,-7],[13,4],[2,9]]){linha(x+a,y+b+12,x+a,y+b-8);linha(x+a-8,y+b+2,x+a,y+b-6,x+a+8,y+b);linha(x+a-6,y+b-6,x+a,y+b-12,x+a+6,y+b-8)}},
   sangue:(x,y)=>{g.fillStyle='#8a1c1c';for(const[a,b,r]of[[-12,2,7],[6,-6,10],[15,9,5]]){bola(x+a,y+b,r,true);g.beginPath();g.moveTo(x+a-r*.9,y+b-r*.4);g.lineTo(x+a,y+b-r*2.1);g.lineTo(x+a+r*.9,y+b-r*.4);g.fill()}},
   espantalhos:(x,y)=>{linha(x,y+17,x,y-9);linha(x-17,y-1,x+17,y-1);bola(x,y-14,6);linha(x-11,y+10,x,y-1,x+11,y+10)},
   ossario:(x,y)=>{linha(x-20,y,x+20,y);for(let a=-14;a<=14;a+=9){g.beginPath();g.arc(x+a,y,11,-2.9,-1.7);g.stroke();g.beginPath();g.arc(x+a,y,11,1.7,2.9);g.stroke()}},
   ruinas:(x,y)=>{for(const[a,h]of[[-15,22],[0,12],[15,18]]){g.strokeRect(x+a-4,y+12-h,8,h);linha(x+a-6,y+12-h,x+a+6,y+12-h)}linha(x-24,y+13,x+24,y+13)},
   acampamento:(x,y)=>{linha(x-18,y+12,x,y-13,x+18,y+12,x-18,y+12);linha(x-5,y+12,x,y,x+5,y+12)},
   mirante:(x,y)=>{linha(x-13,y+13,x-13,y-4);linha(x+13,y+13,x+13,y-4);g.beginPath();g.arc(x,y-4,13,3.14,6.28);g.stroke()}};
  const nome=(t,x,y,tam=19)=>{g.font='italic bold '+tam+'px Georgia,serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle='rgba(232,214,168,.92)';g.strokeText(t,x,y);g.fillStyle=tinta;g.fillText(t,x,y)};
  for(const q of REGIOES){const[x,y]=P(q.x,q.z);g.strokeStyle=ARENAS.includes(q.id)?'#8a1c1c':'rgba(90,60,30,.55)';g.lineWidth=2;g.setLineDash(ARENAS.includes(q.id)?[]:[4,6]);bola(x,y,q.r*K);g.setLineDash([]);g.strokeStyle=g.fillStyle=tinta;g.lineWidth=2.6;DESENHO[q.id](x,y-6);nome(q.nome,x,y+q.r*K+19)}
  for(const n of nos){const[x,y]=P(n.x,n.z);g.fillStyle='#2e5c4a';g.beginPath();g.moveTo(x,y-5);g.lineTo(x+4,y);g.lineTo(x,y+5);g.lineTo(x-4,y);g.fill()}
  // capela, armazém, hotel, casas isoladas e ponte
  {const[x,y]=P(0,0);g.strokeStyle=g.fillStyle=tinta;g.lineWidth=2;bola(x,y,SEGURO*K);g.fillRect(x-8,y-5,16,14);g.beginPath();g.moveTo(x-10,y-5);g.lineTo(x,y-15);g.lineTo(x+10,y-5);g.fill();linha(x,y-27,x,y-15);linha(x-5,y-22,x+5,y-22);nome('Capela',x+46,y+8,18)}
  nome('Pouso das Almas',P(0,-81)[0],P(0,-81)[1]-34,22);
  for(const[tipo,t,dx,dy]of[['hotel','Hotel Última Noite',-78,-9],['armazem','Armazém Geral',70,24]]){const c2=casas.lista.find(q=>q.tipo===tipo);if(!c2)continue;const[x,y]=P(c2.x,c2.z);g.strokeStyle=tinta;g.lineWidth=1;linha(x,y,x+dx*.6,y+dy*.8);nome(t,x+dx,y+dy,14)}
  for(const c2 of casas.lista.filter(q=>q.nome==='Cabana')){const[x,y]=P(c2.x,c2.z);nome('casa isolada',x,y+19,11)}
  {const[x,a]=P(0,PONTE.z0),[,b]=P(0,PONTE.z1);g.strokeStyle=tinta;g.lineWidth=2.5;linha(x-6,a,x-6,b);linha(x+6,a,x+6,b);for(let y=a;y<b;y+=7)linha(x-6,y,x+6,y);nome('Ponte final',x+66,b-8,16)}
  // título, rosa dos ventos simples, legenda, dobras e bordas gastas
  nome('A Ilha',150,82,46);nome('desenhado à mão por quem tentou sair',190,112,14);
  g.strokeStyle=g.fillStyle=tinta;g.lineWidth=2;bola(N-110,110,34);g.beginPath();g.moveTo(N-110,66);g.lineTo(N-101,110);g.lineTo(N-119,110);g.fill();linha(N-110,110,N-110,154);nome('N',N-110,54,22);
  g.textAlign='left';[['#2e5c4a','◆ ponto de coleta'],['#8a1c1c','○ arena'],['#8a4a30','■ construção'],['#7a4a24','- - trilha  — estrada'],['#3a2410','† capelinha  ▪ sítio']].forEach(([cor,t],i)=>{g.font='italic 16px Georgia,serif';g.fillStyle=cor;g.fillText(t,52,N-150+i*24)});
  for(const v of[N/3,2*N/3])for(const em of[0,1]){const q=em?g.createLinearGradient(0,v-14,0,v+14):g.createLinearGradient(v-14,0,v+14,0);q.addColorStop(0,'rgba(90,60,30,0)');q.addColorStop(.47,'rgba(90,60,30,.22)');q.addColorStop(.55,'rgba(255,248,222,.28)');q.addColorStop(1,'rgba(90,60,30,0)');g.fillStyle=q;em?g.fillRect(0,v-14,N,28):g.fillRect(v-14,0,28,N)}
  const b=g.createRadialGradient(N/2,N/2,N*.42,N/2,N/2,N*.74);b.addColorStop(0,'rgba(80,45,15,0)');b.addColorStop(1,'rgba(60,30,8,.72)');g.fillStyle=b;g.fillRect(0,0,N,N);envelhecer(g,rnd);return c}
 // pergaminho antigo: amarelado, manchas d'água e de caneca, pintas, vincos, anotações, sangue, bordas rasgadas e queimadas
 function envelhecer(g,rnd){const W=N,mancha=(x,y,r,cor,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+cor+','+a*.35+')');q.addColorStop(.8,'rgba('+cor+','+a*.55+')');q.addColorStop(.92,'rgba('+cor+','+a+')');q.addColorStop(1,'rgba('+cor+',0)');g.fillStyle=q;g.beginPath();for(let i=0;i<=28;i++){const t=i/28*6.283,d=r*(.82+rnd()*.28);g.lineTo(x+Math.cos(t)*d,y+Math.sin(t)*d)}g.fill()};
  g.save();g.globalCompositeOperation='multiply';g.fillStyle='#e6c98e';g.fillRect(0,0,W,W);
  for(let i=0;i<9;i++)mancha(rnd()*W,rnd()*W,50+rnd()*130,'150,104,52',.2+rnd()*.14);
  g.strokeStyle='rgba(112,70,30,.34)';for(const[x,y,r]of[[W*.78,W*.74,64],[W*.8,W*.755,62],[W*.2,W*.36,48]]){g.lineWidth=6;g.beginPath();g.arc(x,y,r,.4,5.6);g.stroke();g.lineWidth=2;g.beginPath();g.arc(x+2,y+1,r-7,1.1,4.9);g.stroke()}
  for(let i=0;i<900;i++){g.fillStyle='rgba(96,56,22,'+(.12+rnd()*.4)+')';g.beginPath();g.arc(rnd()*W,rnd()*W,rnd()<.97?.6+rnd()*1.8:3+rnd()*4,0,7);g.fill()}
  g.globalCompositeOperation='source-over';
  for(let i=0;i<70;i++){let x=rnd()*W,y=rnd()*W,a=rnd()*6.3;g.strokeStyle=rnd()<.5?'rgba(90,56,24,.3)':'rgba(255,244,210,.34)';g.lineWidth=.8+rnd();g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){a+=(rnd()-.5)*.9;x+=Math.cos(a)*(8+rnd()*22);y+=Math.sin(a)*(8+rnd()*22);g.lineTo(x,y)}g.stroke()}
  for(const v of[W/3,2*W/3])for(const em of[0,1]){g.strokeStyle='rgba(80,48,20,.45)';g.lineWidth=1.6;g.beginPath();for(let t=0;t<=W;t+=22){const o=v+(rnd()-.5)*4;em?g.lineTo(t,o):g.lineTo(o,t)}g.stroke()}
  // sangue seco e a impressão de um dedo
  g.fillStyle='rgba(104,16,12,.62)';const sx=W*.86,sy=W*.3;mancha(sx,sy,24,'104,16,12',.6);for(let i=0;i<46;i++){const a=rnd()*6.3,d=22+rnd()*rnd()*96;g.beginPath();g.arc(sx+Math.cos(a)*d,sy+Math.sin(a)*d,.8+rnd()*3.4,0,7);g.fill()}
  g.strokeStyle='rgba(104,16,12,.5)';g.lineWidth=2.4;for(let r=4;r<30;r+=5){g.beginPath();g.ellipse(W*.13,W*.62,r*.72,r,-.5,rnd(),5+rnd());g.stroke()}
  // anotações rabiscadas
  g.textAlign='center';const nota=(t,x,y,a,cor='rgba(70,36,14,.85)')=>{g.save();g.translate(x,y);g.rotate(a);g.font='italic 21px "Segoe Script","Bradley Hand",cursive';g.fillStyle=cor;g.fillText(t,0,0);g.restore()};
  nota('não ande no escuro',W*.76,W*.9,-.07,'rgba(116,22,14,.85)');nota('as tochas ainda ardem…',W*.24,W*.2,.05);nota('ouvi choro por aqui',W*.7,W*.17,-.04);
  // borda rasgada, chamuscada, e dois furos de brasa
  const borda=[],lado=(x0,y0,x1,y1,nx,ny)=>{for(let i=0;i<60;i++){const t=i/60,d=5+rnd()*9+(rnd()<.06?14+rnd()*26:0)+Math.sin(t*17+x0)*3;borda.push([x0+(x1-x0)*t+nx*d,y0+(y1-y0)*t+ny*d])}};
  lado(0,0,W,0,0,1);lado(W,0,W,W,-1,0);lado(W,W,0,W,0,-1);lado(0,W,0,0,1,0);
  const caminho=p=>{p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()},furo=(x,y,r)=>Array.from({length:18},(_,i)=>{const a=i/18*6.283,d=r*(.6+rnd()*.7);return[x+Math.cos(a)*d,y+Math.sin(a)*d]}),furos=[furo(W*.93,W*.62,17),furo(W*.6,W*.962,22)];
  g.lineJoin='round';for(const p of[borda,...furos])for(const[l,cor]of[[46,'rgba(112,62,20,.2)'],[24,'rgba(86,42,12,.4)'],[11,'rgba(44,20,6,.75)'],[4,'#170a03']]){g.strokeStyle=cor;g.lineWidth=l;g.beginPath();caminho(p);g.stroke()}
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();g.rect(-9,-9,W+18,W+18);caminho(borda);g.fill('evenodd');for(const p of furos){g.beginPath();caminho(p);g.fill()}g.restore()}
 const tela=document.querySelector('#papel'),cv=document.querySelector('#pcv');cv.width=cv.height=N;
 function pintar(){if(!fundo)fundo=desenharFundo();const g=cv.getContext('2d');g.clearRect(0,0,N,N);g.drawImage(fundo,0,0);const[x,y]=P(heroi.position.x,heroi.position.z);g.strokeStyle='#a01818';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x-9,y-9);g.lineTo(x+9,y+9);g.moveTo(x+9,y-9);g.lineTo(x-9,y+9);g.stroke();g.font='italic bold 17px Georgia,serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#ead9ae';g.strokeText('você',x,y-16);g.fillStyle='#a01818';g.fillText('você',x,y-16)}
 // um piscar de escuro e o herói está com o mapa nas mãos
 const breu=document.createElement('div');breu.id='breu';document.body.appendChild(breu);let trocando=0;
 const piscar=meio=>{clearTimeout(trocando);breu.classList.add('fechado');trocando=setTimeout(()=>{meio();trocando=setTimeout(()=>breu.classList.remove('fechado'),70)},200)};
 const mao=criarMaos(tela,cv);
 function abrir(){pintar();som.tocar('pegar',.5);breu.classList.add('fechado');ctx.ir('papel');mao.abrir((heroi.position.x*K)/N,(heroi.position.z*K)/N);clearTimeout(trocando);trocando=setTimeout(()=>breu.classList.remove('fechado'),240)}
 function fechar(){piscar(()=>ctx.ir('jogo'))}
 tela.querySelector('[data-sair]').onclick=fechar;
 const botao=document.createElement('button');botao.type='button';botao.className='botao fraco';botao.textContent='Mapa';botao.onclick=abrir;const antes=document.querySelector('#continuar');antes.parentNode.insertBefore(botao,antes.nextSibling);
 return{abrirPonte(){for(const o of portao){o.off=true;o.r=0}for(const b of barras)b.visible=false},abrir,fechar,mao,pintar,usar,dica,atualizar,placas,nos}}

// o mapa de papel nas mãos: cena própria por cima do jogo, com zoom (roda do mouse) e arraste
function criarMaos(tela,folha){const cv=document.querySelector('#pmao');let r=null,cena,cam,tudo,tx,zoom=1,alvo=1,fx=0,fy=0,voce=[0,0],pega=null,t0=0,rodando=false;const L=2.3;
 function montar(){r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));cena=new THREE.Scene();cam=new THREE.PerspectiveCamera(42,1,.1,30);
  cena.add(new THREE.HemisphereLight(0xcfc4ff,0x3a2418,.55));const l=new THREE.DirectionalLight(0xffc68a,.6);l.position.set(-1.5,1.2,2.5);cena.add(l);tudo=new THREE.Group();cena.add(tudo);
  tx=new THREE.CanvasTexture(folha);tx.anisotropy=r.capabilities.getMaxAnisotropy();
  const g=new THREE.PlaneGeometry(L,L,36,36),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/L*2,y=p.getY(i)/L*2;p.setZ(i,-.13*x*x+Math.abs(Math.sin(x*4.7))*.012+Math.abs(Math.sin(y*4.7))*.012)}g.computeVertexNormals();
  tudo.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:1,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.08,alphaTest:.5,side:THREE.DoubleSide})));
  const pele=new THREE.MeshStandardMaterial({color:0xc98e6a,roughness:.85,flatShading:true}),pano=new THREE.MeshStandardMaterial({color:0x6a2228,roughness:1,flatShading:true}),couro=new THREE.MeshStandardMaterial({color:0x2e1c14,roughness:1,flatShading:true});
  const osso=(pai,a,b,ra,rb,m)=>{const d=new THREE.Vector3().subVectors(b,a),c=new THREE.Mesh(new THREE.CylinderGeometry(rb,ra,d.length(),8),m);c.position.copy(a).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());pai.add(c);const e=new THREE.Mesh(new THREE.IcosahedronGeometry(rb,1),m);e.position.copy(b);pai.add(e);return c},V=(x,y,z)=>new THREE.Vector3(x,y,z);
  for(const s of[-1,1]){const h=new THREE.Group();h.position.set(s*L/2,-.55,-.1);tudo.add(h);const v=(x,y,z)=>V(s*x,y,z);
   osso(h,v(.46,-1.5,.35),v(.2,-.62,.02),.3,.2,pano);osso(h,v(.22,-.68,.03),v(.15,-.46,0),.215,.2,couro);osso(h,v(.17,-.5,0),v(.08,-.17,-.06),.14,.17,pele);
   // polegar por cima do papel, os outros dedos por trás aparecendo na borda
   osso(h,v(.08,-.34,.02),v(-.04,-.14,.14),.11,.085,pele);osso(h,v(-.04,-.14,.14),v(-.2,.02,.13),.083,.066,pele);
   for(let i=0;i<4;i++){const y=.1-i*.12;osso(h,v(.1,-.2+i*.02,-.08),v(.075,y,-.07),.07,.064,pele);osso(h,v(.075,y,-.07),v(-.09,y+.04,-.12),.063,.052,pele)}}
  cv.addEventListener('wheel',e=>{e.preventDefault();aproximar(e.deltaY<0?1.18:1/1.18)},{passive:false});
  cv.addEventListener('pointerdown',e=>{pega=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch(x){}});cv.addEventListener('pointerup',()=>pega=null);
  cv.addEventListener('pointermove',e=>{if(!pega)return;const k=3/(cv.clientHeight||700)/alvo;fx-=(e.clientX-pega[0])*k;fy+=(e.clientY-pega[1])*k;pega=[e.clientX,e.clientY];prender()});
  cv.addEventListener('dblclick',()=>aproximar(alvo>1.5?.01:2.2))}
 const prender=()=>{fx=Math.max(-L/2,Math.min(L/2,fx));fy=Math.max(-L/2,Math.min(L/2,fy))};
 function aproximar(k){const antes=alvo;alvo=Math.max(1,Math.min(3.2,alvo*k));if(antes===1&&alvo>1){fx=voce[0];fy=voce[1];prender()}}
 function quadro(t){if(tela.hidden){rodando=false;return}requestAnimationFrame(quadro);desenhar(t)}
 function desenhar(t){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;if(cv.width!==Math.round(w*r.getPixelRatio())||cv.height!==Math.round(h*r.getPixelRatio())){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  zoom+=(alvo-zoom)*.18;const dist=Math.max(3.55,3.5/cam.aspect),k=Math.min(1,(zoom-1)*1.4),sobe=Math.max(0,1-(t-t0)/380),respira=Math.sin(t*.0017)*.012;
  cam.position.set(0,0,dist);tudo.scale.setScalar(zoom);tudo.rotation.set(-.14*(1-k),Math.sin(t*.0009)*.018*(1-k),respira*.5*(1-k));tudo.position.set(-fx*zoom*k,-fy*zoom*k+(respira-sobe*sobe*1.1)*(1-k)+.04,0);r.render(cena,cam)}
 return{abrir(u,v){if(!r)montar();tx.needsUpdate=true;voce=[u*L,-v*L];zoom=alvo=1;fx=fy=0;pega=null;t0=performance.now();if(!rodando){rodando=true;requestAnimationFrame(quadro)}},aproximar,desenhar:()=>desenhar(performance.now()+1000),get zoom(){return alvo}}}
