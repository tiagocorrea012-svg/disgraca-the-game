'use strict';
// Tudo o que fica pelo caminho, sempre com motivo: estradas com tochas, capelinhas dos tomos,
// sítios na beira da estrada (cada um é uma cena montada) e a mata de fora do miolo.
const CANTOS=[];
function tocha(g){const T=tabua(0x3e2a18),F=ferro(0x3a3036),P=MT('pedra',0x5e5866);for(let i=0;i<4;i++){const a=i*1.57+.4;peca(g,new THREE.DodecahedronGeometry(.13+i%2*.04,0),P,Math.cos(a)*.17,.07,Math.sin(a)*.17)}peca(g,cil(.065,.1,2,6),T,0,1,0);for(const y of[.55,1.72,1.82])peca(g,cil(.09,.09,.05,6),F,0,y,0);peca(g,cil(.15,.08,.1,7),F,0,2.0,0);peca(g,cil(.11,.12,.2,7),tabua(0x2a1c12),0,2.14,0);for(let i=0;i<4;i++){const a=i*1.57;vara(g,[Math.cos(a)*.12,2.02,Math.sin(a)*.12],[Math.cos(a)*.2,2.34,Math.sin(a)*.2],.016,.01,0x2c2428)}add(g,Cone(.12,.42,6),0xff8420,0,2.44,0,glow(0xff6010,2.4));add(g,Cone(.07,.28,5),0xffc040,.05,2.38,.03,glow(0xffa020,2.4)).rotation.z=-.22;add(g,Cone(.045,.2,5),0xfff0b0,-.03,2.33,-.02,glow(0xffe080,2.6))}
function capelinha(g){const P=MT('pedra',0x6e6688),P2=MT('pedra',0x524c6c),T=tabua(0x4a3226),cx=(w,h,d,m,x,y,z)=>peca(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 cx(4.6,.5,4.2,P2,0,-.19,-.3);cx(4.2,2.8,.35,P,0,1.4,-2.05);for(const s of[-1,1]){cx(.35,2.8,.9,P,s*1.95,1.4,-1.45);cx(.35,.9,1.5,P,s*1.95,.45,-.25);cx(.35,.5,1.5,P,s*1.95,2.55,-.25);cx(.45,3,.45,P2,s*1.95,1.5,.75);
  cx(2.75,.16,3.9,tabua(0x3a2434),s*1.15,3.45,-.55).rotation.z=s*-.6;cx(2.6,.14,.2,T,s*1.1,3.4,1.42).rotation.z=s*-.6}
 for(let i=0;i<5;i++)cx(3.5-i*.75,.3,.3,P,0,2.85+i*.28,-2.05);cx(.14,.9,.14,T,0,4.65,1.4);cx(.52,.14,.14,T,0,4.8,1.4);cx(.12,.75,.06,tabua(0x8a6a3a),0,1.95,-1.84);cx(.45,.12,.06,tabua(0x8a6a3a),0,2.08,-1.84);
 for(const[x,z,h]of[[-1.45,-1.6,.4],[-1.2,-1.65,.25],[1.5,.5,.3],[-1.55,.55,.2]])vela(g,x,.06,z,h)}

// uma cena: peças em coordenadas próprias, com a frente (+z) virada para a estrada
const CENAS={
 sitio:{nome:'sítio abandonado',pecas:[[0,-3,0,g=>ADERECOS[11](g)],[5,-1,.5,g=>ADERECOS[7](g)],[-5,-1,-.3,g=>ADERECOS[2](g)],[-3.4,4,0,g=>{cerca(g);return[[-1.2,0,.35],[0,0,.35],[1.2,0,.35]]}],[3.4,4,0,g=>{cerca(g);return[[-1.2,0,.35],[0,0,.35],[1.2,0,.35]]}],[3.8,-5,1,g=>{lenha(g);return .8}]],bau:[-1.8,-1.4]},
 acampamento:{nome:'acampamento',pecas:[[0,0,0,g=>ADERECOS[6](g)],[3.2,-1.4,.7,g=>ADERECOS[0](g)],[-3.4,-1,-.6,g=>{lenha(g);return .8}],[-2.6,-3.6,.5,g=>{barraca(g);return .75}]],bau:[2,1.2],luz:[0,.6,0,0xff8020,3.4]},
 parada:{nome:'carga perdida',pecas:[[0,0,.25,g=>ADERECOS[3](g)],[4.6,-1.5,.2,g=>ADERECOS[0](g)],[-5,-.8,0,g=>ADERECOS[5](g)]],bau:[3.2,1.6],luz:[-4.4,2.6,-1.1,0xffb040,2.4]},
 covas:{nome:'covas de beira de estrada',pecas:[[-1.8,-1,.05,g=>ADERECOS[9](g)],[2.4,-2.4,-.1,g=>ADERECOS[9](g)],[-4,2.6,0,g=>{cerca(g);return[[0,0,.4]]}],[4.2,2.6,0,g=>{lapide(g,0,0);return .4}]],bau:[.4,-4],luz:[-1.8,.5,-1.5,0xffa030,2]},
 bruxa:{nome:'fogo das bruxas',pecas:[[0,0,0,g=>{caldeirao(g,0,0);vassoura(g,.85,0,0,.45);chapeu(g,-.9,0,.3,0x6a50a0);return .65}],[-2.8,-1.8,0,g=>{gaiola(g,0,0);return .55}],[2.8,-1.6,0,g=>{gaiola(g,0,0);return .55}],[0,-3.6,0,g=>{arvoreSeca(g);return .45}],[1.8,1.8,0,g=>{vela(g,0,0,0,.35);vela(g,.25,0,.1,.2);caveira(g,-.25,0,-.1);return[]}]],bau:[-1.8,-3.4],luz:[0,1.1,0,0x60f050,2.8]},
 fazenda:{nome:'roça',pecas:[[-3,-2,.1,g=>ADERECOS[2](g)],[2.5,-2.5,0,g=>{espantalho(g);return .3}],[4.6,.4,.8,g=>ADERECOS[8](g)],[0,.5,0,g=>{aboboras(g);return[]}],[-1.8,2.4,0,g=>{aboboras(g);return[]}],[3.4,3.6,0,g=>{cerca(g);return[[0,0,.4]]}]],bau:[-.6,-4.2],luz:[0,.4,.5,0xff8a18,2.2]}};

// onde o herói desperta: cantos afastados da ilha
const DESPERTARES=[[26,108],[48,-120],[-83,-99],[-126,27]];
// maca virada, lençol manchado, cruzes tortas, mala aberta e uma tocha quase no fim
function despertarModelo(g){const F2=ferro(0x4a4650),M=tabua(0x4a3426);
 for(const x of[-.45,.45]){peca(g,new THREE.BoxGeometry(.06,.07,1.95),F2,x,.4,0);for(const z of[-.9,.9])peca(g,cil(.03,.03,.4,5),F2,x,.2,z);for(const z of[-.98,.98])peca(g,cil(.025,.025,.5,5),F2,x,.62,z)}
 for(const z of[-.98,.98])peca(g,new THREE.BoxGeometry(.96,.05,.05),F2,0,.86,z);caixa(g,.86,.12,1.88,0x8a8474,0,.46,0);caixa(g,.62,.12,.38,0xb4ae9c,0,.56,-.68).rotation.y=.12;caixa(g,.9,.04,.8,0x5e1a1c,.04,.53,.34).rotation.y=-.08;caixa(g,.05,.34,.7,0x5e1a1c,.47,.38,.4).rotation.z=.12;
 for(const[x,z,t]of[[-1.7,-1.5,.16],[-2.2,-.5,-.22],[1.9,-1.7,.3]]){const c=G(g,x,0,z);c.rotation.z=t;caixa(c,.1,.95,.08,0x5c4030,0,.47,0);caixa(c,.46,.09,.07,0x5c4030,0,.7,0);for(let i=0;i<5;i++)caixa(g,.22,.09,.18,0x3a2c24,x+(i-2)*.2,.03,z+.34+(i%2)*.14).rotation.y=i}
 peca(g,new THREE.BoxGeometry(.62,.2,.42),M,1.35,.1,.75).rotation.y=.5;peca(g,new THREE.BoxGeometry(.62,.06,.42),M,1.62,.25,.58).rotation.set(0,.5,-1.15);for(let i=0;i<6;i++)caixa(g,.2,.012,.14,0xc8c0a8,.75+Math.sin(i*2.3)*.8,.02,1.25+Math.cos(i*1.7)*.5).rotation.y=i*1.3;
 const t=G(g,-1.25,0,1.15);tocha(t)}
function construirLugares(scene,prop,obstaculos){
 for(const[x,z]of DESPERTARES){const g=prop(x,z,0);g.position.y=altura(x,z);despertarModelo(g);obstaculos.push({x,z,r:.75,baixo:true});const a=aura(scene,x-1.25,altura(x,z)+2.4,z+1.15,3.2,0xff8a30,.5)}
 CANTOS.length=0;const baus=[],longe=[],chamas=(x,y,z,t,c,op)=>{const a=aura(scene,x,y,z,t,c,op);if(a)longe.push(a)};
 const livre=(x,z,r)=>altura(x,z)>.5&&!naCidade(x,z,r)&&!obstaculos.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r);
 const rotas=ESTRADAS.concat(REGIOES.map(q=>{const L=Math.hypot(q.x,q.z),l=[];for(let d=14;d<L-q.r*.6;d+=3)l.push(pontoTrilha(q,d));return l}));
 const registra=(x,z,ry,r)=>{for(const[u,v,k]of r)obstaculos.push({x:x+Math.cos(ry)*u+Math.sin(ry)*v,z:z-Math.sin(ry)*u+Math.cos(ry)*v,r:k||.55})};
 // capelinhas em volta dos tomos
 for(const[x,z]of TOMOS_POS){const ry=Math.atan2(-x,-z),g=prop(x,z,0);g.position.y=altura(x,z);g.rotation.y=ry;capelinha(g);const par=[[0,-2.05],[-.8,-2.05],[.8,-2.05],[-1.6,-2.05],[1.6,-2.05],[-1.95,-1.35],[1.95,-1.35],[-1.95,-.6],[1.95,-.6],[-1.95,.1],[1.95,.1],[-1.95,.75],[1.95,.75]];
  for(const[u,v]of par)obstaculos.push({x:x+Math.cos(ry)*u+Math.sin(ry)*v,z:z-Math.sin(ry)*u+Math.cos(ry)*v,r:.38,parede:true});
  obstaculos.push({x,z,r:6,off:true});const w=(u,v)=>[x+Math.cos(ry)*u+Math.sin(ry)*v,z-Math.sin(ry)*u+Math.cos(ry)*v];baus.push(w(1.15,-1.15));chamas(...(([a,b])=>[a,altura(x,z)+1,b])(w(-1.35,-1.55)),1.8,0xffa030,.5);
  for(const s of[-1,1]){const[a,b]=w(s*2.7,2.2);const t=prop(a,b,.2);tocha(t);chamas(a,altura(a,b)+2.4,b,2.6,0xff8820,.45)}CANTOS.push({tipo:'capelinha',x,z})}
 // sítios na beira das estradas, bem espalhados
 const tipos=Object.keys(CENAS);let n=0;
 for(let i=0;i<2600&&n<46;i++){const l=rotas[Math.random()*rotas.length|0],k=1+(Math.random()*(l.length-2)|0),[ax,az]=l[k-1],[bx,bz]=l[k+1],L=Math.hypot(bx-ax,bz-az)||1,s=Math.random()<.5?1:-1,nx=-(bz-az)/L*s,nz=(bx-ax)/L*s,x=l[k][0]+nx*10,z=l[k][1]+nz*10,d=Math.hypot(x,z);
  if(d<28||d>RAIO-28||REGIOES.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+10)||CANTOS.some(q=>Math.hypot(q.x-x,q.z-z)<27)||naTrilha(x,z,4)||!livre(x,z,7))continue;
  const tipo=tipos[n%tipos.length],c=CENAS[tipo],ry=Math.atan2(-nx,-nz),w=(u,v)=>[x+Math.cos(ry)*u+Math.sin(ry)*v,z-Math.sin(ry)*u+Math.cos(ry)*v];n++;
  for(const[u,v,rot,faz]of c.pecas){const[a,b]=w(u,v);if(altura(a,b)<.3||naTrilha(a,b))continue;const g=prop(a,b,0);g.rotation.y=ry+rot;const r=faz(g);registra(a,b,ry+rot,typeof r==='number'?[[0,0,r]]:r||[])}
  if(n%3===1)baus.push(w(...c.bau));if(c.luz){const[a,b]=w(c.luz[0],c.luz[2]);chamas(a,altura(a,b)+c.luz[1],b,c.luz[4],c.luz[3],.35)}
  obstaculos.push({x,z,r:7.5,off:true});CANTOS.push({tipo,x,z,nome:c.nome})}
 // tochas ao longo de estradas e trilhas
 const postas=[];for(const l of rotas){let acc=9,lado=1;for(let k=1;k<l.length;k++){const[ax,az]=l[k-1],[bx,bz]=l[k],L=Math.hypot(bx-ax,bz-az)||1;if((acc+=L)<15)continue;acc=0;lado=-lado;const x=bx-(bz-az)/L*2.9*lado,z=bz+(bx-ax)/L*2.9*lado;
   if(Math.hypot(x,z)<17||naTrilha(x,z)||!livre(x,z,.6)&&!CANTOS.some(q=>Math.hypot(q.x-x,q.z-z)<7.5)||naCidade(x,z,2)||altura(x,z)<.5||postas.some(p=>Math.hypot(p[0]-x,p[1]-z)<10))continue;postas.push([x,z]);tocha(prop(x,z,.22));chamas(x,altura(x,z)+2.4,z,2.8,0xff8820,.42)}}
 return{baus,longe,tochas:postas.length}}

