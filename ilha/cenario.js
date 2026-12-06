'use strict';
// Materiais lisos, grama, vaga-lumes e selos que acompanham o relevo.
const manchas=(g,s,n,cores,r0,r1)=>{for(let i=0;i<n;i++){g.fillStyle=cores[i%cores.length];g.beginPath();g.ellipse(R(0,s),R(0,s),R(r0,r1),R(r0,r1)*.6,R(0,3),0,7);g.fill()}};
const mtx={};
// estilo cartoon: cor chapada, sem textura; o nome só indica o tipo da peça
function MT(nome,cor){const k=nome+cor;return mtx[k]||(mtx[k]=new THREE.MeshStandardMaterial({color:cor,roughness:.95,flatShading:true,side:nome==='folha'?THREE.DoubleSide:THREE.FrontSide}))}
function peca(par,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);return m}
const cil=(rt,rb,h,s=7)=>new THREE.CylinderGeometry(rt,rb,h,s);

// vento aplicado às lâminas
function grama(scene,sitioLivre){const geo=new THREE.BufferGeometry(),p=[],c=[];
 for(let i=0;i<5;i++){const a=R(0,6.28),d=R(0,.24),x=Math.cos(a)*d,z=Math.sin(a)*d,h=R(.18,.46),w=.055,la=R(0,3.14),dx=Math.cos(la)*w,dz=Math.sin(la)*w,tx=x+R(-.14,.14),tz=z+R(-.14,.14);
  p.push(x-dx,0,z-dz,x+dx,0,z+dz,tx,h,tz);c.push(.64,.72,.86,.64,.72,.86,.86,.92,1.14)}
 geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 const nn=geo.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,1,0);
 const tempo={value:0},mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1});
 mat.onBeforeCompile=s=>{s.uniforms.tempo=tempo;s.vertexShader='uniform float tempo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 base=instanceMatrix[3].xyz;float v=sin(tempo*1.7+base.x*.6+base.z*.45)+sin(tempo*3.1+base.x*1.9)*.4;transformed.x+=v*.09*position.y*position.y*3.;transformed.z+=v*.05*position.y*position.y*3.;')};
 const lotes=[],LADO=26,mapa=new Map(),o=new THREE.Object3D(),cor=new THREE.Color();
 for(let i=0;i<110000;i++){const a=R(0,6.283),d=Math.sqrt(Math.random())*(RAIO-5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(altura(x,z)<.12||!sitioLivre(x,z))continue;const k=Math.floor(x/LADO)+','+Math.floor(z/LADO);let l=mapa.get(k);if(!l)mapa.set(k,l=[]);l.push([x,z])}
 for(const[k,l]of mapa){const m=new THREE.InstancedMesh(geo.clone(),mat,l.length),[cx,cz]=k.split(',').map(n=>(+n+.5)*LADO);
  l.forEach(([x,z],i)=>{o.position.set(x,altura(x,z)-.03,z);o.rotation.set(0,R(0,6.3),0);const e=R(.6,1.35);o.scale.set(e,e*R(.7,1.4),e);o.updateMatrix();m.setMatrixAt(i,o.matrix);cor.setHex([0x586a70,0x6e5a90,0x45546a,0x7c5a84,0x525a80][Math.random()*5|0]);m.setColorAt(i,cor)});
  m.frustumCulled=false;m.receiveShadow=true;m.userData={x:cx,z:cz};scene.add(m);lotes.push(m)}
 return{lotes,tempo}}
function vagalumes(scene,n,cor,tam,alcance){const geo=new THREE.BufferGeometry(),p=new Float32Array(n*3),d=[];for(let i=0;i<n;i++){d.push({x:R(-alcance,alcance),z:R(-alcance,alcance),y:R(.15,3),f:R(0,6.3),v:R(.3,1)})}
 geo.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(geo,new THREE.PointsMaterial({map:texPonto,color:cor,size:tam,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.frustumCulled=false;scene.add(m);
 return(t,alvo,forca=1)=>{m.visible=forca>.03;d.forEach((q,i)=>{if(q.x-alvo.x>alcance)q.x-=alcance*2;if(q.x-alvo.x<-alcance)q.x+=alcance*2;if(q.z-alvo.z>alcance)q.z-=alcance*2;if(q.z-alvo.z<-alcance)q.z+=alcance*2;
  const x=q.x+Math.sin(t*q.v+q.f)*.7,z=q.z+Math.cos(t*q.v*.8+q.f)*.7;p[i*3]=x;p[i*3+1]=Math.max(0,altura(x,z))+q.y+Math.sin(t*1.3*q.v+q.f)*.25;p[i*3+2]=z});geo.attributes.position.needsUpdate=true;m.material.opacity=(.7+Math.sin(t*2)*.25)*forca}}
const texPonto=texturaCanvas(64,(g)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.2,'rgba(255,255,255,.85)');q.addColorStop(.5,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
// força de todos os halos de uma vez: contida à noite e quase apagada de dia
const forcaAura={value:.62};
function comForca(s){s.uniforms.forcaAura=forcaAura;s.fragmentShader='uniform float forcaAura;\n'+s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse, opacity * forcaAura );')}
function aura(par,x,y,z,esc,cor,op=.6){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texPonto,color:cor,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.material.onBeforeCompile=comForca;s.position.set(x,y,z);s.scale.set(esc,esc,1);s.userData.op=op;par.add(s);return s}

// ---------- selos e manchas que acompanham o chão ----------
const GLSL_ALTURA=`float relevoAlt(vec2 p){float d=length(p);float h=1.1+sin(p.x*.09)*cos(p.y*.07)*1.1+sin(p.x*.23+p.y*.17)*.35;h=1.+(h-1.)*clamp((d-14.)/10.,0.,1.);h=1.+(h-1.)*clamp(max((abs(p.x)-45.5)/9.,(abs(p.y+56.)-25.5)/9.),0.,1.);float b=clamp((d-306.)/16.,0.,1.);return h*(1.-b)-b*1.6;}`;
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
