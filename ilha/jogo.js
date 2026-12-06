'use strict';
(()=>{
const $=s=>document.querySelector(s);
const MAX_ALMAS=10,MAX_FORA=1,TEMPO_CONJ=2.2,CUSTO_CONJ=35,RECARGA_ALMA=25,RECARGA_EXAUSTA=45,RECARGA_GERAL=4,SURGIR=1.9;

const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(renderer.domElement);
// brilho, desfoque de movimento e tensão (pos.js)
let usarDesfoque=true;function usarUI(u){aplicarUI(u);usarDesfoque=Object.assign({},UI_PADRAO,u).desfoque!==false}
const pos_=criarPos(renderer);
let filme=true;
function usarFilme(v){filme=v;guardar.gravar('disgraca.filme',v);document.body.classList.toggle('filme',v);const b=document.querySelector('#filtro');if(b)b.textContent='Filtro de câmera: '+(v?'ligado':'desligado')}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(55,1,.1,460);
const palco=new THREE.Scene(),camP=new THREE.PerspectiveCamera(36,1,.1,60);
function resize(){renderer.setSize(innerWidth,innerHeight);for(const c of[camera,camP]){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}}addEventListener('resize',resize);resize();
const mundo=comSemente(1,()=>construirMundo(scene)),{obstaculos,casas}=mundo;
let sustos=null,bikes=null,voz=null,relogioIlha=null,rpg=null,equip=null,diario=null,escolas=null,compan=null,ameacas=null,obras=null;
let rede={ativo:false,convidado:false,perto:()=>false,alvos:()=>[],atualizar(){},capturou(){},morreu(){}};

// ---------- criaturas ----------
const DEMO=new URLSearchParams(location.search).get('demo');
const vidaMax=(tipo,nivel,rar=0)=>Math.round(TIPOS[tipo][2]*(1+(nivel-1)*.18)*RARIDADES[rar].vida);
// de noite as criaturas batem 40% mais forte
const dano=e=>TIPOS[e.tipo][3]*(1+(e.nivel-1)*.14)*RARIDADES[e.rar||0].dano*(e.alma?(1+J.melhoria.poder*.05)*J.almaDano:(1+.13*(e.forca||0))*(1+.4*(1-(scene.userData.dia||0)))*(1+.2*(scene.userData.sangue||0)));
// cada tomo lido desperta a ilha: criaturas com mais vida, dano e pressa, envoltas numa aura
const geoAura=new THREE.RingGeometry(.52,.74,22,1);geoAura.rotateX(-Math.PI/2);
function fortalecer(e){const f=e.fRede??J.lidos;if(e.forca===f)return;const q=e.vida/e.max;e.max=Math.round(vidaMax(e.tipo,e.nivel,e.rar||0)*(1+.2*f)*(e.vezes||1));e.vida=e.max*q;e.forca=f;
 if(f&&!e.chama){const m=new THREE.Mesh(geoAura.clone(),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.y=.09;e.h.add(m);e.chama={m,s:aura(e.h,0,1.05,0,2,0xffffff,0),k:0}}
 if(e.chama){const c=f>5?0xff1a10:f>2?0xff6a10:0xd8b040;e.chama.m.material.color.setHex(c);e.chama.s.material.color.setHex(c)}}
function arder(e,t,dt){const c=e.chama;if(!c)return;const f=e.forca;c.k=Math.min(1,c.k+dt*.7)*(f?1:0);const p=1+Math.sin(t*(3+f*.5)+e.b.pe)*.2;
 c.s.material.opacity=(.2+f*.045)*p*c.k;c.s.scale.set(1.7+f*.1,2.5+f*.15*p,1);c.m.material.opacity=(.45+f*.07)*c.k;c.m.scale.setScalar((.9+f*.05)*(.95+p*.05));
 if(e.h.visible&&Math.random()<dt*f*1.1){const q=e.h.position;magia.particula(new THREE.Vector3(q.x+R(-.4,.4),q.y+R(.1,1.2),q.z+R(-.4,.4)),c.s.material.color.getHex(),R(.07,.15),R(.6,1.1),new THREE.Vector3(0,R(.6,1.4),0))}}

const efeitos=[];
// coluna de luz que sobe do chão, com partículas, em toda invocação
const texColuna=texturaCanvas(128,(g,n)=>{const q=g.createLinearGradient(0,n,0,0);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.35,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n);g.globalCompositeOperation='destination-in';
 for(let x=0;x<n;x++){const a=.45+.35*Math.sin(x/n*6.283*5)+.2*Math.sin(x/n*6.283*13+2);g.fillStyle='rgba(0,0,0,'+Math.max(.12,a)+')';g.fillRect(x,0,1,n)}});
const geoColuna=new THREE.CylinderGeometry(.62,.8,1,28,1,true);geoColuna.translate(0,.5,0);
function subirLuz(x,z,raio,cor){const g=new THREE.Group();g.position.set(x,altura(x,z)+.05,z);const faz=(k,h)=>{const m=new THREE.Mesh(geoColuna,new THREE.MeshBasicMaterial({map:texColuna,color:cor===undefined?CIANO:cor,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));m.scale.set(raio*k,h,raio*k);g.add(m);return m};
 const fora=faz(1,2.2+raio),dentro=faz(.55,3.4+raio),geo=new THREE.BufferGeometry(),p=new Float32Array(54*3),v=[];for(let i=0;i<54;i++){const a=R(0,6.283),d=Math.sqrt(Math.random())*raio*.85;p[i*3]=Math.cos(a)*d;p[i*3+1]=R(0,.8);p[i*3+2]=Math.sin(a)*d;v.push(R(.9,2.8))}geo.setAttribute('position',new THREE.BufferAttribute(p,3));
 const pontos=new THREE.Points(geo,new THREE.PointsMaterial({map:texPonto,color:cor===undefined?CIANO:cor,size:.17,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));pontos.frustumCulled=false;g.add(pontos);scene.add(g);return{g,fora,dentro,pontos,v}}
function moverLuz(c,dt,q){const forca=Math.sin(clamp(q,0,1)*Math.PI),a=c.pontos.geometry.attributes.position;for(let i=0;i<c.v.length;i++)a.array[i*3+1]+=c.v[i]*dt;a.needsUpdate=true;c.fora.material.opacity=.5*forca;c.dentro.material.opacity=.65*forca;c.pontos.material.opacity=Math.min(1,forca*1.4);c.fora.rotation.y+=dt*.9;c.dentro.rotation.y-=dt*1.4;c.g.scale.y=suave(clamp(q*3.2,0,1))*.8+.2}
function apagarLuz(c){scene.remove(c.g);c.pontos.geometry.dispose();for(const m of[c.fora,c.dentro,c.pontos])m.material.dispose()}
function selar(x,z,raio,dura,cor){const m=luzChao(raio,cor);m.position.set(x,altura(x,z)+.12,z);scene.add(m);const luz=fumaca(scene,x,altura(x,z)+.5,z,raio*3,.0,cor);m.material.opacity=0;if(m.material.userData.u)m.material.userData.u.uTraco.value=0;efeitos.push({m,luz,coluna:subirLuz(x,z,raio,cor),t:0,dura,raio});return m}
function reforco(e,tipo,n){const p=e.h.position;for(let k=0,f=0;k<n*8&&f<n;k++){const a=k*2.3+Math.random(),r=5+(k>>2),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(altura(x,z)<.3||(typeof casas!=='undefined'&&casas&&casas.dentro&&casas.dentro({x,z})))continue;f++;const g={tipo,n:1,x,z,nivel:2,t:0,vivos:1,temporario:true},m=criar(tipo,2,x,z,true);grupos.push(g);m.grupo=g;m.casa={x,z};selvagens.push(m);m.furia=30}}
function criar(tipo,nivel,x,z,surgindo){const raiz=TIPOS[tipo][1](),luzes=[];raiz.traverse(o=>{if(o.isLight)luzes.push(o)});luzes.forEach(l=>l.parent.remove(l));
 const b=enxugar(boneco(raiz,tipo));poupar(b.h);b.pe=R(0,9);b.h.position.set(x,altura(x,z),z);b.h.rotation.y=R(0,6.3);scene.add(b.h);
 if(surgindo)materializar(scene,b.raiz,'surge',SURGIR);
 const max=vidaMax(tipo,nivel);return{tipo,nome:TIPOS[tipo][0],nivel,b,h:b.h,max,vida:max,recarga:R(0,1),furia:0,destino:null,surge:surgindo?SURGIR:0,pendente:null,estado:tipo==='chorona'?'chora':'',dePe:0,golpes:0,calma:0,sombra:true}}
function remover(e){scene.remove(e.h);e.h.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose()})}
const selvagens=[],partindo=[],grupos=[];
function povoar(g,magico){g.vivos=0;for(let i=0;i<g.n;i++){const a=i/g.n*6.283+R(0,1),d=g.n>1?R(3,6.5):0;let ex=g.x+Math.cos(a)*d,ez=g.z+Math.sin(a)*d;if(casas.dentro({x:ex,z:ez})){ex=g.x;ez=g.z}const e=criar(g.tipo,g.nivel+(Math.random()<.3?1:0),ex,ez,magico);if(magico)selar(e.h.position.x,e.h.position.z,TIPOS[g.tipo][7],SURGIR+.4);
 e.grupo=g;e.guarda=!!g.guarda;e.casa={x:e.h.position.x,z:e.h.position.z};if(g.tipo==='chorona'){e.vida=e.max}selvagens.push(e);g.vivos++}}
// no começo a ilha está quieta: os grupos dormem e só nascem, longe da vista, conforme o jogador avança
function dormirTudo(){for(let i=selvagens.length-1;i>=0;i--){const e=selvagens[i];if(e.alma||e.chefe!==undefined||(e.grupo&&e.grupo.temporario))continue;if(e.h.parent)e.h.parent.remove(e.h);selvagens.splice(i,1)}for(const g of grupos){if(g.temporario)continue;g.dorme=true;g.vivos=0;g.t=0}}
function semear(g){if(DEMO){povoar(g);return}g.dorme=true;g.vivos=0;g.t=0;if(g.n>1){g.n=Math.ceil(g.n*.6);if(Math.random()<.4)g.n=1}}
function podeNascer(g,hp){if(!g.dorme)return true;if(t<(J.graca||0)||J.etapa<99)return false;const d=Math.hypot(g.x-hp.x,g.z-hp.z);if(d<42||d>105||Math.hypot(g.x,g.z+66)<62)return false;const dias=rpg?rpg.estado.dias:1,teto=2+2*(dias-1)+2*rankAura(J.aura||0);if(g.nivel>teto)return false;let vivos=0;for(const q of grupos)if(q.vivos>0&&!q.temporario)vivos++;if(vivos>=Math.min(5,2+dias))return false;g.dorme=false;return true}
for(const[tipo,n,dmin]of[['zumbi',3,18],['zumbi',2,20],['esqueleto',3,22],['aranha',3,26],['mumia',3,28],['fantasma',2,30],['chorona',1,24],['bruxa',1,32],['palhaco',2,34],['enfermeira',3,36],['lobisomem',2,42],['vampiro',1,44],['chorona',1,46],['lenhador',1,48],['remendado',1,50],['demonio',1,54],['carrasco',1,56],['zumbi',3,62],['esqueleto',3,68],['lobisomem',2,74],['enfermeira',2,70],['aranha',3,78],['palhaco',2,80],['zumbi',3,40],['esqueleto',2,60],['aranha',3,52],['mumia',2,76],['bruxa',1,66],['fantasma',2,58]]){
 let x,z,i=0;do{[x,z]=mundo.sitio(Math.max(SEGURO+6,dmin*1.4-9),NUCLEO-7,2.5)}while(++i<80&&grupos.some(g=>Math.hypot(g.x-x,g.z-z)<17));
 const g={tipo,n,x,z,nivel:1+Math.floor((dmin-18)/9),t:0,vivos:0};grupos.push(g);semear(g)}
// moradores de cada região da borda
for(const q of REGIOES)q.grupos.forEach(([tipo,n],i)=>{const a=i/q.grupos.length*6.283+.6,d=q.r*.55,g={tipo,n,x:q.x+Math.cos(a)*d,z:q.z+Math.sin(a)*d,nivel:q.nivel,t:0,vivos:0};grupos.push(g);semear(g)});
// andarilhos: grupos espalhados por toda a ilha, mais fortes quanto mais longe da capela
{const bichos=['zumbi','zumbi','esqueleto','aranha','mumia','fantasma','zumbi','lobisomem','palhaco','bruxa','esqueleto','enfermeira','vampiro'];
 for(let k=0;k<30;k++){let x,z,i=0;do{[x,z]=mundo.sitio(42,RAIO-24,1.6)}while(++i<60&&(regiaoDe(x,z)||grupos.some(g=>Math.hypot(g.x-x,g.z-z)<26)));
  if(i>=60)continue;const d=Math.hypot(x,z),tipo=bichos[k%bichos.length],g={tipo,n:tipo==='vampiro'||tipo==='bruxa'?1:2+(k%3===0),x,z,nivel:1+Math.floor(d/36),t:0,vivos:0};grupos.push(g);semear(g)}}
// guardas das armas: quanto melhor a arma, mais fortes e numerosos
for(const a of ARMAS_NO_MAPA){const q=REGIOES.find(r=>r.id===a.em);a.guardas.forEach(([tipo,n,nivel],k)=>{const g={tipo,n,x:q.x+a.d[0]+Math.cos(k*2.1)*4,z:q.z+a.d[1]+Math.sin(k*2.1)*4,nivel,t:0,vivos:0,guarda:a.arma};grupos.push(g);semear(g)})}
// Pouso das Almas não tem moradores hostis: as criaturas ficam em volta, nunca dentro da cidade

// ---------- tomos ----------
const tomos=TOMOS_POS.map(([x,z,id])=>{
 const g=G(scene,x,altura(x,z),z);add(g,prism(.35,.5,.8,6),0x46565a,0,.4,0);const l=G(g,0,1.25,0);
 add(l,Box(.56,.1,.42),0x1d3a40,0,0,0);add(l,Box(.5,.08,.38),0xd9d6c4,.02,.07,0);add(l,Box(.12,.02,.12),CIANO,0,.12,0,glow(CIANO,2.5));
  const runas=G(g,0,1.3,0);for(let i=0;i<7;i++){const r=add(runas,new THREE.OctahedronGeometry(.035,0),0x9ff4ff,Math.cos(i*.9)*.55,Math.sin(i*2.3)*.16,Math.sin(i*.9)*.55,glow(CIANO,3));r.castShadow=false}
 const auras=[aura(g,0,1.3,0,2.1,CIANO,.5),aura(g,0,1.32,0,.8,0xe8ffff,.45),aura(g,0,.5,0,3.2,0x3060ff,.2)];
 const s=luzChao(1.35);s.position.set(x,altura(x,z)+.14,z);scene.add(s);obstaculos.push({x,z,r:.55});return{id,g,l,runas,auras,s,x,z,lido:false,k:1}});
// de dia o texto custa a aparecer; de noite ele salta aos olhos
const tempoLer=()=>{const h=relogioIlha.hora;return h>=6&&h<18?30:10};
// abrir um tomo chama guardiões de qualquer tipo (quem decide é o anfitrião)
function invocarTomo(i){const k=tomos[i];if(!k||k.lido||rede.convidado||t<(k.volta||0)||grupos.some(g=>g.tomo===i&&g.vivos>0))return;k.volta=t+60;
 const feitos=tomos.filter(q=>q.lido).length,tipos=['zumbi','esqueleto','aranha','mumia','fantasma','palhaco'].concat(feitos>1?['enfermeira','lobisomem','vampiro','bruxa']:[],feitos>3?['lenhador','remendado','demonio','carrasco']:[]),n=2+(tempoLer()>10?1:0)+(feitos>3?1:0),a0=R(0,6.3);
 for(let j=0;j<n;j++){let x=k.x,z=k.z;for(let q=0;q<20;q++){const a=a0+j*6.283/n+R(-.5,.5),d=R(7,11);x=k.x+Math.sin(a)*d;z=k.z+Math.cos(a)*d;if(pisavel(x,z)&&altura(x,z)>.3&&!casas.dentro({x,z})&&Math.hypot(x,z)>SEGURO+2)break}
  const tipo=tipos[Math.random()*tipos.length|0],g={tipo,n:1,x,z,nivel:1+feitos,t:0,vivos:1,temporario:true,tomo:i},e=criar(tipo,g.nivel,x,z,true);grupos.push(g);e.grupo=g;e.casa={x,z};e.furia=25;if(tipo==='chorona')e.estado='';selvagens.push(e);selar(x,z,TIPOS[tipo][7],SURGIR+.4,0xd0304a)}
 aviso('O tomo desperta guardiões',3);som.tocar('conjurar',.8);som.tocar('anoitece',.5)}
function apagarTomo(k,jaLido){k.lido=true;if(jaLido){k.k=0;k.l.visible=k.runas.visible=false}else{materializar(scene,k.l,'some',1.6);materializar(scene,k.runas,'some',1.2)}}

// ---------- herói e personalização ----------
// temporada 2: todos começaram do zero. As chaves antigas (disgraca.save e disgraca.herois) ficam no navegador, sem uso
const HEROIS='disgraca.herois2';
// vários sobreviventes salvos, cada um com nome, nível, progresso e lugar no mapa
let herois=DEMO?null:guardar.ler(HEROIS,null);
if(herois&&!Array.isArray(herois.lista)){guardar.gravar(HEROIS+'.corrompido',herois);herois=null}
if(herois)herois.lista=herois.lista.filter(h=>h&&h.id);
if(!herois){herois={ativo:null,lista:[]};if(!DEMO)guardar.gravar(HEROIS,herois)}
const heroiAtivo=()=>herois.lista.find(h=>h.id===herois.ativo);const salvo=heroiAtivo()||null;
const visual=Object.assign({quem:0,blusa:1,short:0},salvo&&salvo.visual);
const heroi=new THREE.Group();scene.add(heroi);
const magiaMao=new THREE.PointLight(CIANO,0,5);magiaMao.position.set(.3,1.3,.55);heroi.add(magiaMao);
const orbe=new THREE.Mesh(new THREE.IcosahedronGeometry(.09,1),new THREE.MeshBasicMaterial({color:0xd5fbff}));orbe.position.copy(magiaMao.position);orbe.visible=false;heroi.add(orbe);
const fazerHeroi=()=>{const b=boneco(sobrevivente({blusa:BLUSAS[visual.blusa],short:SHORTS[visual.short],fem:PERSONAGENS[visual.quem].fem}),'heroi');
 // braços soltos: o que sobe as mãos é a animação, conforme o que se segura
 for(const[o,r]of b.juntas){if(o===b.rg.armL.sh)r.set(.04,0,-.1);else if(o===b.rg.armR.sh)r.set(.04,0,.1);else if(o===b.rg.armL.el||o===b.rg.armR.el)r.set(-.16,0,0)}return enxugar(b)};
let eu=null,modeloP=null;
function vestir(){if(modeloP){palco.remove(modeloP.h);remover(modeloP)}modeloP=fazerHeroi();modeloP.h.position.y=.2;palco.add(modeloP.h)}
function encarnar(){if(eu){heroi.remove(eu.h)}eu=fazerHeroi();heroi.add(eu.h)}
// lamparina: luz quente em volta e um facho para onde a câmera olha
const lamparina=new THREE.PointLight(0xff9d45,2,15,1.6),facho=new THREE.SpotLight(0xffc684,2.3,27,.52,.7,1.3);scene.add(lamparina,facho,facho.target);
const halo=fumaca(scene,0,0,0,1,.22,0xff9a3c);halo.material.blending=THREE.AdditiveBlending;halo.material.fog=false;halo.scale.set(.85,.85,1);
const _lp=new THREE.Vector3();
function iluminar(){const l=eu.raiz.userData.lampiao,on=!J.apagada;const lant=eu.raiz.userData.lanterna,mod=J.luz==='lanterna';J.apagadaK+=((on?1:0)-J.apagadaK)*.07;const ak=J.apagadaK;lant.visible=mod&&ak>.2;l.no.visible=!mod&&ak>.2;l.luz.visible=l.chama.visible=on;halo.visible=!mod&&eu.raiz.visible&&ak>.05;
 const tremor=1+Math.sin(t*13)*.05+Math.sin(t*7.3)*.045+(Math.sin(t*1.7)>.985?-.3:0);
 const falha=1-J.tens*Math.max(0,Math.sin(t*37)*Math.sin(t*11.3))*.55;
 if(mod){heroi.updateMatrixWorld(true);_mira.set(Math.sin(yaw)*Math.cos(pitch-.1),-Math.sin(pitch-.1)-.05,Math.cos(yaw)*Math.cos(pitch-.1)).normalize();
  if(!J.rolar){lant.quaternion.setFromUnitVectors(_baixo,_mira.clone().transformDirection(_mi.copy(lant.parent.matrixWorld).invert()))}lant.updateWorldMatrix(false,true);lant.localToWorld(_lp.set(0,-.2,0))}
 else l.chama.getWorldPosition(_lp);
 halo.position.copy(_lp);foco.position.copy(_lp);foco.target.position.copy(_lp).addScaledVector(_mira,10);foco.intensity=mod?2.1*ak*falha:0;if(foco.castShadow!==Q.foco)foco.castShadow=Q.foco;
 cones.forEach(m=>{m.visible=mod&&ak>.02;m.position.copy(_lp);m.quaternion.setFromUnitVectors(_baixo,_mira);m.material.opacity=m.userData.op*ak*falha*(1-(J.fpK||0)*.75)});brilhoLente.position.copy(_lp);brilhoLente.material.opacity=mod?.2*ak*falha:0;
 lamparina.position.set(_lp.x+Math.sin(heroi.rotation.y)*.8,_lp.y+.9,_lp.z+Math.cos(heroi.rotation.y)*.8);lamparina.color.setHex(mod?0x8a80c8:0xff9a58);lamparina.intensity=(mod?.42:.95*tremor)*ak;halo.material.opacity=.12*tremor*ak;
 // de dia a luz da mão quase não se nota
 {const k=(1-.68*(scene.userData.dia||0))*(scene.userData.dentro?.62:1);lamparina.intensity*=k;foco.intensity*=k;halo.material.opacity*=k;brilhoLente.material.opacity*=k;for(const m of cones)m.material.opacity*=k}
 // mesmo de mãos vazias dá para enxergar o chão em volta
 {const m=.3*(1-ak)*(1-(scene.userData.dia||0));if(lamparina.intensity<m){lamparina.intensity=m;lamparina.color.setHex(0x8a90c0)}}
 facho.position.set(heroi.position.x,heroi.position.y+1.6,heroi.position.z);facho.target.position.set(heroi.position.x+Math.sin(yaw)*9,heroi.position.y+.5-pitch*2,heroi.position.z+Math.cos(yaw)*9);facho.intensity=mod?0:1.5*tremor*ak}
function alternarLampiao(){J.apagada=!J.apagada;som.tocar('lanterna');aviso(J.apagada?'Luz guardada':(J.luz==='lanterna'?'Lanterna em mãos':'Lampião em mãos'),1.5)}
function trocarLuz(){J.luz=J.luz==='lanterna'?'lampiao':'lanterna';J.apagada=false;som.tocar('lanterna');aviso(J.luz==='lanterna'?'Lanterna de mão':'Lampião antigo',1.8)}
// lanterna de mão: facho estreito com sombra, que treme e falha quando algo chega perto
const foco=new THREE.SpotLight(0xd6d2ff,0,36,.47,.65,1.05);foco.castShadow=true;foco.shadow.mapSize.set(1024,1024);foco.shadow.bias=-.0015;scene.add(foco,foco.target);
const texFacho=texturaCanvas(64,(g,n)=>{const q=g.createLinearGradient(0,0,0,n);q.addColorStop(0,'#fff');q.addColorStop(.35,'#555');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,n,n)});
const cones=[[1.5,.05],[.8,.065]].map(([r,op])=>{const g=new THREE.CylinderGeometry(.04,r,9,18,1,true);g.translate(0,-4.5,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xbcd4ff,alphaMap:texFacho,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.userData.op=op;m.frustumCulled=false;scene.add(m);return m});
const brilhoLente=aura(scene,0,0,0,.55,0xd8e8ff,0),_mira=new THREE.Vector3(),_baixo=new THREE.Vector3(0,-1,0),_q=new THREE.Quaternion(),_mi=new THREE.Matrix4();
// palco do menu
palco.background=new THREE.Color(0x0d0a1a);palco.fog=new THREE.FogExp2(0x0d0a1a,.065);
palco.add(new THREE.HemisphereLight(0xaca0e0,0x120c1e,.75));{const l=new THREE.DirectionalLight(0xe8f4f6,.8);l.position.set(2,4,4);palco.add(l);const k=new THREE.PointLight(CIANO,1.6,8);k.position.set(-2,2,-1.5);palco.add(k)}
const base1=add(palco,prism(.82,.94,.2,24),0x232e32,0,.08,0);const seloP=luzChao(.95);seloP.position.y=.2;seloP.material.opacity=.6;palco.add(seloP);
const fumP=[];for(let i=0;i<70;i++)fumP.push(fumaca(palco,R(-6,6),R(0,2.1),R(-6,.2),R(2,5),R(.12,.28)));
for(let i=0;i<16;i++)fumP.push(fumaca(palco,R(-4,4),R(.1,.35),R(.5,1.7),R(1.6,2.8),R(.1,.2)));
for(let i=0;i<22;i++){const x=R(-11,11),z=R(-14,-5),H=R(5,9);add(palco,prism(.06,.2,H,5),0x0e1416,x,H/2,z).rotation.z=R(-.08,.08)}
// cemitério no meio da floresta morta, atrás de quem vai despertar
{const chao=add(palco,prism(34,34,.2,28),0x141a16,0,-.12,-6);chao.receiveShadow=true;
 for(let i=0;i<34;i++){const x=R(-10,10),z=R(-13,-2);if(Math.abs(x)<1.3&&z>-3)continue;const h=R(.6,1.3),g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=R(-.35,.35);g.rotation.z=R(-.08,.08);palco.add(g);
  if(i%4===0){add(g,prism(.07,.07,h+.5,4),0x3a3a40,0,(h+.5)/2,0);add(g,prism(.06,.06,.7,4),0x3a3a40,0,h+.1,0).rotation.z=Math.PI/2}
  else{add(g,prism(.34,.38,h,4),0x44464e,0,h/2,0);add(g,prism(.0,.34,.22,4),0x44464e,0,h+.11,0)}
  add(g,prism(.5,.58,.12,5),0x1e2620,0,.04,.1)}
 for(let i=0;i<14;i++){const x=(i%2?1:-1)*R(3.5,13),z=R(-17,-6),H=R(5,9),g=new THREE.Group();g.position.set(x,0,z);palco.add(g);add(g,prism(.1,.34,H,6),0x17120f,0,H/2,0);
  for(let k=0;k<5;k++){const L=R(1.4,2.6),a=k*1.26+R(0,.5),y=H*R(.45,.95),r=add(g,prism(.02,.07,L,4),0x17120f,Math.sin(a)*L*.4,y,Math.cos(a)*L*.4);r.rotation.set(Math.cos(a)*1.05,0,-Math.sin(a)*1.05)}}
 {const m=new THREE.Group();m.position.set(-6.2,0,-10.5);m.rotation.y=.35;palco.add(m);add(m,prism(2.6,2.8,3.2,4),0x3a3e46,0,1.6,0);add(m,prism(0,3.3,1.6,4),0x2c2f36,0,4,0);add(m,prism(.7,.7,2.1,4),0x07060c,0,1.1,1.85);for(const k of[-1,1])add(m,prism(.16,.2,3.4,6),0x4a4d56,k*1.15,1.7,2.1)}
 for(const[x,z]of[[2.6,-2.2],[-3.1,-3.4]]){const l=new THREE.PointLight(0xffa860,.9,6);l.position.set(x,.8,z);palco.add(l);add(palco,prism(.05,.07,.8,5),0x2a2018,x,.4,z);const fl=add(palco,prism(0,.09,.22,5),0xffc070,x,.9,z);fl.material.emissive=new THREE.Color(0xffa040)}}
vestir();encarnar();

const J={vida:100,mana:100,vigor:100,sab:1,lidos:0,ouro:0,essencia:0,conj:0,ler:0,alvo:null,travaConj:false,exausto:false,dorT:0,vel:new THREE.Vector2(),rolar:0,rolDir:[0,1],cura:0,geral:0,atq:0,melhoria:{poder:0},dons:{dano:0,pressa:0,custo:0,mana:0,vida:0},escolhas:0,adm:false,atrVida:0,atrMana:0,fisico:1,arcano:1,passo:1,esquiva:0,critico:.04,defesa:0,captura:0,almaDano:1,regenMana:1,percepcao:1,armaK:1,espinhos:0,nivel:1,xp:0,alt:0,vy:0,almaSel:0,nome:'',id:null,armas:['maos'],arma:'maos',sabidas:[],modo:'arma',apagada:true,magia:0,pocoes:2,recargas:{},escudo:0,escudoT:0,salto:null,combo:0,comboT:0,fila:false,tens:0,passoF:0,agua:false,luz:'lanterna',apagadaK:0};
const maxVida=()=>Math.round((100+(J.sab-1)*8+(J.nivel-1)*14+J.dons.vida*20+J.atrVida)*(diario?diario.teto():1)),maxMana=()=>100+J.melhoria.poder*10+J.dons.mana*25+J.atrMana;
const almas=[];
// ---------- salvamento no navegador ----------
function salvar(){if(DEMO||!J.comecou||!J.id)return;const h=herois.lista.find(x=>x.id===J.id);if(!h)return;h.nome=J.nome;h.nivel=J.nivel;h.visual=Object.assign({},visual);h.quando=Date.now();herois.ativo=J.id;
 const pos=J.chegada>0&&h.dados?h.dados.pos:{x:heroi.position.x,z:heroi.position.z,yaw};h.dados=({v:2,pos,nivel:J.nivel,xp:J.xp,visual,sab:J.sab,tomosLidos:tomos.filter(k=>k.lido).map(k=>k.id),ouro:J.ouro,cao:!!J.cao,armarios:J.armarios||[],bilhetes:J.bilhetes||[],visitas:J.visitas||[],minasLimpas:J.minasLimpas||[],bossesMapa:J.bossesMapa||[],etapa:J.etapa,missoes:J.missoes||[],cenas:J.cenas||[],oracoes:J.oracoes|0,ponte:!!J.ponte,final:!!J.final,visto:J.visto||[],aura:J.aura||0,abates:J.abates|0,chefes:J.chefes|0,feitos:J.feitos||[],essencia:J.adm?J.essReal:J.essencia,melhoria:J.melhoria,dons:J.dons,escolhas:J.escolhas,armas:J.armas,arma:J.arma,magia:J.magia,mg:J.sabidas,pocoes:J.pocoes,tambores:J.tambores||{},luz:J.luz,rpg:rpg.salvar(),rit:diario?diario.salvar():undefined,esc:escolas?escolas.salvar():undefined,am:ameacas?ameacas.salvar():undefined,obr:obras?obras.salvar():J.obr,eq:equip.salvar(),almas:almas.map(a=>({rar:a.rar|0,tipo:a.tipo,nome:a.nome,nivel:a.nivel,xp:a.xp,vida:a.vida}))});
 if(!guardar.gravar(HEROIS,herois)&&!semEspaco){semEspaco=true;aviso('O navegador não deixou salvar · libere espaço ou saia do modo anônimo',8)}}
let semEspaco=false;
let minas=null,historias=null,armarios=null,campanha=null,jornada=null,cao=null,cinema=null,conquistas=null,vidas=null,bolsa=null,mapa=null,loja=null,regiaoAqui=null;
function ganharOuro(q){J.ouro+=q;rpg.coleta('+'+q+' ouro','#ffd066');pintar()}
function ganharHeroi(q){J.aura=(J.aura||0)+q;const alvo=rankAura(J.aura)+1;while(J.nivel<alvo){J.nivel++;rpg.subiuNivel();J.vida=maxVida();som.tocar('nivel');selar(heroi.position.x,heroi.position.z,1.8,1.6);aviso('Nível de força '+J.nivel+' de 7 · '+AURAS[J.nivel-1][0],4)}pintar()}
const forcaAgora=()=>forcaDaAura(J.aura||0,(scene.userData.dia||0)<.5,rpg&&rpg.estado.dias);
function carregar(d){if(!d)return;J.aura=Number.isFinite(d.aura)?d.aura:auraDeNivel(d.nivel,d.xp);J.nivel=rankAura(J.aura)+1;J.xp=0;J.abates=d.abates|0;J.chefes=d.chefes|0;J.feitos=Array.isArray(d.feitos)?d.feitos.slice(0,80):[];J.sab=d.sab||1;J.essencia=d.essencia||0;J.ouro=Math.max(0,d.ouro|0);J.cao=!!d.cao;J.armarios=Array.isArray(d.armarios)?d.armarios.slice(0,200):[];J.bilhetes=Array.isArray(d.bilhetes)?d.bilhetes.slice(0,200):[];J.visitas=Array.isArray(d.visitas)?d.visitas.slice(0,200):[];J.minasLimpas=Array.isArray(d.minasLimpas)?d.minasLimpas.slice(0,40):[];J.bossesMapa=Array.isArray(d.bossesMapa)?d.bossesMapa.slice(0,40):[];J.missoes=Array.isArray(d.missoes)?d.missoes.slice(0,80):[];J.cenas=Array.isArray(d.cenas)?d.cenas.slice(0,20):[];J.oracoes=d.oracoes|0;J.ponte=!!d.ponte;J.final=!!d.final;if(J.ponte&&mapa)mapa.abrirPonte();J.etapa=Number.isFinite(d.etapa)?d.etapa:99;J.visto=Array.isArray(d.visto)?d.visto.slice(0,60):[];{const v=d.melhoria||{};J.melhoria={poder:v.poder!==undefined?v.poder|0:Math.min(10,(v.captura|0)+(v.mana|0)+(v.vinculo|0))}}J.dons={dano:0,pressa:0,custo:0,mana:0,vida:0};Object.assign(J.dons,d.dons);J.escolhas=d.escolhas|0;for(const k of tomos)if(Array.isArray(d.tomosLidos)&&d.tomosLidos.includes(k.id))apagarTomo(k,true);J.lidos=tomos.filter(k=>k.lido).length;
 J.armas=(d.armas||['maos']).filter(k=>ARMAS[k]);if(!J.armas.includes('maos'))J.armas.unshift('maos');J.modo='arma';J.apagada=true;J.arma=J.armas.includes(d.arma)?d.arma:J.armas[0];{const m=J.armas.filter(a=>a!=='maos');if(J.arma==='maos'&&m.length)J.arma=m[m.length-1];J.armas=['maos',...new Set([J.arma,...m].filter(a=>a!=='maos'))].slice(0,3)}J.magia=d.magia||0;J.sabidas=Array.isArray(d.mg)?d.mg.filter(id=>MAGIAS.some(m=>m.id===id)):MAGIAS.slice(0,1+(d.lidos||[]).filter(Boolean).length).map(m=>m.id);J.tambores={};for(const k in d.tambores||{})if(ARMAS[k]&&ARMAS[k].tambor)J.tambores[k]=Math.max(0,Math.min(ARMAS[k].tambor,d.tambores[k]|0));J.recarga=0;if(d.pocoes!=null)J.pocoes=d.pocoes;if(d.luz)J.luz=d.luz;
 equip.carregar(d.eq);rpg.carregar(d.rpg);if(diario)diario.carregar(d.rit);else J.rit=d.rit;if(escolas)escolas.carregar(d.esc);else J.esc=d.esc;if(ameacas)ameacas.carregar(d.am);else J.am=d.am;if(obras)obras.carregar(d.obr);else J.obr=d.obr;almas.length=0;for(const a of d.almas||[])if(TIPOS[a.tipo]){const rar=Math.max(0,Math.min(5,a.rar|0)),max=vidaMax(a.tipo,a.nivel,rar);almas.push({rar,tipo:a.tipo,nome:a.nome,nivel:a.nivel,xp:a.xp,max,vida:Math.min(a.vida,max),ent:null,recarga:0})}J.vida=maxVida();J.mana=maxMana()}
function administrar(){J.adm=!J.adm;if(J.adm){J.essReal=J.essencia;J.essencia=9999}else J.essencia=J.essReal;$('#adm').hidden=!J.adm;aviso(J.adm?'Modo administrador ligado · tudo infinito':'Modo administrador desligado',3);pintar()}
const seloAlvo=luzChao(1.5);seloAlvo.visible=false;scene.add(seloAlvo);
const faiscas=[];for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.TetrahedronGeometry(.06),new THREE.MeshBasicMaterial({color:0xbff4fb}));m.visible=false;scene.add(m);faiscas.push(m)}

