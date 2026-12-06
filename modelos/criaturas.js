// Modelos do Disgraca The Game (usados pela vitrine e pela ilha). Requer three.js r128.
const R=(a,b)=>a+Math.random()*(b-a);
// materiais e utilitários
const mats={};
let PONTA=false; // true enquanto um personagem é montado: quinas chanfradas e textura suja
function M(c,o){const tx=false,k=c+'|'+tx+'|'+JSON.stringify(o||{});if(mats[k])return mats[k];
 const p=Object.assign({color:c,flatShading:true,roughness:.88,metalness:0},tx?{map:texSujo()}:{},o);if(p.costura){delete p.costura;p.map=texCostura()}return mats[k]=new THREE.MeshStandardMaterial(p)}
// texturas pintadas: sujeira com respingos, retalho costurado, sangue com escorrido
let _sujo=null,_cost=null;
function texSujo(){if(_sujo)return _sujo;const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n,n);
 for(let i=0;i<900;i++){const v=196+Math.random()*59|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(Math.random()*n,Math.random()*n,2+Math.random()*3,2+Math.random()*3)}
 for(let i=0;i<7;i++){g.fillStyle='rgba(40,34,26,.16)';g.beginPath();g.ellipse(Math.random()*n,Math.random()*n,R(8,22),R(5,14),R(0,3),0,7);g.fill()}
 g.strokeStyle='rgba(50,40,30,.3)';for(let i=0;i<14;i++){const x=Math.random()*n,y=Math.random()*n;g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-18,18),y+R(-18,18));g.stroke()}
 for(let i=0;i<12;i++){g.fillStyle='rgba(105,8,8,.5)';g.beginPath();g.arc(Math.random()*n,Math.random()*n,R(.8,3),0,7);g.fill()}
 _sujo=new THREE.CanvasTexture(c);_sujo.wrapS=_sujo.wrapT=THREE.RepeatWrapping;return _sujo}
function texCostura(){if(_cost)return _cost;const n=64,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#e6e0d4';g.fillRect(0,0,n,n);
 for(let i=0;i<300;i++){const v=185+Math.random()*60|0;g.fillStyle='rgb('+v+','+(v-6)+','+(v-14)+')';g.fillRect(Math.random()*n,Math.random()*n,2,2)}
 g.strokeStyle='#1a0e08';g.lineWidth=2.4;g.lineCap='round';for(let i=0;i<8;i++){const p=4+i*7.4;for(const[x1,y1,x2,y2]of[[p,2,p+4,8],[p,n-8,p+4,n-2],[2,p,8,p+4],[n-8,p,n-2,p+4]]){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}}
 _cost=new THREE.CanvasTexture(c);return _cost}
const _texSangue=[],_matSangue=[];
function texSangue(){const n=64,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#fff';
 g.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283,r=n*R(.2,.33);g.lineTo(n/2+Math.cos(a)*r,n/2+Math.sin(a)*r)}g.fill();
 for(let i=0;i<10;i++){const a=R(0,6.28),r=n*R(.3,.45);g.beginPath();g.arc(n/2+Math.cos(a)*r,n/2+Math.sin(a)*r,R(1.5,4),0,7);g.fill()}
 for(let i=0;i<3;i++)g.fillRect(n/2+R(-11,9),n/2,R(2,4),R(10,n/2-2));return new THREE.CanvasTexture(c)}
function mSangue(){if(_matSangue.length<4){const m=new THREE.MeshStandardMaterial({color:BLOOD,roughness:.25,metalness:.1,alphaMap:texSangue(),alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});_matSangue.push(m);return m}return _matSangue[Math.random()*4|0]}
function add(par,geo,c,x=0,y=0,z=0,o){const m=new THREE.Mesh(geo,M(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);return m}
function G(par,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);if(par)par.add(g);return g}
const prism=(rt,rb,h,s=6)=>{const g=new THREE.CylinderGeometry(rt,rb,h,s);g.rotateY(Math.PI/s);return g};
const Box=(a,b,c)=>PONTA&&Math.min(a,b,c)>=.03?chanfro(a,b,c):new THREE.BoxGeometry(a,b,c),Ico=(r,d=0)=>new THREE.IcosahedronGeometry(r,PONTA&&!(d&&r>=.15)?0:d),Cone=(r,h,s=5)=>new THREE.ConeGeometry(r,h,s),Dod=r=>new THREE.DodecahedronGeometry(r,0);
const glow=(c,i=2)=>({color:c,emissive:c,emissiveIntensity:i,roughness:.4});
const BLOOD=0x5e0808,WET={roughness:.25,metalness:.15};
// caixa com as quinas verticais chanfradas: mais facetas e triângulos
function chanfro(a,b,c){const g=new THREE.CylinderGeometry(1,1,b,8,1);g.rotateY(Math.PI/8);const p=g.attributes.position,k=Math.min(a,c)*.24,x=a/2,z=c/2,
 q=[[x,z-k],[x-k,z],[-x+k,z],[-x,z-k],[-x,-z+k],[-x+k,-z],[x-k,-z],[x,-z+k]];
 for(let i=0;i<p.count;i++){const px=p.getX(i),pz=p.getZ(i);if(Math.abs(px)+Math.abs(pz)<1e-6)continue;const j=((Math.round((Math.atan2(pz,px)-Math.PI/8)/(Math.PI/4))%8)+8)%8;p.setX(i,q[j][0]);p.setZ(i,q[j][1])}
 g.computeVertexNormals();return g}
// sangue: decalque irregular com respingos e escorrido
function blood(par,x,y,z,w,h,ry=0,rz=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w*1.3,h*1.3),mSangue());m.position.set(x,y,z+.004);m.rotation.set(0,ry,rz);par.add(m);return m}
// silhueta recortada e chanfrada: pontos [ao longo da arma, para cima], com espessura de lado
function perfil(par,pts,e,c,o){const f=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),b=Math.min(.006,e*.28),g=new THREE.ExtrudeGeometry(f,{depth:e-b*2,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1,steps:1});
  g.translate(0,0,-(e-b*2)/2);g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0)));return add(par,g,c,0,0,0,o)}
function limb(par,L,r1,r2,c,s=6){const m=add(par,prism(r1,r2,L,s),c,0,-L/2,0);return m}

// esqueleto humanoide reaproveitável (rig)
function rig(o){
 const r={root:G()};const lr=o.limbR||1,om=o.ombro||.31,qd=o.quadril||.11;
 r.hips=G(r.root,0,.98,0);
 const pel=add(r.hips,prism(.2,.17,.2),o.pants,0,0,0);pel.scale.z=.7;
 r.spine=G(r.hips,0,.08,0);
 const tor=add(r.spine,prism(.27,.21,.56),o.shirt,0,.28,0);tor.scale.z=.62;r.torso=tor;
 r.chest=G(r.spine,0,.56,0);
 add(r.chest,prism(.07,.08,.14),o.skin,0,.06,0);
 r.head=G(r.chest,0,.13,0);
 const hd=add(r.head,Ico(.165,1),o.skin,0,.12,.01);hd.scale.set(.95,1.12,1.05);r.skull=hd;
 r.jawM=add(r.head,Box(.13,.08,.1),o.skin,0,.0,.06);// mandíbula
 for(const s of[-1,1]){
  const sh=G(r.chest,s*om,-.03,0);add(sh,Ico(.085),o.sleeve||o.shirt,0,0,0);
  limb(sh,.3,.075*lr,.06*lr,o.sleeve||o.shirt);const el=G(sh,0,-.3,0);
  limb(el,.27,.058*lr,.045*lr,o.fore||o.sleeve||o.shirt);const hn=G(el,0,-.27,0);
  add(hn,Box(.075,.1,.045),o.hand||o.skin,0,-.05,0);add(hn,Box(.025,.05,.03),o.hand||o.skin,s*-.045,-.035,.02).rotation.z=s*.4;
  for(let d=0;d<4;d++)add(hn,Box(.017,.06,.022),o.hand||o.skin,-.027+d*.018,-.115,.006).rotation.x=-.25;
  const hp=G(r.hips,s*qd,-.02,0);limb(hp,.45,.1*lr,.075*lr,o.pants);const kn=G(hp,0,-.45,0);
  limb(kn,.43,.074*lr,.055*lr,(s<0?o.shinL:o.shinR)||o.pants);const ft=G(kn,0,-.43,0);
  add(ft,Box(.12,.09,.25),(s<0?o.footL:o.footR)||o.shoe,0,-.045,.05);
  r[s<0?'armL':'armR']={sh,el,hn};r[s<0?'legL':'legR']={hp,kn,ft};
 }
 r.root.userData.rig=r;return r;
}
function eyes(par,y,z,sep,c,o){const a=add(par,Box(.045,.03,.02),c,-sep,y,z,o),b=add(par,Box(.045,.03,.02),c,sep,y,z,o);return[a,b]}

