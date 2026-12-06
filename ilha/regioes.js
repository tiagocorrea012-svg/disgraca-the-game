'use strict';
// Regiões da borda da ilha: dados (id, lugar, quem vive lá) e o cenário próprio de cada uma.
// O miolo (raio NUCLEO) continua como era; a área nova fica entre ele e a costa (RAIO).
const REGIOES=[
 {id:'cemiterio',nome:'Cemitério Invadido',x:-225,z:-35,r:34,cor:0x5a80ff,nivel:6,grupos:[['esqueleto',3],['zumbi',4],['zumbi',3],['remendado',1]]},
 {id:'floresta',nome:'Floresta Morta',x:-150,z:-200,r:40,cor:0x40c060,nivel:7,grupos:[['aranha',3],['lobisomem',2],['lenhador',1]]},
 {id:'sangue',nome:'Névoa de Sangue',x:225,z:-95,r:34,cor:0xff2838,nivel:8,grupos:[['chorona',1],['bruxa',2],['fantasma',2]]},
 {id:'espantalhos',nome:'Campo dos Espantalhos',x:150,z:170,r:36,cor:0xff8a20,nivel:5,grupos:[['palhaco',3],['mumia',3],['zumbi',3]]},
 {id:'ossario',nome:'Ossário',x:-185,z:170,r:32,cor:0xe0d0a0,nivel:10,grupos:[['demonio',1],['carrasco',1],['esqueleto',3]]},
 {id:'ruinas',nome:'Ruínas Antigas',x:40,z:-250,r:30,cor:0x70d8c0,nivel:8,grupos:[['mumia',3],['vampiro',2]]},
 {id:'acampamento',nome:'Acampamento Perdido',x:245,z:55,r:24,cor:0xffa850,nivel:5,grupos:[['zumbi',3],['enfermeira',2]]},
 {id:'mirante',nome:'Fim da Ilha',x:0,z:275,r:20,cor:0xb090ff,nivel:9,grupos:[['fantasma',2]]}];
const regiaoDe=(x,z)=>REGIOES.find(q=>Math.hypot(q.x-x,q.z-z)<q.r+6)||null;
// as trilhas da capela serpenteiam; as estradas ligam os lugares entre si, para a ilha não virar uma estrela
const desvioTrilha=(q,t)=>Math.sin(t*3.14159)*(15*Math.sin(t*7.3+q.x*.05)+5*Math.sin(t*17+q.z*.07));
const pontoTrilha=(q,s)=>{const L=Math.hypot(q.x,q.z),t=s/L,d=desvioTrilha(q,t);return[q.x*t+q.z/L*d,q.z*t-q.x/L*d]};
const ESTRADAS=(()=>{const lista=[];
 const volta=REGIOES.slice().sort((a,b)=>Math.atan2(a.z,a.x)-Math.atan2(b.z,b.x));
 volta.forEach((a,i)=>{const b=volta[(i+1)%volta.length],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),n=Math.ceil(L/3),l=[];
  for(let k=0;k<=n;k++){const t=k/n,d=Math.sin(t*3.14159)*(11*Math.sin(t*8+i*2.1)+(i%2?16:-6));let x=a.x+dx*t-dz/L*d,z=a.z+dz*t+dx/L*d;const r=Math.hypot(x,z);if(r>292){x*=292/r;z*=292/r}l.push([x,z])}lista.push(l)});
 // anel de dentro: a rua que corta o miolo
 const l=[];for(let k=0;k<=240;k++){const a=k/240*6.28319,r=108+13*Math.sin(a*5)+7*Math.sin(a*3+1);l.push([Math.cos(a)*r,Math.sin(a)*r])}lista.push(l);return lista})();
const GRADE_ESTRADA=new Map();
for(const l of ESTRADAS)for(let i=1;i<l.length;i++){const s=[l[i-1][0],l[i-1][1],l[i][0],l[i][1]];
 for(let a=Math.floor((Math.min(s[0],s[2])-6)/12);a<=Math.floor((Math.max(s[0],s[2])+6)/12);a++)for(let b=Math.floor((Math.min(s[1],s[3])-6)/12);b<=Math.floor((Math.max(s[1],s[3])+6)/12);b++){const k=a*1000+b;let c=GRADE_ESTRADA.get(k);if(!c)GRADE_ESTRADA.set(k,c=[]);c.push(s)}}
function naEstrada(x,z,folga=0){const c=GRADE_ESTRADA.get(Math.floor(x/12)*1000+Math.floor(z/12));if(!c)return false;const m=(2+folga)**2;
 for(const[ax,az,bx,bz]of c){const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),u=x-ax-dx*t,v=z-az-dz*t;if(u*u+v*v<m)return true}return false}
