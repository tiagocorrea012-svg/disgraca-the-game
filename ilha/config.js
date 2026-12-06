'use strict';
// Dados compartilhados entre o jogo e o Estúdio: criaturas, interface, ajustes e retratos.
// nome, modelo, vida, dano, velocidade, resistência, sigla, tamanho do círculo de luz
const TIPOS={zumbi:['Zumbi',zumbi,60,8,1.7,0,'ZU',1.1],esqueleto:['Esqueleto',esqueleto,50,9,2.3,0,'ES',1.1],aranha:['Aranha gigante',aranha,55,9,3.2,.03,'AR',1.5],
 mumia:['Múmia',mumia,80,9,1.4,.04,'MU',1.1],fantasma:['Fantasma',fantasma,45,11,2.6,.06,'FA',1.2],bruxa:['Bruxa',bruxa,65,13,1.9,.09,'BR',1.2],
 palhaco:['Palhaço assustador',palhaco,75,12,2.8,.09,'PA',1.1],chorona:['Chorona',chorona,90,15,7.4,.14,'CH',1.2],enfermeira:['Enfermeira Sem Rosto',enfermeira,70,12,2.2,.1,'EN',1.1],
 lobisomem:['Lobisomem',lobisomem,110,15,4.2,.15,'LO',1.5],vampiro:['Vampiro',vampiro,95,14,3,.15,'VA',1.2],lenhador:['Lenhador da Motosserra',lenhador,120,17,2.6,.17,'LE',1.3],
 remendado:['Remendado',remendado,135,16,2.1,.17,'RE',1.4],demonio:['Demônio',demonio,160,20,2.5,.24,'DE',1.8],carrasco:['Carrasco de Ferro',carrasco,200,23,1.7,.28,'CA',1.5]};
// celular ou tablet (?toque=1 força, ?toque=0 desliga)
{const q=new URLSearchParams(location.search).get('toque');window.TOQUE=q?q==='1':matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0;document.documentElement.classList.toggle('toque',window.TOQUE)}
const BLUSAS=[0x4b5236,0x7a2428,0x1f3f52,0x3b2c4e,0x8a6a2c,0x22262a,0xb9bcb4],SHORTS=[0x26324a,0x1c1e20,0x4a3a28,0x2f4638,0x55181c,0x6d727a];
const PERSONAGENS=[{nome:'O Sobrevivente',fem:false},{nome:'A Sobrevivente',fem:true}];

const guardar={ler(k,padrao){let v=null;try{v=localStorage.getItem(k);return v?JSON.parse(v):padrao}catch(e){
  // texto ilegível não se perde: vai para uma cópia antes que o jogo grave por cima
  if(v)try{localStorage.setItem(k+'.corrompido',v)}catch(x){}return padrao}},
 gravar(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},apagar(k){try{localStorage.removeItem(k)}catch(e){}}};
const UI_PADRAO={escala:1,topo:18,bussola:460,barras:220,casa:46,base:16,cor:'#b48cff',mira:true,objetivo:true,convocados:true,dica:true,desfoque:true};
function aplicarUI(ui){const u=Object.assign({},UI_PADRAO,ui),s=document.documentElement.style;
 s.setProperty('--ui-escala',u.escala);s.setProperty('--ui-topo',u.topo+'px');s.setProperty('--ui-bussola',u.bussola+'px');s.setProperty('--ui-barras',u.barras+'px');s.setProperty('--ui-casa',u.casa+'px');s.setProperty('--ui-base',u.base+'px');s.setProperty('--magia',u.cor);
 for(const k of['mira','objetivo','convocados','dica'])document.documentElement.classList.toggle('sem-'+k,!u[k])}

const retratos={};let rRet=null;
function retrato(tipo){if(retratos[tipo])return retratos[tipo];
 if(!rRet){rRet=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rRet.setSize(128,128)}
 const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,30);cena.add(new THREE.HemisphereLight(0xbfe4ea,0x26201a,1.15));const l=new THREE.DirectionalLight(0xffffff,.8);l.position.set(2,3,4);cena.add(l);
 const m=(tipo==='heroi'?sobrevivente():TIPOS[tipo][1]());cena.add(m);m.updateMatrixWorld(true);const cx=new THREE.Box3().setFromObject(m),alt=cx.max.y;
 let alvo=new THREE.Vector3(0,alt*.8,0),d=2.3;if(m.userData.rig){m.userData.rig.head.getWorldPosition(alvo);alvo.y+=.08;d=1.7}else if(tipo==='aranha'){alvo.set(0,.5,.2);d=3.6}else{alvo.set(0,1.62,.1)}
 cam.position.set(alvo.x+d*.35,alvo.y+d*.12,alvo.z+d);cam.lookAt(alvo);rRet.render(cena,cam);m.traverse(o=>{if(o.geometry)o.geometry.dispose()});
 return retratos[tipo]=rRet.domElement.toDataURL()}