// ---------- avisos e telas ----------
let avisoT=0,tela='titulo',yaw=Math.PI,pitch=.2;
function aviso(t,s=3){$('#aviso').textContent=t;$('#aviso').classList.add('on');avisoT=s}
const saindo=new Map();
function mostrar(el,on){clearTimeout(saindo.get(el));if(on){el.hidden=false;el.classList.remove('saindo')}else if(!el.hidden){el.classList.add('saindo');saindo.set(el,setTimeout(()=>{el.hidden=true;el.classList.remove('saindo')},380))}}
const noPalco_=s=>s==='titulo'||s==='criar'||s==='herois';
function veu(){const v=$('#veu');v.style.transition='none';v.style.opacity=1;void v.offsetWidth;v.style.transition='';v.style.opacity=0}
let pausouEm=0;
function ir(t){if(t==='pausa'&&tela!=='pausa')pausouEm=performance.now();salvar();if(t==='pausa'&&window.jogo)$('#fps').textContent=qualidade.fps+' quadros por segundo';if(noPalco_(t)!==noPalco_(tela))veu();tela=t;for(const id of['titulo','criar','herois','pausa','livro','altar','saber','mochila','loja','papel'])mostrar($('#'+id),id===t);mostrar($('#hud'),t==='jogo');soltar();
 if(sustos&&t!=='jogo')sustos.parar();
 if(t==='jogo')travar();else if(document.pointerLockElement)document.exitPointerLock()}