// ---------- 1. Sobrevivente ----------
function sobrevivente(op={}){
 const BL=op.blusa??0x4b5236,SH=op.short,PE=0xc99673,BL2=new THREE.Color(BL).multiplyScalar(.74).getHex();
 const r=rig({skin:PE,shirt:BL,sleeve:BL,pants:SH??0x26324a,shoe:0x2e2118,shinL:SH!=null?PE:undefined,shinR:SH!=null?PE:undefined,limbR:op.fem?.86:1});
 if(SH!=null)for(const k of['legL','legR']){add(r[k].kn,prism(.083,.08,.1),SH,0,-.02,0);add(r[k].kn,prism(.066,.064,.1),0xb9b4a2,0,-.37,0)}
 if(op.fem){r.torso.scale.set(.9,1,.6);add(r.head,Ico(.14,1),0x2a1a10,0,.14,-.09).scale.set(1.15,1.25,.8);const rabo=add(r.head,Cone(.085,.42,6),0x2a1a10,0,-.04,-.22);rabo.rotation.x=Math.PI+.35;for(const s of[-1,1])add(r.head,Box(.035,.24,.08),0x2a1a10,s*.165,.1,-.02)}
 const{chest,head,spine,hips}=r;
 // jaqueta: gola, zíper, bolsos, camisa por baixo
 add(spine,Box(.12,.42,.02),0x7a2c22,0,.3,.142);add(spine,Box(.012,.44,.012),0x9a9a8a,0,.3,.153);
 for(const s of[-1,1]){add(spine,Box(.1,.08,.02),BL2,s*.12,.15,.14);add(chest,Box(.13,.06,.18),BL2,s*.16,.02,0).rotation.z=s*.25}
 add(hips,Box(.36,.05,.26),0x2a1d14,0,.08,0);add(hips,Box(.06,.05,.02),0xa08a4a,0,.08,.135);
 // cachecol
 const sc=add(chest,new THREE.TorusGeometry(.1,.04,4,8),0x6e1414,0,.07,0);sc.rotation.x=Math.PI/2;
 add(chest,Box(.07,.22,.03),0x6e1414,.06,-.08,.15).rotation.z=.15;
 // rosto
 for(const s of[-1,1]){add(head,Ico(.026),0xf1ece2,s*.058,.15,.158).scale.set(1.2,.8,.5);add(head,Ico(.013),0x2a1c12,s*.056,.149,.174);add(head,Ico(.004),0xffffff,s*.052,.155,.186,glow(0xffffff,1))}
 add(head,Ico(.024),0xb88563,0,.097,.19);for(const s of[-1,1]){add(spine,Box(.07,.1,.06),0x3a2a1c,s*.17,-.02,.12);const ft=r[s<0?'legL':'legR'].ft;add(ft,Box(.135,.03,.27),0x14100c,0,-.083,.05);add(ft,prism(.068,.068,.05,6),0x3a2a1c,0,.015,0)}add(head,Box(.06,.015,.02),0x2b1d14,-.06,.19,.165);add(head,Box(.06,.015,.02),0x2b1d14,.06,.19,.165);
 add(head,Cone(.025,.07,4),0xb88563,0,.11,.19).rotation.x=Math.PI/2;add(head,Box(.06,.012,.02),0x7a4a3a,0,.04,.165);
 for(const s of[-1,1])add(head,Box(.03,.06,.04),0xb88563,s*.16,.12,0);
 // cabelo bagunçado + barba por fazer
 for(let i=0;i<11;i++){const a=i/11*Math.PI*2;add(head,Ico(.07),0x2a1a10,Math.cos(a)*.1,.25+Math.random()*.03,Math.sin(a)*.09-.02)}
 add(head,Ico(.11),0x2a1a10,0,.27,-.03);if(!op.fem)add(head,Box(.15,.05,.04),0x3a2a20,0,.03,.15);
 // mochila com saco de dormir
 const bp=add(spine,Box(.34,.4,.16),0x5a4630,0,.3,-.2);add(spine,Box(.26,.15,.05),0x4a3826,0,.2,-.29);
 const roll=add(spine,new THREE.CylinderGeometry(.07,.07,.42,7),0x5e2a2a,0,.56,-.2);roll.rotation.z=Math.PI/2;
 for(const s of[-1,1])add(spine,Box(.04,.45,.02),0x2a1d14,s*.13,.32,.14);
 // braço esquerdo: lampião
 r.armL.sh.rotation.set(-.55,0,.12);r.armL.el.rotation.x=-1.05;
 const lan=G(r.armL.hn,0,-.12,0);lan.rotation.x=1.6;
 const FZ={metalness:.7,roughness:.45},FE=0x2a2622,LT=0xa8823c;
 add(lan,new THREE.TorusGeometry(.045,.007,4,8),FE,0,.055,0,FZ);add(lan,Box(.01,.035,.01),FE,0,.006,0,FZ);
 add(lan,Cone(.095,.06,6),FE,0,-.03,0,FZ);add(lan,prism(.088,.088,.016,6),LT,0,-.062,0,FZ);add(lan,Cone(.018,.035,4),LT,0,.008,0,FZ);
 add(lan,prism(.06,.066,.14,6),0xffc46a,0,-.14,0,{transparent:true,opacity:.34,emissive:0xff9a2a,emissiveIntensity:.9,depthWrite:false});
 const chama=add(lan,Cone(.027,.085,5),0xffe2a0,0,-.14,0,glow(0xffa030,3));add(lan,prism(.016,.02,.03,6),LT,0,-.195,0,FZ);
 for(let i=0;i<4;i++){const a=i*1.5708+.785;add(lan,Box(.011,.15,.011),FE,Math.cos(a)*.072,-.14,Math.sin(a)*.072,FZ)}
 for(const y of[-.105,-.175])add(lan,new THREE.TorusGeometry(.073,.005,4,8),LT,0,y,0,FZ).rotation.x=Math.PI/2;
 add(lan,prism(.088,.095,.022,6),LT,0,-.218,0,FZ);add(lan,prism(.07,.08,.025,6),FE,0,-.24,0,FZ);add(lan,Box(.025,.025,.02),LT,.095,-.218,0,FZ);
 const ll=new THREE.PointLight(0xffa040,1.3,4);ll.position.y=-.14;lan.add(ll);r.root.userData.lampiao={no:lan,luz:ll,chama};lan.userData.item=1;
 // braço direito: facão
 r.armR.sh.rotation.set(.2,0,-.08);r.armR.el.rotation.x=-.45;
 const mac=G(r.armR.hn,0,-.08,.01);mac.rotation.x=1.35;r.root.userData.arma=mac;
 add(mac,Box(.035,.13,.03),0x3a2416,0,0,0);add(mac,Box(.06,.015,.04),0x555,0,.07,0);
 add(mac,Box(.015,.48,.07),0x8a8f96,0,.31,.015,{roughness:.35,metalness:.6});blood(mac,.012,.4,.02,.07,.16,Math.PI/2);
 // as outras armas vivem na mesma mão e aparecem quando equipadas
 const armas={facao:G(mac),faca:G(mac),pau:G(mac),taco:G(mac),machado:G(mac),cajado:G(mac),grimorio:G(mac),besta:G(mac),revolver:G(mac),escopeta:G(mac),rifle:G(mac),bazuca:G(mac),serra:G(mac)};for(const m of mac.children.filter(o=>o.isMesh))armas.facao.add(m);
 // facão: lâmina com barriga e ponta cortada, fio claro, cabo de madeira rebitado
 {const g=armas.facao,F={metalness:.3,roughness:.38},sujo=g.children.slice();for(const m of sujo)g.remove(m);
  perfil(g,[[.075,-.014],[.3,-.022],[.47,-.03],[.56,-.012],[.585,.02],[.53,.062],[.4,.07],[.22,.055],[.075,.036]],.011,0x767c84,F);
  perfil(g,[[.09,.034],[.22,.05],[.4,.065],[.53,.057],[.578,.022],[.545,.07],[.4,.082],[.22,.067],[.09,.045]],.006,0xc8ced4,F);
  add(g,Box(.016,.36,.012),0x4c5056,0,.28,-.004,F);blood(g,.012,.44,.03,.06,.15,Math.PI/2);
  perfil(g,[[-.095,-.035],[-.07,-.018],[.055,-.02],[.06,.026],[-.06,.028],[-.1,.012]],.028,0x5a361e);
  for(const y of[-.045,.015])add(g,prism(.007,.007,.04,6),0xc9a24a,0,y,.004,F).rotation.z=Math.PI/2;
  perfil(g,[[.056,-.032],[.076,-.034],[.08,.05],[.058,.048]],.036,0x34343a,F)}
 // faca de caça: dois gumes com nervura, guarda e pomo
 {const g=armas.faca,F={metalness:.3,roughness:.35};perfil(g,[[.06,-.016],[.2,-.026],[.325,.006],[.22,.036],[.06,.028]],.008,0xaab0b6,F);
  add(g,Box(.013,.2,.007),0x6a7076,0,.17,.006,F);perfil(g,[[.042,-.045],[.062,-.04],[.062,.052],[.042,.058]],.026,0x8a6a30,F);
  add(g,prism(.017,.02,.11,6),0x3a2416,0,-.013,.006);for(let i=0;i<4;i++)add(g,prism(.022,.022,.008,6),0x1c120c,0,-.05+i*.025,.006);add(g,Ico(.025),0x8a6a30,0,-.08,.006,F)}
 {const g=armas.pau;seg(g,[0,-.09,0],[.012,.3,0],.022,.03,0x5a3e26);seg(g,[.012,.3,0],[-.008,.62,.01],.03,.036,0x6a4a2e);seg(g,[.008,.33,0],[.09,.42,.02],.014,.006,0x4a3220);add(g,Box(.07,.05,.07),0x3a2a1a,-.008,.62,.01)}
 {const g=armas.taco;add(g,prism(.032,.026,.03,8),0x3c2818,0,-.1,0);add(g,prism(.02,.022,.2,8),0x2a2a30,0,.01,0);add(g,prism(.048,.022,.34,8),0xc89458,0,.28,0);add(g,prism(.05,.048,.22,8),0xd2a064,0,.56,0);add(g,prism(.03,.05,.03,8),0xb88450,0,.685,0)}
 {const g=armas.machado,F={metalness:.3,roughness:.4};add(g,prism(.021,.027,.86,6),0x5a3a24,0,.24,0);for(let i=0;i<5;i++)add(g,prism(.031,.031,.022,6),0x24170e,0,-.13+i*.036,0);add(g,prism(.032,.026,.03,6),0x34343a,0,-.19,0,F);
  perfil(g,[[.52,.02],[.5,.1],[.4,.19],[.47,.235],[.58,.25],[.69,.21],[.74,.15],[.66,.1],[.68,.02]],.026,0x5c626a,F);
  perfil(g,[[.4,.19],[.47,.255],[.58,.275],[.7,.228],[.755,.16],[.74,.15],[.69,.21],[.58,.25],[.47,.235]],.01,0xc4cad0,F);
  perfil(g,[[.55,-.02],[.585,-.17],[.62,-.02]],.022,0x5c626a,F);perfil(g,[[.5,-.034],[.69,-.034],[.69,.034],[.5,.034]],.052,0x34343a,F);add(g,Cone(.018,.08,4),0x8a9098,0,.73,0,F);blood(g,.022,.58,.19,.1,.14,Math.PI/2)}
 {const g=armas.besta,F={metalness:.3,roughness:.4};add(g,Box(.055,.6,.07),0x4a3020,0,.18,0);add(g,Box(.07,.16,.09),0x36241a,0,-.08,0);add(g,Box(.03,.09,.05),0x2a2a30,0,.05,-.06,F);for(const s of[-1,1]){seg(g,[0,.42,.02],[s*.17,.39,.02],.022,.016,0x5c5c66);seg(g,[s*.17,.39,.02],[s*.28,.31,.02],.016,.01,0x5c5c66);seg(g,[s*.28,.31,.02],[0,.14,.04],.004,.004,0xd8d0b8)}
  add(g,Box(.014,.42,.014),0x9a7a4a,0,.34,.045);add(g,Cone(.022,.07,4),0xb8bec4,0,.58,.045,F)}
 // revólver: cabo curvado, armação, tambor com seis câmaras, cão e guarda do gatilho
 {const g=armas.revolver,F={metalness:.3,roughness:.34};perfil(g,[[-.02,-.002],[.035,-.012],[-.015,-.085],[-.06,-.115],[-.095,-.095],[-.07,-.055],[-.045,.012]],.032,0x6a3c20);
  perfil(g,[[-.045,.005],[.03,-.015],[.2,-.012],[.2,.012],[.17,.016],[.17,.058],[.02,.06],[-.025,.04]],.026,0x565a64,F);
  add(g,prism(.04,.04,.092,12),0x767a84,0,.095,.024,F);for(let i=0;i<6;i++){const q=i*1.047;add(g,Box(.012,.064,.012),0x2a2c32,Math.cos(q)*.037,.09,.024+Math.sin(q)*.037,F)}
  add(g,prism(.016,.017,.22,8),0x3c3f47,0,.28,.042,F);add(g,Box(.014,.19,.014),0x2c2e34,0,.265,.017,F);add(g,prism(.021,.021,.016,8),0x24262a,0,.39,.042,F);
  perfil(g,[[.36,.054],[.385,.054],[.378,.078]],.006,0x1c1c20,F);perfil(g,[[-.03,.05],[0,.058],[-.025,.092],[-.048,.084]],.01,0x2a2c30,F);
  const t=add(g,new THREE.TorusGeometry(.027,.005,4,10,Math.PI),0x2a2c30,0,.04,-.015,F);t.rotation.set(0,Math.PI/2,0);t.rotateZ(Math.PI);add(g,Box(.008,.01,.028),0x1c1c20,0,.035,-.025,F)}
 // escopeta 12: coronha de madeira, culatra, dois canos, telha e guarda do gatilho
 {const g=armas.escopeta,F={metalness:.3,roughness:.36};perfil(g,[[.005,.03],[-.1,.012],[-.3,.006],[-.315,-.115],[-.25,-.12],[-.13,-.062],[-.05,-.066],[.01,-.03]],.044,0x6e4222);
  perfil(g,[[-.318,.008],[-.298,.008],[-.313,-.117],[-.333,-.113]],.05,0x1c1410);perfil(g,[[0,-.035],[.16,-.032],[.18,.03],[.11,.046],[0,.038]],.058,0x4c5058,F);
  for(const x of[-.019,.019]){add(g,prism(.019,.019,.46,10),0x33363e,x,.4,.02,F);add(g,prism(.022,.022,.018,10),0x1c1e22,x,.63,.02,F);add(g,prism(.012,.012,.004,8),0x050506,x,.641,.02)}
  add(g,Box(.01,.44,.012),0x24262c,0,.4,.042,F);add(g,Ico(.008),0xd8b050,0,.615,.054,F);perfil(g,[[.2,.004],[.42,.004],[.4,-.042],[.22,-.046]],.062,0x7a4c28);for(let i=0;i<5;i++)add(g,Box(.066,.008,.034),0x3c2414,0,.25+i*.032,-.024);
  const t=add(g,new THREE.TorusGeometry(.036,.006,4,10,Math.PI),0x2a2c30,0,.055,-.034,F);t.rotation.set(0,Math.PI/2,0);t.rotateZ(Math.PI);add(g,Box(.008,.012,.03),0xc9a24a,0,.05,-.048,F);add(g,Box(.014,.035,.016),0x24262c,0,.015,.052,F)}
 // rifle de caça: coronha inteiriça, ferrolho, luneta com lente e bandoleira
 {const g=armas.rifle,F={metalness:.3,roughness:.36};perfil(g,[[.43,.002],[.2,.008],[0,.012],[-.08,-.008],[-.33,-.018],[-.345,-.135],[-.29,-.138],[-.11,-.07],[-.04,-.088],[.02,-.046],[.2,-.032],[.43,-.018]],.038,0x5c3a1e);
  perfil(g,[[-.348,-.016],[-.328,-.016],[-.343,-.137],[-.363,-.133]],.044,0x1c1410);add(g,prism(.021,.021,.22,8),0x4c5058,0,.1,.026,F);add(g,prism(.012,.016,.52,8),0x2c2f36,0,.465,.026,F);add(g,prism(.017,.017,.03,8),0x16171a,0,.73,.026,F);
  seg(g,[.015,.07,.028],[.07,.06,.004],.006,.006,0x9aa0a8);add(g,Ico(.016),0x9aa0a8,.076,.058,0,F);
  add(g,prism(.021,.021,.2,10),0x18191d,0,.12,.085,F);for(const[y,r]of[[.235,.031],[.01,.027]])add(g,prism(r,r,.045,10),0x18191d,0,y,.085,F);add(g,prism(.024,.024,.004,10),0x3a8aa8,0,.26,.085,glow(0x2a7a98,.8));for(const y of[.065,.175])add(g,Box(.016,.022,.04),0x4c5058,0,y,.055,F);
  perfil(g,[[.05,-.03],[.12,-.03],[.115,-.085],[.065,-.09]],.026,0x2a2c32,F);const t=add(g,new THREE.TorusGeometry(.028,.005,4,10,Math.PI),0x2a2c30,0,.01,-.05,F);t.rotation.set(0,Math.PI/2,0);t.rotateZ(Math.PI);
  for(const y of[.43,.3])add(g,prism(.026,.026,.018,8),0x2a2c32,0,y,.008,F);seg(g,[0,.4,-.025],[0,.12,-.082],.006,.006,0x3a2616);seg(g,[0,.12,-.082],[0,-.26,-.125],.006,.006,0x3a2616)}
 // motosserra: motor com tampa, escapamento, alças e sabre com corrente dentada
 {const g=armas.serra,F={metalness:.4,roughness:.45},V=0xc8501a,E=0x26262c;add(g,Box(.13,.24,.15),V,0,.12,.01,F);add(g,Box(.14,.1,.11),E,0,.04,.01,F);add(g,Box(.11,.09,.04),0xe07a2a,0,.17,.1,F);add(g,prism(.03,.03,.03,8),E,.075,.17,.02,F).rotation.z=1.5708;
  seg(g,[0,.02,.09],[0,.02,.2],.014,.014,E);seg(g,[0,.02,.2],[0,.22,.2],.014,.014,E);seg(g,[0,.22,.2],[0,.23,.08],.014,.014,E);seg(g,[0,0,-.06],[0,-.12,-.06],.016,.016,E);seg(g,[0,-.12,-.06],[0,-.1,.05],.016,.016,E);add(g,prism(.018,.022,.1,6),0x6a6a72,-.07,.06,.09,F);
  perfil(g,[[.24,-.045],[.76,-.04],[.8,-.02],[.81,.01],[.8,.04],[.76,.058],[.24,.063]],.016,0xaeb4bc,F);perfil(g,[[.28,-.005],[.72,0],[.72,.018],[.28,.023]],.02,0x6a6e76,F);
  g.userData.dentes=[];for(let i=0;i<12;i++){const y=.27+i*.043;g.userData.dentes.push([add(g,Box(.024,.022,.022),0x3a3c42,0,y,.07,F),1],[add(g,Box(.024,.022,.022),0x3a3c42,0,y,-.052,F),-1]);g.userData.dentes[i*2][0].rotation.x=.6;g.userData.dentes[i*2+1][0].rotation.x=-.6}blood(g,.014,.55,.02,.07,.2,Math.PI/2)}
 // bazuca: tubo com bocas alargadas, ombreira, mira, empunhaduras e foguete com aletas
 {const g=armas.bazuca,F={metalness:.3,roughness:.5},V=0x55683a,E=0x33402a;add(g,prism(.072,.072,.9,12),V,0,.22,.05,F);add(g,prism(.072,.105,.12,12),E,0,-.28,.05,F);add(g,prism(.09,.076,.07,12),E,0,.69,.05,F);
  for(const y of[-.2,.1,.5])add(g,prism(.082,.082,.035,12),E,0,y,.05,F);add(g,prism(.074,.074,.06,12),0xd8b030,0,.58,.05);add(g,prism(.04,.04,.1,10),0x6a7050,0,.76,.05,F);add(g,Cone(.062,.13,10),0xb83420,0,.87,.05);
  for(let i=0;i<4;i++){const q=i*Math.PI/2+.785;const al=add(g,Box(.006,.07,.045),0x2a2c26,Math.cos(q)*.055,.75,.05+Math.sin(q)*.055,F);al.rotation.y=Math.PI/2-q}
  perfil(g,[[-.03,-.015],[.035,-.015],[-.005,-.11],[-.065,-.1]],.034,0x2c2620);perfil(g,[[.26,-.015],[.31,-.015],[.29,-.095],[.245,-.09]],.032,0x2c2620);perfil(g,[[-.2,-.012],[-.06,-.012],[-.075,-.05],[-.19,-.05]],.09,0x5a3a22);
  perfil(g,[[.2,.115],[.3,.115],[.29,.165],[.21,.165]],.016,0x22241e,F);add(g,Box(.012,.012,.05),0x22241e,0,.45,.145,F);add(g,Ico(.008),0xff6040,0,.45,.175,glow(0xff4020,1.5))}
 {const g=armas.cajado;seg(g,[0,-.55,0],[.015,.2,0],.02,.026,0x3a281a);seg(g,[.015,.2,0],[-.012,.72,0],.026,.03,0x4a3422);for(let i=0;i<3;i++){const a=i*2.09;seg(g,[-.012,.72,0],[Math.cos(a)*.09,.86,Math.sin(a)*.09],.018,.012,0x4a3422);seg(g,[Math.cos(a)*.09,.86,Math.sin(a)*.09],[Math.cos(a)*.02,.98,Math.sin(a)*.02],.012,.003,0x4a3422)}
  add(g,Ico(.065),0x7ff4ff,0,.87,0,glow(0x4ae8ff,2.6));for(const y of[0,.55])add(g,prism(.034,.034,.03,6),0xc9a24a,0,y,0,{metalness:.8,roughness:.3})}
 {const g=armas.grimorio,l=G(g,0,.12,0);add(l,Box(.24,.3,.025),0x3a1450,0,0,-.035);add(l,Box(.22,.28,.045),0xd9d2bc,0,0,0);add(l,Box(.24,.3,.02),0x3a1450,0,0,.035);add(l,Ico(.035),0xd070ff,0,0,.055,glow(0xb040ff,2.4));for(const x of[-.1,.1])for(const y of[-.13,.13])add(l,Box(.035,.035,.1),0xc9a24a,x,y,0,{metalness:.8,roughness:.3})}
 for(const k in armas)armas[k].visible=k==='facao';r.root.userData.armas=armas;
 // lanterna de mão: facho moderno no lugar do lampião
 const lant=G(r.armL.hn,0,-.085,.02);{const F={metalness:.75,roughness:.35};add(lant,prism(.032,.032,.2,8),0x1c1e22,0,0,0,F);add(lant,prism(.052,.034,.075,8),0x2a2d33,0,-.135,0,F);add(lant,prism(.043,.043,.012,8),0xf4f8ff,0,-.176,0,glow(0xdfeaff,3.2));add(lant,prism(.035,.035,.02,8),0x8a1c1c,0,.11,0,F);for(let i=0;i<3;i++)add(lant,prism(.035,.035,.008,8),0x4a4e56,0,-.02+i*.035,0,F);add(lant,Box(.018,.035,.016),0xd8a030,0,-.05,.034)}
 lant.visible=false;lant.userData.item=1;r.root.userData.lanterna=lant;
 // pose
 r.legL.hp.rotation.x=-.08;r.legR.hp.rotation.x=.1;r.legR.kn.rotation.x=.12;r.spine.rotation.x=.04;head.rotation.y=.12;
 r.root.userData.tick=t=>{const b=Math.sin(t*1.6);r.chest.scale.setScalar(1+b*.012);r.spine.rotation.x=.04+b*.01;ll.intensity=1.3+Math.sin(t*13)*.15+Math.sin(t*7)*.1;lan.rotation.z=Math.sin(t*1.3)*.08;chama.scale.set(1+Math.sin(t*17)*.12,1+Math.sin(t*11)*.22,1);head.rotation.y=.12+Math.sin(t*.5)*.15};
 return r.root;
}

