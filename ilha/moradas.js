'use strict';
// Moradas das regiões: em cada uma, a cabana do lenhador (com lenha e cepo), uma casa a mais e uma casinha de cachorro.
function lenhaFora(g){const C=[0x6a4428,0x7a5030,0x5a3a22];for(let f=0;f<3;f++)for(let i=0;i<5-f;i++){const x=-.8+i*.34+f*.17;girar(tubo(g,.16,.16,1.1,7,C[(i+f)%3],x,.17+f*.28,0),1.5708,0,0);for(const s of[-1,1])girar(tubo(g,.11,.11,.02,7,0xd8a878,x,.17+f*.28,s*.56),1.5708,0,0)}
 tubo(g,.34,.4,.5,9,0x5a3a22,1.7,.25,.2);tubo(g,.33,.33,.02,9,0xd8a878,1.7,.51,.2);vara(g,[1.62,.55,.2],[2.15,1.15,.2],.035,.035,0x8a5a34,5);const l=caixa(g,.1,.2,.28,0x9aa0a8,1.62,.62,.2);l.rotation.z=.75;
 for(const[x,z]of[[1.2,.9],[2.3,-.5],[-1.5,.8]])girar(tubo(g,.11,.11,.5,6,C[1],x,.11,z),1.5708,x,0)}
function construirMoradas(scene,prop,obstaculos){const E=ESCALA;
 const livre=(x,z,r)=>{if(naTrilha(x,z,r*.8)||CASAS.some(c=>Math.hypot(c.x-x,c.z-z)<r+6))return false;let a=altura(x,z),b=a;for(let i=0;i<8;i++){const h=altura(x+Math.cos(i*.785)*r,z+Math.sin(i*.785)*r);a=Math.min(a,h);b=Math.max(b,h)}
  return a>.45&&b-a<1.1&&!obstaculos.some(o=>Math.hypot(o.x-x,o.z-z)<(o.r||0)+r)};
 const achar=(q,ini,r)=>{for(let d=q.r*.72;d<q.r+22;d+=2.5)for(let i=0;i<24;i++){const a=ini+i*.262,x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d;if(livre(x,z,r))return[x,z]}return null};
 REGIOES.forEach((q,n)=>{const olha=(x,z)=>Math.atan2(q.x-x,q.z-z);
  for(const[tipo,nome,w,d,cor,ini]of[['oficina','Cabana do Lenhador',5.2,4.6,0x6a4a30,n*1.7+.6],[['quarto','cozinha','abandonada'][n%3],'Casa da região',4.8,4.2,[0x7a503c,0x6c6450,0x8a7a40][n%3],n*1.7+3.6]]){
   const r=Math.hypot(w,d)*E/2+.9,p=achar(q,ini,r);if(!p)continue;const[x,z]=p,ry=olha(x,z),c=erguer(scene,prop,obstaculos,{tipo,nome,x,z,ry,w,d,cor,estilo:'cabana',luz:[0xf08a24,0xffa040,0x7ae860][n%3],treme:.14});
   obstaculos.push({x,z,r:r-.6,off:true});
   const lado=nome==='Cabana do Lenhador'?1:-1,m=c.mundo(lado*(w/2+1.5),d*.1);if(altura(m.x,m.z)>.4&&!naTrilha(m.x,m.z,1)){const g=prop(m.x,m.z,0);g.position.y=altura(m.x,m.z);g.rotation.y=ry+(lado>0?1.5708:.5);if(lado>0){lenhaFora(g);obstaculos.push({x:m.x,z:m.z,r:1.25,baixo:true})}else{casinhaCao(g);obstaculos.push({x:m.x,z:m.z,r:.75})}}}})}
