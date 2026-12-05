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
 // cabana desabada
 g=>{const T=tabua(0x6a4c30);for(const x of[-1.5,1.5])for(const z of[-1.1,1.1])peca(g,new THREE.BoxGeometry(.18,R(1.4,2.5),.18),T,x,1,z);for(let i=0;i<11;i++)peca(g,new THREE.BoxGeometry(.25,R(1.2,2.3),.07),T,-1.4+i*.28,R(.6,1),-1.15).rotation.z=R(-.06,.06);for(let i=0;i<5;i++)peca(g,new THREE.BoxGeometry(3.4,.07,.32),tabua(0x4e3822),R(-.2,.2),2.25-i*.1,-1+i*.34).rotation.set(.3,R(-.1,.1),R(-.14,.14));return[[-1.1,-1.15],[0,-1.15],[1.1,-1.15],[-1.5,1.1],[1.5,1.1]]}];
function recheio(prop,sitio,obstaculos,scene){for(let i=0;i<76;i++){const[x,z]=sitio(SEGURO+6,RAIO-12,3.4),g=prop(x,z,0),ry=R(0,6.283),r=ADERECOS[i%ADERECOS.length](g);g.rotation.y=ry;
 const col=typeof r==='number'?[[0,0,r]]:r.map(([a,b,rr])=>[a,b,rr||.55]);for(const[a,b,raio]of col)obstaculos.push({x:x+Math.cos(ry)*a+Math.sin(ry)*b,z:z-Math.sin(ry)*a+Math.cos(ry)*b,r:raio});
 if(i%ADERECOS.length===5)aura(scene,x,altura(x,z)+2.6,z,2.4,0xffb040,.35)}}

// ---------- o que dá para usar: paletes, barris de pólvora e baús ----------
function criarObjetos(ctx){const{scene,mundo,obstaculos}=ctx,lista=[];
 const por=(tipo,i)=>{const[x,z]=mundo.sitio(SEGURO+4,RAIO-14,1.8),g=G(scene,x,altura(x,z),z),o={tipo,g,x,z,t:0,estado:0,k:0};g.rotation.y=R(0,6.283);
  if(tipo==='palete'){o.folha=G(g);palete(o.folha);for(const s of[-.8,.8])peca(g,cil(.07,.09,1.9,6),tabua(0x4a3420),s,.95,-.12);o.col={x,z,r:.3}}
  else if(tipo==='polvora'){o.corpo=G(g);barril(o.corpo,0,0,0xa82818);add(o.corpo,Ico(.09),0xffc040,0,.6,.36,glow(0xff7010,2));o.marca=aura(g,0,.65,0,1,0xff5010,.28);o.col={x,z,r:.45}}
  else{peca(g,new THREE.BoxGeometry(.95,.5,.6),tabua(0x6a4426),0,.25,0);o.tampa=G(g,0,.5,-.3);peca(o.tampa,new THREE.BoxGeometry(.99,.18,.64),tabua(0x7a5030),0,.09,.32);for(const s of[-.34,.34]){peca(g,new THREE.BoxGeometry(.08,.52,.63),ferro(0xb09050),s,.26,0);peca(o.tampa,new THREE.BoxGeometry(.08,.2,.67),ferro(0xb09050),s,.09,.32)}o.marca=aura(g,0,.65,.1,1.5,0xffd070,.35);o.col={x,z,r:.55}}
  obstaculos.push(o.col);lista.push(o)};
 for(let i=0;i<32;i++)por('palete',i);for(let i=0;i<26;i++)por('polvora',i);for(let i=0;i<20;i++)por('bau',i);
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