// ---------- 2. Zumbi ----------
function zumbi(){
 const SK=0x7f9468;
 const r=rig({skin:SK,shirt:0x5d604c,sleeve:0x5d604c,fore:SK,pants:0x353a46,shoe:0x2a1f17,shinR:SK,footL:SK});
 const{head,spine,chest,hips}=r;
 // camisa rasgada e ensanguentada
 blood(spine,.05,.38,.145,.16,.2,0,.3);blood(spine,-.08,.18,.14,.1,.12,0,-.4);blood(chest,.02,-.02,.15,.1,.06);
 for(let i=0;i<5;i++)add(spine,Cone(.03,.08,3),0x5d604c,-.18+i*.09,0,.11).rotation.x=Math.PI;// barra rasgada
 // costelas expostas no flanco
 const hole=add(spine,Box(.02,.2,.15),0x3a0606,.2,.3,.02,WET);hole.rotation.y=.2;
 for(let i=0;i<3;i++)add(spine,Box(.025,.02,.12),0xd9cfb4,.21,.24+i*.06,.02);
 // calça rasgada na canela direita
 add(r.legR.kn,prism(.085,.08,.08),0x353a46,0,-.04,0);for(let i=0;i<4;i++)add(r.legR.kn,Cone(.025,.07,3),0x353a46,Math.cos(i*1.6)*.06,-.1,Math.sin(i*1.6)*.06).rotation.x=Math.PI;
 blood(r.legR.kn,0,-.25,.06,.06,.12);
 // cabeça: boca aberta, olhos amarelos, cabelo ralo, ferida
 eyes(head,.15,.165,.06,0xd8d070,glow(0xc8c050,1.2));add(head,Box(.1,.06,.03),0x1a0505,0,.05,.16);
 for(let i=0;i<4;i++)add(head,Box(.014,.02,.01),0xcfc6a0,-.03+i*.02,.075,.175);
 blood(head,0,.01,.172,.08,.07);add(head,Box(.012,.1,.012),BLOOD,.03,-.04,.17,WET);
 add(head,Cone(.024,.06,4),0x6e8058,0,.11,.19).rotation.x=Math.PI/2;
 for(let i=0;i<5;i++)add(head,Ico(.045),0x2b2a20,R(-.1,.1),.26,R(-.1,.05));
 const wound=add(head,Ico(.06),0x4a0a0a,.11,.2,.06,WET);wound.scale.set(.6,1,.6);
 // pose curvada, braço estendido
 spine.rotation.x=.38;head.rotation.set(-.35,.25,.2);hips.rotation.x=.05;
 r.armR.sh.rotation.set(-1.45,0,.12);r.armR.el.rotation.x=-.25;r.armR.hn.rotation.x=.3;
 r.armL.sh.rotation.set(-.2,0,-.22);r.armL.el.rotation.x=-.15;
 r.legL.hp.rotation.set(-.25,0,-.04);r.legL.kn.rotation.x=.35;r.legR.hp.rotation.set(.1,0,.04);r.legR.kn.rotation.x=.25;r.legR.ft.rotation.x=-.2;
 r.root.position.y=-.05;
 r.root.userData.tick=t=>{spine.rotation.z=Math.sin(t*.9)*.08;r.armR.sh.rotation.x=-1.45+Math.sin(t*1.1)*.12;r.armL.sh.rotation.z=-.22+Math.sin(t*.9+1)*.08;
  head.rotation.z=.2+(Math.sin(t*5.3)>.95?Math.sin(t*40)*.12:0);head.rotation.y=.25+Math.sin(t*.7)*.1};
 return r.root;
}

// ---------- 3. Esqueleto ----------
function esqueleto(){
 const B=0xe2d6b8,D=0x15110c,root=G();
 const hips=G(root,0,.98,0);
 for(const s of[-1,1]){const p=add(hips,Dod(.11),B,s*.08,0,0);p.scale.set(1,.7,.55)}add(hips,Box(.06,.08,.06),B,0,-.04,.04);
 // coluna e costelas
 const spine=G(hips,0,.06,0);
 for(let i=0;i<9;i++)add(spine,Box(.05,.04,.05),B,0,.02+i*.062,-.06);
 const ribs=G(spine,0,0,0);
 for(let i=0;i<5;i++){const rr=.15-Math.abs(i-1.5)*.012,A=Math.PI*1.75;const g=new THREE.TorusGeometry(rr,.018,3,10,A);g.rotateZ(1.5*Math.PI-(A+(2*Math.PI-A)/2));g.rotateX(Math.PI/2);g.scale(1,1,.72);
  const m=add(ribs,g,B,0,.48-i*.075,-.01);m.rotation.x=.25}
 add(ribs,Box(.035,.24,.025),B,0,.4,.11);
 const chest=G(spine,0,.56,0);
 for(const s of[-1,1]){const c=add(chest,Box(.2,.025,.03),B,s*.13,0,.02);c.rotation.z=s*-.15}// clavículas
 add(chest,Box(.04,.1,.04),B,0,.08,-.04);
 // crânio
 const head=G(chest,0,.14,0);
 const cr=add(head,Ico(.15,1),B,0,.13,0);cr.scale.set(.92,1,1.1);
 const jaw=G(head,0,.04,.02);add(jaw,Box(.13,.04,.11),B,0,-.02,.04);
 for(let i=0;i<5;i++){add(head,Box(.016,.022,.012),0xf0e8d2,-.04+i*.02,.06,.15);add(jaw,Box(.016,.02,.012),0xf0e8d2,-.04+i*.02,.01,.095)}
 for(const s of[-1,1]){add(head,Ico(.042),D,s*.05,.15,.125);add(head,Ico(.015),0xff2a2a,s*.05,.15,.15,glow(0xff2020,3))}
 add(head,Cone(.02,.04,3),D,0,.1,.155).rotation.x=Math.PI;
 const eyeL=new THREE.PointLight(0xff2020,.4,1.2);eyeL.position.set(0,.15,.2);head.add(eyeL);
 // elmo enferrujado quebrado
 const helm=add(head,new THREE.SphereGeometry(.165,8,4,0,Math.PI*2,0,Math.PI*.42),0x5a4232,0,.14,0,{roughness:.6,metalness:.5});helm.scale.set(.95,1,1.12);
 add(head,Box(.025,.12,.02),0x5a4232,0,.18,.17,{roughness:.6,metalness:.5});
 // membros ósseos com juntas
 const bone=(par,L)=>{add(par,prism(.022,.018,L,5),B,0,-L/2,0);add(par,Ico(.035),B,0,0,0)};
 const arms={},legs={};
 for(const s of[-1,1]){
  const sh=G(chest,s*.24,-.02,0);bone(sh,.3);const el=G(sh,0,-.3,0);bone(el,.27);const hn=G(el,0,-.27,0);
  add(hn,Box(.06,.05,.02),B,0,-.03,0);for(let f=0;f<4;f++)add(hn,Box(.01,.06,.01),B,-.022+f*.015,-.08,0);add(hn,Box(.01,.045,.01),B,s*-.035,-.05,.012);
  arms[s]={sh,el,hn};
  const hp=G(hips,s*.1,-.04,0);bone(hp,.45);const kn=G(hp,0,-.45,0);bone(kn,.43);add(kn,Ico(.03),B,0,.0,.035);
  const ft=G(kn,0,-.43,0);add(ft,Box(.08,.03,.12),B,0,-.03,.03);for(let f=0;f<3;f++)add(ft,Box(.015,.015,.05),B,-.025+f*.025,-.035,.11);
  legs[s]={hp,kn,ft};
 }
 // trapo e espada enferrujada
 for(let i=0;i<6;i++){const c=add(hips,Box(.07,.22,.012),0x2a2620,-.15+i*.06,-.12,.08-Math.abs(i-2.5)*.02);c.rotation.z=R(-.1,.1)}
 const sw=G(arms[1].hn,0,-.06,.01);sw.rotation.set(1.25,0,-.28);root.userData.arma=sw;
 add(sw,Box(.03,.11,.03),0x3a2a1e,0,0,0);add(sw,Box(.16,.025,.035),0x5a4232,0,.065,0,{metalness:.5,roughness:.6});
 const bl=add(sw,Box(.05,.62,.012),0x7a604a,0,.39,0,{roughness:.55,metalness:.55});add(sw,Cone(.025,.07,4),0x7a604a,0,.73,0,{metalness:.55,roughness:.55});
 for(let i=0;i<3;i++)add(sw,Box(.02,.02,.016),0x0d0e12,.018,.25+i*.15,0);// dentes na lâmina
 // pose
 arms[1].sh.rotation.set(-.35,0,.18);arms[1].el.rotation.x=-.6;arms[-1].sh.rotation.set(.15,0,-.18);arms[-1].el.rotation.x=-.25;
 legs[-1].hp.rotation.x=-.1;legs[1].hp.rotation.x=.12;legs[1].kn.rotation.x=.15;head.rotation.z=-.12;spine.rotation.x=.08;
 root.userData.rig={hips,spine,chest,head,armL:arms[-1],armR:arms[1],legL:legs[-1],legR:legs[1]};
 root.userData.tick=t=>{jaw.rotation.x=Math.max(0,Math.sin(t*6))*.35*(Math.sin(t*.8)>0?1:0);hips.position.y=.98+Math.sin(t*2)*.01;head.rotation.y=Math.sin(t*.6)*.3;eyeL.intensity=.35+Math.sin(t*9)*.1};
 return root;
}

