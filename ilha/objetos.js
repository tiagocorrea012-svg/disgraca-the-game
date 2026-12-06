'use strict';
// Adereços da ilha: o que é só cenário (fundido no mundo) e o que o jogador usa.
const ferro=c=>MT('metal',c),tabua=c=>MT('madeira',c);
function barril(g,x=0,z=0,cor=0x7a5636){peca(g,cil(.34,.34,.92,9),cor===0x7a5636?tabua(cor):ferro(cor),x,.46,z);for(const y of[.12,.46,.8])peca(g,cil(.37,.37,.07,9),ferro(0x6a6058),x,y,z);peca(g,cil(.3,.3,.03,9),tabua(0x4a3420),x,.93,z)}
function caixote(g,x,y,z,t){const m=peca(g,new THREE.BoxGeometry(t,t,t),tabua(0x8a6a42),x,y+t/2,z);m.rotation.y=R(-.4,.4);for(const s of[-1,1]){const r=peca(m,new THREE.BoxGeometry(t*1.04,t*.12,t*1.04),tabua(0x5a3e24),0,s*t*.42,0);r.castShadow=false}peca(m,new THREE.BoxGeometry(t*1.25,t*.1,t*1.05),tabua(0x5a3e24),0,0,0).rotation.z=.78}
function palete(g){for(let i=-2;i<=2;i++)peca(g,new THREE.BoxGeometry(.2,1.7,.06),tabua(0x9a7448),i*.27,.85,0).rotation.z=R(-.025,.025);for(const y of[.2,.85,1.5])peca(g,new THREE.BoxGeometry(1.36,.15,.07),tabua(0x6a4a2a),0,y,.06)}
let _feno=null;
function matFeno(){if(_feno)return _feno;const tx=texturaCanvas(128,(g,n)=>{g.fillStyle='#d8bc68';g.fillRect(0,0,n,n);for(let i=0;i<700;i++){const x=Math.random()*n,y=Math.random()*n,v=Math.random();g.strokeStyle=v<.4?'rgba(110,80,26,.75)':v<.75?'rgba(255,236,160,.8)':'rgba(160,126,44,.8)';g.lineWidth=1+Math.random()*1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+8+Math.random()*14,y+(Math.random()-.5)*7);g.stroke()}});tx.wrapS=tx.wrapT=THREE.RepeatWrapping;return _feno=new THREE.MeshStandardMaterial({color:0xc8ac5c,map:tx,flatShading:true,roughness:1})}
function fardo(g,x,y,z,ry){const geo=new THREE.BoxGeometry(.98,.6,.66,4,3,3),p=geo.attributes.position,s=R(0,9);for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+Math.sin(a*17+b*23+c*19+s)*.035;p.setXYZ(i,a*k,b*k,c*k)}geo.computeVertexNormals();
 const o=G(g,x,y,z);o.rotation.y=ry;peca(o,geo,matFeno());for(const q of[-.24,.24])peca(o,new THREE.BoxGeometry(.045,.64,.7),MT('corda',0x6a4a2a),q,0,0);
 for(let i=0;i<8;i++){const m=peca(o,new THREE.BoxGeometry(.018,R(.12,.24),.018),MT('palha',0xd8b85c),R(-.48,.48),R(.28,.34),R(-.33,.33));m.rotation.set(R(-1,1),0,R(-1,1));m.castShadow=false}}
