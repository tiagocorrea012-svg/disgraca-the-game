'use strict';
// Mundo da ilha: terreno, cenário fundido (otimização), capela, fumaça e pentagramas.
const CIANO=0x7fd4e0,RAIO=102,SEGURO=14;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=k=>k*k*(3-2*k);
function altura(x,z){const d=Math.hypot(x,z);let h=1.1+Math.sin(x*.09)*Math.cos(z*.07)*1.1+Math.sin(x*.23+z*.17)*.35;
 h=1+(h-1)*clamp((d-SEGURO)/10,0,1);const borda=clamp((d-(RAIO-14))/16,0,1);return h*(1-borda)-borda*1.6}

function texturaCanvas(n,pintar){const c=document.createElement('canvas');c.width=c.height=n;pintar(c.getContext('2d'),n);return new THREE.CanvasTexture(c)}
const texFumaca=texturaCanvas(128,(g,n)=>{for(let i=0;i<26;i++){const x=R(34,94),y=R(40,88),r=R(14,34),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.17)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)}});
const texPenta=texturaCanvas(512,(g,n)=>{g.translate(n/2,n/2);g.strokeStyle='#fff';g.lineCap='round';g.shadowColor='#fff';g.shadowBlur=14;
 const anel=(r,w)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,6.3);g.stroke()};anel(238,7);anel(222,2);anel(176,4);anel(62,2);
 g.lineWidth=6;g.beginPath();for(let i=0;i<=5;i++){const a=Math.PI/2+i*4*Math.PI/5,x=Math.cos(a)*176,y=Math.sin(a)*176;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
 g.lineWidth=3;for(let i=0;i<20;i++){g.save();g.rotate(i/20*6.283);g.translate(0,-199);g.beginPath();g.moveTo(0,-13);g.lineTo(0,13);
  const v=i%4;if(v===0){g.moveTo(0,-13);g.lineTo(9,-4);g.lineTo(0,3)}else if(v===1){g.moveTo(-8,-8);g.lineTo(8,7)}else if(v===2){g.moveTo(-8,-3);g.lineTo(0,-13);g.lineTo(8,-3)}else{g.moveTo(-7,4);g.lineTo(7,-9);g.moveTo(0,5);g.lineTo(8,13)}g.stroke();g.restore()}});
const geoPenta=new THREE.PlaneGeometry(2,2,26,26);geoPenta.rotateX(-Math.PI/2);
function pentagrama(raio,cor=CIANO){const m=new THREE.Mesh(geoPenta,new THREE.MeshBasicMaterial({map:texPenta,color:cor,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.scale.set(raio,1,raio);m.renderOrder=2;return assentavel(m)}
function fumaca(scene,x,y,z,esc,op,cor=0x9fc3c9){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texFumaca,color:cor,transparent:true,opacity:op,depthWrite:false}));s.position.set(x,y,z);s.scale.set(esc,esc*.5,1);s.userData.op=op;scene.add(s);return s}

// junta todas as malhas paradas por região e material: milhares de desenhos viram poucas centenas
function fundir(scene,grupos,lado=26){const baldes=new Map(),v=new THREE.Vector3();
 for(const g of grupos){g.updateMatrixWorld(true);const cx=Math.floor(g.position.x/lado),cz=Math.floor(g.position.z/lado);
  g.traverse(m=>{if(!m.isMesh)return;const pinta=typeof pintado==='function'&&podePintar(m.material),mat=pinta?pintado(m.material):m.material,tinta=m.material.color;const geo=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone());geo.applyMatrix4(m.matrixWorld);
   const k=cx+','+cz+','+mat.uuid+','+m.castShadow,uv=geo.attributes.uv;let b=baldes.get(k);if(!b)baldes.set(k,b={mat,c:pinta?[]:null,sombra:m.castShadow,x:(cx+.5)*lado,z:(cz+.5)*lado,p:[],u:[],n:0});
   const a=geo.attributes.position.array;b.p.push(a);b.u.push(uv?uv.array:new Float32Array(a.length/3*2));b.n+=a.length;if(b.c){const t=new Float32Array(a.length);for(let i=0;i<a.length;i+=3){t[i]=tinta.r;t[i+1]=tinta.g;t[i+2]=tinta.b}b.c.push(t)}geo.dispose();m.geometry.dispose()});
  scene.remove(g)}
 const saida=[];for(const b of baldes.values()){const arr=new Float32Array(b.n);let o=0;for(const a of b.p){arr.set(a,o);o+=a.length}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));const uvs=new Float32Array(b.n/3*2);let q=0;for(const a of b.u){uvs.set(a,q);q+=a.length}g.setAttribute('uv',new THREE.BufferAttribute(uvs,2));if(b.c){const t=new Float32Array(b.n);let i=0;for(const a of b.c){t.set(a,i);i+=a.length}g.setAttribute('color',new THREE.BufferAttribute(t,3))}g.computeVertexNormals();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,b.mat);m.castShadow=b.sombra;m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData={x:b.x,z:b.z};scene.add(m);saida.push(m)}
 return saida}