// ---------- 4. Fantasma ----------
function fantasma(){
 const root=G(),body=G(root,0,1.3,0),C=0xbfe6f5;
 const GH={side:THREE.DoubleSide,transparent:true,opacity:.58,emissive:0x3f8fb0,emissiveIntensity:.55,roughness:.6,depthWrite:false};
 const matG=M(C,GH);const gm=(par,geo,x,y,z)=>{const m=add(par,geo,C,x,y,z,GH);m.castShadow=false;return m};
 gm(body,new THREE.CylinderGeometry(.2,.36,.85,7,1,true),0,0,0);
 const tails=[];for(let i=0;i<9;i++){const a=i/9*Math.PI*2,p=G(body,Math.sin(a)*.3,-.42,Math.cos(a)*.3),L=R(.4,.85);gm(p,new THREE.ConeGeometry(.09,L,4,1,true),0,-L/2,0).rotation.x=Math.PI;tails.push(p)}
 const sh=G(body,0,.42,0);gm(sh,new THREE.ConeGeometry(.36,.3,7,1,true),0,.02,0);
 const hood=gm(sh,Ico(.22,0),0,.24,-.03);hood.scale.set(1,1.15,1.1);gm(sh,Cone(.15,.34,5),0,.47,-.1).rotation.x=-.4;
 const face=add(sh,Ico(.15,0),0x020305,0,.22,.08);face.scale.set(.85,1.1,.6);
 eyes(sh,.27,.165,.055,0x7ff4ff,glow(0x5ff0ff,3));const mouth=add(sh,Box(.05,.12,.02),0x000000,0,.13,.17);
 const L=new THREE.PointLight(0x6fe0ff,1.2,4);L.position.set(0,.2,.5);sh.add(L);
 const arms=[];
 for(const s of[-1,1]){const a=G(sh,s*.27,0,0);gm(a,prism(.06,.05,.36),0,-.18,0);const el=G(a,0,-.36,0);gm(el,Cone(.13,.32,6),0,-.12,0);
  limb(el,.3,.035,.028,0xd9e4ea);const hn=G(el,0,-.3,0);add(hn,Box(.05,.05,.02),0xd9e4ea,0,-.02,0);
  for(let f=0;f<4;f++){add(hn,Box(.011,.13,.011),0xd9e4ea,-.02+f*.013,-.1,0).rotation.x=-.2;}
  add(el,prism(.05,.05,.045,8),0x2c2c30,0,-.26,0,{metalness:.7,roughness:.5});
  for(let k=0;k<4;k++){const lk=add(el,new THREE.TorusGeometry(.028,.008,4,8),0x2c2c30,s*.03,-.3-k*.045,0,{metalness:.7,roughness:.5});lk.rotation.y=k%2?Math.PI/2:0}
  a.rotation.set(s<0?-1.05:-1.3,0,s*-.15);el.rotation.x=-.2;arms.push(a)}
 root.userData.tick=t=>{body.position.y=1.3+Math.sin(t*1.5)*.08;tails.forEach((p,i)=>{p.rotation.x=Math.sin(t*2+i)*.25;p.rotation.z=Math.cos(t*1.7+i)*.2});
  matG.opacity=.52+Math.sin(t*3.1)*.08+(Math.sin(t*17)>.97?-.25:0);mouth.scale.y=1+Math.sin(t*2.2)*.35;L.intensity=1+Math.sin(t*5)*.25;
  arms[0].rotation.x=-1.05+Math.sin(t*1.2)*.1;arms[1].rotation.x=-1.3+Math.sin(t*1.2+1)*.1};
 return root;
}

// ---------- 5. Vampiro ----------
function vampiro(){
 const SK=0xd9d2d8,BLK=0x0c0a0e,RED=0x6a0a12;
 const r=rig({skin:SK,shirt:0x1a1418,sleeve:0x161216,fore:0x161216,pants:0x141216,shoe:0x0e0c0e,hand:SK});
 const{head,chest,spine}=r;
 add(spine,Box(.2,.45,.02),0x5a0e16,0,.3,.142);for(let i=0;i<3;i++)add(spine,Box(.02,.02,.01),0xc9a24a,0,.18+i*.09,.155,{metalness:.8,roughness:.3});
 for(let i=0;i<4;i++)add(chest,Box(.1-i*.014,.035,.03),0xe8e4dc,0,-.03-i*.045,.155);
 const med=add(chest,new THREE.CylinderGeometry(.035,.035,.01,8),0xc9a24a,0,-.25,.165,{metalness:.8,roughness:.3});med.rotation.x=Math.PI/2;add(chest,Ico(.016),RED,0,-.25,.175,glow(0xff1a2a,1.5));
 // rosto: olhos vermelhos, orelhas pontudas, presas, sangue
 const ey=eyes(head,.15,.165,.06,0xff2a2a,glow(0xff1a1a,2.5));
 for(const s of[-1,1]){add(head,Box(.07,.015,.02),0x0b0a0c,s*.06,.195,.165).rotation.z=s*-.3;const e=add(head,Cone(.035,.14,4),SK,s*.17,.16,-.01);e.rotation.z=s*-1.15}
 add(head,Cone(.024,.09,4),0xc9bfc6,0,.11,.19).rotation.x=Math.PI/2;add(head,Box(.07,.015,.02),0x3a0a10,0,.05,.168);
 for(const s of[-1,1])add(head,Cone(.011,.045,4),0xf4f0e8,s*.022,.03,.172).rotation.x=Math.PI;
 add(head,Box(.012,.09,.012),BLOOD,.032,.0,.17,WET);add(head,Ico(.014),BLOOD,.032,-.05,.17,WET);
 const hair=add(head,Ico(.175,1),0x0b0a0c,0,.18,-.03);hair.scale.set(1.02,.72,1.12);add(head,Cone(.045,.09,3),0x0b0a0c,0,.235,.14).rotation.x=Math.PI*1.15;
 // capa com forro vermelho e gola alta
 const cape=G(chest,0,.02,-.17),capeP=[];
 for(let i=0;i<7;i++){const a=(i-3)/3,p=G(cape,a*.28,0,-Math.abs(a)*.02);p.userData.b=[.14+Math.abs(a)*.06,a*.2];p.rotation.set(p.userData.b[0],0,p.userData.b[1]);
  add(p,Box(.17,1.45,.015),BLK,0,-.72,-.01);add(p,Box(.16,1.44,.01),RED,0,-.72,.005);add(p,Cone(.085,.13,3),BLK,0,-1.5,-.01).rotation.x=Math.PI;capeP.push(p)}
 for(const s of[-1,1]){const c=G(chest,s*.12,.04,-.13);c.rotation.set(-.25,s*.35,s*.35);add(c,Box(.17,.34,.015),BLK,0,.17,0);add(c,Box(.16,.32,.01),RED,0,.17,.012)}
 // garras
 for(const k of['armL','armR'])for(let f=0;f<4;f++){add(r[k].hn,Box(.013,.1,.013),SK,-.022+f*.015,-.13,.0);add(r[k].hn,Cone(.008,.03,3),0x2a1a22,-.022+f*.015,-.19,0).rotation.x=Math.PI}
 // pose: abre a capa com um braço e ameaça com a outra mão
 r.armL.sh.rotation.set(-.35,0,-.95);r.armL.el.rotation.x=-.5;capeP[0].userData.b=[.5,-.75];capeP[1].userData.b=[.35,-.45];
 r.armR.sh.rotation.set(-1.05,0,.2);r.armR.el.rotation.x=-.95;r.armR.hn.rotation.x=.5;
 head.rotation.x=.1;r.legL.hp.rotation.set(-.12,0,-.04);r.legR.hp.rotation.set(.1,0,.04);
 r.root.userData.tick=t=>{capeP.forEach((p,i)=>{p.rotation.x=p.userData.b[0]+Math.sin(t*1.3+i*.6)*.05;p.rotation.z=p.userData.b[1]+Math.sin(t*.9+i)*.02});
  r.chest.scale.setScalar(1+Math.sin(t*1.2)*.01);ey.forEach(e=>e.material.emissiveIntensity=2.2+Math.sin(t*4)*.6);head.rotation.y=Math.sin(t*.5)*.2};
 return r.root;
}

// ---------- 6. Lobisomem ----------
function lobisomem(){
 const F=0x4a3b30,F2=0x33281f;
 const r=rig({ombro:.38,quadril:.16,skin:F,shirt:F,sleeve:F,fore:F,pants:0x2b3550,shoe:F2,hand:0x2a221c,limbR:1.55,shinL:F,shinR:F});
 const{root,head,spine,hips}=r;r.skull.visible=false;r.jawM.visible=false;
 const ch=add(spine,Ico(.3,1),F,0,.42,.03);ch.scale.set(1.25,.9,.85);const bel=add(spine,Ico(.2,1),0x5c4b3c,0,.16,.04);bel.scale.set(1,1,.8);
 for(let i=0;i<16;i++){const a=R(-1.3,1.3),c=add(spine,Cone(.06,R(.15,.28),4),F2,Math.sin(a)*.26,R(.2,.7),-Math.cos(a)*.2);c.rotation.set(-1.2+R(-.3,.3),0,a*.6)}
 for(const k of['armL','armR'])for(let i=0;i<4;i++){const c=add(r[k].sh,Cone(.05,.18,4),F2,R(-.06,.06),R(-.05,.05),-.08);c.rotation.x=-1.4;
   const d=add(r[k].el,Cone(.04,.14,4),F2,0,-.1-i*.05,-.07);d.rotation.x=-1.9}
 for(const k of['legL','legR'])for(let i=0;i<5;i++)add(r[k].hp,Cone(.03,.08,3),0x2b3550,Math.cos(i*1.25)*.1,-.36,Math.sin(i*1.25)*.09).rotation.x=Math.PI;
 // cabeça de lobo
 const w=G(head,0,.13,0);
 const cr=add(w,Ico(.2,1),F,0,.02,-.03);cr.scale.set(1,.9,1.05);
 const sn=add(w,prism(.065,.11,.27,4),F,0,-.04,.2);sn.rotation.x=Math.PI/2;add(w,Box(.07,.05,.05),0x0b0909,0,-.01,.34);
 for(const s of[-1,1]){for(let i=0;i<3;i++)add(w,Cone(.012,.05,3),0xf0e6cc,s*.045,-.1,.3-i*.05).rotation.x=Math.PI;
  add(w,Box(.09,.025,.05),0x1c1612,s*.075,.08,.16).rotation.z=s*.35;add(w,Box(.04,.025,.02),0xffc21a,s*.075,.05,.175,glow(0xffb000,2.6));
  const e=add(w,Cone(.065,.22,4),F,s*.12,.22,-.05);e.rotation.z=s*-.3;add(w,Cone(.035,.13,4),0x8a5a50,s*.118,.2,-.02).rotation.z=s*-.3}
 const jaw=G(w,0,-.1,.06);add(jaw,Box(.12,.04,.24),F2,0,-.01,.12);add(jaw,Box(.08,.012,.18),0x7a1c24,0,.014,.1);
 for(const s of[-1,1])for(let i=0;i<3;i++)add(jaw,Cone(.011,.045,3),0xf0e6cc,s*.04,.03,.2-i*.05);
 blood(jaw,0,-.02,.245,.09,.05);blood(w,.03,-.06,.335,.06,.05);blood(spine,-.06,.5,.27,.14,.12,0,.3);
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const m=add(head,Cone(.06,.22,4),F2,Math.cos(a)*.16,.0,Math.sin(a)*.12-.06);m.rotation.set(Math.sin(a)*-1.1-.6,0,Math.cos(a)*-.9)}
 // garras
 for(const k of['armL','armR']){r[k].hn.scale.setScalar(1.4);for(let f=0;f<4;f++)add(r[k].hn,Cone(.012,.08,3),0xd8ccb0,-.03+f*.02,-.13,.01).rotation.x=Math.PI}
 for(const k of['legL','legR'])for(let f=0;f<3;f++){const c=add(r[k].ft,Cone(.014,.06,3),0xd8ccb0,-.035+f*.035,-.06,.19);c.rotation.x=Math.PI/2}
 // cauda
 let prev=G(hips,0,0,-.15);const tail=[prev];for(let i=0;i<5;i++){add(prev,Ico(.085-i*.012),i%2?F:F2,0,0,-.06);const n=G(prev,0,0,-.1);prev=n;tail.push(n)}
 // pose curvada e digitígrada
 root.scale.setScalar(1.3);root.position.y=-.15;spine.rotation.x=.45;head.rotation.x=-.5;
 for(const k of['legL','legR']){r[k].hp.rotation.x=-.55;r[k].kn.rotation.x=1;r[k].ft.rotation.x=-.45}r.legL.hp.rotation.z=-.05;r.legR.hp.rotation.z=.05;
 r.armL.sh.rotation.set(-.55,0,-.3);r.armR.sh.rotation.set(-.55,0,.3);for(const k of['armL','armR']){r[k].el.rotation.x=-.65;r[k].hn.rotation.x=.3}
 root.userData.tick=t=>{const b=Math.sin(t*2.4);ch.scale.set(1.25+b*.03,.9+b*.025,.85);jaw.rotation.x=.3+Math.max(0,Math.sin(t*1.3))*.25;
  tail.forEach((s,i)=>{s.rotation.y=Math.sin(t*2-i*.5)*.25;s.rotation.x=i?.15:-.35});w.rotation.y=Math.sin(t*.8)*.2;r.armR.sh.rotation.x=-.55+Math.sin(t*1.1)*.08};
 return root;
}

// ---------- utilitários extras ----------
// cilindro ligando dois pontos
function seg(par,a,b,r1,r2,c,s=5,o){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),m=add(par,prism(r2,r1,d.length(),s),c,0,0,0,o);
 m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
// faixas enroladas num trecho vertical (de y0 a y1, raio r0 a r1)
function wrap(par,y0,y1,r0,r1,n,cols,zs=1,s=8){for(let i=0;i<n;i++){const k=(i+.5)/n,r=r0+(r1-r0)*k,m=add(par,prism(r,r,Math.abs(y1-y0)/n*.86,s),cols[i%cols.length],0,y0+(y1-y0)*k,0);m.scale.z=zs;m.rotation.set(R(-.12,.12),0,R(-.14,.14))}}
function wrapBody(r,cols,e=.012){wrap(r.spine,0,.56,.21+e,.27+e,9,cols,.66);
 for(const k of['armL','armR']){wrap(r[k].sh,0,-.3,.075+e,.06+e,5,cols);wrap(r[k].el,0,-.27,.058+e,.045+e,5,cols)}
 for(const k of['legL','legR']){wrap(r[k].hp,0,-.45,.1+e,.075+e,6,cols);wrap(r[k].kn,0,-.43,.074+e,.055+e,6,cols)}}
function motosserra(par,corpo){const g=G(par),F={metalness:.7,roughness:.4};
 add(g,Box(.17,.2,.26),corpo,0,0,0);add(g,Box(.12,.06,.14),0x1c1c1e,0,.12,-.02);add(g,prism(.045,.045,.05,8),0x2a2a2c,.11,0,0).rotation.z=Math.PI/2;
 add(g,new THREE.TorusGeometry(.09,.016,4,10,Math.PI),0x1c1c1e,0,.1,.08);add(g,Box(.045,.045,.13),0x1c1c1e,0,-.02,-.18);
 add(g,Box(.028,.13,.62),0x8c9096,0,-.02,.43,F);add(g,prism(.065,.065,.028,10),0x8c9096,0,-.02,.74,F).rotation.z=Math.PI/2;
 const dentes=[];for(let i=0;i<11;i++)for(const s of[-1,1]){const d=add(g,Cone(.017,.042,3),0x4a4c50,0,-.02+s*.08,.15+i*.058,F);if(s<0)d.rotation.x=Math.PI;d.userData.z=d.position.z;dentes.push(d)}
 blood(g,.018,-.02,.52,.28,.09,Math.PI/2);blood(g,-.018,.01,.62,.18,.07,Math.PI/2);
 g.userData.run=t=>dentes.forEach(d=>d.position.z=d.userData.z+(t*.9%.058));return g}
