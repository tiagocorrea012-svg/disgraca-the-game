'use strict';
// Surgir e sumir em linhas de luz; projéteis e respingos dos golpes.
const texBrilho=texturaCanvas(64,(g,n)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)});
const magias=[],_arestas=new Map();
const arestas=g=>{let a=_arestas.get(g.uuid);if(!a){a=new THREE.EdgesGeometry(g,22);_arestas.set(g.uuid,a)}return a};
const faixa=(t,a,b)=>suave(clamp((t-a)/(b-a),0,1));
// o corpo é primeiro desenhado em arestas brilhantes, de baixo para cima, e a matéria surge por dentro; fitas de luz sobem em espiral
function materializar(cena,obj,modo='surge',dura=1.8,cor=0x7fd4e0,aoFim){
 for(let i=magias.length-1;i>=0;i--)if(magias[i].obj===obj)encerrar(i);
 obj.updateMatrixWorld(true);const malhas=[];obj.traverseVisible(o=>{if(o.isMesh)malhas.push(o)});
 const cx=new THREE.Box3();malhas.forEach(m=>{if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();cx.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))});
 const y0=cx.min.y,H=Math.max(.3,cx.max.y-y0),c=cx.getCenter(new THREE.Vector3()),raio=clamp(Math.max(cx.max.x-cx.min.x,cx.max.z-cx.min.z)*.6,.4,1.4),v=new THREE.Vector3();
 const partes=malhas.map(m=>{m.getWorldPosition(v);const original=m.material,mat=original.clone();mat.transparent=true;mat.opacity=0;
  const linha=new THREE.LineSegments(arestas(m.geometry),new THREE.LineBasicMaterial({color:new THREE.Color(cor).lerp(new THREE.Color(0xffffff),.35),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));linha.userData.efeito=1;m.material=mat;m.add(linha);return{m,original,mat,linha,base:original.opacity,h:clamp((v.y-y0)/H,0,1)}});
 const fitas=[];for(let i=0;i<9;i++){const n=26,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const l=new THREE.Line(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));l.frustumCulled=false;cena.add(l);fitas.push({l,n,a:i/9*6.283+R(-.3,.3),atraso:R(0,.22),r:raio*R(.9,1.7),v:R(.8,1.5)*(i%2?1:-1)})}
 const brilho_=new THREE.Sprite(new THREE.SpriteMaterial({map:texBrilho,color:cor,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));brilho_.position.set(c.x,y0+H*.5,c.z);brilho_.scale.set(raio*4,H*2.2,1);cena.add(brilho_);
 const e={cena,obj,modo,dura,k:0,partes,fitas,halo:brilho_,y0,H,c,cor:new THREE.Color(cor),aoFim};magias.push(e);passo(e,0);return e}
function passo(e,dt){e.k=Math.min(1,e.k+dt/e.dura);const k=e.k,some=e.modo==='some';
 for(const p of e.partes){if(some){const t=k-(1-p.h)*.3;p.linha.material.opacity=faixa(t,0,.25)*(1-faixa(t,.42,.7));p.mat.opacity=p.base*(1-faixa(t,.12,.45))}
  else{const t=k-p.h*.36;p.linha.material.opacity=faixa(t,0,.18)*(1-faixa(t,.4,.64));p.mat.opacity=p.base*faixa(t,.24,.6)}p.mat.depthWrite=p.mat.opacity>.5}
 for(const f of e.fitas){const q=clamp((k-f.atraso)/(1-f.atraso),0,1),P=f.l.geometry.attributes.position,C=f.l.geometry.attributes.color,forca=Math.sin(q*Math.PI);
  for(let i=0;i<f.n;i++){const s=clamp(q*1.35-i*.013,0,1),a=f.a+s*6.5*f.v,r=some?f.r*(.45+s*1.2):f.r*(1.15-s*.75),y=e.y0+(some?e.H*.2+s*(e.H+1.1):s*e.H*1.15);
   P.setXYZ(i,e.c.x+Math.cos(a)*r,y,e.c.z+Math.sin(a)*r);const b=forca*(1-i/f.n)*1.5;C.setXYZ(i,e.cor.r*b+b*.18,e.cor.g*b+b*.18,e.cor.b*b+b*.18)}P.needsUpdate=C.needsUpdate=true}
 e.halo.material.opacity=Math.sin(k*Math.PI)*.34}
function encerrar(i){const e=magias[i];magias.splice(i,1);for(const p of e.partes){p.m.material=p.original;p.m.remove(p.linha);p.linha.material.dispose();p.mat.dispose();if(e.modo==='some'&&e.k>=1)p.m.visible=false}
 for(const f of e.fitas){e.cena.remove(f.l);f.l.geometry.dispose();f.l.material.dispose()}e.cena.remove(e.halo);e.halo.material.dispose();if(e.k>=1&&e.aoFim)e.aoFim()}