const ADERECOS=[
 // pilha de caixotes e barris
 g=>{caixote(g,0,0,0,.9);caixote(g,.95,0,.2,.7);caixote(g,.15,.9,0,.65);barril(g,-.95,.35);barril(g,-.8,-.5);return 1.35},
 // muro em L com janela
 g=>{const P=MT('pedra',0x7c8886);for(const[x,y,w,h]of[[-1.6,1.2,1.2,2.4],[0,.4,2,.8],[0,2.25,2,.3],[1.5,1.05,1,2.1]])peca(g,new THREE.BoxGeometry(w,h,.4),P,x,y,0);peca(g,new THREE.BoxGeometry(.4,1.7,2),P,-2,.85,1.2);for(let i=0;i<7;i++)peca(g,new THREE.BoxGeometry(R(.2,.45),R(.15,.25),R(.2,.4)),P,R(-2,2),.1,R(.4,1.4)).rotation.set(R(0,3),R(0,3),0);return[[-1.6,0],[0,0],[1.4,0],[-2,1.4]]},
 // fardos de feno e cerca quebrada
 g=>{for(const[x,y,z,ry]of[[0,.3,0,.08],[1.05,.3,.12,-.12],[.52,.9,.05,.04]])fardo(g,x,y,z,ry);for(let i=0;i<6;i++){const m=peca(g,new THREE.BoxGeometry(.12,R(.7,1.2),.1),tabua(0x6a5034),-1.4-i*.55,.45,R(-.15,.15));m.rotation.z=R(-.25,.25)}peca(g,new THREE.BoxGeometry(2.8,.09,.06),tabua(0x5a4028),-2.7,.65,.1).rotation.z=.04;return .95},
 // caminhonete velha enferrujada, no tamanho do sobrevivente
 g=>{const F=ferro(0x8a4a34),F2=ferro(0x5c3226),V=M(0x0c141a),P=M(0x121212),A=ferro(0x6a6058),cx=(w,h,d,m,x,y,z=0)=>peca(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  cx(5.5,.34,1.9,F2,-.1,.74);
  cx(1.5,.72,2.12,F,1.85,1.22);cx(1.4,.1,1.5,F2,1.85,1.62);cx(.12,.5,1.5,P,2.64,1.2);for(let i=-3;i<=3;i++)cx(.05,.42,.06,A,2.72,1.2,i*.2);
  cx(1.85,.8,2.3,F,.17,1.3);cx(1.6,.74,2.2,F,.1,2.05);cx(1.15,.5,2.24,V,.12,2.07);cx(.06,.5,1.9,V,.9,2.07);cx(.06,.4,1.6,V,-.71,2.1);cx(1.78,.13,2.34,F2,.08,2.48);cx(.08,.76,2.26,F,.1,2.05);
  for(const z of[-1.17,1.17]){cx(.3,.07,.04,A,.45,1.5,z);cx(.1,.2,.28,P,.98,1.95,z*1.1)}
  cx(2.35,.14,2.1,F2,-1.95,1);for(const z of[-1.07,1.07]){cx(2.35,.62,.14,F,-1.95,1.36,z);cx(2.42,.08,.2,F2,-1.95,1.7,z)}cx(.14,.62,2.2,F,-3.1,1.36);cx(.14,.62,2.2,F,-.82,1.36);
  caixote(g,-1.6,1.06,.3,.62);barril(G(g,-2.5,1.06,-.45));
  for(const x of[1.8,-2.1])for(const z of[-1.14,1.14]){cx(1.35,.17,.52,F2,x,1.2,z);for(const s of[-1,1])cx(.42,.15,.5,F2,x+s*.74,1.04,z).rotation.z=-s*.75;
   if(x>0&&z>0){cx(.5,.62,.4,tabua(0x5a4028),x,.31,z*.82);continue}peca(g,cil(.56,.56,.4,12),P,x,.56,z).rotation.x=1.5708;peca(g,cil(.26,.26,.44,8),A,x,.56,z).rotation.x=1.5708;peca(g,cil(.09,.09,.48,6),F2,x,.56,z).rotation.x=1.5708}
  cx(.2,.22,2.36,A,2.78,.76);cx(.2,.22,2.36,A,-3.24,.76);
  add(g,Box(.07,.22,.3),0xffd080,2.66,1.28,-.78,glow(0xffa030,2));cx(.07,.22,.3,V,2.66,1.28,.78);for(const z of[-.9,.9])add(g,Box(.05,.16,.18),0xa01818,-3.2,1.4,z,glow(0x801010,1.2));
  g.rotation.z=.045;return[[-2.3,0,1.2],[-.4,0,1.35],[1.7,0,1.25]]},
 // gancho
 g=>{const F=ferro(0x6a4a40);peca(g,cil(.07,.1,2.9,6),F,0,1.45,0);peca(g,new THREE.BoxGeometry(.95,.1,.1),F,.42,2.85,0);peca(g,cil(.015,.015,.5,4),F,.82,2.58,0);const h=peca(g,new THREE.TorusGeometry(.13,.028,5,9,4.3),F,.82,2.2,0);h.rotation.z=2.4;for(let i=0;i<5;i++)peca(g,new THREE.BoxGeometry(R(.15,.35),.1,R(.15,.3)),MT('pedra',0x5c6462),R(-.4,.4),.06,R(-.4,.4));add(g,Box(.16,.02,.16),0xff3030,0,.14,.35,glow(0xc01010,1.6));return .3},
 // gerador parado
 g=>{const F=ferro(0x5c6a52);peca(g,new THREE.BoxGeometry(1.3,.8,.8),F,0,.5,0);peca(g,new THREE.BoxGeometry(.5,.35,.6),ferro(0x4a4640),-.3,1.07,0);for(const x of[.15,.38,.55])peca(g,cil(.07,.07,.5,6),ferro(0x8a8478),x,1.1,0);peca(g,cil(.03,.03,1.7,5),F,.6,1.7,-.3);add(g,Ico(.1),0xffe0a0,.6,2.6,-.3,glow(0xffb040,2.2));return .85},
 // acampamento abandonado: fogueira apagando, troncos, barraca rasgada e panela
 g=>{const P=MT('pedra',0x6a6678),T=tabua(0x5a3e28),L=MT('lona',0x6a4a5a);for(let i=0;i<9;i++){const a=i/9*6.283;peca(g,new THREE.DodecahedronGeometry(.13,0),P,Math.cos(a)*.5,.08,Math.sin(a)*.5)}
  for(let i=0;i<4;i++){const m=peca(g,cil(.06,.07,.72,6),tabua(0x2a1c14),0,.16,0);m.rotation.set(1.25,i*.79,0)}add(g,Ico(.14),0xff7a20,0,.12,0,glow(0xff4a08,2.4));for(let i=0;i<5;i++)add(g,Ico(.025),0xffa040,R(-.25,.25),R(.16,.4),R(-.25,.25),glow(0xff6010,2.6));
  for(const s of[-1,1]){const m=peca(g,cil(.15,.17,1.15,7),T,s*1.15,.17,.15);m.rotation.set(1.5708,0,0);for(const e of[-1,1])peca(g,cil(.12,.12,.02,7),tabua(0x9a7448),s*1.15,.17,.15+e*.58).rotation.x=1.5708}
  for(const s of[-1,1]){const m=peca(g,new THREE.BoxGeometry(.06,1.35,1.5),L,s*.42,.55,-1.75);m.rotation.z=s*.72}peca(g,cil(.035,.035,1.7,5),T,0,1.06,-1.75).rotation.x=1.5708;for(const z of[-1,-2.5])peca(g,cil(.03,.04,1.1,5),T,0,.53,z);peca(g,new THREE.BoxGeometry(.5,.08,1.1),MT('lona',0x3a4a5a),0,.05,-1.75);
  for(const s of[-1,1])peca(g,cil(.025,.035,1,5),T,s*.62,.48,0).rotation.z=s*.12;peca(g,cil(.02,.02,1.35,5),T,0,.95,0).rotation.z=1.5708;peca(g,cil(.17,.12,.22,9),ferro(0x2c2a30),0,.66,0);
  return[[0,0,.6],[-1.15,.15,.35],[1.15,.15,.35],[0,-1.75,.85]]},
 // poço de pedra com telhadinho, balde e corda
 g=>{const P=MT('pedra',0x6c6886),T=tabua(0x4e3624);for(let k=0;k<3;k++)for(let i=0;i<11;i++){const a=(i+k*.5)/11*6.283,m=peca(g,new THREE.BoxGeometry(.42,.24,.22),k%2?P:MT('pedra',0x585470),Math.sin(a)*.72,.13+k*.25,Math.cos(a)*.72);m.rotation.y=a}
  peca(g,cil(.62,.62,.04,12),M(0x05040a),0,.46,0);for(const s of[-1,1])peca(g,new THREE.BoxGeometry(.14,2.1,.14),T,s*.82,1.05,0);peca(g,cil(.06,.06,1.75,6),T,0,1.78,0).rotation.z=1.5708;
  for(const s of[-1,1]){const m=peca(g,new THREE.BoxGeometry(2,.07,.78),tabua(0x3a2434),0,2.22,s*.32);m.rotation.x=s*.62}peca(g,cil(.012,.012,.8,4),MT('corda',0x8a7048),.2,1.36,0);peca(g,cil(.16,.12,.24,8),T,.2,.86,0);peca(g,cil(.165,.165,.04,8),ferro(0x5a5460),.2,.95,0);return .95},
 // carroça tombada com a carga espalhada
 g=>{const T=tabua(0x6a4a30),F=ferro(0x3c3640),c=G(g,0,.62,0);c.rotation.z=.42;peca(c,new THREE.BoxGeometry(2.1,.1,1.15),T,0,0,0);for(const z of[-.58,.58])for(const y of[.18,.4])peca(c,new THREE.BoxGeometry(2.1,.14,.07),tabua(0x543822),0,y,z);peca(c,new THREE.BoxGeometry(.07,.5,1.15),T,-1.05,.28,0);
  const roda=(p,x,y,z,deitada)=>{const r=G(p,x,y,z);if(deitada)r.rotation.x=1.5708;peca(r,new THREE.TorusGeometry(.48,.05,5,14),F);for(let i=0;i<4;i++)peca(r,new THREE.BoxGeometry(.055,.9,.05),T).rotation.z=i*.785;peca(r,cil(.09,.09,.14,8),F).rotation.x=1.5708};
  roda(c,.45,-.12,.68);roda(g,-1.3,.09,1.35,true);for(const z of[-.3,.3])peca(c,new THREE.BoxGeometry(1.25,.08,.08),T,1.62,-.04,z);caixote(g,1.5,0,-.95,.55);caixote(g,1.05,0,1.2,.4);for(let i=0;i<4;i++)peca(g,new THREE.DodecahedronGeometry(.16,0),MT('abobora',0xd86a18),R(1.2,2.2),.13,R(-.4,.8));return[[0,0,1.15],[1.5,-.95,.45]]},
 // covas recentes com velas e uma pá fincada
 g=>{const P=MT('pedra',0x78748e),Tr=MT('terra',0x3a2a34);for(let i=0;i<3;i++){const x=(i-1)*1.2,l=G(g,x,0,-.75);l.rotation.z=R(-.13,.13);peca(l,new THREE.BoxGeometry(.55,.7,.14),P,0,.35,0);const t=peca(l,cil(.275,.275,.14,12),P,0,.7,0);t.rotation.x=1.5708;peca(l,new THREE.BoxGeometry(.26,.05,.02),MT('pedra',0x3a3650),0,.66,.08);peca(l,new THREE.BoxGeometry(.05,.3,.02),MT('pedra',0x3a3650),0,.62,.08);
   const m=peca(g,new THREE.SphereGeometry(.5,9,6),Tr,x,0,.25);m.scale.set(.75,.32,1.35);for(let v=0;v<2;v++){const vx=x+R(-.25,.25),h=R(.1,.24);peca(g,cil(.035,.04,h,6),M(0xd8d0b8),vx,h/2,-.48);add(g,Cone(.025,.07,5),0xffc46a,vx,h+.04,-.48,glow(0xff9a2a,2.6))}}
  const pa=G(g,1.75,0,.5);pa.rotation.z=-.22;peca(pa,cil(.03,.03,1.1,6),tabua(0x6a4a2a),0,.75,0);peca(pa,new THREE.BoxGeometry(.24,.32,.04),ferro(0x5a5660),0,.1,0);peca(pa,new THREE.BoxGeometry(.2,.05,.05),tabua(0x4a3220),0,1.32,0);return[[-1.2,-.75,.4],[0,-.75,.4],[1.2,-.75,.4]]},
 // mesa com computador velho ainda ligado: alguém ficou tempo demais aqui
 g=>{const T=tabua(0x5a3c28),B=MT('plastico',0x8a8470);peca(g,new THREE.BoxGeometry(1.5,.08,.75),T,0,.76,0);for(const x of[-.68,.68])for(const z of[-.3,.3])peca(g,new THREE.BoxGeometry(.08,.74,.08),T,x,.37,z);
  peca(g,new THREE.BoxGeometry(.66,.52,.45),B,0,1.1,-.1);peca(g,new THREE.BoxGeometry(.52,.39,.02),M(0x06100c),0,1.12,.135);add(g,Box(.46,.33,.01),0x70e0b0,0,1.12,.148,glow(0x20a070,1.5));peca(g,new THREE.BoxGeometry(.6,.045,.22),B,0,.825,.24);for(let i=0;i<8;i++)peca(g,new THREE.BoxGeometry(.05,.02,.16),M(0x2a2830),-.23+i*.066,.855,.24);peca(g,new THREE.BoxGeometry(.09,.04,.13),B,.45,.82,.25);
  peca(g,cil(.055,.05,.12,8),MT('louca',0x8a3030),-.55,.86,.12);const c=G(g,.15,0,.95);c.rotation.y=2.5;peca(c,new THREE.BoxGeometry(.5,.07,.48),T,0,.46,0);peca(c,new THREE.BoxGeometry(.5,.65,.07),T,0,.8,-.22);for(const x of[-.2,.2])for(const z of[-.19,.19])peca(c,new THREE.BoxGeometry(.06,.45,.06),T,x,.23,z);return[[0,0,.8],[.15,.95,.3]]},
 // cabana desabada
 g=>{const T=tabua(0x6a4c30);for(const x of[-1.5,1.5])for(const z of[-1.1,1.1])peca(g,new THREE.BoxGeometry(.18,R(1.4,2.5),.18),T,x,1,z);for(let i=0;i<11;i++)peca(g,new THREE.BoxGeometry(.25,R(1.2,2.3),.07),T,-1.4+i*.28,R(.6,1),-1.15).rotation.z=R(-.06,.06);for(let i=0;i<5;i++)peca(g,new THREE.BoxGeometry(3.4,.07,.32),tabua(0x4e3822),R(-.2,.2),2.25-i*.1,-1+i*.34).rotation.set(.3,R(-.1,.1),R(-.14,.14));return[[-1.1,-1.15],[0,-1.15],[1.1,-1.15],[-1.5,1.1],[1.5,1.1]]}];
function recheio(prop,sitio,obstaculos,scene){for(let i=0;i<76;i++){const[x,z]=sitio(SEGURO+6,NUCLEO-12,3.4),g=prop(x,z,0),ry=R(0,6.283),r=ADERECOS[i%ADERECOS.length](g);g.rotation.y=ry;
 const col=typeof r==='number'?[[0,0,r]]:r.map(([a,b,rr])=>[a,b,rr||.55]);for(const[a,b,raio]of col)obstaculos.push({x:x+Math.cos(ry)*a+Math.sin(ry)*b,z:z-Math.sin(ry)*a+Math.cos(ry)*b,r:raio});
 if(i%ADERECOS.length===5)aura(scene,x,altura(x,z)+2.6,z,2.4,0xffb040,.35)}}

// baú com tampa abaulada, cintas de ferro, fechadura e o que brilha dentro; o amaldiçoado leva correntes e caveira
function bauModelo(g,maldito){const mad=tabua(maldito?0x2e1834:0x6a4426),mad2=tabua(maldito?0x46224e:0x7a5030),fer=ferro(maldito?0x5c4a72:0x4a4450),ouro=ferro(maldito?0x9a50c8:0xc8a050),cx=(p,w,h,d,m,x,y,z)=>peca(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const arco=(p,r,larg,m,x)=>{const a=peca(p,new THREE.CylinderGeometry(r,r,larg,12,1,false,0,Math.PI),m,x,0,.31);a.rotation.z=Math.PI/2;a.scale.x=.72;return a};
 // caixa oca: fundo e quatro paredes de tábuas
 cx(g,.95,.08,.6,mad,0,.1,0);for(const z of[-.275,.275])for(let i=0;i<3;i++)cx(g,.95,.128,.06,i%2?mad2:mad,0,.2+i*.136,z);for(const x of[-.445,.445])cx(g,.06,.4,.5,mad,x,.34,0);
 for(const x of[-.46,.46])for(const z of[-.29,.29]){cx(g,.09,.46,.09,fer,x,.33,z);cx(g,.13,.09,.13,fer,x,.045,z)}
 for(const x of[-.27,.27]){cx(g,.075,.43,.63,fer,x,.32,0);for(const y of[.19,.33,.47])peca(g,new THREE.IcosahedronGeometry(.019,0),ouro,x,y,.325)}
 cx(g,1,.055,.65,fer,0,.51,0).visible=false;for(const z of[-.3,.3])cx(g,1,.05,.07,fer,0,.52,z);for(const x of[-.475,.475])cx(g,.07,.05,.66,fer,x,.52,0);
 for(const x of[-.5,.5]){const a=peca(g,new THREE.TorusGeometry(.08,.016,5,10,Math.PI),ouro,x,.34,0);a.rotation.set(Math.PI,Math.PI/2,0)}
 cx(g,.17,.19,.04,ouro,0,.42,.32);cx(g,.035,.07,.015,M(0x0a060c),0,.4,.345);
 for(let i=0;i<14;i++){const m=peca(g,new THREE.CylinderGeometry(.05,.05,.018,8),ouro,R(-.33,.33),.17+R(0,.12),R(-.17,.17));m.rotation.set(R(-.6,.6),R(0,3),R(-.6,.6))}
 add(g,Ico(.08),maldito?0xd060ff:0xffd060,0,.26,0,glow(maldito?0xb020ff:0xffa020,2.2));
 const tampa=G(g,0,.54,-.31);cx(tampa,.96,.045,.63,mad,0,.012,.31);cx(tampa,.86,.012,.52,mad2,0,-.016,.31);for(const x of[-.27,.27])cx(tampa,.075,.014,.6,fer,x,-.022,.31);arco(tampa,.31,.95,mad2,0);for(const x of[-.27,.27])arco(tampa,.322,.08,fer,x);for(const x of[-.465,.465])arco(tampa,.325,.05,fer,x);
 for(const[y,z]of[[.075,.585],[.19,.46],[.222,.31],[.19,.16],[.075,.035]])cx(tampa,.93,.012,.014,fer,0,y,z);cx(tampa,.11,.1,.05,ouro,0,.025,.625);
 if(maldito){for(const s of[-1,1])for(let i=0;i<9;i++){const e=peca(g,new THREE.TorusGeometry(.045,.012,4,8),fer,-.4+i*.1,.31+s*(i-4)*.045,.335);e.rotation.y=i%2?1.2:0}
  const c=G(tampa,0,.27,.31);add(c,Ico(.11),0xd8d0c0,0,0,0);add(c,Box(.1,.06,.08),0xbdb4a4,0,-.08,.04);for(const s of[-1,1])add(c,Ico(.024),0xe060ff,s*.04,.005,.095,glow(0xc020ff,3));for(const s of[-1,1]){const h=add(tampa,Cone(.045,.2,5),0x2a1c30,s*.4,.25,.31);h.rotation.z=-s*.7}}
 return tampa}

// ---------- o que dá para usar: paletes, barris de pólvora e baús ----------
function criarObjetos(ctx){const{scene,mundo,obstaculos}=ctx,lista=[];
 const por=(tipo,i,em)=>{const[x,z]=em||mundo.sitio(SEGURO+4,NUCLEO-14,1.8),g=G(scene,x,altura(x,z),z),o={tipo,g,x,z,t:0,estado:0,k:0};g.rotation.y=R(0,6.283);
  if(tipo==='palete'){o.folha=G(g);palete(o.folha);for(const s of[-.8,.8])peca(g,cil(.07,.09,1.9,6),tabua(0x4a3420),s,.95,-.12);o.col={x,z,r:.3}}
  else if(tipo==='polvora'){o.corpo=G(g);barril(o.corpo,0,0,0xa82818);add(o.corpo,Ico(.09),0xffc040,0,.6,.36,glow(0xff7010,2));o.marca=aura(g,0,.65,0,1,0xff5010,.28);o.col={x,z,r:.45}}
  else{o.tampa=bauModelo(g);o.marca=aura(g,0,.65,.1,1.5,0xffd070,.35);o.col={x,z,r:.55}}
  obstaculos.push(o.col);lista.push(o)};
 for(let i=0;i<32;i++)por('palete',i);for(let i=0;i<26;i++)por('polvora',i);mundo.baus.forEach((em,i)=>por('bau',i,em));
 for(const q of REGIOES){por('bau',0,[q.x+3.2,q.z+1.4]);por('bau',1,[q.x-2.6,q.z-3])}
 const d=(o,p)=>Math.hypot(o.x-p.x,o.z-p.z);
 const perto=p=>lista.find(o=>o.estado===0&&o.tipo!=='polvora'&&d(o,p)<1.8);
 const dica=p=>{const o=perto(p);return o?'<kbd>E</kbd> '+(o.tipo==='palete'?'Derrubar o palete':'Abrir o baú'):''};
 function usar(p){const o=perto(p);if(!o)return false;o.estado=1;
  if(o.tipo==='palete'){o.t=40;som.tocar('pesado');o.col.r=0;let n=0;for(const e of ctx.selvagens)if(d(o,e.h.position)<2.6){e.tonto=2.8;ctx.provocar(e);n++}ctx.onda(o,0xd0b080,2.4,.6);if(n)ctx.aviso('Palete derrubado · criatura atordoada',2)}
  else{som.tocar('pegar');o.col.r=.55;ctx.premio(o)}return true}
 function explodir(o){if(o.estado)return;o.estado=1;o.t=70;o.col.r=0;o.corpo.visible=o.marca.visible=false;ctx.explosao(o);
  for(const q of lista)if(q.tipo==='polvora'&&!q.estado&&d(q,o)<3.5)setTimeout(()=>explodir(q),180)}
 const atingir=(p,raio)=>{for(const o of lista)if(o.tipo==='polvora'&&!o.estado&&d(o,p)<raio)explodir(o)};
 function atualizar(dt,t,hp){for(const o of lista){o.g.visible=d(o,hp)<34;const alvo=o.estado?1:0;o.k+=(alvo-o.k)*Math.min(1,dt*(o.tipo==='palete'?9:4));
   if(o.tipo==='palete'){o.folha.rotation.x=o.k*1.45;o.folha.position.y=o.k*.1}else if(o.tipo==='bau'){o.tampa.rotation.x=-o.k*1.9;o.marca.material.opacity=.35*(1-o.k)*(1+Math.sin(t*3+o.x)*.3)}else o.marca.material.opacity=.24+Math.sin(t*4+o.x)*.08;
   if(o.estado&&o.tipo!=='bau'&&(o.t-=dt)<=0&&d(o,hp)>14){o.estado=0;if(o.tipo==='polvora'){o.corpo.visible=o.marca.visible=true;o.col.r=.45}else o.col.r=.3}}}
 return{atualizar,usar,dica,atingir,lista}}
