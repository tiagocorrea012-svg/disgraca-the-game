'use strict';
// Fauna macabra: ratos, baratas, aranhinhas, morcegos e corvos, vivendo ao redor do jogador.
// Ratos, baratas, aranhas e corvos pousados podem ser mortos: ficam caídos no chão, sobre o próprio sangue.
function criarFauna(scene){
 const material=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.8,emissive:0x0b0816,side:THREE.DoubleSide});
 // junta um bichinho feito de peças numa única geometria colorida
 function molde(f){const g=new THREE.Group();f(g);g.updateMatrixWorld(true);const l=[];g.traverse(m=>{if(m.isMesh)l.push([m,m.matrixWorld,m.material.color])});return juntarGeometrias(l)}
 function lote(geo,n,sombra){const m=new THREE.InstancedMesh(geo,material,n);m.frustumCulled=false;m.castShadow=!!sombra;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m}
 const oval=(g,r,c,x,y,z,sx=1,sy=1,sz=1,d=0)=>{const m=bola(g,r,c,x,y,z,d);m.scale.set(sx,sy,sz);return m};
 const PELE=0xb48484,PELO=0x4a3e3c;

 // ---------- moldes ----------
 const ratoCorpo=molde(g=>{oval(g,.14,PELO,0,.15,-.05,.85,.85,1.35);oval(g,.09,PELO,0,.145,.16,.85,.85,1.25);oval(g,.025,PELE,0,.14,.28);
  for(const s of[-1,1]){girar(tubo(g,.048,.048,.012,6,PELE,s*.062,.23,.14),1.3,0,s*-.35);oval(g,.012,0xe02818,s*.045,.175,.24)}});
 const ratoRabo=molde(g=>{vara(g,[0,0,0],[.02,-.07,-.17],.018,.011,PELE,4);vara(g,[.02,-.07,-.17],[-.015,-.09,-.33],.011,.004,PELE,4)});
 const ratoPatas=molde(g=>{for(const s of[-1,1])caixa(g,.035,.09,.055,PELO,s*.085,.045,0)});
 const barataGeo=molde(g=>{oval(g,.06,0x6a2c10,0,.032,-.015,.85,.38,1.5,1);oval(g,.032,0x2c1208,0,.034,.085,1,.55,.9);caixa(g,.004,.004,.14,0x2c1208,0,.055,-.02);
  for(const s of[-1,1]){vara(g,[s*.012,.04,.1],[s*.075,.075,.22],.0035,.0015,0x3a1a0a,3);for(const[z,a]of[[.05,.05],[0,0],[-.05,-.07]]){vara(g,[s*.035,.03,z],[s*.085,.045,z+a*.5],.006,.005,0x2c1208,3);vara(g,[s*.085,.045,z+a*.5],[s*.115,.002,z+a],.005,.003,0x2c1208,3)}}});
 const aranhaGeo=molde(g=>{oval(g,.075,0x181214,0,.1,-.08,.95,.85,1.15,1);oval(g,.043,0x241a1c,0,.085,.035);caixa(g,.022,.012,.07,0xc81818,0,.163,-.08);
  for(const s of[-1,1]){oval(g,.011,0xff3018,s*.016,.105,.072);vara(g,[s*.014,.07,.065],[s*.012,.025,.09],.008,.002,0x100a0a,3);for(const[z,a]of[[.06,.15],[.035,.05],[.01,-.06],[-.01,-.16]]){const j=[s*.12,.17,z+a*.55];vara(g,[s*.03,.085,z],j,.011,.008,0x181214,3);vara(g,j,[s*.205,.003,z+a],.008,.003,0x181214,3)}}});
 const morcegoCorpo=molde(g=>{oval(g,.07,0x201416,0,0,0,.8,.8,1.35);oval(g,.045,0x2a1a1c,0,.025,.1);for(const s of[-1,1]){peca(g,new THREE.ConeGeometry(.02,.07,4),F(0x2a1a1c),s*.026,.085,.1);oval(g,.009,0xff4020,s*.018,.036,.14)}});
 const asa=(c,pts)=>molde(g=>{const m=plano(g,pts,F(c));m.rotation.x=1.5708});
 const morcegoAsa=asa(0x321c1e,[[0,.06],[.18,.13],[.42,.06],[.34,0],[.31,-.08],[.23,-.02],[.17,-.1],[.09,-.03],[0,-.06]]);
 const corvoCorpo=molde(g=>{oval(g,.13,0x141014,0,.22,0,.85,.85,1.45,1);oval(g,.075,0x181318,0,.33,.15);girar(tubo(g,.003,.034,.14,5,0x4a342a,0,.315,.27),1.65);for(const s of[-1,1]){oval(g,.012,0xffb020,s*.055,.35,.18);vara(g,[s*.045,.14,0],[s*.055,.004,.02],.012,.009,0x5a4030,4);for(const a of[-.04,0,.04])vara(g,[s*.055,.008,.02],[s*.055+a,.004,.085],.007,.003,0x5a4030,3)}
  const r=plano(g,[[-.04,0],[.04,0],[.09,-.24],[0,-.2],[-.09,-.24]],F(0x181218),0,.21,-.15);r.rotation.x=1.45});
 const corvoAsa=asa(0x1c151c,[[0,.1],[.2,.12],[.5,.03],[.38,0],[.43,-.07],[.28,-.05],[.28,-.13],[.15,-.08],[0,-.11]]);

 // ---------- bandos ----------
 const N={rato:18,barata:30,aranha:20,morcego:30,corvo:18};
 const I={rato:lote(ratoCorpo,N.rato,true),rabo:lote(ratoRabo,N.rato),patas:lote(ratoPatas,N.rato*2),barata:lote(barataGeo,N.barata),aranha:lote(aranhaGeo,N.aranha,true),
  morcego:lote(morcegoCorpo,N.morcego),asaM:lote(morcegoAsa,N.morcego*2),corvo:lote(corvoCorpo,N.corvo,true),asaC:lote(corvoAsa,N.corvo*2)};
 // poças: uma por bicho que pode morrer
 const nSangue=N.rato+N.barata+N.aranha+N.corvo,geoSangue=new THREE.CircleGeometry(1,11);
 {const q=geoSangue.attributes.position;for(let i=1;i<q.count-1;i++){const k=R(.6,1.35);q.setXY(i,q.getX(i)*k,q.getY(i)*k)}q.setXY(q.count-1,q.getX(1),q.getY(1));geoSangue.rotateX(-Math.PI/2)}
 const sangue=new THREE.InstancedMesh(geoSangue,new THREE.MeshStandardMaterial({color:0x6a0810,emissive:0x1c0204,roughness:.25,metalness:.1,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),nSangue);sangue.frustumCulled=false;sangue.receiveShadow=true;scene.add(sangue);
 {const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<nSangue;i++)sangue.setMatrixAt(i,z)}
 const lista=n=>Array.from({length:n},()=>({x:1e4,z:1e4,y:0,a:R(0,6.3),v:0,t:R(0,2),f:R(0,6.3),e:R(.8,1.2),novo:true,voa:0,morto:0}));
 const ratos=lista(N.rato),baratas=lista(N.barata),aranhas=lista(N.aranha),morcegos=lista(N.morcego),corvos=lista(N.corvo);
 let primeira=true,ninho=null,restam=0,calaRato=0,calaPata=0;
 const dist=(q,p)=>Math.hypot(q.x-p.x,q.z-p.z);
 const chao=(x,z)=>Math.max(0,altura(x,z));
 function lugar(p,min,max){for(let i=0;i<14;i++){const a=R(0,6.283),d=R(min,max),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(Math.hypot(x,z)>SEGURO+1&&altura(x,z)>.35)return[x,z]}const a=Math.atan2(p.x,p.z)||0;return[Math.sin(a)*(SEGURO+6),Math.cos(a)*(SEGURO+6)]}
 function nasce(q,p){q.morto=0;[q.x,q.z]=lugar(p,primeira?3:15,primeira?20:25);q.a=R(0,6.3);q.t=R(0,2);q.v=0;q.novo=false;q.voa=0}
 const som_=(nome,q,p,alcance)=>{const d=dist(q,p);if(d<alcance&&typeof som!=='undefined')som.tocar(nome,(1-d/alcance)*.8,Math.max(-1,Math.min(1,(q.x-p.x)/6)))};
 // anda em frente sem entrar na água nem no santuário
 function anda(q,dt){const x=q.x+Math.sin(q.a)*q.v*dt,z=q.z+Math.cos(q.a)*q.v*dt;if(Math.hypot(x,z)<SEGURO||altura(x,z)<.25)q.a+=2.6;else{q.x=x;q.z=z}}
 const o=new THREE.Object3D(),filho=new THREE.Object3D(),m=new THREE.Matrix4();
 o.rotation.order='YXZ';
 function base(q,y,e,inclina=0){o.position.set(q.x,y,q.z);o.rotation.set(inclina,q.a,0);o.scale.setScalar(e);o.updateMatrix()}
 function junto(lt,i,x,y,z,rx,ry,rz,sx=1){filho.position.set(x,y,z);filho.rotation.set(rx,ry,rz);filho.scale.set(sx,1,1);filho.updateMatrix();m.multiplyMatrices(o.matrix,filho.matrix);lt.setMatrixAt(i,m)}

 function atualizar(dt,t,p){dt=Math.min(dt,.05);calaRato-=dt;calaPata-=dt;
  ratos.forEach((q,i)=>{if(q.novo||dist(q,p)>(q.morto?46:28))nasce(q,p);if(q.morto){morrendo(q,dt,p);const k=queda(q);base(q,chao(q.x,q.z)+.015+k*.05*q.e,q.e*.66);o.rotation.z=k*1.5*q.lado;o.updateMatrix();I.rato.setMatrixAt(i,o.matrix);junto(I.rabo,i,0,.14,-.2,0,.25*q.lado,0);junto(I.patas,i*2,0,0,.13,-.5,0,0);junto(I.patas,i*2+1,0,0,-.11,.6,0,0);return}const d=dist(q,p);q.t-=dt;
   if(d<3.6){if(q.v<3&&calaRato<=0){som_('rato',q,p,9);calaRato=1.4}q.a=Math.atan2(q.x-p.x,q.z-p.z)+Math.sin(t*7+q.f)*.5;q.v=R(2.7,3.4);q.t=.9}
   else if(q.t<=0){q.t=R(.5,2.2);q.v=Math.random()<.4?0:R(.5,1.5);q.a+=R(-1.8,1.8)}
   anda(q,dt);const corre=Math.min(1,q.v/2),passo=t*(7+q.v*6)+q.f,y=chao(q.x,q.z);
   base(q,y+Math.abs(Math.sin(passo))*.022*corre,q.e*.66,q.v?Math.sin(passo)*.07:-Math.max(0,Math.sin(t*1.7+q.f))*.18);I.rato.setMatrixAt(i,o.matrix);
   junto(I.rabo,i,0,.14,-.2,0,Math.sin(t*(q.v?9:2.2)+q.f)*(q.v?.35:.22),0);
   junto(I.patas,i*2,0,0,.15+Math.sin(passo)*.07*corre,0,0,0);junto(I.patas,i*2+1,0,0,-.13-Math.sin(passo)*.07*corre,0,0,0)});
  // baratas andam em ninhos e disparam aos trancos
  baratas.forEach((q,i)=>{if(q.novo||dist(q,p)>(q.morto?46:24)){if(!ninho||restam<=0){const[x,z]=lugar(p,primeira?3:12,primeira?15:21);ninho={x,z};restam=5}restam--;q.x=ninho.x+R(-.8,.8);q.z=ninho.z+R(-.8,.8);q.novo=false;q.morto=0}
   if(q.morto){morrendo(q,dt,p);base(q,chao(q.x,q.z)+.03,q.e*.8);o.scale.y*=1-.72*queda(q);o.updateMatrix();I.barata.setMatrixAt(i,o.matrix);return}
   q.t-=dt;if(dist(q,p)<2.4){if(q.v<1.5&&calaPata<=0){som_('patinhas',q,p,6);calaPata=1.1}q.a=Math.atan2(q.x-p.x,q.z-p.z)+R(-.7,.7);q.v=R(2,2.8);q.t=.5}
   else if(q.t<=0){q.t=R(.15,1.1);q.v=Math.random()<.45?0:R(.35,1.3);q.a+=R(-2.2,2.2)}
   anda(q,dt);base(q,chao(q.x,q.z)+.035+(q.v?Math.abs(Math.sin(t*40+q.f))*.006:0),q.e*.8);if(q.v)o.rotation.y+=Math.sin(t*31+q.f)*.14,o.updateMatrix();I.barata.setMatrixAt(i,o.matrix)});
  aranhas.forEach((q,i)=>{if(q.novo||dist(q,p)>(q.morto?46:24))nasce(q,p);if(q.morto){morrendo(q,dt,p);const k=queda(q),e=q.e*.78;base(q,chao(q.x,q.z)+.02+k*.14*e,e);o.rotation.z=k*Math.PI;o.scale.x*=1-.3*k;o.updateMatrix();I.aranha.setMatrixAt(i,o.matrix);return}q.t-=dt;
   if(dist(q,p)<2.2){q.a=Math.atan2(q.x-p.x,q.z-p.z);q.v=2.1;q.t=.6}else if(q.t<=0){q.t=R(.4,2.6);q.v=Math.random()<.5?0:R(.3,.9);q.a+=R(-1.5,1.5)}
   anda(q,dt);base(q,chao(q.x,q.z)+.025+(q.v?Math.abs(Math.sin(t*19+q.f))*.018:0),q.e*.78,0);if(q.v)o.rotation.z=Math.sin(t*23+q.f)*.1,o.updateMatrix();I.aranha.setMatrixAt(i,o.matrix)});
  morcegos.forEach((q,i)=>{if(q.novo||dist(q,p)>30){nasce(q,p);q.y=R(2.8,5.5)}q.a+=Math.sin(t*.9+q.f)*dt*2.2;q.v=3.4;q.x+=Math.sin(q.a)*q.v*dt;q.z+=Math.cos(q.a)*q.v*dt;
   const y=chao(q.x,q.z)+q.y+Math.sin(t*2.6+q.f)*.35,bate=Math.sin(t*17+q.f*3)*.85;base(q,y,q.e);I.morcego.setMatrixAt(i,o.matrix);
   junto(I.asaM,i*2,.035,0,0,0,0,bate);junto(I.asaM,i*2+1,-.035,0,0,0,0,-bate,-1)});
  corvos.forEach((q,i)=>{if(q.novo||dist(q,p)>(q.morto?46:30)){nasce(q,p);q.y=0}
   if(q.morto){morrendo(q,dt,p);const k=queda(q);base(q,chao(q.x,q.z)+.02+k*.08,q.e*.92);o.rotation.z=k*1.55*q.lado;o.updateMatrix();I.corvo.setMatrixAt(i,o.matrix);junto(I.asaC,i*2,.095,.28,-.02,0,.25,-1.3+k*1.5,.8);junto(I.asaC,i*2+1,-.095,.28,-.02,0,-.25,1.3-k*.5,-.7);return}
   if(!q.voa&&dist(q,p)<6){q.voa=.001;q.a=Math.atan2(q.x-p.x,q.z-p.z)+R(-.5,.5);som_('corvo',q,p,12);som_('asas',q,p,10)}
   let bate=1.25,abre=.28;if(q.voa){q.voa+=dt;q.x+=Math.sin(q.a)*(2+q.voa*2)*dt;q.z+=Math.cos(q.a)*(2+q.voa*2)*dt;q.y+=dt*(1.2+q.voa);bate=Math.sin(t*14+q.f)*.9;abre=1;if(q.voa>5)q.novo=true}
   const bica=!q.voa&&Math.sin(t*.8+q.f*2)>.6?Math.abs(Math.sin(t*7+q.f))*.55:0;base(q,chao(q.x,q.z)+q.y,q.e,q.voa?-.25:bica);I.corvo.setMatrixAt(i,o.matrix);
   // asas dobradas ao lado do corpo enquanto pousado
   if(q.voa){junto(I.asaC,i*2,.07,.25,0,0,0,bate,abre);junto(I.asaC,i*2+1,-.07,.25,0,0,0,-bate,-abre)}
   else{junto(I.asaC,i*2,.095,.28,-.02,0,.25,-1.3,.6);junto(I.asaC,i*2+1,-.095,.28,-.02,0,-.25,1.3,-.6)}});
  poças();for(const k in I)I[k].instanceMatrix.needsUpdate=true;primeira=false}
 // ---------- morte ----------
 const queda=q=>{const k=Math.min(1,q.morto/.22);return k*k*(3-2*k)};
 function morrendo(q,dt,p){q.morto+=dt;q.v=0;if(q.morto>120&&dist(q,p)>14)q.novo=true}
 const MORTAIS=[['rato',ratos,.2,.34],['barata',baratas,.12,.13],['aranha',aranhas,.18,.22],['corvo',corvos,.24,.4]];
 const ps=new THREE.Object3D();
 function poças(){let n=0,mudou=false;for(const[,l,,raio]of MORTAIS)for(const q of l){const k=q.morto?Math.min(1,q.morto/1.6):0;if(k!==q.poca){q.poca=k;mudou=true;ps.position.set(q.sx||0,chao(q.sx||0,q.sz||0)+.035+n*.0002,q.sz||0);ps.rotation.set(0,q.f,0);const e=k?raio*q.e*(.35+.65*Math.sqrt(k)):0;ps.scale.set(e,e?1:0,e);ps.updateMatrix();sangue.setMatrixAt(n,ps.matrix)}n++}if(mudou)sangue.instanceMatrix.needsUpdate=true}
 // golpe ou magia em volta de p: devolve quem morreu, para quem chamou fazer sangue e barulho
 function atingir(p,r){const mortos=[];for(const[tipo,l,corpo]of MORTAIS)for(const q of l){if(q.morto||q.novo||(tipo==='corvo'&&q.voa>.35))continue;if(Math.hypot(q.x-p.x,q.z-p.z)>r+corpo)continue;
   q.morto=.001;q.voa=0;q.y=0;q.v=0;q.lado=Math.random()<.5?-1:1;q.sx=q.x+R(-.07,.07);q.sz=q.z+R(-.07,.07);q.poca=-1;mortos.push({tipo,x:q.x,y:chao(q.x,q.z),z:q.z})}
  return mortos}
 return{atualizar,atingir,sangue,grupos:{ratos,baratas,aranhas,morcegos,corvos},lotes:I,molde}}