function chance(e){if(J.adm)return 1;return clamp(.24-(e.forca||0)*.02+(J.sab-1)*.075+J.melhoria.poder*.03+(1-e.vida/e.max)*.45-(e.nivel-1)*.035-TIPOS[e.tipo][5]+J.captura+(escolas?escolas.bonus(e):0)+RARIDADES[e.rar||0].captura,.02,.95)}
const xpPara=a=>40+a.nivel*30;
function ganharXp(a,q){a.xp+=q;while(a.xp>=xpPara(a)){a.xp-=xpPara(a);a.nivel++;a.max=vidaMax(a.tipo,a.nivel,a.rar|0);a.vida=a.max;if(a.ent){a.ent.nivel=a.nivel;a.ent.max=a.ent.vida=a.max;selar(a.ent.h.position.x,a.ent.h.position.z,1.6,1.2)}aviso(a.nome+' alcançou o nível '+a.nivel);pintar()}}
function recolher(a){const e=a.ent;a.vida=e.vida;a.ent=null;a.recarga=RECARGA_ALMA;e.sumindo=1.15;partindo.push(e);selar(e.h.position.x,e.h.position.z,TIPOS[e.tipo][7],1.6);materializar(scene,e.b.raiz,'some',1.15);som.tocar('recolher')}
function convocar(i){const a=almas[i];if(!a)return;
 if(a.ent){if(a.ent.surge>0)return;recolher(a);pintar();return}
 if(a.recarga>0)return aviso(a.nome+' só volta em '+Math.ceil(a.recarga)+'s',2);
 if(J.geral>0)return aviso('O grimório ainda esfria · '+Math.ceil(J.geral)+'s',1.5);
 const outra=almas.find(x=>x.ent);if(outra){if(outra.ent.surge>0)return;recolher(outra)}
 const lado=1,x=heroi.position.x+Math.sin(yaw)*3.2-Math.cos(yaw)*1.9*lado,z=heroi.position.z+Math.cos(yaw)*3.2+Math.sin(yaw)*1.9*lado;
 const e=criar(a.tipo,a.nivel,x,z,true);e.alma=a;rpg.vestir(e,a.rar|0);e.max=a.max;e.vida=Math.min(a.vida,a.max);e.estado='';e.dePe=a.tipo==='chorona'?1:0;e.h.rotation.y=yaw;a.ent=e;
 selar(x,z,TIPOS[a.tipo][7]*1.15,SURGIR+.7);e.base=luzChao(TIPOS[a.tipo][7]*.7);e.base.material.opacity=.32;e.base.position.y=.1;e.h.add(e.base);
 J.geral=RECARGA_GERAL;som.tocar('conjurar');som.voz(a.tipo,.8);aviso('Eu te conjuro, '+a.nome,2);pintar()}
function pintar(){if(compan)compan.pintar();
 $('#acoes').innerHTML=almas.map((a,i)=>`<div class="casa ${a.ent?'fora':''}" title="${a.nome}"><div><img src="${retrato(a.tipo)}" alt=""><i data-r="${i}"></i><em data-s="${i}"></em><small>${a.nivel}</small></div>${i===J.almaSel?'T':''}</div>`).join('')+'<div class="casa magia"><div>✦</div>R</div>';
 $('#almas').innerHTML=Array.from({length:MAX_ALMAS},(_,i)=>{const a=almas[i],k=(i+1)%10;if(!a)return`<li class="vazia"><kbd>${k}</kbd><span class="info rotulo">Página vazia</span></li>`;
  return`<li class="${a.ent?'fora':''}"><kbd>${k}</kbd><img class="face" src="${retrato(a.tipo)}" alt=""><div class="info">${a.nome}<div class="rotulo">Vínculo ${a.nivel} · ${Math.floor(a.xp)}/${xpPara(a)}</div></div><button class="botao" data-c="${i}">${a.ent?'Recolher':'Conjurar'}</button><button class="botao" data-l="${i}">Libertar</button></li>`}).join('');
 $('#grimorio').innerHTML=MAGIAS.map((m,i)=>{const ok=magia.sabe(i);return`<li class="${ok?'':'trancada'} ${i===J.magia?'sel':''}" data-f="${i}">${svg(m.ic)}<div><b>${ok?m.nome:'Página selada'}</b><span>${ok?m.desc+' · '+magia.custoDe(m)+' mana'+(escolas?' · '+escolas.rotulo(m.id):''):'Livro não encontrado'}</span></div></li>`}).join('');
 $('#livro aside h2').textContent=J.nome||'Sobrevivente';$('#ficha').innerHTML=[['Nível de força',J.nivel+' de 7 · '+AURAS[J.nivel-1][0]],['Aura',textoAura(J.aura||0)],['Força da aura','+'+Math.round((forcaAgora()-1)*100)+'% agora'],['Vitalidade',maxVida()],['Mana',maxMana()],['Sabedoria',J.sab],['Ouro',J.ouro],['Essência',J.essencia],['Dias',rpg?rpg.estado.dias:1],['Corrupção',(rpg?Math.round(rpg.estado.corr):0)+'%'],['Tomos',J.lidos+' / '+tomos.length],['Alma em campo',(almas.find(a=>a.ent)||{}).nome||'Nenhuma'],['Arma',ARMAS[J.arma].nome],['Poções',J.pocoes]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}
$('#almas').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.c!=null){ir('jogo');convocar(+b.dataset.c)}else{const i=+b.dataset.l;if(b.textContent!=='Confirmar'){b.textContent='Confirmar';return}const a=almas[i];if(a.ent){a.ent.sumindo=1.1;partindo.push(a.ent);materializar(scene,a.ent.b.raiz,'some',1.15)}almas.splice(i,1);pintar();salvar()}});
$('#grimorio').addEventListener('click',ev=>{const li=ev.target.closest('[data-f]');if(li){magia.escolher(+li.dataset.f);pintar();salvar()}});
// altar do saber
const MELHORIAS={poder:['Poder do Grimório','Cada grau: +6% de dano das magias, +10 de mana, +3% de captura e almas 5% mais fortes']};
const custo=k=>20+J.melhoria[k]*12;
function pintarAltar(){if(ameacas){$('#textoChefe').textContent=ameacas.textoChefe();$('#ritualChefe').disabled=!ameacas.podeInvocar()}rpg.pintarPur();$('#essencia').textContent=J.essencia;$('#melhorias').innerHTML=Object.entries(MELHORIAS).map(([k,[n,d]])=>{const nv=J.melhoria[k];return`<li><div class="info">${n}<div class="rotulo">${d} · grau ${nv}/10</div></div><button class="botao" data-m="${k}" ${nv>=10||J.essencia<custo(k)?'disabled':''}>${nv>=10?'Máximo':custo(k)+' essência'}</button></li>`}).join('')}
$('#melhorias').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const k=b.dataset.m;J.essencia-=custo(k);J.melhoria[k]++;pintarAltar();pintar();salvar()});

// cada tomo lido dá uma magia nova e deixa escolher um dom
const DONS={dano:['Fúria Arcana','Magias causam 15% mais dano'],pressa:['Mente Veloz','Magias recarregam 12% mais rápido'],custo:['Palavra Curta','Magias gastam 10% menos mana'],mana:['Poço Fundo','+25 de mana máxima'],vida:['Corpo Desperto','+20 de vida e passos 4% mais rápidos'],frascos:['Alquimia','+3 poções agora'],essencia:['Colheita','+60 de essência para o altar']};
let ofertas=[];
function abrirSaber(){const l=Object.keys(DONS).filter(k=>!(J.dons[k]>=3)).sort(()=>Math.random()-.5);ofertas=l.slice(0,3);
 $('#novamagia').innerHTML='Tomo antigo lido';
 $('#dons').innerHTML=ofertas.map((k,i)=>'<button class="botao dom" data-d="'+i+'"><kbd>'+(i+1)+'</kbd><b>'+DONS[k][0]+'</b><span>'+DONS[k][1]+'</span>'+(J.dons[k]?'<small>grau '+J.dons[k]+' de 3</small>':'')+'</button>').join('');ir('saber')}
function escolherDom(i){const k=ofertas[i];if(!k||tela!=='saber')return;ofertas=[];J.escolhas=Math.max(0,J.escolhas-1);
 if(k==='frascos')J.pocoes=Math.min(9,J.pocoes+3);else if(k==='essencia'){if(!J.adm)J.essencia+=60}else{J.dons[k]++;if(k==='mana')J.mana=maxMana();if(k==='vida')J.vida=maxVida()}
 som.tocar('nivel');ir('jogo');aviso(DONS[k][0]+' · '+DONS[k][1],3);pintar();salvar()}
$('#dons').addEventListener('click',ev=>{const b=ev.target.closest('[data-d]');if(b)escolherDom(+b.dataset.d)});

// criação de personagem
function pintarCriar(){const cores=(l,k)=>l.map((c,i)=>`<button class="cor ${visual[k]===i?'on':''}" data-k="${k}" data-i="${i}" style="background:#${c.toString(16).padStart(6,'0')}!important" aria-label="cor ${i+1}"></button>`).join('');
 $('#quem').innerHTML=PERSONAGENS.map((p,i)=>`<button class="botao ${visual.quem===i?'on':''}" data-k="quem" data-i="${i}">${p.nome}</button>`).join('');
 $('#blusas').innerHTML=cores(BLUSAS,'blusa');$('#shorts').innerHTML=cores(SHORTS,'short')}
$('#criar').addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(!b)return;visual[b.dataset.k]=+b.dataset.i;vestir();pintarCriar();materializar(palco,modeloP.raiz,'surge',.8)});
function comecar(pos){if(!J.id&&!DEMO){const nome=($('#nomeHeroi').value||'').trim().slice(0,18)||'Sobrevivente '+(herois.lista.length+1);J.id='h'+Date.now().toString(36);J.nome=nome;herois.lista.push({id:J.id,nome,visual:Object.assign({},visual),nivel:1,quando:Date.now()});herois.ativo=J.id;J.armas=['maos'];J.arma='maos';J.ouro=0;J.modo='arma';J.apagada=true;J.sabidas=[];J.magia=0;J.cao=false;J.armarios=[];J.bilhetes=[];J.visitas=[];J.minasLimpas=[];J.bossesMapa=[];J.visto=[];J.missoes=[];J.cenas=[];J.oracoes=0;J.ponte=false;J.final=false;dormirTudo();J.etapa=0;J.graca=t+100;relogioIlha.reiniciar();J.aura=0;J.nivel=1;J.abates=0;J.chefes=0;J.feitos=[];J.novo=true}
 if(DEMO&&!J.sabidas.length)J.sabidas=['fogo'];
 if(DEMO&&J.armas.length<2){J.armas=['maos','facao'];J.arma='facao';J.apagada=false}
 J.comecou=true;bikes.reiniciar();encarnar();bikes.vestir(eu);magia.sincronizar();const ok=!!(pos&&pisavel(pos.x,pos.z)),[dx,dz]=despertar(),x=ok?pos.x:dx,z=ok?pos.z:dz;heroi.position.set(x,chaoDe(x,z),z);J.chao=heroi.position.y;yaw=ok&&pos.yaw!=null?pos.yaw:ok?Math.PI:Math.atan2(-x,-z);heroi.rotation.y=yaw;camYaw=yaw;pitch=.2;ir('jogo');
 selar(x,z,1.4,SURGIR+.8);materializar(scene,eu.raiz,'surge',SURGIR);J.chegada=SURGIR;aviso(J.novo?'Você acorda sozinho, sem saber onde está · há um pau caído por perto · F pega a lanterna':ok?'De volta à ilha, '+J.nome:'A capela é seu porto seguro',J.novo?7:4);J.novo=false;salvar()}
function abrirCriar(){ir('criar');pintarCriar();materializar(palco,modeloP.raiz,'surge',1.4)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function pintarHerois(){$('#listaHerois').innerHTML=herois.lista.slice().sort((a,b)=>(b.quando||0)-(a.quando||0)).map(h=>{const d=h.dados||{};return`<li><img src="${retrato('heroi')}" alt=""><div class="info">${esc(h.nome)}<div class="rotulo">Aura ${AURAS[rankAura(Number.isFinite(d.aura)?d.aura:auraDeNivel(d.nivel,d.xp))][0]} · sabedoria ${d.sab||1} · ${(d.almas||[]).length} almas</div></div><button class="botao" data-j="${h.id}">Jogar</button><button class="botao fraco" data-x="${h.id}">Apagar</button></li>`}).join('')||'<li class="rotulo">Nenhum sobrevivente ainda</li>'}
$('#listaHerois').onclick=ev=>{const j=ev.target.closest('[data-j]'),x=ev.target.closest('[data-x]');if(j)entrar(herois.lista.find(h=>h.id===j.dataset.j));
 if(x){if(x.textContent!=='Confirmar'){x.textContent='Confirmar';return}(herois.apagados||(herois.apagados=[])).push(x.dataset.x);herois.lista=herois.lista.filter(h=>h.id!==x.dataset.x);if(herois.ativo===x.dataset.x)herois.ativo=null;guardar.gravar(HEROIS,herois);pintarHerois();atualizarTitulo()}};
function entrar(h){Object.assign(visual,h.visual);vestir();J.id=h.id;J.nome=h.nome;herois.ativo=h.id;carregar(h.dados);pintar();comecar(h.dados&&h.dados.pos)}
function atualizarTitulo(){const h=heroiAtivo();$('#retomar').hidden=!h;if(h)$('#retomar').textContent='Continuar · '+h.nome;$('#escolher').hidden=!herois.lista.length;$('#novo').classList.toggle('fraco',!!h)}
// save vindo da nuvem: o sobrevivente em jogo continua valendo o que está na memória
function receberHerois(n){const meu=J.comecou&&herois.lista.find(h=>h.id===J.id);if(meu){n.lista=n.lista.filter(h=>h.id!==meu.id).concat(meu);n.ativo=meu.id}herois=n;guardar.gravar(HEROIS,herois);
 if(!J.comecou){atualizarTitulo();pintarHerois();const h=heroiAtivo();if(h){Object.assign(visual,h.visual);vestir()}}}
// troca de conta: larga a partida antes de substituir os sobreviventes (a página recarrega em seguida)
function trocarHerois(n){salvar();J.comecou=false;herois=n;guardar.gravar(HEROIS,herois);atualizarTitulo()}
function continuar(){const h=heroiAtivo();if(h&&!J.comecou)entrar(h)}
const novoHeroi=()=>{Object.assign(visual,{quem:0,blusa:1,short:0});vestir();$('#nomeHeroi').value='';J.id=null;abrirCriar()};
$('#novo').onclick=novoHeroi;$('#novo2').onclick=novoHeroi;$('#escolher').onclick=()=>{pintarHerois();ir('herois')};$('#fecharHerois').onclick=()=>ir('titulo');
$('#retomar').onclick=()=>{const h=heroiAtivo();if(h)entrar(h)};atualizarTitulo();
addEventListener('beforeunload',salvar);setInterval(salvar,5000);$('#voltar').onclick=()=>ir('titulo');$('#comecar').onclick=()=>comecar();
$('#continuar').onclick=()=>ir('jogo');$('#sair').onclick=()=>{salvar();location.reload()};$('#fechar').onclick=()=>ir('jogo');$('#fecharAltar').onclick=()=>ir('jogo');

// ---------- controles ----------
const tecla={},eixo={f:0,s:0};let arrasto=null;const cv=renderer.domElement;
function travar(){if(DEMO||window.TOQUE)return;try{const p=cv.requestPointerLock&&cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function soltar(){if(DEMO)return;eixo.f=eixo.s=0;for(const k in tecla)tecla[k]=false;arrasto=null}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&tela==='jogo')ir('pausa')});
addEventListener('keydown',e=>{const k=e.code;
 if(cinema&&cinema.ativo){e.preventDefault();if(!e.repeat&&(k==='KeyE'||k==='Escape'||k==='Space'))cinema.pular();return}
 if(k==='Tab'){e.preventDefault();if(e.repeat)return;if(tela==='jogo')rpg.abrir('maos');else if(tela==='livro'||tela==='mochila')ir('jogo');return}
 if((k==='KeyM'||k==='Escape')&&tela==='papel'){if(!e.repeat)mapa.fechar();return}
 if(k==='Escape'){if(e.repeat)return;const sobre=document.querySelector('.tela.sobre:not([hidden])');if(sobre){sobre.hidden=true;return}
  if(tela==='jogo')ir('pausa');else if(tela==='livro'||tela==='altar'||tela==='mochila'||tela==='loja'||tela==='papel')ir('jogo');
  // o mesmo toque que pausou não pode despausar; e o navegador só devolve o mouse num clique
  else if(tela==='pausa'&&performance.now()-pausouEm>350){ir('jogo');if(!window.TOQUE)aviso('Clique para prender o mouse',2)}return}
 if(k==='KeyO'){if(!e.repeat){if(tela==='jogo')rpg.abrir();else if(tela==='mochila')ir('jogo')}return}
 if(tela==='saber'){if(/^(Digit|Numpad)[1-3]$/.test(k)&&!e.repeat)escolherDom(+k.slice(-1)-1);return}
 if(tela!=='jogo')return;if(k==='KeyU'&&!e.repeat)administrar();if(k==='KeyJ'&&!e.repeat&&J.adm)sustos.forcar();if(k==='KeyK'&&!e.repeat&&J.adm)relogioIlha.avancar(3);if(k==='KeyF'&&!e.repeat)alternarLampiao();if(e.ctrlKey)e.preventDefault();if(k==='Space'){e.preventDefault();if(!e.repeat)pular()}if((k==='ControlLeft'||k==='ControlRight')&&!e.repeat)rolar();if(k==='KeyE'&&!e.repeat)interagir();if(k==='KeyB'&&!e.repeat)bikes.buzinar();if(k==='KeyN'&&!e.repeat)voz.alternar();
 if(!e.repeat){if(k==='KeyL')trocarLuz();if(k==='KeyQ')magia.trocar();if(k==='KeyH')magia.beber();if(k==='KeyC')agachar();if(k==='KeyP')J.calmo=J.calmo>4.5?0:99;if(k==='KeyZ')magia.girar(-1);if(k==='KeyG')magia.lancar();if(k==='KeyV')trocarVisao();if(k==='KeyX')usarFilme(!filme);if(k==='KeyM'&&mapa)mapa.abrir();if(k==='F9')aviso(som.alternar()?'Som desligado':'Som ligado',1.2)}
 if(!e.repeat){if(/^(Digit|Numpad)[1-9]$/.test(k)){magia.escolher(+k.slice(-1)-1);pintar()}if(k==='KeyT')convocar(J.almaSel);if(k==='KeyJ'&&!J.adm)obras.escolher();if(k==='Enter'||k==='NumpadEnter')obras.construir();if(k==='Digit0'||k==='Numpad0')compan.proximo();if(k==='KeyY'&&almas.length){J.almaSel=(J.almaSel+1)%almas.length;aviso('Alma escolhida · '+almas[J.almaSel].nome+' (T convoca)',1.8);pintar()}}tecla[k]=true});
// Ctrl rola: sem isto, Ctrl+W fecharia a aba no meio da corrida sem perguntar
addEventListener('beforeunload',e=>{if(tela==='jogo'&&!DEMO){e.preventDefault();e.returnValue=''}});
addEventListener('keyup',e=>tecla[e.code]=false);addEventListener('blur',soltar);
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(tela!=='jogo'||(window.TOQUE&&e.pointerType!=='mouse'))return;if(e.button===2){magia.lancar();return}if(!document.pointerLockElement){travar();arrasto={x:e.clientX,y:e.clientY,d:0}}else atacar()});
addEventListener('pointerup',e=>{if(e.button!==2){if(arrasto&&arrasto.d<6)atacar();arrasto=null}});
addEventListener('wheel',e=>{if(tela==='jogo')magia.girar(e.deltaY>0?1:-1)},{passive:true});
addEventListener('mousemove',e=>{if(tela!=='jogo')return;let dx,dy;if(document.pointerLockElement){dx=e.movementX;dy=e.movementY}else if(arrasto){dx=e.clientX-arrasto.x;dy=e.clientY-arrasto.y;arrasto.x=e.clientX;arrasto.y=e.clientY;arrasto.d+=Math.abs(dx)+Math.abs(dy)}else return;
 virar(dx*.0026,dy*.002)});