// ---------- projéteis e poças ----------
const projeteis=[];
const brilho=(cor,op,esc)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texBrilho,color:cor,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.set(esc,esc,1);return s};
function lancarOrbe(cena,de,para,aoChegar,cor=0xff2a2a){const g=new THREE.Group();
 const nucleo=new THREE.Mesh(new THREE.IcosahedronGeometry(.12,0),new THREE.MeshBasicMaterial({color:cor}));g.add(nucleo,brilho(cor,.9,.8));
 g.position.copy(de);cena.add(g);projeteis.push({tipo:'orbe',cor,cena,g,nucleo,de:de.clone(),para:para.clone(),k:0,dura:Math.max(.2,de.distanceTo(para)/11),rastro:[],aoChegar});return g}
function poca(cena,p,chao,cor,emissivo,dura,gotas,salta){const gp=new THREE.RingGeometry(.001,R(.32,.48),11,4);gp.rotateX(-Math.PI/2);const m=new THREE.Mesh(gp,new THREE.MeshStandardMaterial({color:cor,emissive:emissivo,emissiveIntensity:.8,roughness:.2,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 m.position.set(p.x,chao+.04,p.z);assentavel(m,.09);m.scale.setScalar(.01);cena.add(m);const gs=[];
 for(let i=0;i<gotas;i++){const g=new THREE.Mesh(new THREE.TetrahedronGeometry(.035),new THREE.MeshBasicMaterial({color:emissivo||cor}));g.position.set(p.x+R(-.12,.12),p.y+R(0,.15),p.z+R(-.12,.12));g.userData.v=new THREE.Vector3(R(-1,1)*salta,R(-.4,.4)+salta*2,R(-1,1)*salta);cena.add(g);gs.push(g)}
 projeteis.push({tipo:'poca',cena,poca:m,gotas:gs,chao,k:0,dura})}
const veneno=(cena,p,chao)=>poca(cena,p,chao,0x4acf1a,0x2a8a0a,4.5,8,0);
const respingo=(cena,p,chao)=>poca(cena,p,chao,BLOOD,0,3,8,1);
function atualizarProjeteis(dt){for(let i=projeteis.length-1;i>=0;i--){const o=projeteis[i];o.k+=dt/o.dura;
 if(o.tipo==='orbe'){if(!o.chegou){const q=Math.min(1,o.k);o.g.position.lerpVectors(o.de,o.para,q);o.g.position.y+=Math.sin(q*Math.PI)*.35;o.nucleo.rotation.set(o.k*9,o.k*7,0);
   const s=brilho(o.cor===0xff2a2a?0x8a0a10:o.cor,.6,.34);s.position.copy(o.g.position);o.cena.add(s);o.rastro.push(s);
   if(o.k>=1){o.chegou=true;o.cena.remove(o.g);o.nucleo.geometry.dispose();if(o.aoChegar)o.aoChegar(o.para)}}
  for(const s of o.rastro){s.material.opacity-=dt*2.2;s.scale.multiplyScalar(1-dt*1.5)}
  while(o.rastro.length&&o.rastro[0].material.opacity<=0){const s=o.rastro.shift();o.cena.remove(s);s.material.dispose()}
  if(o.chegou&&!o.rastro.length)projeteis.splice(i,1)}
 else{for(const g of o.gotas){if(!g.visible)continue;g.userData.v.y-=dt*9;g.position.addScaledVector(g.userData.v,dt);g.rotation.x+=dt*6;if(g.position.y<o.chao)g.visible=false}
  o.poca.scale.setScalar(.01+Math.min(1,o.k*5));o.poca.material.opacity=.9*Math.min(1,(1-o.k)*3);
  if(o.k>=1){o.cena.remove(o.poca);o.poca.geometry.dispose();o.poca.material.dispose();for(const g of o.gotas){o.cena.remove(g);g.geometry.dispose();g.material.dispose()}projeteis.splice(i,1)}}}}
// efeito do golpe no instante do impacto. Devolve true quando o dano chega depois (projétil)
function efeitoGolpe(cena,b,alvo,chao=0,aoChegar){
 if(b.tipo==='vampiro'&&b.rg){const de=new THREE.Vector3();b.rg.armR.hn.getWorldPosition(de);lancarOrbe(cena,de,alvo,aoChegar);return true}
 if(b.tipo==='bruxa'&&b.rg){const de=new THREE.Vector3();b.rg.armL.hn.getWorldPosition(de);som.tocar('feitico',.7);lancarOrbe(cena,de,alvo,aoChegar,0x4aff6a);return true}
 if(b.tipo==='aranha')veneno(cena,b.h.localToWorld(new THREE.Vector3(0,.4,1.05)),chao);return false}
function atualizarMagias(dt){for(let i=magias.length-1;i>=0;i--){const e=magias[i];if(!e)continue;passo(e,dt);if(e.k>=1)encerrar(i)}atualizarProjeteis(dt)}
