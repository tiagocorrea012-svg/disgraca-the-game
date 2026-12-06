'use strict';
// Sebo, o cão dócil: mora na casinha à beira da cidade. Com 10 ossos (caem dos esqueletos) vira companheiro.
const CAO={preco:10,x:10,z:19,dano:11,alcance:9};
// casinha de cachorro, usada também nas moradas das regiões; a boca olha para +z
function casinhaCao(g){const M=0x7a4a32,E=0x4a2c1e,T=0x5a2c38;for(const s of[-1,1]){caixa(g,.08,.8,1.1,M,s*.52,.4,0);caixa(g,.3,.8,.08,M,s*.39,.4,.55);const t=caixa(g,.86,.08,1.34,T,s*.34,1.04,0);t.rotation.z=-s*.62}
 caixa(g,1.04,.8,.08,M,0,.4,-.55);caixa(g,.5,.16,.08,M,0,.74,.55);caixa(g,.46,.66,.04,0x140c14,0,.33,.49);caixa(g,1.16,.08,1.18,E,0,.02,0);caixa(g,.34,.12,.03,0xd8ccae,0,.9,.6);
 const p=peca(g,new THREE.CylinderGeometry(.17,.13,.09,8),F(0x8a3a30),.82,.05,.75);p.castShadow=false;for(let i=0;i<3;i++)vara(g,[.74+i*.07,.11,.7],[.8+i*.07,.12,.84],.018,.018,0xe8dcc0,4)}
// corpo low poly do cão, de frente para +z
function modeloCao(){const g=new THREE.Group(),P=0x9a6a40,C=0xd8b890,E=0x5a3a26,corpo=G(g,0,.42,0);
 caixa(corpo,.34,.3,.62,P,0,0,-.04);caixa(corpo,.38,.34,.3,P,0,.02,.19);caixa(corpo,.26,.1,.34,C,0,-.15,.16);caixa(corpo,.36,.06,.1,0x9a2a2a,0,.17,.33);bola(corpo,.035,0xd8b040,0,.08,.4);
 const cabeca=G(corpo,0,.28,.42);caixa(cabeca,.3,.27,.26,P,0,0,0);caixa(cabeca,.17,.13,.2,C,0,-.055,.2);caixa(cabeca,.08,.06,.05,0x201418,0,-.01,.31);
 for(const s of[-1,1]){bola(cabeca,.028,0x1a1014,s*.08,.05,.135);bola(cabeca,.008,0xffffff,s*.072,.062,.158);const o=G(cabeca,s*.17,.1,-.02);caixa(o,.07,.2,.12,E,s*.015,-.08,0);o.rotation.z=s*.25}
 const lingua=caixa(cabeca,.07,.02,.1,0xe86a7a,0,-.13,.24);
 const patas=[];for(const[x,z]of[[-.12,.22],[.12,.22],[-.12,-.24],[.12,-.24]]){const o=G(corpo,x,-.1,z);caixa(o,.1,.32,.11,P,0,-.14,0);caixa(o,.12,.07,.15,C,0,-.29,.02);patas.push(o)}
 const rabo=G(corpo,0,.1,-.36);vara(rabo,[0,0,0],[0,.24,-.17],.055,.025,P,5);bola(rabo,.035,C,0,.25,-.175);
 g.traverse(m=>{if(m.isMesh)m.castShadow=true});return{g,corpo,cabeca,patas,rabo,lingua}}