function virar(h,v){yaw-=h;const fp=J.fpK>.5;pitch=clamp(pitch+v,fp?-.85:-.3,fp?1.15:.95)}
// dentro das casas a visão passa para os olhos do sobrevivente (dá para voltar à câmera de fora na pausa)
let visaoCasa=guardar.ler('disgraca.visao','olhos');
let primeira=guardar.ler('disgraca.primeira',false)===true;
// a segunda arma vai na mão esquerda enquanto a luz está guardada
let esqVista=null,esqMalha=null;
function maoEsquerda(){const a=J.apagada&&!J.bike&&!bikes.levantando&&!POSE_FOGO[J.arma]&&!(J.fpK>.5)?magia.esquerda():null,chave=a?a+eu.raiz.uuid:null;
 if(chave!==esqVista){if(esqMalha&&esqMalha.parent)esqMalha.parent.remove(esqMalha);esqMalha=null;esqVista=chave;const o=a&&eu.raiz.userData.armas[a];if(o){esqMalha=o.clone();esqMalha.visible=true;eu.rg.armL.hn.add(esqMalha)}}}
function inventario(aba){const linha=(t,d,b)=>`<li><div class="info">${t}<div class="rotulo">${d}</div></div>${b}</li>`,bt=(m,v,n,off)=>`<button class="botao" data-mao="${m}" data-v="${v}" ${off?'disabled':''}>${n}</button>`;
 const ico=x=>'<span class="ico">'+svg(x)+'</span>';
 if(aba==='magias')return'<p class="rotulo">Magias se aprendem achando livros'+(magia.selada()?' · SELADAS: leia 2 tomos hoje':'')+'</p><ul>'+MAGIAS.map((m,i)=>{const ok=magia.sabe(i);return linha(ico(m.ic)+(ok?m.nome:'???'),ok?m.desc+' · '+magia.custoDe(m)+' mana · tecla '+(i+1):'livro ainda não encontrado',ok?bt('magia',i,i===J.magia?'Escolhida':'Usar',magia.selada()):'')}).join('')+'</ul>';
 const d=J.arma!=='maos'?J.arma:null,e=magia.esquerda(),luz=J.luz==='lanterna'?'Lanterna':'Lampião';
 return'<p class="rotulo">Uma arma por mão · para pegar outra, uma fica no chão</p><ul>'+linha(ico(ARMAS[d||'maos'].ic)+'Mão direita: '+(d?ARMAS[d].nome:'vazia'),d?ARMAS[d].desc:'procure uma arma',d?bt('largar',d,'Largar'):'')
  +linha(ico(ARMAS[e||'maos'].ic)+'Mão esquerda: '+(!J.apagada?luz:e?ARMAS[e].nome:'vazia'),!J.apagada&&e?ARMAS[e].nome+' no cinto enquanto a luz está acesa':e?ARMAS[e].desc:'livre',(e?bt('trocar','','Trocar de mão')+bt('largar',e,'Largar'):''))
  +linha(ico(DESENHOS.lanterna)+luz,J.apagada?'guardada':'em mãos',bt('luz','',J.apagada?'Pegar':'Guardar')+bt('tipoluz','','Trocar tipo'))
  +linha(ico(IC_POCAO)+'Poções: '+J.pocoes,'vida e mana',bt('beber','','Beber',J.pocoes<=0))
  +linha(ico(DESENHOS.alma_lista)+'Almas','capturadas, ordens, evolução e fusão',bt('almas','','Abrir'))+'</ul>'}
function mexer(o,v){if(o==='largar')magia.largarArma(v);else if(o==='trocar'){J.modo='arma';magia.trocar()}else if(o==='luz')alternarLampiao();else if(o==='tipoluz')trocarLuz();else if(o==='beber')magia.beber();else if(o==='magia'){magia.escolher(+v);pintar()}else if(o==='almas')setTimeout(()=>{ir('livro');pintar()},0);salvar()}
function trocarVisao(){if(primeira){primeira=false;J.lado=1;aviso('Câmera no ombro direito',1.4)}else if((J.lado||1)>0){J.lado=-1;aviso('Câmera no ombro esquerdo',1.4)}else{J.lado=1;primeira=true;aviso('Primeira pessoa',1.4)}guardar.gravar('disgraca.primeira',primeira)}
// o que as mãos (e os pés) mostram da magia escolhida
const brilhoMao_=aura(scene,0,0,0,.42,0xff7a1a,0),miolo_=aura(scene,0,0,0,.2,0xfff2c0,0),labareda=aura(scene,0,0,0,.34,0xff7a1a,0),brilhoPes=[0,1].map(()=>aura(scene,0,0,0,.5,0x80b0ff,0)),_mao=new THREE.Vector3();let soltaT=0,brilhoK=0,pesK=0;
function brilhar(naMao,dt){const m=MAGIAS[J.magia],nosPes=m.id==='passo'&&magia.sabe(J.magia)&&!magia.selada()&&!J.bike;brilhoK+=((naMao?1:0)-brilhoK)*Math.min(1,dt*7);pesK+=((nosPes?1:0)-pesK)*Math.min(1,dt*6);soltaT-=dt;const solta=soltaT<=0;if(solta)soltaT=.032;
 miolo_.visible=labareda.visible=false;
 heroi.updateMatrixWorld(true);
 brilhoMao_.material.opacity=brilhoK*(.8+Math.sin(t*17)*.12+Math.sin(t*29)*.08);brilhoMao_.visible=brilhoK>.02;
 if(brilhoMao_.visible){eu.rg.armR.hn.localToWorld(_mao.set(0,-.09,.02));brilhoMao_.position.copy(_mao);brilhoMao_.material.color.setHex(m.cor);brilhoMao_.scale.setScalar((J.fpK>.5?.42:.62)*(1+Math.sin(t*11)*.1));
  if(solta&&naMao){const frio=m.id==='gelo',raio=m.id==='raio',e=raio?1.3:.22;magia.particula(_mao.clone(),m.cor,R(.05,.12),R(.25,.55),new THREE.Vector3(R(-e,e),frio?R(-.55,-.15):raio?R(-e,e):R(.45,1),R(-e,e)))}
  {const q=J.fpK>.5?.7:1,s=Math.sin(t*23)*.5+Math.sin(t*37)*.5;miolo_.visible=labareda.visible=true;miolo_.material.color.setHex(m.id==='fogo'||m.id==='anel'||m.id==='meteoro'?0xfff0b0:0xffffff);labareda.material.color.setHex(m.cor);
   miolo_.position.copy(_mao);miolo_.scale.setScalar(q*(.22+s*.03));miolo_.material.opacity=brilhoK*.9;labareda.position.set(_mao.x+Math.sin(t*13)*.015,_mao.y+(m.id==='gelo'?-.04:.1*q),_mao.z);labareda.scale.set(q*(.3+s*.05),q*(.52+Math.sin(t*19)*.09),1);labareda.material.opacity=brilhoK*.75}
  magiaMao.position.copy(heroi.worldToLocal(_mao))}
 brilhoPes.forEach((s,i)=>{s.visible=pesK>.02;s.material.opacity=pesK*(.45+Math.sin(t*9+i*3)*.12);if(!s.visible)return;(i?eu.rg.legR:eu.rg.legL).ft.getWorldPosition(_mao);s.position.copy(_mao);if(solta&&Math.random()<.5)magia.particula(_mao.clone(),m.cor,R(.05,.1),R(.3,.6),new THREE.Vector3(R(-.25,.25),R(.15,.55),R(-.25,.25)))});
 if(J.conj<=0&&J.cura<=0){magiaMao.color.setHex(m.cor);magiaMao.intensity=brilhoK*(1.15+Math.sin(t*19)*.2)}else{magiaMao.color.setHex(CIANO);magiaMao.position.set(.3,1.3,.55)}}
{const b=document.createElement('button');b.type='button';b.className='botao fraco';b.id='visaoCasa';const p=()=>b.textContent='Dentro das casas: '+(visaoCasa==='olhos'?'1ª pessoa':'3ª pessoa');b.onclick=()=>{visaoCasa=visaoCasa==='olhos'?'fora':'olhos';guardar.gravar('disgraca.visao',visaoCasa);p()};$('#pausa').insertBefore(b,$('#continuar'));p()}
const _olho=new THREE.Vector3(),_ver=new THREE.Vector3(),_cab=new THREE.Vector3();

// ---------- regras ----------
const volta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const d3=p=>Math.hypot(p.x-heroi.position.x,p.z-heroi.position.z);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const naPonte=(x,z)=>!!J.ponte&&Math.abs(x)<2.6&&z>PONTE.z0-3&&z<PONTE.z1+1;
const pisavel=(x,z)=>(minas&&minas.zona(x,z))?minas.pisavel(x,z):(altura(x,z)>-1.8&&Math.hypot(x,z)<RAIO+7)||naPonte(x,z);
const chaoDe=(x,z,y)=>{if(minas&&minas.zona(x,z))return 0;const h=casas.piso(x,z,y);return h!==null?h:naPonte(x,z)&&z>PONTE.z0?.93:Math.max(altura(x,z),-.72)};
const volDe=p=>clamp(1-dist(p,heroi.position)/26,0,1),panDe=p=>{const dx=p.x-heroi.position.x,dz=p.z-heroi.position.z;return(-Math.cos(yaw)*dx+Math.sin(yaw)*dz)/(Math.hypot(dx,dz)||1)};
const naCapela=p=>Math.abs(p.x)<6&&Math.abs(p.z)<8;
function atacar(){if((cinema&&cinema.ativo)||J.rolar>0||J.chegada>0||J.bike||bikes.levantando)return;if(J.modo==='magia'&&MAGIAS[J.magia].id!=='passo')return magia.lancar();J.calmo=0;if(J.atq>0){J.fila=true;return}const A=ARMAS[J.arma];if(J.comboT<=0)J.combo=0;const[tp,dura]=A.municao?['tiro',.42]:GOLPES[J.combo];golpear(eu,tp,dura/A.ritmo);if(J.arma==='serra')som.tocar('serra',.8);J.golpeN=J.combo;J.combo=(J.combo+1)%3;J.atq=eu.dura*.86;J.comboT=J.atq+.85;J.bater=true;J.fila=false;heroi.rotation.y=yaw;J.mirando=eu.dura;som.tocar('balanco',J.golpeN===2?1:.75)}
function sobraMunicao(){const k=J.armas.map(a=>ARMAS[a].municao).filter(Boolean);if(!k.length||Math.random()>.3)return;const b=k[Math.random()*k.length|0],q=b==='foguete'?1:2+(Math.random()*3|0);rpg.estado.mat[b]=(rpg.estado.mat[b]||0)+(b==='foguete'&&Math.random()<.7?0:q)}
function recarregar(A){const m=rpg.estado.mat,T=J.tambores||(J.tambores={}),q=Math.min(A.tambor-(T[J.arma]||0),m[A.municao]|0);if(q<=0){aviso('Sem '+MATERIAIS[A.municao][0].toLowerCase()+'s · fabrique na mochila (O)',2);return false}m[A.municao]-=q;T[J.arma]=(T[J.arma]||0)+q;J.recarga=performance.now()+1500;som.tocar('pegar',.8);aviso('Recarregando · '+T[J.arma]+' prontos',1.5);return true}
function acertar(){const A=ARMAS[J.arma],i=J.golpeN,hp=heroi.position;if(A.municao){const m=rpg.estado.mat;if(!J.adm){const T=J.tambores||(J.tambores={});if(A.tambor){if(performance.now()<(J.recarga||0))return;if(!(T[J.arma]>0)){recarregar(A);return}T[J.arma]--;if(!T[J.arma]&&m[A.municao]>0)recarregar(A)}else{if(!(m[A.municao]>0)){aviso('Sem '+MATERIAIS[A.municao][0].toLowerCase()+'s · fabrique na mochila (O)',2);return}m[A.municao]--}}}if(A.municao&&J.arma!=='besta'&&!(rede&&rede.convidado))for(const e of selvagens){const o=e.h.position;if(!e.estado&&!(e.surge>0)&&!(e.desiste>0)&&Math.hypot(o.x-heroi.position.x,o.z-heroi.position.z)<45){e.visto={x:heroi.position.x+R(-3,3),z:heroi.position.z+R(-3,3)};e.busca=12}}if(A.chumbo){som.tocar('pesado',1);magia.faiscasDe(new THREE.Vector3(heroi.position.x+Math.sin(heroi.rotation.y)*1.2,heroi.position.y+1.1,heroi.position.z+Math.cos(heroi.rotation.y)*1.2),true)}else if(A.tiro){som.tocar(i===2?'fogo':'salto',.6);magia.disparo(A.explode?2:i,A.tiro);return}
 const forte=i===2||J.arma==='machado'||!!A.chumbo,alc=A.alcance+(i===2?.4:0),cone=A.chumbo?.8:i===1?0:i===2?.2:.35,q=A.dano[i]*(1+(J.sab-1)*.05)*J.fisico*J.armaK;let n=0;
 for(const e of[...selvagens]){const dx=e.h.position.x-hp.x,dz=e.h.position.z-hp.z,d=Math.hypot(dx,dz);if(d<alc&&!casas.separa(hp,e.h.position)&&(dx*Math.sin(heroi.rotation.y)+dz*Math.cos(heroi.rotation.y))/(d||1)>cone){const furtivo=J.agachado&&e.furia<=0&&!e.estado,critico=Math.random()<J.critico;const forca=(furtivo?q*2.2:q)*(critico?1.8:1);equip.golpe(e,forca);ferir(e,forca,null);if(furtivo||critico)aviso(furtivo?'Golpe furtivo':'Golpe crítico',1.5);magia.faiscasDe(e.h.position.clone().setY(e.h.position.y+1.1),forte);if(forte&&!e.estado){const k=.7/(d||1);e.h.position.x+=dx*k*.5;e.h.position.z+=dz*k*.5;e.tonto=Math.max(e.tonto||0,i===2?.7:.25)}if(++n>=(i?3:1))break}}
 objetos.atingir({x:hp.x+Math.sin(heroi.rotation.y)*1.3,z:hp.z+Math.cos(heroi.rotation.y)*1.3},1.1);
 if(!casas.dentro(hp))abater({x:hp.x+Math.sin(heroi.rotation.y)*1.05,z:hp.z+Math.cos(heroi.rotation.y)*1.05},1.2);
 if(n){marcar();som.tocar(forte?'pesado':'impacto');J.tranco=forte?.3:.15}
 if(i===2){const p={x:hp.x+Math.sin(heroi.rotation.y)*1.5,z:hp.z+Math.cos(heroi.rotation.y)*1.5};magia.onda(p,parseInt(A.css.slice(1),16),3,.65);if(!n)som.tocar('pesado',.5)}}
// bichos miúdos morrem com golpe ou magia
function abater(p,r){const l=mundo.fauna.atingir(p,r);for(const m of l){const q=new THREE.Vector3(m.x,m.y+.18,m.z);for(let i=0;i<(m.tipo==='barata'?4:11);i++)magia.particula(q.clone(),i%3?0x8a0812:0xc01420,R(.07,.17),R(.3,.65),new THREE.Vector3(R(-1.6,1.6),R(.4,2.2),R(-1.6,1.6)));som.tocar('abate',volDe(m),panDe(m));if(m.tipo==='rato'||m.tipo==='corvo')som.tocar(m.tipo,volDe(m)*.7,panDe(m))}return l.length}
function agachar(){if(J.bike||bikes.levantando||J.rolar>0||J.alt>0||J.chegada>0)return;J.agachado=!J.agachado;aviso(J.agachado?'Agachado · passos abafados':'De pé',1.2)}
function pular(){if(J.bike||bikes.levantando||J.alt>0||J.rolar>0||J.chegada>0||J.conj||(!J.adm&&J.vigor<12))return;J.vigor-=12;J.vy=5.6;J.alt=.001;J.ler=0;som.tocar('pulo')}
function rolar(){if(J.bike||J.rolar>0||J.alt>0||(!J.adm&&J.vigor<25)||J.chegada>0)return;J.vigor-=25;J.rolar=.001;J.bater=J.fila=false;som.tocar('rolar');const v=J.vel;J.rolDir=v.length()>.5?[v.x/v.length(),v.y/v.length()]:[Math.sin(yaw),Math.cos(yaw)];heroi.rotation.y=Math.atan2(J.rolDir[0],J.rolDir[1]);eu.golpe=0}
function interagir(){const p=heroi.position;if(cinema&&cinema.ativo)return cinema.pular();if(J.bike||bikes.levantando){bikes.usar();return}if((cao&&cao.usar())||(armarios&&armarios.usar())||(historias&&historias.usar())||(minas&&minas.usar())||(ameacas&&ameacas.usar(p))||(loja&&loja.usar())||(mapa&&mapa.usar())||magia.pegar()||casas.usar(p)||bikes.usar()||objetos.usar(p))return;
 if(dist(mundo.fonte,p)<2.2&&J.cura<=0){J.cura=1.6;som.tocar('beber');som.tocar('conjurar',.6);J.vida=maxVida();J.mana=maxMana();J.vigor=100;for(const a of almas){a.vida=a.max;a.recarga=0;if(a.ent)a.ent.vida=a.max}selar(p.x,p.z,1.6,1.8,0x8ef0d0);aviso('A fonte restaurou você e suas almas',3);pintar()}
 else if(dist(mundo.atril,p)<2.2){pintarAltar();ir('altar')}}
function enfurecer(e){if(e.tipo==='chorona'&&!e.alma){if(e.estado==='chora'&&e.calma<=0){e.estado='alerta';e.tAlerta=1.5;e.golpes=0;som.voz('grito');aviso('A Chorona percebeu você',2)}return}
 // o instante em que a criatura vê você tem som próprio
 if(e.furia<=0&&d3(e.h.position)<16&&t>(J.espantoT||0)){J.espantoT=t+14;som.tocar('espanto',.75)}
 if(e.furia<=0)e.reacao=R(.12,.4);
 e.furia=9;if(e.grupo)for(const o of selvagens)if(o.grupo===e.grupo){if(o!==e&&o.furia<=0)o.reacao=R(.3,1.1);o.furia=Math.max(o.furia,7);o.visto={x:heroi.position.x,z:heroi.position.z};o.busca=8}}
function matar(e){const i=selvagens.indexOf(e);if(i<0)return;rede.morreu(e);selvagens.splice(i,1);if(e.aoMorrer){try{e.aoMorrer(e)}catch(err){console.error(err)}}if(!e.alma){J.abates=(J.abates|0)+1;if(e.chefe!==undefined||e.chefeRede!==undefined)J.chefes=(J.chefes|0)+1}e.morrendo=2.2;partindo.push(e);baixa(e);som.voz(e.tipo,volDe(e.h.position),panDe(e.h.position));magia.largar(e);
 const vale=rpg.premio(e);rpg.morte(e);if(compan)compan.morte(e);if(ameacas)ameacas.morte(e);equip.morte(e);if(!e.alma)sobraMunicao();if(e.tipo==='zumbi'&&!e.alma)ganharOuro(sortearOuro(PREMIO_OURO.zumbi,vale));J.essencia+=Math.round((5+e.nivel*3)*vale);ganharHeroi(Math.round((10+e.nivel*5)*vale));for(const a of almas)if(a.ent)ganharXp(a,18+e.nivel*6);aviso(e.nome+' caiu · essência '+J.essencia,2);pintar()}