function naTrilha(x,z,folga=0){if(Math.hypot(x,z)<14)return false;if(naEstrada(x,z,folga))return true;
 for(const q of REGIOES){const L=Math.hypot(q.x,q.z),t=(x*q.x+z*q.z)/(L*L);if(t<0||t>1)continue;if(Math.abs((x*q.z-z*q.x)/L-desvioTrilha(q,t))<1.9+folga)return true}return false}

function espantalho(g){const T=tabua(0x5a3e24),P=MT('pano',um([0x6a3a30,0x3a4a5a,0x5a5030]));peca(g,cil(.06,.08,2,6),T,0,1,0);peca(g,cil(.045,.045,1.5,5),T,0,1.5,0).rotation.z=1.5708;
 peca(g,new THREE.ConeGeometry(.42,.95,7),P,0,1.25,0);for(const s of[-1,1]){peca(g,cil(.1,.14,.55,6),P,s*.45,1.5,0).rotation.z=1.5708;for(let i=0;i<4;i++)peca(g,new THREE.BoxGeometry(.02,.22,.02),MT('palha',0xd8b85c),s*(.76+R(0,.06)),1.43,R(-.08,.08)).rotation.z=s*R(.4,1)}
 abobora(g,0,1.72,0,.27,true);peca(g,new THREE.ConeGeometry(.26,.4,8),MT('pano',0x1a1420),0,2.3,0);peca(g,cil(.4,.4,.035,10),MT('pano',0x1a1420),0,2.12,0)}
function costela(g){const O=MT('osso',0xd8ceb8);for(let i=0;i<6;i++){const raio=2.6-Math.abs(i-2.2)*.28;for(const s of[-1,1]){const m=peca(g,new THREE.TorusGeometry(raio,.17-Math.abs(i-2.5)*.015,6,14,1.85),O,0,.1,i*1.15-2.9);if(s<0)m.rotation.y=Math.PI;m.rotation.z=R(-.05,.05)}
  peca(g,new THREE.DodecahedronGeometry(.34,0),O,0,raio+.1,i*1.15-2.9)}}
function coluna(g,h){const P=MT('pedra',0x7a769a),P2=MT('pedra',0x5c587c);peca(g,new THREE.BoxGeometry(1.15,.3,1.15),P2,0,.15,0);peca(g,cil(.36,.42,h,9),P,0,.3+h/2,0);for(let y=.9;y<h;y+=.8)peca(g,cil(.43,.43,.08,9),P2,0,y,0);if(h>2.6){peca(g,new THREE.BoxGeometry(1,.26,1),P2,0,h+.43,0)}else for(let i=0;i<3;i++)peca(g,new THREE.DodecahedronGeometry(R(.18,.34),0),P,R(-1,1),.2,R(.5,1.2))}
function arco(g){const P=MT('pedra',0x726a90),E=MT('pedra',0x585274);for(const s of[-1,1]){peca(g,new THREE.BoxGeometry(1.15,.35,1.15),E,s*2.1,.17,0);for(let i=0;i<5;i++){const m=peca(g,new THREE.BoxGeometry(i%2?.74:.84,.6,i%2?.74:.84),i%2?E:P,s*2.1,.66+i*.62,0);m.rotation.y=(i%3-1)*.04}peca(g,new THREE.BoxGeometry(1.05,.24,1.05),E,s*2.1,3.62,0)}for(let i=0;i<11;i++){const a=(i+.5)*Math.PI/11,k=i===5,m=peca(g,new THREE.BoxGeometry(k?.72:.55,.57,k?.9:.7),k||i%2?E:P,Math.cos(a)*2.1,3.72+Math.sin(a)*2.1,0);m.rotation.z=a-1.5708}add(g,Ico(.2),0xb090ff,0,6.36,0,glow(0x8060ff,2.4));peca(g,new THREE.ConeGeometry(.22,.34,4),E,0,6.1,0).rotation.y=.785}

