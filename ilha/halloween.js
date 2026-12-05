'use strict';
// Kit cartoon de terror, todo em código: cores chapadas, facetas e brilhos. Usa peca() e cil() de cenario.js.
const _lisos=new Map(),_luzes=new Map();
function F(c){let m=_lisos.get(c);if(!m)_lisos.set(c,m=new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.95}));return m}
function E(c,i=1.5){const k=c+'|'+i;let m=_luzes.get(k);if(!m)_luzes.set(k,m=new THREE.MeshStandardMaterial({color:0x000000,emissive:c,emissiveIntensity:Math.min(1.12,.35+i*.4),roughness:1,flatShading:true,side:THREE.DoubleSide}));return m}
const caixa=(g,w,h,d,c,x=0,y=0,z=0)=>peca(g,new THREE.BoxGeometry(w,h,d),F(c),x,y,z);
const tubo=(g,rt,rb,h,s,c,x=0,y=0,z=0)=>peca(g,cil(rt,rb,h,s),F(c),x,y,z);
const bola=(g,r,c,x,y,z,d=0)=>peca(g,new THREE.IcosahedronGeometry(r,d),F(c),x,y,z);
const girar=(m,x=0,y=0,z=0)=>(m.rotation.set(x,y,z),m);
const um=l=>l[Math.random()*l.length|0];
// forma plana (triângulo, boca, folha) a partir de pontos
function plano(g,pts,mat,x=0,y=0,z=0){const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const m=peca(g,new THREE.ShapeGeometry(s),mat,x,y,z);m.castShadow=false;return m}
// trecho de cilindro ligando dois pontos
const _cima=new THREE.Vector3(0,1,0);
function vara(g,a,b,r0,r1,c,s=5){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),m=tubo(g,r1,r0,d.length(),s,c);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(_cima,d.normalize());return m}

// ---------- árvores ----------
const CASCAS=[0x5c4038,0x4a3630,0x6a4a3c];
function troncoTorto(g,c,H,r){let p=[0,0,0];const nos=[p];for(let i=1;i<=3;i++){const q=[p[0]+R(-.28,.28),H*i/3,p[2]+R(-.28,.28)];vara(g,p,q,r*(1-(i-1)*.24),r*(1-i*.24),c,6);p=q;nos.push(q)}
 for(let i=0;i<4;i++){const a=i*1.57+R(-.4,.4);vara(g,[Math.cos(a)*r*2.6,-.05,Math.sin(a)*r*2.6],[0,.65,0],r*.18,r*.55,c,4)}return nos}
function galhos(g,c,nos,r,n){const pontas=[];for(let i=0;i<n;i++){const o=nos[1+(i%(nos.length-1))],a=i*2.4+R(-.4,.4),L=R(.8,1.5),m=[o[0]+Math.cos(a)*L*.6,o[1]+R(.2,.6),o[2]+Math.sin(a)*L*.6],f=[m[0]+Math.cos(a+R(-.6,.6))*L*.5,m[1]+R(.25,.8),m[2]+Math.sin(a+R(-.6,.6))*L*.5];
  vara(g,o,m,r*.42,r*.24,c);vara(g,m,f,r*.24,.015,c,4);if(i%2)vara(g,m,[m[0]+R(-.4,.4),m[1]+R(.35,.7),m[2]+R(-.4,.4)],r*.16,.01,c,3);pontas.push(f)}return pontas}
function arvoreSeca(g){const c=um(CASCAS),r=R(.2,.34),nos=troncoTorto(g,c,R(2.8,4.4),r);galhos(g,c,nos,r,6);vara(g,nos[3],[nos[3][0]+R(-.5,.5),nos[3][1]+R(.8,1.4),nos[3][2]+R(-.5,.5)],r*.28,.01,c,4)}
function arvoreOutono(g){const c=um(CASCAS),r=R(.26,.38),nos=troncoTorto(g,c,R(2.6,3.4),r),pontas=galhos(g,c,nos,r,5);pontas.push([nos[3][0],nos[3][1]+.45,nos[3][2]]);
 const tons=um([[0xd8742c,0xb85a26,0xe89a38],[0xa83a30,0x8a2c34,0xc8502e],[0xd8a030,0xb87a28,0xe8b848]]);
 for(const p of pontas)for(let k=0;k<2;k++){const f=peca(g,tufo(),folhas(tons[(k+(Math.random()*2|0))%3]),p[0]+R(-.35,.35),p[1]+k*.3,p[2]+R(-.35,.35));f.scale.setScalar(k?R(.45,.6):R(.6,.82));f.scale.y*=.8;f.rotation.y=R(0,6)}
 tubo(g,.15,.15,.05,7,0x2a1a18,0,1.35,r*.8).rotation.x=1.57}
// tufo de folhas pontudas dispostas numa cúpula
const _tufos=[],_folhagem=new Map();
function tufo(){if(_tufos.length<4){const p=[],d=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),m=new THREE.Vector3();for(let i=0;i<26;i++){d.set(R(-1,1),R(-.35,1),R(-1,1)).normalize();a.set(R(-1,1),R(-.5,.5),R(-1,1)).cross(d).normalize();b.crossVectors(d,a);const c=d.clone().multiplyScalar(R(.55,.85)),L=R(.38,.55),W=L*.42,P=(u,v,w=0)=>m.copy(c).addScaledVector(a,u).addScaledVector(b,v).addScaledVector(d,w).toArray();
  const t=[P(-L,0,-.08),P(0,W),P(L,0,.16),P(0,-W),P(0,0,.11)];for(const[i0,i1]of[[0,1],[1,2],[2,3],[3,0]])p.push(...t[4],...t[i0],...t[i1])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();_tufos.push(g);return g.clone()}return um(_tufos).clone()}
