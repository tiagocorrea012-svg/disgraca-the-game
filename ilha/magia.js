'use strict';
// Grimório de combate: magias, armas no chão, poções e os estados que as magias deixam.
const svg=d=>`<svg viewBox="0 0 32 32" stroke="#1c1008" stroke-width="1.3" stroke-linejoin="round">${d}</svg>`;
const IC_POCAO='<path fill="#c8d0c8" d="M13 6h6v7c5 2 8 5 8 10a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7c0-5 3-8 8-10z"/><path fill="#8c1822" d="M7 21h18v2a5 5 0 0 1-5 5h-8a5 5 0 0 1-5-5z"/><path fill="#7a5430" d="M12 2h8v5h-8z"/>';
const MAGIAS=[
 {id:'fogo',nome:'Brasa Voraz',desc:'Esfera que explode e queima',custo:18,recarga:1.2,cor:0xff7a1a,css:'#ff9a3c',ic:'<path fill="#a8331a" d="M17 2c1 7 9 9 9 18a10 10 0 0 1-20 0c0-5 3-7 5-9 0 3 1 4 3 5-1-6 0-10 3-14z"/><path fill="#e0a428" d="M16 17c3 3 5 4 5 8a5 5 0 0 1-10 0c0-3 3-4 5-8z"/>'},
 {id:'gelo',nome:'Sopro Gélido',desc:'Geada que deixa as criaturas lentas',custo:16,recarga:1.6,cor:0x7fd8ff,css:'#9fe4ff',ic:'<path fill="#5c8ca8" d="M16 2l4 9-4 4-4-4zM16 30l-4-9 4-4 4 4zM2 16l9-4 4 4-4 4zM30 16l-9 4-4-4 4-4z"/><path fill="#d8e8ec" d="M7 7l7 3 1 5-5-1zM25 7l-3 7-5 1 1-5zM25 25l-7-3-1-5 5 1zM7 25l3-7 5-1-1 5z"/>'},
 {id:'anel',nome:'Anel de Fogo',desc:'Uma muralha de chamas se abre em volta de você',custo:26,recarga:5,cor:0xff5a14,css:'#ff7a3c',ic:'<circle fill="#a8331a" cx="16" cy="16" r="13"/><circle fill="#e8a428" cx="16" cy="16" r="9"/><circle fill="#2a1008" cx="16" cy="16" r="5"/><path fill="#f8d868" d="M16 1l3 6h-6zM31 16l-6 3v-6zM16 31l-3-6h6zM1 16l6-3v6z"/>'},
 {id:'raio',nome:'Ira Celeste',desc:'Raio que salta entre inimigos',custo:28,recarga:3,cor:0xb9a0ff,css:'#cdb6ff',ic:'<path fill="#c89418" d="M20 2 7 18h7l-4 12 16-18h-8l5-10z"/><path fill="#f0d878" stroke="none" d="M19 5 11 16h5l-1 3 6-9h-5z"/>'},
 {id:'escudo',nome:'Égide Arcana',desc:'Absorve o dano por alguns segundos',custo:30,recarga:11,cor:0x5ff0d0,css:'#7ff5d8',ic:'<path fill="#6a6258" d="M4 4h24v10c0 8-5 13-12 16C9 27 4 22 4 14z"/><path fill="#7a2018" d="M7 7h18v8c0 6-4 9-9 12-5-3-9-6-9-12z"/><path fill="#d0a840" d="M14 8h4v6h6v4h-6v7h-4v-7H8v-4h6z"/>'},
 {id:'meteoro',nome:'Estrela Caída',desc:'Um meteoro despenca onde você mira',custo:40,recarga:9,cor:0xff3a10,css:'#ff6a50',ic:'<path fill="#c8501a" d="M3 3l12 5-3 2 9 5-11-2z"/><path fill="#e8a428" d="M6 14l9 2-6 5zM16 5l5 10-7-3z"/><circle fill="#7a2a1c" cx="20" cy="20" r="9"/><circle fill="#e86a28" stroke="none" cx="22" cy="22" r="4"/>'},
 {id:'passo',nome:'Passo Espectral',desc:'Atravessa o espaço num lampejo',custo:20,recarga:4,cor:0x80b0ff,css:'#a8c8ff',ic:'<path fill="#6a4a2c" d="M11 3h9l-1 13 9 5v6H11z"/><path fill="#3c2818" d="M11 27h17v3H11z"/><path fill="#c8b890" d="M10 8 2 5l3 5-4 2 5 2-2 4 7-4z"/>'},
 {id:'seiva',nome:'Seiva Vital',desc:'Fecha feridas na hora',custo:30,recarga:14,cor:0x6cff70,css:'#8cf08a',ic:'<path fill="#2c6a34" d="M16 2c8 9 11 14 11 18a11 11 0 0 1-22 0c0-4 3-9 11-18z"/><path fill="#a8f090" d="M14 13h4v5h5v4h-5v5h-4v-5H9v-4h5z"/>'},
 {id:'nova',nome:'Nova do Vazio',desc:'Estouro que atordoa e arremessa quem cerca você',custo:38,recarga:12,cor:0xc060ff,css:'#dc9cff',ic:'<path fill="#5c2c8c" d="M16 1l4 9 10-4-6 9 7 6-10 1 1 10-6-8-6 8 1-10-10-1 7-6-6-9 10 4z"/><circle fill="#e8c0ff" cx="16" cy="16" r="4"/>'}];
