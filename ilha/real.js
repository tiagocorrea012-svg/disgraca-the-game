'use strict';
// Materiais e modelos fotográficos (Poly Haven, CC0). Sem recursos.js o jogo continua com o visual pintado.
const REAL=typeof RECURSOS!=='undefined';
const _fotos=new Map(),_loader=new THREE.TextureLoader();
function foto(url,rep=1){const k=url.length+':'+url.slice(-40)+rep;let t=_fotos.get(k);if(!t){t=_loader.load(url);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;_fotos.set(k,t)}return t}
const FOTO_DE={madeira:'weathered_planks',pedra:'rock_wall_08'},_matReal=new Map();
// versão fotográfica dos materiais construídos; a cor original vira só um tom leve
function materialReal(nome,cor){if(!REAL||!FOTO_DE[nome])return null;const k=nome+cor;let m=_matReal.get(k);if(m)return m;const f=RECURSOS.tex[FOTO_DE[nome]];
 m=new THREE.MeshStandardMaterial({color:new THREE.Color(cor).lerp(new THREE.Color(0xffffff),.55),map:foto(f.diff),normalMap:foto(f.nor),roughness:.9,metalness:0});_matReal.set(k,m);return m}
// chão com terra de floresta e lama nas trilhas e margens
function chaoReal(malha){if(!REAL)return;const g=malha.geometry,p=g.attributes.position,c=g.attributes.color,uv=g.attributes.uv,n=g.attributes.normal,lama=new Float32Array(p.count),e=.6;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),d=Math.abs(x+Math.sin(z*.12)*2.5);lama[i]=Math.max(z>9?clamp((2.6-d)/1.4,0,1):0,clamp((.75-y)*2.2,0,1));
  c.setXYZ(i,.5+c.getX(i)*.5,.5+c.getY(i)*.5,.5+c.getZ(i)*.5);uv.setXY(i,x*.27,z*.27);
  const v=new THREE.Vector3(altura(x-e,z)-altura(x+e,z),2*e,altura(x,z-e)-altura(x,z+e)).normalize();n.setXYZ(i,v.x,v.y,v.z)}
 g.setAttribute('lama',new THREE.BufferAttribute(lama,1));c.needsUpdate=uv.needsUpdate=n.needsUpdate=true;
 const a=RECURSOS.tex.forest_ground_04,b=RECURSOS.tex.brown_mud_leaves_01,m=new THREE.MeshStandardMaterial({vertexColors:true,color:new THREE.Color(1.25,1.28,1.25),map:foto(a.diff),normalMap:foto(a.nor),roughness:.93});
 const segunda={value:foto(b.diff)};
 m.onBeforeCompile=s=>{s.uniforms.mapaLama=segunda;s.vertexShader='attribute float lama;varying float vLama;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLama=lama;');
  s.fragmentShader='uniform sampler2D mapaLama;varying float vLama;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tA=texture2D(map,vUv),tB=texture2D(mapaLama,vUv*.83);diffuseColor*=mix(tA,tB,vLama);')};
 malha.material=m}
// ---------- modelos ----------
const _modelos={};
const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
// cada peça: geometria centrada no chão, com o maior lado medindo 1
function modelo(nome){if(!REAL)return null;if(_modelos[nome])return _modelos[nome];const d=RECURSOS.mod[nome];
 const mats=d.mats.map(m=>m&&new THREE.MeshStandardMaterial({color:0xd0d4d0,map:m.diff?foto(m.diff):null,normalMap:m.nor?foto(m.nor):null,roughness:.92}));
 return _modelos[nome]=d.pecas.map(q=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bytes(q.p)),3));
  const u=new Float32Array(bytes(q.u));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(q.i)),1));g.computeBoundingBox();
  const b=g.boundingBox,t=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),M_=Math.max(t.x,t.y,t.z);g.translate(-c.x,-b.min.y,-c.z);g.scale(1/M_,1/M_,1/M_);g.computeVertexNormals();
  const mat=mats[q.m];if(mat.map)mat.map.flipY=false;if(mat.normalMap)mat.normalMap.flipY=false;g.computeBoundingSphere();return{geo:g,mat,alto:t.y/M_}})}
const _barrilTinto={};
function barrilReal(par,x,z,cor){const m=modelo('Barrel_01');if(!m)return false;const q=m[0],vermelho=cor!==0x7a5636;let mat=q.mat;if(vermelho)mat=_barrilTinto.m||(_barrilTinto.m=Object.assign(q.mat.clone(),{color:new THREE.Color(0xff5a40)}));
 const o=new THREE.Mesh(q.geo.clone(),mat);o.position.set(x,0,z);o.scale.setScalar(.98/q.alto);o.rotation.y=R(0,6.3);o.castShadow=o.receiveShadow=true;par.add(o);return true}
// troncos, tocos e pedras com musgo espalhados em lotes
function espalharReal(scene,sitio,obstaculos){if(!REAL)return[];const lotes=new Map(),o=new THREE.Object3D();
 const por=(peca,x,z,esc,afunda)=>{o.position.set(x,altura(x,z)-afunda,z);o.rotation.set(0,R(0,6.283),0);o.scale.setScalar(esc);o.updateMatrix();
  const k=peca.geo.uuid+'|'+Math.floor(x/26)+','+Math.floor(z/26);let l=lotes.get(k);if(!l)lotes.set(k,l={peca,x:(Math.floor(x/26)+.5)*26,z:(Math.floor(z/26)+.5)*26,m:[]});l.m.push(o.matrix.clone())};
 const grupo=(nome,n,min,max,raio,afunda)=>{const pecas=modelo(nome);for(let i=0;i<n;i++){const[x,z]=sitio(SEGURO+3,RAIO-10,1.2),e=R(min,max);por(pecas[i%pecas.length],x,z,e,afunda*e);obstaculos.push({x,z,r:e*raio})}};
 grupo('dead_tree_trunk',28,2.6,4.2,.2,.02);grupo('tree_stump_01',38,.9,1.7,.3,.04);grupo('rock_moss_set_01',85,.7,2.1,.32,.09);
 const saida=[];for(const l of lotes.values()){const m=new THREE.InstancedMesh(l.peca.geo,l.peca.mat,l.m.length);l.m.forEach((t,i)=>m.setMatrixAt(i,t));m.receiveShadow=true;m.castShadow=l.peca.alto>.5;m.frustumCulled=false;m.userData={x:l.x,z:l.z};scene.add(m);saida.push(m)}
 return saida}