function folhas(c){let m=_folhagem.get(c);if(!m)_folhagem.set(c,m=new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:1,side:THREE.DoubleSide}));return m}
// pinheiro em saias pontudas, uma sobre a outra
function saia(raio,h,n=8){const p=[],topo=[0,h,0],aro=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*6.283,q=i%2?raio*R(.5,.66):raio*R(.9,1.12);aro.push([Math.cos(a)*q,i%2?h*.2:R(-.1,.05),Math.sin(a)*q])}
 for(let i=0;i<aro.length;i++){const a=aro[i],b=aro[(i+1)%aro.length];p.push(...topo,...b,...a,0,h*.22,0,...a,...b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();return g}
function pinheiro(g){const H=R(7,10.5),c=um([0x545224,0x6c5222,0x3a4024,0x7a4c20]),n=5;tubo(g,.08,R(.22,.32),H*.7,6,0x4e3428,0,H*.38,0);
 for(let i=0;i<n;i++){const k=i/n,m=peca(g,saia((1-k)*R(1.5,1.9)+.45,(H-3.1)/n*1.75),F(c),R(-.08,.08),3+k*(H-3.5),R(-.08,.08));m.rotation.set(R(-.07,.07),R(0,6),R(-.07,.07))}}
// ---------- madeira de verdade: casca riscada por fora, anéis no corte ----------
let _texCasca=null,_texCorte=null;const _madeiras=new Map();
function texCasca(){if(_texCasca)return _texCasca;_texCasca=texturaCanvas(128,(g,n)=>{g.fillStyle='#b9aca2';g.fillRect(0,0,n,n);
 for(let i=0;i<90;i++){const x=Math.random()*n,w=1+Math.random()*4,v=Math.random();g.strokeStyle=v<.55?'rgba(38,24,18,.75)':v<.8?'rgba(70,48,36,.6)':'rgba(255,240,222,.5)';g.lineWidth=w;g.beginPath();let px=x;g.moveTo(px,-4);for(let y=0;y<=n+8;y+=12){px+=(Math.random()-.5)*7;g.lineTo(px,y)}g.stroke()}
 for(let i=0;i<26;i++){g.fillStyle='rgba(30,18,14,.8)';g.fillRect(Math.random()*n,Math.random()*n,3+Math.random()*9,1.5+Math.random()*2.5)}
 for(let i=0;i<5;i++){const x=Math.random()*n,y=Math.random()*n;g.strokeStyle='rgba(34,20,14,.85)';for(let k=3;k>0;k--){g.lineWidth=2;g.beginPath();g.ellipse(x,y,k*2.4,k*3.6,0,0,6.3);g.stroke()}}});
 _texCasca.wrapS=_texCasca.wrapT=THREE.RepeatWrapping;return _texCasca}
function texCorte(){if(_texCorte)return _texCorte;_texCorte=texturaCanvas(128,(g,n)=>{const c=n/2;g.fillStyle='#4a342a';g.fillRect(0,0,n,n);g.fillStyle='#f0d2a4';g.beginPath();g.arc(c,c,c*.84,0,6.3);g.fill();
 for(let r=c*.76;r>3;r-=5+Math.random()*3){g.strokeStyle='rgba(128,80,44,'+(.45+Math.random()*.4)+')';g.lineWidth=1.4+Math.random()*1.8;g.beginPath();for(let a=0;a<=6.4;a+=.2){const q=r+Math.sin(a*3+r)*1.6,x=c+Math.cos(a)*q+3,y=c+Math.sin(a)*q-2;a?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 g.fillStyle='#6a4028';g.beginPath();g.arc(c+3,c-2,4,0,6.3);g.fill();
 for(let i=0;i<4;i++){const a=Math.random()*6.3;g.strokeStyle='rgba(60,34,20,.85)';g.lineWidth=2;g.beginPath();g.moveTo(c+3,c-2);g.lineTo(c+Math.cos(a)*c*(.4+Math.random()*.4),c+Math.sin(a)*c*(.4+Math.random()*.4));g.stroke()}});return _texCorte}
function matMadeira(corte,cor){const k=(corte?'t':'c')+cor;let m=_madeiras.get(k);if(!m)_madeiras.set(k,m=new THREE.MeshStandardMaterial({color:cor,map:corte?texCorte():texCasca(),flatShading:true,roughness:1}));return m}
// tora deitada ao longo do eixo z, torta e cheia de calombos
function tora(g,r,L,cor,x,y,z){const geo=new THREE.CylinderGeometry(r*.93,r,L,11,3,true),p=geo.attributes.position,calombo=Array.from({length:12},()=>R(.9,1.1));
 for(let i=0;i<p.count;i++){const px=p.getX(i),pz=p.getZ(i),a=Math.round((Math.atan2(pz,px)+Math.PI)/6.2832*11)%11,k=calombo[a]*(1+Math.sin(p.getY(i)*7+a)*.025);p.setX(i,px*k);p.setZ(i,pz*k)}
 const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*L*1.1);geo.computeVertexNormals();
 const o=G(g,x,y,z);o.rotation.x=1.5708;peca(o,geo,matMadeira(false,cor),0,0,0);
 for(const s of[-1,1]){const d=peca(o,new THREE.CircleGeometry(r*(s>0?.93:1)*1.01,11),matMadeira(true,0xe8cca4),0,s*L/2,0);d.rotation.x=-s*1.5708;d.rotation.z=R(0,6)}
 return o}
function tronco(g){const c=um(CASCAS),L=R(2,3.4),r=R(.26,.38),o=G(g,0,r*.82,0);o.rotation.y=1.5708;tora(o,r,L,0x96705a,0,0,0);for(let i=0;i<3;i++){const x=R(-L/3,L/3);vara(g,[x,r*1.4,0],[x+R(-.3,.3),r*1.4+R(.25,.5),R(-.3,.3)],.09,.015,c,5)}}
function cogumelos(g){const brilha=Math.random()<.3,c=brilha?um([0x39e0a0,0xa870ff]):um([0xc83a2c,0xb87440]);for(let i=0;i<4;i++){const x=R(-.4,.4),z=R(-.4,.4),h=R(.12,.34);tubo(g,h*.13,h*.18,h,5,0xe8dcc0,x,h/2,z);peca(g,new THREE.SphereGeometry(h*.52,7,3,0,6.283,0,1.5),brilha?E(c,1.3):F(c),x,h*.9,z).scale.y=.75;
  if(!brilha&&c===0xc83a2c)for(let k=0;k<3;k++)bola(g,h*.07,0xf4ecd8,x+Math.cos(k*2.1)*h*.3,h*1.17,z+Math.sin(k*2.1)*h*.3)}}

// ---------- abóboras, velas, ossos ----------
function abobora(g,x,y,z,r,rosto){const o=G(g,x,y,z),alta=Math.random()<.25?1.15:.78,c=um([0xe0701c,0xd86018,0xee861e]);
 const m=peca(o,new THREE.SphereGeometry(r,9,5),F(c),0,r*alta,0);m.scale.y=alta;
 vara(o,[0,r*alta*1.9,0],[R(-.06,.06),r*alta*1.9+r*.42,R(-.04,.04)],r*.15,r*.08,0x7a8a34);
 if(rosto){const L=E(0xffb830,1.9),f=G(o,0,r*alta,r*.99),s=r;for(const k of[-1,1])plano(f,[[k*s*.5,s*.08],[k*s*.14,s*.08],[k*s*.32,s*.34]],L,0,0,-s*.06);
  plano(f,[[-s*.55,-s*.12],[-s*.3,-s*.22],[-s*.15,-s*.14],[0,-s*.26],[s*.15,-s*.14],[s*.3,-s*.22],[s*.55,-s*.12],[s*.3,-s*.42],[0,-s*.48],[-s*.3,-s*.42]],L,0,0,-s*.02)}return o}
function vela(g,x,y,z,h=.3){tubo(g,.05,.065,h,6,0xe8d8b0,x,y+h/2,z);tubo(g,.085,.1,.03,6,0xe8d8b0,x,y+.015,z);peca(g,new THREE.ConeGeometry(.035,.13,5),E(0xffa828,2.4),x,y+h+.07,z)}
function caveira(g,x,y,z,s=1){const o=G(g,x,y,z);o.scale.setScalar(s);bola(o,.17,0xe4dac4,0,.2,0);caixa(o,.15,.09,.14,0xe4dac4,0,.06,.05);for(const k of[-1,1])bola(o,.045,0x140c10,k*.062,.2,.145);bola(o,.022,0x140c10,0,.13,.155);for(const k of[-.04,0,.04])caixa(o,.012,.05,.01,0x140c10,k,.07,.121);o.rotation.y=R(-.6,.6);return o}
function osso(g,x,z,a){const o=G(g,x,.05,z);o.rotation.y=a;girar(tubo(o,.028,.028,.44,5,0xe0d6c0),0,0,1.5708);for(const s of[-1,1])for(const k of[-1,1])bola(o,.046,0xe0d6c0,s*.23,0,k*.035);return o}
function ossada(g){caveira(g,R(-.2,.2),0,R(-.2,.2));for(let i=0;i<5;i++)osso(g,R(-.7,.7),R(-.6,.6),R(0,3))}
function aboboras(g){const n=3+(Math.random()*4|0);for(let i=0;i<n;i++)abobora(g,R(-.9,.9),0,R(-.9,.9),R(.17,.36),i%2===0).rotation.y=R(-.8,.8);for(let i=0;i<4;i++)vara(g,[R(-1,1),.03,R(-1,1)],[R(-1,1),.06,R(-1,1)],.025,.015,0x5a7030,3)}

// ---------- cemitério ----------
const PEDRAS=[0x8c7e72,0x766860,0x9c8c7c];
// cada peça segue o relevo: altura e inclinação medidas no ponto exato onde ela está
function noChao(g,o,mx,mz){g.updateMatrixWorld(true);const x=o.position.x,z=o.position.z,h=(a,b)=>{const v=g.localToWorld(new THREE.Vector3(x+a,0,z+b));return altura(v.x,v.z)},meio=h(0,0),base=g.localToWorld(new THREE.Vector3(0,0,0));
 if(Math.abs(base.y-altura(base.x,base.z))>.9)return;const px=h(mx,0),nx=h(-mx,0),pz=h(0,mz),nz=h(0,-mz);
 o.position.y=g.worldToLocal(new THREE.Vector3(base.x,Math.min(meio,(px+nx)/2,(pz+nz)/2)-.04,base.z)).y;o.rotation.z+=Math.atan((px-nx)/(2*mx));o.rotation.x-=Math.atan((pz-nz)/(2*mz))}
function lapide(g,x,z,t=Math.random()*4|0){const c=um(PEDRAS),o=G(g,x,0,z);o.rotation.set(R(-.12,.12),R(-.25,.25),R(-.14,.14));noChao(g,o,.4,.25);
 if(t===0){caixa(o,.6,.65,.16,c,0,.32,0);girar(tubo(o,.3,.3,.16,10,c,0,.64,0),1.5708)}else if(t===1){caixa(o,.17,1.2,.15,c,0,.6,0);caixa(o,.66,.17,.15,c,0,.86,0)}
 else if(t===2){caixa(o,.62,.8,.17,c,0,.4,0);caixa(o,.74,.12,.24,c,0,.86,0)}else{tubo(o,.13,.23,1.5,4,c,0,.8,0).rotation.y=.785;peca(o,new THREE.ConeGeometry(.185,.3,4),F(c),0,1.7,0).rotation.y=.785}
 caixa(o,.82,.14,.4,0x5c4e46,0,.07,0);if(t!==3&&t!==1){caixa(o,.05,.28,.02,0x3a2c26,0,.52,.1);caixa(o,.2,.05,.02,0x3a2c26,0,.58,.1)}}
// cova aberta com borda de pedra, tampa de sarcófago ou montinho de terra
function cova(g,x,z,t=Math.random()*3|0){const o=G(g,x,0,z);
 if(t===0){caixa(o,.9,.05,1.6,0x2a1a16,0,.03,0);for(const s of[-1,1]){caixa(o,.16,.2,1.92,0xa89484,s*.53,.1,0);caixa(o,.9,.2,.16,0xa89484,0,.1,s*.88)}for(let i=0;i<6;i++)bola(o,R(.08,.16),0x6a4434,R(-.3,.3),.07,R(-.6,.6))}
 else if(t===1){caixa(o,1.05,.24,1.95,0x70584a,0,.12,0);tubo(o,.34,.62,.3,4,0x8e7464,0,.38,0).rotation.y=.785;o.children[1].scale.z=1.75}
 else{const m=bola(o,.62,0x6a4434,0,.02,0,1);m.scale.set(.85,.45,1.4);caveira(o,.2,.2,.5,.8)}o.rotation.y=R(-.15,.15);noChao(g,o,.55,.95)}
function gradil(g,x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(2,L/.32|0);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;tubo(g,.025,.03,1.15,4,0x2c201c,x,.58,z);peca(g,new THREE.ConeGeometry(.06,.18,4),F(0x2c201c),x,1.22,z)}for(const y of[.3,.98])vara(g,[x0,y,z0],[x1,y,z1],.025,.025,0x2c201c,4)}
function pilar(g,x,z){caixa(g,.55,1.9,.55,0xa89c80,x,.95,z);caixa(g,.72,.18,.72,0xc0b496,x,1.98,z);caixa(g,.7,.22,.7,0x8c8068,x,.11,z);abobora(g,x,2.07,z,.22,true)}
function gaiola(g,x,z){const o=G(g,x,0,z),c=0x38343c;tubo(o,.5,.55,.1,8,c,0,.05,0);for(let i=0;i<10;i++){const a=i/10*6.283,p=[Math.cos(a)*.46,.1,Math.sin(a)*.46],q=[p[0],1.05,p[2]];vara(o,p,q,.022,.022,c,3);vara(o,q,[0,1.5,0],.022,.022,c,3)}peca(o,new THREE.TorusGeometry(.46,.025,4,12),F(c),0,1.05,0).rotation.x=1.5708;caveira(o,0,.1,0)}

// ---------- coisas de bruxa ----------
function caldeirao(g,x,z){const o=G(g,x,0,z),c=0x2e2e38,perfil=[[0,.12],[.34,.14],[.55,.35],[.58,.6],[.45,.85],[.52,.92],[.5,.96]].map(([a,b])=>new THREE.Vector2(a,b));
 peca(o,new THREE.LatheGeometry(perfil,9),new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.7,side:THREE.DoubleSide}),0,0,0);peca(o,new THREE.CircleGeometry(.47,9),E(0x54e048,1.1),0,.87,0).rotation.x=-1.5708;
 for(let i=0;i<3;i++){const a=i*2.09;vara(o,[Math.cos(a)*.45,0,Math.sin(a)*.45],[Math.cos(a)*.3,.25,Math.sin(a)*.3],.05,.08,c,4);peca(o,new THREE.IcosahedronGeometry(R(.04,.09),0),E(0x80f060,1.2),R(-.25,.25),R(.92,1.12),R(-.25,.25))}
 for(const s of[-1,1])peca(o,new THREE.TorusGeometry(.14,.03,4,7),F(c),s*.6,.68,0);for(let i=0;i<5;i++)girar(tubo(o,.05,.06,.75,5,0x5c3c2a,Math.cos(i*1.26)*.5,.07,Math.sin(i*1.26)*.5),0,-i*1.26,1.5708)}
