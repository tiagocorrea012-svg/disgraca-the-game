'use strict';
// Texturas pintadas, árvores, grama, cogumelos, vaga-lumes e selos que acompanham o relevo.
function pintura(n,base,pintar,rep=1){const t=texturaCanvas(n,(g,s)=>{g.fillStyle=base;g.fillRect(0,0,s,s);pintar(g,s)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;return t}
const manchas=(g,s,n,cores,r0,r1)=>{for(let i=0;i<n;i++){g.fillStyle=cores[i%cores.length];g.beginPath();g.ellipse(R(0,s),R(0,s),R(r0,r1),R(r0,r1)*.6,R(0,3),0,7);g.fill()}};
const riscos=(g,s,n,cores,L,ang,w=1.5)=>{for(let i=0;i<n;i++){g.strokeStyle=cores[i%cores.length];g.lineWidth=R(.6,w);const x=R(0,s),y=R(0,s),a=ang+R(-.35,.35),l=R(L*.4,L);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+R(-3,3),y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}};
let _tx=null;
// todas as texturas pintadas ficam aqui, uma por material
function texturas(){if(_tx)return _tx;return _tx={
 metal:pintura(256,'#a8a29a',(g,s)=>{manchas(g,s,120,['rgba(140,70,30,.55)','rgba(60,40,28,.5)','rgba(215,215,205,.25)'],3,16);riscos(g,s,160,['#d8d4c8','#4a423a','#8a4a24'],26,1.57,1.8);g.fillStyle='#3a342e';for(let x=16;x<s;x+=48)for(const y of[14,s-14]){g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}}),
 palha:pintura(256,'#c0a860',(g,s)=>{riscos(g,s,1500,['#f0dc90','#8a6e28','#5a4418','#d8bc5c'],26,0,2.2);g.fillStyle='#4a3418';for(const x of[60,190])g.fillRect(x,0,6,s)}),
 chao:pintura(512,'#b9bcae',(g,s)=>{manchas(g,s,260,['rgba(70,60,40,.35)','rgba(200,205,180,.3)','rgba(40,45,30,.3)'],6,30);riscos(g,s,2600,['#d8e6b0','#7f9660','#4d5c38','#c0b078'],13,-1.57);manchas(g,s,420,['#6c6250','#d2cbb4','#37332a'],.8,3.4);riscos(g,s,70,['#3a2a1a'],34,R(0,6),3)}),
 casca:pintura(256,'#8d7f70',(g,s)=>{riscos(g,s,420,['#3a2d22','#241b14','#b5a590','#574436'],80,1.57,5);manchas(g,s,40,['rgba(80,120,50,.5)','rgba(30,20,12,.6)'],4,16)}),
 madeira:pintura(256,'#b08a64',(g,s)=>{for(let y=0;y<s;y+=42){g.fillStyle='#2a1a0e';g.fillRect(0,y,s,3);g.fillRect(R(0,s),y,3,42)}riscos(g,s,380,['#6a4a2c','#d8b48a','#503418'],60,0,2.5);manchas(g,s,14,['#3a2414'],3,8)}),
 pedra:pintura(256,'#b4bab8',(g,s)=>{manchas(g,s,300,['rgba(60,66,66,.35)','rgba(230,236,232,.3)','rgba(70,110,70,.25)'],3,18);g.strokeStyle='#3c4444';g.lineWidth=2.5;for(let y=0;y<s;y+=51){g.beginPath();g.moveTo(0,y);for(let x=0;x<=s;x+=32)g.lineTo(x,y+R(-3,3));g.stroke();for(let x=(y%102?0:32);x<s;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-4,4),y+51);g.stroke()}}riscos(g,s,30,['#2c3232'],30,R(0,6),2)}),
 folha:pintura(256,'#8aa878',(g,s)=>{riscos(g,s,900,['#c8e0a0','#3e5c34','#1e3220','#78a060'],18,1.57,4)})}}
const mtx={};
function MT(nome,cor,rep){const foto_=typeof materialReal==='function'&&materialReal(nome,cor);if(foto_)return foto_;const k=nome+cor;if(mtx[k])return mtx[k];const t=texturas()[nome].clone();t.needsUpdate=true;if(rep)t.repeat.set(rep,rep);return mtx[k]=new THREE.MeshStandardMaterial({color:cor,map:t,roughness:.92,flatShading:true,side:nome==='folha'?THREE.DoubleSide:THREE.FrontSide})}
function peca(par,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);return m}
const cil=(rt,rb,h,s=7)=>new THREE.CylinderGeometry(rt,rb,h,s);