function baixa(e){const g=e.grupo;if(g&&--g.vivos<=0)g.t=75}
// o facão só enfraquece; quem finaliza são as almas
function ferir(e,q,autor){if(e.surge>0)return;if(rede.convidado&&selvagens.includes(e)){numero(e,q);marcar();rede.golpe(e,q,!!autor);tranco(e.b);return}if(e.traco==='couraca')q*=.65;if(autor&&!autor.alma)q*=forcaAgora();if(!autor||!autor.alma){numero(e,q);if(autor)marcar()}e.vida=Math.max(0,e.vida-q);tranco(e.b);enfurecer(e);if(autor&&autor.alma)ganharXp(autor.alma,q*.35);e.ferida=true;e.desiste=0;if(e.vida<=0)matar(e)}
function capturavel(e){if(e.chefe!==undefined||e.chefeRede!==undefined)return false;if(J.adm||e.tipo!=='chorona')return true;return e.estado==='chora'&&dist(e.h.position,heroi.position)>7}
function capturar(e){if(e.chefe!==undefined||e.chefeRede!==undefined||almas.length>=MAX_ALMAS||!escolas.podeSelar(e))return false;
 if(Math.random()<chance(e)){rede.capturou(e);selvagens.splice(selvagens.indexOf(e),1);baixa(e);e.sumindo=1.5;partindo.push(e);som.tocar('capturado');selar(e.h.position.x,e.h.position.z,TIPOS[e.tipo][7]*1.3,2);materializar(scene,e.b.raiz,'some',1.5);const vale=rpg.premio(e),rar=e.rar||0;rpg.captura(e);J.essencia+=Math.round(8*vale);ganharHeroi(Math.round((20+e.nivel*5)*vale));
  almas.push({rar,tipo:e.tipo,nome:e.nome,nivel:e.nivel,xp:0,max:vidaMax(e.tipo,e.nivel,rar),vida:vidaMax(e.tipo,e.nivel,rar),ent:null,recarga:3});aviso(e.nome+(rar?' ('+RARIDADES[rar].nome+')':'')+' agora pertence ao grimório',4);pintar();return true}
 enfurecer(e);aviso('A alma resistiu',2);return false}
function mirar(){let melhor=null,nota=.42;for(const e of selvagens){const dx=e.h.position.x-heroi.position.x,dz=e.h.position.z-heroi.position.z,d=Math.hypot(dx,dz);if(d>16)continue;
 let a=Math.atan2(dx,dz)-yaw;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));const n=a+d*.008;if(n<nota){nota=n;melhor=e}}return melhor}
const CELULA=8;let grade=new Map(),gradeN=-1,gradeT=0;
function vizinhos(p){const agora=performance.now();if(obstaculos.length!==gradeN||agora-gradeT>1000){gradeN=obstaculos.length;gradeT=agora;grade=new Map();
 for(const o of obstaculos){const m=(o.r||0)+2.5;for(let i=Math.floor((o.x-m)/CELULA);i<=Math.floor((o.x+m)/CELULA);i++)for(let k=Math.floor((o.z-m)/CELULA);k<=Math.floor((o.z+m)/CELULA);k++){const c=i*4096+k;let l=grade.get(c);if(!l)grade.set(c,l=[]);l.push(o)}}}
 return grade.get(Math.floor(p.x/CELULA)*4096+Math.floor(p.z/CELULA))||[]}
function empurrar(p,r,alto,solto){for(const o of vizinhos(p)){if(o.off||(alto&&o.baixo)||(solto&&o.parede)||(o.andar!==undefined&&o.andar!==(p.y-o.base>1.5?1:0)))continue;const dx=p.x-o.x,dz=p.z-o.z,m=o.r+r;if(Math.abs(dx)<m&&Math.abs(dz)<m){const d=Math.hypot(dx,dz);if(d<m&&d>.001){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m}}}}
// o pesadelo começa num canto perdido da ilha, nunca na capela
function despertar(){const L=[DESPERTARES[0],DESPERTARES[3]],[x,z]=L[Math.random()*L.length|0];return[x,z+1.6]}
function ferirJogador(q){if((cinema&&cinema.ativo)||J.adm||J.rolar>0||J.salto||tela!=='jogo')return;if(Math.random()<J.esquiva){aviso('Esquivou',.8);return}q*=1-J.defesa;equip.apanhou();if(J.escudo>0){J.escudo-=q;som.tocar('escudo',.5);magia.explosaoDe(heroi.position.clone().setY(heroi.position.y+1.1),0x5ff0d0,10,3,.5);return}if(J.bike)bikes.derrubar(true);J.apanhou=true;som.tocar('dor');J.tranco=.3;J.vida-=q;tranco(eu);J.ler=0;$('#vinheta').classList.add('dor');J.dorT=.28;
 if(J.vida<=0&&!equip.salvarDaMorte()){if(ameacas)ameacas.morreu();J.vida=maxVida();J.lento=J.alt=J.vy=0;J.vel.set(0,0);{const[x,z]=despertar();heroi.position.set(x,chaoDe(x,z),z);J.chao=heroi.position.y;yaw=Math.atan2(-x,-z);heroi.rotation.y=camYaw=yaw;selar(x,z,1.4,SURGIR+.8)}for(const e of selvagens){e.furia=0;e.busca=0;if(e.estado)e.estado='foge'}materializar(scene,eu.raiz,'surge',SURGIR);J.chegada=SURGIR;aviso('Você acorda perdido, longe de tudo',4)}}

// ---------- furtividade ----------
// quanto do alcance de percepção vale contra o herói, conforme postura, barulho, luz e para onde a criatura olha
function nota_(e){const noite=1-(scene.userData.dia||0),luz=!J.apagada;let k=1;
 if(J.agachado){k=.42*(luz?1:.75);const p=e.h.position,dx=heroi.position.x-p.x,dz=heroi.position.z-p.z;if(Math.sin(e.h.rotation.y)*dx+Math.cos(e.h.rotation.y)*dz<0)k*=.55}
 else{if(J.correndo)k=1.4;if(luz)k*=1+.12*noite}
 return k}
// de pé, ver é perceber; agachado, a criatura primeiro desconfia e só depois descobre (a não ser colada)
function percebe(e,d,alcance,dt){if(casas.separa(e.h.position,heroi.position)&&J.agachado)return false;const a=alcance*nota_(e)*J.percepcao;
 if(d>=a){e.suspeita=Math.max(0,(e.suspeita||0)-dt*.5);return false}
 if(d<(J.agachado?1.9:4)){e.suspeita=1;return true}
 e.suspeita=Math.min(1,(e.suspeita||0)+dt*(J.agachado?.4+1.3*(1-d/a):1.5+1.2*(1-d/a)));return e.suspeita>=1}
function pintarFurtivo(){let el=$('#furtivo');if(!el){el=document.createElement('div');el.id='furtivo';el.innerHTML='<b></b><span><i></i></span>';$('#hud').appendChild(el)}
 let s=0,visto=false;for(const e of selvagens){if(dist(e.h.position,heroi.position)>24)continue;if(e.furia>0||e.estado==='ataca')visto=true;else s=Math.max(s,e.suspeita||0)}
 el.hidden=!J.agachado;el.className=visto?'visto':s>.05?'alerta':'';el.firstChild.textContent=visto?'Descoberto':s>.05?'Desconfiam de você':'Oculto';el.querySelector('i').style.width=(visto?100:s*100)+'%'}

// ---------- criaturas: movimento e comportamento ----------
function andar(e,x,z,v,dt){const p=e.h.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.2)return 0;
 const passo=Math.min(d,v*(e.traco==='veloz'?1.3:1)*dt);let ux=dx/d,uz=dz/d;
 // travou numa árvore, pedra ou quina: contorna por um lado e, se continuar preso, tenta o outro
 if(e.desvT>0){e.desvT-=dt;const c=Math.cos(e.desv),s=Math.sin(e.desv),a=ux*c-uz*s;uz=ux*s+uz*c;ux=a}
 const ax=p.x,az=p.z,nx=ax+ux*passo,nz=az+uz*passo,travou=()=>{e.lado=e.desvT>0?-(e.lado||1):e.lado||(Math.random()<.5?1:-1);e.desv=e.lado*(e.desvT>0?1.75:1.15);e.desvT=.7};if(!pisavel(nx,nz)){if(!(e.desvT>.4))travou();return 0}if(altura(nx,nz)<0&&Math.random()<dt*3&&e.h.visible)magia.onda({x:nx,z:nz},0x6fd8d0,1.1,.9);p.x=nx;p.z=nz;empurrar(p,.4,false,e.tipo==='fantasma'&&!e.alma);if((p.x-ax)*ux+(p.z-az)*uz<passo*.4&&!(e.desvT>.4))travou();e.h.rotation.y=ang(e.h.rotation.y,Math.atan2(ux,uz),dt*9);return passo/Math.max(dt,1e-4)}
// perseguir contorna paredes, passa pela porta aberta e sobe escada
function perseguir(e,q,v,dt){const r=e.tipo==='fantasma'?q:casas.rumo(e.h.position,q);return andar(e,r.x,r.z,v,dt)}
const encarar=(e,q,dt)=>e.h.rotation.y=ang(e.h.rotation.y,Math.atan2(q.x-e.h.position.x,q.z-e.h.position.z),dt*10);
function investir(e,alvoEnt){golpear(e.b);if(Math.random()<.6)som.voz(e.tipo,volDe(e.h.position),panDe(e.h.position));e.pendente=alvoEnt}
function aplicar(e,a,m){if(casas.separa(e.h.position,a==='heroi'?heroi.position:a.h.position))return;const q=dano(e)*m*(e.alma&&compan?compan.dano(e.alma):1);if(e.traco==='vampirico'&&!e.alma)e.vida=Math.min(e.max,e.vida+q*.5);if(a==='heroi'){if(ameacas&&!e.alma)ameacas.bateu(e);ferirJogador(q*.65*(compan?compan.protege():1));if(J.espinhos&&!e.alma&&selvagens.includes(e))ferir(e,q*J.espinhos,null)}else if(a.remoto)rede.ferirRemoto(a,q*.65);else if(e.alma)ferir(a,q,e);else{a.vida-=q;tranco(a.b)}}
function impacto(e){if(!e.pendente||!e.b.impactou)return;e.b.impactou=false;const a=e.pendente;e.pendente=null;
 const q=a==='heroi'?heroi.position:a.h.position;if(dist(e.h.position,q)>(e.b.e.alcance||1.75)+1)return;
 const acerta=()=>aplicar(e,a,1);
 // o vampiro lança um orbe de sangue: o dano só vale se o alvo ainda estiver onde o orbe cai
 if(efeitoGolpe(scene,e.b,new THREE.Vector3(q.x,q.y+1.1,q.z),altura(e.h.position.x,e.h.position.z),p=>{respingo(scene,p,altura(p.x,p.z));const z=a==='heroi'?heroi.position:a.h.position;if(Math.hypot(z.x-p.x,z.z-p.z)<1.4)acerta()}))return;
 acerta()}
function chorar(e,dt){const p=e.h.position,hp=heroi.position,d=dist(p,hp);let vel=0,corre=0;e.calma=Math.max(0,e.calma-dt);
 if(e.estado==='chora'){if(e.calma<=0&&!naCapela(hp)&&!casas.separa(p,hp)&&percebe(e,d,7,dt))enfurecer(e);e.vida=Math.min(e.max,e.vida+4*dt)}
 else if(e.estado==='alerta'){encarar(e,hp,dt);if((e.tAlerta-=dt)<=0){e.estado='ataca';e.tFuria=9}}
 else if(e.estado==='ataca'){corre=1;e.tFuria-=dt;if(d>1.7||casas.separa(p,hp))vel=perseguir(e,hp,Math.min(9.4,TIPOS.chorona[4]*(1+.035*(e.forca||0))),dt);else{encarar(e,hp,dt);if(e.b.golpe<=0&&e.recarga<=0&&e.golpes<3){e.golpes++;e.recarga=.5;investir(e,'heroi')}}
  if((e.golpes>=3&&e.b.golpe<=0)||e.tFuria<=0||Math.hypot(p.x,p.z)<SEGURO+1||casas.abrigado(hp)){e.estado='foge';e.tFuga=7;const a=Math.atan2(p.x-hp.x,p.z-hp.z);let x=p.x+Math.sin(a)*20,z=p.z+Math.cos(a)*20;if(!pisavel(x,z)||Math.hypot(x,z)<SEGURO+4){x=e.grupo.x;z=e.grupo.z}e.fuga={x,z}}}
 else{corre=1;e.tFuga-=dt;vel=andar(e,e.fuga.x,e.fuga.z,8.2,dt);if(e.tFuga<=0||dist(p,e.fuga)<1||!vel){e.estado='chora';e.calma=8;e.casa={x:p.x,z:p.z}}}
 e.dePe=clamp(e.dePe+(e.estado==='chora'?-dt*1.6:dt*2.8),0,1);return[vel,corre]}
function surgir(e,dt){e.surge=Math.max(0,e.surge-dt)}
// quem chora, chora sem parar: a Chorona agachada e a bruxa antes do primeiro feitiço
function prantear(e,d){if(e.alma||e.morrendo!==undefined||d>32||tela!=='jogo')return;let ag;if(e.tipo==='chorona'&&(e.estado==='chora'||e.estado==='alerta'))ag=e.estado==='alerta'?1:clamp((16-d)/9,0,1)*.6;else if(e.tipo==='bruxa'&&e.dePe>0)ag=e.dePe;else return;
 som.pranto(e,Math.pow(1-d/32,1.5)*(.55+ag*.7),panDe(e.h.position),ag)}
function desenhar(e,t,dt,vel,corre){const p=e.h.position,d=dist(p,heroi.position);p.y=chaoDe(p.x,p.z,p.y-(e.altAnt||0))+(e.altAnt=e.alt||0);prantear(e,d);e.h.visible=d<Q.vista;if(!e.h.visible&&!rede.perto(p,30))return;
 const sombra=Q.sombra&&d<12;if(sombra!==e.sombra){e.sombra=sombra;e.b.raiz.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=sombra})}
 posar(e.b,t,dt,{vel,corre,longe:d>Q.fisica,de_pe:e.tipo==='chorona'?e.dePe:0,lamento:e.tipo==='bruxa'&&e.dePe>.25?e.dePe:0})}