function chapeu(g,x,y,z,c=0x6a50a0){const o=G(g,x,y,z);tubo(o,.34,.36,.035,9,c,0,.02,0);vara(o,[0,.03,0],[.03,.28,0],.21,.12,c,8);vara(o,[.03,.28,0],[.18,.5,.03],.12,.01,c,6);tubo(o,.205,.22,.07,8,0xb83848,0,.08,0);o.rotation.set(R(-.1,.1),R(0,6),R(-.1,.1))}
function vassoura(g,x,y,z,incl=.35){const o=G(g,x,y,z);o.rotation.z=incl;tubo(o,.025,.03,1.5,5,0x7a4a2c,0,.98,0);tubo(o,.07,.2,.45,7,0xb08840,0,.22,0);tubo(o,.085,.085,.07,7,0xa82c34,0,.45,0)}
function lanternaVerde(g,x,y,z,s=1){const o=G(g,x,y,z),c=0x30303c;o.scale.setScalar(s);tubo(o,.17,.2,.08,6,c,0,.04,0);peca(o,cil(.12,.15,.34,6),E(0xff9a28,1.7),0,.25,0);for(let i=0;i<6;i++){const a=i*1.047;vara(o,[Math.cos(a)*.155,.07,Math.sin(a)*.155],[Math.cos(a)*.125,.43,Math.sin(a)*.125],.016,.016,c,3)}peca(o,new THREE.ConeGeometry(.22,.2,6),F(c),0,.52,0);bola(o,.045,c,0,.65,0)}
function poste(g,scene,x,y,z){vara(g,[0,0,0],[0,1.5,0],.1,.07,0x4a3028);vara(g,[0,1.5,0],[.05,2.3,0],.07,.06,0x4a3028);vara(g,[.05,2.3,0],[.55,2.38,0],.045,.035,0x4a3028);tubo(g,.008,.008,.22,3,0x30303c,.52,2.25,0);lanternaVerde(g,.52,1.5,0,.95);aura(scene,x+.4,y+1.76,z,2.2,0xff8a20,.4)}

