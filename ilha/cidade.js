'use strict';
// Casas em que se entra (cabanas pela ilha) e Pouso das Almas, a cidade fantasma de faroeste.
// Cada casa: paredes que barram, porta que abre e fecha, mobília própria e, numa delas, escada e segundo andar.
// Coordenadas locais: u atravessa a fachada, v aponta para a porta.
const CASAS=[],LUMES=[];
const ANDAR=2.85,PAREDE=2.7,VAO=1.5;

// ---------- letreiros ----------
// vidro fosco: azul-acinzentado, translúcido, com manchas borradas e um fiapo de luz quente lá de dentro
let _vidroJ=null;function vidroJanela(){if(_vidroJ)return _vidroJ;const tx=texturaCanvas(128,(g,n)=>{const f=g.createLinearGradient(0,0,n,n);f.addColorStop(0,'#aab8c4');f.addColorStop(.5,'#6f808e');f.addColorStop(1,'#93a2ae');g.fillStyle=f;g.fillRect(0,0,n,n);g.filter='blur(9px)';for(let i=0;i<9;i++){g.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(40,50,64,.35)';g.beginPath();g.ellipse(Math.random()*n,Math.random()*n,12+Math.random()*26,8+Math.random()*18,Math.random()*3,0,7);g.fill()}g.filter='none';g.fillStyle='rgba(255,255,255,.18)';g.fillRect(n*.12,0,n*.07,n);});
 _vidroJ=new THREE.MeshStandardMaterial({map:tx,color:0xffffff,transparent:true,opacity:.62,roughness:.12,metalness:.35,emissive:0x4a3016,emissiveIntensity:.5,depthWrite:false});return _vidroJ}
function letreiro(texto,larg,cor='#e8c890',fundo='#2a1810'){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
 g.fillStyle=fundo;g.fillRect(0,0,512,128);for(let i=0;i<60;i++){g.fillStyle='rgba(0,0,0,'+R(.08,.3)+')';g.fillRect(R(0,512),R(0,128),R(4,60),R(1,4))}g.strokeStyle=cor;g.lineWidth=6;g.strokeRect(8,8,496,112);
 let t=84;g.font=t+'px "Jolly Lodger",Georgia,serif';while(g.measureText(texto).width>460&&t>30)g.font=(t-=4)+'px "Jolly Lodger",Georgia,serif';g.fillStyle=cor;g.textAlign='center';g.textBaseline='middle';g.shadowColor=cor;g.shadowBlur=10;g.fillText(texto,256,70);
 const tx=new THREE.CanvasTexture(c);if(document.fonts)document.fonts.load('84px "Jolly Lodger"').then(()=>{g.shadowBlur=0;g.fillStyle=fundo;g.fillRect(12,12,488,104);g.fillStyle=cor;g.shadowBlur=10;g.font=t+'px "Jolly Lodger",serif';g.fillText(texto,256,70);tx.needsUpdate=true}).catch(()=>{});
 return new THREE.Mesh(new THREE.PlaneGeometry(larg,larg/4),new THREE.MeshBasicMaterial({map:tx,color:0xb8a8a8}))}

// ---------- mobília: cada função desenha no grupo e devolve os volumes que barram [u,v,raio,andar] ----------
const MAD=0x6a4434,MAD2=0x4a2e24,PANO=0x8a2c3a;
const mesaRedonda=(g,u,v,y=0)=>{tubo(g,.5,.5,.07,9,MAD,u,y+.74,v);tubo(g,.07,.1,.72,6,MAD2,u,y+.37,v);tubo(g,.28,.3,.05,8,MAD2,u,y+.03,v)};
const banqueta=(g,u,v,y=0,c=PANO)=>{tubo(g,.2,.2,.1,8,c,u,y+.62,v);tubo(g,.035,.035,.6,5,0x6a6a74,u,y+.3,v);tubo(g,.17,.19,.04,8,0x54545e,u,y+.02,v)};
const balcao=(g,u,v,w,c=MAD,y=0)=>{caixa(g,w,1,.55,c,u,y+.5,v);caixa(g,w+.14,.08,.68,MAD2,u,y+1.04,v);for(let x=-w/2+.2;x<w/2;x+=.55)caixa(g,.06,.84,.03,MAD2,u+x,y+.48,v+.29)};
const garrafa=(g,x,y,z)=>{const c=um([0x3aa860,0xb84a2a,0x6a58c8,0xc8a030]);peca(g,cil(.045,.055,.22,6),E(c,.55),x,y+.11,z);tubo(g,.018,.022,.09,5,0x30202a,x,y+.27,z)};
const prateleira=(g,u,v,w,cheia=garrafa,y=0)=>{for(const s of[-w/2,w/2])caixa(g,.08,2,.34,MAD2,u+s,y+1,v);for(const h of[.5,1.05,1.6]){caixa(g,w,.06,.34,MAD,u,y+h,v);for(let x=-w/2+.18;x<w/2-.1;x+=.22)if(Math.random()<.75)cheia(g,u+x,y+h+.03,v)}};
const lata=(g,x,y,z)=>{if(Math.random()<.5)tubo(g,.07,.07,.17,7,um([0xb84038,0x3c6a8a,0xc8962c,0x8a8a94]),x,y+.085,z);else caixa(g,.16,R(.14,.28),.18,um([0x8a7a50,0xa85a40,0x5a7a50]),x,y+.1,z).rotation.y=R(-.3,.3)};
const cama=(g,u,v,y=0,ry=0)=>{const o=G(g,u,y,v);o.rotation.y=ry;caixa(o,1,.34,1.95,MAD2,0,.2,0);caixa(o,.94,.16,1.86,0xc8bcaa,0,.44,0);caixa(o,.96,.08,1.15,um([PANO,0x3c4a6a,0x4a5a3a]),0,.54,.34);caixa(o,.6,.12,.34,0xe0d8c8,0,.57,-.68);caixa(o,1.05,.9,.1,MAD,0,.55,-1)};
const caixao=(g,u,v,ry,aberto)=>{const o=G(g,u,0,v);o.rotation.y=ry;caixa(o,.8,.42,1.9,0x3a2018,0,.55,0);for(const z of[-.6,.6])caixa(o,.7,.35,.18,MAD2,0,.18,z);if(aberto){caixa(o,.66,.05,1.74,0x6a1420,0,.78,0);caveira(o,0,.74,-.6,.75);for(let i=0;i<4;i++)osso(o,R(-.15,.15),R(-.2,.6),R(-.4,.4)).position.y=.84;caixa(o,.8,.1,1.9,0x4a2a1e,.62,.55,0).rotation.z=1.25}else{caixa(o,.82,.12,1.92,0x4a2a1e,0,.83,0);caixa(o,.08,.02,.7,0xd8a838,0,.9,-.1);caixa(o,.34,.02,.08,0xd8a838,0,.9,-.25)}};
const tapete=(g,u,v,w,d,c,y=0)=>caixa(g,w,.02,d,c,u,y+.075,v).castShadow=false;
const quadro=(g,u,y,v,ry=0)=>{const o=G(g,u,y,v);o.rotation.y=ry;caixa(o,.5,.62,.05,0xa8843a);caixa(o,.4,.52,.06,um([0x2a2430,0x3a2a24,0x24302c]));bola(o,.09,0x8a8074,0,.05,.04)};

const MOBILIA={
 quarto(g,c){cama(g,-c.w/2+.75,-c.d/2+1.15);bauzinho(g,-c.w/2+.55,.55);mesa2(g,c.w/2-.65,-c.d/2+.55);cadeira(g,c.w/2-.75,-c.d/2+1.25,3.3);tapete(g,0,0,1.6,1.2,PANO);quadro(g,.2,1.7,-c.d/2+.14);return[[-c.w/2+.75,-c.d/2+.8,.5],[-c.w/2+.75,-c.d/2+1.6,.5],[c.w/2-.65,-c.d/2+.55,.4],[-c.w/2+.55,.55,.35]]},
 cozinha(g,c){caixa(g,.8,.9,.6,0x34343e,-c.w/2+.6,.45,-c.d/2+.45);tubo(g,.08,.08,1.8,6,0x34343e,-c.w/2+.6,1.8,-c.d/2+.3);peca(g,new THREE.BoxGeometry(.4,.18,.03),E(0xff6a18,1.4),-c.w/2+.6,.4,-c.d/2+.76);prateleira(g,.6,-c.d/2+.3,1.5,lata);mesaRedonda(g,c.w/2-1,.1);cadeira(g,c.w/2-1.75,.1,1.57);vela(g,c.w/2-1,.78,.1,.24);return[[-c.w/2+.6,-c.d/2+.45,.5],[.6,-c.d/2+.3,.6],[c.w/2-1,.1,.55]]},
 oficina(g,c){const o=G(g,-.3,0,-c.d/2+.55);o.scale.setScalar(.82);bancada(o);barril(g,c.w/2-.55,-c.d/2+.55);caixote(g,c.w/2-.6,0,.5,.7);gaiola(g,-c.w/2+.65,.6);return[[-1,-c.d/2+.55,.5],[0,-c.d/2+.55,.5],[c.w/2-.55,-c.d/2+.55,.42],[c.w/2-.6,.5,.45],[-c.w/2+.65,.6,.55]]},
 saloon(g,c){const b=-c.d/2+1.55;balcao(g,-.6,b,4.6);prateleira(g,-1.8,-c.d/2+.28,2);prateleira(g,.7,-c.d/2+.28,2);for(const x of[-2.4,-1,.4,1.4])banqueta(g,x,b+.75);for(const[x,z]of[[-2.9,1.2],[2.4,1.4],[2.9,-1]]){mesaRedonda(g,x,z);vela(g,x+.12,.78,z,.2);cadeira(g,x-.85,z,1.57);cadeira(g,x+.85,z,-1.57)}
  const p=G(g,-c.w/2+.45,0,-.6);p.rotation.y=1.5708;caixa(p,1.5,1.2,.55,0x2a1810,0,.6,0);caixa(p,1.4,.08,.24,0xe8e0cc,0,.78,.36);for(let x=-.6;x<.65;x+=.13)caixa(p,.05,.05,.16,0x14100e,x,.84,.32);vela(p,.55,1.2,0,.2);caveira(g,-.55,2.05,-c.d/2+.2,1.25);for(const s of[-1,1])vara(g,[-.55,2.3,-c.d/2+.18],[-.55+s*.75,2.55,-c.d/2+.2],.06,.01,0xd9cfb4,4);tapete(g,0,1,2.4,1.8,0x5a1c22);
  return[[-2.4,b,.45],[-1.5,b,.45],[-.6,b,.45],[.3,b,.45],[1.2,b,.45],[-2.9,1.2,.55],[2.4,1.4,.55],[2.9,-1,.55],[-c.w/2+.45,-.6,.55],[-c.w/2+.45,-1.1,.45]]},
 lanchonete(g,c){for(let i=-6;i<=6;i++)for(let k=-5;k<=5;k++)if((i+k)%2===0&&Math.abs(i*.55)<c.w/2-.3&&Math.abs(k*.55)<c.d/2-.3)caixa(g,.54,.012,.54,0xb8b0a8,i*.55,.07,k*.55).castShadow=false;
  const b=-c.d/2+1.5;balcao(g,-.5,b,3.6,0x8a2c34);for(const x of[-1.9,-.9,.1,1.1])banqueta(g,x,b+.72,0,0xc83a40);prateleira(g,-1,-c.d/2+.28,2.2,lata);caixa(g,.75,1.85,.6,0x8a98a4,c.w/2-.6,.93,-c.d/2+.5);peca(g,new THREE.BoxGeometry(.5,.9,.02),E(0x60e8d8,.6),c.w/2-.6,1.15,-c.d/2+.81);
  for(const z of[-.1,1.65]){const x=-c.w/2+.8;caixa(g,.9,.07,.7,0xd8d0c0,x,.75,z);tubo(g,.06,.08,.72,6,0x6a6a74,x,.36,z);for(const s of[-1,1]){caixa(g,.95,.14,.34,0xc83a40,x,.45,z+s*.66);caixa(g,.95,.7,.12,0xa82c34,x,.8,z+s*.82)}}
  const j=G(g,c.w/2-.55,0,1);j.rotation.y=-1.5708;caixa(j,.9,1.25,.5,0x5a2438,0,.63,0);tubo(j,.45,.45,.5,10,0x5a2438,0,1.25,0).rotation.x=1.5708;peca(j,new THREE.BoxGeometry(.62,.46,.03),E(0xff5ad0,.8),0,1,.26);for(const s of[-1,1])peca(j,new THREE.BoxGeometry(.05,1.1,.04),E(0xffb830,1.4),s*.4,.75,.26);
  return[[-1.9,b,.45],[-1,b,.45],[-.1,b,.45],[.8,b,.45],[c.w/2-.6,-c.d/2+.5,.48],[-c.w/2+.8,-.1,.62],[-c.w/2+.8,1.65,.62],[c.w/2-.55,1,.5]]},
 posto(g,c){balcao(g,c.w/2-1.25,.35,1.4,0x3c6a8a);caixa(g,.34,.26,.3,0x2e2e38,c.w/2-1.4,1.22,.35);const col=[[c.w/2-1.7,.35,.42],[c.w/2-.85,.35,.42]];
  for(const x of[-c.w/2+.95,-c.w/2+2.45]){const o=G(g,x,0,-.55);o.rotation.y=1.5708;prateleira(o,0,0,1.7,lata);col.push([x,-.95,.35],[x,-.15,.35])}
  caixa(g,1.5,1.9,.55,0x8a98a4,c.w/2-1,.95,-c.d/2+.42);for(const s of[-.37,.37])peca(g,new THREE.BoxGeometry(.6,1.5,.02),E(0x68c8ff,.5),c.w/2-1+s,1.05,-c.d/2+.71);for(let i=0;i<3;i++){const a=G(g,-c.w/2+.5,0,c.d/2-.9-i*.05);tubo(a,.3,.3,.2,10,0x16141a,0,.1+i*.21,0)}latao(g,c.w/2-.5,0,c.d/2-.6);
  return col.concat([[c.w/2-1.4,-c.d/2+.42,.45],[c.w/2-.6,-c.d/2+.42,.45],[-c.w/2+.5,c.d/2-.9,.35]])},
 xerife(g,c){mesa2(g,1.4,.1,1.5);cadeira(g,1.4,-.7,0);vela(g,1.85,.8,.1,.22);for(let i=0;i<3;i++)quadro(g,.4+i*.75,1.75,-c.d/2+.14);const x0=-.35;const col=[[.95,.1,.45],[1.85,.1,.45]];
  for(let z=-c.d/2+.2;z<=.9;z+=.19){if(z>-.55&&z<.35)continue;tubo(g,.022,.022,2.3,5,0x5a5a68,x0,1.15,z)}for(const y of[.12,1.2,2.28])caixa(g,.06,.07,c.d/2+.75,0x5a5a68,x0,y,(-c.d/2+.9)/2);for(let z=-c.d/2+.35;z<=.9;z+=.4)if(z<-.6||z>.4)col.push([x0,z,.12]);
  cama(g,-c.w/2+.72,-c.d/2+1.15);col.push([-c.w/2+.72,-c.d/2+.8,.5],[-c.w/2+.72,-c.d/2+1.6,.5]);algemas(g,-1.2,.1,.4).rotation.x=-1.5;ossada(G(g,-1.4,0,-.2));
  return col},
 armazem(g,c){prateleira(g,-1.7,-c.d/2+.28,2.2,lata);prateleira(g,.9,-c.d/2+.28,2.2,lata);balcao(g,c.w/2-1.3,.5,1.7);caixote(g,-c.w/2+.65,0,-.2,.8);caixote(g,-c.w/2+.65,.8,-.2,.6);barril(g,-c.w/2+.55,1.2);barril(g,-c.w/2+1.35,1.5);for(const[x,z]of[[.3,.2],[.75,.5],[.45,.65]])bola(g,.32,0xa89468,x,.27,z).scale.set(1,.8,.85);
  return[[-2.3,-c.d/2+.28,.4],[-1.2,-c.d/2+.28,.4],[.4,-c.d/2+.28,.4],[1.5,-c.d/2+.28,.4],[c.w/2-1.75,.5,.42],[c.w/2-.8,.5,.42],[-c.w/2+.65,-.2,.5],[-c.w/2+.55,1.2,.4],[-c.w/2+1.35,1.5,.4],[.5,.45,.55]]},
 funeraria(g,c){caixao(g,-c.w/2+.95,-.5,0,false);caixao(g,.1,-.9,0,true);caixao(g,c.w/2-.8,-.7,0,false);const e=G(g,c.w/2-.35,0,1.2);e.rotation.y=-1.5708;caixa(e,.75,1.95,.35,0x3a2018,0,1,0);caixa(e,.06,.9,.02,0xd8a838,0,1.3,.19);caixa(e,.4,.06,.02,0xd8a838,0,1.5,.19);
  for(const x of[-1.15,1.15]){tubo(g,.03,.06,1.2,5,0x8a7440,x,.6,-1.9);vela(g,x,1.2,-1.9,.3)}tapete(g,0,.6,1,3,0x4a1218);quadro(g,0,1.8,-c.d/2+.14);
  return[[-c.w/2+.95,-1,.45],[-c.w/2+.95,0,.45],[.1,-1.4,.45],[.1,-.4,.45],[c.w/2-.8,-1.2,.45],[c.w/2-.8,-.2,.45],[c.w/2-.35,1.2,.4]]},
 abandonada(g,c){sofa(g,-.9,-c.d/2+.55,1.5);televisao(g,-.9,.5);g.children[g.children.length-1].rotation.y=3.14;relogio(g,c.w/2-.55,-c.d/2+.45);estante(g,c.w/2-1.7,-c.d/2+.35);tapete(g,-.7,-.4,2,1.4,0x3c4a5a);teia(g,-c.w/2+.35,2.2,-c.d/2+.3,.45);caveira(g,.9,.1,.9,.9);
  return[[-1.4,-c.d/2+.55,.45],[-.5,-c.d/2+.55,.45],[-.9,.5,.4],[c.w/2-.55,-c.d/2+.45,.35],[c.w/2-1.7,-c.d/2+.35,.5]]},
 hotel(g,c,alto){balcao(g,-2.2,-.6,2.1);prateleira(g,-2.4,-c.d/2+.28,1.8,lata);sofa(g,-c.w/2+.75,1.6,1.5);g.children[g.children.length-1].rotation.y=1.5708;mesaRedonda(g,-1.4,1.9);vela(g,-1.4,.78,1.9,.26);tapete(g,0,.8,1.8,3,0x5a1c22);relogio(g,.9,-c.d/2+.45);
  // quartos do andar de cima
  for(const x of[-c.w/2+.8,-1.1])cama(alto,x,-c.d/2+1.2,ANDAR);cama(alto,-c.w/2+.8,1.9,ANDAR,3.1416);for(const x of[-2.35,.35]){caixa(alto,.14,1.9,2.3,0x7a5a48,x,ANDAR+1,-c.d/2+1.2)}mesaRedonda(alto,-.4,1.8,ANDAR);vela(alto,-.4,ANDAR+.78,1.8,.2);caveira(alto,-.2,ANDAR+.78,1.9,.7);estante(G(alto,0,ANDAR,0),.9,-c.d/2+.35);quadro(alto,-c.w/2+.14,ANDAR+1.6,0,1.5708);tapete(alto,-1,.4,2.6,1.4,0x3a3a5a,ANDAR);
  return[[-2.8,-.6,.45],[-1.9,-.6,.45],[-1.35,-.6,.4],[-2.4,-c.d/2+.28,.6],[-c.w/2+.75,1.2,.45],[-c.w/2+.75,2,.45],[-1.4,1.9,.52],[.9,-c.d/2+.45,.35],
   [-c.w/2+.8,-c.d/2+.8,.5,1],[-c.w/2+.8,-c.d/2+1.6,.5,1],[-1.1,-c.d/2+.8,.5,1],[-1.1,-c.d/2+1.6,.5,1],[-c.w/2+.8,1.5,.5,1],[-c.w/2+.8,2.3,.5,1],[-2.35,-c.d/2+.5,.2,1],[-2.35,-c.d/2+1.2,.2,1],[-2.35,-c.d/2+1.9,.2,1],[.35,-c.d/2+.5,.2,1],[.35,-c.d/2+1.2,.2,1],[.35,-c.d/2+1.9,.2,1],[-.4,1.8,.52,1],[.9,-c.d/2+.35,.5,1]]}};
const mesa2=(g,u,v,w=.9)=>{caixa(g,w,.08,.65,MAD,u,.74,v);for(const x of[-w/2+.08,w/2-.08])for(const z of[-.25,.25])caixa(g,.08,.72,.08,MAD2,u+x,.37,v+z)};
const bauzinho=(g,u,v)=>{caixa(g,.7,.4,.45,MAD,u,.27,v);caixa(g,.74,.14,.49,MAD2,u,.53,v);caixa(g,.1,.16,.03,0xd8a838,u,.42,v+.25)};

// ---------- construção ----------
function erguer(scene,prop,obstaculos,def){const{x,z,ry,w,d,tipo}=def,andares=tipo==='hotel'?2:1;
 let y=-9;for(const u of[-w*ESCALA/2,0,w*ESCALA/2])for(const v of[-d*ESCALA/2,0,d*ESCALA/2])y=Math.max(y,altura(x+Math.cos(ry)*u+Math.sin(ry)*v,z-Math.sin(ry)*u+Math.cos(ry)*v));
 const E_=ESCALA,c={lado:1,s:E_,id:CASAS.length,tipo,nome:def.nome,x,z,ry,w,d,y,andares,cos:Math.cos(ry),sin:Math.sin(ry),aberta:false,k:0,portas:[],pocoes:[],espera:0};CASAS.push(c);
 const mundo=(u,v)=>({x:x+(c.cos*u+c.sin*v)*E_,z:z+(c.cos*v-c.sin*u)*E_});c.mundo=mundo;
 const g=prop(x,z,0);g.position.y=y;g.rotation.y=ry;g.scale.setScalar(E_);
 const parte=()=>{const o=G(scene,x,y,z);o.rotation.y=ry;o.scale.setScalar(E_);return o};const alto=andares>1?parte():null,teto=parte();
 const cor=def.cor,trim=MAD2,w2=w/2,d2=d/2;
 const bloco=(u,v,r,andar,extra)=>{const p=mundo(u,v),o=Object.assign({x:p.x,z:p.z,r:r*E_,andar,base:y},extra);obstaculos.push(o);return o};
 const linha=(u0,v0,u1,v1,r=.2,andar,extra)=>{const L=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.ceil(L/.34));for(let i=0;i<=n;i++)bloco(u0+(u1-u0)*i/n,v0+(v1-v0)*i/n,r,andar,Object.assign({parede:true},extra))};
 // degraus na porta quando a casa está acima do chão da frente
 {const q=mundo(0,d/2+1.1),queda=y+.07*E_-altura(q.x,q.z);if(queda>.2){const L=Math.max(1.1,Math.min(3.2,queda*1.9))/E_,p=mundo(0,d/2+L),pe=altura(p.x,p.z),alt=(y+.07*E_-pe)/E_,n=Math.max(2,Math.ceil(alt*E_/.2));c.frente={L,larg:2.2,pe};
  for(let i=0;i<n;i++){const topo=.07-alt*(i+.5)/n,m=caixa(g,2.2,.14,L/n+.03,i%2?0x6a4a32:0x7a5640,0,topo-.07,d/2+(i+.5)*L/n);caixa(g,1.9,.7,.12,0x4a342a,0,topo-.48,d/2+(i+.5)*L/n)}
  for(const s of[-1.18,1.18]){caixa(g,.12,.95,.12,0x3a2a20,s,.45,d/2+.12);caixa(g,.12,.95+alt,.12,0x3a2a20,s,.45-alt*.5-.1,d/2+L-.08);caixa(g,.08,.08,Math.hypot(L,alt),0x4a342a,s,.88-alt/2,d/2+L/2).rotation.x=Math.atan2(alt,L)}}}
 // reserva o terreno para nada nascer dentro
 obstaculos.push({x,z,r:Math.hypot(w2,d2)*E_+.6,off:true});
 caixa(g,w+.2,1.1,d+.2,0x5e4c46,0,-.5,0);caixa(g,w,.1,d,tipo==='lanchonete'?0x3a343c:0x7a5640,0,.01,0);if(tipo!=='lanchonete')for(let i=-w2+.45;i<w2;i+=.45)caixa(g,.02,.01,d-.1,MAD2,i,.065,0).castShadow=false;
 const janela2=(par,u,v,yy,girada)=>{const o=G(par,u,yy,v);if(girada)o.rotation.y=1.5708;peca(o,new THREE.BoxGeometry(.84,.7,.25),vidroJanela());caixa(o,.96,.07,.29,trim,0,.375,0);caixa(o,.96,.07,.29,trim,0,-.375,0);caixa(o,.07,.82,.29,trim,.445,0,0);caixa(o,.07,.82,.29,trim,-.445,0,0);caixa(o,.04,.7,.3,trim);caixa(o,.84,.04,.3,trim)};
 const paredes=(par,base,frenteCheia)=>{const m=base+PAREDE/2;caixa(par,w,PAREDE,.2,cor,0,m,-d2);for(const s of[-1,1]){caixa(par,.2,PAREDE,d,cor,s*w2,m,0);janela2(par,s*w2,.2,base+1.45,true);for(const t of[-d2,d2])caixa(par,.26,PAREDE+.06,.26,trim,s*w2,m,t)}
  if(frenteCheia){caixa(par,w,PAREDE,.2,cor,0,m,d2);for(const s of[-1,1])janela2(par,s*(w2*.55),d2,base+1.45)}
  else{const L=w2-VAO/2;for(const s of[-1,1]){caixa(par,L,PAREDE,.2,cor,s*(VAO/2+L/2),m,d2);if(L>1.3)janela2(par,s*(VAO/2+L/2),d2,base+1.45);caixa(par,.14,2.24,.28,trim,s*(VAO/2+.05),base+1.12,d2)}caixa(par,VAO,PAREDE-2.2,.2,cor,0,base+2.2+(PAREDE-2.2)/2,d2);caixa(par,VAO+.3,.14,.28,trim,0,base+2.22,d2)}
  // viga no alto, fechando o vão entre a parede e o forro (de dentro se via o céu)
  const alto_=ANDAR-PAREDE+.04,yv=base+PAREDE+alto_/2-.01;for(const t of[-d2,d2])caixa(par,w+.2,alto_,.22,trim,0,yv,t);for(const s of[-1,1])caixa(par,.22,alto_,d,trim,s*w2,yv,0);
  for(const h of[.75,1.95]){caixa(par,w+.04,.04,.23,trim,0,base+h,-d2);for(const s of[-1,1])caixa(par,.23,.04,d,trim,s*w2,base+h,0)}};
 paredes(g,0,false);
 linha(-w2,-d2,w2,-d2);linha(-w2,-d2,-w2,d2);linha(w2,-d2,w2,d2);linha(-w2,d2,-VAO/2-.25,d2);linha(VAO/2+.25,d2,w2,d2);
 // porta com dobradiça
 const pivo=parte();const eixo=G(pivo,-VAO/2+.06,0,d2);caixa(eixo,VAO-.12,2.14,.1,def.porta||0x8a5238,(VAO-.12)/2,1.12,0);for(const h of[.45,1.8])caixa(eixo,VAO-.16,.1,.14,0x34343e,(VAO-.12)/2,h,0);for(const s of[-1,1])bola(eixo,.055,0xd8a838,VAO-.3,1.08,s*.1);c.eixo=eixo;c.pivo=pivo;
 for(const u of[-.55,-.18,.18,.55])c.portas.push(bloco(u,d2,.22,andares>1?0:undefined,{parede:true}));
 if(andares>1){const uS=w2-1.9,v0=d2-1.4,v1=-d2+1.7;c.escada={uS,v0,v1,um:uS+.85};
  // degraus, corrimão e piso de cima com o vão da escada
  const n=13;for(let i=0;i<n;i++){const k=(i+1)/n,v=v0-(v0-v1)*(i+.5)/n;caixa(g,1.68,k*ANDAR,(v0-v1)/n+.02,i%2?MAD:0x7a5640,uS+.85,k*ANDAR/2,v)}
  for(let i=0;i<=6;i++){const k=i/6,v=v0-(v0-v1)*k;tubo(g,.035,.035,.95,5,trim,uS-.03,k*ANDAR+.48,v)}vara(g,[uS-.03,.95,v0],[uS-.03,ANDAR+.95,v1],.045,.045,0x9a6a44,5);
  linha(uS-.04,v0,uS-.04,v1,.12);linha(uS+.1,v0+.05,w2-.2,v0+.05,.12,1);
  const piso=(u0,u1,a,b)=>caixa(alto,u1-u0,.14,b-a,0x6a4a38,(u0+u1)/2,ANDAR-.04,(a+b)/2);piso(-w2,uS,-d2,d2);piso(uS,w2,-d2,v1);piso(uS,w2,v0,d2);
  paredes(alto,ANDAR,true);linha(-VAO/2-.1,d2,VAO/2+.1,d2,.2,1);for(let i=0;i<=5;i++)tubo(alto,.03,.03,.9,5,trim,uS+.1+i*.34,ANDAR+.45,v0+.05);caixa(alto,1.8,.07,.08,0x9a6a44,uS+.95,ANDAR+.9,v0+.05)}
 for(const[u,v,r,a]of MOBILIA[tipo](g,c,alto)||[])bloco(u,v,r,andares>1?(a||0):undefined,{baixo:true,movel:true});
 refinarCasa({g,teto,alto,c,linha,bloco});
 const topo=andares*ANDAR-(andares>1?.1:0);
 caixa(teto,w+.3,.14,d+.3,0x3a2a26,0,topo+.07,0);
 if(def.estilo==='faroeste'){caixa(teto,w+.24,1.15,.22,cor,0,topo+.62,d2+.02);caixa(teto,w*.62,.5,.22,cor,0,topo+1.42,d2+.02);for(const[a,b,h]of[[w+.4,0,1.22],[w*.66,0,1.7]])caixa(teto,a,.12,.34,trim,b,topo+h,d2+.02);
  const L=letreiro(def.nome,Math.min(w-.8,5),def.tinta);L.position.set(0,topo+.72,d2+.15);teto.add(L);
  // varanda de tábuas com cobertura
  caixa(g,w+.2,.1,1.5,0x6a4a34,0,-.01,d2+.85);caixa(g,w+.5,.1,1.65,0x4e3428,0,2.62,d2+.9).rotation.x=.1;for(const u of[-w2+.1,-1.35,1.35,w2-.1]){caixa(g,.14,2.6,.14,trim,u,1.3,d2+1.55);bloco(u,d2+1.55,.1,andares>1?0:undefined)}
  for(const s of[-1,1]){lanternaVerde(g,s*1.35,1.95,d2+1.42,.62);const p=mundo(s*1.35,d2+1.4);aura(scene,p.x,y+2.1*E_,p.z,1.7*E_,def.luz||0xff8a20,.5)}}
 else{for(const t of[-d2,d2])empena(G(teto,0,topo-2.3,0),w,1.5,cor,t);telhado(teto,w,1.55,d+.6,topo+.08);caixa(teto,.42,1.1,.42,0x7e665a,w2*.5,topo+1.2,-d2*.4);
  lanternaVerde(g,-VAO/2-.45,.05,d2+.4,.75);caixa(g,1.7,.1,.6,0x6a4434,0,-.02,d2+.4);abobora(g,VAO/2+.5,.02,d2+.4,.2,true);const p=mundo(-VAO/2-.45,d2+.4);aura(scene,p.x,y+.4*E_,p.z,1.5*E_,0xffa020,.45)}
 // luz de dentro: um brilho e um ponto de luz que se acende quando alguém chega perto
 const lume=(u,v,h,forca)=>{const p=mundo(u,v);aura(scene,p.x,y+h*E_,p.z,1.9*E_,def.luz||0xffa040,.28);tubo(g,.01,.01,.3,3,0x30303c,u,h+.2,v);peca(g,new THREE.IcosahedronGeometry(.09,0),E(def.luz||0xffa040,1.6),u,h,v);LUMES.push({x:p.x,y:y+(h-.2)*E_,z:p.z,cor:def.luz||0xffa040,forca:forca*1.12,treme:def.treme||.08,fase:R(0,9),casa:c})};
 lume(-w*.12,.2,2.25,1.35);if(andares>1)lume(-w*.15,.3,ANDAR+2.1,1.2);
 c.malhasAlto=alto?fundir(scene,[alto],1000):[];c.malhasTeto=fundir(scene,teto.children.filter(o=>o.isMesh&&o.material.map&&o.geometry.type==='PlaneGeometry').length?[separar(scene,teto,c)]:[teto],1000);
 return c}
// o letreiro fica fora da fusão, para manter a própria imagem
function separar(scene,teto,c){for(const o of[...teto.children])if(o.material&&o.material.map&&o.geometry.type==='PlaneGeometry'){teto.updateMatrixWorld(true);scene.attach(o);(c.soltos||(c.soltos=[])).push(o)}return teto}

// ---------- a cidade e as cabanas ----------
const CIDADE={x:0,z:-56,nome:'Pouso das Almas'};
function construirCasas(scene,prop,sitio,obstaculos){
 const norte=-62.6,sul=-47.2,casa=(tipo,nome,x,z,ry,w,d,cor,mais)=>erguer(scene,prop,obstaculos,Object.assign({tipo,nome,x:cidX(x),z:cidZ(z),ry,w,d,cor,estilo:'faroeste'},mais));
 casa('saloon','SALOON DO ENFORCADO',-18.5,norte,0,9,6.5,0x7a4636,{luz:0xff5a20,treme:.2});
 casa('lanchonete','LANCHONETE DA VOVÓ',-6.8,norte,0,7.6,6,0x587a74,{luz:0xffb870,tinta:'#ffd8a8',treme:.35});
 casa('hotel','HOTEL ÚLTIMA NOITE',6.2,norte-.3,0,8.8,7,0x6a6058,{luz:0xffc878,tinta:'#ffe0b0'});
 casa('funeraria','FUNERÁRIA PAZ ETERNA',18.4,norte,0,6.6,5.6,0x45424e,{luz:0xe8d8a0,tinta:'#f0e4b8',porta:0x241c20});
 casa('posto','POSTO KM 13',-19,sul,Math.PI,6.4,5.2,0x9a8458,{luz:0x58c8ff,tinta:'#a8e0ff',treme:.45});
 casa('xerife','XERIFE',-6.6,sul,Math.PI,6.6,5.4,0x6a5040,{luz:0xffb040});
 casa('armazem','ARMAZÉM GERAL',6.4,sul,Math.PI,7.2,5.4,0x84603c,{luz:0xff9030});
 casa('abandonada','CASA 13',18.8,sul,Math.PI,5.8,5,0x56604a,{luz:0xff2a30,tinta:'#ff9088',treme:.5});
 // Rua do Alto (duas calçadas) e Beco do Sino
 for(const[tipo,nome,x,z,ry,w,d,cor,luz]of[
  ['oficina','FERRARIA',-26,-85,0,6,5.2,0x5a4a44,0xff6a20],['quarto','CORTIÇO',-13.6,-85.4,0,7,5.4,0x6a6258,0xffb040],['abandonada','ESCOLA VELHA',.2,-85.8,0,8,6,0x7a5a50,0xff2a30],['cozinha','PADARIA',13.8,-85,0,6.4,5.2,0x8a7050,0xffa040],['quarto','BARBEARIA',26,-84.6,0,5.4,4.8,0x586a78,0x7ae8ff],
  ['abandonada','CASA 21',-21.6,-72.9,Math.PI,5.6,4.6,0x56604a,0xe8d8a0],['cozinha','CASA 22',-7.4,-72.9,Math.PI,5.4,4.6,0x7a503c,0xf08a24],['quarto','CASA 23',6.2,-72.9,Math.PI,5.4,4.6,0x6c6450,0xffc878],['oficina','CARPINTARIA',21,-73.1,Math.PI,5.6,4.6,0x84603c,0xff9030],
  ['quarto','CASA 7',-19,-37.6,Math.PI,5.2,4.4,0x6a6058,0xffc878],['cozinha','CASA 8',20.4,-37.6,Math.PI,5.2,4.4,0x587a74,0xffb040]])casa(tipo,nome,x,z,ry,w,d,cor,{luz,treme:.2});
 // cabanas espalhadas pela ilha
 const dentro=['quarto','cozinha','oficina','quarto','abandonada','cozinha'];
 for(let i=0;i<6;i++){const[x,z]=sitio(SEGURO+14,NUCLEO-20,8.5);erguer(scene,prop,obstaculos,{tipo:dentro[i],nome:'Cabana',x,z,ry:Math.atan2(-x,-z)+R(-.7,.7),w:5,d:4.4,cor:um([0x8a7a40,0x7a503c,0x6c6450]),estilo:'cabana',luz:um([0xf08a24,0xffa040,0x7ae860,0xe86a30]),treme:.12})}
 pracas(scene,prop,obstaculos)}
// rua, bombas do posto, caixa d'água, forca, poço, postes e tralhas
function pracas(scene,prop,obstaculos){
 // tudo da rua é ampliado junto: posição, tamanho e o que barra
 const barra=(x,z,r,extra)=>obstaculos.push(Object.assign({x:cidX(x),z:cidZ(z),r:r*ESCALA},extra));
 const em=(x,z,r,f)=>{const g=prop(cidX(x),cidZ(z),0);g.scale.setScalar(ESCALA);f(g);if(r)barra(x,z,r);return g};
 const alto_=y=>1+(y-1)*ESCALA;
 const luz=(x,y,z,cor,forca,treme=.2,esc=2.6)=>{aura(scene,cidX(x),alto_(y),cidZ(z),esc*ESCALA,cor,.5);LUMES.push({x:cidX(x),y:alto_(y)-.2,z:cidZ(z),cor,forca:forca*1.12,treme,fase:R(0,9)})};
 const placa=(L,x,y,z)=>{L.position.set(cidX(x),alto_(y),cidZ(z));L.scale.setScalar(ESCALA);scene.add(L);return L};
 for(const s of[-1,1])em(-19+s*1.7,-53.2,.4,g=>{caixa(g,.5,1.5,.4,0xa83a30,0,.75,0);caixa(g,.56,.34,.46,0xd8d0c0,0,1.66,0);peca(g,new THREE.BoxGeometry(.3,.2,.02),E(0x70e8ff,1),0,1.1,-.22);vara(g,[.27,1,0],[.4,.4,-.2],.03,.03,0x16141a,4);tubo(g,.4,.45,.12,8,0x54545e,0,.06,0)});
 em(-19,-53.2,0,g=>{for(const s of[-1,1])caixa(g,.2,3.3,.2,0x54545e,s*2.9,1.65,0);caixa(g,7,.24,3.2,0x8a8478,0,3.4,0);caixa(g,7.1,.14,3.3,0xa83a30,0,3.24,0);for(const s of[-1,1])peca(g,new THREE.BoxGeometry(1.9,.07,.28),E(0xd0f0ff,1.25),s*1.6,3.14,0)});
 for(const s of[-1,1])barra(-19+s*2.9,-53.2,.2);luz(-20.6,3,-53.2,0x9ae0ff,1.7,.55,3.6);
 em(-25.2,-55.5,.35,g=>{caixa(g,.2,4.4,.2,0x54545e,0,2.2,0);caixa(g,1.7,1.1,.16,0xa83a30,0,4.5,0);placa(letreiro('GASOLINA',1.6,'#ffe0a0','#6a1410'),-25.2,5.5,-55.4)});luz(-25.2,4.5,-55.2,0xff3020,1.2,.6);
 // caixa d'água
 em(26.5,-65,1.5,g=>{for(const x of[-1.1,1.1])for(const z of[-1.1,1.1])vara(g,[x*1.2,0,z*1.2],[x*.8,4.4,z*.8],.14,.12,0x4a3028,5);for(const y of[1.5,3])for(const z of[-1.1,1.1])vara(g,[-1.2,y,z],[1.2,y+.5,z],.06,.06,0x4a3028,4);tubo(g,1.5,1.5,2,10,0x7a4a34,0,5.4,0);for(const y of[4.7,5.4,6.1])tubo(g,1.55,1.55,.1,10,0x34343e,0,y,0);peca(g,new THREE.ConeGeometry(1.75,1.1,10),F(0x4c2a24),0,6.95,0);lanternaVerde(g,0,4.1,1.5,.9)});luz(26.5,4.4,-63.5,0xff7020,1.4,.15);
 // forca
 em(-28.5,-57,0,g=>{caixa(g,3,.9,2.4,0x5c4030,0,.45,0);for(const x of[-1.3,1.3])caixa(g,.2,3,.2,0x4a2e24,x,2.4,0);caixa(g,3,.2,.2,0x4a2e24,0,3.9,0);for(const x of[-.55,.55]){tubo(g,.015,.015,1,3,0xb0986a,x,3.35,0);peca(g,new THREE.TorusGeometry(.17,.025,4,10),F(0xb0986a),x,2.7,0)}caveira(g,1.1,.9,.8,.9);corvoParado(g,-.9,4,0)});
 for(const x of[-29.4,-28.5,-27.6])barra(x,-57,.9);luz(-28.5,3.4,-56,0x8a40ff,1.3,.25);
 em(0,-55,.98,g=>{peca(g,new THREE.CylinderGeometry(.84,.9,.8,16,1,true),F(0x443a4a),0,.4,0);
  for(let f=0;f<3;f++)for(let i=0;i<14;i++){const a=(i+f*.5)/14*6.283,m=caixa(g,.34,.22,.13,um([0x544a5c,0x4a4252,0x5e5466,0x3e3846]),Math.sin(a)*(.885-f*.018),.14+f*.245,Math.cos(a)*(.885-f*.018));m.rotation.y=a+R(-.06,.06)}
  for(let i=0;i<13;i++){const a=i/13*6.283,m=caixa(g,.43,R(.15,.19),.3,um([0x665c70,0x5a5064,0x6e6478]),Math.sin(a)*.8,.86,Math.cos(a)*.8);m.rotation.y=a+R(-.05,.05)}
  for(const s of[-1,1])caixa(g,.13,1.8,.13,0x4a2e24,s*.75,1.2,0);for(const s of[-1,1])caixa(g,1.05,.08,1.1,0x4e302a,s*.42,2.25,0).rotation.z=-s*.55;vara(g,[0,2.2,0],[0,1.45,0],.012,.012,0xb0986a,3);tubo(g,.13,.1,.2,8,0x5c4030,0,1.36,0)});
 buraco(scene,cidX(0),1+.865*ESCALA,cidZ(-55),.68*ESCALA);// só a luz, sem o clarão: o plano dele cortava a boca do poço numa linha reta
 LUMES.push({x:cidX(0),y:alto_(1.8)-.2,z:cidZ(-55),cor:0x40ff80,forca:1.34,treme:.3,fase:R(0,9)});
 // postes da rua
 for(const[i,x]of[-26,-12.6,12.4,24.8].entries())for(const z of[-57.6,-52.2]){if((i%2===0)!==(z<-55))continue;const cor=[0xff3a28,0xffa030,0x8a50ff,0x50ff90][i];em(x,z,.18,g=>{vara(g,[0,0,0],[.04,3.1,0],.09,.06,0x34242a);vara(g,[0,3.05,0],[.6,3.15,0],.045,.035,0x34242a);tubo(g,.008,.008,.24,3,0x30303c,.58,3,0);peca(g,cil(.12,.16,.34,6),E(cor,1.5),.58,2.72,0);peca(g,new THREE.ConeGeometry(.24,.18,6),F(0x30303c),.58,2.98,0)});luz(x+.58,2.7,z,cor,1.55,i===0?.55:.2,3)}
 // Rua do Alto: postes, tralhas e placas das esquinas
 for(const[i,x]of[-20,-6.8,7,19.6].entries()){const cor=[0x8a50ff,0xffa030,0x50ff90,0xff3a28][i];em(x,-77.2,.18,g=>{vara(g,[0,0,0],[.04,3.1,0],.09,.06,0x34242a);vara(g,[0,3.05,0],[.6,3.15,0],.045,.035,0x34242a)});luz(x+.6,2.95,-77.2,cor,1.2,.3,2)}
 for(const[x,z]of[[27.8,-78.2]])em(x,z,.55,g=>{barril(g,0,0);caixote(g,.8,0,.15,.6)});
 for(const[x,z,nome]of[[-0.6,-60.8,'RUA DO ALTO'],[10.4,-77.4,'BECO DO SINO']]){em(x,z,.12,g=>vara(g,[0,0,0],[0,2.2,0],.07,.06,0x4a2e24));placa(letreiro(nome,1.7),x,2.35,z+.08)}
 // tralhas, amarradouros e velas
 for(const[x,z]of[[-12.4,-59],[13,-50.4]])em(x,z,.55,g=>{barril(g,0,0);if(Math.random()<.6){caixote(g,.8,0,.15,.6);barra(x+.8,z+.15,.42)}});
 for(const[x,z]of[[-14.5,-57.4],[11.5,-52.4],[-.8,-58.2]])em(x,z,0,g=>{for(const s of[-.9,.9]){tubo(g,.08,.09,1,6,0x4a2e24,s,.5,0);barra(x+s,z,.15,{baixo:true})}vara(g,[-1,.95,0],[1,.95,0],.06,.06,0x6a4434,5)});
 for(const[x,z]of[[1.8,-53],[-2.2,-57.2],[24.5,-53.5],[-12,-54.4],[13.4,-56.8]]){em(x,z,0,g=>{vela(g,0,0,0,.32);vela(g,.2,0,.12,.2);caveira(g,-.22,0,-.08,.8)});aura(scene,cidX(x),1+.45*ESCALA,cidZ(z),1.3*ESCALA,0xffa028,.45)}
 // caminhonetes abandonadas, em tamanho de verdade
 for(const[rmin,rmax]of[[110,170],[170,240]]){const q=pontoLivre(rmin,rmax,obstaculos);if(!q)continue;const wx=q[0],wz=q[1],ry=q[2],g=prop(wx,wz,0);g.rotation.y=ry;for(const[a,b,r]of ADERECOS[3](g))obstaculos.push({x:wx+Math.cos(ry)*a+Math.sin(ry)*b,z:wz-Math.sin(ry)*a+Math.cos(ry)*b,r})}
 // arcos de entrada
 for(const s of[-1,1]){const x=s*31.5;em(x,-55,0,g=>{for(const z of[-4.2,4.2]){caixa(g,.34,4.4,.34,0x4a2e24,0,2.2,z);caveira(g,0,4.35,z,1.1)}caixa(g,.26,.3,8.8,0x4a2e24,0,4,0)});for(const z of[-59.2,-50.8])barra(x,z,.3);
  const L=placa(letreiro('POUSO DAS ALMAS',4.6),x+s*.18,3.3,-55);L.rotation.y=s*Math.PI/2;const L2=L.clone();L2.position.x=cidX(x-s*.18);L2.rotation.y=-s*Math.PI/2;scene.add(L2);luz(x,3.9,-55,0xffc070,1,.2,2)}
 barra(0,-55,4,{off:true})}
// o fundo do poço não existe na malha: para cada ponto da boca, calcula onde o olhar bateria lá dentro
function buraco(scene,x,y,z,raio){const u={tempo:{value:0},olho:{value:new THREE.Vector3()},centro:{value:new THREE.Vector2(x,z)},raio:{value:raio}};
 const mat=new THREE.MeshBasicMaterial({color:0xffffff});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=`uniform float tempo,raio;uniform vec2 centro;uniform vec3 olho;varying vec3 vP;
  float sorte(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`+s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );',`vec3 d=normalize(vP-olho);vec2 o=vP.xz-centro;float A=max(dot(d.xz,d.xz),1e-5),B=dot(o,d.xz),C=dot(o,o)-raio*raio;
  float tp=(-B+sqrt(max(B*B-A*C,0.)))/A,fundo=2.3,baixo=max(-d.y,1e-4),h=baixo*tp;vec3 cor;
  if(h<fundo){vec2 p=o+d.xz*tp;float a=atan(p.y,p.x)/6.2832*16.,fi=h*4.2,col=a+mod(floor(fi),2.)*.5;float junta=smoothstep(.0,.09,fract(col))*smoothstep(.0,.16,fract(fi));
   vec3 pedra=vec3(.27,.22,.3)*(.65+.55*sorte(vec2(floor(col),floor(fi))))*mix(.35,1.,junta);cor=pedra*exp(-h*1.25)+vec3(.05,.5,.17)*pow(smoothstep(.25,fundo,h),1.8)*(.5+.5*junta);}
  else{vec2 p=o+d.xz*(fundo/baixo);float r=length(p)/raio;float o1=sin(p.x*7.+tempo*1.4)*sin(p.y*6.-tempo*1.1),o2=sin(r*18.-tempo*2.3);
   cor=mix(vec3(.16,1.,.36),vec3(.02,.3,.12),clamp(.45+.4*o1+.18*o2,0.,1.))*(1.05-.4*r*r);
   float bolha=step(.985,sorte(floor(p*11.)+floor(tempo*1.7)));cor+=vec3(.35,.7,.35)*bolha;}
  vec4 diffuseColor=vec4(cor,opacity);`)};
 const m=new THREE.Mesh(new THREE.CircleGeometry(raio*1.06,28),mat);m.rotation.x=-1.5708;m.position.set(x,y,z);// o three só entrega cameraPosition a alguns materiais: o olho vai por conta própria
 m.onBeforeRender=(r,cena,cam)=>{u.tempo.value=performance.now()/1000%600;u.olho.value.setFromMatrixPosition(cam.matrixWorld)};scene.add(m);return m}
function corvoParado(g,x,y,z){bola(g,.15,0x141014,x,y+.15,z).scale.set(.85,.85,1.4);bola(g,.09,0x181318,x,y+.28,z+.16);peca(g,new THREE.ConeGeometry(.035,.14,5),F(0x4a342a),x,y+.26,z+.3).rotation.x=1.65}

// ---------- funcionamento ----------
function criarCasasVivas(scene,obstaculos){
 const _l={u:0,v:0};
 const local=(c,p)=>{const dx=p.x-c.x,dz=p.z-c.z;return{u:(c.cos*dx-c.sin*dz)/c.s,v:(c.sin*dx+c.cos*dz)/c.s}};
 const dentroDe=(c,p,folga=0)=>{const l=local(c,p);return Math.abs(l.u)<c.w/2-folga&&Math.abs(l.v)<c.d/2-folga};
 const dentro=p=>{for(const c of CASAS)if(Math.abs(p.x-c.x)<11&&Math.abs(p.z-c.z)<11&&dentroDe(c,p))return c;return null};
 const nivel=(c,p)=>c.andares>1&&p.y!==undefined&&p.y-c.y>1.5*c.s?1:0;
 const abrigado=p=>{const c=dentro(p);return c&&!c.aberta?c:null};
 // altura do chão dentro de uma casa: o mais alto que se alcança com um passo
 // escada da frente: quando o piso fica acima do terreno, sobe-se por ela
 function naFrente(x,z){for(const c of CASAS){const r=c.frente;if(!r||Math.abs(x-c.x)>16||Math.abs(z-c.z)>16)continue;const l=local(c,{x,z});if(Math.abs(l.u)<r.larg/2&&l.v>=c.d/2-.12&&l.v<c.d/2+r.L){const t=Math.max(0,(l.v-c.d/2)/r.L),topo=c.y+.07*c.s;return Math.max(altura(x,z),topo-(topo-r.pe)*t)}}return null}
 function piso(x,z,y){const c=dentro({x,z});if(!c)return naFrente(x,z);let h=c.y+.07*c.s;const e=c.escada;if(!e)return h;const l=local(c,{x,z}),ate=(y===undefined?c.y:y)+.55,naEscada=l.u>e.uS-.1&&l.v<e.v0&&l.v>e.v1;
  if(naEscada){const r=c.y+(.07+ANDAR*(e.v0-l.v)/(e.v0-e.v1))*c.s;if(r<=ate)h=Math.max(h,r)}else{const s=c.y+(ANDAR+.07)*c.s;if(s<=ate)h=s}return h}
 // para onde uma criatura deve andar agora para chegar até q, contornando paredes, porta e escada
 function rumo(p,q){const a=dentro(p),b=dentro(q);if(a&&a===b){if(!a.escada)return q;const e=a.escada,l=local(a,p),meio=l.u>e.uS-.1&&l.v<e.v0&&l.v>e.v1,la=nivel(a,p),lb=nivel(a,q),pe=a.mundo(e.um,e.v0+.65),topo=a.mundo(e.um,e.v1-.65);
   if(meio&&(p.y-a.y>.15))return lb?topo:pe;if(la!==lb){const ini=la?topo:pe,fim=la?pe:topo;return Math.hypot(p.x-ini.x,p.z-ini.z)>.55?ini:fim}return q}
  if(a){if(nivel(a,p)){const e=a.escada,l=local(a,p),topo=a.mundo(e.um,e.v1-.65);return l.u>e.uS-.1&&l.v<e.v0&&l.v>e.v1?a.mundo(e.um,e.v0+.65):Math.hypot(p.x-topo.x,p.z-topo.z)>.55?topo:a.mundo(e.um,e.v0+.65)}const l=local(a,p);return Math.abs(l.u)<.45&&l.v>a.d/2-1.5?a.mundo(0,a.d/2+1.3):a.mundo(0,a.d/2-1)}
  if(b)return ateAPorta(b,p,0)||b.mundo(0,b.d/2-1);return q}
 function ateAPorta(c,p,lado){const l=local(c,p),d2=c.d/2,w2=c.w/2;
  if(l.v<d2+.35){const s=l.u<0?-1:1;if(Math.abs(l.u)<w2+.7)return c.mundo(s*(w2+1.3),Math.max(-d2-1.3,Math.min(l.v,d2)));return c.mundo(s*(w2+1.3),d2+1.3)}
  if(Math.abs(l.u-lado)>.45||l.v>d2+1.6)return c.mundo(lado,d2+1.1);return null}
 const frente=c=>c.mundo(0,c.d/2);
 function porta(c,aberta,mudo){if(c.aberta===aberta)return;c.aberta=aberta;for(const o of c.portas)o.off=aberta;if(!mudo){const p=frente(c);som.tocar(aberta?'abrir':'fechar',clamp(1-Math.hypot(p.x-ultimo.x,p.z-ultimo.z)/22,0,1))}}
 const ultimo={x:0,z:0};let seq=0,aviso_=null;
 const perto=p=>CASAS.find(c=>{const f=frente(c);return Math.hypot(f.x-p.x,f.z-p.z)<2.4&&(p.y===undefined||p.y-c.y<2.1)});
 const dica=p=>{const c=perto(p);return c?'<kbd>E</kbd> '+(c.aberta?'Fechar':'Abrir')+' a porta':''};
 const zonaPorta=(c,p)=>{if(p.y!==undefined&&p.y-c.y>2.2)return false;const l=local(c,p);if(Math.abs(l.u)>VAO/2+.35)return false;const r=l.v-c.d/2;return Math.abs(r)<.55||(c.lado>0?(r<0&&r>-1.75):(r>0&&r<1.75))};
 function usar(p){const c=perto(p);if(!c)return false;if(c.aberta&&(zonaPorta(c,p)||(api.ocupado&&api.ocupado(c)))){if(api.recusa)api.recusa();return true}
  if(!c.aberta){const l=local(c,p);c.lado=l.v>c.d/2?1:-1}porta(c,!c.aberta);api.ultima=[c.id,c.aberta?1:0,Date.now()%1e7+(++seq)];return true}
 // poções esquecidas lá dentro
 let magia=null;
 function abastecer(c){const n=Math.random()<.45?0:Math.random()<.75?1:2;for(let i=0;i<n;i++){const alto=c.andares>1&&i===0,u=R(-c.w/2+1.2,c.andares>1?c.w/2-2.8:c.w/2-1.2),v=alto?R(0,1):R(-.2,c.d/2-1.1),p=c.mundo(u,v),it=magia.item('pocao',p.x,p.z,false,c.y+(alto?ANDAR*c.s:0)+.75);it.casa=c;c.pocoes.push(it)}}
 function ligar(m){magia=m;for(const c of CASAS)abastecer(c)}
 // pontos de luz reais, poucos, sempre nos lumes mais próximos
 const focos=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xffffff,0,12.5,1.6);scene.add(l);return{l,alvo:null,k:0}});let rever=0,quantos=4;
 function atualizar(dt,t,hp,noite=1){ultimo.x=hp.x;ultimo.z=hp.z;const aqui=dentro(hp);
  for(const c of CASAS){c.k+=((c.aberta?1:0)-c.k)*Math.min(1,dt*7);c.eixo.rotation.y=c.k*1.95*c.lado;const d=Math.hypot(c.x-hp.x,c.z-hp.z),v=d<48;c.pivo.visible=v;
   const meu=aqui===c,cima=meu&&nivel(c,hp)===1;const tapa=!meu||api.primeira;for(const m of c.malhasTeto)m.visible=v&&tapa;for(const m of c.malhasAlto)m.visible=v&&(tapa||cima);if(c.soltos)for(const m of c.soltos)m.visible=v&&tapa;
   if(magia){c.pocoes=c.pocoes.filter(i=>!i.saindo);if(!c.pocoes.length&&d>45){if((c.espera+=dt)>110){c.espera=0;abastecer(c)}}else c.espera=0}}
  if((rever-=dt)<=0){rever=.35;const l=LUMES.filter(q=>Math.hypot(q.x-hp.x,q.z-hp.z)<24&&(!q.casa||aqui===q.casa||Math.hypot(q.x-hp.x,q.z-hp.z)<13)).sort((a,b)=>Math.hypot(a.x-hp.x,a.z-hp.z)-(a.casa===aqui&&aqui?9:0)-(Math.hypot(b.x-hp.x,b.z-hp.z)-(b.casa===aqui&&aqui?9:0))).slice(0,quantos);
   for(const f of focos)if(f.alvo&&!l.includes(f.alvo))f.alvo=null;for(const q of l)if(!focos.some(f=>f.alvo===q)){const f=focos.find(f=>!f.alvo&&f.k<.05)||focos.find(f=>!f.alvo);if(f){f.alvo=q;f.k=0;f.l.position.set(q.x,q.y,q.z);f.l.color.setHex(q.cor)}}}
  for(const f of focos){f.k+=((f.alvo?1:0)-f.k)*Math.min(1,dt*5);const q=f.alvo;if(!q){f.l.intensity*=f.k;continue}const falha=Math.sin(t*23+q.fase)*Math.sin(t*7.1+q.fase*2)>.78?1-q.treme*1.7:1;f.l.intensity=q.forca*f.k*(1+Math.sin(t*9+q.fase)*q.treme*.35)*Math.max(.08,falha)*(q.casa?1:.35+noite*.65)}}
 // há parede, porta fechada ou um andar inteiro entre os dois pontos?
 function separa(p,q){const a=dentro(p),b=dentro(q);if(a===b)return !!a&&!!a.escada&&p.y!==undefined&&q.y!==undefined&&Math.abs(p.y-q.y)>2.2;if(a&&b)return true;const c=a||b;if(!c.aberta)return true;const f=frente(c);return !(Math.hypot(p.x-f.x,p.z-f.z)<2.5&&Math.hypot(q.x-f.x,q.z-f.z)<2.5)}
 const api={zonaPorta,separa,lista:CASAS,local,dentro,dentroDe,nivel,abrigado,piso,rumo,ateAPorta,frente,porta,dica,usar,perto,ligar,atualizar,ultima:null,primeira:false,poucas(n){quantos=Math.min(4,Math.max(2,n+1));focos.forEach((f,i)=>f.l.visible=i<quantos)}};
 return api}