function membrana(par,pts,c,o){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));return add(par,new THREE.ShapeGeometry(s),c,0,0,0,Object.assign({side:THREE.DoubleSide},o))}

// ---------- 7. Múmia ----------
function mumia(){
 const L1=0xb9aa84,L2=0x9c8c66,L3=0xc9bb95,P=[L1,L2,L3],SK=0x4a4030,OURO=0xc9a24a,OM={metalness:.75,roughness:.35};
 const r=rig({skin:SK,shirt:SK,pants:SK,shoe:L2,hand:L1});const{head,chest,spine,hips}=r;
 wrapBody(r,P);wrap(hips,-.1,.1,.2,.22,4,P,.74);wrap(head,-.02,.115,.12,.185,4,P,1.08);wrap(head,.19,.31,.182,.07,4,P,1.08);
 add(head,Box(.24,.07,.02),0x0d0a06,0,.152,.172);
 add(head,Box(.045,.03,.02),0x7dff6a,-.06,.152,.188,glow(0x5dff4a,3));add(head,Box(.035,.012,.02),0x1a140c,.06,.152,.188);
 add(head,Box(.1,.03,.02),0x140d06,.02,.045,.168);for(let i=0;i<4;i++)add(head,Box(.012,.022,.012),0xbfae80,-.015+i*.023,.052,.178);
 add(head,Box(.13,.025,.03),L3,.04,.12,.18).rotation.z=-.45;
 // colar e escaravelho
 const col=add(chest,new THREE.TorusGeometry(.19,.035,4,12),OURO,0,-.02,.02,OM);col.rotation.x=Math.PI/2;col.scale.y=.75;
 const esc=add(chest,Ico(.045),0x1f7a74,0,-.16,.185,glow(0x146a64,1));esc.scale.set(.85,1.2,.5);
 for(const s of[-1,1])add(chest,Box(.09,.02,.012),OURO,s*.07,-.16,.18,OM).rotation.z=s*.3;
 add(hips,Box(.13,.34,.015),0x5a2a1e,0,-.14,.17);add(hips,Box(.13,.03,.018),OURO,0,-.28,.172,OM);
 // tiras soltas
 const tiras=[];const tira=(par,x,y,z,L)=>{const p=G(par,x,y,z);add(p,Box(.045,L,.008),L1,0,-L/2,0);const q=G(p,0,-L,0);add(q,Box(.038,L*.7,.008),L2,0,-L*.35,0);tiras.push(p,q)};
 tira(r.armR.el,0,-.14,-.05,.28);tira(r.armL.el,.02,-.2,0,.22);tira(r.armR.sh,0,-.15,-.07,.2);tira(spine,-.2,.2,.08,.3);tira(hips,.17,-.05,-.1,.34);tira(head,-.15,.08,-.08,.25);
 blood(spine,.07,.3,.185,.1,.13,0,.4);
 r.armR.sh.rotation.set(-1.4,0,.08);r.armR.el.rotation.x=-.2;r.armL.sh.rotation.set(-.95,0,-.1);r.armL.el.rotation.x=-.45;
 spine.rotation.x=.14;head.rotation.z=.16;r.legL.hp.rotation.x=-.28;r.legL.kn.rotation.x=.25;r.legR.hp.rotation.x=.14;r.legR.ft.rotation.y=.35;
 r.root.userData.tick=t=>{tiras.forEach((p,i)=>{p.rotation.x=Math.sin(t*1.7+i)*.16;p.rotation.z=Math.sin(t*1.2+i*2)*.1});spine.rotation.z=Math.sin(t*.8)*.06;
  r.armR.sh.rotation.x=-1.4+Math.sin(t*.9)*.1;r.armL.sh.rotation.x=-.95+Math.sin(t*.9+1.4)*.1;head.rotation.y=Math.sin(t*.45)*.22};
 return r.root;
}

// ---------- 8. Bruxa ----------
function bruxa(){
 const SK=0x8a9a6a,V=0x221430,V2=0x35204a;
 const r=rig({skin:SK,shirt:V,sleeve:V,pants:V,shoe:0x120c0a});const{head,chest,spine,hips}=r;
 add(hips,prism(.19,.42,.86,9),V,0,-.4,0);for(let i=0;i<13;i++){const a=i/13*Math.PI*2;add(hips,Cone(.09,R(.1,.2),3),i%2?V:V2,Math.sin(a)*.36,-.87,Math.cos(a)*.36).rotation.x=Math.PI}
 add(hips,prism(.215,.22,.06,9),0x5a3a1e,0,.06,0);add(hips,Box(.08,.1,.07),0x4a3018,.2,-.02,.1);
 for(let i=0;i<3;i++){add(hips,Ico(.032),[0x3aff8a,0xff3a6a,0x8a6aff][i],-.2+i*.07,-.02,.2,glow([0x1aaf5a,0xaf1a4a,0x5a3acf][i],1.2))}
 add(spine,Box(.1,.12,.02),V2,.1,.2,.15).rotation.z=.3;
 eyes(head,.15,.168,.058,0xffd21a,glow(0xffc000,2));for(const s of[-1,1])add(head,Box(.07,.018,.025),0x22201a,s*.06,.19,.17).rotation.z=s*.35;
 const nz=add(head,Cone(.032,.17,4),SK,0,.09,.23);nz.rotation.x=Math.PI*.62;add(head,Ico(.018),0x5a6a40,.012,.075,.27);
 add(head,Box(.1,.025,.02),0x1a0a10,0,.025,.165);add(head,Box(.014,.025,.012),0xd8d0a0,.022,.03,.178);add(head,Cone(.05,.1,4),SK,0,-.04,.13).rotation.x=Math.PI*.85;
 for(let i=0;i<22;i++){const a=R(.9,5.4),p=G(head,Math.sin(a)*.16,.22,Math.cos(a)*.15);add(p,Box(.025,R(.25,.46),.02),i%3?0x9a9a92:0x6a6a66,0,-.16,0);p.rotation.set(Math.cos(a)*-.22,0,Math.sin(a)*.22)}
 const chap=G(head,0,.27,-.01);chap.rotation.set(-.12,0,.08);add(chap,prism(.34,.36,.025,10),V,0,0,0);add(chap,prism(.12,.19,.2,8),V,0,.11,0);add(chap,prism(.19,.195,.05,8),0x6a1420,0,.04,0);
 const t2=G(chap,0,.2,0);t2.rotation.z=-.35;add(t2,prism(.06,.12,.18,7),V,0,.08,0);const t3=G(t2,0,.17,0);t3.rotation.z=-.7;add(t3,Cone(.06,.2,6),V,0,.09,0);
 for(const k of['armL','armR']){add(r[k].el,Cone(.1,.2,7),V,0,-.17,0);for(let f=0;f<4;f++)add(r[k].hn,Cone(.009,.07,3),0x2a2018,-.022+f*.015,-.13,0).rotation.x=Math.PI}
 // cajado com caveira
 r.armR.sh.rotation.set(-.45,0,.34);r.armR.el.rotation.x=-.8;
 const caj=G(r.armR.hn,0,-.06,0);caj.rotation.set(1.25,0,-.34);seg(caj,[0,-.75,0],[.02,.1,0],.02,.025,0x3a2a1a);seg(caj,[.02,.1,0],[-.02,.62,0],.025,.03,0x3a2a1a);
 add(caj,Ico(.075,1),0xd9cfb4,-.02,.7,0);for(const s of[-1,1])add(caj,Ico(.017),0x3aff6a,-.02+s*.027,.71,.062,glow(0x2aff5a,3));
 const lz=new THREE.PointLight(0x4aff7a,.9,2.5);lz.position.set(0,.72,.12);caj.add(lz);
 // magia na outra mão
 r.armL.sh.rotation.set(-1,0,-.25);r.armL.el.rotation.x=-.65;
 const orbs=G(r.armL.hn,0,-.19,.02),o=add(orbs,Ico(.055),0x6aff8a,0,0,0,glow(0x2aff5a,2.5)),ps=[];for(let i=0;i<6;i++)ps.push(add(orbs,Ico(.015),0x9affb0,0,0,0,glow(0x4aff7a,2)));
 spine.rotation.x=.25;head.rotation.x=-.18;
 r.root.userData.tick=t=>{o.scale.setScalar(1+Math.sin(t*6)*.2);ps.forEach((p,i)=>{const a=t*2.2+i*1.05;p.position.set(Math.cos(a)*.12,Math.sin(a*1.7)*.07,Math.sin(a)*.12)});
  lz.intensity=.8+Math.sin(t*7)*.25;head.rotation.z=Math.sin(t*.8)*.12;head.rotation.y=Math.sin(t*.55)*.25;t3.rotation.z=-.7+Math.sin(t*2)*.08};
 return r.root;
}

// ---------- 9. Demônio ----------
function demonio(){
 const SK=0x8a1c16,D=0x4a0d0a,CH=0x1a1210,BR=0xd8c8a8;
 const r=rig({skin:SK,shirt:SK,sleeve:SK,pants:0x2a100c,shoe:CH,hand:D,limbR:1.35,ombro:.37,quadril:.15});const{root,head,chest,spine,hips}=r;
 for(const s of[-1,1]){const p=add(spine,Dod(.13),SK,s*.11,.42,.08);p.scale.set(1.05,.8,.6);for(let i=0;i<3;i++)add(spine,Box(.085,.055,.04),D,s*.05,.24-i*.075,.135)}
 add(spine,Box(.015,.2,.02),0xff6a1a,0,.4,.17,glow(0xff4a00,2));add(spine,Box(.12,.012,.02),0xff6a1a,.03,.4,.17,glow(0xff4a00,2)).rotation.z=.5;
 eyes(head,.15,.168,.06,0xffd000,glow(0xffaa00,3));for(const s of[-1,1]){add(head,Box(.09,.03,.04),D,s*.062,.19,.16).rotation.z=s*.45;add(head,Cone(.03,.13,4),SK,s*.18,.15,0).rotation.z=s*-1.2}
 add(head,Box(.13,.035,.02),0x120303,0,.04,.166);for(let i=0;i<6;i++)add(head,Cone(.009,.03,3),BR,-.05+i*.02,.05,.178).rotation.x=Math.PI;
 add(head,Cone(.035,.12,4),CH,0,-.07,.12).rotation.x=Math.PI*.9;
 for(const s of[-1,1]){const pts=[[s*.1,.24,.05],[s*.23,.34,.02],[s*.3,.46,-.02],[s*.28,.6,.03],[s*.2,.69,.1]];for(let i=0;i<4;i++)seg(head,pts[i],pts[i+1],.055-i*.013,.045-i*.013+.002,i>2?BR:CH,6)}
 const asas=[];for(const s of[-1,1]){const w=G(chest,s*.1,-.1,-.19);const m=membrana(w,[[0,0],[s*.45,.55],[s*1.15,.42],[s*.9,.2],[s*.98,-.22],[s*.66,-.08],[s*.58,-.55],[s*.34,-.27],[s*.08,-.45]],0x3a0a0e);
  seg(w,[0,0,0],[s*.45,.55,0],.035,.025,D);for(const p of[[1.15,.42],[.98,-.22],[.58,-.55]])seg(w,[s*.45,.55,0],[s*p[0],p[1],0],.022,.006,D);add(w,Cone(.025,.11,4),BR,s*.45,.61,0);asas.push(w)}
 for(const k of['armL','armR'])for(let f=0;f<4;f++)add(r[k].hn,Cone(.012,.08,3),CH,-.025+f*.017,-.13,.005).rotation.x=Math.PI;
 for(const k of['legL','legR']){r[k].ft.children[0].visible=false;add(r[k].ft,prism(.065,.09,.12,6),CH,0,-.045,.03);add(r[k].kn,Cone(.05,.12,4),D,0,0,.08).rotation.x=Math.PI/2}
 add(hips,Box(.2,.3,.02),CH,0,-.13,.15);add(hips,Box(.42,.06,.3),0x3a2a1a,0,.06,0);add(hips,Ico(.05),BR,0,.06,.16);
 const cauda=[];let p=G(hips,0,-.02,-.13);for(let i=0;i<8;i++){seg(p,[0,0,0],[0,0,-.13],.05-i*.0045,.046-i*.0045,SK,6);const n=G(p,0,0,-.13);cauda.push(p);p=n}add(p,Cone(.07,.16,3),CH,0,0,-.06).rotation.x=-Math.PI/2;
 // tridente
 r.armR.sh.rotation.set(-.55,0,.38);r.armR.el.rotation.x=-.75;const tr=G(r.armR.hn,0,-.06,0);tr.rotation.set(1.3,0,-.38);root.userData.arma=tr;
 const FE={metalness:.65,roughness:.45};seg(tr,[0,-.8,0],[0,.6,0],.022,.022,0x2a2224,6,FE);add(tr,Box(.28,.035,.035),0x2a2224,0,.6,0,FE);
 for(const x of[-.13,0,.13]){seg(tr,[x,.6,0],[x,x?.82:.9,0],.018,.014,0x2a2224,5,FE);add(tr,Cone(.032,.1,4),0x6a6064,x,x?.87:.95,0,FE)}
 r.armL.sh.rotation.set(-.75,0,-.35);r.armL.el.rotation.x=-.8;const fg=add(r.armL.hn,Ico(.07),0xff7a1a,0,-.2,.03,glow(0xff5a00,2.6));
 const lf=new THREE.PointLight(0xff6a10,1.2,3);lf.position.set(0,-.22,.08);r.armL.hn.add(lf);
 root.scale.setScalar(1.15);r.legL.hp.rotation.set(-.15,0,-.05);r.legR.hp.rotation.set(.1,0,.05);spine.rotation.x=.08;head.rotation.x=.12;
 root.userData.tick=t=>{asas.forEach((w,i)=>w.rotation.y=(i?1:-1)*(-.25+Math.sin(t*1.8)*.25));cauda.forEach((c,i)=>{c.rotation.x=i<3?-.28:.22;c.rotation.y=Math.sin(t*2-i*.55)*.22});
  fg.scale.set(1+Math.sin(t*11)*.12,1.15+Math.sin(t*8)*.25,1);lf.intensity=1.1+Math.sin(t*13)*.35;r.chest.scale.setScalar(1+Math.sin(t*1.8)*.015)};
 return root;
}

