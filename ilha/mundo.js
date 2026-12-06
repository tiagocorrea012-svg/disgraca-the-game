'use strict';
// Mundo da ilha: terreno, cenário fundido (otimização), capela, fumaça e círculos de luz.
const CIANO=0x7fd4e0,RAIO=320,NUCLEO=145,SEGURO=14;
// construções e cidade são desenhadas em medida de projeto e ampliadas para o tamanho do sobrevivente
const ESCALA=1.42,cidX=x=>x*ESCALA,cidZ=z=>-56+(z+56)*ESCALA;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=k=>k*k*(3-2*k);
function assento(x,z,r){const q=Math.max(.45,(r||0)+.25);const c=altura(x,z);let h=c;for(let a=0;a<6.28;a+=.785)h=Math.min(h,altura(x+Math.cos(a)*q,z+Math.sin(a)*q));return h+(c-h)*.7-.02}
function altura(x,z){const d=Math.hypot(x,z);let h=1.1+Math.sin(x*.09)*Math.cos(z*.07)*1.1+Math.sin(x*.23+z*.17)*.35;
 h=1+(h-1)*clamp((d-SEGURO)/10,0,1);h=1+(h-1)*clamp(Math.max((Math.abs(x)-45.5)/9,(z<-56?-56-z-51:z+56-25.5)/9),0,1);const borda=clamp((d-(RAIO-14))/16,0,1);return h*(1-borda)-borda*1.6}

// três vias (principal, Rua do Alto e Beco do Sino) ligadas por duas travessas
const ruaDaCidade=(x,z)=>Math.abs(z+54.6)<5.1||Math.abs(z+88.7)<3.8||(Math.abs(z+36.7)<2.5&&Math.abs(x)<38)||((Math.abs(x+.85)<2.4||Math.abs(x-18.2)<2.4)&&z<-54&&z>-89);
// o chão da cidade fantasma é plano e só dela
const naCidade=(x,z,f=0)=>Math.abs(x)<47+f&&z>-107-f&&z<-30.4+f;
// o id é permanente: o save guarda o id, então pode mover, reordenar e acrescentar tomos (nunca reaproveitar um id)
const TOMOS_POS=[[30,-12,'tomo_01'],[-95,40,'tomo_02'],[70,95,'tomo_03'],[-155,55,'tomo_04'],[-110,-95,'tomo_05'],[165,-5,'tomo_06'],[25,175,'tomo_07'],[105,-165,'tomo_08']];

