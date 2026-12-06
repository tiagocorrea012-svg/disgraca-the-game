'use strict';
// Segunda camada dos interiores: vigas, lambri, luz pendurada, cômodos separados e objetos que contam o que cada lugar era.
// Coordenadas da casa: u da esquerda para a direita, v do fundo (negativo) para a porta. O corredor da porta (|u|<0,9) fica livre.
function refinarCasa({g,teto,alto,c,linha,bloco}){const w2=c.w/2,d2=c.d/2,t=c.tipo,V=0x3a2a1e,V2=0x52382a,FE=0x4a4a54,LATAO=0xc9a24a,OSSO=0xd9cfb4,SANGUE=0x5a0e10,PAPEL=0xcfc4a4;
 const cima=ANDAR-.16;
 // lambri, rodapé, cantos e vigas
 for(const s of[-1,1]){caixa(g,.05,.1,c.d-.3,V,s*(w2-.12),.14,0);caixa(g,.05,.07,c.d-.3,V2,s*(w2-.12),1.0,0);for(const z of[-d2+.2,d2-.2])caixa(g,.2,cima,.2,V,s*(w2-.2),cima/2,z)}
 caixa(g,c.w-.3,.1,.05,V,0,.14,-d2+.12);caixa(g,c.w-.3,.07,.05,V2,0,1.0,-d2+.12);
 for(const z of[-d2*.45,d2*.4])caixa(teto,c.w-.2,.15,.18,V,0,(c.andares>1?c.andares*ANDAR-.1:ANDAR)-.1,z);
 const lampiao=(u,v,cor=0xffb050)=>{vara(g,[u,cima,v],[u,2.18,v],.012,.012,FE);tubo(g,.15,.09,.08,6,FE,u,2.16,v);peca(g,cil(.07,.09,.17,6),E(cor,1.1),u,2.04,v);tubo(g,.1,.06,.05,6,FE,u,1.93,v)};
 // meia-parede de tábuas com montantes: separa cômodos e barra o caminho
 const divisoria=(u0,v0,u1,v1,h=2.05)=>{const L=Math.hypot(u1-u0,v1-v0),o=G(g,(u0+u1)/2,0,(v0+v1)/2);o.rotation.y=-Math.atan2(v1-v0,u1-u0);caixa(o,L,h*.5,.1,V2,0,h*.25,0);caixa(o,L,.09,.16,V,0,h*.5,0);const n=Math.max(2,Math.round(L/.42));for(let i=0;i<=n;i++)caixa(o,.07,h*.5,.07,V,-L/2+i*L/n,h*.75,0);caixa(o,L+.06,.1,.14,V,0,h,0);linha(u0,v0,u1,v1,.13,c.andares>1?0:undefined)};
 const cartaz=(u,y,v,ry=0)=>{const o=G(g,u,y,v);o.rotation.set(0,ry,R(-.08,.08));caixa(o,.36,.48,.012,PAPEL);bola(o,.07,0x4a3a30,0,.05,0).scale.z=.2;for(const k of[-.1,-.16])caixa(o,.24,.018,.016,0x3a2a22,0,k,0);caixa(o,.026,.026,.026,FE,0,.21,.01)};
 const poca=(u,v,r)=>{for(let i=0;i<5;i++){const m=tubo(g,r*R(.35,1),r*R(.35,1),.006,8,SANGUE,u+R(-r,r),.078+i*.0006,v+R(-r,r));m.castShadow=false}};
 const solido=(u,v,r)=>bloco(u,v,r,c.andares>1?0:undefined,{baixo:true,movel:true});
 const saco=(u,y,v,r=.24)=>{bola(g,r,0x9a8660,u,y+r*.8,v).scale.set(1,.85,.9);tubo(g,.04,.09,.12,6,0x7a6848,u,y+r*1.65,v)};
 const lareira=(u,v,ry)=>{const o=G(g,u,0,v);o.rotation.y=ry;const P=0x6a5c58;for(const s of[-.48,.48])caixa(o,.24,.9,.4,P,s,.45,0);caixa(o,1.3,.2,.48,0x4c403e,0,.98,.02);caixa(o,.72,.9,.08,0x16100e,0,.45,-.16);caixa(o,.7,cima-1.08,.28,P,0,(cima+1.08)/2,-.06);for(let i=0;i<3;i++)girar(tubo(o,.06,.06,.55,6,0x4a2c1a,(i-1)*.1,.1+i%2*.08,.02),0,i*.5,1.5708);for(let i=0;i<4;i++)peca(o,new THREE.ConeGeometry(.07,R(.16,.34),5),E(i%2?0xffa020:0xff5a10,1.3),R(-.22,.22),.28,R(-.04,.08));vela(o,-.45,1.09,.05,.18);caveira(o,.35,1.09,.06,.55)};
 const FAZ={
  saloon(){// despensa dos barris à direita, lustre de roda de carroça, mesa virada
   divisoria(2.25,-d2+.12,2.25,-1.55);for(const[u,v]of[[2.85,-2.65],[3.65,-2.6],[3.9,-1.9]]){barril(g,u,v);solido(u,v,.4)}barril(G(g,0,.92,0),3.25,-2.62);
   const l=G(g,.1,2.3,.5);peca(l,new THREE.TorusGeometry(.62,.045,5,14),F(V),0,0,0).rotation.x=1.5708;for(let i=0;i<6;i++){const a=i*1.047;vara(l,[0,0,0],[Math.cos(a)*.62,0,Math.sin(a)*.62],.022,.022,V2);vela(l,Math.cos(a)*.62,.02,Math.sin(a)*.62,.12)}vara(l,[0,0,0],[0,cima-2.3,0],.014,.014,FE);
   for(const[u,v]of[[-2.9,1.2],[2.4,1.4],[2.9,-1]])for(let i=0;i<4;i++)caixa(g,.07,.006,.1,PAPEL,u+R(-.3,.3),.782,v+R(-.3,.3)).rotation.y=R(0,3);
   const m=G(g,-3.7,.32,2.35);m.rotation.z=1.42;mesaRedonda(m,0,0,-.35);solido(-3.7,2.35,.5);poca(-3.2,2.1,.28);for(const u of[-3.4,3.4])cartaz(u,1.75,d2-.14,3.14159)},
  hotel(){// escaninho de chaves, sineta, bagagem esquecida e saleta separada
   const o=G(g,-3.35,1.25,-d2+.14);caixa(o,.95,.8,.06,V);for(let i=0;i<4;i++)for(let k=0;k<3;k++){caixa(o,.19,.2,.03,V2,-.33+i*.22,-.24+k*.24,.04);if(Math.random()<.55)caixa(o,.025,.09,.02,LATAO,-.33+i*.22,-.25+k*.24,.07)}
   tubo(g,.09,.11,.08,8,LATAO,-1.75,1.12,-.55);caixa(g,.34,.02,.26,0x5a1c22,-2.5,1.1,-.6).rotation.y=.2;
   for(const[u,y,v,a,cor]of[[-3.55,.2,.55,.2,0x6a3c24],[-3.6,.52,.58,-.15,0x3c4a5a],[-2.95,.17,.42,1.2,0x7a5a30]]){caixa(g,.66,.3,.42,cor,u,y,v).rotation.y=a;caixa(g,.1,.06,.44,LATAO,u,y+.1,v).rotation.y=a}solido(-3.4,.55,.5);
   divisoria(-w2+.12,2.75,-2.55,2.75,1.7);lampiao(-.2,.9);poca(.55,-1.9,.26);for(let i=0;i<3;i++)cartaz(-.2+i*.42,1.7,-d2+.14)},
  funeraria(){// bancos do velório, coroas de flores e sala de preparo atrás da grade
   for(const v of[.55,1.45]){caixa(g,1.45,.09,.42,V2,-2.1,.46,v);caixa(g,1.45,.5,.07,V,-2.1,.72,v+.22);for(const s of[-.65,.65])caixa(g,.08,.45,.4,V,-2.1+s,.23,v);solido(-2.45,v,.36);solido(-1.75,v,.36)}
   for(const u of[-2.2,2.2]){const o=G(g,u,1.55,-d2+.17);peca(o,new THREE.TorusGeometry(.3,.075,5,12),F(0x2e4a30),0,0,0);for(let i=0;i<8;i++){const a=i*.785;bola(o,.05,i%3?0xd8d0d8:0x8a2038,Math.cos(a)*.3,Math.sin(a)*.3,.07)}caixa(o,.09,.34,.02,0x5a1c40,.06,-.43,.04).rotation.z=.2}
   divisoria(1.25,.45,w2-.75,.45,1.6);caixa(g,1.1,.08,.6,0x8a949c,2.15,.82,1.7);for(const u of[1.7,2.6])caixa(g,.07,.8,.5,FE,u,.41,1.7);caixa(g,.7,.1,.4,PAPEL,2.15,.9,1.7);for(let i=0;i<4;i++)tubo(g,.012,.012,.2,4,0xb8c0c8,1.85+i*.2,.97,1.9).rotation.x=1.5708;solido(2.15,1.7,.55);poca(1.8,1.25,.3)},
  posto(){// oficina separada: painel de ferramentas, motor desmontado e mapa da estrada
   divisoria(1.35,1.35,w2-.12,1.35,1.5);caixa(g,.5,.36,.4,FE,2.35,.3,1.95);for(let i=0;i<3;i++)tubo(g,.07,.07,.22,7,0x7a7a84,2.2+i*.15,.58,1.95);tubo(g,.14,.14,.08,9,0x22222a,2.62,.34,1.95).rotation.z=1.5708;solido(2.4,1.95,.42);
   const p=G(g,w2-.14,1.45,.0);p.rotation.y=-1.5708;caixa(p,1.3,.85,.04,V2);for(let i=0;i<5;i++){vara(p,[-.5+i*.25,.25,.04],[-.5+i*.25,-.18-i%2*.1,.04],.022,.016,0x9aa0a8);caixa(p,.1,.07,.05,FE,-.5+i*.25,.27,.04)}
   const m=G(g,-.2,1.65,-d2+.14);caixa(m,.9,.62,.03,PAPEL);for(let i=0;i<6;i++)caixa(m,R(.14,.34),.014,.008,0x7a3020,R(-.25,.25),R(-.22,.22),.022).rotation.z=R(-.8,.8);lampiao(0,.2,0xbfe8ff);poca(-.5,1.5,.24)},
  xerife(){// armeiro, mural de procurados, arquivo e marcas de contagem na cela
   const a=G(g,w2-.17,0,-1.35);a.rotation.y=-1.5708;caixa(a,1.25,1.15,.08,V,0,1.35,0);for(const y of[.95,1.72])caixa(a,1.25,.07,.17,V2,0,y,.06);for(let i=0;i<4;i++){const x=-.42+i*.28;caixa(a,.06,.38,.07,0x6a4424,x,1.09,.12);tubo(a,.018,.018,.55,6,0x2a2c32,x,1.55,.12)}
   for(let i=0;i<5;i++)cartaz(w2-.14,1.55+(i%2)*.34,.15+i*.34,-1.5708);caixa(g,.55,1.15,.45,0x5a6068,w2-.45,.58,1.75);for(let k=0;k<3;k++)caixa(g,.03,.05,.22,LATAO,w2-.74,.3+k*.34,1.75);solido(w2-.45,1.75,.38);
   for(let i=0;i<14;i++)caixa(g,.018,.2,.01,OSSO,-w2+.4+i*.075+Math.floor(i/5)*.07,1.45,-d2+.125);caixa(g,.28,.02,.36,PAPEL,1.2,.79,.1).rotation.y=.3;lampiao(1.2,.7)},
  armazem(){// estoque nos fundos, sacarias empilhadas, balança e mercadoria pendurada
   divisoria(1.9,-d2+.12,1.9,-1.35);for(const[u,v]of[[2.5,-2.15],[3.1,-2.1],[2.8,-1.65]]){saco(u,0,v,.27);solido(u,v,.28)}saco(2.8,.4,-2.0,.23);
   tubo(g,.03,.03,.34,6,LATAO,1.9,1.27,.5);caixa(g,.5,.03,.04,LATAO,1.9,1.45,.5);for(const s of[-.24,.24]){vara(g,[1.9+s,1.44,.5],[1.9+s,1.2,.5],.006,.006,LATAO);tubo(g,.1,.07,.03,8,LATAO,1.9+s,1.19,.5)}
   for(let i=0;i<7;i++){const u=-2.8+i*.85,v=.15+(i%2)*.55,y=R(2.12,2.3);vara(g,[u,cima,v],[u,y,v],.008,.008,0xb8a478);if(i%3===0)bola(g,.1,0x7a3c2a,u,y-.08,v).scale.y=1.6;else if(i%3===1)peca(g,new THREE.TorusGeometry(.11,.025,5,10),F(0xb8a478),u,y-.1,v);else tubo(g,.09,.12,.2,7,FE,u,y-.1,v)}lampiao(0,.9);cartaz(-.35,1.7,-d2+.14)},
  abandonada(){// viga caída, janelas pregadas, entulho e um rastro que termina no canto
   vara(g,[w2-.2,2.35,-d2+.5],[.95,.12,.2],.11,.12,V);solido(1.25,.15,.3);for(let i=0;i<14;i++)caixa(g,R(.12,.45),R(.03,.1),R(.06,.2),i%2?V:V2,R(.7,w2-.35),.1,R(-.2,1.2)).rotation.y=R(0,3);
   for(const s of[-1,1])for(let k=0;k<3;k++)caixa(g,.05,.13,1.15,V2,s*(w2-.15),1.25+k*.27,.15).rotation.x=R(-.2,.2);
   for(let i=0;i<9;i++)poca(.15-i*.22+R(-.08,.08),1.9-i*.34,.07+i*.012);poca(-w2+.65,-.9,.34);teia(g,w2-.35,2.2,d2-.3,.5);lampiao(-.4,.3,0xff3028)},
  lanchonete(){// coifa e chapa atrás do balcão, cardápio e bandejas largadas
   caixa(g,1.2,.9,.4,0x9aa4ac,1.25,.45,-d2+.36);caixa(g,1.05,.04,.32,0x22222a,1.25,.92,-d2+.36);caixa(g,1.3,.3,.55,0x8a98a4,1.25,2.0,-d2+.42);caixa(g,.35,cima-2.15,.3,0x8a98a4,1.25,(cima+2.15)/2,-d2+.32);for(const s of[-.3,.1])tubo(g,.13,.1,.12,8,0x34343e,1.25+s,1,-d2+.36);solido(1.25,-d2+.36,.45);
   const m=G(g,-2.5,1.85,-d2+.15);caixa(m,1.1,.6,.04,0x1c2420);for(let k=0;k<4;k++)caixa(m,R(.45,.9),.035,.012,0xd8d8c8,-.05,.18-k*.12,.028);for(let i=0;i<4;i++)caixa(g,.32,.025,.24,0xc83a40,R(-1.6,.9),1.1,-d2+1.5+R(-.1,.1)).rotation.y=R(-.5,.5);lampiao(-.4,.4);poca(1.5,.9,.3)},
  quarto(){lareira(w2-.3,.55,-1.5708);solido(w2-.35,.55,.5);divisoria(-.95,-d2+.12,-.95,-d2+1.05,1.75);lampiao(.2,.4);caixa(g,.34,.44,.025,PAPEL,.55,1.5,-d2+.14).rotation.z=.2;poca(-.75,-.35,.18)},
  cozinha(){lareira(-w2+.3,.75,1.5708);solido(-w2+.35,.75,.5);for(let i=0;i<6;i++){const u=-1.1+i*.42;vara(g,[u,cima,-d2+.5],[u,2.15,-d2+.5],.008,.008,0xb8a478);if(i%2)peca(g,new THREE.ConeGeometry(.09,.3,5),F(0x5a6a34),u,2,-d2+.5).rotation.x=3.14159;else tubo(g,.11,.09,.13,8,FE,u,2.07,-d2+.5)}
   caixa(g,.5,.07,.36,V2,w2-1,.82,.1);vara(g,[w2-1.15,.87,0],[w2-.82,.87,.2],.016,.008,0xb8c0c8);poca(w2-1,.7,.26);lampiao(.1,.5)},
  oficina(){lareira(w2-.3,1.0,-1.5708);solido(w2-.35,1.0,.5);const p=G(g,-w2+.14,1.45,-.55);p.rotation.y=1.5708;caixa(p,1.25,.8,.04,V2);for(let i=0;i<4;i++){vara(p,[-.45+i*.3,.25,.04],[-.45+i*.3,-.25,.04],.024,.02,0x6a4424);caixa(p,i%2?.2:.12,.1,.06,0x9aa0a8,-.45+i*.3,.27,.05)}
   for(let i=0;i<10;i++)caixa(g,R(.05,.2),.025,R(.03,.09),0x8a6a44,R(-1.3,-.2),.09,R(-.9,.1)).rotation.y=R(0,3);lampiao(0,.2)}};
 if(FAZ[t])FAZ[t]()}