// ---------- 10. Aranha gigante ----------
function aranha(){
 const A=0x1c1618,A2=0x33242a,V=0x8a1018,root=G(),b=G(root,0,.52,0);
 add(b,Dod(.28),A,0,0,.1).scale.set(1,.7,1.15);
 const ab=G(b,0,.1,-.26),bol=add(ab,Ico(.42,1),A2,0,.08,-.22);bol.scale.set(1,.88,1.2);root.userData.ferrao=ab;
 add(ab,Cone(.07,.32,5),0x140c0e,0,.06,-.74).rotation.x=-Math.PI/2;add(ab,Cone(.025,.12,4),0x7aff3a,0,.06,-.94,glow(0x5aef1a,1.4)).rotation.x=-Math.PI/2;
 add(ab,Cone(.1,.22,4),V,0,.45,-.15).rotation.x=Math.PI;add(ab,Cone(.1,.22,4),V,0,.45,-.35);
 for(let i=0;i<30;i++){const a=R(0,6.28),h=R(.1,1),x=Math.cos(a)*(1-h*h*.6),z=Math.sin(a)*(1-h*h*.6);const c=add(ab,Cone(.018,.13,3),0x4a3a3c,x*.4,.08+h*.36,-.22+z*.48);c.rotation.set(z*.8,0,-x*.8)}
 const ol=[[-.06,.08,.39,.038],[.06,.08,.39,.038],[-.15,.07,.35,.026],[.15,.07,.35,.026],[-.05,.15,.34,.022],[.05,.15,.34,.022],[-.12,.15,.29,.016],[.12,.15,.29,.016]];
 const olhos=ol.map(o=>add(b,Ico(o[3]),0xff2a1a,o[0],o[1],o[2],glow(0xff1500,2.5)));
 const quel=[];for(const s of[-1,1]){const q=G(b,s*.08,-.05,.38);seg(q,[0,0,0],[s*.02,-.14,.08],.055,.035,A2,6);seg(q,[s*.02,-.14,.08],[-s*.04,-.27,.07],.028,.003,0xd8c8a0,5);add(q,Ico(.014),0x7aff3a,-s*.04,-.29,.07,glow(0x5aef1a,1.5));quel.push(q);
  seg(b,[s*.16,-.04,.32],[s*.28,.06,.55],.035,.028,A);seg(b,[s*.28,.06,.55],[s*.24,-.2,.68],.028,.012,A2)}
 const pernas=[];[.75,.25,-.3,-.85].forEach((ang,i)=>{for(const s of[-1,1]){const p=G(b,s*.2,0,.22-i*.13),dx=s*Math.cos(ang),dz=Math.sin(ang);
  const k=[dx*.46,.42,dz*.46],m=[dx*.82,.12,dz*.82],f=[dx*1.02,-.5,dz*1.02];
  seg(p,[0,0,0],k,.062,.045,A);add(p,Ico(.06),V,...k);seg(p,k,m,.045,.034,A2);add(p,Ico(.04),A,...m);seg(p,m,f,.032,.006,A);
  for(let h=1;h<4;h++)add(p,Cone(.012,.09,3),0x4a3a3c,k[0]*h/4,k[1]*h/4+.07,k[2]*h/4);pernas.push(p)}});
 blood(b,.03,-.13,.47,.06,.08);
 root.userData.pernas=pernas;
 root.userData.tick=t=>{b.position.y=.52+Math.sin(t*2)*.025;pernas.forEach((p,i)=>{const w=Math.max(0,Math.sin(t*1.6+i*2.4)-.6);p.rotation.z=(i%2?1:-1)*w*.35;p.position.y=0});
  quel.forEach((q,i)=>q.rotation.z=(i?-1:1)*Math.max(0,Math.sin(t*5))*.18);ab.scale.setScalar(1+Math.sin(t*2.6)*.02);olhos.forEach((o,i)=>o.scale.setScalar(Math.sin(t*1.3+i)>.96?.3:1))};
 return root;
}

// ---------- 11. Palhaço ----------
function palhaco(){
 const W=0xe6e0d6,A=0x7a1a1e,B=0x2f5a58,Y=0xb98a2a;
 const r=rig({skin:W,shirt:A,sleeve:B,fore:A,pants:B,shoe:0x5a0e10,hand:0xd8d2c4,shinR:A,ombro:.36,quadril:.17});const{head,chest,spine,hips}=r;
 add(spine,Box(.2,.56,.02),B,-.1,.28,.15);for(let i=0;i<3;i++)add(spine,Ico(.042),Y,0,.12+i*.15,.17);
 add(hips,prism(.24,.22,.14,8),A,0,0,0).scale.z=.8;
 for(const k of['legL','legR']){add(r[k].hp,Ico(.15),k=='legL'?B:A,0,-.22,0).scale.set(1,1.5,1);add(r[k].kn,prism(.1,.11,.05,8),Y,0,-.37,0);const f=add(r[k].ft,Ico(.12),0x5a0e10,0,-.03,.2);f.scale.set(.9,.65,1.35)}
 for(const k of['armL','armR']){add(r[k].sh,Ico(.14),k=='armL'?A:B,0,-.02,0);add(r[k].el,prism(.08,.06,.05,8),W,0,-.24,0)}
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,c=add(chest,Cone(.06,.17,4),i%2?W:0xbdb4a6,Math.sin(a)*.16,.03,Math.cos(a)*.14);c.rotation.set(Math.cos(a)*1.75,0,-Math.sin(a)*1.75)}
 for(const s of[-1,1]){add(head,Box(.075,.085,.012),0x101016,s*.062,.155,.165).rotation.z=Math.PI/4;add(head,Box(.012,.09,.012),A,s*.062,.09,.176)}
 const ey=eyes(head,.155,.178,.062,0xffe14a,glow(0xffd000,2));ey.forEach(e=>e.scale.set(.6,.8,1));
 add(head,Ico(.045,1),0xd01018,0,.1,.2,{roughness:.35});
 add(head,Box(.14,.055,.02),0x1a0306,0,.025,.166);for(const s of[-1,1])add(head,Box(.07,.025,.022),A,s*.095,.055,.155).rotation.z=s*.6;
 for(let i=0;i<7;i++){add(head,Cone(.01,.032,3),0xe8dca8,-.057+i*.019,.043,.179).rotation.x=Math.PI;add(head,Cone(.01,.028,3),0xe8dca8,-.048+i*.019,.008,.179)}
 for(const s of[-1,1])for(let i=0;i<7;i++)add(head,Ico(R(.055,.085)),0xc2461a,s*R(.15,.22),R(.14,.3),R(-.12,.04));
 const ch=G(head,.07,.31,0);ch.rotation.z=-.35;add(ch,Cone(.07,.17,7),B,0,.07,0);add(ch,Ico(.03),Y,0,.17,0);
 blood(spine,.1,.33,.168,.09,.14,0,.3);blood(head,.05,-.005,.165,.04,.06);
 // balão
 r.armL.sh.rotation.set(-.25,0,-.75);r.armL.el.rotation.x=-.9;const bal=G(r.armL.hn,0,-.06,0);
 const bb=G(bal);bb.rotation.set(1.15,0,.75);r.root.userData.balao=bb;seg(bb,[0,0,0],[0,.62,0],.004,.004,0xbbbbbb,3);add(bb,Ico(.17,1),0xb30f18,0,.81,0,{roughness:.3,emissive:0x3a0004}).scale.y=1.18;add(bb,Cone(.035,.05,5),0xb30f18,0,.61,0);
 // cutelo
 r.armR.sh.rotation.set(-.2,0,.35);r.armR.el.rotation.x=-.9;const cu=G(r.armR.hn,0,-.07,0);cu.rotation.x=1.35;r.root.userData.arma=cu;
 add(cu,Box(.035,.14,.03),0x3a2416,0,0,0);add(cu,Box(.015,.3,.17),0x9a9ea4,0,.22,.05,{metalness:.65,roughness:.35});blood(cu,.01,.3,.07,.15,.13,Math.PI/2);
 head.rotation.z=.22;spine.rotation.x=.1;r.legL.hp.rotation.z=-.04;r.legR.hp.rotation.z=.04;
 r.root.userData.tick=t=>{head.rotation.z=.22+Math.sin(t*.9)*.2+(Math.sin(t*.55)>.93?Math.sin(t*30)*.08:0);hips.position.y=.98+Math.abs(Math.sin(t*2.2))*.025;r.armR.sh.rotation.x=-.2+Math.sin(t*1.4)*.08};
 return r.root;
}
// ---------- 12. Enfermeira Sem Rosto ----------
function enfermeira(){
 const SK=0xb7a79c,U=0xc4c3b2,S=0x8c8a72,FE={metalness:.6,roughness:.4};
 const r=rig({skin:SK,shirt:U,sleeve:U,fore:SK,pants:SK,shoe:0xaaa696,hand:SK,limbR:.88});const{head,chest,spine,hips}=r;
 add(hips,prism(.215,.27,.34,8),U,0,-.11,0).scale.z=.75;add(hips,prism(.225,.225,.05,8),S,0,.08,0).scale.z=.75;
 for(let i=0;i<5;i++)add(spine,Ico(.014),0x55534a,0,.08+i*.1,.162);add(chest,Box(.2,.1,.02),SK,0,-.02,.13);
 for(const s of[-1,1])add(chest,Box(.1,.04,.03),S,s*.09,-.07,.15).rotation.z=s*.55;
 // rosto liso, repuxado, com costuras
 for(let i=0;i<5;i++){const f=add(head,Box(.22-i*.012,.014,.016),i%2?0x9a8478:0x7a5a54,R(-.015,.015),.05+i*.046,.172-Math.abs(i-2)*.008);f.rotation.z=R(-.45,.45)}
 for(let i=0;i<6;i++)add(head,Box(.008,.035,.012),0x2a1614,-.04+i*.014,.06+i*.022,.183).rotation.z=.7;
 blood(head,.04,.07,.186,.07,.05,0,.3);
 const hair=add(head,Ico(.175,1),0x2a1c16,0,.18,-.035);hair.scale.set(1.03,.85,1.08);add(head,Ico(.08),0x2a1c16,0,.07,-.16);
 const q=add(head,Box(.2,.09,.11),U,0,.33,.02);q.rotation.x=-.2;add(head,Box(.02,.06,.01),0x8a0e12,0,.335,.082);add(head,Box(.06,.02,.01),0x8a0e12,0,.335,.083);
 blood(spine,.07,.36,.158,.12,.2,0,.35);blood(spine,-.1,.14,.142,.08,.14);blood(hips,.08,-.14,.2,.1,.18,0,-.3);blood(r.legL.kn,0,-.15,.07,.05,.2);
 // seringa gigante
 r.armR.sh.rotation.set(-.9,0,.46);r.armR.el.rotation.x=-.95;const sr=G(r.armR.hn,0,-.07,0);sr.rotation.x=1.5;r.root.userData.arma=sr;
 add(sr,prism(.055,.055,.3,8),0xbfe0d8,0,.18,0,{transparent:true,opacity:.45,roughness:.15});add(sr,prism(.042,.042,.17,8),0x6a8a1a,0,.14,0,glow(0x4a6a00,1));
 for(const y of[.02,.34])add(sr,prism(.066,.066,.035,8),0x8a8e94,0,y,0,FE);seg(sr,[0,-.14,0],[0,.06,0],.012,.012,0x8a8e94,5,FE);add(sr,Box(.11,.022,.035),0x8a8e94,0,-.14,0,FE);seg(sr,[0,.35,0],[0,.66,0],.01,.001,0xc8ccd2,4,FE);
 // postura quebrada
 r.armL.sh.rotation.set(.15,0,-.3);r.armL.el.rotation.x=-1.5;r.armL.hn.rotation.z=.8;
 spine.rotation.set(.1,0,.14);head.rotation.set(.12,-.2,-.38);r.legL.hp.rotation.set(-.2,0,-.03);r.legL.kn.rotation.x=.3;r.legL.kn.rotation.z=0;r.legR.hp.rotation.z=.04;
 r.root.userData.tick=t=>{const j=Math.sin(t*1.1)>.55?Math.sin(t*34):0;head.rotation.z=-.38+j*.14;head.rotation.y=-.2+j*.08;spine.rotation.z=.14+j*.03+Math.sin(t*.8)*.03;r.armL.el.rotation.x=-1.5+j*.2;r.armR.hn.rotation.z=j*.1};
 return r.root;
}

// ---------- 13. Lenhador da Motosserra ----------
function lenhador(){
 const SK=0xa8765a,X=0x6a2a22,X2=0x2e2a24,SA=0x8a7248;
 const r=rig({skin:SK,shirt:X,sleeve:X,fore:SK,pants:0x4a4234,shoe:0x241a12,limbR:1.2,ombro:.34,quadril:.14});const{root,head,chest,spine,hips}=r;
 for(let i=0;i<4;i++)add(spine,prism(.226+i*.016,.228+i*.016,.022,6),X2,0,.07+i*.14,0).scale.z=.64;
 for(const s of[-1,1]){add(spine,Box(.05,.54,.02),0x3a2a18,s*.11,.3,.165);add(spine,Box(.06,.05,.025),0xa08a4a,s*.11,.1,.172)}
 add(hips,prism(.22,.22,.06,8),0x2a1c10,0,.07,0).scale.z=.75;
 // saco de estopa amarrado na cabeça
 const sk=add(head,Ico(.2,1),SA,0,.13,0);sk.scale.set(1,1.15,1.05);add(head,prism(.1,.15,.1,7),SA,0,-.02,0);
 add(head,new THREE.TorusGeometry(.115,.018,4,9),0x3a2a16,0,0,0).rotation.x=Math.PI/2;
 for(const s of[-1,1])add(head,Cone(.05,.12,4),SA,s*.13,.31,0).rotation.z=s*-.7;
 add(head,Ico(.04),0x070403,-.075,.16,.188);add(head,Ico(.016),0xff3a1a,-.075,.16,.218,glow(0xff2000,3));
 for(const a of[.75,-.75])add(head,Box(.085,.014,.014),0x2a1a0c,.075,.16,.2).rotation.z=a;
 for(let i=0;i<6;i++)add(head,Box(.009,.045,.014),0x2a1a0c,-.065+i*.026,.045+(i%2)*.012,.202).rotation.z=i%2?.4:-.4;
 add(head,Box(.16,.01,.014),0x2a1a0c,0,.05,.2);blood(head,.05,.02,.2,.1,.09,0,.2);blood(spine,-.05,.3,.176,.16,.22,0,-.3);blood(r.legR.hp,0,-.25,.12,.09,.16);
 // motosserra nas duas mãos
 r.armR.sh.rotation.set(-.55,0,.12);r.armR.el.rotation.x=-1;r.armL.sh.rotation.set(-.8,0,-.55);r.armL.el.rotation.x=-.8;
 const mt=motosserra(spine,0xc8541a);mt.userData.item=1;root.userData.serra=mt;mt.position.set(.2,.14,.43);mt.rotation.set(-.35,-1,0,'YXZ');mt.scale.setScalar(1.15);
 root.scale.setScalar(1.08);spine.rotation.x=.18;head.rotation.x=-.1;r.legL.hp.rotation.set(-.3,0,-.05);r.legL.kn.rotation.x=.35;r.legR.hp.rotation.set(.18,0,.05);r.legR.kn.rotation.x=.2;
 root.userData.tick=t=>{const on=Math.sin(t*.9)>-.2?1:.15,v=Math.sin(t*70)*.006*on;mt.position.set(.2+v,.14+Math.sin(t*1.7)*.03,.43);mt.rotation.x=-.35+v*2+Math.sin(t*1.7)*.07;mt.userData.run(t*on);head.rotation.y=Math.sin(t*.7)*.2;spine.rotation.y=Math.sin(t*.85)*.07};
 return root;
}