// o leito das estradas: uma fita de terra batida e pedras, acompanhando o relevo
function pavimentar(scene,ladrilhos){const rotas=ESTRADAS.concat(REGIOES.map(q=>{const L=Math.hypot(q.x,q.z),l=[];for(let d=13;d<L-q.r*.6;d+=1.6)l.push(pontoTrilha(q,d));return l})),baldes=new Map(),c=new THREE.Color();
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 for(const l of rotas){const p=[];for(let k=1;k<l.length;k++){const[ax,az]=l[k-1],[bx,bz]=l[k],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/1.4));for(let i=0;i<n;i++)p.push([ax+(bx-ax)*i/n,az+(bz-az)*i/n])}p.push(l[l.length-1]);
  const borda=p.map(([x,z],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,w=1.55+Math.sin(i*.9)*.18+Math.sin(i*.31)*.2;return[-w,-.55,.55,w].map(u=>{const px=x+nx*u,pz=z+nz*u;return[px,altura(px,pz)+(Math.abs(u)>1?.025:.11),pz]})});
  for(let i=1;i<p.length;i++){const[x,z]=p[i];if(altura(x,z)<.45||naCidade(x,z,0)||Math.hypot(x,z)<13)continue;const k=Math.floor(x/70)+','+Math.floor(z/70);let b=baldes.get(k);if(!b)baldes.set(k,b={p:[],c:[],x:(Math.floor(x/70)+.5)*70,z:(Math.floor(z/70)+.5)*70});
   for(let j=0;j<3;j++){const q=[borda[i-1][j],borda[i][j],borda[i-1][j+1],borda[i-1][j+1],borda[i][j],borda[i][j+1]];for(let t=0;t<6;t+=3){c.set(j===1?[0x6e5658,0x76605c,0x665054][Math.random()*3|0]:[0x54424e,0x4c3e4c][Math.random()*2|0]);for(let v=t;v<t+3;v++){b.p.push(...q[v]);b.c.push(c.r,c.g,c.b)}}}}}
 for(const b of baldes.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.computeVertexNormals();
  // a ordem dos vértices pode virar a face para baixo
  const nm=g.attributes.normal.array,v=g.attributes.position.array;for(let i=0;i<v.length;i+=9)if(nm[i+1]<0){for(let k=0;k<3;k++){const t=v[i+3+k];v[i+3+k]=v[i+6+k];v[i+6+k]=t}}g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.userData={x:b.x,z:b.z};scene.add(m);ladrilhos.push(m)}}

// mata e pedras do anel de fora, que estava pelado
function mataDeFora(sitio,prop){const poe=(n,r,faz)=>{for(let i=0;i<n;i++){const[x,z]=sitio(NUCLEO-6,RAIO-18,1.3);if(Math.hypot(x,z)<NUCLEO-8||regiaoDe(x,z)||naTrilha(x,z,1.2))continue;const g=prop(x,z,r);faz(g);g.rotation.y=R(0,6)}};
 poe(520,.45,pinheiro);poe(210,.42,arvoreSeca);poe(150,.5,arvoreOutono);poe(60,.7,tronco);poe(90,0,cogumelos);poe(120,.6,g=>add(g,Dod(R(.35,1)),0x524e6a,0,.25,0))}