function criarCao(ctx){const{scene,heroi,J,selvagens,casas,obstaculos}=ctx;
 const livre=(x,z,f)=>altura(x,z)>.2&&!casas.dentro({x,z})&&obstaculos.every(o=>o.off||Math.hypot(o.x-x,o.z-z)>(o.r||0)+f);
 let cx=CAO.x,cz=CAO.z;busca:for(let r=0;r<16;r+=1)for(let a=0;a<6.28;a+=.5){const x=CAO.x+Math.cos(a)*r,z=CAO.z+Math.sin(a)*r;if(livre(x,z,1.6)){cx=x;cz=z;break busca}}
 const casa=new THREE.Group();casa.position.set(cx,altura(cx,cz),cz);casa.rotation.y=Math.atan2(-cx,-cz);casinhaCao(casa);scene.add(casa);obstaculos.push({x:cx,z:cz,r:.75});
 const ponto={x:cx+Math.sin(casa.rotation.y)*1.5,z:cz+Math.cos(casa.rotation.y)*1.5};
 const c=modeloCao();scene.add(c.g);c.g.position.set(ponto.x,altura(ponto.x,ponto.z),ponto.z);
 let t=0,mordida=0,latido=0,eraMeu=null;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const perto=()=>dist(c.g.position,heroi.position)<2.2;
 function dica(){if(J.cao||!perto())return'';const n=ctx.materiais().osso|0;return n>=CAO.preco?'<kbd>E</kbd> Dar '+CAO.preco+' ossos ao cão':'Um cão manso · ele quer ossos ('+n+'/'+CAO.preco+')'}
 function usar(){if(J.cao||!perto())return false;const m=ctx.materiais();if(!J.adm&&(m.osso|0)<CAO.preco){ctx.aviso('Faltam ossos · derrube esqueletos ('+(m.osso|0)+'/'+CAO.preco+')',2.5);som.tocar('latido',.7);return true}
  if(!J.adm)m.osso-=CAO.preco;J.cao=true;som.tocar('latido');ctx.aviso('Sebo agora anda com você',4);ctx.selar(c.g.position.x,c.g.position.z);ctx.adotou();ctx.salvar();return true}
 function irPara(x,z,vel,dt,parar){const p=c.g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<=parar)return 0;const passo=Math.min(d-parar,vel*dt);p.x+=dx/d*passo;p.z+=dz/d*passo;ctx.empurrar(p,.28);virar(Math.atan2(dx,dz),dt*12);return passo/Math.max(dt,1e-3)}
 function virar(a,k){const r=c.g.rotation;r.y+=Math.atan2(Math.sin(a-r.y),Math.cos(a-r.y))*Math.min(1,k)}
 function atualizar(dt){t+=dt;mordida=Math.max(0,mordida-dt);latido=Math.max(0,latido-dt);const p=c.g.position,h=heroi.position;let v=0,sentado=false,alvo=null;
  // ao trocar de sobrevivente, quem não adotou volta a achar o cão na casinha
  if(eraMeu!==J.cao){if(!J.cao){p.set(ponto.x,altura(ponto.x,ponto.z),ponto.z)}else if(eraMeu===null)p.set(h.x-1,h.y,h.z-1);eraMeu=J.cao}
  if(!J.cao){sentado=true;if(dist(p,h)<7)virar(Math.atan2(h.x-p.x,h.z-p.z),dt*4)}
  else{if(dist(p,h)>30){p.set(h.x-Math.sin(heroi.rotation.y)*1.6,h.y,h.z-Math.cos(heroi.rotation.y)*1.6)}
   let melhor=CAO.alcance;for(const e of selvagens){if(!(e.furia>0)||e.surge>0)continue;const d=dist(e.h.position,h);if(d<melhor){melhor=d;alvo=e}}
   if(alvo){v=irPara(alvo.h.position.x,alvo.h.position.z,7.2,dt,1);if(dist(p,alvo.h.position)<1.35&&mordida<=0){mordida=1.1;som.tocar('latido',.55);ctx.ferir(alvo,CAO.dano)}
    else if(latido<=0){latido=4;som.tocar('latido',.5)}}
   else{const d=dist(p,h);v=irPara(h.x,h.z,d>7?8:d>3.5?4.6:2.4,dt,1.9);sentado=v===0}}
  p.y=ctx.chao(p.x,p.z,J.cao?h.y:p.y);c.g.visible=dist(p,h)<60;
  const corre=Math.min(1,v/5),f=t*(6+v*1.7);c.patas.forEach((o,i)=>{const trasPata=i>1;o.rotation.x=v>0?Math.sin(f+(i===0||i===3?0:Math.PI))*(.45+corre*.4):sentado&&trasPata?-1.25:0});
  c.corpo.rotation.x+=((sentado?-.34:0)-c.corpo.rotation.x)*Math.min(1,dt*8);c.corpo.position.y=(sentado?.37:.42)+(v>0?Math.abs(Math.sin(f))*.05*corre:Math.sin(t*3)*.006);
  c.rabo.rotation.z=Math.sin(t*(J.cao&&!alvo?13:7))*(dist(p,h)<5?.65:.25);c.cabeca.rotation.x=(sentado?.3:0)+(mordida>.85?.5:0);c.cabeca.rotation.z=!J.cao&&dist(p,h)<4?Math.sin(t*1.4)*.16:0;c.lingua.visible=Math.sin(t*.7)>-.3}
 return{usar,dica,atualizar,casa:{x:cx,z:cz},g:c.g}}