// galho que se divide, cada trecho um pouco torto
function galho(par,mat,r,L,nivel){const meio=G(par);peca(meio,cil(r*.72,r,L,nivel>1?7:5),mat,0,L/2,0);const ponta=G(meio,0,L,0);ponta.rotation.set(R(-.18,.18),R(0,6),R(-.18,.18));
 if(nivel<=0){peca(ponta,cil(.004,r*.72,L*.55,4),mat,0,L*.27,0);return}
 const n=nivel>1?3:2;for(let i=0;i<n;i++){const f=G(ponta,0,i?-L*R(.05,.35):0,0);f.rotation.set(0,i*6.283/n+R(-.5,.5),0);const b=G(f);b.rotation.z=i?R(.55,1.05):R(.1,.4);galho(b,mat,r*(i?.46:.68),L*R(.55,.78),nivel-1)}}
function arvoreSeca(g){const mat=MT('casca',[0x6a5746,0x4e4a42,0x735a40][Math.random()*3|0]),r=R(.18,.34);
 galho(g,mat,r,R(2.2,3.4),3);
 for(let i=0;i<5;i++){const raiz=G(g);raiz.rotation.y=i*1.256+R(-.3,.3);const m=peca(raiz,cil(.025,r*.55,R(.8,1.4),5),mat,0,.1,r*.95);m.rotation.x=1.32}
 if(Math.random()<.35)for(let i=0;i<9;i++)peca(g,new THREE.ConeGeometry(.045,R(.5,1.3),3),MT('folha',0x54704a),R(-1,1),R(2.6,4),R(-1,1)).rotation.x=3.14}
function pinheiro(g){const H=R(6,9.5),casca=MT('casca',0x54402e),folha=MT('folha',[0x24503a,0x1c4634,0x35542c][Math.random()*3|0]);
 peca(g,cil(.05,R(.22,.34),H,7),casca,0,H/2,0);
 for(let i=0;i<7;i++){const k=i/7,y=2.8+k*(H-2.9),raio=(1-k)*R(1.7,2.2)+.35,n=8;
  for(let j=0;j<n;j++){const ramo=G(g,0,y+R(-.2,.2),0);ramo.rotation.y=j/n*6.283+i*.4+R(-.2,.2);const f=peca(ramo,new THREE.ConeGeometry(raio*.26,raio,4,1,true),folha,0,-raio*.16,raio*.48);f.rotation.x=1.9;f.scale.z=.28}}
 peca(g,new THREE.ConeGeometry(.35,1.1,6),folha,0,H+.1,0)}
function tronco(g){const mat=MT('casca',0x5c4a38),L=R(2,3.6),r=R(.22,.36);const m=peca(g,cil(r*.85,r,L,8),mat,0,r*.8,0);m.rotation.z=1.5708;
 peca(g,cil(r*.6,r*.6,.03,8),MT('madeira',0x9a7650),L/2+.01,r*.8,0).rotation.z=1.5708;for(let i=0;i<3;i++)peca(g,cil(.02,.08,.5,5),mat,R(-L/3,L/3),r*1.7,0).rotation.z=R(-.8,.8)}
function cogumelos(g){const cor=Math.random()<.65?0x39e0c0:0xa860ff;for(let i=0;i<5;i++){const x=R(-.4,.4),z=R(-.4,.4),h=R(.1,.28);peca(g,cil(.02,.03,h,5),M(0xd8d2c0),x,h/2,z);peca(g,new THREE.ConeGeometry(h*.45,h*.4,7),M(cor,glow(cor,1.5)),x,h+.04,z)}}

// vento aplicado às lâminas
function grama(scene,sitioLivre){const geo=new THREE.BufferGeometry(),p=[],c=[];
 for(let i=0;i<7;i++){const a=R(0,6.28),d=R(0,.24),x=Math.cos(a)*d,z=Math.sin(a)*d,h=R(.18,.52),w=.028,la=R(0,3.14),dx=Math.cos(la)*w,dz=Math.sin(la)*w,tx=x+R(-.14,.14),tz=z+R(-.14,.14);
  p.push(x-dx,0,z-dz,x+dx,0,z+dz,tx,h,tz);c.push(.16,.22,.14,.16,.22,.14,.8,1,.55)}
 geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 const nn=geo.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,1,0);
 const tempo={value:0},mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1});
 mat.onBeforeCompile=s=>{s.uniforms.tempo=tempo;s.vertexShader='uniform float tempo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 base=instanceMatrix[3].xyz;float v=sin(tempo*1.7+base.x*.6+base.z*.45)+sin(tempo*3.1+base.x*1.9)*.4;transformed.x+=v*.09*position.y*position.y*3.;transformed.z+=v*.05*position.y*position.y*3.;')};
 const lotes=[],LADO=26,mapa=new Map(),o=new THREE.Object3D(),cor=new THREE.Color();
 for(let i=0;i<24000;i++){const a=R(0,6.283),d=Math.sqrt(Math.random())*(RAIO-5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(altura(x,z)<.12||!sitioLivre(x,z))continue;const k=Math.floor(x/LADO)+','+Math.floor(z/LADO);let l=mapa.get(k);if(!l)mapa.set(k,l=[]);l.push([x,z])}
 for(const[k,l]of mapa){const m=new THREE.InstancedMesh(geo.clone(),mat,l.length),[cx,cz]=k.split(',').map(n=>(+n+.5)*LADO);
  l.forEach(([x,z],i)=>{o.position.set(x,altura(x,z)-.03,z);o.rotation.set(0,R(0,6.3),0);const e=R(.6,1.35);o.scale.set(e,e*R(.7,1.4),e);o.updateMatrix();m.setMatrixAt(i,o.matrix);cor.setHex([0x6fae58,0x8aa84a,0x4e9a66,0xa89a50,0x5c8c48][Math.random()*5|0]);m.setColorAt(i,cor)});
  m.frustumCulled=false;m.receiveShadow=true;m.userData={x:cx,z:cz};scene.add(m);lotes.push(m)}
 return{lotes,tempo}}