// ---------- ferramentas e quinquilharias ----------
const ACO=0x8c9cac,CABO=0x8a5a40,OURO=0xd8a030;
function chave(g,x,y,z){const o=G(g,x,y,z);peca(o,new THREE.TorusGeometry(.085,.028,4,8),F(OURO),0,.34,0);caixa(o,.045,.28,.04,OURO,0,.13,0);for(const k of[0,.07])caixa(o,.08,.035,.04,OURO,.05,k,0);return o}
function algemas(g,x,y,z){const o=G(g,x,y,z);for(const s of[-1,1])peca(o,new THREE.TorusGeometry(.09,.022,4,8),F(ACO),s*.2,.1,0);vara(o,[-.2,.19,0],[0,.3,0],.012,.012,ACO,3);vara(o,[0,.3,0],[.2,.19,0],.012,.012,ACO,3);return o}
function martelo(g,x,y,z){const o=G(g,x,y,z);tubo(o,.035,.045,.62,5,0xb88468,0,.31,0);caixa(o,.34,.19,.19,0xb88468,0,.66,0);return o}
function cruz(g,x,y,z){const o=G(g,x,y,z),c=0xd8aa60;caixa(o,.075,.56,.045,c,0,.28,0);caixa(o,.32,.075,.045,c,0,.4,0);return o}
function facaoVelho(g,x,y,z){const o=G(g,x,y,z);tubo(o,.04,.045,.25,6,CABO,0,.12,0);caixa(o,.17,.045,.07,CABO,0,.26,0);plano(o,[[-.05,.28],[-.05,.95],[.02,1.08],[.15,1.1],[.07,.9],[.06,.28]],folhas(ACO),0,0,0);return o}
function foice(g,x,y,z){const o=G(g,x,y,z);tubo(o,.04,.045,.26,6,CABO,0,.13,0);let p=[0,.26,0];for(const[q,r]of[[[.08,.42,0],.035],[[.26,.55,0],.045],[[.3,.76,0],.05],[[.18,.93,0],.04],[[-.07,.99,0],.008]]){const m=vara(o,p,q,.05,r,ACO,4);m.scale.z=.35;p=q}return o}
function revolver(g,x,y,z){const o=G(g,x,y,z);girar(tubo(o,.028,.028,.46,6,ACO,.27,.27,0),0,0,1.5708);girar(tubo(o,.075,.075,.14,6,0x6c7c8c,0,.245,0),0,0,1.5708);caixa(o,.24,.07,.07,ACO,-.02,.27,0);caixa(o,.085,.23,.065,CABO,-.14,.12,0).rotation.z=-.4;peca(o,new THREE.TorusGeometry(.05,.012,3,7),F(ACO),-.02,.15,0);return o}
function latao(g,x,y,z){const o=G(g,x,y,z),c=0x34343e;tubo(o,.27,.29,.42,8,c,0,.21,0);for(const h of[.03,.4])tubo(o,.31,.31,.06,8,c,0,h,0);tubo(o,.14,.27,.14,8,c,0,.49,0);tubo(o,.1,.1,.06,8,c,0,.58,0);caixa(o,.12,.07,.08,c,.34,.28,0);tubo(o,.035,.035,.16,5,c,.4,.19,0);return o}
function bacia(g,x,y,z){const o=G(g,x,y,z);peca(o,new THREE.CylinderGeometry(.33,.28,.22,9,1,true),new THREE.MeshStandardMaterial({color:0x34343e,flatShading:true,side:THREE.DoubleSide}),0,.11,0);tubo(o,.28,.28,.03,9,0x24242c,0,.02,0);peca(o,new THREE.TorusGeometry(.33,.025,4,9),F(0x44444e),0,.22,0).rotation.x=1.5708;return o}
// bancada de ferramentas com quadro na parede
function bancada(g){const m=0x6a4434;caixa(g,2.3,.1,.8,0x7a4a34,0,.82,0);for(const x of[-1.05,1.05])for(const z of[-.32,.32])caixa(g,.12,.8,.12,m,x,.4,z);for(const x of[-1.1,1.1])caixa(g,.12,2.2,.12,m,x,1.1,-.42);caixa(g,2.3,.95,.07,0x57382c,0,1.65,-.44);
 martelo(g,-.85,1.25,-.36);facaoVelho(g,-.4,1.2,-.37);foice(g,0,1.2,-.37);cruz(g,.52,1.45,-.37);chave(g,.9,1.5,-.37);revolver(g,-.7,.87,.1).rotation.x=-1.4;algemas(g,-.05,.86,.15).rotation.x=-1.5;vela(g,.95,.87,-.1,.2);caveira(g,.5,.87,.02,.8);latao(g,1.55,0,.1);bacia(g,-1.55,0,.2)}