// distância até a borda do quadrado, para nada surgir recortado perto do jogador
const afastado=(m,p)=>Math.hypot(Math.max(0,Math.abs(m.userData.x-p.x)-13),Math.max(0,Math.abs(m.userData.z-p.z)-13));
function agua(){const g=new THREE.PlaneGeometry(440,440,150,150);g.rotateX(-Math.PI/2);const tempo={value:0};
 const mat=new THREE.MeshStandardMaterial({color:0x1a6e7a,emissive:0x062c34,roughness:.16,metalness:.5,transparent:true,opacity:.86});
 mat.onBeforeCompile=s=>{s.uniforms.tempo=tempo;
  s.vertexShader='uniform float tempo;varying vec2 vAg;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vAg=position.xz;transformed.y+=sin(position.x*.9+tempo*1.4)*.035+sin(position.z*1.3-tempo*1.1)*.03;');
  s.fragmentShader='uniform float tempo;varying vec2 vAg;\n'+GLSL_ALTURA+'\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec2 p=vAg;float a=cos(p.x*1.7+p.y*.6+tempo*1.6)*.5+cos(p.x*3.9-p.y*2.3-tempo*2.3)*.3+cos(p.x*7.1+p.y*5.3+tempo*3.)*.14;float b=cos(p.y*1.9-p.x*.4+tempo*1.2)*.5+cos(p.y*4.3+p.x*2.7-tempo*2.)*.3+cos(p.y*8.3-p.x*4.1-tempo*2.7)*.14;
  normal=normalize(normal+mat3(viewMatrix)*vec3(a,0.,b)*.2);}`).replace('#include <dithering_fragment>',`#include <dithering_fragment>
  {float fundo=-relevoAlt(vAg);float onda=sin(fundo*26.-tempo*2.2+sin(vAg.x*2.)*1.5+sin(vAg.y*2.3));float espuma=(1.-smoothstep(0.,.3,fundo))*smoothstep(.1,.9,onda);
  float perto=1.-smoothstep(8.,30.,length(vViewPosition));gl_FragColor.rgb+=vec3(.35,.55,.55)*espuma*perto*.55;gl_FragColor.a*=mix(.55,1.,smoothstep(0.,.9,fundo));}`)};
 const m=new THREE.Mesh(g,mat);m.userData.tempo=tempo;return m}
// céu com lua difusa e duas linhas de floresta ao longe, na mesma cor da névoa
function horizonte(nevoa){const m=new THREE.Mesh(new THREE.SphereGeometry(190,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{nevoa:{value:nevoa},tempo:{value:0}},
 vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 nevoa;uniform float tempo;varying vec3 vD;
 float h(float x){return fract(sin(x*127.1)*43758.5);}
 float mata(float a,float f,float base,float amp){float x=a*f,i=floor(x),q=abs(fract(x)-.5)*2.;float relevo=sin(a*3.)*.5+sin(a*7.+1.3)*.3;return base+relevo*amp*.6+(1.-q)*amp*(.4+h(i));}
 void main(){vec3 d=normalize(vD);float a=atan(d.x,d.z),y=d.y;vec3 c=mix(nevoa,vec3(.012,.03,.05),smoothstep(.02,.55,y));
  float lua=max(0.,dot(d,normalize(vec3(-60.,46.,-130.))));c+=vec3(.28,.4,.45)*pow(lua,60.)+vec3(.05,.09,.11)*pow(lua,6.);
  float nuv=sin(a*5.+tempo*.02+y*9.)*sin(a*11.-tempo*.015+y*23.);c+=vec3(.025,.045,.055)*smoothstep(0.,.8,nuv)*smoothstep(.06,.25,y)*(1.-smoothstep(.3,.7,y));
  c=mix(c,nevoa*.74,smoothstep(.004,-.004,y-mata(a,38.,.07,.035)));c=mix(c,nevoa*.52,smoothstep(.004,-.004,y-mata(a+1.7,61.,.025,.028)));
  c=mix(c,nevoa,1.-smoothstep(-.02,.035,y));gl_FragColor=vec4(c,1.);}`}));m.renderOrder=-1;m.frustumCulled=false;return m}

