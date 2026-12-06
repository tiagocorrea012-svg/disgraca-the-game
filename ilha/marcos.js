'use strict';
// Um marco no centro de cada região. +z local olha para a capela (por onde a trilha chega): a entrada fica livre.
const MARCOS=(()=>{
 const fazer=g=>{const col=[],P=MT('pedra',0x6e6688),P2=MT('pedra',0x4e4868),M=tabua(0x5a3e2a),M2=tabua(0x38261a),F=ferro(0x34303a);
  const bloco=(m,w,h,d,x,y,z,ry=0,rz=0)=>{const o=peca(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);o.rotation.set(0,ry,rz);return o};
  const linha=(u0,v0,u1,v1,r=.35)=>{const n=Math.max(1,Math.ceil(Math.hypot(u1-u0,v1-v0)/(r*1.5)));for(let i=0;i<=n;i++)col.push([u0+(u1-u0)*i/n,v0+(v1-v0)*i/n,r])};
  const degraus=(w,d,n,m=P2)=>{for(let i=0;i<n;i++)bloco(m,w-i*.7,.17,d-i*.7,0,.04+i*.15,0);bloco(P2,w-.2,1.4,d-.2,0,-.72,0)};
  const fogo=(x,z,cor=0xff8a20)=>{const o=G(g,x,0,z);peca(o,cil(.34,.14,.3,7),F,0,.95,0);for(let i=0;i<3;i++){const a=i*2.09;vara(o,[Math.cos(a)*.3,0,Math.sin(a)*.3],[Math.cos(a)*.14,.85,Math.sin(a)*.14],.035,.03,0x2c2830)}add(o,Cone(.22,.55,6),cor,0,1.35,0,glow(cor,2.2));add(o,Cone(.11,.34,5),0xfff0b0,.06,1.26,.04,glow(0xffd060,2.4));col.push([x,z,.42])};
  const grade=(u0,v0,u1,v1)=>{const L=Math.hypot(u1-u0,v1-v0),ry=-Math.atan2(v1-v0,u1-u0),n=Math.round(L/.32);for(let i=0;i<=n;i++){const x=u0+(u1-u0)*i/n,z=v0+(v1-v0)*i/n;bloco(F,.05,1.1,.05,x,.55,z);peca(g,new THREE.ConeGeometry(.055,.14,4),F,x,1.17,z)}for(const y of[.3,.92])bloco(F,L,.05,.04,(u0+u1)/2,y,(v0+v1)/2,ry);linha(u0,v0,u1,v1,.22)};
  return{col,P,P2,M,M2,F,bloco,linha,degraus,fogo,grade}};
 const DESENHOS={
  // mausoléu com frontão, colunas, porta entreaberta, cercado de ferro e túmulos nobres
  cemiterio(g,k){const{P,P2,F,bloco,linha,degraus,fogo,grade,col}=k;degraus(6,5.2,2);
   bloco(P,4.4,3,.4,0,1.8,-1.9);for(const s of[-1,1]){bloco(P,.4,3,2.6,s*2,1.8,-.6);bloco(P,1.35,3,.35,s*1.45,1.8,.75);for(const x of[1.05,2.35]){peca(g,cil(.16,.2,2.7,8),P2,s*x,1.65,1.65);bloco(P,.5,.18,.5,s*x,3.05,1.65);col.push([s*x,1.65,.25])}}
   bloco(P2,5.4,.34,4.4,0,3.4,-.15);for(const s of[-1,1])bloco(P2,3,.22,4.6,s*1.38,4.05,-.15,0,-s*.42);const f=new THREE.Shape([new THREE.Vector2(-2.6,0),new THREE.Vector2(2.6,0),new THREE.Vector2(0,1.14)]);peca(g,new THREE.ShapeGeometry(f),P,0,3.57,2.02);
   cruz(g,0,4.5,2);bloco(M2Porta(),.62,2.3,.1,-.52,1.5,.98,.7);add(g,Box(.9,2.2,.05),0x1a0f22,0,1.45,-1.6,glow(0x2a1850,.7));caveira(g,0,3.62,2.15,1.1);
   linha(-2.15,-1.9,2.15,-1.9);linha(-2,-1.9,-2,.75);linha(2,-1.9,2,.75);linha(-2,.75,-.95,.75);linha(.95,.75,2,.75);
   grade(-5.2,3.8,-1.5,3.8);grade(1.5,3.8,5.2,3.8);grade(-5.2,-3.6,-5.2,3.8);grade(5.2,-3.6,5.2,3.8);grade(-5.2,-3.6,5.2,-3.6);
   for(const s of[-1,1]){for(const z of[-1.7,.9]){bloco(P2,1.05,.55,1.9,s*3.8,.27,z);bloco(P,1.15,.14,2,s*3.8,.62,z,s*.12);cruz(g,s*3.8,.7,z-.55);col.push([s*3.8,z-.45,.55],[s*3.8,z+.45,.55])}bloco(P2,.42,1.9,.42,s*1.5,.95,3.8);fogo(s*2.15,4.5,0x6a90ff)}},
  // árvore ancestral oca, raízes, plataformas e gaiolas penduradas
  floresta(g,k){const{M,M2,bloco,fogo,col}=k,C=0x3a281e;for(let i=0;i<11;i++){const a=i/11*6.283+1.85;if(i===0||i===10)continue;vara(g,[Math.sin(a)*1.9,-.4,Math.cos(a)*1.9],[Math.sin(a)*1.15,4.2+(i%3)*.5,Math.cos(a)*1.15],.62,.36,i%2?C:0x4a3426,6);col.push([Math.sin(a)*1.7,Math.cos(a)*1.7,.55])}
   for(let i=0;i<8;i++){const a=i*.785+.4,r=3.6+(i%3)*.7;vara(g,[Math.sin(a)*1.7,.8,Math.cos(a)*1.7],[Math.sin(a)*r,-.1,Math.cos(a)*r],.3,.07,C,5)}
   for(let i=0;i<7;i++){const a=i*.9+.3,e=[Math.sin(a)*4.4,6.6+(i%3)*.8,Math.cos(a)*4.4],m=[Math.sin(a)*2.1,5.6,Math.cos(a)*2.1];vara(g,[Math.sin(a)*.8,4.2,Math.cos(a)*.8],m,.4,.22,C,5);vara(g,m,e,.22,.04,C,5);vara(g,m,[e[0]*.7+1,7.4,e[2]*.7],.1,.02,C,4);
    if(i%2===0){vara(g,[e[0],e[1],e[2]],[e[0],3.3,e[2]],.012,.012,0x8a7a5a,3);gaiola(G(g,e[0],2.25,e[2]),0,0)}}
   for(let i=0;i<5;i++){const a=2.4+i*.42;bloco(M,1.2,.12,.7,Math.sin(a)*2.5,2.4+i*.22,Math.cos(a)*2.5,a);bloco(M2,.1,.7,.1,Math.sin(a)*3,2.1+i*.22,Math.cos(a)*3,a)}
   caveira(g,0,.1,-.4,2.4);add(g,Ico(.35),0x40ff90,0,1.1,-.4,glow(0x20d060,1.8));for(const s of[-1,1])fogo(s*2.2,3.6,0x50ff90)},
  // altar de sangue: plataforma em degraus, canais, estacas e arcos de corrente
  sangue(g,k){const{P,P2,F,M2,bloco,degraus,fogo,col}=k;degraus(7,7,3);bloco(P,2.1,.85,1.2,0,.9,-.4);bloco(P2,2.4,.18,1.45,0,1.4,-.4);peca(g,cil(.55,.62,.025,9),M(0x5a040c,WET),.15,1.505,-.4).scale.z=.85;bloco(M(0x5a040c,WET),.22,.5,.03,.5,1.2,.33);
   for(const a of[0,1.571,3.142,4.712])bloco(P2,.22,.05,2.9,Math.sin(a)*1.9,.5,Math.cos(a)*1.9-.4,a);add(g,Box(.16,.03,2.8),0x8a0a14,0,.53,1.5,glow(0x60040a,1));
   col.push([-.6,-.4,.65],[.6,-.4,.65]);caveira(g,-.6,1.52,-.4,.8);for(const x of[.2,.75])vela(g,x,1.49,-.65,.34);
   for(const s of[-1,1])for(const z of[-2.7,2.2]){bloco(P2,.7,4,.7,s*2.9,2,z,.2);peca(g,new THREE.ConeGeometry(.45,1,4),P,s*2.9,4.5,z).rotation.y=.985;col.push([s*2.9,z,.5])}
   for(const z of[-2.7,2.2]){let a=[-2.9,3.7,z];for(let i=1;i<=8;i++){const x=-2.9+i*.725,b=[x,3.7-Math.sin(i/8*3.14159)*.8,z];vara(g,a,b,.035,.035,0x4a4650,4);a=b}}
   for(let i=0;i<14;i++){const a=i/14*6.283;if(Math.abs(Math.sin(a))<.35&&Math.cos(a)>0)continue;const x=Math.sin(a)*5,z=Math.cos(a)*5;vara(g,[x,-.2,z],[x*1.12,1.3+(i%3)*.4,z*1.12],.11,.012,0x3a281e,5);if(i%3===0)caveira(g,x*1.07,.95,z*1.07,.75);col.push([x,z,.28])}
   for(const s of[-1,1])fogo(s*1.4,4.1,0xff2a30)},
  // celeiro queimado com torre de moinho e espantalho-mor
  espantalhos(g,k){const{M,M2,bloco,linha,fogo,col}=k;bloco(M2,7.2,1.2,5.2,0,-.58,-.6);
   for(const x of[-3.4,-1.2,1.2,3.4])for(const z of[-3,1.8]){bloco(M2,.24,3.3,.24,x,1.65,z);col.push([x,z,.24])}
   for(let x=-3.3;x<3.35;x+=.42){const h=2.2+((x*7)%3)*.35;bloco(M,.38,Math.abs(h),.1,x,Math.abs(h)/2,-3)}linha(-3.4,-3,3.4,-3);
   for(const s of[-1,1]){for(let z=-2.8;z<.2;z+=.42)bloco(M,.1,1.5+((z*9)%2)*.3,.38,s*3.4,.8,z);linha(s*3.4,-3,s*3.4,.2);bloco(M2,.2,.22,5,s*3.4,3.35,-.6)}
   for(const z of[-3,-.6,1.8]){bloco(M2,7,.2,.2,0,3.35,z);for(const s of[-1,1])bloco(M2,4,.18,.18,s*1.75,4.3,z,0,-s*.5)}
   for(let i=0;i<9;i++){const s=i%2?1:-1;bloco(M,1.1,.08,.8,s*(.6+(i%4)*.7),5.15-(.6+(i%4)*.7)*.54,-2.6+(i%5)*.9,0,-s*.5)}
   for(const[u,v]of[[-2.4,-2.1],[-1.4,-2.2],[-1.9,-1.2],[2.3,-2]]){fardo(g,u,0,v,u);col.push([u,v,.55])}
   const t=G(g,5.4,0,-1.5);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])vara(t,[a*1,-.3,b*1],[a*.35,5.4,b*.35],.1,.08,0x4a3222,5);for(const y of[1.6,3.4])for(const a of[0,1.571]){const o=G(t,0,y,0);o.rotation.y=a;for(const s of[-1,1])caixa(o,1.7-y*.25,.1,.08,0x38261a,0,0,s*(.82-y*.1))}
   const r=G(t,0,5.4,.55);for(let i=0;i<6;i++){const p=G(r,0,0,0);p.rotation.z=i*1.047+.3;caixa(p,.09,1.9,.05,0x38261a,0,.95,0);if(i!==2)caixa(p,.5,1.15,.03,0x9a8a68,.22,1.3,0)}col.push([5.4,-1.5,1.2]);
   const e=G(g,0,0,-1.9);espantalho(e);e.scale.setScalar(1.75);col.push([0,-1.9,.4]);for(const s of[-1,1]){aboboras(G(g,s*2.7,0,2.7));fogo(s*1.9,3.4)}},
  // portal de crânio gigante e monte de ossos
  ossario(g,k){const{P2,bloco,degraus,fogo,col}=k,O=0xd8ccae,O2=0xb8aa8a;bloco(P2,8,1,6,0,-.5,0);
   for(const s of[-1,1]){for(let i=0;i<5;i++){const z=3.4-i*1.35;vara(g,[s*2.5,-.2,z],[s*2.75,2.4,z],.24,.2,i%2?O:O2,6);vara(g,[s*2.75,2.4,z],[s*1.7,4.1,z],.2,.12,O,6);vara(g,[s*1.7,4.1,z],[s*.25,4.65,z],.12,.04,O2,5);col.push([s*2.55,z,.36])}}
   vara(g,[0,4.7,3.6],[0,4.7,-2.2],.28,.28,O2,7);for(let z=3.4;z>-2.2;z-=.55)bola(g,.34,O,0,4.72,z);
   const c=G(g,0,0,-3.6);caveira(c,0,.15,0,9);for(const s of[-1,1]){vara(c,[s*.9,2.2,.1],[s*2.7,3.5,.2],.34,.2,O2,6);vara(c,[s*2.7,3.5,.2],[s*2.5,5,.6],.2,.02,O,6)}col.push([-.8,-3.6,1.2],[.8,-3.6,1.2]);
   for(const s of[-1,1])for(let i=0;i<5;i++){const x=s*(4.2+(i%2)*.6),z=-2+i*1.1;caveira(g,x,0,z,1.1+(i%3)*.3);caveira(g,x+.25,.34,z+.3,.9);col.push([x,z,.4])}for(const s of[-1,1])fogo(s*1.5,4.4,0xffd060)},
  // templo arruinado: plataforma, colunata, frontão partido e ídolo sem cabeça
  ruinas(g,k){const{P,P2,bloco,degraus,fogo,col,linha}=k;degraus(9,7.6,3);
   for(const s of[-1,1])for(let i=0;i<4;i++){const z=-2.5+i*1.7,h=(s>0&&i===2)?1.2:(s<0&&i===3)?2.2:4;peca(g,cil(.3,.36,h,9),P,s*3,.45+h/2,z);bloco(P2,.85,.2,.85,s*3,.55,z);if(h===4)bloco(P2,.85,.28,.85,s*3,4.55,z);col.push([s*3,z,.45])}
   bloco(P,.7,.45,5.4,-3,4.95,-.85);bloco(P,.7,.45,3.6,3,4.95,-1.7);bloco(P,6.8,.45,.7,0,4.95,-2.5);const f=new THREE.Shape([new THREE.Vector2(-3.4,0),new THREE.Vector2(3.4,0),new THREE.Vector2(1.3,1),new THREE.Vector2(.4,.75),new THREE.Vector2(0,1.5)]);peca(g,new THREE.ExtrudeGeometry(f,{depth:.35,bevelEnabled:false}),P2,0,5.18,-2.7);
   const d=peca(g,cil(.3,.32,2.2,9),P,3.9,.55,2.2);d.rotation.set(1.571,0,.7);col.push([3.9,2.2,.6]);
   bloco(P2,1.8,.8,1.4,0,.85,-2);peca(g,cil(.34,.62,1.9,7),P,0,2.2,-2);bloco(P,1.1,.4,.5,0,2.95,-2);for(const s of[-1,1])vara(g,[s*.55,2.95,-2],[s*.4,2.15,-1.45],.14,.1,0x7a769a,6);add(g,Ico(.2),0x60ffe0,0,2.25,-1.4,glow(0x20d0b0,2));peca(g,new THREE.DodecahedronGeometry(.38,0),P,1.35,.6,-.9);col.push([0,-2,.95],[1.35,-.9,.4]);
   for(let i=0;i<9;i++)peca(g,new THREE.DodecahedronGeometry(.16+(i%3)*.07,0),P,((i*37)%80-40)/11,.52,((i*53)%60-20)/12);for(const s of[-1,1])fogo(s*1.8,4.4,0x60e8c8)},
  // acampamento fortificado: paliçada, guarita, barracas, fogueira e carga
  acampamento(g,k){const{M,M2,bloco,linha,fogo,col}=k;
   for(let i=0;i<46;i++){const a=i/46*6.283;if(Math.cos(a)>.78||(a>3.6&&a<3.95))continue;const x=Math.sin(a)*6,z=Math.cos(a)*6,h=1.8+(i%4)*.18;peca(g,cil(.17,.19,h+.5,6),i%2?M:M2,x,h/2-.25,z);peca(g,new THREE.ConeGeometry(.18,.36,6),M2,x,h+.17,z);col.push([x,z,.4])}
   for(const[x,z,r]of[[-3,-1.6,1.2],[3,-1.4,-1.1]]){const b=G(g,x,0,z);b.rotation.y=r;barraca(b);b.scale.setScalar(.92);col.push([x,z,1.15])}
   for(let i=0;i<9;i++){const a=i*.7;bola(g,.18,0x6a6470,Math.sin(a)*.65,.08,Math.cos(a)*.65)}for(let i=0;i<4;i++)vara(g,[Math.sin(i*1.57)*.55,.06,Math.cos(i*1.57)*.55],[0,.5,0],.08,.05,0x4a2c1a,5);add(g,Cone(.34,.85,6),0xff7a18,0,.6,0,glow(0xff5a10,2.2));add(g,Cone(.18,.52,5),0xffd860,.08,.48,.05,glow(0xffc030,2.4));col.push([0,0,.75]);
   for(const s of[-1,1]){girar(tubo(g,.2,.2,1.5,7,0x5a3e2a,s*1.6,.22,.5),0,s*.4,1.571);col.push([s*1.6,.5,.45])}
   const t=G(g,0,0,-4.2);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])vara(t,[a*.95,-.3,b*.95],[a*.75,4.2,b*.75],.12,.1,0x4a3222,6);caixa(t,2.1,.14,2.1,0x6a4a30,0,3.1,0);for(const a of[0,1.571,3.142,4.712]){const o=G(t,0,0,0);o.rotation.y=a;caixa(o,1.8,.08,.07,0x38261a,0,3.9,.9);for(const x of[-.5,0,.5])caixa(o,.07,.75,.06,0x38261a,x,3.5,.9);vara(o,[-.9,.2,.9],[.8,2.9,.8],.045,.045,0x38261a,4)}
   peca(t,new THREE.ConeGeometry(1.75,1.1,4),M2,0,4.75,0).rotation.y=.785;for(let y=.35;y<3;y+=.32)caixa(t,.5,.06,.06,0x8a6a44,0,y,1.12-y*.05);for(const s of[-.28,.28])vara(t,[s,0,1.14],[s,3.1,.98],.035,.035,0x6a4a30,4);col.push([0,-4.2,1.25]);
   for(const[u,v]of[[2.6,2.2],[3.3,1.5],[-3.2,2.2]]){barril(g,u,v);col.push([u,v,.45])}caixote(g,-2.4,0,2.9,.75);col.push([-2.4,2.9,.5]);for(const s of[-1,1])fogo(s*3,5.6)},
  // torre de vigia do fim da ilha, ao lado do arco
  mirante(g,k){const{P2,M,M2,bloco,col}=k,t=G(g,7,0,0);caixa(t,3.4,1.2,3.4,0x4e4868,0,-.5,0);
   for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])vara(t,[a*1.5,-.2,b*1.5],[a*.85,7,b*.85],.17,.13,0x4a3222,6);
   for(const[y,w]of[[2.4,2.7],[4.7,2.3],[7,2]]){caixa(t,w,.16,w,0x6a4a30,0,y,0);for(const a of[0,1.571,3.142,4.712]){const o=G(t,0,y,0);o.rotation.y=a;caixa(o,w,.08,.07,0x38261a,0,.75,w/2);for(let x=-w/2+.15;x<w/2;x+=.45)caixa(o,.06,.72,.05,0x38261a,x,.4,w/2);vara(o,[-w/2,-2.2,w/2+.12],[w/2,0,w/2],.05,.05,0x38261a,4)}}
   peca(t,new THREE.ConeGeometry(1.9,1.5,4),M2,0,9.2,0).rotation.y=.785;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])vara(t,[a*.85,7,b*.85],[a*.8,8.5,b*.8],.07,.07,0x4a3222,5);add(t,Ico(.34),0xb090ff,0,8,0,glow(0x8060ff,2.6));
   for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])col.push([7+a*1.35,b*1.35,.4])}};
 const M2Porta=()=>tabua(0x2e2018);
 return function(scene,prop,obstaculos){for(const q of REGIOES){const f=DESENHOS[q.id];if(!f)continue;const g=prop(q.x,q.z,0),ry=Math.atan2(-q.x,-q.z);g.position.y=altura(q.x,q.z);g.rotation.y=ry;const k=fazer(g);f(g,k);
   for(const[u,v,r]of k.col)obstaculos.push({x:q.x+Math.cos(ry)*u+Math.sin(ry)*v,z:q.z-Math.sin(ry)*u+Math.cos(ry)*v,r})}}})();