// ---------- móveis largados na mata ----------
function mesa(g){caixa(g,1.7,.1,.85,0x7a4a34,0,.72,0);for(const x of[-.72,.72])for(const z of[-.32,.32])caixa(g,.11,.7,.11,0x5c3628,x,.35,z);vela(g,-.55,.77,.1,.24);vela(g,-.38,.77,-.12,.36);caveira(g,.1,.76,0,.85);abobora(g,.58,.77,0,.17,true);
 caixa(g,.07,.03,.6,0x98a4b4,-.1,.785,.28).rotation.y=1.2;caixa(g,.06,.04,.2,0x7a4a34,.24,.785,.4).rotation.y=1.2}
function cadeira(g,x,z,ry){const o=G(g,x,0,z);o.rotation.y=ry;caixa(o,.52,.09,.52,0xa8404a,0,.45,0);caixa(o,.52,.6,.09,0xa8404a,0,.8,-.23);for(const a of[-.21,.21])for(const b of[-.21,.21])caixa(o,.07,.43,.07,0x5c3628,a,.21,b)}
function sofa(g,x,z,w){const o=G(g,x,0,z),c=0x9c3844,c2=0xb84a54;caixa(o,w,.3,.72,c,0,.27,0);caixa(o,w,.62,.22,c,0,.7,-.3);const n=Math.max(1,Math.round(w/.75));for(let i=0;i<n;i++)caixa(o,(w-.34)/n-.03,.14,.52,c2,-(w-.34)/2+(i+.5)*(w-.34)/n,.49,.07);for(const s of[-1,1]){caixa(o,.2,.34,.78,c,s*(w/2),.55,0);girar(tubo(o,.13,.13,.78,7,c2,s*(w/2),.73,0),1.5708);for(const b of[-.28,.28])caixa(o,.09,.12,.09,0x3a2420,s*(w/2-.1),.06,b)}}
function mostrador(g,x,y,z,r){girar(tubo(g,r*1.18,r*1.18,.05,11,0xd8a838,x,y,z),1.5708);girar(tubo(g,r,r,.07,11,0xe8e0cc,x,y,z),1.5708);vara(g,[x,y,z+.045],[x,y+r*.75,z+.045],.012,.006,0x241c20,3);vara(g,[x,y,z+.045],[x+r*.45,y+r*.35,z+.045],.014,.008,0x241c20,3)}
function relogio(g,x,z){const o=G(g,x,0,z),c=0x6a3a2a;caixa(o,.62,.32,.42,c,0,.16,0);caixa(o,.44,1.15,.32,c,0,.88,0);caixa(o,.22,.6,.02,0x2a1614,0,.85,.165);tubo(o,.07,.07,.03,8,0xd8a838,0,.68,.18).rotation.x=1.5708;caixa(o,.62,.58,.4,c,0,1.74,0);mostrador(o,0,1.74,.2,.19);peca(o,new THREE.ConeGeometry(.46,.34,4),F(0x4a2a22),0,2.2,0).rotation.y=.785;o.rotation.z=R(-.05,.05)}
function estante(g,x,z){const o=G(g,x,0,z),c=0x5c3628;caixa(o,1.1,1.9,.08,0x3c241c,0,.95,-.19);for(const s of[-.55,.55])caixa(o,.09,1.9,.45,c,s,.95,0);for(const y of[.05,.5,.97,1.44,1.9]){caixa(o,1.14,.07,.45,c,0,y,0);if(y<1.8)for(let k=-.44;k<.4;k+=.12)if(Math.random()<.8)caixa(o,.08,R(.24,.36),.26,um([0xb84038,0x3c6a8a,0xc8962c,0x5a7a40,0x74508c]),k,y+.2,0).rotation.z=R(-.08,.08)}}
function televisao(g,x,z){const o=G(g,x,0,z);caixa(o,.85,.55,.5,0x6a4030,0,.28,0);for(const y of[.17,.39])caixa(o,.62,.04,.02,0xd8a838,0,y,.26);caixa(o,.66,.5,.45,0x3c4450,0,.82,0);peca(o,new THREE.BoxGeometry(.46,.34,.02),E(0x8cd8e8,.7),-.05,.83,.23);for(const s of[-1,1])vara(o,[0,1.07,0],[s*.28,1.45,0],.012,.008,0x9098a0,3)}
function teia(g,x,y,z,r){const o=G(g,x,y,z),c=0xd8d8e4,n=7,p=(i,k)=>[Math.cos(i/n*6.283)*r*k,Math.sin(i/n*6.283)*r*k,0];for(let i=0;i<n;i++){vara(o,[0,0,0],p(i,1),.006,.006,c,3);for(const k of[.35,.65,.92])vara(o,p(i,k),p(i+1,k),.005,.005,c,3)}}
function sala(g){caixa(g,4.6,.05,3.6,0x5c3a2c,0,.03,0);for(let x=-2;x<2.3;x+=.52)caixa(g,.02,.01,3.6,0x3a2420,x,.062,0);caixa(g,2.2,.02,1.5,0x8a2c3a,0,.07,.2);sofa(g,0,-1,1.9);sofa(g,1.7,.5,.8);g.children[g.children.length-1].rotation.y=-1.3;relogio(g,-1.9,-1.35);estante(g,1.8,-1.4);televisao(g,-.2,1.25);g.children[g.children.length-1].rotation.y=3.14;
 for(const x of[-2.25,2.25]){caixa(g,.18,2.4,.18,0x4a2e24,x,1.2,-1.75)}caixa(g,4.7,.16,.16,0x4a2e24,0,2.4,-1.75);teia(g,-1.85,2,-1.75,.4);teia(g,1.85,2,-1.75,.4);mostrador(g,0,1.9,-1.75,.28);for(const x of[-.9,.9])vela(g,x,.06,-.4,.4)}