// ---------- laço ----------
let t=0,htmlConv='',htmlDica='',cd=5,camYaw=Math.PI,camPitch=.2;const alvoCam=new THREE.Vector3();
function atualizar(dt){t+=dt;const hp=heroi.position;atualizarMagias(dt);magia.atualizar(dt,t);objetos.atualizar(dt,t,hp);
 if(J.adm){J.vida=maxVida();J.mana=maxMana();J.vigor=100;J.exausto=false;J.geral=0;J.essencia=9999;for(const a of almas){a.recarga=0;a.vida=a.max;if(a.ent)a.ent.vida=a.max}}
 if(J.dorT>0&&(J.dorT-=dt)<=0)$('#vinheta').classList.remove('dor');
 if(avisoT>0&&(avisoT-=dt)<=0)$('#aviso').classList.remove('on');
 if(J.escolhas>0&&tela==='jogo'&&J.chegada<=0&&(J.saberT=(J.saberT||0)-dt)<=0){J.saberT=1;abrirSaber()}
 J.lento=Math.max(0,(J.lento||0)-dt);J.atq=Math.max(0,J.atq-dt);J.geral=Math.max(0,J.geral-dt);J.cura=Math.max(0,J.cura-dt);J.mirando=Math.max(0,(J.mirando||0)-dt);J.chegada=Math.max(0,(J.chegada||0)-dt);
 // movimento com peso
 const livre=J.chegada<=0;
 const toca=eixo.f||eixo.s,f=!livre?0:toca?eixo.f:(tecla.KeyW||tecla.ArrowUp?1:0)-(tecla.KeyS||tecla.ArrowDown?1:0),s=!livre?0:toca?eixo.s:(tecla.KeyD||tecla.ArrowRight?1:0)-(tecla.KeyA||tecla.ArrowLeft?1:0),força=toca?Math.min(1,Math.hypot(f,s)*1.15):1;
 const quer=f||s,correr=(tecla.ShiftLeft||tecla.ShiftRight)&&!J.exausto&&quer&&!J.conj&&!J.bike&&!J.recuo;
 if(correr||J.bike||J.rolar>0||J.alt>0)J.agachado=false;
 let mx=0,mz=0;if(quer&&!J.bike){const sy=Math.sin(yaw),cy=Math.cos(yaw);mx=sy*f-cy*s;mz=cy*f+sy*s;const n=Math.hypot(mx,mz),v=(J.lento>0?.55:1)*(correr?6.8:J.agachado?1.9:J.recuo?3.1:3.8)*(J.conj?.4:1)*(J.atq>0?.55:1)*(1+J.dons.vida*.04)*J.passo*(compan?compan.passo():1)*(altura(hp.x,hp.z)<0?.62:1);mx=mx/n*v*força;mz=mz/n*v*força}
 const k=1-Math.exp(-dt*(quer?9:13));J.vel.x+=(mx-J.vel.x)*k;J.vel.y+=(mz-J.vel.y)*k;
 let vx=J.vel.x,vz=J.vel.y;if(J.rolar>0){J.rolar+=dt/.66;const v=8.5*(1-J.rolar*.45);vx=J.rolDir[0]*v;vz=J.rolDir[1]*v;if(J.rolar>=1){J.rolar=0;J.vel.set(vx*.5,vz*.5)}}
 const ax=hp.x,az=hp.z;if(J.bike){const sy=Math.sin(yaw),cy=Math.cos(yaw),gx=sy*f-cy*s,gz=cy*f+sy*s,n=Math.hypot(gx,gz)||1;J.vel.set(0,0);vx=vz=0;bikes.guiar(dt,quer?gx/n:0,quer?gz/n:0)}const nx=hp.x+vx*dt,nz=hp.z+vz*dt;if(pisavel(nx,nz)){hp.x=nx;hp.z=nz}else if(pisavel(nx,hp.z))hp.x=nx;else if(pisavel(hp.x,nz))hp.z=nz;if(J.salto){J.salto.t+=dt;const q=J.salto.t/.28,v=44*Math.sin(Math.min(1,q)*Math.PI)*dt,x=hp.x+J.salto.x*v,z=hp.z+J.salto.z*v;if(pisavel(x,z)){hp.x=x;hp.z=z}empurrar(hp,.35);magia.particula(new THREE.Vector3(hp.x+R(-.3,.3),hp.y+R(.2,1.6),hp.z+R(-.3,.3)),0x80b0ff,R(.3,.7),.55,new THREE.Vector3(0,.3,0));if(q>=1)J.salto=null}empurrar(hp,.35,J.alt>.45);if(J.alt>0){J.vy-=15.5*dt;J.alt+=J.vy*dt;if(J.alt<=0){J.alt=J.vy=0;som.tocar('aterrissa')}}hp.y=chaoDe(hp.x,hp.z,J.chao)+(naCapela(hp)?.06:0);J.chao=hp.y;hp.y+=J.alt;
 const vel=J.rolar?0:Math.hypot(hp.x-ax,hp.z-az)/Math.max(dt,1e-4);
 if(!J.rolar&&!J.bike&&J.fpK>.5&&!J.conj){J.recuo=quer&&f<0;J.girando=0;heroi.rotation.y=ang(heroi.rotation.y,yaw,dt*18)}
 else if(!J.rolar&&!J.bike){if(J.conj&&J.alvo)heroi.rotation.y=ang(heroi.rotation.y,Math.atan2(J.alvo.h.position.x-hp.x,J.alvo.h.position.z-hp.z),dt*12);else if(J.mirando>0||J.fpK>.5)heroi.rotation.y=ang(heroi.rotation.y,yaw,dt*16);
  // andando: as pernas seguem o passo; se o passo vai contra a mira, anda de costas
  else if(quer){const m=Math.atan2(J.vel.x,J.vel.y),r=Math.abs(volta(m-yaw));J.recuo=!correr&&r>(J.recuo?1.6:1.95);J.girando=0;heroi.rotation.y=ang(heroi.rotation.y,J.recuo?m+Math.PI:m,dt*11)}
  // parado: cabeça e tronco olham; passou do limite, as pernas giram atrás
  else{J.recuo=false;const d=volta(yaw-heroi.rotation.y),lim=!J.apagada&&J.luz==='lanterna'?.85:1.35;if(Math.abs(d)>lim&&livre&&!J.ler&&!J.atq)J.girando=Math.sign(d);else if(Math.abs(d)<.12||J.ler||J.atq)J.girando=0;if(J.girando){J.girando=Math.sign(d);heroi.rotation.y+=J.girando*Math.min(Math.abs(d),dt*(2.6+Math.abs(d)*2.8))}}}
 if(quer||J.bike||J.rolar>0)J.girando=0;
 J.vigor=clamp(J.vigor+(correr&&vel>5?-20:17)*dt,0,100);if(J.vigor<=0)J.exausto=true;else if(J.vigor>30)J.exausto=false;
 const seguro=Math.hypot(hp.x,hp.z)<SEGURO;
 J.mana=Math.min(maxMana(),J.mana+(seguro?24:7)*J.regenMana*dt);if(seguro)J.vida=Math.min(maxVida(),J.vida+4*dt);

 // tomo
 const tomo=tomos.find(k=>!k.lido&&dist(k,hp)<1.9);let dica='',canal=null;
 const T=J.adm?1:tempoLer();J.lendo=0;
 for(const k of tomos)if(k!==tomo&&k.prog>0)k.prog=Math.max(0,k.prog-dt/90);
 if(tomo&&tecla.KeyE&&vel<.5&&!J.bike){invocarTomo(tomos.indexOf(tomo));J.lendo=tomos.indexOf(tomo)+1;tomo.prog=(tomo.prog||0)+dt/T;J.ler=Math.max(.001,tomo.prog*T);canal=['Lendo o tomo · '+Math.ceil((1-tomo.prog)*T)+'s',tomo.prog];
  if(tomo.prog>=1){tomo.prog=0;apagarTomo(tomo);som.tocar('nivel');setTimeout(()=>aviso('A ilha desperta · as criaturas ficaram mais fortes',4),4200);J.ler=0;J.lidos++;J.sab++;J.essencia+=15;J.escolhas++;J.saberT=2.6;ganharHeroi(40);J.vida=maxVida();selar(hp.x,hp.z,1.8,2);aviso('Sabedoria arcana '+J.sab,4);pintar()}}
 else{J.ler=0;if(tomo)dica='<kbd>E</kbd> Segure parado para ler · '+T+'s'+(tomo.prog>.01?' ('+Math.round(tomo.prog*100)+'% lido)':'')}
 dica=dica||casas.dica(hp)||bikes.dica()||objetos.dica(hp);const chao=magia.perto();if(chao)dica='<kbd>E</kbd> Pegar '+magia.nomeDe(chao)+(ARMAS[chao.tipo]&&J.armas.length>2&&!J.armas.includes(chao.tipo)?' (larga '+ARMAS[J.arma].nome+')':'');
 if(cao){cao.atualizar(dt);dica=cao.dica()||dica}
 if(armarios){armarios.atualizar(dt);dica=armarios.dica()||dica}if(historias){historias.atualizar(dt);dica=historias.dica()||dica}if(minas){minas.atualizar(dt);dica=minas.dica()||dica}
 {const q=regiaoDe(hp.x,hp.z);if(q!==regiaoAqui){regiaoAqui=q;if(q&&J.comecou)aviso(q.nome,3)}}
 if(loja){loja.atualizar();dica=loja.dica()||dica}
 if(!vidas)vidas=criarVidas({extra:e=>typeof conj!=='undefined'&&conj&&e===J.alvo&&capturavel(e)?' · captura '+Math.round(chance(e)*100)+'%':'',heroi,selvagens,casas,camera,jogando:()=>tela==='jogo'});vidas.atualizar();
 if(mapa){mapa.atualizar(dt);dica=mapa.dica()||dica}
 if(dist(mundo.fonte,hp)<2.2)dica='<kbd>E</kbd> Beber da fonte · curar';else if(dist(mundo.atril,hp)<2.2)dica='<kbd>E</kbd> Altar do saber · melhorar magia';
 // conjuração de captura
 if(J.bike)dica=bikes.dica();
 const querConj=tecla.KeyR&&!canal&&!J.rolar&&livre&&!J.bike&&!bikes.levantando;
 if(!J.conj)J.alvo=mirar();
 if(J.alvo&&(!selvagens.includes(J.alvo)||dist(J.alvo.h.position,hp)>18||(J.conj&&!capturavel(J.alvo)))){if(J.conj&&J.alvo.tipo==='chorona'){enfurecer(J.alvo);aviso('Perto demais · ela escapou do selo',2)}J.alvo=null;J.conj=0;J.travaConj=true}
 if(querConj&&J.alvo&&capturavel(J.alvo)&&almas.length<MAX_ALMAS&&!J.travaConj&&(J.conj>0||J.mana>=CUSTO_CONJ)&&escolas.podeSelar(J.alvo)){
  if(!J.conj){J.mana-=CUSTO_CONJ;som.tocar('conjurar',.8)}J.conj+=dt;const a=J.alvo;if(a.tipo!=='chorona')enfurecer(a);canal=['Conjurando '+a.nome,J.conj/TEMPO_CONJ];
  if(J.conj>=TEMPO_CONJ){J.conj=0;J.travaConj=true;capturar(a)}}
 else{J.conj=0;if(querConj&&!J.travaConj)dica=almas.length>=MAX_ALMAS?'Grimório cheio':!J.alvo?'Mire em uma criatura':!capturavel(J.alvo)?'Ela não se deixa prender assim · afaste-se':escolas.falta(J.alvo)||'Mana insuficiente'}
 if(!querConj)J.travaConj=false;
 const conj=J.conj>0;if(conj||J.cura>0)magiaMao.intensity=conj?2.4+Math.sin(t*22)*.5:2;orbe.visible=conj;orbe.scale.setScalar(.6+J.conj+Math.sin(t*18)*.15);
 seloAlvo.visible=conj;faiscas.forEach((m,i)=>{m.visible=conj;if(!conj)return;const q=(i/30+t*1.1)%1,a=J.alvo.h.position,w=Math.sin(q*Math.PI)*.4;
  m.position.set(hp.x+(a.x-hp.x)*q+Math.sin(t*8+i*.9)*w,hp.y+1.35+(a.y-.25-hp.y)*q+Math.cos(t*9+i*1.7)*w,hp.z+(a.z-hp.z)*q+Math.sin(t*6+i*2.3)*w);m.rotation.set(t*7+i,t*5,0)});
 if(conj){const a=J.alvo.h.position,p=J.conj/TEMPO_CONJ;seloAlvo.position.set(a.x,altura(a.x,a.z)+.13,a.z);seloAlvo.rotation.y=t*(1+p*4);const r=TIPOS[J.alvo.tipo][7]*(1.7-p*.6);seloAlvo.scale.set(r,1,r)}
 // herói
 bikes.atualizar(dt,t,!!quer||J.atq>0||J.alt>0||J.rolar>0||!!J.apanhou);J.apanhou=false;canal=canal||bikes.canal();
 J.olhar=J.bike||bikes.levantando||J.rolar>0||J.ler>0||J.conj>0||J.atq>0||J.chegada>0?null:{rel:volta(yaw-heroi.rotation.y),pitch,luz:!J.apagada&&J.luz==='lanterna'};
 // passado o perigo, a arma volta para as costas (P guarda ou saca na hora)
 J.calmo=J.atq>0||J.comboT>0||J.tens>.42?0:(J.calmo||0)+dt;
 const semArma=J.modo==='magia'||J.arma==='maos',guardada=J.modo==='magia'||J.calmo>4.5,naMagia=J.modo==='magia'&&MAGIAS[J.magia].id!=='passo'&&!J.bike&&J.ler<=0;
 posar(eu,t,dt,{vy:J.vy,guardada,arma:J.arma,luzNaMao:!J.apagada,armado:!guardada&&!semArma,magiaNaMao:naMagia&&J.atq<=0,olhos:J.fpK>.5,olhar:J.olhar,giro:J.girando,re:J.recuo,agachado:J.agachado,vel:J.bike?0:vel,bike:J.bike||bikes.levantando?1:0,corre:correr?1:0,pulo:Math.min(1,J.alt*2.4),conj:J.conj,ler:Math.max(J.ler,diario&&diario.lendo>0?Math.min(1,diario.lendo*3):0),rolar:J.rolar});
 brilhar(naMagia,dt);maoEsquerda();
 // motosserra: motor ligado (som contínuo), corrente girando e tremor no corpo; mais forte ao cortar
 {const sr=eu.raiz.userData.armas&&eu.raiz.userData.armas.serra;if(sr&&J.arma==='serra'&&!guardada&&!semArma&&!J.bike&&tela==='jogo'){const forte=J.atq>0?1:0;J.serraK=(J.serraK||0)+(forte-(J.serraK||0))*Math.min(1,dt*8);const v=sr.userData.dentes||[],vel=(.9+J.serraK*3.2)*t;
   for(let i=0;i<v.length;i+=2){const base=.27+(i/2)*.043;for(let k=0;k<2;k++){const[m,d]=v[i+k],y=.27+(((base-.27)+d*vel)%.516+.516)%.516;m.position.y=y}}
   const tr=.004+J.serraK*.012;eu.arma.position.x+=Math.sin(t*95)*tr;eu.arma.position.z+=Math.cos(t*83)*tr;eu.arma.rotation.z+=Math.sin(t*71)*tr*2.2;
   if(!(J.serraSom>0)||J.serraSom<t){J.serraSom=t+.85;som.tocar(J.atq>0?'serraGira':'serraMarcha',J.atq>0?.7:.4)}}}
 if(J.bike)bikes.pose(eu,J.bike,t);else{eu.h.rotation.z=0;if(bikes.levantando)bikes.poseErguer(eu,bikes.levantando,t)}
 // as duas mãos ficam no guidão: a arma volta para a mochila
 {const a=eu.raiz.userData.armas;if(a&&a[J.arma])a[J.arma].visible=!(J.bike||bikes.levantando)}
 if(J.cura>0&&eu.rg){const q=Math.sin(J.cura/1.6*Math.PI);eu.rg.armL.sh.rotation.z+=q*1.1;eu.rg.armR.sh.rotation.z-=q*1.1;eu.rg.head.rotation.x-=q*.45;eu.eixo.position.y+=q*.14}
 if(J.bater&&1-eu.golpe/eu.dura>=IMPACTO){J.bater=false;acertar()}if(J.fila&&J.atq<=0)atacar();J.comboT=Math.max(0,J.comboT-dt);

 // perigo: quanto mais perto, mais tensão (imagem, câmera, música)
 let perigo=0;if(!naCapela(hp))for(const e of selvagens){const d=dist(e.h.position,hp);if(d>22)continue;const bravo=e.furia>0||e.estado==='ataca';perigo=Math.max(perigo,clamp((bravo?22-d:17-d)/12,0,1)*(bravo?1:.72))}
 J.correndo=correr&&vel>5;pintarFurtivo();
 const medo=sustos.atualizar(dt,naCapela(hp)||seguro||!!casas.abrigado(hp));if(medo>0)perigo=Math.max(perigo,.22+medo*.55);
 J.alvoT=(J.alvoT||0)+(perigo-(J.alvoT||0))*(1-Math.exp(-dt*(perigo>(J.alvoT||0)?.8:.6)));J.tens+=(J.alvoT-J.tens)*(1-Math.exp(-dt*1.3));som.atualizar(dt,J.tens);$('#medo').style.opacity=suave(J.tens);
 if(vel>1&&!J.rolar&&!J.alt&&!J.bike){const n=Math.floor(eu.fase/Math.PI);if(n!==J.passoF){J.passoF=n;const molhado=altura(hp.x,hp.z)<.06;som.tocar(molhado?'agua':'passo',correr?1:J.agachado?.2:.65);if(molhado)magia.onda(hp,0x6fd8d0,1.3,.9)}}
 J.tranco=Math.max(0,(J.tranco||0)-dt);
 iluminar();
 if(J.comecou){rpg.atualizar(dt,t);equip.atualizar(dt,t);compan.atualizar(dt);if(!DEMO)diario.atualizar(dt,t)}
 // selvagens
 const dt0=dt;
 const fora=almas.filter(a=>a.ent&&a.ent.surge<=0).map(a=>a.ent).concat(rede.alvos());
 for(const e of rede.convidado?[]:[...selvagens]){const dt=e.gelo>0?dt0*.45:dt0,p=e.h.position;let v=0,corre=0;fortalecer(e);arder(e,t,dt0);if(!e.fugiu&&e.chefe===undefined&&!e.alma&&e.tipo!=='fantasma'&&e.tipo!=='chorona'&&e.vida<e.max*.22&&e.furia>0){e.fugiu=true;e.desiste=3.5}if(e.surge>0){surgir(e,dt);desenhar(e,t,dt,0,0);continue}e.recarga-=dt;e.furia=Math.max(0,e.furia-dt);
  if(dist(p,hp)>60&&!rede.perto(p,40)){e.h.visible=false;continue}
  const preso=conj&&e===J.alvo;
  if(d3(p)<24&&!(e.estado==='chora'||(e.tipo==='bruxa'&&e.dePe>0))){if(e.fala===undefined)e.fala=R(.5,6);if((e.fala-=dt)<=0){e.fala=e.furia>0?R(2.5,5):R(5,12);som.voz(e.tipo,volDe(p)*(e.furia>0?1:.7),panDe(p))}}
  if(e.tonto>0){e.b.tranco=Math.max(e.b.tranco,.12);e.pendente=null;ataques.interromper(e);desenhar(e,t,dt,0,0);continue}
  if(ataques.voando(e,dt)){desenhar(e,t,dt,0,0);continue}
  if(preso){if(e.tipo!=='chorona'){encarar(e,hp,dt);e.b.tranco=Math.max(e.b.tranco,.08)}}
  else if(e.estado){[v,corre]=chorar(e,dt)}
  else if(e.desiste>0){[v,corre]=ataques.retirar(e,dt)}
  else if(e.tipo!=='fantasma'&&casas.abrigado(hp)&&(e.cerco||e.furia>0||dist(p,hp)<13)){[v,corre]=ataques.sitiar(e,casas.abrigado(hp),dt)}
  else{e.cerco=null;const raio=8.5+(e.forca||0)*.6-1.8*(scene.userData.dia||0);let alvo=null,ad=e.furia>0?22:raio;if(J.agachado&&e.furia>0&&dist(p,hp)>7)e.furia=Math.max(0,e.furia-dt*1.6);if(!seguro){const d=dist(p,hp);if(e.furia>0?d<ad:percebe(e,d,raio,dt)){ad=d;alvo='heroi'}else if(e.suspeita>.15){encarar(e,hp,dt*.35);e.destino=null}}for(const c of fora){const d=dist(p,c.h.position);if(d<ad*(c.agachado?.45:1)){ad=d;alvo=c}}
   if(alvo){if(alvo==='heroi'){if(e.furia<=0)enfurecer(e);e.visto={x:hp.x,z:hp.z};e.busca=8}if(e.reacao>0){e.reacao-=dt;encarar(e,alvo==='heroi'?hp:alvo.h.position,dt*4);v=0}else{[v,corre]=ataques.lutar(e,alvo,ad,dt);if(alvo==='heroi'&&e.grupo&&e.grupo.n>1&&ad>3&&ad<14){const k=e.flanco||(e.flanco=Math.random()<.5?-1:1),fx=hp.x-p.x,fz=hp.z-p.z;p.x+=-fz/ad*k*dt;p.z+=fx/ad*k*dt;empurrar(p,.4)}}}
   else if(e.busca>0&&e.visto&&!seguro){e.busca-=dt;ataques.ocioso(e,d3(p),dt);e.destino=null;
    // vai até onde viu ou ouviu a presa e vasculha em volta
    if(Math.hypot(p.x-e.visto.x,p.z-e.visto.z)>1.4){v=perseguir(e,{x:e.visto.x,z:e.visto.z,y:p.y},TIPOS[e.tipo][4]*.8,dt);corre=v>2.9?1:0;if(!v)e.busca-=dt*2}else e.h.rotation.y+=Math.sin(e.busca*1.7)*dt*2.6}
   else{ataques.ocioso(e,d3(p),dt);const g=e.grupo;if(g&&!e.destino&&(Math.random()<dt*.22||Math.hypot(p.x-g.x,p.z-g.z)>24))e.destino={x:g.x+R(-9,9),z:g.z+R(-9,9)}
    if(e.destino){v=andar(e,e.destino.x,e.destino.z,TIPOS[e.tipo][4]*.42,dt);if(!v||dist(p,e.destino)<.3)e.destino=null}
    e.vida=Math.min(e.max,e.vida+3*dt)}
   for(const o of selvagens){if(o===e||o.grupo!==e.grupo)continue;const dx=p.x-o.h.position.x,dz=p.z-o.h.position.z,d=Math.hypot(dx,dz);if(d<1.3&&d>.01){p.x+=dx/d*(1.3-d)*dt*4;p.z+=dz/d*(1.3-d)*dt*4}}}
  const dc=Math.hypot(p.x,p.z);if(dc<SEGURO&&dc>.01){p.x*=SEGURO/dc;p.z*=SEGURO/dc}
  desenhar(e,t,dt,v,corre);ataques.impactar(e);impacto(e)}
 ataques.atualizar(dt0);
 // almas
 let n=0;for(const a of almas){a.recarga=Math.max(0,a.recarga-dt);const e=a.ent;if(!e){a.vida=Math.min(a.max,a.vida+1.5*dt);continue}
  const p=e.h.position;let v=0,corre=0;e.recarga-=dt;e.base.rotation.y=t;
  if(e.surge>0){desenhar(e,t,dt,0,0);surgir(e,dt);n++;continue}
  let alvo=null,ad=12;for(const w of selvagens){if((conj&&w===J.alvo)||w.estado==='chora'||w.surge>0)continue;const d=dist(w.h.position,p);if((!alvo||d<ad)&&compan.alvoValido(w,e,d,dist(w.h.position,hp))){ad=d;alvo=w}}
  const fica=compan.posto(e);
  if(alvo){if(ad>(e.b.e.alcance||1.85)){if(e.b.golpe<=0){v=perseguir(e,alvo.h.position,Math.max(3.6,TIPOS[e.tipo][4]),dt);corre=v>3?1:0}}else{encarar(e,alvo.h.position,dt);if(e.recarga<=0){e.recarga=1.4;investir(e,alvo)}}}
  else if(fica){const d=Math.hypot(fica.x-p.x,fica.z-p.z);if(d>.6){v=perseguir(e,fica,Math.min(5,d*2),dt);corre=v>4?1:0}e.vida=Math.min(e.max,e.vida+2*dt)}
  else{const q=yaw+Math.PI+(n-1)*.95,x=hp.x+Math.sin(q)*2.7,z=hp.z+Math.cos(q)*2.7,d=Math.hypot(x-p.x,z-p.z);
   if(d>24||Math.abs(p.y-hp.y)>5){p.x=x;p.z=z;p.y=hp.y;selar(x,z,TIPOS[e.tipo][7],1.2)}else if(d>.7||(e.indo&&d>.25)){e.indo=true;v=perseguir(e,casas.dentro(hp)?hp:{x,z},Math.min(7.2,d*2.2),dt);corre=v>4?1:0}else{e.indo=false;encarar(e,{x:p.x+Math.sin(yaw),z:p.z+Math.cos(yaw)},dt*.3)}
   e.vida=Math.min(e.max,e.vida+2*dt)}
  n++;a.vida=e.vida;desenhar(e,t,dt,v,corre);impacto(e);
  if(e.vida<=0){a.ent=null;a.vida=a.max*.5;a.recarga=RECARGA_EXAUSTA;e.morrendo=2.2;partindo.push(e);aviso(a.nome+' voltou exausta ao grimório');pintar()}}
 if(J.comecou&&!DEMO){ameacas.atualizar(dt,t);ameacas.depois(dt);if(!(rede&&rede.convidado))obras.atualizar(dt,t)}
 // mortes e despedidas
 for(let i=partindo.length-1;i>=0;i--){const e=partindo[i];let m=0;
  if(e.morrendo!==undefined){e.morrendo-=dt;const q=1-e.morrendo/2.2;m=clamp(q/.72,0,1);if(q>.5&&!e.desfez){e.desfez=true;materializar(scene,e.b.raiz,'some',1.1,e.alma?CIANO:0xd0454c)}}
  else e.sumindo-=dt;
  posar(e.b,t,dt,{de_pe:e.dePe,morte:m});
  if((e.morrendo!==undefined&&e.morrendo<=-.1)||(e.sumindo!==undefined&&e.sumindo<=-.1)){remover(e);partindo.splice(i,1)}}
 for(let i=efeitos.length-1;i>=0;i--){const f=efeitos[i];f.t+=dt;const q=f.t/f.dura,sai=clamp((1-q)*3,0,1);
  f.m.rotation.y+=dt*.7;if(f.m.material.userData.u)f.m.material.userData.u.uTraco.value=suave(clamp(f.t/Math.min(1.1,f.dura*.55),0,1));f.m.material.opacity=Math.min(1,f.t*6)*suave(sai);f.luz.material.opacity=.5*Math.sin(clamp(q,0,1)*Math.PI);f.luz.position.y+=dt*.5;moverLuz(f.coluna,dt,q);
  if(q>=1){apagarLuz(f.coluna);scene.remove(f.m,f.luz);f.m.material.dispose();f.luz.material.dispose();efeitos.splice(i,1)}}
 rede.atualizar(dt0,t);voz.atualizar(dt0);
 for(let i=grupos.length-1;i>=0;i--){const g=grupos[i];if(g.vivos>0)continue;if(g.temporario)grupos.splice(i,1);else if((g.t-=dt)<=0&&Math.hypot(g.x-hp.x,g.z-hp.z)>30&&podeNascer(g,hp))povoar(g,true)}
 relogioIlha.atualizar(dt);scene.userData.dentro=!!casas.dentro(hp);mundo.atualizar(t,dt,hp);casas.atualizar(dt,t,hp,1-scene.userData.dia);for(const k of tomos){if(k.lido)k.k=Math.max(0,k.k-dt*.6);else{k.l.position.y=1.25+Math.sin(t*2+k.x)*.09;k.l.rotation.y=t*.8}k.runas.rotation.y=-t*.9;k.runas.position.y=1.3+Math.sin(t*1.4+k.z)*.08;const p=1+Math.sin(t*2.4+k.x)*.16;k.auras.forEach(s=>s.material.opacity=s.userData.op*p*k.k);k.s.material.opacity=.8*k.k;k.s.visible=k.k>0;k.s.rotation.y=-t*.4}

 // câmera suave, mais próxima dentro da capela
 camYaw=ang(camYaw,yaw,1-Math.exp(-dt*11));camPitch+=(pitch-camPitch)*(1-Math.exp(-dt*11));
 J.ladoK=(J.ladoK===undefined?1:J.ladoK)+((J.lado||1)-(J.ladoK===undefined?1:J.ladoK))*(1-Math.exp(-dt*5));
 const emCasa=casas.dentro(hp),dentro=naCapela(hp)||!!emCasa,rx=-Math.cos(camYaw),rz=Math.sin(camYaw),ombro=(emCasa?.85:dentro?.55:.86-J.tens*.1)*J.ladoK;
 alvoCam.lerp(new THREE.Vector3(hp.x+rx*ombro,hp.y+1.62-(J.agachado?.45:0),hp.z+rz*ombro),alvoCam.lengthSq()?1-Math.exp(-dt*(J.bike?17:9)):1);
 let quero=emCasa?3:J.bike?4.3:dentro?2.7:correr?4:J.conj?2.8:3.3-suave(J.tens)*.75;const dx=-Math.sin(camYaw)*Math.cos(camPitch),dz=-Math.cos(camYaw)*Math.cos(camPitch),n2=dx*dx+dz*dz;
 for(const o of obstaculos){if(o.baixo||o.off||(o.andar!==undefined&&o.andar!==(hp.y-o.base>1.5?1:0)))continue;const ox=o.x-alvoCam.x,oz=o.z-alvoCam.z;if(Math.abs(ox)>7||Math.abs(oz)>7)continue;const q=(ox*dx+oz*dz)/n2;if(q>.3&&q<quero+.4&&Math.hypot(ox-dx*q,oz-dz*q)<o.r+.2)quero=Math.max(emCasa?.6:1.1,q-o.r-.25)}
 cd+=(quero-cd)*(1-Math.exp(-dt*(quero<cd?22:3.5)));
 camera.position.set(alvoCam.x+dx*cd,alvoCam.y+Math.sin(camPitch)*cd,alvoCam.z+dz*cd);camera.position.y=Math.max(camera.position.y,altura(camera.position.x,camera.position.z)+.4,.35);
 // dentro das casas a câmera não atravessa parede: só sai pelo vão da porta aberta
 if(emCasa){const c=emCasa,l=casas.local(c,camera.position),mu=c.w/2-.22,mv=c.d/2-.22;const u=Math.max(-mu,Math.min(mu,l.u)),v=Math.max(-mv,Math.min(c.aberta&&Math.abs(l.u)<.55?c.d/2+1:mv,l.v));const q=c.mundo(u,v);camera.position.x=q.x;camera.position.z=q.z;const perto=2.8-Math.hypot(q.x-hp.x,q.z-hp.z);if(perto>0)camera.position.y+=perto*.6}
 // primeira pessoa: a câmera desliza até os olhos ao entrar numa casa
 const naPele=(primeira||(visaoCasa==='olhos'&&!!emCasa))&&!J.bike&&J.chegada<=0;casas.primeira=primeira||visaoCasa==='olhos';
 J.fpK=(J.fpK||0)+((naPele?1:0)-(J.fpK||0))*(1-Math.exp(-dt*7));if(J.fpK<.5)pitch=clamp(pitch,-.3,.95);
 _ver.copy(alvoCam);
 if(J.fpK>.002){const k=suave(clamp(J.fpK,0,1));heroi.updateMatrixWorld(true);eu.rg.head.getWorldPosition(_cab);
  const h=J.rolar>0?.8:clamp(_cab.y-hp.y+.1,.7,1.8);J.olhoY=J.olhoY===undefined||J.fpK<.05?h:J.olhoY+(h-J.olhoY)*(1-Math.exp(-dt*16));
  const pf=camPitch-.14;// os olhos acompanham a cabeça: no golpe o tronco avança e a câmera vai junto, sem entrar no peito
  const fx=J.rolar>0?hp.x:_cab.x,fz=J.rolar>0?hp.z:_cab.z,frente=.17+(J.atq>0?.14:0);J.olhoF=(J.olhoF===undefined?frente:J.olhoF+(frente-J.olhoF)*Math.min(1,dt*14));_olho.set(fx+Math.sin(camYaw)*J.olhoF,hp.y+J.olhoY,fz+Math.cos(camYaw)*J.olhoF);camera.position.lerp(_olho,k);
  _olho.x+=Math.sin(camYaw)*Math.cos(pf)*3;_olho.y-=Math.sin(pf)*3;_olho.z+=Math.cos(camYaw)*Math.cos(pf)*3;_ver.lerp(_olho,k)}
 eu.rg.head.visible=!(J.fpK>.55);{const n=J.fpK>.5?.05:.1;if(camera.near!==n){camera.near=n;camera.updateProjectionMatrix()}}
 camera.lookAt(_ver);{// câmera na mão: respiração do operador, passos e tremor
 const corrida=Math.min(1,vel/6.8),mao=((.8+corrida*1.6)*(J.conj?1.6:1)*(1+J.tens*1.1)+(J.tranco||0)*9)*(1-(J.fpK||0)*.65);
 camera.position.x+=(Math.sin(t*.83)*.6+Math.sin(t*2.1+1.3)*.25)*.03*mao;camera.position.y+=(Math.sin(t*1.13+.4)*.6+Math.sin(t*2.7)*.2)*.024*mao+Math.sin(eu.fase*2)*.035*corrida;
 {const giro=Math.atan2(Math.sin(camYaw-(J.yawAntes??camYaw)),Math.cos(camYaw-(J.yawAntes??camYaw)))/Math.max(dt,.001);J.yawAntes=camYaw;J.inclina=(J.inclina||0)+(Math.max(-.028,Math.min(.028,giro*.006))-(J.inclina||0))*Math.min(1,dt*6)}camera.rotateZ((Math.sin(t*.61)*.6+Math.sin(t*1.7+2)*.3)*.012*mao+Math.sin(eu.fase)*.008*corrida+J.inclina);camera.rotateX((Math.sin(t*.97+1)*.5+Math.sin(t*2.3)*.25)*.007*mao);camera.rotateY(Math.sin(t*.71+3)*.006*mao)}const fov=(J.bike?58+Math.min(9,vel):correr&&vel>5?63:58)+(J.fpK||0)*12-suave(J.tens)*9;if(Math.abs(camera.fov-fov)>.05){camera.fov+=(fov-camera.fov)*Math.min(1,dt*5);camera.updateProjectionMatrix()}

 // estes rodam a cada quadro (a câmera da cena aérea precisa de todos): ficam antes da pausa da interface
 if(conquistas)conquistas.atualizar(dt);
 if(jornada&&!(cinema&&cinema.ativo))jornada.atualizar(dt);
 if(campanha&&!(cinema&&cinema.ativo))campanha.atualizar(dt);
 if(cinema)cinema.quadro(t);
 // interface: só aparece o que importa (15 vezes por segundo basta)
 if((J.hudT=(J.hudT||0)-dt)>0&&t>1)return;J.hudT=.066;
 for(const[k,m]of[['vida',maxVida()],['mana',maxMana()],['vigor',100]]){$('#'+k).style.height=clamp(J[k]/m*100,0,100)+'%';$('#n'+k).textContent=Math.ceil(Math.max(0,J[k]));$('#'+k).closest('.rec').classList.toggle('cheia',J[k]>=m-.5)}
 const a=J.alvo;$('#alvo').classList.toggle('on',!!a);if(a){const pc=a.vida/a.max*100;$('#avida').style.width=pc+'%';const raro=RARIDADES[a.rar||0];$('#anome').textContent=a.nome+(a.rar?' · '+raro.nome:'')+(a.traco?' · '+TRACOS[a.traco][0]:'');$('#anome').style.color=a.rar?raro.css:'';$('#achance').textContent=(a.forca?'Fúria '+'✦'.repeat(Math.min(8,a.forca))+' · ':'')+(capturavel(a)?'Captura '+Math.round(chance(a)*100)+'%'+escolas.dica(a):'Não pode ser presa agora')}
 const prox=tomos.filter(k=>!k.lido).sort((x,y)=>dist(x,hp)-dist(y,hp))[0];
 const casa_=casas.dentro(hp);$('#objetivo').textContent=casa_?casa_.nome+(casa_.aberta?' · porta aberta':' · escondido'):naCidade(hp.x,hp.z)?'Pouso das Almas':dentro?'Capela · porto seguro':seguro?'Santuário':prox?'Tomo perdido · '+Math.round(dist(prox,hp))+' m':'';
 $('#canal').style.display=canal?'block':'none';if(canal){$('#ctxt').textContent=canal[0];$('#cbar').style.width=Math.min(1,canal[1])*100+'%'}
 if(dica!==htmlDica)$('#dica').innerHTML=htmlDica=dica;
 almas.forEach((x,i)=>{const r=$(`[data-r="${i}"]`);if(!r)return;const espera=x.ent?0:Math.max(x.recarga,J.geral);r.style.height=clamp(espera/(x.recarga>J.geral?RECARGA_ALMA:RECARGA_GERAL),0,1)*100+'%';$(`[data-s="${i}"]`).textContent=espera>0?Math.ceil(espera):''});
 const h=almas.filter(x=>x.ent).map(x=>`<div>${x.nome}<span><i style="width:${Math.max(0,Math.round(x.ent.vida/x.max*100))}%"></i></span></div>`).join('');if(h!==htmlConv)$('#convocados').innerHTML=htmlConv=h;
 pintarBarra(prox);
 // sem radar na tela: o lugar se descobre pelas placas e pelo mapa em papel (M)
 {const r=rankAura(J.aura||0),noite=(scene.userData.dia||0)<.5,m=haloAura.material;haloAura.visible=r>0&&!(J.fpK>.4)&&!J.bike;if(haloAura.visible){haloAura.position.set(hp.x,hp.y+1,hp.z);haloAura.scale.setScalar(1.9+r*.22+Math.sin(t*2.3)*.1);m.color.setHex(AURAS[r][2]);m.opacity=(.04+r*.028)*(noite?1.5:.55)}}
}

