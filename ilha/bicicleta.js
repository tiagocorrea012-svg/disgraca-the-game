'use strict';
// Bicicletas: pegar, pedalar (cansa depois de um tempo), buzinar, largar no chão e levantar de novo.
// Estados: apoiada (no descanso) · montada · caindo · caida · levantando · remota (com outro jogador).
const BIKE={vel:9.4,velCansado:4.2,folego:10,descanso:7,levantar:3,deitada:1.45,roda:.35};
// moto custom: bem mais rápida, sem fôlego; faz barulho e continua derrubável
const MOTO={vel:16.5,acel:8,freio:19,rola:3.4};
const _ka=new THREE.Vector3(),_kb=new THREE.Vector3(),_kc=new THREE.Vector3(),_kd=new THREE.Vector3(),_ku=new THREE.Vector3(),_kq=new THREE.Quaternion(),_kp=new THREE.Quaternion();
// braço ou perna de duas partes alcançando um ponto do mundo; o joelho ou cotovelo dobra para o lado de "polo"
function alcancar(a,b,c,alvo,polo){const pai=a.parent;pai.updateWorldMatrix(true,false);
 const t=pai.worldToLocal(_ku.copy(alvo)).sub(a.position),l1=b.position.length(),l2=c.position.length(),d=Math.max(Math.abs(l1-l2)+.01,Math.min(l1+l2-.004,t.length())),u=t.normalize();
 pai.getWorldQuaternion(_kq).invert();const p=_kb.copy(polo).applyQuaternion(_kq);p.addScaledVector(u,-p.dot(u)).normalize();
 const co=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))),meio=_kc.copy(u).multiplyScalar(l1*co).addScaledVector(p,l1*Math.sqrt(1-co*co));
 a.quaternion.setFromUnitVectors(_kd.copy(b.position).normalize(),_ka.copy(meio).normalize());
 const resto=_kb.copy(u).multiplyScalar(d).sub(meio).applyQuaternion(_kp.copy(a.quaternion).invert()).normalize();b.quaternion.setFromUnitVectors(_kd.copy(c.position).normalize(),resto);a.updateWorldMatrix(false,true)}

// um ponto plano e livre, longe da cidade, das regiões e de outros veículos (mesma semente = mesmo lugar para todos)
const VEICULOS_PONTOS=[];
function pontoLivre(rmin,rmax,obst){for(let k=0;k<400;k++){const a=Math.random()*6.2832,r=rmin+Math.random()*(rmax-rmin),x=Math.cos(a)*r,z=Math.sin(a)*r;
  const y=altura(x,z);if(y<.9||Math.abs(altura(x+1.6,z)-y)>.35||Math.abs(altura(x-1.6,z)-y)>.35||Math.abs(altura(x,z+1.6)-y)>.35||Math.abs(altura(x,z-1.6)-y)>.35)continue;
  if(Math.hypot(x,z+55)<70||REGIOES.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+16)||VEICULOS_PONTOS.some(q=>Math.hypot(q[0]-x,q[1]-z)<75)||(obst||[]).some(o=>!o.off&&Math.hypot(o.x-x,o.z-z)<(o.r||0)+3.2))continue;
  VEICULOS_PONTOS.push([x,z]);return[x,z,Math.random()*6.2832]}return null}