const ARMAS={
 maos:{nome:'Mãos vazias',desc:'Só os punhos · procure uma arma',dano:[4,5,9],alcance:1.9,ritmo:1.2,poder:1,css:'#c9a58a',ic:'<path fill="#b98a6a" d="M8 14V8h4v5h1V5h4v8h1V6h4v8h1v-4h3v12c0 5-4 8-9 8s-8-3-10-7l-3-6 4-1z"/>'},
 faca:{nome:'Faquinha',desc:'Curta e ligeira',dano:[7,9,16],alcance:2.2,ritmo:1.25,poder:1,css:'#cfd6da',ic:'<path fill="#c4c8c8" d="M13 17 24 6l3-1-1 4-10 11z"/><path fill="#5a3820" d="m10 18 6 6-7 6-4-4z"/>'},
 pau:{nome:'Pedaço de pau',desc:'Alcance modesto, bate seco',dano:[9,11,20],alcance:2.7,ritmo:.95,poder:1,css:'#b08a5a',ic:'<path fill="#7a5430" d="M4 26 22 5l6 4L9 30z"/><path fill="#4a3220" d="m16 12-4-3 3-1 4 2z"/>'},
 taco:{nome:'Bastão de beisebol',desc:'Pesado na ponta, derruba',dano:[11,13,27],alcance:2.9,ritmo:.9,poder:1,css:'#e0b878',ic:'<path fill="#c89458" d="M5 25 20 6c3-4 10 1 7 5L10 30z"/><path fill="#3c2818" d="m3 25 6 6-4 0-3-3z"/>'},
 facao:{nome:'Facão',desc:'Rápido e leve',dano:[12,15,28],alcance:2.7,ritmo:1,poder:1,css:'#dfe2df',ic:'<path fill="#c4c8c8" d="M11 18 24 3l6-1-1 7-14 13z"/><path fill="#b08c38" d="m7 15 11 11-3 2-10-10z"/><path fill="#5a3820" d="m8 20 4 4-6 6-4-4z"/>'},
 machado:{nome:'Machado',desc:'Lento, golpes brutais',dano:[22,26,50],alcance:3.1,ritmo:.76,poder:1,css:'#e8b070',ic:'<path fill="#6a4424" d="m4 27 17-19 3 3L7 30z"/><path fill="#a8acac" d="M15 5c5-5 13-3 16 3 0 6-3 10-7 11 0-5-4-9-9-14z"/><path fill="#787c7e" d="M18 14c-3 3-7 3-10 0 3-1 5-3 6-6z"/>'},
 besta:{nome:'Besta',desc:'Virote certeiro e longo alcance · gasta virotes',dano:[17,19,36],alcance:24,ritmo:.7,poder:1,tiro:0xe8d8a8,municao:'virote',css:'#d8b878',ic:'<path fill="#5a3820" d="M5 25 21 9l3 3L8 28z"/><path fill="none" stroke="#a8aab4" stroke-width="3" d="M11 6c9 0 15 6 15 15"/><path fill="#e8e0c8" d="m22 10 7-7-2 9z"/>'},
 revolver:{nome:'Revólver',desc:'Seis tiros fortes e depois recarrega · gasta balas',dano:[26,28,40],alcance:20,ritmo:1.15,poder:1,tiro:0xffd060,municao:'bala',tambor:6,css:'#c8ccd6',ic:'<path fill="#9a9ea8" d="M3 9h22v6H16l-2 4H9z"/><path fill="#5a3820" d="M14 15h7l5 12-6 2z"/><circle fill="#5c606a" cx="15" cy="13" r="4"/>'},
 escopeta:{nome:'Escopeta 12',desc:'Espalha chumbo e arrasa de perto · gasta cartuchos',dano:[34,36,52],alcance:9,ritmo:.8,poder:1,tiro:0xffb040,chumbo:true,municao:'cartucho',tambor:2,css:'#e0a060',ic:'<path fill="#9a9ea8" d="M2 11h22v3H2zM2 15h22v3H2z"/><path fill="#6a4020" d="M20 10h8l3 14-6 1-5-9z"/>'},
 rifle:{nome:'Rifle de caça',desc:'Tiro longo e muito forte · gasta balas',dano:[55,58,80],alcance:48,ritmo:.6,poder:1,tiro:0xfff0b0,municao:'bala',tambor:5,css:'#a8d8a0',ic:'<path fill="#8a8e98" d="M1 13h18v3H1z"/><path fill="#5a3820" d="M13 15h12l6 10-6 2-6-7h-6z"/><path fill="#2a2c34" d="M9 8h11v4H9z"/>'},
 bazuca:{nome:'Bazuca',desc:'Foguete que explode em área · gasta foguetes',dano:[110,115,140],alcance:36,ritmo:.4,poder:1,tiro:0xff5a20,explode:6,municao:'foguete',tambor:1,css:'#ff7a50',ic:'<path fill="#5a6e3c" d="M2 11h22v9H2z"/><path fill="#b83828" d="m24 10 7 5.5-7 5.5z"/><path fill="#2a2a26" d="M9 20h4v7H9z"/>'},
 serra:{nome:'Motosserra',desc:'Dentes girando: golpes muito rápidos de perto',dano:[19,21,32],alcance:2.6,ritmo:1.9,poder:1,css:'#ff8a3c',ic:'<path fill="#c8501a" d="M3 13h12v13H3z"/><path fill="none" stroke="#2a2a30" stroke-width="3" d="M5 13V7h9v6"/><path fill="#c4c8c8" d="M15 17h12a4 4 0 0 1 0 8H15z"/><path fill="#787c80" d="M17 17l2-3 2 3 2-3 2 3zM17 25l2 3 2-3 2 3 2-3z"/>'},
 cajado:{nome:'Cajado',desc:'Dispara à distância e fortalece magias',dano:[10,12,26],alcance:15,ritmo:.95,poder:1.35,tiro:0x6ff0ff,css:'#7ff4ff',ic:'<path fill="#6a4424" d="M3 28 19 12l3 3L6 31z"/><circle fill="#3c8c8c" cx="23" cy="9" r="6"/><path fill="#b08c38" d="M15 9c0 6 4 10 9 9l-1 3c-7 1-12-5-11-12zM17 2l5-1-1 3z"/><circle fill="#d8f0e8" stroke="none" cx="21" cy="7" r="1.8"/>'},
 grimorio:{nome:'Grimório',desc:'Magias custam 40% menos',dano:[8,10,20],alcance:13,ritmo:1.05,poder:1.1,tiro:0xc060ff,desconto:.6,css:'#d890ff',ic:'<path fill="#5a1c2c" d="M6 3h20v26H6z"/><path fill="#d8cca8" d="M9 25h17v4H9z"/><path fill="#b08c38" d="M6 3h5v5H6zM21 3h5v5h-5zM6 20h5v5H6zM21 20h5v5h-5zM16 8l5 6-5 6-5-6z"/><circle fill="#7a1810" cx="16" cy="14" r="2"/>'}};
const GOLPES=[['corte',.52],['corte2',.52],['finalizar',.86]];