// barra de habilidades: arma, combo, magias e poção
let htmlBarra='',htmlDiario='';
function pintarBarra(prox){const A=ARMAS[J.arma];
 const h=`<div class="casa grande" title="${A.nome}"><div>${svg(A.ic)}<span class="combo">${[0,1,2].map(i=>`<b class="${J.comboT>0&&J.golpeN>=i?'on':''}"></b>`).join('')}</span></div><kbd>Q</kbd></div><span class="sep"></span>`+MAGIAS.map((m,i)=>`<div class="casa feitico ${i===J.magia&&(J.modo==='magia'||m.id==='passo')?'sel':''} ${magia.sabe(i)&&!magia.selada()?'':'trancada'}" title="${m.nome}" style="--cor:${m.css}"><div>${svg(m.ic)}<i data-m="${i}"></i>${magia.sabe(i)?`<small>${magia.custoDe(m)}</small>`:''}</div><kbd>${i+1}</kbd></div>`).join('')+`<span class="sep"></span><div class="casa pocao" title="Poção"><div>${svg(IC_POCAO)}<small>${J.pocoes}</small></div><kbd>H</kbd></div>`;
 if(h!==htmlBarra)$('#barra').innerHTML=htmlBarra=h;
 MAGIAS.forEach((m,i)=>{const el=$(`#barra [data-m="${i}"]`);if(el)el.style.height=clamp((J.recargas[m.id]||0)/(m.recarga*(1-J.dons.pressa*.12)),0,1)*100+'%'});
 $('#escudo').style.height=J.escudo>0&&J.escudoT>0?clamp(J.escudo/100,0,1)*100+'%':'0';
 const d=`<h3>Os tomos perdidos</h3><p>Encontre e leia os tomos da ilha</p><div class="trilho"><i style="width:${J.lidos/tomos.length*100}%"></i></div><p class="fraco">${J.lidos} de ${tomos.length}${prox?' · mais próximo a '+Math.round(dist(prox,heroi.position))+' m':''}</p>`;if(d!==htmlDiario)$('#diario').innerHTML=htmlDiario=d}

// olho-bússola: a frente é o topo; quanto mais perto do centro, mais perto do jogador
const bcv=$('#bcv'),bx=bcv.getContext('2d');
function bussola(){const W=bcv.width,C=W/2,Rm=C-34,hp=heroi.position;bx.clearRect(0,0,W,W);
 const poli=(r,n,torto)=>{bx.beginPath();for(let i=0;i<n;i++){const a=i/n*6.2832,k=r*(1+(i%2?torto:-torto));bx[i?'lineTo':'moveTo'](C+Math.sin(a)*k,C-Math.cos(a)*k)}bx.closePath()};
 poli(C-6,11,.035);bx.fillStyle='rgba(12,8,26,.82)';bx.fill();bx.lineWidth=5;bx.strokeStyle='#6b4fa8';bx.stroke();
 poli(Rm*.55,9,.05);bx.lineWidth=2;bx.strokeStyle='rgba(180,150,255,.22)';bx.stroke();
 const g=bx.createLinearGradient(0,C,0,C-Rm);g.addColorStop(0,'rgba(190,170,255,.3)');g.addColorStop(1,'rgba(190,170,255,0)');bx.fillStyle=g;bx.beginPath();bx.moveTo(C,C);bx.arc(C,C,Rm,-2.07,-1.07);bx.closePath();bx.fill();
 const ponto=(a,r)=>{const d=a-yaw;return[C-Math.sin(d)*r,C-Math.cos(d)*r]};
 bx.textAlign='center';bx.textBaseline='middle';bx.font='34px "Jolly Lodger",cursive';
 for(const[n,a]of[['N',Math.PI],['L',Math.PI/2],['S',0],['O',-Math.PI/2]]){const[x,y]=ponto(a,C-23);bx.fillStyle=n==='N'?'#ffa04a':'#b9a8e8';bx.fillText(n,x,y+2)}
 const marca=(x,z,f,cor,s,alc)=>{const d=Math.hypot(x-hp.x,z-hp.z),[p,q]=ponto(Math.atan2(x-hp.x,z-hp.z),Math.min(1,d/alc)*(Rm-8));bx.fillStyle=cor;bx.shadowColor=cor;bx.shadowBlur=10;bx.beginPath();
  if(f===0){bx.moveTo(p,q-s);bx.lineTo(p+s*.65,q);bx.lineTo(p,q+s);bx.lineTo(p-s*.65,q)}else if(f===1){bx.rect(p-3,q-s,6,s*2);bx.rect(p-s*.7,q-s*.45,s*1.4,6)}
  else{bx.moveTo(p-s*.85,q-s*.6);bx.lineTo(p+s*.85,q-s*.6);bx.lineTo(p,q+s*.85)}bx.fill();bx.shadowBlur=0};
 if(!naCapela(hp))marca(0,0,1,'#ffb45a',14,70);
 for(const q of REGIOES)marca(q.x,q.z,0,'#'+q.cor.toString(16).padStart(6,'0'),7,320);
 for(const k of tomos)if(!k.lido&&Math.hypot(k.x-hp.x,k.z-hp.z)<60)marca(k.x,k.z,0,'#8fe6ff',13,60);
 for(const g of grupos)if(g.vivos>0){const m=selvagens.find(e=>e.grupo===g);if(m&&dist(m.h.position,hp)<24)marca(m.h.position.x,m.h.position.z,2,J.alvo&&J.alvo.grupo===g?'#ff6a80':'#d02848',11,24)}
 bx.fillStyle='#fff';bx.beginPath();bx.moveTo(C,C-11);bx.lineTo(C+7,C+7);bx.lineTo(C,C+3);bx.lineTo(C-7,C+7);bx.fill()}