function texturaCanvas(n,pintar){const c=document.createElement('canvas');c.width=c.height=n;pintar(c.getContext('2d'),n);return new THREE.CanvasTexture(c)}
const texFumaca=texturaCanvas(128,(g,n)=>{for(let i=0;i<26;i++){const x=R(34,94),y=R(40,88),r=R(14,34),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.17)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)}});
const texLuz=texturaCanvas(128,(g,n)=>{const c=n/2,q=g.createRadialGradient(c,c,0,c,c,c);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.5,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)});
const geoLuz=new THREE.PlaneGeometry(2,2,26,26);geoLuz.rotateX(-Math.PI/2);
function luzChao(raio,cor=CIANO){const m=new THREE.Mesh(geoLuz,new THREE.MeshBasicMaterial({map:texLuz,color:cor,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.scale.set(raio,1,raio);m.renderOrder=2;return assentavel(m)}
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
function agua(){const g=new THREE.PlaneGeometry(900,900,200,200);g.rotateX(-Math.PI/2);const tempo={value:0};
 const mat=new THREE.MeshStandardMaterial({color:0x2a2a52,emissive:0x080718,roughness:.3,metalness:.2,flatShading:false,transparent:true,opacity:.86});
 mat.onBeforeCompile=s=>{s.uniforms.tempo=tempo;
  s.vertexShader='uniform float tempo;varying vec2 vAg;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vAg=position.xz;transformed.y+=sin(position.x*.9+tempo*1.4)*.035+sin(position.z*1.3-tempo*1.1)*.03;');
  s.fragmentShader='uniform float tempo;varying vec2 vAg;\n'+GLSL_ALTURA+'\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec2 p=vAg;float a=cos(p.x*1.7+p.y*.6+tempo*1.6)*.5+cos(p.x*3.9-p.y*2.3-tempo*2.3)*.3+cos(p.x*7.1+p.y*5.3+tempo*3.)*.14;float b=cos(p.y*1.9-p.x*.4+tempo*1.2)*.5+cos(p.y*4.3+p.x*2.7-tempo*2.)*.3+cos(p.y*8.3-p.x*4.1-tempo*2.7)*.14;
  normal=normalize(normal+mat3(viewMatrix)*vec3(a,0.,b)*.2);}`).replace('#include <dithering_fragment>',`#include <dithering_fragment>
  {float fundo=-relevoAlt(vAg);float onda=sin(fundo*26.-tempo*2.2+sin(vAg.x*2.)*1.5+sin(vAg.y*2.3));float espuma=(1.-smoothstep(0.,.3,fundo))*smoothstep(.1,.9,onda);
  float perto=1.-smoothstep(8.,30.,length(vViewPosition));gl_FragColor.rgb+=vec3(.36,.38,.66)*espuma*perto*.55;gl_FragColor.a*=mix(.55,1.,smoothstep(0.,.9,fundo));}`)};
 const m=new THREE.Mesh(g,mat);m.userData.tempo=tempo;return m}
// céu com lua difusa e duas linhas de floresta ao longe, na mesma cor da névoa
function horizonte(nevoa){const m=new THREE.Mesh(new THREE.SphereGeometry(190,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{nevoa:{value:nevoa},tempo:{value:0},dia:{value:0}},
 vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 nevoa;uniform float tempo,dia;varying vec3 vD;
 float h(float x){return fract(sin(x*127.1)*43758.5);}
 float mata(float a,float f,float base,float amp){float x=a*f,i=floor(x),q=abs(fract(x)-.5)*2.;float relevo=sin(a*3.)*.5+sin(a*7.+1.3)*.3;return base+relevo*amp*.6+(1.-q)*amp*(.4+h(i));}
 void main(){vec3 d=normalize(vD);float a=atan(d.x,d.z),y=d.y;vec3 c=mix(nevoa,vec3(.012,.008,.04),smoothstep(.02,.55,y));
  float lua=max(0.,dot(d,normalize(vec3(-60.,46.,-130.))));c+=vec3(.3,.22,.62)*pow(lua,70.)+vec3(.055,.025,.13)*pow(lua,7.);float est=fract(sin(dot(floor(d.xz/max(.2,y)*70.),vec2(12.9898,78.233)))*43758.5453);c+=step(.9965,est)*smoothstep(.12,.4,y)*.55;
  float nuv=sin(a*5.+tempo*.02+y*9.)*sin(a*11.-tempo*.015+y*23.);c+=vec3(.035,.025,.085)*smoothstep(0.,.8,nuv)*smoothstep(.06,.25,y)*(1.-smoothstep(.3,.7,y));
  // de dia: céu fechado, branco sujo, com o sol só adivinhado atrás da névoa
  vec3 cd=mix(nevoa,vec3(.4,.55,.72),smoothstep(.03,.55,y))+vec3(.8,.72,.4)*pow(lua,40.)+vec3(.3,.22,.08)*pow(lua,5.)+vec3(.16)*smoothstep(-.2,.9,nuv)*smoothstep(.05,.3,y);c=mix(c,cd,dia);
  // de dia a mata distante quase some na névoa: nunca mais escura que as árvores de verdade à frente
  c=mix(c,nevoa*mix(.74,.955,dia),smoothstep(.004,-.004,y-mata(a,38.,.07,.035)));c=mix(c,nevoa*mix(.52,.9,dia),smoothstep(.004,-.004,y-mata(a+1.7,61.,.025,.028)));
  c=mix(c,nevoa,1.-smoothstep(-.02,.035,y));gl_FragColor=vec4(c,1.);}`}));m.renderOrder=-1;m.frustumCulled=false;return m}