// ---------- 14. Carrasco de Ferro ----------
function carrasco(){
 const SK=0x8a6a5c,AV=0x6e6252,FER=0x5a3222,FM={metalness:.6,roughness:.55},F2={metalness:.7,roughness:.45};
 const r=rig({skin:SK,shirt:SK,sleeve:SK,pants:AV,shoe:0x1c1612,limbR:1.4,ombro:.4,quadril:.16});const{root,head,chest,spine,hips}=r;
 r.skull.visible=false;r.jawM.visible=false;
 for(const s of[-1,1])add(spine,Dod(.14),SK,s*.12,.4,.06).scale.set(1.05,.85,.65);
 add(hips,prism(.24,.36,.78,8),AV,0,-.34,0).scale.z=.7;for(let i=0;i<9;i++)add(hips,Cone(.07,.14,3),AV,-.3+i*.075,-.77,.18-Math.abs(i-4)*.025).rotation.x=Math.PI;
 add(spine,Box(.3,.34,.02),AV,0,.13,.17);for(const s of[-1,1])add(spine,Box(.045,.5,.025),0x3a2a1c,0,.32,.178).rotation.z=s*.6;
 blood(hips,.08,-.28,.26,.17,.34,0,.2);blood(hips,-.13,-.55,.28,.1,.2);blood(spine,-.06,.2,.185,.14,.16,0,-.4);
 // elmo-caixão de ferro, com grade e brasa dentro
 const el=G(head,0,.16,.02),caixa=add(el,prism(.25,.13,.34,6),FER,0,.17,0,FM);caixa.scale.z=.85;
 add(el,prism(.13,.19,.3,6),FER,0,-.13,0,FM).scale.z=.85;add(el,prism(.06,.26,.13,6),0x42241a,0,.405,0,FM).scale.z=.85;
 for(const y of[.34,.02,-.27])add(el,prism(y>.2?.262:y>0?.19:.14,y>.2?.262:y>0?.19:.14,.035,6),0x2a2022,0,y,0,F2).scale.z=.87;
 add(el,Box(.17,.18,.02),0x050202,0,.13,.17);const bra=add(el,Box(.12,.035,.012),0xff5a14,0,.15,.183,glow(0xff3a00,3));
 for(let i=0;i<4;i++)add(el,Box(.016,.2,.022),0x2a2022,-.063+i*.042,.13,.195,F2);
 for(let i=0;i<10;i++){const a=i/10*6.28;add(el,Ico(.017),0x8a7a70,Math.sin(a)*.25,.34,Math.cos(a)*.215,F2)}
 seg(el,[0,.46,0],[0,.62,-.03],.02,.004,0x2a2022,5,F2);blood(el,.07,-.1,.165,.06,.2);
 const lb=new THREE.PointLight(0xff4a10,.8,1.6);lb.position.set(0,.14,.28);el.add(lb);
 // âncora-machado arrastada
 r.armR.sh.rotation.set(-.25,0,.42);r.armR.el.rotation.x=-.45;
 const mach=G(r.armR.hn,0,-.07,0);mach.rotation.x=1.4;mach.userData.item=1;root.userData.arma=mach;root.userData.repouso={sh:[.3,.3],el:-.12,dir:[.25,-.78,-1]};
 seg(mach,[0,-.2,0],[0,1.5,0],.03,.036,0x2e2220,6);for(let i=0;i<5;i++)add(mach,prism(.043,.043,.035,6),0x1a1412,0,.04+i*.08,0);add(mach,prism(.06,.06,.06,6),0x4a3a36,0,-.22,0,F2);
 const cabA=G(mach,0,1.34,0);add(cabA,Box(.11,.22,.1),0x3a3034,0,0,0,F2);
 for(const s of[-1,1])for(const[z,c]of[[.013,0x7a6e68],[-.013,0x5a504c]]){const l=membrana(cabA,[[0,-.09],[s*.2,-.2],[s*.4,-.33],[s*.5,-.06],[s*.46,.2],[s*.33,.28],[s*.18,.12],[0,.09]],c,F2);l.position.z=z}
 for(const s of[-1,1])seg(cabA,[s*.4,-.33,0],[s*.5,-.06,0],.013,.013,0xc8c0b8,4,F2),seg(cabA,[s*.5,-.06,0],[s*.46,.2,0],.013,.013,0xc8c0b8,4,F2);
 add(cabA,Cone(.05,.28,4),0x5a504c,0,.24,0,F2);for(const s of[-1,1])add(cabA,Cone(.03,.1,4),0x8a7a70,0,0,s*.08,F2).rotation.x=s*Math.PI/2;
 blood(cabA,.3,-.08,.03,.26,.24,0,.3);blood(cabA,-.28,.04,-.03,.22,.2,Math.PI,.2);
 for(let k=0;k<8;k++){const l=add(r.armL.hn,new THREE.TorusGeometry(.035,.01,4,8),0x2c2a2c,0,-.1-k*.058,0,F2);l.rotation.y=k%2?Math.PI/2:0}
 const gan=add(r.armL.hn,new THREE.TorusGeometry(.07,.018,4,9,Math.PI*1.4),0x4a3a36,0,-.6,0,F2);gan.rotation.z=2.4;
 r.armL.sh.rotation.set(0,0,-.3);r.armL.el.rotation.x=-.2;
 root.scale.setScalar(1.15);spine.rotation.x=.12;r.legL.hp.rotation.set(-.12,0,-.04);r.legL.kn.rotation.x=.18;r.legR.hp.rotation.set(.1,0,.04);
 root.userData.tick=t=>{const b=Math.sin(t*1.1);r.chest.scale.setScalar(1+b*.016);head.rotation.z=Math.sin(t*.42)*.14;head.rotation.y=Math.sin(t*.3)*.22;r.armL.sh.rotation.x=Math.sin(t*.9)*.05;bra.scale.x=1+Math.sin(t*7)*.12;lb.intensity=.75+Math.sin(t*9)*.2};
 return root;
}

// ---------- 15. Remendado ----------
function remendado(){
 const SK=0xb08a72,CAM=0xbcb29a,AV=0x5a3a24,M1=0xb8957c,M2=0x8f6e5e,M3=0xa98a62,LIN=0x1a0e08;
 const r=rig({skin:SK,shirt:CAM,sleeve:CAM,fore:SK,pants:0x2e2a26,shoe:0x1e1610,limbR:1.4,ombro:.44,quadril:.17});const{root,head,chest,spine,hips}=r;
 const bar=add(spine,Ico(.28,1),CAM,0,.2,.03);bar.scale.set(1.08,1,.85);r.torso.scale.set(1.2,1,.85);
 add(spine,Box(.34,.46,.025),AV,0,.17,.27);add(hips,Box(.38,.42,.025),AV,0,-.16,.23).rotation.x=-.07;
 for(const s of[-1,1])add(chest,Box(.035,.24,.025),AV,s*.11,-.07,.19).rotation.x=-.35;
 add(spine,Box(.035,.24,.02),0x2a1a14,0,.4,.285);add(spine,Cone(.045,.07,3),0x2a1a14,0,.25,.285).rotation.x=Math.PI;
 blood(spine,.07,.2,.288,.18,.24,0,.4);blood(spine,-.1,.05,.289,.1,.1);blood(hips,-.05,-.22,.255,.22,.2,0,-.2);
 // máscara de couro remendada
 const ret=(x,y,w,h,c,a=0,z=.178)=>add(head,Box(w,h,.016),c,x,y,z).rotation.z=a;
 ret(-.068,.2,.12,.095,M1,.12);ret(.065,.185,.115,.12,M2,-.18,.176);ret(-.062,.095,.13,.11,M3,-.1,.18);ret(.068,.065,.11,.11,M1,.22,.179);ret(0,.265,.15,.06,M2,.06,.15);ret(.005,.0,.14,.06,M3,0,.168);
 for(let i=0;i<8;i++){ret(.004,-.01+i*.038,.036,.007,LIN,R(-.4,.4),.192);if(i<7)ret(-.11+i*.037,.138,.007,.032,LIN,R(-.4,.4),.192)}
 for(const s of[-1,1]){ret(s*.062,.168,.055,.032,0x050202,s*.2,.192);add(head,Ico(.009),0xe8e0c8,s*.062,.168,.2,glow(0x8a8060,1))}
 ret(0,.052,.11,.042,0x2a0608,.08,.192);for(let i=0;i<4;i++)ret(-.033+i*.022,.062,.012,.018,0xc8b878,R(-.2,.2),.202);
 for(let i=0;i<20;i++){const a=R(1.2,5.1),p=G(head,Math.sin(a)*.15,.27,Math.cos(a)*.14);add(p,Box(.035,R(.14,.3),.025),0x241610,0,-.1,0);p.rotation.set(Math.cos(a)*-.28,0,Math.sin(a)*.28)}
 add(head,Ico(.13),0x241610,0,.27,-.03).scale.set(1.2,.6,1.2);
 // marreta e motor pendurado
 r.armR.sh.rotation.set(-2.35,0,.45);r.armR.el.rotation.x=-.75;const mr=G(r.armR.hn,0,-.06,0);mr.rotation.x=1.45;root.userData.arma=mr;
 const FE={metalness:.6,roughness:.5};seg(mr,[0,-.2,0],[0,.5,0],.024,.024,0x5a3c22,6);add(mr,Box(.3,.16,.16),0x4a4648,0,.56,0,FE);blood(mr,.152,.56,0,.13,.12,Math.PI/2);
 r.armL.sh.rotation.set(-.3,0,-.4);r.armL.el.rotation.x=-.55;
 const gc=G(r.armL.hn,0,-.1,0);const FM={metalness:.8,roughness:.3};seg(gc,[0,0,0],[0,-.17,0],.014,.014,0x8a8e94,5,FM);const cur=add(gc,new THREE.TorusGeometry(.085,.015,4,10,Math.PI*1.35),0x9a9ea4,.08,-.18,0,FM);cur.rotation.z=Math.PI;blood(gc,.1,-.27,0,.07,.03);
 root.scale.setScalar(1.12);r.legL.hp.rotation.set(-.12,0,-.04);r.legL.kn.rotation.x=.2;r.legR.hp.rotation.set(.08,0,.04);head.rotation.z=.12;
 root.userData.tick=t=>{const f=Math.max(0,Math.sin(t*.75));r.armR.sh.rotation.x=-2.35+Math.sin(t*9)*.12*f;r.armR.sh.rotation.z=.45+Math.sin(t*4.5)*.12*f;head.rotation.z=.12+Math.sin(t*3)*.16*f;head.rotation.y=Math.sin(t*1.4)*.2;spine.rotation.z=Math.sin(t*2.1)*.05;bar.scale.y=1+Math.sin(t*3)*.025;gc.rotation.z=Math.sin(t*2)*.2};
 return root;
}

// ---------- 16. Chorona ----------
function chorona(){
 const SK=0xaeb0b8,P=0x4a4650,CAB=0xe4e0d4;
 const r=rig({skin:SK,shirt:P,sleeve:SK,pants:SK,shoe:SK,limbR:.8});const{root,head,chest,spine,hips}=r;
 add(hips,prism(.19,.25,.2,8),0x38343e,0,-.04,0).scale.z=.8;for(let i=0;i<9;i++){const a=i/9*6.28;add(hips,Cone(.055,R(.1,.2),3),0x38343e,Math.sin(a)*.21,-.2,Math.cos(a)*.17).rotation.x=Math.PI}
 for(const s of[-1,1])add(spine,Box(.03,.2,.015),P,s*.13,.55,.12);for(let i=0;i<6;i++)add(spine,Ico(.028),SK,0,.08+i*.085,-.15);
 const ey=eyes(head,.145,.17,.055,0xff2a14,glow(0xff1800,3.5));for(const s of[-1,1]){add(head,Box(.06,.05,.012),0x2a1a22,s*.055,.145,.163);add(head,Box(.012,.11,.012),0x2a0a10,s*.062,.075,.174)}
 const boca=add(head,Box(.065,.03,.02),0x14040a,0,.035,.168);
 const fios=[];for(let i=0;i<34;i++){const a=i<28?R(.65,5.63):R(-.5,.5),f=i>=28,p=G(head,Math.sin(a)*.155,.25,Math.cos(a)*.15+(f?.035:0)),L=f?R(.1,.17):R(.35,.68);add(p,Box(.032,L,.016),i%4?CAB:0xbcb6a8,0,-L/2,0);p.userData.b=[Math.cos(a)*-.2-(f?.1:.28),Math.sin(a)*.22];fios.push(p)}
 add(head,Ico(.17,1),CAB,0,.2,-.025).scale.set(1.05,.85,1.1);
 // garras enormes
 for(const k of['armL','armR'])for(let f=0;f<5;f++){const x=-.036+f*.018;seg(r[k].hn,[x,-.08,.01],[x*1.8,-.25,.04],.011,.008,SK,4);seg(r[k].hn,[x*1.8,-.25,.04],[x*2.4,-.44,.13],.009,.001,0x5a1418,4,WET)}
 for(const k of['armL','armR'])r[k].hn.scale.setScalar(.82);
 blood(r.armR.hn,0,-.05,.03,.07,.08);blood(spine,.04,.28,.15,.09,.17,0,.3);
 // agachada, chorando com o rosto nas mãos
 hips.position.y=.46;spine.rotation.x=.62;head.rotation.x=.12;
 for(const[k,s]of[['legL',-1],['legR',1]]){r[k].hp.rotation.set(-1.85,s*.22,0);r[k].kn.rotation.x=2.3;r[k].ft.rotation.x=-.45}
 r.armL.sh.rotation.set(-.85,0,.22);r.armR.sh.rotation.set(-.85,0,-.22);r.armL.el.rotation.set(-1.7,0,.35);r.armR.el.rotation.set(-1.7,0,-.35);
 const luz=new THREE.PointLight(0xff2010,.45,1.2);luz.position.set(0,.14,.26);head.add(luz);
 root.scale.setScalar(1.1);
 root.userData.tick=t=>{const furia=Math.sin(t*.45)>.82,so=Math.sin(t*7)*Math.max(0,Math.sin(t*1.3));
  chest.scale.setScalar(1+so*.03);spine.rotation.x=.62+so*.035-(furia?.18:0);head.rotation.x=furia?-.55:.12+so*.05;head.rotation.z=furia?Math.sin(t*38)*.09:Math.sin(t*.7)*.1;
  r.armL.sh.rotation.z=furia?.8:.22;r.armR.sh.rotation.z=furia?-.8:-.22;ey.forEach(e=>e.material.emissiveIntensity=furia?5:2);luz.intensity=furia?1.3:.35;boca.scale.y=furia?3:1+Math.abs(so);
  fios.forEach((p,i)=>{p.rotation.x=p.userData.b[0]+Math.sin(t*1.8+i)*.035;p.rotation.z=p.userData.b[1]})};
 return root;
}