function criarBicicletas(ctx_){const{scene,casas,heroi,J,aviso,pisavel,empurrar,chaoDe,particula,volDe,panDe}=ctx_;
 const lista=[],hp=heroi.position;let montada=null,levantando=null,ultima=null,seq=0,cansaco=0,cansado=0,ofego=0,buzinaT=0;
 function roda(pai,z){const r=G(pai,0,BIKE.roda,z),gira=G(r);
  peca(gira,new THREE.TorusGeometry(BIKE.roda-.035,.038,6,18),F(0x16121c)).rotation.y=Math.PI/2;peca(gira,new THREE.TorusGeometry(BIKE.roda-.08,.012,4,18),F(0xb8bccc)).rotation.y=Math.PI/2;
  for(let i=0;i<5;i++)caixa(gira,.008,(BIKE.roda-.07)*2,.008,0xc8ccd8).rotation.x=i*Math.PI/5;
  girar(tubo(gira,.035,.035,.1,7,0x6a6e80),0,0,1.5708);peca(gira,new THREE.BoxGeometry(.03,.07,.035),E(0xffa020,.8),0,.18,0);return gira}
 function nova(x,z,ry,cor){const g=G(scene,x,0,z),tip=G(g);g.rotation.y=ry;
  const v=(a,b,r=.025,c=cor)=>vara(tip,a,b,r,r,c,6),banco=[0,.86,-.24],pe=[0,.38,-.06],frente=[0,.92,.36],tras=[0,BIKE.roda,-.57];
  v(pe,[0,.82,-.22],.028);v(pe,[0,.82,.34],.032);v([0,.8,-.21],[0,.9,.35],.028);v(tras,pe,.018);v(tras,[0,.78,-.21],.018);v([0,.78,.35],frente,.038);
  caixa(tip,.13,.05,.27,0x2a1a18,0,banco[1],banco[2]);v([0,.8,-.21],[0,.86,-.23],.016,0x8a8e9e);
  // bagageiro, para-lama e refletor
  caixa(tip,.2,.025,.32,0x34343e,0,.76,-.55);v([0,.76,-.62],tras,.012,0x34343e);peca(tip,new THREE.BoxGeometry(.07,.05,.025),E(0xff2a20,1.2),0,.74,-.72);
  const rt=roda(tip,-.57);
  // garfo, guidão, cestinha e farol viram juntos
  const dir=G(tip,0,0,.4),rf=roda(dir,.17);vara(dir,[0,.93,-.05],[0,BIKE.roda,.17],.022,.022,cor,6);vara(dir,[0,.9,-.04],[0,1.06,-.07],.018,.018,0x8a8e9e,5);
  const guidao=G(dir,0,1.06,-.07);girar(tubo(guidao,.016,.016,.54,6,0x8a8e9e),0,0,1.5708);for(const s of[-1,1])girar(tubo(guidao,.027,.027,.13,6,0x1a1620,s*.25,0,0),0,0,1.5708);
  bola(guidao,.045,0xd8c060,-.13,.045,0);caixa(dir,.26,.16,.19,0x6a4a30,0,.92,.17);caixa(dir,.22,.02,.15,0x2a1a12,0,1,.17);
  peca(dir,new THREE.CylinderGeometry(.05,.035,.08,8),E(0xffe0a0,1.3),0,.8,.17).rotation.x=1.5708;
  // pedivela e pedais
  const coroa=G(tip,pe[0],pe[1],pe[2]);peca(coroa,new THREE.TorusGeometry(.085,.015,4,12),F(0x6a6e80)).rotation.y=1.5708;const pedais=[];
  for(const s of[-1,1]){const braco=G(coroa);braco.rotation.x=s>0?Math.PI:0;caixa(braco,.022,.15,.03,0x8a8e9e,s*.085,.075,0);const p=G(braco,s*.14,.15,0);caixa(p,.11,.03,.075,0x1a1620);pedais.push([p,braco])}
  const descanso=vara(tip,[.02,.34,-.2],[.2,.02,-.26],.012,.012,0x34343e,4),chao=casas.piso(x,z,altura(x,z)+.6);
  const b={id:lista.length,g,tip,rt,rf,dir,guidao,coroa,pedais,descanso,x,z,ry,y:chao!==null?chao:altura(x,z),estado:'apoiada',ang:.13,va:0,lado:1,vel:0,giro:Math.random()*6,pedal:Math.random()*6,virar:0,inclina:0,k:0,dono:null,bateu:false};
  lista.push(b);desenhar(b);return b}
 function desenhar(b){let by=b.y;if(b.estado!=='montada'&&b.estado!=='remota'){const sn=Math.sin(b.ry),cs=Math.cos(b.ry),deitada=b.estado==='caida'||b.estado==='caindo';for(const f of[-.9,0,.9])for(const l of deitada?[-.55,0,.55]:[0]){const px=b.x+sn*f+cs*l,pz=b.z+cs*f-sn*l;by=Math.max(by,solo(px,pz,b.y)+(deitada?.05:0))}}b.g.position.set(b.x,by,b.z);b.g.rotation.y=b.ry;b.tip.rotation.z=b.estado==='montada'||b.estado==='remota'?b.inclina:b.ang*b.lado;
  b.rt.rotation.x=b.rf.rotation.x=b.giro;b.dir.rotation.y=b.virar;b.coroa.rotation.x=b.pedal;for(const[p,braco]of b.pedais)p.rotation.x=-(b.pedal+braco.rotation.x);b.descanso.visible=b.estado==='apoiada'}
 const solo=(x,z,y)=>{const c=chaoDe(x,z,y);return Math.max(c,-.5)};
 // ---------- onde há bicicletas ----------
 // (as motos entram depois, no fim da lista: o número de cada uma precisa ser o mesmo nos dois computadores)
 const CORES=[0xc03a30,0x2a8a8a,0x8a48b0,0xc89028,0x4a8a3a,0x3a5ab8];
 for(const[rmin,rmax]of[[85,150],[150,230]]){const q=pontoLivre(rmin,rmax,ctx_.obstaculos);if(q)nova(q[0],q[1],q[2],CORES[lista.length%6])}
 // ---------- a moto: mesma física de queda e rede da bicicleta ----------
 const farol=new THREE.SpotLight(0xffe6b8,0,26,.52,.55,1.2);scene.add(farol,farol.target);
 function novaMoto(x,z,ry,cor){const g=G(scene,x,0,z),tip=G(g);g.rotation.y=ry;const CR=0xc4c8d6,PR=0x17141c,CO=0x4a2c1e,cil_=(p,r1,r2,h,s,c,x,y,z)=>tubo(p,r1,r2,h,s,c,x,y,z),v=(p,a,b,r,c)=>vara(p,a,b,r,r,c,7);
  const roda_=(p,y,z)=>{const r=G(p,0,y,z),gira=G(r);peca(gira,new THREE.TorusGeometry(.268,.087,8,18),F(PR)).rotation.y=1.5708;peca(gira,new THREE.TorusGeometry(.19,.016,5,18),F(CR)).rotation.y=1.5708;for(let i=0;i<7;i++)caixa(gira,.014,.38,.02,CR,0,0,0).rotation.x=i*Math.PI/7;girar(cil_(gira,.065,.065,.17,8,0x6a6e80,0,0,0),0,0,1.5708);return gira};
  const paralama=(p,y,z,arco,ini)=>{const m=peca(p,new THREE.TorusGeometry(.405,.052,4,14,arco),F(cor));m.position.set(0,y,z);m.rotation.set(0,-1.5708,0);m.rotateZ(ini);m.scale.z=2.1;return m};
  const rt=roda_(tip,.355,-.64);paralama(tip,.355,-.64,2.1,.75);
  // quadro, tanque em gota, banco baixo e encosto
  v(tip,[0,.62,.36],[0,.3,.2],.035,PR);v(tip,[0,.66,.34],[0,.6,-.3],.04,PR);v(tip,[0,.3,.2],[0,.3,-.2],.035,PR);for(const s of[-.12,.12]){v(tip,[s,.3,-.18],[s,.355,-.64],.028,PR);v(tip,[s,.62,-.28],[s,.36,-.63],.024,CR)}
  const tq=bola(tip,.19,cor,0,.735,.13,1);tq.scale.set(.92,.72,1.75);caixa(tip,.045,.012,.46,CR,0,.874,.13);cil_(tip,.038,.045,.04,8,CR,0,.882,.2);
  caixa(tip,.27,.085,.36,PR,0,.665,-.22);caixa(tip,.22,.1,.14,PR,0,.74,-.43).rotation.x=-.25;caixa(tip,.17,.07,.2,CO,0,.72,-.62);v(tip,[0,.7,-.46],[0,1.0,-.55],.016,CR);caixa(tip,.19,.13,.05,PR,0,1.0,-.56);
  // motor em V com aletas, filtro de ar e dois escapamentos
  caixa(tip,.23,.19,.36,0x2b2832,0,.36,.0);girar(cil_(tip,.12,.12,.27,12,0x6a6e80,0,.35,-.05),0,0,1.5708);
  for(const s of[-1,1]){const c=G(tip,0,.43,s*.08);c.rotation.x=s*.46;cil_(c,.062,.068,.22,9,0x34303c,0,.1,0);for(let i=0;i<5;i++)cil_(c,.095,.095,.012,10,0x8c90a0,0,.04+i*.038,0);cil_(c,.075,.065,.045,9,CR,0,.235,0)}
  girar(cil_(tip,.088,.088,.07,12,CR,.17,.47,.01),0,0,1.5708);for(const[y,z2]of[[.3,.17],[.21,.07]]){v(tip,[.14,.45,z2],[.17,y,z2-.14],.027,CR);v(tip,[.17,y,z2-.14],[.19,y+.015,-.86],.04,CR);girar(cil_(tip,.046,.046,.08,9,PR,.19,y+.016,-.89),1.5708,0,0)}
  // alforjes de couro, lanterna traseira, placa em branco e pedaleiras
  for(const s of[-1,1]){caixa(tip,.11,.24,.33,CO,s*.23,.5,-.64);caixa(tip,.12,.07,.35,0x38200f,s*.232,.625,-.64);caixa(tip,.02,.07,.03,0xc8a050,s*.292,.57,-.58);v(tip,[0,.3,.22],[s*.22,.3,.25],.016,CR);girar(cil_(tip,.026,.026,.11,8,PR,s*.23,.3,.25),0,0,1.5708)}
  peca(tip,new THREE.BoxGeometry(.09,.055,.035),E(0xff2a20,1.8),0,.7,-1.04);caixa(tip,.16,.09,.012,0xd8d4c8,0,.6,-1.06);
  // dianteira: garfo longo, guidão alto, retrovisores e farol
  const dir=G(tip,0,0,.44),rf=roda_(dir,.355,.35);paralama(dir,.355,.35,1.7,.55);
  for(const s of[-.1,.1]){v(dir,[s,.93,-.04],[s,.355,.35],.027,CR);v(dir,[s,.93,-.04],[s,.74,.09],.039,PR)}caixa(dir,.27,.05,.09,CR,0,.93,-.04);
  const guidao=G(dir,0,1.09,-.2);for(const s of[-1,1]){v(dir,[s*.08,.94,-.04],[s*.13,1.09,-.2],.018,CR);v(guidao,[s*.13,0,0],[s*.33,.01,-.04],.017,CR);girar(cil_(guidao,.027,.027,.12,7,PR,s*.35,.012,-.046),0,0,1.5708);v(guidao,[s*.24,.005,-.01],[s*.3,.13,.03],.008,CR);girar(cil_(guidao,.045,.045,.018,10,CR,s*.3,.14,.03),1.5708,0,0)}girar(cil_(guidao,.017,.017,.28,6,CR,0,0,0),0,0,1.5708);
  girar(cil_(dir,.1,.07,.14,12,cor,0,.8,.16),1.5708,0,0);peca(dir,new THREE.CylinderGeometry(.082,.082,.025,12),E(0xffe6b0,2),0,.8,.236).rotation.x=1.5708;const brilho=aura(dir,0,.8,.3,.75,0xffd890,0);
  const coroa=G(tip);const descanso=vara(tip,[-.12,.3,-.05],[-.3,.02,-.12],.016,.016,0x34343e,4),chao=casas.piso(x,z,altura(x,z)+.6);
  const b={id:lista.length,moto:true,ronco:0,brilho,g,tip,rt,rf,dir,guidao,coroa,pedais:[],descanso,x,z,ry,y:chao!==null?chao:altura(x,z),estado:'apoiada',ang:.13,va:0,lado:1,vel:0,giro:0,pedal:0,virar:0,inclina:0,k:0,dono:null,bateu:false};
  lista.push(b);desenhar(b);return b}
 // o farol da cena segue a moto que estiver rodando mais perto
 function iluminar(){let m=null,md=40;for(const b of lista)if(b.moto&&(b.estado==='montada'||b.estado==='remota')){const d=Math.hypot(b.x-hp.x,b.z-hp.z);if(d<md){md=d;m=b}}
  for(const b of lista)if(b.moto)b.brilho.material.opacity=b.estado==='montada'||b.estado==='remota'?.55:0;
  farol.intensity=m?2.4:0;if(!m)return;const sx=Math.sin(m.ry),sz=Math.cos(m.ry);farol.position.set(m.x+sx*.9,m.y+.95,m.z+sz*.9);farol.target.position.set(m.x+sx*9,m.y+.2,m.z+sz*9)}
 // ---------- ações ----------
 for(const[rmin,rmax,cor]of[[90,160,0x8a1822],[160,235,0x232029]]){const q=pontoLivre(rmin,rmax,ctx_.obstaculos);if(q)novaMoto(q[0],q[1],q[2],cor)}
 const perto=p=>{let m=null,md=1.7;for(const b of lista){if(b.estado==='montada'||b.estado==='remota'||b.estado==='levantando')continue;const d=Math.hypot(b.x-p.x,b.z-p.z);if(d<md&&Math.abs(b.y-p.y)<1.6){md=d;m=b}}return m};
 function montar(b){montada=ultima=b;J.bike=b;seq++;b.estado='montada';b.vel=0;b.virar=0;b.inclina=0;hp.x=b.x;hp.z=b.z;heroi.rotation.y=b.ry;J.vel.set(0,0);J.rolar=J.alt=J.vy=J.conj=J.ler=0;J.bater=J.fila=false;J.apagadaK=Math.min(J.apagadaK,1);som.tocar(b.moto?'motorliga':'montar',.8)}
 // larga a bicicleta: ela tomba, quica e fica no chão; o herói sai pelo outro lado
 function derrubar(forte){const b=montada;if(!b)return;montada=null;J.bike=null;seq++;b.estado='caindo';b.lado=b.inclina>.04?1:b.inclina<-.04?-1:1;b.ang=Math.abs(b.inclina);b.va=forte?3.4:1.1;b.bateu=false;b.vel*=forte?.7:.45;
  // ela cai para um lado, ele sai pelo outro
  const x=hp.x+Math.cos(b.ry)*b.lado*.75,z=hp.z-Math.sin(b.ry)*b.lado*.75;if(pisavel(x,z)){hp.x=x;hp.z=z;empurrar(hp,.35)}J.vel.set(0,0);if(eu_)eu_.h.rotation.z=0}
 let eu_=null;
 function comecarLevantar(b){levantando=ultima=b;seq++;b.estado='levantando';b.k=0;J.vel.set(0,0);J.alt=J.vy=J.rolar=0;som.tocar('bikeergue',.9)}
 function cancelar(){const b=levantando;if(!b)return;levantando=null;seq++;b.estado='caindo';b.va=.6;b.bateu=false}
 function usar(){if(montada){derrubar(false);return true}if(levantando)return true;const b=perto(hp);if(!b)return false;
  if(b.estado==='apoiada')montar(b);else comecarLevantar(b);return true}
 function dica(){if(montada)return'<kbd>E</kbd> Descer da '+nomeDe(montada)+' · <kbd>B</kbd> buzina';if(levantando)return'';const b=perto(hp);return!b?'':'<kbd>E</kbd> '+(b.estado==='apoiada'?'Pegar a ':'Levantar a ')+nomeDe(b)}
 const nomeDe=b=>b.moto?'moto':'bicicleta';
 function buzinar(){if(!montada||buzinaT>0)return false;buzinaT=.4;som.tocar('buzina',1);return true}
 // ---------- pedalada: o herói vai junto ----------
 function guiar(dt,mx,mz){const b=montada;if(!b)return 0;const quer=mx||mz,moto=b.moto;let diff=0,taxa=0,max=moto?MOTO.vel:cansado>0?BIKE.velCansado:BIKE.vel;
  if(J.lento>0)max*=.6;if(altura(hp.x,hp.z)<0&&casas.piso(hp.x,hp.z,hp.y)===null)max*=.45;
  if(quer){const alvo=Math.atan2(mx,mz);diff=Math.atan2(Math.sin(alvo-b.ry),Math.cos(alvo-b.ry));
   if(Math.abs(diff)>2.35&&b.vel>2.2){b.vel=Math.max(0,b.vel-(moto?MOTO.freio:15)*dt);diff=0}// puxar para trás freia
   else{const lim=moto?(b.vel>9?1.65:3.2):b.vel>4?2.5:4.2;taxa=Math.max(-lim,Math.min(lim,diff*4.5));b.ry+=taxa*dt;const m=max*Math.max(.3,Math.cos(diff*.55));b.vel+=b.vel<m?Math.min(m-b.vel,(moto?MOTO.acel:cansado>0?3:6.2)*dt):Math.max(m-b.vel,-(moto?11:7)*dt)}}
  else b.vel=Math.max(0,b.vel-(moto?MOTO.rola:2.6)*dt);
  const passo=b.vel*dt,ax=hp.x,az=hp.z,nx=ax+Math.sin(b.ry)*passo,nz=az+Math.cos(b.ry)*passo;
  if(pisavel(nx,nz)&&!casas.dentro({x:nx,z:nz})){hp.x=nx;hp.z=nz}else b.vel*=.2;empurrar(hp,.55);
  const andou=Math.hypot(hp.x-ax,hp.z-az);if(passo>.01&&andou<passo*.4&&b.vel>3.5){som.tocar('madeira',.9);J.tranco=.18;b.vel*=.3}
  b.x=hp.x;b.z=hp.z;b.y=solo(hp.x,hp.z,b.y);heroi.rotation.y=b.ry;
  b.giro+=andou/BIKE.roda;b.virar+=(Math.max(-.55,Math.min(.55,diff*.8))-b.virar)*Math.min(1,dt*9);b.inclina+=(Math.max(-.3,Math.min(.3,-taxa*b.vel*.022))-b.inclina)*Math.min(1,dt*7);
  if(moto){if((b.ronco-=dt)<=0){b.ronco=Math.max(.075,.21-b.vel*.0085);som.tocar('motor',.3+b.vel*.022)}}
  else if(quer&&b.vel>.2){const antes=b.pedal;b.pedal+=andou/BIKE.roda*.55+dt*.6;if(Math.floor(b.pedal/Math.PI)!==Math.floor(antes/Math.PI))som.tocar('corrente',.35+b.vel*.04)}
  // fôlego: dez segundos em velocidade normal e as pernas pesam por sete
  if(moto){}else if(cansado<=0){if(quer&&b.vel>6){cansaco+=J.adm?0:dt;if(cansaco>=BIKE.folego){cansado=BIKE.descanso;ofego=0;aviso('As pernas pesam · recupere o fôlego',3)}}else if(b.vel<3)cansaco=Math.max(0,cansaco-dt*1.6)}
  return andou/Math.max(dt,1e-4)}
 // ---------- poses do sobrevivente ----------
 const _t=new THREE.Vector3(),_p=new THREE.Vector3(),_h=new THREE.Vector3(),_w=new THREE.Quaternion();
 const mundoDe=(o,x,y,z)=>o.localToWorld(_t.set(x,y,z)),direcao=(b,x,y,z)=>_p.set(x,y,z).applyQuaternion(b.g.getWorldQuaternion(_w));
 function pose(boneco_,b,t){const rg=boneco_.rg;if(!rg)return;if(b.moto)return posePilotar(boneco_,b,t);const forte=Math.min(1,b.vel/BIKE.vel),cansa=cansado>0&&b===montada?1:0;
  boneco_.h.rotation.z=b.inclina;rg.spine.rotation.x+=.42+forte*.2+cansa*(.18+Math.sin(t*7)*.06);rg.spine.rotation.z+=Math.sin(b.pedal)*.05*forte;rg.head.rotation.x-=.36+forte*.14-cansa*.25;rg.chest.rotation.y+=b.virar*.25;
  boneco_.eixo.position.set(0,.85,0);boneco_.eixo.rotation.set(0,0,0);boneco_.h.updateWorldMatrix(true,true);b.g.updateWorldMatrix(true,true);
  const sobe=Math.abs(Math.sin(b.pedal))*.022*forte;mundoDe(b.tip,0,1.0+sobe,-.22);rg.hips.getWorldPosition(_h);
  const alvo=boneco_.h.worldToLocal(_t.clone()),atual=boneco_.h.worldToLocal(_h);boneco_.eixo.position.add(alvo.sub(atual));boneco_.h.updateWorldMatrix(false,true);
  for(const[perna,s]of[[rg.legL,-1],[rg.legR,1]]){const a=b.pedal+(s>0?Math.PI:0);mundoDe(b.tip,s*.14,.38+Math.cos(a)*.15+.1,-.08+Math.sin(a)*.15);
   alcancar(perna.hp,perna.kn,perna.ft,_t,direcao(b,s*.12,.2,1));perna.kn.getWorldQuaternion(_w).invert();perna.ft.quaternion.copy(_w.multiply(b.g.getWorldQuaternion(new THREE.Quaternion())))}
  for(const[braco,s]of[[rg.armL,-1],[rg.armR,1]]){mundoDe(b.guidao,s*.24,.03,0);alcancar(braco.sh,braco.el,braco.hn,_t,direcao(b,s,-.7,-.45))}}
 // pilotando: tronco quase reto, pés à frente nas pedaleiras, mãos no guidão alto
 function posePilotar(boneco_,b,t){const rg=boneco_.rg,f=Math.min(1,b.vel/MOTO.vel),treme=Math.sin(t*47)*.006*(.3+f);
  boneco_.h.rotation.z=b.inclina;rg.spine.rotation.x+=.1+f*.28;rg.head.rotation.x-=.08+f*.24;rg.chest.rotation.y+=b.virar*.2;
  boneco_.eixo.position.set(0,.85,0);boneco_.eixo.rotation.set(0,0,0);boneco_.h.updateWorldMatrix(true,true);b.g.updateWorldMatrix(true,true);
  mundoDe(b.tip,0,.8+treme,-.24);rg.hips.getWorldPosition(_h);const alvo=boneco_.h.worldToLocal(_t.clone()),atual=boneco_.h.worldToLocal(_h);boneco_.eixo.position.add(alvo.sub(atual));boneco_.h.updateWorldMatrix(false,true);
  for(const[perna,s]of[[rg.legL,-1],[rg.legR,1]]){mundoDe(b.tip,s*.23,.37,.27);alcancar(perna.hp,perna.kn,perna.ft,_t,direcao(b,s*.35,.7,.5));perna.kn.getWorldQuaternion(_w).invert();perna.ft.quaternion.copy(_w.multiply(b.g.getWorldQuaternion(new THREE.Quaternion())))}
  for(const[braco,s]of[[rg.armL,-1],[rg.armR,1]]){mundoDe(b.guidao,s*.33,.03,-.04);alcancar(braco.sh,braco.el,braco.hn,_t,direcao(b,s,-.6,-.4))}}
 function poseErguer(boneco_,b,t){const rg=boneco_.rg;if(!rg)return;const baixo=Math.max(0,Math.min(1,b.ang/BIKE.deitada)),entra=Math.min(1,b.k/.16),c=entra*(.18+baixo*.82),forca=b.k>.18&&b.k<.74?1:0,trem=Math.sin(t*37)*.025*forca;
  rg.hips.position.y-=.5*c;for(const[p,s]of[[rg.legL,-1],[rg.legR,1]]){p.hp.rotation.x-=1.2*c+(s>0?.15*forca:-.1*forca);p.kn.rotation.x+=1.95*c;p.ft.rotation.x-=.72*c;p.hp.rotation.z+=s*.16*c}
  rg.spine.rotation.x+=.85*c+trem;rg.head.rotation.x-=.5*c-forca*.12;rg.head.rotation.z+=trem*2;rg.chest.rotation.z+=trem;
  boneco_.h.updateWorldMatrix(true,true);b.g.updateWorldMatrix(true,true);
  if(b.k<.9){const pega=Math.min(1,b.k/.16);for(const[braco,onde,x,y,z]of[[b.lado>0?rg.armL:rg.armR,b.guidao,-.24*b.lado,.03,0],[b.lado>0?rg.armR:rg.armL,b.tip,0,.88,-.28]]){const de=braco.hn.getWorldPosition(new THREE.Vector3()),ate=mundoDe(onde,x,y,z).clone();alcancar(braco.sh,braco.el,braco.hn,de.lerp(ate,pega),direcao(b,-b.lado,-.2,0))}}
  // sacode o pó e dá um pulinho antes de montar
  else{const q=(b.k-.9)/.1,pulo=Math.sin(q*Math.PI);boneco_.eixo.position.y+=pulo*.16;for(const[a,s]of[[rg.armL,-1],[rg.armR,1]]){a.sh.rotation.x-=pulo*.9;a.sh.rotation.z+=s*pulo*.4}}}
 // ---------- laço ----------
 function poeira(b,n){for(let i=0;i<n;i++){const q=Math.random()*1.4-.7;particula(new THREE.Vector3(b.x+Math.sin(b.ry)*q-Math.cos(b.ry)*b.lado*R(.3,.9),b.y+R(.05,.25),b.z+Math.cos(b.ry)*q+Math.sin(b.ry)*b.lado*R(.3,.9)),0x9a8478,R(.25,.55),R(.45,.9),new THREE.Vector3(R(-.5,.5),R(.3,.9),R(-.5,.5)))}}
 function atualizar(dt,t,mexeu){buzinaT-=dt;
  if(cansado>0){cansado-=dt;if((ofego-=dt)<=0){ofego=R(.85,1.15);som.tocar('ofego',.75)}if(cansado<=0){cansado=0;cansaco=0;aviso('Fôlego de volta',1.5)}}
  else if(!montada)cansaco=Math.max(0,cansaco-dt*2);
  if(levantando){const b=levantando;
   if(mexeu||Math.hypot(b.x-hp.x,b.z-hp.z)>2.1)cancelar();
   else{const antes=b.k;b.k=Math.min(1,b.k+dt/(J.adm?.8:BIKE.levantar));const k=b.k,s=v=>v*v*(3-2*v),cl=v=>Math.max(0,Math.min(1,v));
    // agarra, puxa aos trancos, passa do ponto e assenta
    b.ang=k<.18?BIKE.deitada:k<.74?BIKE.deitada+(.34-BIKE.deitada)*s(cl((k-.18)/.56))+Math.sin(k*38)*.075*(1-cl((k-.18)/.56)*.6):k<.88?.34-.52*s((k-.74)/.14):-.18*(1-s((k-.88)/.12))+.02;
    b.virar+=((k<.7?-.55*b.lado*(1-k):Math.sin(k*40)*.18*(1-k)*3)-b.virar)*Math.min(1,dt*8);b.giro+=dt*Math.max(0,5.5*(1-k*1.4)+(k>.74&&k<.9?4:0));b.pedal+=dt*Math.max(0,3*(1-k*1.5));
    for(const m of[.2,.42,.64])if(antes<m&&k>=m)som.tocar('bikeforca',.85);if(antes<.78&&k>=.78){som.tocar('bikepe',.9);poeira(b,5)}
    // ele se abaixa do lado do guidão e vai chegando junto conforme ela sobe
    const lonje=-b.lado*(.5+.62*Math.max(0,Math.sin(b.ang))),lx=Math.cos(b.ry)*lonje,lz=-Math.sin(b.ry)*lonje,q=Math.min(1,dt*9);hp.x+=(b.x+lx-hp.x)*q;hp.z+=(b.z+lz-hp.z)*q;heroi.rotation.y=ang(heroi.rotation.y,Math.atan2(b.x-hp.x,b.z-hp.z),dt*12);
    if(k>=1){levantando=null;b.ang=0;montar(b)}}}
  for(const b of lista){
   if(b.estado==='caindo'){b.va+=Math.sin(Math.max(.18,b.ang))*13*dt;b.ang+=b.va*dt;if(b.ang>=BIKE.deitada){b.ang=BIKE.deitada;if(!b.bateu){b.bateu=true;som.tocar('bikecai',Math.max(.25,volDe(b)));poeira(b,12)}if(b.va<.7){b.va=0;b.estado='caida';seq++}else b.va*=-.3}
    if(b.vel>.05){const nx=b.x+Math.sin(b.ry)*b.vel*dt,nz=b.z+Math.cos(b.ry)*b.vel*dt;if(pisavel(nx,nz)&&!casas.dentro({x:nx,z:nz})){b.x=nx;b.z=nz;empurrar(b,.4);b.y=solo(b.x,b.z,b.y)}b.vel*=Math.exp(-dt*4)}
    b.virar+=(-.65*b.lado-b.virar)*Math.min(1,dt*7)}
   if(b.estado==='caindo'||b.estado==='caida'){b.giro+=b.va*dt*3+(b.rodando=(b.rodando===undefined||b.estado==='caindo'&&!b.bateu?7:b.rodando*Math.exp(-dt*.9)))*dt}else b.rodando=undefined;
   if(b.estado==='remota'){const o=b.dono;if(!o||!o.vivo()){b.estado='caida';b.ang=BIKE.deitada;b.dono=null}else{const p=o.h.position,d=Math.hypot(p.x-b.x,p.z-b.z),r=o.h.rotation.y,vira=Math.atan2(Math.sin(r-b.ry),Math.cos(r-b.ry))/Math.max(dt,1e-3);b.vel=d/Math.max(dt,1e-3);b.x=p.x;b.z=p.z;b.y=p.y;b.ry=r;b.giro+=d/BIKE.roda;b.pedal+=d/BIKE.roda*.55;b.inclina+=(Math.max(-.3,Math.min(.3,-vira*b.vel*.02))-b.inclina)*Math.min(1,dt*6)}}
   const longe=Math.abs(b.x-hp.x)>48||Math.abs(b.z-hp.z)>48;b.g.visible=!longe;if(!longe)desenhar(b)}
  iluminar();hud()}
 // barra de fôlego da pedalada
 const el=document.createElement('div');el.id='pedal';el.innerHTML='<div class="rotulo"></div><div class="trilho"><i></i></div>';el.hidden=true;document.querySelector('#hud').appendChild(el);let htmlHud='';
 function hud(){const ver=!!montada&&!montada.moto||cansado>0;if(el.hidden===ver)el.hidden=!ver;if(!ver)return;el.classList.toggle('cansado',cansado>0);
  const txt=cansado>0?'Sem fôlego · '+Math.ceil(cansado)+'s':'Fôlego da pedalada';if(txt!==htmlHud)el.firstChild.textContent=htmlHud=txt;el.lastChild.firstChild.style.width=Math.round((cansado>0?1-cansado/BIKE.descanso:1-cansaco/BIKE.folego)*100)+'%'}
 // ---------- online ----------
 const r2=v=>Math.round(v*100)/100;
 const paraRede=()=>ultima&&ultima.estado!=='remota'?[ultima.id,ultima.estado==='montada'?1:ultima.estado==='apoiada'?0:2,r2(ultima.x),r2(ultima.z),r2(ultima.ry),ultima.lado,seq]:undefined;
 function daRede(m,o,vivo){const solta=()=>{if(!o.bike)return;o.bike.dono=null;if(o.bike.estado==='remota'){o.bike.estado='caindo';o.bike.ang=.2;o.bike.va=1.2;o.bike.vel=0;o.bike.bateu=false}o.bike=null;o.b.h.rotation.z=0};
  if(!Array.isArray(m)){solta();return}const[id,cod,x,z,ry,lado]=m,b=lista[id|0];if(!b||b===montada||b===levantando)return;
  if(cod===1){if(o.bike!==b){solta();o.bike=b;b.estado='remota';b.dono={h:o.h,vivo};b.inclina=0}return}
  if(o.bike===b){b.lado=lado<0?-1:1;solta()}
  if(b.estado!=='caindo'&&Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x-b.x,z-b.z)>.4){b.x=x;b.z=z;b.ry=+ry||0;b.y=solo(x,z,b.y);b.estado=cod===0?'apoiada':'caida';b.ang=cod===0?.13:BIKE.deitada;b.lado=lado<0?-1:1}}
 function reiniciar(){if(levantando)cancelar();if(montada)derrubar(false)}
 return{lista,usar,dica,perto,guiar,pose,poseErguer,atualizar,buzinar,derrubar,reiniciar,paraRede,daRede,
  vestir(b){eu_=b},get montada(){return montada},get levantando(){return levantando},get cansado(){return cansado},get cansaco(){return cansaco},
  canal(){return levantando?['Levantando a '+nomeDe(levantando)+' · '+Math.max(1,Math.ceil((1-levantando.k)*BIKE.levantar))+'s',levantando.k]:null}}}