function construirMundo(scene){
 const obstaculos=[],parados=[],capelaPartes=[];
 scene.background=new THREE.Color(0x07050f);scene.fog=new THREE.FogExp2(0x121029,.058);scene.userData.relevo=true;
 const hemi=new THREE.HemisphereLight(0x8a80d0,0x120a1c,.4);scene.add(hemi);
 // cores da noite e do dia nevoento, misturadas conforme a hora
 const par=(a,b)=>[new THREE.Color(a),new THREE.Color(b)],CORES={nevoa:par(0x121029,0x9fb0bd),fundo:par(0x07050f,0x93a8bb),alto:par(0x8a80d0,0xc8d6e4),baixo:par(0x120a1c,0x667a52),astro:par(0x9c94ff,0xf4e6c4),fumaca:par(0x2e2850,0xdde4ee),cinza:par(0xb090ff,0xfff4dc)};
 let diaK=-1;
 const lua=new THREE.DirectionalLight(0x9c94ff,.56);lua.castShadow=true;lua.shadow.mapSize.set(1024,1024);lua.shadow.bias=-.0008;lua.shadow.normalBias=.035;
 Object.assign(lua.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:70});scene.add(lua,lua.target);
 const disco=new THREE.Mesh(new THREE.IcosahedronGeometry(6,1),new THREE.MeshBasicMaterial({color:0xc4b4ff,fog:false}));scene.add(disco);
 // o chão vai em ladrilhos, para só desenhar o que está perto
 const ladrilhos=[],matChao=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:1}),treme=(x,z,k)=>(((Math.sin(x*12.9898+z*78.233+k)*43758.5453)%1+1)%1-.5)*.55;
 for(let lx=-5;lx<5;lx++)for(let lz=-5;lz<5;lz++){const cx=lx*70+35,cz=lz*70+35;if(Math.hypot(Math.max(0,Math.abs(cx)-35),Math.max(0,Math.abs(cz)-35))>RAIO+8)continue;
 const g=new THREE.PlaneGeometry(70,70,33,33);g.rotateX(-Math.PI/2);g.translate(cx,0,cz);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);const jx=treme(x,z,1),jz=treme(x,z,2);x+=jx;z+=jz;p.setXYZ(i,x,altura(x,z),z)}
  const n=g.toNonIndexed(),q=n.attributes.position,cor=[],c=new THREE.Color();
  // cor por vértice e vinda de um ruído suave: manchas largas que se misturam, sem cada triângulo de uma cor
  const pal=(l,s)=>{const t=Math.max(0,Math.min(.9999,s))*(l.length-1),k=Math.floor(t);return c2.set(l[k]).lerp(c3.set(l[k+1]),t-k)},c2=new THREE.Color(),c3=new THREE.Color();
  for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),y=q.getY(i),s=Math.max(0,Math.min(1,.5+(Math.sin(x*.23+z*.05)+Math.sin(z*.19-x*.07)+Math.sin((x+z)*.11))/5.2)),trilha=Math.abs(x+Math.sin(z*.12)*2.5)<1.7&&z>9&&z<100||naTrilha(x,z);
   c.copy(naCidade(x,z,-1+Math.sin(x*.7)*1.5)?(ruaDaCidade(x,z)?pal([0x6a4e48,0x74564c],s):pal([0x4e3c40,0x584446,0x463840],s)):y<.45?pal([0x5e5674,0x524a66],s):trilha?pal([0x55406a,0x5e4872],s):pal([0x2f3a46,0x363c52,0x293240,0x3c3854],s));
   if(y>=.45&&!trilha&&!naCidade(x,z)){const mancha_=Math.sin(x*.17)*Math.sin(z*.13+x*.05);if(mancha_>.45)c.lerp(c2.set(0x4c3a60),Math.min(1,(mancha_-.45)*4));else if(mancha_<-.5)c.lerp(c2.set(0x242436),Math.min(1,(-.5-mancha_)*4))}
   cor.push(c.r,c.g,c.b)}
  n.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));{const uv=n.attributes.uv;for(let i=0;i<q.count;i++)uv.setXY(i,q.getX(i)*.19,q.getZ(i)*.19)}{const nr=n.attributes.normal,e=.9;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),gx=(altura(x-e,z)-altura(x+e,z))/(2*e),gz=(altura(x,z-e)-altura(x,z+e))/(2*e),l=Math.hypot(gx,1,gz);nr.setXYZ(i,gx/l,1/l,gz/l)}}
  const m=new THREE.Mesh(n,matChao);m.receiveShadow=true;m.userData={x:cx,z:cz};scene.add(m);ladrilhos.push(m)}
 const mar=agua();scene.add(mar);const ceu=horizonte(scene.fog.color);scene.add(ceu);

 function sitio(min,max,folga=1){for(let i=0;i<80;i++){const a=R(0,6.283),d=R(min,max),x=Math.cos(a)*d,z=Math.sin(a)*d;
  if(altura(x,z)>.5&&!naCidade(x,z,folga*.5)&&!naTrilha(x,z)&&obstaculos.every(o=>Math.hypot(o.x-x,o.z-z)>o.r+folga))return[x,z]}return[min,min*.3]}
 const prop=(x,z,r)=>{const g=G(scene,x,assento(x,z,r),z);parados.push(g);if(r)obstaculos.push({x,z,r});return g};
 // árvores ficam fora da trilha, para não tapar a câmera
 const mata=(min,max)=>{let p;for(let i=0;i<10;i++){p=sitio(min,max);if(!(p[1]>9&&Math.abs(p[0]+Math.sin(p[1]*.12)*2.5)<4.2))break}return p};
 // construções primeiro, para as árvores desviarem delas
 for(const[x,z]of TOMOS_POS)obstaculos.push({x,z,r:2,off:true});
 construirCasas(scene,prop,sitio,obstaculos);
 assombrar(scene,prop,sitio,obstaculos);
 const caminho=construirLugares(scene,prop,obstaculos);
 // floresta: árvores secas, pinheiros, troncos caídos, cogumelos, ruínas e círculos de pedra
 for(let i=0;i<200;i++){const[x,z]=mata(SEGURO+3,NUCLEO-6),g=prop(x,z,.42);arvoreSeca(g);g.rotation.y=R(0,6)}
 for(let i=0;i<330;i++){const[x,z]=mata(SEGURO+5,NUCLEO-5),g=prop(x,z,.45);pinheiro(g);g.rotation.y=R(0,6)}
 for(let i=0;i<135;i++){const[x,z]=mata(SEGURO+3,NUCLEO-8),g=prop(x,z,.5);arvoreOutono(g);g.rotation.y=R(0,6);
  const f=prop(x,z,0);for(let k=0;k<14;k++){const a=R(0,6.3),d=R(.5,2.2),m=plano(f,[[-.11,0],[0,.07],[.11,0],[0,-.07]],F(um([0xd8742c,0xb04830,0xd8a030])),Math.cos(a)*d,0,Math.sin(a)*d);m.position.y=altura(x+m.position.x,z+m.position.z)-altura(x,z)+.07;m.rotation.set(-1.5708,0,R(0,6))}}
 for(let i=0;i<56;i++){const[x,z]=sitio(SEGURO+2,NUCLEO-9),g=prop(x,z,.7);tronco(g);g.rotation.y=R(0,6)}
 for(let i=0;i<115;i++){const[x,z]=sitio(SEGURO+1,NUCLEO-8,.3),g=prop(x,z,0);cogumelos(g);if(i%3===0)aura(scene,x,altura(x,z)+.25,z,1.5,0x30c8b0,.32)}
 construirRegioes(scene,prop,obstaculos);
 mataDeFora(sitio,prop);
 pavimentar(scene,ladrilhos);
 // pedras chatas marcando a trilha
 for(let z=11;z<94;z+=1.15){const x=-Math.sin(z*.12)*2.5+R(-.8,.8);if(altura(x,z)<.4)continue;const g=prop(x,z,0),m=tubo(g,R(.26,.42),R(.3,.46),.09,6,um([0x6e6688,0x5e5878]),0,.04,0);m.rotation.y=R(0,6);m.scale.z=R(.6,.9)}
 // lampiões na trilha
 for(let i=0;i<12;i++){const z=15+i*7,x=-Math.sin(z*.12)*2.5+(i%2?2.4:-2.4);if(altura(x,z)<.5)continue;const g=prop(x,z,.2);poste(g,scene,x,altura(x,z),z);if(i%2)g.rotation.y=3.14}
 for(let i=0;i<135;i++){const[x,z]=sitio(SEGURO+1,NUCLEO),s=R(.25,1.1),g=prop(x,z,s*.8);add(g,Dod(s),i%2?0x5a5670:0x484460,0,s*.4,0).rotation.set(R(0,3),R(0,3),0)}
 for(let i=0;i<64;i++){const[x,z]=sitio(SEGURO,NUCLEO-10);mancha(scene,x,z,R(.25,.65),M(0x4a0a10,WET)).castShadow=false;if(i%3===0){const g=prop(x,z,0);ossada(g)}}
 // cerca do santuário
 for(let i=0;i<40;i++){const a=i/40*6.283;if(Math.abs(Math.sin(a))<.22&&Math.cos(a)>0)continue;const x=Math.sin(a)*13,z=Math.cos(a)*13,g=prop(x,z,0);add(g,prism(.07,.1,1,5),0x2a221a,0,.5,0).rotation.z=R(-.14,.14);add(g,Cone(.09,.2,4),0x2a221a,0,1.08,0)}

 // ---------- capela: porto seguro ----------
 const PE=0x6a564c,PE2=0x55433a,MAD=0x3a2a1e,ouro=0xc9a24a;
 const cap=G(scene,0,1,0);capelaPartes.push(cap);
 const parede=(x,z,w,d,h=3.6)=>{add(cap,Box(w,h,d),PE,x,h/2,z);add(cap,Box(w+.14,.2,d+.14),PE2,x,h+.1,z);add(cap,Box(w+.1,.35,d+.1),PE2,x,.17,z);
  const n=Math.ceil(Math.max(w,d)/.7);for(let i=0;i<=n;i++)obstaculos.push({x:x+(w>d?-w/2+i*w/n:0),z:z+(d>=w?-d/2+i*d/n:0),r:.42,parede:true})};
 parede(-6,0,.5,16);parede(6,0,.5,16);parede(0,-8,12,.5,4.6);parede(-4,8,4,.5);parede(4,8,4,.5);
 const piso=add(cap,Box(11.6,.06,15.6),0x333d40,0,.02,0);piso.castShadow=false;add(cap,Box(1.7,.02,13),0x4a1614,0,.06,1);
 for(const x of[-6,6])for(const z of[-8,-4,0,4,8]){add(cap,Box(.8,4.3,.8),PE2,x,2.15,z);add(cap,Cone(.55,.8,4),PE2,x,4.7,z).rotation.y=Math.PI/4}
 // vitrais
 for(const x of[-5.72,5.72])for(const z of[-6,-2,2,6]){add(cap,Box(.05,1.5,.8),0xe8903c,x,2.1,z,glow(0x9a4a14,1));const c=add(cap,Cone(.42,.55,4),0xe8903c,x,3.1,z,glow(0x9a4a14,1));c.scale.x=.08;add(cap,Box(.07,1.6,.06),PE2,x,2.15,z)}
 // pórtico, empena e torre do sino
 for(const s of[-1,1]){add(cap,Box(.55,3.9,.7),PE2,s*2.2,1.95,8.1);add(cap,Box(2.8,.35,.6),PE2,s*1.15,4.35,8.1).rotation.z=s*-.62}
 add(cap,Box(.2,1.5,.2),ouro,0,6,8.1,glow(0x6a5420,1));add(cap,Box(.85,.2,.2),ouro,0,6.25,8.1,glow(0x6a5420,1));
 add(cap,Box(2.6,4.4,2.6),PE,-4.6,6,-6.6);add(cap,Cone(2.1,3.4,4),0x1d262a,-4.6,9.9,-6.6).rotation.y=Math.PI/4;add(cap,Cone(.38,.55,7),ouro,-4.6,6.6,-5.15,{metalness:.7,roughness:.4});
 for(const z of[-6,-2,2,6]){for(const s of[-1,1])add(cap,Box(6.7,.18,.22),MAD,s*2.95,4.75,z).rotation.z=s*-.33}add(cap,Box(.25,.25,15),MAD,0,5.75,0);
 // forro de tábuas (visto de baixo), telhado (visto de fora) e empenas
 const forro=G(scene,0,1,0),telhadoCap=G(scene,0,1,0);
 {const ang=Math.atan2(2.27,6.5),L=Math.hypot(6.5,2.27),face=(g,s,dy,cima,mat)=>{const q=new THREE.PlaneGeometry(L,16.6,1,1);q.rotateX(cima?-Math.PI/2:Math.PI/2);const m=new THREE.Mesh(q,mat);m.position.set(s*3.25,4.84+dy,0);m.rotation.z=-s*ang;m.castShadow=false;m.receiveShadow=true;g.add(m);return m};
  for(const s of[-1,1]){face(forro,s,.1,false,MT('madeira',0x5c3c2a));face(telhadoCap,s,.16,true,MT('madeira',0x3a2430));
   for(let z=-7;z<=7;z+=1.75){const v=add(forro,Box(L,.07,.09),0x2e1e14,s*3.25,4.9,z);v.rotation.z=-s*ang;v.castShadow=false}
   for(let i=1;i<6;i++){const x=s*i*1.08,t=add(telhadoCap,Box(.1,.08,16.7),0x241620,x,5.99-i*1.08*.349+.04,0);t.rotation.z=-s*ang;t.castShadow=false}}
  add(telhadoCap,Box(.34,.2,16.9),0x241620,0,6.1,0);
  for(const z of[-8,8]){const f=new THREE.Shape([new THREE.Vector2(-6.2,3.65),new THREE.Vector2(6.2,3.65),new THREE.Vector2(0,5.95)]),m=new THREE.Mesh(new THREE.ShapeGeometry(f),MT('pedra',0x585274).clone());m.material.side=THREE.DoubleSide;m.position.z=z;forro.add(m)}
  for(const z of[-4,0,4]){add(forro,Box(11.6,.2,.24),0x3a2a1e,0,3.85,z);add(forro,Box(.2,1.9,.2),0x3a2a1e,0,4.85,z)}}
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
 for(const[x,z,c,i,d]of[[0,-6,0xffb060,1.5,11],[-3.9,-4.6,0x5fffc8,1,6],[3.9,-4.6,0xffa858,1,6],[0,8.8,0xffa850,.9,9]]){const l=new THREE.PointLight(c,i,d);l.position.set(x,3,z);scene.add(l)}
 for(const s of[-1,1]){const g=prop(s*2.6,10.6,.25);add(g,prism(.06,.1,1.6,5),0x222,0,.8,0);add(g,Ico(.17),0xffb347,0,1.75,0,glow(0xff9a2a,2))}

 // pedra e madeira pintadas nas peças construídas
 const TROCA={0x6a564c:['pedra',0x726a90],0x55433a:['pedra',0x585274],0x333d40:['pedra',0x403c58],0x57676a:['pedra',0x7a769a],0x3a2e1f:['madeira',0x70502e],0x3a2a1e:['madeira',0x7a4e2c],0x2c1f15:['madeira',0x563820],0x2a221a:['madeira',0x5c4630]};
 for(const g of parados.concat(capelaPartes))g.traverse(o=>{if(o.isMesh&&!o.material.map){const t=TROCA[o.material.color.getHex()];if(t)o.material=MT(t[0],t[1])}});
 for(const[x,y,z]of velas)aura(scene,x,y+.06,z,.85,0xffa030,.65);
 aura(scene,fonte.x,2.2,fonte.z,3,0x50f0c0,.45);aura(scene,0,4.3,-7.4,3,0xffd8b0,.12);aura(scene,atril.x,2.35,atril.z,2,0xffa858,.45);
 for(const z of[-6,-2,2,6])for(const x of[-5.5,5.5])aura(scene,x,3.2,z,2.2,0xe87c30,.22);
 for(const s of[-1,1])aura(scene,s*2.6,2.75,10.6,2.4,0xffa030,.5);
 const verdes=grama(scene,(x,z)=>!(Math.abs(x)<7.5&&Math.abs(z)<9.5)&&!(naCidade(x,z,-2)&&Math.random()<.93)&&!CASAS.some(c=>Math.hypot(c.x-x,c.z-z)<Math.hypot(c.w,c.d)*c.s/2+1)&&!(Math.abs(x+Math.sin(z*.12)*2.5)<3&&z>9&&z<104)&&!naTrilha(x,z,1.2)&&altura(x,z)>=.7&&(m=>m<=.45&&m>=-.5)(Math.sin(x*.17)*Math.sin(z*.13+x*.05)));
 const luzinhas=vagalumes(scene,55,0xa884ff,.12,18),poeira=vagalumes(scene,90,0x5a4a9c,.06,15),fauna=criarFauna(scene);

 // otimização: tudo que não se mexe vira poucas malhas
 const pedacos=fundir(scene,parados);fundir(scene,capelaPartes,1000);
 
 const chamaFonte=fumaca(scene,fonte.x,2.5,fonte.z,1.6,.22,0x8ef0d0);

 // fumaça: nuvens baixas que acompanham o jogador
 let gramaK=0;const nuvens=[];for(let i=0;i<170;i++){const x=R(-42,42),z=R(-42,42);nuvens.push(fumaca(scene,x,0,z,R(5,13),R(.24,.5),0x2e2850))}
 for(const n of nuvens)n.userData.h=R(.2,1.7);
 const brasas=[];{const mt=new THREE.MeshBasicMaterial({color:0xb090ff,transparent:true,opacity:.7});for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.TetrahedronGeometry(.025),mt);m.position.set(R(-16,16),R(.3,4),R(-16,16));scene.add(m);brasas.push(m)}}

 function atualizar(t,dt,p){const Q=scene.userData.q||{chunk:42,nuvens:170,grama:1},dia=scene.userData.dia||0,abrigo=(Math.abs(p.x)<6&&Math.abs(p.z)<8)||!!(scene.userData.dentro);
  telhadoCap.visible=!(Math.abs(p.x)<6.6&&Math.abs(p.z)<9.5);
  scene.fog.density+=((abrigo?.05-.03*dia:.064-.026*dia)-scene.fog.density)*Math.min(1,dt*1.5);
  forcaAura.value=.62-.44*dia;
  if(Math.abs(dia-diaK)>.004){diaK=dia;const m=(alvo,k)=>alvo.copy(CORES[k][0]).lerp(CORES[k][1],dia);m(scene.fog.color,'nevoa');m(scene.background,'fundo');m(hemi.color,'alto');m(hemi.groundColor,'baixo');m(lua.color,'astro');for(const n of nuvens)m(n.material.color,'fumaca');m(brasas[0].material.color,'cinza');matChao.color.setRGB(1+.18*dia,1+.36*dia,1+.01*dia);hemi.intensity=.4+.36*dia;lua.intensity=.56+.26*dia;ceu.material.uniforms.dia.value=dia;disco.visible=dia<.5;disco.scale.setScalar(1-dia)}
  {const mi=scene.userData.mina;if(mi){scene.fog.density=mi.d;scene.fog.color.setHex(mi.cor);scene.background.setHex(mi.cor);hemi.intensity=.62;lua.intensity=0;diaK=-9}}
  for(let i=0;i<nuvens.length;i++){const n=nuvens[i];if(i>=Q.nuvens){n.visible=false;continue}n.position.x+=dt*(.35+n.userData.h*.2);if(n.position.x-p.x>42)n.position.x-=84;if(n.position.x-p.x<-42)n.position.x+=84;if(n.position.z-p.z>42)n.position.z-=84;if(n.position.z-p.z<-42)n.position.z+=84;
   const dentro=Math.abs(n.position.x)<8&&Math.abs(n.position.z)<10,perto=Math.hypot(n.position.x-p.x,n.position.z-p.z);
   n.position.y=Math.max(0,altura(n.position.x,n.position.z))+n.userData.h;n.visible=!dentro&&perto<30;n.material.opacity=dentro?0:(1-.28*dia)*(1+(170-Q.nuvens)/260)*n.userData.op*clamp((perto-2)/7,.16,1)*(1+Math.sin(t*.5+n.userData.h*9)*.2);n.material.rotation=Math.sin(t*.08+n.userData.h*5)*.15}
  for(const m of brasas){m.position.y+=dt*(.25-.62*dia);if(m.position.y<.15)m.position.set(p.x+R(-14,14),4.4,p.z+R(-14,14));m.position.x+=Math.sin(t+m.position.z)*dt*.2;if(m.position.y>4.5){m.position.set(p.x+R(-14,14),.3,p.z+R(-14,14))}}
  for(const m of ladrilhos)m.visible=Math.hypot(Math.max(0,Math.abs(m.userData.x-p.x)-35),Math.max(0,Math.abs(m.userData.z-p.z)-35))<Q.chunk+14;
  for(const m of pedacos)m.visible=afastado(m,p)<Q.chunk-6;
   for(const m of verdes.lotes)m.visible=afastado(m,p)<Q.chunk-11;
  if(Q.grama!==gramaK){gramaK=Q.grama;for(const m of verdes.lotes){if(!m.userData.total)m.userData.total=m.count;m.count=Math.floor(m.userData.total*Q.grama)}}verdes.tempo.value=t;luzinhas(t,p,1-dia);poeira(t,p,1-dia*.8);fauna.atualizar(dt,t,p);
  mar.position.y=.05+Math.sin(t*.8)*.04;mar.userData.tempo.value=t;ceu.position.set(p.x,0,p.z);ceu.material.uniforms.tempo.value=t;for(const a of caminho.longe)a.visible=Math.hypot(a.position.x-p.x,a.position.z-p.z)<62;chamaFonte.material.opacity=.18+Math.sin(t*3)*.07;
  lua.position.set(p.x-12,24,p.z+8);lua.target.position.set(p.x,p.y,p.z);disco.position.set(p.x-60,46,p.z-130)}
 return{obstaculos,baus:caminho.baus,sitio,atualizar,fonte,atril,nuvens,lua,fauna,casas:criarCasasVivas(scene,obstaculos)}
}