// ---------- cercas, bancos, pedras ----------
function cerca(g){const c=um([0x7a5238,0x6a4430,0x8a6044]);let x=-1.7;while(x<1.7){const w=R(.17,.25),h=R(.65,.95);if(Math.random()<.9){const m=caixa(g,w,h,.07,c,x,h/2,R(-.02,.02));m.rotation.z=R(-.09,.09)}x+=w+R(.03,.12)}for(const y of[.2,.52])caixa(g,3.5,.08,.05,0x44281c,0,y,-.06)}
function banco(g){const c=0x6c5a50,t=0xb85c3c;for(const s of[-.85,.85]){caixa(g,.1,.46,.56,c,s,.23,0);caixa(g,.1,.62,.1,c,s,.74,-.3).rotation.x=-.18}for(let i=0;i<3;i++){caixa(g,1.85,.05,.14,t,0,.48,-.18+i*.18);caixa(g,1.85,.13,.05,t,0,.66+i*.17,-.27-i*.035).rotation.x=-.18}}
function lenha(g){const r=.2;for(let f=0;f<3;f++)for(let i=0;i<4-f;i++){const x=(i-(3-f)/2)*r*2.04;const o=tora(g,r*R(.88,1.08),R(1.35,1.6),um([0x8a6450,0x9a7458,0x7a5844]),x,r+f*r*1.72,R(-.08,.08));o.rotation.z=R(-.03,.03)}
 for(const s of[-1,1])for(const z of[-.45,.45])tubo(g,.045,.055,.62,6,0x4a3224,s*.88,.31,z);
 // toco de rachar com o machado cravado e lascas no chão
 const t=G(g,1.35,0,.25);{const c=G(t,0,.21,0);const o=tora(c,.24,.42,0x8a6450,0,0,0);o.rotation.x=0}
 vara(t,[.02,.5,0],[.46,.92,.04],.032,.028,0x8a5c3c);caixa(t,.2,.13,.05,0x9098a8,0,.47,0).rotation.z=.75;
 for(let i=0;i<9;i++)caixa(t,R(.07,.18),.025,R(.03,.07),0xc89a6a,R(-.5,.55),.015,R(-.55,.55)).rotation.y=R(0,3)}