// ---------- detalhes low-poly (por cima dos modelos) ----------
function costura(par,x,y,z,n,dy,c=0x1a0e08){add(par,Box(.008,n*dy,.008),c,x,y,z);for(let i=0;i<n;i++)add(par,Box(.045,.008,.01),c,x,y-n*dy/2+(i+.5)*dy,z+.002)}
function remendo(par,x,y,z,w,h,c,a=0){const g=G(par,x,y,z);g.rotation.z=a;add(g,Box(w,h,.012),c,0,0,0,{costura:1});return g}
function cinto(r,c,fivela,rx=.21,z=.72){add(r.hips,prism(rx,rx,.05,8),c,0,.07,0).scale.z=z;add(r.hips,Box(.065,.055,.02),fivela,0,.07,rx*z+.005,{metalness:.7,roughness:.4})}
function biqueiras(r,c,sola){for(const k of['legL','legR']){add(r[k].ft,Box(.128,.022,.265),sola,0,-.082,.05);add(r[k].ft,Box(.11,.055,.06),c,0,-.045,.175);add(r[k].kn,prism(.07,.066,.045,6),c,0,-.4,0)}}
function joelhos(r,c,e=.078){for(const k of['legL','legR'])add(r[k].kn,Box(e,e*.9,.035),c,0,-.015,e*.9)}
function punhos(r,c,e=.058){for(const k of['armL','armR'])add(r[k].el,prism(e,e*.94,.05,6),c,0,-.235,0)}
const DETALHES={
 sobrevivente(r){punhos(r,0x2a1d14,.055);biqueiras(r,0x1c140e,0x0e0a08);for(const k of['armL','armR'])add(r[k].sh,Box(.05,.07,.09),0x6a5a3a,k==='armL'?-.07:.07,-.12,0);
  add(r.spine,Box(.06,.62,.015),0x3a2a1c,0,.3,.158).rotation.z=.72;add(r.hips,Box(.08,.11,.07),0x4a3a24,-.2,-.01,.07);add(r.hips,Box(.085,.025,.075),0x2a1d14,-.2,.05,.07);
  add(r.legR.hp,Box(.03,.16,.07),0x2a1d14,.1,-.22,0);add(r.legR.hp,Box(.018,.07,.025),0x8a8f96,.11,-.11,0,{metalness:.6,roughness:.4})},
 zumbi(r){cinto(r,0x1e1810,0x6a5a3a);for(const s of[-1,1])add(r.chest,Box(.09,.05,.14),0x474a3a,s*.12,.025,.04).rotation.z=s*.4;remendo(r.legL.hp,0,-.22,.1,.1,.12,0x4a3a30,.2);
  for(let i=0;i<6;i++)add(r.spine,Box(.07,.012,.014),0x3a3c2e,R(-.15,.15),R(.08,.5),.146).rotation.z=R(-1,1);add(r.head,Box(.012,.11,.01),0x3a1210,-.09,.17,.15).rotation.z=.5;
  for(const k of['armL','armR']){blood(r[k].el,0,-.13,.055,.045,.09);for(let f=0;f<3;f++)add(r[k].hn,Cone(.008,.035,3),0x2a2a1a,-.018+f*.018,-.17,.005).rotation.x=Math.PI}},
 vampiro(r){cinto(r,0x1a0a0e,0xc9a24a,.2,.7);punhos(r,0xe8e4dc,.054);biqueiras(r,0x08070a,0x050405);for(const s of[-1,1]){add(r.chest,Box(.045,.3,.02),0x2a141c,s*.12,-.16,.16).rotation.z=s*.3;for(let i=0;i<3;i++)add(r.spine,Ico(.012),0xc9a24a,s*.17,.1+i*.12,.13,{metalness:.8,roughness:.3});add(r.chest,Ico(.026),0xc9a24a,s*.2,.03,.12,{metalness:.8,roughness:.3})}
  add(r.armL.hn,Box(.082,.018,.052),0xc9a24a,0,-.075,0,{metalness:.8,roughness:.3})},
 bruxa(r){for(let i=0;i<9;i++){const a=-1.2+i*.3;add(r.hips,Box(.012,.5,.012),0x4a3070,Math.sin(a)*.29,-.45,Math.cos(a)*.29).rotation.set(-.22*Math.cos(a),0,.22*Math.sin(a))}
  remendo(r.hips,-.13,-.38,.31,.12,.14,0x4a2a3a,-.2);remendo(r.hips,.17,-.62,.33,.1,.1,0x2e3a2a,.25);const col=add(r.chest,new THREE.TorusGeometry(.13,.012,3,12),0x3a2a1a,0,-.03,.02);col.rotation.x=1.3;
  for(let i=0;i<5;i++)add(r.chest,Cone(.018,.07,4),0xd9cfb4,-.1+i*.05,-.14+Math.abs(i-2)*.025,.165).rotation.x=Math.PI;add(r.head,Box(.09,.05,.015),0xc9a24a,0,.31,.19,{metalness:.7,roughness:.4})},
 mumia(r){for(const k of['armL','armR'])add(r[k].el,prism(.066,.062,.07,8),0xc9a24a,0,-.2,0,{metalness:.75,roughness:.35});for(let i=0;i<5;i++)add(r.chest,Box(.03,.075,.012),i%2?0x1f7a74:0xc9a24a,-.12+i*.06,-.075-(2-Math.abs(i-2))*.012,.178,{metalness:.5,roughness:.4});
  for(let i=0;i<10;i++)add(r.spine,Box(R(.04,.1),.008,.01),0x4a3c28,R(-.16,.16),R(.05,.52),.19).rotation.z=R(-.4,.4)},
 lobisomem(r){cinto(r,0x1e1610,0x6a5a3a,.23,.75);remendo(r.legL.hp,0,-.2,.155,.11,.13,0x3a3230,.3);for(let i=0;i<3;i++){add(r.spine,Box(.14,.012,.012),0x8a2a22,-.1,.5-i*.045,.3).rotation.z=-.5}
  for(let i=0;i<12;i++)add(r.spine,Cone(.035,R(.09,.15),3),0x6a5848,R(-.2,.2),R(.12,.5),R(.2,.26)).rotation.x=2.6;for(let i=0;i<6;i++)add(r.spine,Cone(.035,.13,3),0x1e1612,0,.12+i*.09,-.27).rotation.x=-2},
 demonio(r){for(const s of[-1,1]){const o=add(r.chest,Dod(.1),0x2a1a18,s*.37,.05,0);o.scale.set(1.15,.7,1.1);for(let i=0;i<3;i++)add(r.chest,Cone(.022,.11,4),0xd8c8a8,s*(.34+i*.05),.13-i*.012,-.04+i*.03).rotation.z=-s*(.15+i*.25)}
  for(const k of['armL','armR'])add(r[k].el,prism(.086,.074,.11,6),0x241c1e,0,-.18,0,{metalness:.7,roughness:.45});for(let i=0;i<5;i++)add(r.spine,Cone(.035,.12,4),0xd8c8a8,0,.1+i*.11,-.19).rotation.x=-1.9;
  for(const s of[-1,1])add(r.spine,Box(.012,.19,.012),0xff6a1a,s*.14,.2,.15,glow(0xff4a00,1.6)).rotation.z=s*.5},
 palhaco(r){punhos(r,0xe6e0d6,.07);for(const k of['legL','legR']){add(r[k].ft,Box(.17,.025,.32),0x14080a,0,-.083,.09);for(let i=0;i<3;i++)add(r[k].ft,Box(.075,.012,.016),0xd8d2c4,0,.045-i*.012,.08+i*.05)}
  for(let i=0;i<9;i++)add(r.spine,Ico(.022),i%2?0xb98a2a:0x2f5a58,[.12,.18,.09][i%3],.05+i*.058,.17);remendo(r.legL.hp,-.02,-.3,.14,.09,.09,0xb98a2a,.3)},
 enfermeira(r){cinto(r,0x6a6854,0x9a9ea4,.232,.77);add(r.chest,Box(.07,.05,.012),0xe4e2d4,.13,-.14,.172);add(r.chest,Box(.012,.034,.014),0x8a0e12,.13,-.14,.176);
  for(const s of[-1,1]){add(r.hips,Box(.1,.09,.014),0xaaa894,s*.11,-.12,.205);add(r.spine,Box(.01,.5,.01),0x8a887a,s*.12,.28,.165)}for(const k of['legL','legR']){add(r[k].kn,prism(.077,.075,.05,6),0xd0cec0,0,-.09,0);blood(r[k].kn,0,-.33,.062,.035,.07);add(r[k].ft,Box(.13,.025,.27),0x6a685a,0,-.082,.05)}},
 lenhador(r){biqueiras(r,0x2e2018,0x120c08);joelhos(r,0x2a241a,.11);punhos(r,0x3a2a18,.062);for(const s of[-1,1]){add(r.hips,Box(.09,.12,.06),0x3a2e1e,s*.2,-.02,.12);for(let i=0;i<3;i++)add(r.chest,Box(.07,.012,.012),0x2a1a0c,s*(.09+i*.012),.02-i*.04,.168).rotation.z=s*.6}
  remendo(r.legL.hp,0,-.24,.125,.12,.14,0x5a4a30,-.15);costura(r.head,.14,.13,.16,6,.032,0x2a1a0c)},
 carrasco(r){joelhos(r,0x3a2a22,.13);biqueiras(r,0x2a2022,0x0e0c0c);const F={metalness:.7,roughness:.45};for(const s of[-1,1]){add(r.chest,Dod(.13),0x4a2e22,s*.39,.07,0,F).scale.set(1.1,.7,1.15);for(let i=0;i<3;i++)add(r.chest,Ico(.018),0x8a7a70,s*(.34+i*.055),.15-i*.015,.07,F)}
  for(const k of['armL','armR']){add(r[k].el,prism(.092,.082,.12,6),0x3a2a26,0,-.17,0,F);for(let i=0;i<4;i++)add(r[k].el,Ico(.013),0x8a7a70,Math.cos(i*1.57)*.09,-.17,Math.sin(i*1.57)*.09,F)}cinto(r,0x24180f,0x6a5a54,.27,.74);costura(r.spine,.13,.13,.186,7,.04,0x24180f)},
 remendado(r){biqueiras(r,0x2a1e14,0x100a06);joelhos(r,0x4a3a2a,.12);punhos(r,0x5a3a24,.07);remendo(r.spine,-.09,.07,.292,.13,.11,0x74503a,.15);remendo(r.spine,.1,.34,.288,.09,.1,0x8a7458,-.2);remendo(r.legL.hp,0,-.2,.145,.12,.13,0x4a4238,.2);remendo(r.legR.kn,0,-.2,.108,.09,.1,0x3a2e28,-.3);
  for(const k of['armL','armR']){add(r[k].el,prism(.079,.077,.016,8),0x2a0e0a,0,-.1,0);for(let i=0;i<6;i++)add(r[k].el,Box(.009,.05,.009),0x120a06,Math.cos(i*1.05)*.08,-.1,Math.sin(i*1.05)*.08)}
  for(const s of[-1,1])add(r.chest,Ico(.026),0x9a9ea4,s*.11,-.01,.215,{metalness:.8,roughness:.35});add(r.hips,Box(.07,.18,.05),0x2a1c10,.24,-.05,.14);add(r.hips,Cone(.018,.1,4),0x9a9ea4,.24,.08,.15,{metalness:.8,roughness:.3})},
 chorona(r){for(let i=0;i<5;i++)for(const s of[-1,1])add(r.spine,Box(.12,.012,.012),0x8a8c96,s*.1,.1+i*.075,.14-i*.002).rotation.z=s*.22;for(const k of['armL','armR']){add(r[k].el,prism(.05,.048,.035,6),0x4a4650,0,-.2,0);blood(r[k].el,0,-.12,.044,.03,.09)}
  for(const k of['legL','legR']){blood(r[k].kn,0,-.06,.062,.05,.07);for(let t=0;t<3;t++)add(r[k].ft,Cone(.012,.05,3),0x5a1418,-.03+t*.03,-.06,.19).rotation.x=Math.PI/2}}
};
for(const n in DETALHES){const f=globalThis[n];globalThis[n]=(...a)=>{const m=f(...a);DETALHES[n](m.userData.rig);return m}}
// esqueleto: vértebras do pescoço, rachaduras e pulseiras de couro
{const f=globalThis.esqueleto;globalThis.esqueleto=()=>{const m=f(),r=m.userData.rig;for(let i=0;i<3;i++)add(r.chest,prism(.032,.032,.022,6),0xcfc2a4,0,.07+i*.032,-.025);
 add(r.head,Box(.006,.09,.006),0x3a2e20,.05,.22,.135).rotation.z=.4;add(r.head,Box(.006,.05,.006),0x3a2e20,.075,.19,.14).rotation.z=-.7;for(const k of['armL','armR'])add(r[k].el,prism(.032,.03,.07,6),0x3a2418,0,-.2,0);
 add(r.hips,prism(.16,.16,.035,8),0x3a2418,0,.03,0).scale.z=.65;add(r.armL.sh,Dod(.075),0x5a4232,0,.02,0,{metalness:.5,roughness:.6}).scale.set(1.2,.6,1.2);return m}}

// personagens montados com quinas chanfradas e textura (o cenário segue liso)
for(const n of['sobrevivente','zumbi','esqueleto','fantasma','vampiro','lobisomem','mumia','bruxa','demonio','aranha','palhaco','enfermeira','lenhador','carrasco','remendado','chorona']){const f=globalThis[n];globalThis[n]=(...a)=>{const antes=PONTA;PONTA=true;try{return f(...a)}finally{PONTA=antes}}}