function construirMundo(scene){
 const obstaculos=[],parados=[],capelaPartes=[];
 scene.background=new THREE.Color(0x0b1a1e);scene.fog=new THREE.FogExp2(0x0c1d21,.095);scene.userData.relevo=true;
 scene.add(new THREE.HemisphereLight(0x5fa6c0,0x182210,.62));
 const lua=new THREE.DirectionalLight(0x9fd0ff,.5);lua.castShadow=true;lua.shadow.mapSize.set(1024,1024);
 Object.assign(lua.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:70});scene.add(lua,lua.target);
 const disco=new THREE.Mesh(new THREE.IcosahedronGeometry(6,1),new THREE.MeshBasicMaterial({color:0xdaf0f3,fog:false}));scene.add(disco);
 {const g=new THREE.PlaneGeometry(250,250,120,120);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);x+=R(-.45,.45);z+=R(-.45,.45);p.setXYZ(i,x,altura(x,z),z)}
  const n=g.toNonIndexed(),q=n.attributes.position,cor=[],c=new THREE.Color();
  for(let i=0;i<q.count;i+=3){const x=q.getX(i),z=q.getZ(i),y=(q.getY(i)+q.getY(i+1)+q.getY(i+2))/3,s=Math.random(),trilha=Math.abs(x+Math.sin(z*.12)*2.5)<1.7&&z>9;
   c.set(y<.45?[0x6a6648,0x57583c][s*2|0]:trilha?[0x6a4e32,0x7a5a38][s*2|0]:s<.01?0x6a1014:[0x35603a,0x47703a,0x5a6a32,0x2c5238,0x4c5e2c][s*5|0]);for(let k=0;k<3;k++)cor.push(c.r,c.g,c.b)}
  n.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));{const uv=n.attributes.uv;for(let i=0;i<q.count;i++)uv.setXY(i,q.getX(i)*.19,q.getZ(i)*.19)}n.computeVertexNormals();
  const m=new THREE.Mesh(n,new THREE.MeshStandardMaterial({vertexColors:true,map:texturas().chao,flatShading:true,roughness:1}));m.receiveShadow=true;if(typeof chaoReal==='function')chaoReal(m);scene.add(m)}
 const mar=agua();scene.add(mar);const ceu=horizonte(scene.fog.color);scene.add(ceu);

 function sitio(min,max,folga=1){for(let i=0;i<80;i++){const a=R(0,6.283),d=R(min,max),x=Math.cos(a)*d,z=Math.sin(a)*d;
  if(altura(x,z)>.5&&obstaculos.every(o=>Math.hypot(o.x-x,o.z-z)>o.r+folga))return[x,z]}return[min,min*.3]}
 const prop=(x,z,r)=>{const g=G(scene,x,altura(x,z),z);parados.push(g);if(r)obstaculos.push({x,z,r});return g};
 // floresta: árvores secas, pinheiros, troncos caídos, cogumelos, ruínas e círculos de pedra
 for(let i=0;i<250;i++){const[x,z]=sitio(SEGURO+3,RAIO-6),g=prop(x,z,.42);arvoreSeca(g);g.rotation.set(R(-.06,.06),R(0,6),R(-.06,.06))}
 for(let i=0;i<180;i++){const[x,z]=sitio(SEGURO+5,RAIO-5),g=prop(x,z,.45);pinheiro(g);g.rotation.y=R(0,6)}
 for(let i=0;i<34;i++){const[x,z]=sitio(SEGURO+2,RAIO-9),g=prop(x,z,.7);tronco(g);g.rotation.y=R(0,6)}
 for(let i=0;i<70;i++){const[x,z]=sitio(SEGURO+1,RAIO-8,.3),g=prop(x,z,0);cogumelos(g);if(i%3===0)aura(scene,x,altura(x,z)+.25,z,1.5,0x30c8b0,.32)}
 for(let i=0;i<150;i++){const[x,z]=sitio(SEGURO,RAIO-8,.2),g=prop(x,z,0);for(let k=0;k<9;k++){const f=peca(g,new THREE.ConeGeometry(.06,R(.4,.8),3),MT('folha',0x3e7a46),R(-.25,.25),.18,R(-.25,.25));f.rotation.set(R(-1,1),R(0,6),R(-1,1));f.scale.z=.25}}
 for(let i=0;i<16;i++){const[x,z]=sitio(SEGURO+8,RAIO-14,2),g=prop(x,z,.9),P=MT('pedra',0x74807c);for(let k=0;k<4;k++){const h=R(.5,2.4);peca(g,new THREE.BoxGeometry(.55,h,.42),P,k*.56-.85,h/2,0).rotation.z=R(-.05,.05)}for(let k=0;k<7;k++)peca(g,new THREE.BoxGeometry(R(.2,.45),R(.15,.3),R(.2,.4)),P,R(-1.4,1.4),.1,R(-1,1)).rotation.set(R(0,3),R(0,3),R(0,3));g.rotation.y=R(0,6)}
 for(const[cx,cz]of[[-48,6],[22,-34],[40,38]]){for(let i=0;i<7;i++){const a=i/7*6.283,x=cx+Math.cos(a)*4,z=cz+Math.sin(a)*4,g=prop(x,z,.45);peca(g,new THREE.CylinderGeometry(.18,.42,R(1.6,2.6),5),MT('pedra',0x66787a),0,1,0).rotation.set(R(-.12,.12),a,R(-.12,.12));add(g,Box(.08,.35,.05),0x66ffe0,0,1.2,.33,glow(0x30e0c0,1.8));aura(scene,x,altura(x,z)+1.3,z,1.4,0x40f0d0,.3)}
  const s=pentagrama(3.4,0x40d8b8);s.material.opacity=.4;s.position.set(cx,altura(cx,cz)+.2,cz);scene.add(s)}
 recheio(prop,sitio,obstaculos,scene);
 const reais=typeof espalharReal==='function'?espalharReal(scene,sitio,obstaculos):[];
 // lampiões velhos na trilha
 for(let i=0;i<8;i++){const z=15+i*7,x=-Math.sin(z*.12)*2.5+(i%2?2.4:-2.4);if(altura(x,z)<.5)continue;const g=prop(x,z,.2);peca(g,new THREE.CylinderGeometry(.05,.09,2,5),MT('madeira',0x5a4430),0,1,0);add(g,Ico(.13),0xffc060,0,2.1,0,glow(0xff9a20,2.4));add(g,Cone(.2,.18,4),0x1c1812,0,2.3,0);aura(scene,x,altura(x,z)+2.1,z,2.3,0xffa030,.45)}
 for(const[cx,cz]of[[26,14],[-30,-20],[8,-42]])for(let i=0;i<14;i++){const x=cx+(i%5)*2-4+R(-.4,.4),z=cz+(i/5|0)*2.4-2,g=prop(x,z,.4);
  add(g,Box(.6,.8,.14),0x57676a,0,.4,0);if(i%3===0){add(g,Box(.14,.6,.12),0x57676a,0,1.05,0);add(g,Box(.44,.13,.12),0x57676a,0,1.12,0)}
  add(g,Box(.66,.1,.9),0x1b201a,0,.03,.5);g.rotation.set(R(-.15,.15),R(-.4,.4),R(-.15,.15))}
 for(let i=0;i<80;i++){const[x,z]=sitio(SEGURO+1,RAIO),s=R(.25,1.1),g=prop(x,z,s*.8);add(g,Dod(s),i%2?0x354043:0x2b3334,0,s*.4,0).rotation.set(R(0,3),R(0,3),0)}
 for(let i=0;i<60;i++){const[x,z]=sitio(SEGURO,RAIO-10);mancha(scene,x,z,R(.4,1.3),M(BLOOD,WET)).castShadow=false;
  if(i%3===0){const g=prop(x,z,0);for(let k=0;k<5;k++)add(g,Box(R(.25,.55),.05,.06),0xd9d4c0,R(-.7,.7),.1,R(-.7,.7)).rotation.y=R(0,3);add(g,Ico(.14),0xe0dac6,.3,.18,.2);g.traverse(o=>{if(o.isMesh)o.castShadow=false})}}
 // cerca do santuário
 for(let i=0;i<40;i++){const a=i/40*6.283;if(Math.abs(Math.sin(a))<.22&&Math.cos(a)>0)continue;const x=Math.sin(a)*13,z=Math.cos(a)*13,g=prop(x,z,0);add(g,prism(.07,.1,1,5),0x2a221a,0,.5,0).rotation.z=R(-.14,.14);add(g,Cone(.09,.2,4),0x2a221a,0,1.08,0)}

 // ---------- capela: porto seguro ----------
 const PE=0x56676b,PE2=0x445257,MAD=0x3a2a1e,ouro=0xc9a24a;
 const cap=G(scene,0,1,0);capelaPartes.push(cap);
 const parede=(x,z,w,d,h=3.6)=>{add(cap,Box(w,h,d),PE,x,h/2,z);add(cap,Box(w+.14,.2,d+.14),PE2,x,h+.1,z);add(cap,Box(w+.1,.35,d+.1),PE2,x,.17,z);
  const n=Math.ceil(Math.max(w,d)/.7);for(let i=0;i<=n;i++)obstaculos.push({x:x+(w>d?-w/2+i*w/n:0),z:z+(d>=w?-d/2+i*d/n:0),r:.42,parede:true})};
 parede(-6,0,.5,16);parede(6,0,.5,16);parede(0,-8,12,.5,4.6);parede(-4,8,4,.5);parede(4,8,4,.5);
 const piso=add(cap,Box(11.6,.06,15.6),0x333d40,0,.02,0);piso.castShadow=false;add(cap,Box(1.7,.02,13),0x14383e,0,.06,1);
 for(const x of[-6,6])for(const z of[-8,-4,0,4,8]){add(cap,Box(.8,4.3,.8),PE2,x,2.15,z);add(cap,Cone(.55,.8,4),PE2,x,4.7,z).rotation.y=Math.PI/4}
 // vitrais
 for(const x of[-5.72,5.72])for(const z of[-6,-2,2,6]){add(cap,Box(.05,1.5,.8),0x7fd4e0,x,2.1,z,glow(0x2f8f9e,1));const c=add(cap,Cone(.42,.55,4),0x7fd4e0,x,3.1,z,glow(0x2f8f9e,1));c.scale.x=.08;add(cap,Box(.07,1.6,.06),PE2,x,2.15,z)}
 // pórtico, empena e torre do sino
 for(const s of[-1,1]){add(cap,Box(.55,3.9,.7),PE2,s*2.2,1.95,8.1);add(cap,Box(2.8,.35,.6),PE2,s*1.15,4.35,8.1).rotation.z=s*-.62}
 add(cap,Box(.2,1.5,.2),ouro,0,6,8.1,glow(0x6a5420,1));add(cap,Box(.85,.2,.2),ouro,0,6.25,8.1,glow(0x6a5420,1));
 add(cap,Box(2.6,4.4,2.6),PE,-4.6,6,-6.6);add(cap,Cone(2.1,3.4,4),0x1d262a,-4.6,9.9,-6.6).rotation.y=Math.PI/4;add(cap,Cone(.38,.55,7),ouro,-4.6,6.6,-5.15,{metalness:.7,roughness:.4});
 for(const z of[-6,-2,2,6]){for(const s of[-1,1])add(cap,Box(6.7,.18,.22),MAD,s*2.95,4.75,z).rotation.z=s*-.33}add(cap,Box(.25,.25,15),MAD,0,5.75,0);
 // bancos
 for(const z of[-1.2,1.2,3.6])for(const s of[-1,1]){const b=G(cap,s*3.1,0,z);add(b,Box(3,.1,.55),MAD,0,.5,0);add(b,Box(3,.7,.08),MAD,0,.85,.28);for(const k of[-1.4,0,1.4])add(b,Box(.1,.52,.55),0x2c1f15,k,.26,0);
  for(const k of[-1,0,1])obstaculos.push({x:s*3.1+k,z,r:.45,baixo:true})}
 // altar
 add(cap,Box(5,.3,2.6),PE2,0,.15,-6.4);add(cap,Box(2.2,.95,.8),PE,0,.75,-6.9);add(cap,Box(2.4,.08,.9),0x5a1418,0,1.27,-6.9);
 add(cap,Box(.22,2,.18),0x5c6c70,0,3,-7.65,glow(0x35585e,.8));add(cap,Box(1.1,.22,.18),0x5c6c70,0,3.4,-7.65,glow(0x35585e,.8));
 const velas=[];for(const[x,y,z]of[[-.9,1.45,-6.9],[-.65,1.4,-6.75],[.8,1.46,-6.9],[1,1.38,-6.7],[-2.2,.55,-6],[2.2,.55,-6],[-5.2,.4,6.8],[5.2,.4,6.8],[-5.2,.4,-3],[5.2,.4,-3]]){add(cap,prism(.05,.06,.3,6),0xd8d0b8,x,y-.15,z);const f=add(cap,Cone(.045,.13,5),0xffc46a,x,y+.06,z,glow(0xff9a2a,2.5));velas.push([x,y+1.06,z])}
 obstaculos.push({x:0,z:-6.9,r:1.15});
 // fonte de cura (esquerda) e atril do saber (direita)
 const fonte={x:-3.9,z:-5};{const f=G(cap,fonte.x,0,fonte.z);add(f,prism(.35,.5,.8,8),PE,0,.4,0);add(f,prism(.85,.6,.32,8),PE2,0,.95,0);add(f,prism(.7,.7,.03,8),0x8ef0d0,0,1.12,0,glow(0x2fbf90,1.6))}
 const atril={x:3.9,z:-5};{const a=G(cap,atril.x,0,atril.z);add(a,prism(.16,.34,1.05,6),MAD,0,.52,0);const l=G(a,0,1.16,0);l.rotation.x=.4;add(l,Box(.9,.09,.62),0x1d3a40,0,0,0);for(const s of[-1,1])add(l,Box(.4,.04,.52),0xd9d6c4,s*.21,.07,0).rotation.z=s*.12}
 obstaculos.push({x:fonte.x,z:fonte.z,r:.85},{x:atril.x,z:atril.z,r:.6});
 for(const[x,z,c,i,d]of[[0,-6,0xffb060,1.5,11],[-3.9,-4.6,0x5fffc8,1,6],[3.9,-4.6,CIANO,1,6],[0,8.8,0xffa850,.9,9]]){const l=new THREE.PointLight(c,i,d);l.position.set(x,3,z);scene.add(l)}
 for(const s of[-1,1]){const g=prop(s*2.6,10.6,.25);add(g,prism(.06,.1,1.6,5),0x222,0,.8,0);add(g,Ico(.17),0xffb347,0,1.75,0,glow(0xff9a2a,2))}

 // pedra e madeira pintadas nas peças construídas
 const TROCA={0x56676b:['pedra',0x7f9094],0x445257:['pedra',0x62767c],0x333d40:['pedra',0x4c5a5e],0x57676a:['pedra',0x7a8c8c],0x354043:['pedra',0x56686a],0x2b3334:['pedra',0x44544c],0x3a2e1f:['madeira',0x70502e],0x3a2a1e:['madeira',0x7a4e2c],0x2c1f15:['madeira',0x563820],0x2a221a:['madeira',0x5c4630]};
 for(const g of parados.concat(capelaPartes))g.traverse(o=>{if(o.isMesh&&!o.material.map){const t=TROCA[o.material.color.getHex()];if(t)o.material=MT(t[0],t[1])}});
 for(const[x,y,z]of velas)aura(scene,x,y+.06,z,.85,0xffa030,.65);
 aura(scene,fonte.x,2.2,fonte.z,3,0x50f0c0,.45);aura(scene,0,4.3,-7.4,3,0xbfe8ff,.12);aura(scene,atril.x,2.35,atril.z,2,CIANO,.45);
 for(const z of[-6,-2,2,6])for(const x of[-5.5,5.5])aura(scene,x,3.2,z,2.2,0x50d0e8,.22);
 for(const s of[-1,1])aura(scene,s*2.6,2.75,10.6,2.4,0xffa030,.5);
 const verdes=grama(scene,(x,z)=>!(Math.abs(x)<7.5&&Math.abs(z)<9.5)&&!(Math.abs(x+Math.sin(z*.12)*2.5)<1.5&&z>9));
 const luzinhas=vagalumes(scene,130,0xc8ff70,.15,18),poeira=vagalumes(scene,170,0x70e8ff,.08,15);

 // otimização: tudo que não se mexe vira poucas malhas
 const pedacos=fundir(scene,parados);fundir(scene,capelaPartes,1000);
 const selo=pentagrama(3.2);selo.position.set(0,1.1,6.0);selo.material.opacity=.35;scene.add(selo);
 const chamaFonte=fumaca(scene,fonte.x,2.5,fonte.z,1.6,.22,0x8ef0d0);

 // fumaça: nuvens baixas que acompanham o jogador
 let gramaK=0;const nuvens=[];for(let i=0;i<170;i++){const x=R(-42,42),z=R(-42,42);nuvens.push(fumaca(scene,x,0,z,R(5,13),R(.24,.5),0x8fb2ba))}
 for(const n of nuvens)n.userData.h=R(.2,1.7);
 const brasas=[];{const mt=new THREE.MeshBasicMaterial({color:0xbff4fb,transparent:true,opacity:.7});for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.TetrahedronGeometry(.025),mt);m.position.set(R(-16,16),R(.3,4),R(-16,16));scene.add(m);brasas.push(m)}}

 function atualizar(t,dt,p){const Q=scene.userData.q||{chunk:42,nuvens:170,grama:1};
  scene.fog.density+=((Math.abs(p.x)<6&&Math.abs(p.z)<8?.05:.095)-scene.fog.density)*Math.min(1,dt*1.5);
  for(let i=0;i<nuvens.length;i++){const n=nuvens[i];if(i>=Q.nuvens){n.visible=false;continue}n.position.x+=dt*(.35+n.userData.h*.2);if(n.position.x-p.x>42)n.position.x-=84;if(n.position.x-p.x<-42)n.position.x+=84;if(n.position.z-p.z>42)n.position.z-=84;if(n.position.z-p.z<-42)n.position.z+=84;
   const dentro=Math.abs(n.position.x)<8&&Math.abs(n.position.z)<10,perto=Math.hypot(n.position.x-p.x,n.position.z-p.z);
   n.position.y=Math.max(0,altura(n.position.x,n.position.z))+n.userData.h;n.visible=!dentro&&perto<30;n.material.opacity=dentro?0:(1+(170-Q.nuvens)/260)*n.userData.op*clamp((perto-2)/7,.16,1)*(1+Math.sin(t*.5+n.userData.h*9)*.2);n.material.rotation=Math.sin(t*.08+n.userData.h*5)*.15}
  for(const m of brasas){m.position.y+=dt*.25;m.position.x+=Math.sin(t+m.position.z)*dt*.2;if(m.position.y>4.5){m.position.set(p.x+R(-14,14),.3,p.z+R(-14,14))}}
  for(const m of pedacos)m.visible=afastado(m,p)<Q.chunk-6;
  for(const m of reais)m.visible=afastado(m,p)<Q.chunk-6;
  for(const m of verdes.lotes)m.visible=afastado(m,p)<Q.chunk-11;
  if(Q.grama!==gramaK){gramaK=Q.grama;for(const m of verdes.lotes){if(!m.userData.total)m.userData.total=m.count;m.count=Math.floor(m.userData.total*Q.grama)}}verdes.tempo.value=t;luzinhas(t,p);poeira(t,p);
  mar.position.y=.05+Math.sin(t*.8)*.04;mar.userData.tempo.value=t;ceu.position.set(p.x,0,p.z);ceu.material.uniforms.tempo.value=t;selo.rotation.y=t*.15;chamaFonte.material.opacity=.18+Math.sin(t*3)*.07;
  lua.position.set(p.x-12,24,p.z+8);lua.target.position.set(p.x,p.y,p.z);disco.position.set(p.x-60,46,p.z-130)}
 return{obstaculos,sitio,atualizar,fonte,atril,nuvens,lua}
}