function barraca(g){const pano=new THREE.MeshStandardMaterial({color:0x8a9a38,flatShading:true,roughness:1,side:THREE.DoubleSide});const m=peca(g,new THREE.SphereGeometry(1.5,7,3,0,6.283,0,1.15),pano,0,.5,0);m.scale.y=.95;for(let i=0;i<5;i++){const a=i*1.256;vara(g,[Math.cos(a)*1.36,0,Math.sin(a)*1.36],[Math.cos(a)*1.36,1.15,Math.sin(a)*1.36],.06,.05,0x5c3c2a)}caldeirao(g,0,0)}

// ---------- casas ----------
function janela(g,x,y,z,w,h){caixa(g,w+.16,h+.16,.08,0x3c2420,x,y,z);peca(g,new THREE.BoxGeometry(w,h,.04),E(0xf08a24,1.35),x,y,z+.04);caixa(g,.05,h,.05,0x3c2420,x,y,z+.06);caixa(g,w,.05,.05,0x3c2420,x,y,z+.06)}
function empena(g,w,h,c,z){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);peca(g,new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false}),F(c),0,2.3,z-.05)}
function telhado(g,w,h,d,y){const L=Math.hypot(w/2,h)+.3,a=Math.atan2(h,w/2);for(const s of[-1,1]){const m=caixa(g,L,.13,d,0x4e302a,s*(w/4+.07),y+h/2-.02,0);m.rotation.z=-s*a;for(let i=0;i<7;i++){const t=caixa(m,R(.25,.45),.03,R(.2,.35),um([0x6a443a,0x3a221e,0x6a5450]),R(-L/2+.3,L/2-.3),.08,R(-d/2+.25,d/2-.25));t.castShadow=false}}caixa(g,.16,.14,d+.1,0x2e1a16,0,y+h+.07,0)}
function torre(g){const P=0x8a7264,t=0x4c2e26;caixa(g,2.2,2.2,2.2,P,0,1.1,0);caixa(g,2.45,.28,2.45,0x6c5448,0,.14,0);for(let i=0;i<14;i++)caixa(g,R(.3,.55),.2,.05,um(PEDRAS),R(-.85,.85),R(.4,2),1.11).castShadow=false;
 caixa(g,2.55,.22,2.55,0x6c5448,0,2.3,0);caixa(g,1.75,2.7,1.75,0x6c4438,0,3.75,0);for(const x of[-.88,.88])for(const z of[-.88,.88])caixa(g,.17,2.8,.17,t,x,3.8,z);
 janela(g,0,3.65,.89,.8,1.5);plano(g,[[-.4,0],[.4,0],[0,.55]],E(0xf08a24,1.35),0,4.47,.95);for(const s of[-1,1])vara(g,[s*.55,4.4,.95],[0,5.2,.95],.07,.05,t,4);
 peca(g,new THREE.ConeGeometry(1.85,2.5,4),F(0x4c2a24),0,6.35,0).rotation.y=.785;caixa(g,2.7,.14,2.7,0x2e1a16,0,5.15,0);for(const x of[-1.15,1.15])for(const z of[-1.15,1.15])peca(g,new THREE.ConeGeometry(.12,.6,4),F(0x2e1a16),x,5.5,z);vara(g,[0,7.5,0],[0,8.3,0],.04,.01,0x2e1a16,4);
 caixa(g,.85,1.4,.1,t,0,.98,1.13);caixa(g,.66,1.26,.06,0x2a1a18,0,.94,1.18);for(const s of[-.7,.7])abobora(g,s,.28,1.45,.2,true)}