function criarMagia(ctx){const{scene,heroi,J}=ctx;
 const fx=[],itens=[],_v=new THREE.Vector3();
 let nLuz=3;const luzes=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffffff,0,13,1.8);scene.add(l);return{l,t:0,d:1,f:0}});let vez=0;
 function clarao(p,cor,forca,dur){const q=luzes[vez++%nLuz];q.l.position.copy(p);q.l.color.setHex(cor);q.f=forca;q.t=q.d=dur}
 const sprite=(cor,op,esc,p)=>{const s=aura(scene,0,0,0,esc,cor,op);s.position.copy(p);return s};
 const solta=o=>{scene.remove(o);if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.material)o.material.dispose()};
 // um efeito é uma função de atualização que devolve false quando termina
 const efeito=f=>fx.push(f);
 function particula(p,cor,esc,dur,v,grav=0){const s=sprite(cor,.7,esc*.7,p);let t=0;efeito(dt=>{t+=dt;v.y-=grav*dt;s.position.addScaledVector(v,dt);const q=t/dur;s.material.opacity=.75*Math.min(1,q*6)*(1-q);if(q>=1){solta(s);return false}return true})}
 const explosaoDe=(p,cor,n,forca,esc)=>{if(n>=14)estoura(p.clone(),cor,esc);for(let i=0;i<n;i++)particula(p,i%4?cor:0xffffff,R(.1,.34)*esc,R(.35,.95),new THREE.Vector3(R(-1,1),R(-.2,1.2),R(-1,1)).multiplyScalar(forca*R(.4,1)),5);
  const s=sprite(cor,0,1,p);let t=0;efeito(dt=>{t+=dt;const q=t/.6;s.scale.setScalar(esc*(.8+suave(q)*2.6));s.material.opacity=Math.min(1,q*7)*(1-q)*.55;if(q>=1){solta(s);return false}return true})};
 function estoura(p,cor,esc){const a=sprite(cor===0xffffff?cor:0xfff4d8,0,.4,p),b=sprite(cor,0,.6,p);let t=0;efeito(dt=>{t+=dt;const q=t/.28,w=t/.75;a.scale.setScalar(esc*(.5+q*1.8));a.material.opacity=Math.max(0,.95*(1-q));b.scale.setScalar(esc*(.8+suave(Math.min(1,w))*2.6));b.material.opacity=Math.max(0,.7*(1-w));b.position.y+=dt*.5;if(w>=1){solta(a);solta(b);return false}return true});
  for(let i=0;i<10;i++)particula(p,i%3?cor:0xffffff,R(.04,.09)*esc,R(.8,1.5),new THREE.Vector3(R(-2.2,2.2),R(1.2,4.2),R(-2.2,2.2)),6);onda(p,cor,1.3*esc,.4)}
 function onda(p,cor,raio,dur){const g=new THREE.RingGeometry(.78,1,40,2);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.position.set(p.x,altura(p.x,p.z)+.1,p.z);assentavel(m,.12);scene.add(m);let t=0;
  efeito(dt=>{t+=dt;const q=t/dur,r=.2+raio*(1-Math.pow(1-Math.min(1,q),3));m.scale.set(r,1,r);m.material.opacity=Math.min(1,q*8)*(1-q);if(q>=1){solta(m);return false}return true})}
 const vivos=()=>ctx.selvagens.filter(e=>e.surge<=0);
 function machucar(e,q){if(!ctx.selvagens.includes(e))return;ctx.ferir(e,q,ctx.mago)}
 const poder=()=>(1+(J.sab-1)*.08+J.dons.dano*.15+J.melhoria.poder*.06)*ARMAS[J.arma].poder*(J.arcano||1)*(J.modo==='magia'&&ctx.prof?ctx.prof(MAGIAS[J.magia].id):1);
 // projétil em linha: para na primeira criatura, obstáculo ou no fim do alcance
 function naMira(alcance){const c=ctx.camera,o=c.position,d=c.getWorldDirection(new THREE.Vector3()),p=heroi.position;let melhor=null,mt=1e9;
  for(const e of vivos()){const q=e.h.position,dx=q.x-o.x,dz=q.z-o.z,h=d.x*d.x+d.z*d.z,s=(dx*d.x+dz*d.z)/h;if(s<0||s>=mt)continue;const lado=Math.hypot(dx-d.x*s,dz-d.z*s),y=o.y+d.y*s-q.y;if(lado<.65&&y>-.3&&y<2.4&&Math.hypot(q.x-p.x,q.z-p.z)<alcance){melhor=e;mt=s}}
  return{e:melhor,ponto:melhor?new THREE.Vector3(melhor.h.position.x,melhor.h.position.y+1.1,melhor.h.position.z):o.clone().addScaledVector(d,18)}}
 function projetil(cor,esc,vel,alcance,aoBater){const de=new THREE.Vector3(heroi.position.x+Math.sin(heroi.rotation.y)*.8,heroi.position.y+1.35,heroi.position.z+Math.cos(heroi.rotation.y)*.8);
  const dir=naMira(alcance).ponto.sub(de).normalize();
  const g=new THREE.Group(),n=new THREE.Mesh(new THREE.IcosahedronGeometry(esc*.4,0),new THREE.MeshBasicMaterial({color:0xffffff}));g.add(n);aura(g,0,0,0,esc*2.2,cor,.75);aura(g,0,0,0,esc*3.6,cor,.18);aura(g,0,0,0,esc*1.1,0xfff4d8,.95);const orbita=[0,1].map(()=>aura(g,0,0,0,esc*1.1,cor,.8));g.position.copy(de);scene.add(g);clarao(de,cor,2,.3);let d=0,solto=0;
  efeito(dt=>{const total=vel*dt,partes=Math.ceil(total/.25);let e=null,parede=false;for(let i=0;i<partes&&!e&&!parede;i++){d+=total/partes;g.position.addScaledVector(dir,total/partes);const p=g.position;e=vivos().find(e=>Math.hypot(e.h.position.x-p.x,e.h.position.z-p.z)<.6&&p.y-e.h.position.y>-.1&&p.y-e.h.position.y<2.3);parede=p.y<altura(p.x,p.z)+.05||ctx.obstaculos.some(o=>o.r>0&&!o.off&&!o.baixo&&(o.base===undefined?p.y-altura(o.x,o.z)<2.4:o.andar===undefined?p.y-o.base<2.7*(1+.9*(o.base!==undefined&&!!o.parede)):o.andar===(p.y-o.base>2.6?1:0))&&Math.hypot(o.x-p.x,o.z-p.z)<o.r*.8)}n.rotation.x+=dt*11;n.rotation.y+=dt*8;orbita.forEach((s,i)=>{const a=d*5+i*3.14;s.position.set(Math.cos(a)*esc*1.2,Math.sin(a)*esc*1.2,Math.cos(a*.7)*esc*.6)});const l=luzes[nLuz-1];l.l.position.copy(g.position);l.l.color.setHex(cor);l.f=2.2;l.t=l.d=.15;
   solto+=dt;while(solto>.011){solto-=.011;particula(g.position,cor,esc*R(.9,2),R(.2,.45),new THREE.Vector3(R(-.5,.5),R(-.3,.7),R(-.5,.5)))}
   if(e||parede||d>alcance){aoBater(g.position.clone(),e);scene.remove(g);n.geometry.dispose();n.material.dispose();return false}return true})}
 function fogo(){projetil(0xff7a1a,.28,17,22,p=>{ctx.atingir(p,2);som.tocar('explosao');explosaoDe(p,0xff6a10,22,5,.8);onda(p,0xff8a20,2.1,.6);clarao(p,0xff7a20,2.6,.6);
  for(const e of vivos()){const d=Math.hypot(e.h.position.x-p.x,e.h.position.z-p.z);if(d<2.1){let q=28*poder()*(1-d*.2);if(e.gelo>0){q*=1.6;e.gelo=0;explosaoDe(e.h.position.clone().setY(e.h.position.y+1),0xbfeaff,24,7,1);ctx.aviso('Estilhaçar!',1.5)}e.queima=4;machucar(e,q)}}})}
 function gelo(){const y=heroi.rotation.y,p=heroi.position;som.tocar('gelo');onda(p,0x9fe4ff,6,.8);
  for(let i=0;i<26;i++){const a=y+R(-.55,.55),m=new THREE.Mesh(new THREE.ConeGeometry(.05,R(.25,.55),4),new THREE.MeshBasicMaterial({color:0xcdf2ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
   const dir=new THREE.Vector3(Math.sin(a),R(-.1,.12),Math.cos(a)),v=R(11,17),max=R(7,11);m.position.set(p.x+dir.x*.7,p.y+R(.7,1.5),p.z+dir.z*.7);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());aura(m,0,0,0,.35,0x80d0ff,.35);scene.add(m);let d=0;
   efeito(dt=>{d+=v*dt;m.position.addScaledVector(dir,v*dt);const q=d/max;m.material.opacity=Math.min(1,q*7)*(1-q*q);m.children[0].material.opacity=m.material.opacity*.6;if(q>=1){m.children[0].material.dispose();solta(m);return false}return true})}
  for(const e of vivos()){const dx=e.h.position.x-p.x,dz=e.h.position.z-p.z,d=Math.hypot(dx,dz);if(d<9&&(dx*Math.sin(y)+dz*Math.cos(y))/(d||1)>.84){e.gelo=4.5;ctx.provocar(e);ctx.marcar()}}}
 function arco(a,b,cor,dur){const linhas=[0,1,2,3].map(i=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(18*3),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:i?cor:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));l.frustumCulled=false;scene.add(l);return l});
  const halos=[0,.5,1].map(q=>sprite(cor,0,1.1,a.clone().lerp(b,q)));let t=0,r=0;
  efeito(dt=>{t+=dt;r-=dt;const q=t/dur,o=Math.min(1,q*10)*(1-q);if(r<=0){r=.045;linhas.forEach((l,k)=>{const P=l.geometry.attributes.position;for(let i=0;i<18;i++){const s=i/17,w=Math.sin(s*Math.PI)*(.18+k*.13);P.setXYZ(i,a.x+(b.x-a.x)*s+R(-w,w),a.y+(b.y-a.y)*s+R(-w,w),a.z+(b.z-a.z)*s+R(-w,w))}P.needsUpdate=true})}
   linhas.forEach(l=>l.material.opacity=o);halos.forEach(h=>h.material.opacity=o*.4);if(q>=1){linhas.forEach(solta);halos.forEach(solta);return false}return true})}
 function raio(){const p=heroi.position,y=heroi.rotation.y;som.tocar('raio');const mao=new THREE.Vector3(p.x+Math.sin(y)*.7,p.y+1.4,p.z+Math.cos(y)*.7);
  let alvo=naMira(14).e;
  if(!alvo){const f=naMira(14).ponto;if(f.distanceTo(mao)>12)f.sub(mao).setLength(12).add(mao);f.y=Math.max(f.y,altura(f.x,f.z)+.1);ctx.atingir(f,1.5);arco(mao,f,0xb090ff,.55);explosaoDe(f,0xb090ff,14,4,.8);clarao(f,0xa080ff,3.5,.5);return}
  let de=mao,q=24*poder();const ja=[];
  for(let n=0;n<3&&alvo;n++){const a=alvo,b=new THREE.Vector3(a.h.position.x,a.h.position.y+1.1,a.h.position.z);ja.push(a);arco(de,b,0xb090ff,.6);explosaoDe(b,0xb090ff,14,4,.8);clarao(b,0xa080ff,3.5,.5);
   const molhado=altura(a.h.position.x,a.h.position.z)<.12;if(molhado)ctx.aviso('Condutor: dano dobrado na água',1.5);a.tonto=.9;machucar(a,q*(molhado?2:1));de=b;q*=.7;
   alvo=vivos().filter(e=>!ja.includes(e)&&Math.hypot(e.h.position.x-b.x,e.h.position.z-b.z)<4)[0]}}
 const bolha=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,1),new THREE.MeshBasicMaterial({color:0x5ff0d0,wireframe:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));bolha.visible=false;scene.add(bolha);
 const bolhaLuz=aura(bolha,0,0,0,2.9,0x40e0c0,0);let bolhaK=0;
 function escudo(){som.tocar('escudo');J.escudo=80*poder();J.escudoT=7;onda(heroi.position,0x5ff0d0,2.6,.9)}
 function passo(){som.tocar('salto');const t=ctx.tecla,f=(t.KeyW?1:0)-(t.KeyS?1:0),s=(t.KeyD?1:0)-(t.KeyA?1:0),y=ctx.yaw();let x=Math.sin(y)*f-Math.cos(y)*s,z=Math.cos(y)*f+Math.sin(y)*s;if(!x&&!z){x=Math.sin(y);z=Math.cos(y)}const n=Math.hypot(x,z);J.salto={t:0,x:x/n,z:z/n};onda(heroi.position,0x80b0ff,2.2,.6);explosaoDe(heroi.position.clone().setY(heroi.position.y+1),0x80b0ff,18,3,.8)}
 // quem está ao alcance de um feitiço de área, sem parede no meio
 const emVolta=(p,r)=>vivos().filter(e=>Math.hypot(e.h.position.x-p.x,e.h.position.z-p.z)<r&&!ctx.casas.separa(p,e.h.position));
 function empurra(e,p,f){const dx=e.h.position.x-p.x,dz=e.h.position.z-p.z,d=Math.hypot(dx,dz)||1;e.h.position.x+=dx/d*f;e.h.position.z+=dz/d*f}
 function anel(){const p=heroi.position.clone();som.tocar('anel');ctx.atingir(p,5);onda(p,0xff6a14,5.4,.75);onda(p,0xffc040,4,.55);clarao(p.clone().setY(p.y+1),0xff6a10,3.4,.8);
  for(let i=0;i<40;i++){const a=i/40*6.283,v=new THREE.Vector3(Math.sin(a),0,Math.cos(a));particula(p.clone().addScaledVector(v,.8).setY(p.y+R(.15,.9)),i%3?0xff6a10:0xffc040,R(.3,.6),R(.5,.8),v.multiplyScalar(R(5.5,7)).setY(R(.3,1.8)))}
  for(const e of emVolta(p,5)){e.queima=5;empurra(e,p,1.1);machucar(e,22*poder())}}
 function meteoro(){const f=naMira(18).ponto.clone(),p=heroi.position;if(Math.hypot(f.x-p.x,f.z-p.z)>18){const d=Math.hypot(f.x-p.x,f.z-p.z);f.x=p.x+(f.x-p.x)*18/d;f.z=p.z+(f.z-p.z)*18/d}f.y=Math.max(0,altura(f.x,f.z))+.3;
  som.tocar('meteoro');const de=f.clone().add(new THREE.Vector3(-4,13,-2)),g=new THREE.Group(),n=new THREE.Mesh(new THREE.IcosahedronGeometry(.45,0),new THREE.MeshBasicMaterial({color:0xffd8a0}));g.add(n);aura(g,0,0,0,2.6,0xff5a10,.8);g.position.copy(de);scene.add(g);onda(f,0xff3010,3.4,.75);let t=0;
  efeito(dt=>{t+=dt;const q=Math.min(1,t/.75);g.position.lerpVectors(de,f,q*q);n.rotation.x+=dt*9;particula(g.position,0xff7a18,R(.5,1),R(.3,.6),new THREE.Vector3(R(-.6,.6),R(0,1),R(-.6,.6)));if(q<1)return true;
   scene.remove(g);n.geometry.dispose();n.material.dispose();som.tocar('explosao');ctx.atingir(f,3.6);explosaoDe(f,0xff5a10,34,8,1.3);onda(f,0xffa030,4.4,.8);clarao(f,0xff6a18,4,.9);J.tranco=Math.max(J.tranco||0,.25);
   for(const e of emVolta(f,3.6)){e.queima=4;e.tonto=Math.max(e.tonto||0,1.2);machucar(e,58*poder())}return false})}
 function seiva(){const p=heroi.position;som.tocar('seiva');J.vida=Math.min(ctx.maxVida(),J.vida+38*poder());onda(p,0x6cff70,2.2,.9);clarao(p.clone().setY(p.y+1),0x50ff70,2,.9);
  for(let i=0;i<34;i++){const a=R(0,6.3);particula(new THREE.Vector3(p.x+Math.cos(a)*.65,p.y+R(0,.9),p.z+Math.sin(a)*.65),i%3?0x6cff70:0xd8ffd0,R(.12,.3),R(.8,1.5),new THREE.Vector3(0,R(.8,2),0))}ctx.pintar()}
 function estouro(){const p=heroi.position.clone();som.tocar('nova');ctx.atingir(p,7);onda(p,0xc060ff,7.4,.9);onda(p,0xffffff,5,.5);explosaoDe(p.clone().setY(p.y+1.1),0xb050ff,34,9,1.2);clarao(p.clone().setY(p.y+1.2),0xb050ff,4,.9);J.tranco=Math.max(J.tranco||0,.2);
  for(const e of emVolta(p,7)){e.tonto=2.8;empurra(e,p,2);machucar(e,18*poder())}}
 const FEITIOS={fogo,gelo,anel,raio,escudo,meteoro,passo,seiva,nova:estouro};
 // como em Skyrim: só se sabe a magia cujo livro foi achado; sem a meta de tomos do dia, nenhuma sai
 const sabe=i=>!!MAGIAS[i]&&(J.adm||J.sabidas.includes(MAGIAS[i].id));
 const liberadas=()=>J.adm?MAGIAS.length:J.sabidas.length;
 const selada=()=>!J.adm&&!!ctx.selada();
 const barra=i=>{if(!sabe(i)){ctx.aviso(J.sabidas.length?'Você ainda não achou o livro desta magia':'Você não conhece magia · procure livros pela ilha',2.5);return true}if(selada()){ctx.aviso('Magia selada · leia 2 tomos hoje',2.5);return true}return false};
 const custoDe=m=>Math.round(m.custo*(ARMAS[J.arma].desconto||1)*(1-J.dons.custo*.1)*(ctx.profCusto?ctx.profCusto(m.id):1));
 function escolher(i){if(barra(i))return;if(J.magia===i&&J.modo==='magia'){J.modo='arma';J.calmo=0;som.tocar('pegar',.7);ctx.aviso('Magia guardada · '+ARMAS[J.arma].nome,1.4);return}J.magia=i;if(MAGIAS[i].id!=='passo')J.modo='magia';som.tocar('clique',.8);ctx.aviso(MAGIAS[i].nome+(MAGIAS[i].id==='passo'?' · nos pés (botão direito usa)':''),1.6)}
 const girar=d=>{const n=MAGIAS.length;for(let k=1;k<n;k++){const i=((J.magia+d*k)%n+n)%n;if(sabe(i))return escolher(i)}};
 let pendente=null;
 function lancar(){const m=MAGIAS[J.magia];if(!m||pendente||J.rolar>0||J.atq>0||J.chegada>0||barra(J.magia))return;
  if((J.recargas[m.id]||0)>0)return;if(!J.adm&&J.mana<custoDe(m))return ctx.aviso('Mana insuficiente',1.2);
  if(!J.adm){J.mana-=custoDe(m);J.recargas[m.id]=m.recarga*(1-J.dons.pressa*.12)}
  ctx.lancou(m.id);if(m.id!=='passo')J.modo='magia';
  const y=ctx.yaw();heroi.rotation.y=y;J.mirando=.6;J.atq=.5;if(m.id!=='passo')golpear(ctx.eu(),'feitico',.58);const p=heroi.position;
  const carga=aura(scene,p.x+Math.sin(y)*.65,p.y+1.35,p.z+Math.cos(y)*.65,.2,m.cor,0);clarao(carga.position,m.cor,2.4,.6);let t=0;
  efeito(dt=>{t+=dt;const q=t/.45;carga.position.set(p.x+Math.sin(heroi.rotation.y)*.65,p.y+1.35,p.z+Math.cos(heroi.rotation.y)*.65);carga.scale.setScalar(.2+Math.sin(Math.min(1,q)*Math.PI)*.7);carga.material.opacity=.7*Math.sin(Math.min(1,q)*Math.PI);if(q>=1){solta(carga);return false}return true});
  pendente={t:.26,f:FEITIOS[m.id]}}
 const disparo=(i,cor)=>projetil(cor,i===2?.3:.17,22,ARMAS[J.arma].alcance,(p,e)=>{ctx.atingir(p,1);explosaoDe(p,cor,i===2?20:9,i===2?5:3,i===2?1:.6);clarao(p,cor,2,.35);const raio=ARMAS[J.arma].explode||2.2;if(i===2){onda(p,cor,raio+.2,.55);for(const o of vivos())if(Math.hypot(o.h.position.x-p.x,o.h.position.z-p.z)<raio){const q=ARMAS[J.arma].dano[2]*poder()*(J.armaK||1);ctx.golpeArma(o,q);machucar(o,q)}}else if(e){const q=ARMAS[J.arma].dano[i]*poder()*(J.armaK||1);ctx.golpeArma(e,q);machucar(e,q)}});
 function faiscasDe(p,forte){explosaoDe(p,forte?0xffb050:0xdff6ff,forte?18:8,forte?5:3,forte?.8:.45);clarao(p,forte?0xffa040:0xbfefff,forte?2.6:1.2,.3)}
 // ---------- itens no chão ----------
 const molde=sobrevivente({blusa:BLUSAS[0],short:SHORTS[0]}).userData.armas;
 const livroDe=tipo=>tipo.startsWith('livro:')?MAGIAS.find(m=>m.id===tipo.slice(6)):null;
 const nomeDe=it=>{const m=livroDe(it.tipo);return m?'Livro: '+m.nome:ARMAS[it.tipo].nome};
 function item(tipo,x,z,solto,y){const L=livroDe(tipo),g=new THREE.Group(),cor=tipo==='pocao'?0xff4060:L?L.cor:parseInt(ARMAS[tipo].css.slice(1),16),yb=y===undefined?Math.max(0,altura(x,z))+.85:y;g.position.set(x,yb,z);scene.add(g);const corpo=G(g);
  if(tipo==='pocao'){add(corpo,Ico(.14),0xff3050,0,0,0,glow(0xff2048,1.8));add(corpo,prism(.045,.06,.12,6),0xd8e4e8,0,.16,0);add(corpo,prism(.05,.05,.05,6),0x6a4a2a,0,.24,0)}
  else if(L){add(corpo,Box(.34,.07,.44),0x3a2030,0,-.06,0);add(corpo,Box(.3,.07,.4),0xe8dcc0,0,0,0);add(corpo,Box(.34,.05,.44),0x4a2840,0,.06,0);add(corpo,Ico(.075),L.cor,0,.11,0,glow(L.cor,2.4));corpo.rotation.z=.2}
  else{const m=molde[tipo].clone();m.visible=true;m.position.set(0,-.15,0);m.rotation.set(0,0,.35);m.scale.setScalar(1.15);corpo.add(m)}
  const auras=[aura(g,0,.1,0,tipo==='pocao'?1.1:1.9,cor,.55),aura(g,0,.1,0,tipo==='pocao'?.45:.8,0xffffff,.3)];
  const selo=luzChao(tipo==='pocao'?.45:.95,cor);selo.position.set(x,Math.max(0,altura(x,z))+.14,z);if(y===undefined)scene.add(selo);
  const it={tipo,g,corpo,auras,selo,x,z,t:R(0,9),k:solto?0:1,saindo:0};itens.push(it);return it}
 item('faca',-4.6,6.8);for(const[x,z]of DESPERTARES)item('pau',x+1.1,z+2.2);item('pau',-12,14);item('taco',cidX(-6),cidZ(-52));
 {const arm=ctx.casas.lista.find(c=>c.nome==='ARMAZÉM GERAL');if(arm){let p=arm.mundo(1.6,.5),melhor=-9;for(let u=-arm.w/2+1.3;u<=arm.w/2-1.3;u+=.4)for(let v=-arm.d/2+1.3;v<=arm.d/2-1.5;v+=.4){const q=arm.mundo(u,v);let m=9;for(const o of ctx.obstaculos)if(!o.off){const d=Math.hypot(o.x-q.x,o.z-q.z)-(o.r||0);if(d<m)m=d}const sc=Math.min(m,1.6)-Math.abs(v)*.04;if(sc>melhor){melhor=sc;p=q}}FACAO_CASA={x:p.x,z:p.z};item('facao',p.x,p.z,false,arm.y+1.05)}}
 // cada arma espalhada repousa num suporte (toco, expositor, caixote ou pedra) e só se pega com E
 function suporte(x,z,arma){const g=new THREE.Group(),y=Math.max(0,altura(x,z)),M=(c,r=1)=>new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:r}),add=(geo,m,px,py,pz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.castShadow=true;g.add(o);return o};
  g.position.set(x,y,z);g.rotation.y=Math.random()*6.28;scene.add(g);let h;
  if(['machado','serra','facao'].includes(arma)){h=.55;add(new THREE.CylinderGeometry(.36,.44,h,7),M(0x5a3c26),0,h/2-.02,0);add(new THREE.CylinderGeometry(.33,.33,.04,7),M(0x8a6444),0,h,0)}
  else if(['besta','rifle','escopeta'].includes(arma)){h=1.0;add(new THREE.BoxGeometry(1.1,.08,.5),M(0x4a3222),0,.04,0);for(const s of[-1,1])add(new THREE.BoxGeometry(.08,h,.08),M(0x5a3c26),s*.45,h/2,0);add(new THREE.BoxGeometry(1.0,.06,.14),M(0x6a4a30),0,h-.04,0);add(new THREE.BoxGeometry(1.0,.06,.14),M(0x6a4a30),0,h*.55,0)}
  else if(['revolver','bazuca'].includes(arma)){h=.6;add(new THREE.BoxGeometry(.8,h,.6),M(0x5a4a2a),0,h/2,0);for(const s of[-1,1])add(new THREE.BoxGeometry(.06,h+.02,.62),M(0x2e2e36,.6),s*.26,h/2,0);add(new THREE.BoxGeometry(.82,.04,.62),M(0x3a3a44,.6),0,h,0)}
  else{h=.8;add(new THREE.CylinderGeometry(.42,.52,h,6),M(0x5a566e),0,h/2,0);add(new THREE.CylinderGeometry(.46,.46,.06,6),M(0x7a7694),0,h,0)}
  ctx.obstaculos.push({x,z,r:.55,baixo:true});return h}
 for(const a of ARMAS_NO_MAPA){const q=REGIOES.find(r=>r.id===a.em),[x,z]=pousoArma(q.x+a.d[0],q.z+a.d[1]),h=suporte(x,z,a.arma),it=item(a.arma,x,z,false,Math.max(0,altura(x,z))+h+.32);it.municao=a.municao||0}