function construirRegioes(scene,prop,obstaculos){
 // sorteia um ponto livre dentro da região, ergue o adereço e registra as colisões [x,z,raio] no espaço dele
 function por(q,faz,col=[],folga=2.2,raio=q.r){for(let i=0;i<40;i++){const a=R(0,6.283),d=Math.sqrt(Math.random())*raio,x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d;
   if(d<8.5||altura(x,z)<.35||naTrilha(x,z,folga*.5)||obstaculos.some(o=>Math.abs(o.x-x)<o.r+folga&&Math.abs(o.z-z)<o.r+folga))continue;
   const g=prop(x,z,0),ry=R(0,6.283);g.rotation.y=ry;const r=faz(g,x,z),c=Array.isArray(r)?r:typeof r==='number'?[[0,0,r]]:col;for(const[u,v,k]of c)obstaculos.push({x:x+Math.cos(ry)*u+Math.sin(ry)*v,z:z-Math.sin(ry)*u+Math.cos(ry)*v,r:k||.55});return{x,z}}return null}
 const varios=(n,...a)=>{const l=[];for(let i=0;i<n;i++){const p=por(...a);if(p)l.push(p)}return l};
 const luz=(p,y,t,cor,op)=>aura(scene,p.x,altura(p.x,p.z)+y,p.z,t,cor,op);
 const [cem,flo,san,esp,oss,rui,aca,fim]=REGIOES,[,muro,feno,,,,acampa,poco,carroca,covas]=ADERECOS;
 MARCOS(scene,prop,obstaculos);
 construirMoradas(scene,prop,obstaculos);
 // cemitério: covas, lápides, cruzes e velas
 for(const p of varios(14,cem,covas,[],2.6))luz(p,.4,1.8,0xffa030,.28);varios(70,cem,g=>{lapide(g,0,0);return .4},[],.9);varios(18,cem,g=>{cruz(g,0,0,0);g.scale.setScalar(R(1.4,2.2));return .25},[],1);
 for(const p of varios(9,cem,g=>{arvoreSeca(g);return .45},[],2))luz(p,2.4,3.4,0x4a68ff,.2);
 // floresta morta: troncos altos e fechados, cogumelos e névoa verde
 varios(120,flo,g=>{arvoreSeca(g);g.scale.setScalar(R(1.15,1.75));return .55},[],1.1);varios(16,flo,g=>{tronco(g);return .7},[],1.6);
 for(const p of varios(34,flo,g=>{cogumelos(g);return[]},[],.5))luz(p,.3,1.9,0x40e080,.32);varios(3,flo,acampa,[],2.8);
 // névoa de sangue: árvores secas, poças e ruína vermelha
 varios(38,san,g=>{arvoreSeca(g);return .45},[],1.6);varios(6,san,muro,[],2.8);varios(2,san,poco,[],2.4);
 for(const p of varios(30,san,g=>{ossada(g);return[]},[],.8)){mancha(scene,p.x+R(-1,1),p.z+R(-1,1),R(.5,1.6),M(0x58060e,WET)).castShadow=false;luz(p,.9,R(3,5.5),0xc01020,.16)}
 // campo dos espantalhos: fardos, espantalhos e abóboras acesas
 varios(26,esp,g=>{espantalho(g);return .3},[],1.8);varios(14,esp,feno,[],2.4);varios(5,esp,carroca,[],2.8);
 for(const p of varios(34,esp,g=>{aboboras(g);return[]},[],.8))luz(p,.35,1.9,0xff8a18,.34);
 // ossário: costelas gigantes e ossos
 for(const p of varios(6,oss,g=>{costela(g);return[[-2.4,-2,.5],[2.4,-2,.5],[-2.6,0,.5],[2.6,0,.5],[-2.2,2,.5],[2.2,2,.5]]},[],4))luz(p,1.4,3.6,0xe8c070,.16);
 varios(3,oss,g=>{caveira(g,0,0,0,5.5);return 1.5},[],3);varios(34,oss,g=>{ossada(g);return[]},[],.8);
 // ruínas: colunas quebradas, muros e mesas esquecidas
 for(let i=0;i<14;i++){const a=i/14*6.283,x=rui.x+Math.cos(a)*11,z=rui.z+Math.sin(a)*11;if(naTrilha(x,z,.4)||altura(x,z)<.35)continue;const g=prop(x,z,.55);coluna(g,i%3?R(1,2.4):3.6)}
 varios(10,rui,muro,[],2.8);varios(8,rui,g=>{coluna(g,R(.8,3));return .55},[],2);
 // acampamento perdido
 for(const p of varios(7,aca,acampa,[],3))luz(p,.5,3.2,0xff8020,.3);varios(4,aca,carroca,[],2.8);varios(1,aca,poco,[],2.4);
 // fim da ilha: o arco que ainda não leva a lugar nenhum
 {const g=prop(fim.x,fim.z+4,0);arco(g);for(const s of[-1,1])obstaculos.push({x:fim.x+s*2.1,z:fim.z+4,r:.6})}varios(12,fim,g=>{coluna(g,R(.8,2));return .55},[],2);
 // em cada região: luz própria que se vê de longe
 for(const q of REGIOES)aura(scene,q.x,altura(q.x,q.z)+7,q.z,9,q.cor,.22)}