function vagalumes(scene,n,cor,tam,alcance){const geo=new THREE.BufferGeometry(),p=new Float32Array(n*3),d=[];for(let i=0;i<n;i++){d.push({x:R(-alcance,alcance),z:R(-alcance,alcance),y:R(.15,3),f:R(0,6.3),v:R(.3,1)})}
 geo.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(geo,new THREE.PointsMaterial({map:texPonto,color:cor,size:tam,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.frustumCulled=false;scene.add(m);
 return(t,alvo)=>{d.forEach((q,i)=>{if(q.x-alvo.x>alcance)q.x-=alcance*2;if(q.x-alvo.x<-alcance)q.x+=alcance*2;if(q.z-alvo.z>alcance)q.z-=alcance*2;if(q.z-alvo.z<-alcance)q.z+=alcance*2;
  const x=q.x+Math.sin(t*q.v+q.f)*.7,z=q.z+Math.cos(t*q.v*.8+q.f)*.7;p[i*3]=x;p[i*3+1]=Math.max(0,altura(x,z))+q.y+Math.sin(t*1.3*q.v+q.f)*.25;p[i*3+2]=z});geo.attributes.position.needsUpdate=true;m.material.opacity=.7+Math.sin(t*2)*.25}}
const texPonto=texturaCanvas(64,(g)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.2,'rgba(255,255,255,.85)');q.addColorStop(.5,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
function aura(par,x,y,z,esc,cor,op=.6){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texPonto,color:cor,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,y,z);s.scale.set(esc,esc,1);s.userData.op=op;par.add(s);return s}

// ---------- selos e manchas que acompanham o chão ----------
const GLSL_ALTURA=`float relevoAlt(vec2 p){float d=length(p);float h=1.1+sin(p.x*.09)*cos(p.y*.07)*1.1+sin(p.x*.23+p.y*.17)*.35;h=1.+(h-1.)*clamp((d-14.)/10.,0.,1.);float b=clamp((d-88.)/16.,0.,1.);return h*(1.-b)-b*1.6;}`;
function assentavel(m,eleva=.16){const u={uRelevo:{value:0},uTraco:{value:1},uEleva:{value:eleva}};m.material.userData.u=u;
 m.material.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='uniform float uRelevo,uEleva;varying vec2 vSelo;\n'+GLSL_ALTURA+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSelo=position.xz;if(uRelevo>.5){vec4 w=modelMatrix*vec4(transformed,1.);transformed.y+=relevoAlt(w.xz)+uEleva-w.y;}');
  s.fragmentShader='uniform float uTraco;varying vec2 vSelo;\n'+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
 if(uTraco<.999){float a=fract(atan(vSelo.x,vSelo.y)/6.28318+.5+length(vSelo)*.35);float t=uTraco*1.15;float v=1.-smoothstep(t-.1,t,a);float ponta=smoothstep(t-.16,t-.07,a)*v;gl_FragColor.rgb*=1.+ponta*5.;gl_FragColor.a*=v;}`)};
 m.material.customProgramCacheKey=()=>'selo';
 m.onBeforeRender=(r,cena)=>{u.uRelevo.value=cena.userData.relevo?1:0};m.frustumCulled=false;return m}
function mancha(par,x,z,r,mat,eleva=.07){const n=14,p=[x,altura(x,z)+eleva,z],ix=[];
 for(let i=0;i<n;i++){const a=i/n*6.283,d=r*R(.6,1.25),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,mx=x+Math.cos(a)*d*.5,mz=z+Math.sin(a)*d*.5;p.push(mx,altura(mx,mz)+eleva,mz,px,altura(px,pz)+eleva,pz)}
 for(let i=0;i<n;i++){const a=1+i*2,b=a+1,c=1+((i+1)%n)*2,d=c+1;ix.push(0,c,a,a,c,b,c,d,b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;par.add(m);return m}