// um livro por magia, espalhados pela ilha
 function pouso(x,z){for(let r=0;r<10;r+=.8)for(let a=0;a<6.28;a+=.7){const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(altura(px,pz)>.35&&!ctx.casas.dentro({x:px,z:pz})&&ctx.obstaculos.every(o=>o.off||Math.hypot(o.x-px,o.z-pz)>(o.r||0)+.6))return[px,pz]}return[x,z]}
 function pousoArma(x,z){for(let r=0;r<14;r+=.8)for(let a=0;a<6.28;a+=.6){const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(altura(px,pz)>.35&&ctx.obstaculos.every(o=>o.off||Math.hypot(o.x-px,o.z-pz)>(o.r||0)+.8))return[px,pz]}return[x,z]}
 for(const[id,x,z]of[['fogo',-3.4,-3.4],['gelo',-18,12],['anel',20,17],['escudo',-30,-24],['raio',32,-14],['passo',5,-28],['seiva',-8,32],['meteoro',40,30],['nova',-42,10]])item('livro:'+id,...(id==='fogo'?[x,z]:pouso(x,z)));
 item('pocao',-3,6.5);item('pocao',9,24);item('pocao',-27,20);
 const perto=()=>itens.find(i=>i.tipo!=='pocao'&&!i.saindo&&Math.hypot(i.x-heroi.position.x,i.z-heroi.position.z)<1.9);
 function empunhar(a){J.arma=a;J.modo='arma';J.combo=0;const arm=ctx.eu().raiz.userData.armas;for(const k in arm)arm[k].visible=k===a;J.calmo=0}
 function trocar(){if(J.modo==='magia'){J.modo='arma';J.calmo=0;som.tocar('pegar',.7);ctx.aviso(ARMAS[J.arma].nome,1.4);return ctx.pintar()}const m=naMaos(),l=m.length>1?m:J.armas;if(l.length<2)return ctx.aviso('Mãos vazias · procure uma arma pela ilha',2);if(J.atq>0)return;empunhar(l[(l.indexOf(J.arma)+1)%l.length]);som.tocar('pegar',.7);brilhoMao();ctx.aviso(ARMAS[J.arma].nome,1.4);ctx.pintar()}
 function brilhoMao(){const h=new THREE.Vector3();ctx.eu().rg.armR.hn.getWorldPosition(h);explosaoDe(h,parseInt(ARMAS[J.arma].css.slice(1),16),14,2,.5)}
 function pegar(){const i=perto();if(!i)return false;const L=livroDe(i.tipo);
  if(L){const n=MAGIAS.indexOf(L);if(!J.sabidas.includes(L.id))J.sabidas.push(L.id);i.saindo=.001;J.magia=n;if(L.id!=='passo'&&!selada())J.modo='magia';som.tocar('nivel',.8);onda(i.g.position,L.cor,2.4,.9);materializar(scene,i.corpo,'some',.9,L.cor);ctx.aviso('Você aprendeu '+L.nome+' · tecla '+(n+1)+(selada()?' · selada até ler 2 tomos hoje':''),4);ctx.pintar();ctx.salvar();return true}// uma arma por mão: com as duas ocupadas, a da direita fica no chão
  if(i.municao&&ctx.municao){ctx.municao(ARMAS[i.tipo].municao,i.municao);i.municao=0}
  const m=naMaos(),cheias=m.length>=2&&!m.includes(i.tipo);if(cheias)soltar_(J.arma==='maos'?m[0]:J.arma);if(!J.armas.includes(i.tipo))J.armas.push(i.tipo);i.saindo=.001;const esquerda=!cheias&&J.arma!=='maos'&&J.arma!==i.tipo;if(!esquerda)empunhar(i.tipo);som.tocar('pegar');onda(i.g.position,parseInt(ARMAS[i.tipo].css.slice(1),16),2.2,.8);materializar(scene,i.corpo,'some',.9,parseInt(ARMAS[i.tipo].css.slice(1),16));ctx.aviso(ARMAS[i.tipo].nome+(esquerda?' na mão esquerda · Q troca de mão':' · '+ARMAS[i.tipo].desc),3);ctx.pintar();ctx.salvar();return true}
 const naMaos=()=>J.armas.filter(a=>a!=='maos');
 const esquerda=()=>naMaos().find(a=>a!==J.arma)||null;
 function soltar_(a){const k=J.armas.indexOf(a);if(a==='maos'||k<0)return;J.armas.splice(k,1);const y=heroi.rotation.y,x=heroi.position.x+Math.sin(y)*1.1,z=heroi.position.z+Math.cos(y)*1.1,c=ctx.casas.dentro(heroi.position);item(a,x,z,true,c?heroi.position.y+.75:undefined);if(J.arma===a)empunhar(naMaos()[0]||'maos')}
 function largarPocao(){if(J.pocoes<=0)return;const y=heroi.rotation.y,x=heroi.position.x+Math.sin(y)*1.2,z=heroi.position.z+Math.cos(y)*1.2,c=ctx.casas.dentro(heroi.position);J.pocoes--;item('pocao',x,z,true,c?heroi.position.y+.75:undefined).preso=true;som.tocar('pegar',.6);ctx.aviso('Poção largada no chão',1.6);ctx.pintar();ctx.salvar()}
 function largarArma(a){soltar_(a);som.tocar('pegar',.7);ctx.aviso(ARMAS[a].nome+' largada no chão',2);ctx.pintar();ctx.salvar()}
 function beber(){if(J.pocoes<=0)return ctx.aviso('Sem poções',1.2);if(J.vida>=ctx.maxVida()&&J.mana>=ctx.maxMana()&&!ctx.corrompido())return ctx.aviso('Você já está inteiro',1.2);if(!J.adm)J.pocoes--;ctx.bebeu();J.vida=Math.min(ctx.maxVida(),J.vida+55);J.mana=Math.min(ctx.maxMana(),J.mana+45);som.tocar('beber');onda(heroi.position,0xff5070,1.8,.8);for(let i=0;i<22;i++){const a=R(0,6.3);particula(new THREE.Vector3(heroi.position.x+Math.cos(a)*.5,heroi.position.y+R(0,.6),heroi.position.z+Math.sin(a)*.5),i%2?0xff5070:0x70f0d0,R(.12,.28),R(.7,1.3),new THREE.Vector3(0,R(.8,1.8),0))}ctx.pintar()}
 const largar=e=>{if(Math.random()<.4)item('pocao',e.h.position.x,e.h.position.z,true)};
 function sincronizar(){for(let i=itens.length-1;i>=0;i--){const it=itens[i];if(J.armas.includes(it.tipo)||J.sabidas.some(id=>it.tipo==='livro:'+id)){scene.remove(it.g,it.selo);itens.splice(i,1)}}empunhar(J.arma)}
 function atualizar(dt,t){if(J.modo==='magia'&&(!sabe(J.magia)||selada()))J.modo='arma';for(const k in J.recargas)J.recargas[k]=Math.max(0,J.recargas[k]-dt);
  if(pendente&&(pendente.t-=dt)<=0){const f=pendente.f;pendente=null;f()}
  for(let i=fx.length-1;i>=0;i--)if(fx[i](dt)===false)fx.splice(i,1);
  for(const q of luzes){q.t=Math.max(0,q.t-dt);const k=q.t/q.d;q.l.intensity=q.f*.6*k*Math.min(1,(1-k)*6+.25)}
  if(J.escudoT>0&&(J.escudoT-=dt)<=0)J.escudo=0;const tem=J.escudo>0&&J.escudoT>0;bolhaK+=((tem?1:0)-bolhaK)*Math.min(1,dt*5);bolha.visible=bolhaK>.01;bolha.position.set(heroi.position.x,heroi.position.y+1,heroi.position.z);bolha.rotation.set(t*.4,t*.7,0);bolha.material.opacity=bolhaK*(.3+Math.sin(t*5)*.08);bolhaLuz.material.opacity=bolhaK*.22;
  // estados nas criaturas
  for(const e of[...ctx.selvagens]){e.queima=Math.max(0,(e.queima||0)-dt);e.gelo=Math.max(0,(e.gelo||0)-dt);e.tonto=Math.max(0,(e.tonto||0)-dt);const cor=e.gelo>0?0x70c8ff:e.tonto>0?0xb090ff:e.queima>0?0xff6a10:0;
   if(cor&&!e.marca)e.marca=aura(e.h,0,1,0,2.4,cor,0);if(e.marca){if(cor)e.marca.material.color.setHex(cor);e.marca.material.opacity+=((cor?.55:0)-e.marca.material.opacity)*Math.min(1,dt*6)}
   if(e.h.visible&&(e.queima>0||e.gelo>0)&&Math.random()<dt*16){const p=e.h.position;particula(new THREE.Vector3(p.x+R(-.35,.35),p.y+R(.2,1.7),p.z+R(-.35,.35)),e.gelo>0?0xbfeaff:0xff8a20,R(.12,.3),R(.4,.9),new THREE.Vector3(0,e.gelo>0?-.3:1.4,0))}
   if(e.queima>0)e.vida=Math.max(1,e.vida-4*dt*poder())}
  const hp=heroi.position;
  for(let i=itens.length-1;i>=0;i--){const it=itens[i];it.t+=dt;it.k=Math.min(1,it.k+dt*1.5);const d=Math.hypot(it.x-hp.x,it.z-hp.z);it.g.visible=it.selo.visible=d<40;
   if(it.tipo==='pocao'&&!it.saindo&&d<1.5&&J.pocoes<9&&!it.preso&&(!it.casa||(ctx.casas.dentro(hp)===it.casa&&Math.abs(hp.y+.85-it.g.position.y)<1.6))){it.saindo=.001;J.pocoes++;som.tocar('pegar');ctx.aviso(window.TOQUE?'Poção recolhida · toque no frasco':'Poção recolhida · H para beber',2);materializar(scene,it.corpo,'some',.7,0xff5070);ctx.pintar()}
   if(it.saindo){it.saindo+=dt;if(it.tipo==='pocao')it.g.position.lerp(_v.set(hp.x,hp.y+1.1,hp.z),Math.min(1,dt*6))}
   if(it.preso&&Math.hypot(it.x-heroi.position.x,it.z-heroi.position.z)>2.2)it.preso=false;
   const vis=it.k*Math.max(0,1-it.saindo/.9);it.corpo.rotation.y=it.t*1.2;it.corpo.position.y=Math.sin(it.t*2.2)*.09;it.auras[0].material.opacity=.55*vis*(1+Math.sin(it.t*3)*.18);it.auras[1].material.opacity=.3*vis;it.selo.material.opacity=.75*vis;it.selo.rotation.y=it.t*.5;
   if(d<14&&!it.saindo&&Math.random()<dt*5)particula(new THREE.Vector3(it.x+R(-.5,.5),it.g.position.y-R(.4,.8),it.z+R(-.5,.5)),it.auras[0].material.color.getHex(),R(.06,.14),R(.9,1.6),new THREE.Vector3(0,R(.4,.9),0));
   if(it.saindo>=.95){scene.remove(it.g,it.selo);it.selo.material.dispose();itens.splice(i,1)}}}
 const poucasLuzes=n=>{nLuz=n;luzes.forEach((q,i)=>q.l.visible=i<n)};
 return{esquerda,largarArma,largarPocao,sabe,selada,nomeDe,naMira,poucasLuzes,atualizar,lancar,escolher,girar,trocar,pegar,perto,beber,largar,sincronizar,empunhar,disparo,faiscasDe,onda,explosaoDe,particula,liberadas,custoDe,itens,item}}