// ---------- distribuição pela ilha ----------
function assombrar(scene,prop,sitio,obstaculos){
 // monta um adereço virado ao acaso; col: [x,z,raio] no espaço do próprio adereço
 const por=(f,col,min=SEGURO+4,max=RAIO-12,folga=2)=>{let[x,z]=sitio(min,max,folga);for(let i=0;i<12&&folga>=3&&z>9&&Math.abs(x+Math.sin(z*.12)*2.5)<5;i++)[x,z]=sitio(min,max,folga);const g=prop(x,z,0),ry=R(0,6.283);g.rotation.y=ry;f(g,x,z);const w=(a,b)=>[x+Math.cos(ry)*a+Math.sin(ry)*b,z-Math.sin(ry)*a+Math.cos(ry)*b];for(const[a,b,r]of col){const[px,pz]=w(a,b);obstaculos.push({x:px,z:pz,r})}return{x,z,y:altura(x,z),w}};
 const brilho=(q,a,y,b,esc,c,op)=>{const[x,z]=q.w(a,b);aura(scene,x,q.y+y,z,esc,c,op)};
 for(let i=0;i<5;i++){const q=por(torre,[[0,0,1.55]],SEGURO+14,RAIO-18,4);brilho(q,0,3.9,1.3,3.6,0xff7a20,.36)}
 for(let i=0;i<5;i++){const q=por(sala,[[-.6,-1,.6],[.6,-1,.6],[1.7,.5,.55],[-1.9,-1.35,.4],[1.8,-1.4,.55],[-.2,1.25,.45]],SEGURO+8,RAIO-16,3.5);brilho(q,0,1,0,2.6,0xffa030,.25)}
 for(let i=0;i<4;i++){const q=por(barraca,[[0,0,.75]],SEGURO+9,RAIO-16,3);brilho(q,0,1,0,2.6,0xff9030,.32)}
 // cemitérios cercados, com portão de pilares
 for(let n=0;n<3;n++){const q=por(g=>{for(let i=0;i<12;i++){const x=(i%4)*1.7-2.55,z=(i/4|0)*2.5-2.9;lapide(g,x,z);if((i+n)%3===0)cova(g,x,z+1.15)}gradil(g,-3.9,-4,3.9,-4);gradil(g,-3.9,-4,-3.9,4);gradil(g,3.9,-4,3.9,4);gradil(g,-3.9,4,-1.5,4);gradil(g,1.5,4,3.9,4);pilar(g,-1.25,4);pilar(g,1.25,4);gaiola(g,3,2.7);arvoreSeca(G(g,-3,0,2.6))},
   [-3.9,-2.6,-1.3,0,1.3,2.6,3.9].map(a=>[a,-4,.55]).concat([-2.7,-1.35,0,1.35,2.7].flatMap(b=>[[-3.9,b,.55],[3.9,b,.55]]),[[-2.9,4,.55],[2.9,4,.55],[-1.25,4,.4],[1.25,4,.4],[3,2.7,.55],[-3,2.6,.4]],[0,1,2,3].flatMap(i=>[[i*1.7-2.55,-2.9,.35],[i*1.7-2.55,-.4,.35],[i*1.7-2.55,2.1,.35]])),SEGURO+12,RAIO-16,5);
  brilho(q,-1.25,2.3,4,1.4,0xffa020,.5);brilho(q,1.25,2.3,4,1.4,0xffa020,.5)}
 for(let i=0;i<30;i++){const q=por(aboboras,[],SEGURO+2,RAIO-10,1.2);brilho(q,0,.35,0,1.7,0xff9018,.35)}
 for(let i=0;i<16;i++)por(cerca,[[-1.2,0,.35],[-.4,0,.35],[.4,0,.35],[1.2,0,.35]]);
 for(let i=0;i<10;i++)por(banco,[[-.5,0,.45],[.5,0,.45]]);
 for(let i=0;i<6;i++){const q=por(g=>{mesa(g);cadeira(g,-.5,.8,3.14);cadeira(g,.55,-.8,.2);vassoura(g,1.05,0,.1,.3);chapeu(g,-1.15,0,.4)},[[-.45,0,.55],[.45,0,.55]]);brilho(q,-.45,1.2,0,1.4,0xffa028,.5)}
 for(let i=0;i<8;i++)por(lenha,[[-.35,0,.7],[.35,0,.7],[1.35,.25,.35]]);
 for(let i=0;i<7;i++){const q=por(bancada,[[-.75,-.1,.55],[0,-.1,.55],[.75,-.1,.55],[1.55,.1,.35],[-1.55,.2,.35]]);brilho(q,.95,1.2,-.1,1.4,0xffa028,.5)}
 for(let i=0;i<7;i++){const q=por(g=>{caldeirao(g,0,0);vassoura(g,.85,0,0,.45);chapeu(g,-.9,0,.3,um([0x6a50a0,0x2e2a40]));ossada(G(g,.2,0,1))},[[0,0,.65]]);brilho(q,0,1.15,0,2.2,0x60f050,.45)}
 for(let i=0;i<17;i++){const q=por(g=>{vela(g,0,0,0,.35);vela(g,.22,0,.1,.22);vela(g,-.12,0,.2,.16);caveira(g,-.25,0,-.1)},[],SEGURO+1,RAIO-8,.5);brilho(q,0,.45,0,1.3,0xffa028,.45)}
 for(let i=0;i<24;i++){const[x,z]=sitio(SEGURO+3,RAIO-10,1),g=prop(x,z,.2);poste(g,scene,x,altura(x,z),z)}
 for(let i=0;i<8;i++)por(g=>gaiola(g,0,0),[[0,0,.55]]);
}