let giro=.3,giroV=0,arrasta=false,ultX=0;
addEventListener('pointerdown',e=>{if(tela==='criar'&&!e.target.closest('.folha')){arrasta=true;ultX=e.clientX;giroV=0}});addEventListener('pointermove',e=>{if(arrasta){const d=(e.clientX-ultX)*.012;giro+=d;giroV=d*.6;ultX=e.clientX}});addEventListener('pointerup',()=>{arrasta=false});
function menu3d(dt){t+=dt;atualizarMagias(dt);const criando=tela==='criar',largo=camP.aspect>1;base1.visible=seloP.visible=criando;
 posar(modeloP,t,dt,{});if(!arrasta)giro+=giroV,giroV*=.94;modeloP.h.rotation.y=criando?giro:Math.sin(t*.35)*.35;seloP.rotation.y=t*.18;
 for(const s of fumP){s.position.x+=dt*.2;if(s.position.x>6)s.position.x=-6}
 const x=criando&&largo?.85:0;camP.position.set(x,1.55,criando?(largo?4.4:6):5.6);camP.lookAt(x,criando?1.15:1.35,0);modeloP.h.visible=criando}
const relogio=new THREE.Clock();
let congelado=false;
function laco(){requestAnimationFrame(laco);const real=relogio.getDelta(),dt=Math.min(.05,real);if(tela==='jogo')qualidade.medir(real);if(congelado)return renderizar();
 if(tela==='jogo'||(rede.ativo&&J.comecou&&!noPalco_(tela)))atualizar(dt);else if(tela==='titulo'||tela==='criar'||tela==='herois')menu3d(dt);
 if(tela==='demo'){J.vida=72;J.mana=55;yaw=0;atualizar(dt)}
renderizar()}
function renderizar(){const noPalco=noPalco_(tela);{const s=noPalco?palco:scene,c=noPalco?camP:camera;if(pos_&&(Q.brilho||noPalco)){pos_.render(s,c,{filme:filme&&!noPalco,mov:usarDesfoque&&Q.borrao,dia:noPalco?0:scene.userData.dia,sangue:noPalco?0:scene.userData.sangue,ao:!noPalco&&Q.nome!=='Baixa',tensao:noPalco?0:J.tens,dor:noPalco?0:Math.max(0,J.dorT)*2.6})}else{renderer.setRenderTarget(null);renderer.render(s,c)}}}
let miraT=null;function marcar(){const m=$('#mira');m.classList.add('acertou');clearTimeout(miraT);miraT=setTimeout(()=>m.classList.remove('acertou'),220)}
// números de dano que sobem da criatura
function numero(e,q){const v=new THREE.Vector3(e.h.position.x,e.h.position.y+2,e.h.position.z).project(camera);if(v.z>1||tela!=='jogo')return;const n=document.createElement('b');n.className='numero';n.textContent=Math.round(q);n.style.left=((v.x+1)*50+R(-1.5,1.5))+'%';n.style.top=(1-v.y)*50+'%';$('#hud').appendChild(n);setTimeout(()=>n.remove(),900)}
const magia=criarMagia({municao:(k,q)=>{const m=rpg.estado.mat;m[k]=(m[k]||0)+q},selada:()=>diario?diario.selada():false,salvar:()=>salvar(),golpeArma:(e,q)=>equip.golpe(e,q),bebeu:()=>rpg.bebeu(),corrompido:()=>rpg.estado.corr>=1,lancou:id=>{rpg.lancou(id);escolas.usou(id)},prof:id=>escolas?escolas.poder(id):1,profCusto:id=>escolas?escolas.custo(id):1,casas,camera,marcar,provocar:enfurecer,atingir:(p,r)=>{abater(p,Math.max(1,r||1));return objetos.atingir(p,r)},scene,heroi,J,selvagens,obstaculos,tecla,ferir,matar,aviso,mirar,pintar:()=>pintar(),mago:{},eu:()=>eu,yaw:()=>yaw,pitch:()=>pitch,maxVida,maxMana});
const objetos=comSemente(2,()=>criarObjetos({scene,mundo,obstaculos,selvagens,aviso,provocar:enfurecer,onda:(o,c,r,d)=>magia.onda(o,c,r,d),
 explosao:o=>{const p=new THREE.Vector3(o.x,altura(o.x,o.z)+.7,o.z);som.tocar('explosao',volDe(p));magia.explosaoDe(p,0xff7010,30,6,1);magia.onda(p,0xff9030,3.8,.7);for(const e of[...selvagens])if(dist(p,e.h.position)<3.4){e.queima=3;ferir(e,60,{})}const dh=dist(p,heroi.position);if(dh<2.8)ferirJogador(22)},
 premio:o=>{equip.bau(o.x,o.z);ganharOuro(sortearOuro(PREMIO_OURO.bau));const r=Math.random();if(r<.6){J.pocoes=Math.min(9,J.pocoes+1+(r<.15));aviso('No baú: poção',2.5)}else{const q=15+(Math.random()*20|0);J.essencia+=q;aviso('No baú: '+q+' de essência',2.5)}magia.explosaoDe(new THREE.Vector3(o.x,altura(o.x,o.z)+.8,o.z),0xffd070,16,3,.5);pintar()}}));
bikes=comSemente(3,()=>criarBicicletas({scene,casas,heroi,J,aviso,pisavel,obstaculos,empurrar,chaoDe,volDe,panDe,particula:(...a)=>magia.particula(...a)}));
{const lancar=magia.lancar;magia.lancar=(...a)=>{if(!J.bike&&!bikes.levantando)return lancar(...a)}}
rede=criarRede({vestir:(e,r,tr)=>rpg.vestir(e,r,tr),mira:()=>yaw,invocarTomo,relogio:()=>relogioIlha,voz:()=>voz,bikes,casas,scene,heroi,J,selvagens,grupos,almas,visual,eu:()=>eu,tela:()=>tela,aviso,selar,criar,remover,desenhar,fortalecer,arder,ferir,provocar:enfurecer,ferirJogador,
 explosao:(p,cor,r)=>{const q=new THREE.Vector3(p.x+Math.sin(r)*.8,p.y+1.35,p.z+Math.cos(r)*.8);magia.explosaoDe(q,cor,16,4,.7);magia.onda(p,cor,2.4,.6)},
 partir:(e,capturado)=>{e.sumindo=1.5;partindo.push(e);if(capturado)baixa(e);materializar(scene,e.b.raiz,'some',1.5)},
 recompensa:e=>matar(e)});
sustos=criarSustos({J,heroi,selvagens});
relogioIlha=criarTempo({scene,aviso,persistir:!DEMO});
equip=criarEquip({scene,heroi,J,aviso,maxVida,salvar,pintar:()=>pintar(),magia:()=>magia,recalcular:()=>rpg&&rpg.recalcular(),materiais:()=>rpg.estado.mat,coleta:(a,b)=>rpg.coleta(a,b),registrar:a=>rpg.registrar(a),sortear:m=>rpg.sortear(m),lua:()=>rpg.lua,noite:()=>(scene.userData.dia||0)<.5,corromper:q=>rpg.corromper(q)});
rpg=criarRPG({bolsa:()=>bolsa||(bolsa=criarInventario({J,equip:()=>equip,materiais:()=>rpg.estado.mat,esquerda:()=>magia.esquerda(),beber:()=>magia.beber(),largarPocao:()=>magia.largarPocao(),mexer,salvar})),inventario,mexer,equip:()=>equip,scene,heroi,J,selvagens,grupos,partindo,casas,pisavel,criar,remover,selar,aviso,ir,esc,vidaMax,maxVida,maxMana,salvar,ferirJogador,pintar:()=>pintar(),pintarAltar,provocar:enfurecer,onda:(p,c,r,d)=>magia.onda(p,c,r,d),explodir:(p,cor)=>{magia.explosaoDe(new THREE.Vector3(p.x,p.y+1,p.z),cor,28,7,1.1);magia.onda(p,cor,3.4,.7)},relogio:()=>relogioIlha,rede:()=>rede,yaw:()=>yaw});
equip.carregar(null);rpg.carregar(null);
diario=criarDiario({scene,heroi,J,aviso,casas,obstaculos,salvar,relogio:()=>relogioIlha,maxVida,maxMana,essencia:q=>{J.essencia+=q},xp:q=>ganharHeroi(q),ponto:n=>{rpg.estado.pontos+=n},corromper:q=>rpg.corromper(q),registrar:x=>rpg.registrar(x)});diario.carregar(J.rit);
{const b=$('#orar');b.onclick=()=>{diario.orar();pintarAltar()}}
escolas=criarEscolas({J,aviso,materiais:()=>rpg.estado.mat,coleta:(a,b)=>rpg.coleta(a,b),registrar:x=>rpg.registrar(x)});escolas.carregar(J.esc);
compan=criarCompanheiros({J,heroi,aviso,almas,maxVida,materiais:()=>rpg.estado.mat,coleta:(a,b)=>rpg.coleta(a,b),corromper:q=>rpg.corromper(q),registrar:x=>rpg.registrar(x),refazer:a=>{a.max=vidaMax(a.tipo,a.nivel,a.rar|0);a.vida=a.max},pintar:()=>pintar(),salvar});compan.pintar();
loja=criarLoja({scene,heroi,J,casas,obstaculos,aviso,salvar,ir,equip:()=>equip,magia:()=>magia,materiais:()=>rpg.estado.mat,pintar:()=>pintar()});
mapa=criarMapa({cena:n=>cinema.iniciar(n),scene,heroi,J,casas,obstaculos,aviso,salvar,ir,materiais:()=>rpg.estado.mat,coleta:(a,b)=>rpg.coleta(a,b)});
ameacas=criarAmeacas({cena:id=>cinema.evento(id),reforco,ouro:ganharOuro,negociar:()=>loja.abrir(),scene,heroi,J,aviso,casas,obstaculos,selvagens,salvar,andar,enfurecer,materiais:()=>rpg.estado.mat,coleta:(a,b)=>rpg.coleta(a,b),registrar:x=>rpg.registrar(x),corromper:q=>rpg.corromper(q),sortear:q=>rpg.sortear(q),vestir:(e,r)=>rpg.vestir(e,r),surgir:(...a)=>rpg.surgir(...a),dia:()=>rpg.estado.dias,largar:(x,z,r)=>equip.largar(x,z,r),ponto:n=>{rpg.estado.pontos+=n},convidado:()=>rede&&rede.convidado,explosao:v=>{magia.explosaoDe(v,0xff6a18,22,6,1);magia.onda(v,0xffa030,2.6,.6)}});ameacas.carregar(J.am);
obras=criarObras({scene,heroi,J,aviso,casas,obstaculos,selvagens,salvar,yaw:()=>yaw,materiais:()=>rpg.estado.mat,corromper:q=>rpg.corromper(q),ferir:(e,q)=>ferir(e,q,null),explosao:(x,z,c)=>magia.explosaoDe(new THREE.Vector3(x,altura(x,z)+1,z),c,10,3,.6)});obras.carregar(J.obr);
cao=comSemente(4,()=>criarCao({scene,heroi,J,selvagens,casas,obstaculos,aviso,salvar,empurrar,chao:chaoDe,materiais:()=>rpg.estado.mat,ferir:(e,q)=>ferir(e,q,{}),selar:(x,z)=>selar(x,z,1.1,1.4,0xffd066),adotou:()=>{}}));
cinema=criarCinema({scene,camera,heroi,J,casas,mundo,salvar,soltar,nos:()=>mapa.nos,baus:()=>objetos.lista,seguro:()=>tela==='jogo'&&J.comecou&&!selvagens.some(e=>e.h&&Math.hypot(e.h.position.x-heroi.position.x,e.h.position.z-heroi.position.z)<16&&e.vida>0)});
jornada=criarJornada({scene,camera,obstaculos,heroi,J,aviso,casas,selvagens,grupos,criar,salvar});
casas.ocupado=c=>selvagens.some(e=>!e.morrendo&&casas.zonaPorta(c,e.h.position));casas.recusa=()=>aviso('Há algo na passagem da porta',2);
minas=comSemente(8,()=>criarMinas({scene,heroi,casas,obstaculos,J,aviso,salvar,selvagens,grupos,criar,reforco,equip,ouro:q=>ganharOuro(q),mostrar:(a,b)=>historias.mostrar(a,b),sitio:(a,b,c)=>mundo.sitio(a,b,c),encaixar:()=>{alvoCam.set(0,0,0)}}));
armarios=comSemente(6,()=>criarArmarios({scene,heroi,casas,obstaculos,J,aviso,salvar,municao:(k,q)=>{const m=rpg.estado.mat;m[k]=(m[k]||0)+q},coleta:(a,b)=>rpg.coleta(a,b)}));
historias=comSemente(7,()=>criarHistorias({scene,heroi,casas,obstaculos,J,salvar,aviso,recompensa:n=>{J.essencia=(J.essencia||0)+n;rpg.coleta('+'+n+' essência','#c8a0ff')}}));
campanha=criarCampanha({camera,heroi,J,aviso,casas,salvar,ouro:q=>ganharOuro(q),estado:()=>({abates:J.abates|0,chefes:ameacas?ameacas.chefes:0,lidos:J.lidos|0,almas:almas.length,dias:rpg.estado.dias,mat:rpg.estado.mat,orou:diario.estado.orou}),orou:()=>diario.estado.orou,cena:id=>cinema.evento(id),abrirPonte:()=>mapa.abrirPonte()});
const haloAura=aura(scene,0,0,0,2,0x8aa0ff,0);haloAura.visible=false;
conquistas=criarConquistas({J,almas,salvar,dias:()=>rpg.estado.dias});
$('#ritualChefe').onclick=()=>{if(ameacas.invocarChefe())ir('jogo')};
// fundação de pedra onde o terreno fica abaixo do piso: nenhuma casa fica no ar
let fundacoes=0;{const mat=new THREE.MeshStandardMaterial({color:0x3c3644,flatShading:true,roughness:1});
 for(const c of casas.lista){const a=c.mundo(-c.w/2,0),b=c.mundo(c.w/2,0),f=c.mundo(0,-c.d/2),g=c.mundo(0,c.d/2),w=Math.hypot(b.x-a.x,b.z-a.z),d=Math.hypot(g.x-f.x,g.z-f.z);let baixo=c.y;
  for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){if(i%8&&j%8)continue;const p=c.mundo(c.w*(i/8-.5),c.d*(j/8-.5));baixo=Math.min(baixo,altura(p.x,p.z))}
  if(c.y-baixo<.06)continue;const h=c.y-baixo+.35,m=new THREE.Mesh(new THREE.BoxGeometry(w*.985,h,d*.985),mat);m.position.set((a.x+b.x)/2,c.y-.03-h/2,(a.z+b.z)/2);m.rotation.y=Math.atan2(-(b.z-a.z),b.x-a.x);m.receiveShadow=true;scene.add(m);fundacoes++}}
voz=criarVoz({heroi,casas,panDe,aviso,rede:()=>rede,canal:()=>rede.canal});
const ataques=criarAtaques({casas,perseguir,scene,heroi,J,selvagens,magia,aviso,aplicar,andar,encarar,investir,volDe,panDe,pisavel,yaw:()=>yaw,outros:()=>rede.alvos().concat(almas.filter(a=>a.ent&&a.ent.surge<=0).map(a=>a.ent)),});casas.ligar(magia);
let Q=QUALIDADES.media;
const qualidade=controleQualidade((q,fator)=>{Q=q;scene.userData.q=q;renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,q.dmin||0),q.dpr)*q.escala*fator);resize();magia.poucasLuzes(q.luzes);casas.poucas(q.luzes);mundo.lua.castShadow=q.sombra;magiaMao.visible=q.nome!=='Baixa';for(const e of selvagens)e.sombra=null;pintarQualidade()});
function pintarQualidade(){const el=$('#qualidade');if(!el||!qualidade)return;el.innerHTML=[['auto','Automática'],...Object.entries(QUALIDADES).map(([k,v])=>[k,v.nome])].map(([k,n])=>`<button class="botao ${qualidade.escolha===k?'on':''}" data-q="${k}">${n}</button>`).join('')}
usarUI(guardar.ler('disgraca.ui',null));
pintar();ir('titulo');atualizar(0);laco();
// modo de apresentação usado pelo Estúdio
if(DEMO){addEventListener('message',e=>{if(e.data&&e.data.ui)usarUI(e.data.ui)});
 if(DEMO!=='titulo'){if(DEMO==='criar')abrirCriar();else{carregar({sab:3,essencia:140,almas:[{tipo:'mumia',nome:'Múmia',nivel:4,xp:60,vida:90},{tipo:'lobisomem',nome:'Lobisomem',nivel:2,xp:20,vida:100},{tipo:'bruxa',nome:'Bruxa',nivel:1,xp:5,vida:65}]});comecar();J.comecou=false;
  const z=selvagens.find(e=>e.tipo==='zumbi');heroi.position.set(18,0,3);yaw=0;z.h.position.set(18,0,10);for(let i=0;i<50;i++){J.vida=72;atualizar(.05)}convocar(0);for(let i=0;i<40;i++){J.vida=72;J.mana=55;atualizar(.05)}
  if(DEMO==='livro'){ir('livro');pintar()}else if(DEMO==='altar'){pintarAltar();ir('altar')}else if(DEMO==='pausa')ir('pausa');else{ir('titulo');$('#titulo').hidden=true;$('#hud').hidden=false;tela='demo'}}}}

qualidade.vai();pintarQualidade();usarFilme(guardar.ler('disgraca.filme',false)===true);$('#filtro').onclick=()=>usarFilme(!filme);
$('#qualidade').onclick=ev=>{const b=ev.target.closest('[data-q]');if(b){qualidade.definir(b.dataset.q);pintarQualidade()}};
window.jogo={get armarios(){return armarios},get historias(){return historias},get minas(){return minas},dormirTudo,get campanha(){return campanha},get jornada(){return jornada},acordarTudo(){for(const g of grupos)if(g.dorme){g.dorme=false;povoar(g)}},get cao(){return cao},get conquistas(){return conquistas},forcaAgora,get cinema(){return cinema},andar,fortalecer,get vidas(){return vidas},get bolsa(){return bolsa},get mapa(){return mapa},selar,grupos,get loja(){return loja},criar,matar,tomos,obstaculos,get fundacoes(){return fundacoes},get obras(){return obras},get ameacas(){return ameacas},get compan(){return compan},get escolas(){return escolas},get chance(){return chance},get diario(){return diario},get equip(){return equip},get rpg(){return rpg},salvar,receberHerois,trocarHerois,continuar,aviso,abrirSaber,escolherDom,agachar,invocarTomo,get yaw(){return yaw},casas,fauna:mundo.fauna,abater,bikes,get relogio(){return relogioIlha},get voz(){return voz},ataques,get sustos(){return sustos},pular,eixo,virar,alternarLampiao,abrirLivro:()=>{ir('livro');pintar()},get rede(){return rede},objetos,qualidade:v=>qualidade.definir(v),congelar:()=>congelado=true,renderizar,atacar,magia,trocarLuz,herois,entrar,alternarLampiao,administrar,salvar,carregar,partindo,J,almas,selvagens,grupos,tomos,heroi,tecla,visual,atualizar,menu3d,ir,comecar,pintarCriar,vestir,convocar,capturar,atacar,rolar,interagir,renderer,scene,camera,palco,camP,olhar:v=>yaw=v,eu:()=>eu};
})();
