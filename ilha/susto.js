'use strict';
// Raio de medo e sustos: perto de uma criatura, a cada segundo há uma pequena chance de a cara dela
// tomar a tela, com um grito, furadeira ou trem. Depois de um susto, só outro dali a um ou dois minutos.
const RAIO_MEDO=13,CHANCE_SUSTO=.065,PAUSA_SUSTO=[80,135];
function criarSustos(ctx){const{J,heroi,selvagens}=ctx;
 let ligado=guardar.ler('disgraca.sustos',true)!==false,espera=22,relogio=0,ativo=null,pulso=0;
 const raio=document.createElement('div');raio.id='raio';document.body.appendChild(raio);
 const tela=document.createElement('canvas');tela.id='susto';tela.hidden=true;document.body.appendChild(tela);const g=tela.getContext('2d');
 // quadros de chuvisco prontos
 const chuviscos=[0,1,2,3].map(()=>{const c=document.createElement('canvas');c.width=c.height=192;const q=c.getContext('2d'),d=q.createImageData(192,192);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);return c});
 const caras={};
 // a cara da criatura, bem de perto, iluminada de baixo
 function cara(tipo){if(caras[tipo])return caras[tipo];retrato('heroi');
  rRet.setSize(640,640);const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.05,30);
  cena.add(new THREE.HemisphereLight(0x8a90b0,0x080408,.38));const baixo=new THREE.DirectionalLight(0xe8f0ff,1.15);baixo.position.set(.4,-2,2.2);cena.add(baixo);const lado=new THREE.DirectionalLight(0xff2a18,.75);lado.position.set(-3,.4,.6);cena.add(lado);
  const m=TIPOS[tipo][1]();cena.add(m);m.updateMatrixWorld(true);const cx=new THREE.Box3().setFromObject(m);let alvo=new THREE.Vector3(0,cx.max.y*.8,0),d=1.12;
  if(m.userData.rig){const h=m.userData.rig.head;h.rotation.x-=.12;h.rotation.z+=.2;m.updateMatrixWorld(true);h.getWorldPosition(alvo);alvo.y+=.1*h.getWorldScale(new THREE.Vector3()).y}else if(tipo==='aranha'){alvo.set(0,.5,.5);d=2}else alvo.set(0,1.62,.1);
  cam.position.set(alvo.x+d*.08,alvo.y-d*.16,alvo.z+d);cam.lookAt(alvo);rRet.render(cena,cam);
  const c=document.createElement('canvas');c.width=c.height=640;c.getContext('2d').drawImage(rRet.domElement,0,0,640,640);rRet.setSize(128,128);m.traverse(o=>{if(o.geometry)o.geometry.dispose()});
  return caras[tipo]=c}
 function assustar(e){if(ativo||J.etapa<99)return;const dura=R(1.15,1.5);ativo={t:0,dura,img:cara(e.tipo),lado:Math.random()<.5?-1:1};
  tela.width=Math.min(960,innerWidth);tela.height=Math.round(tela.width*innerHeight/innerWidth);tela.hidden=false;
  som.susto(dura);J.tranco=.55;J.tens=Math.max(J.tens,.85);espera=R(PAUSA_SUSTO[0],PAUSA_SUSTO[1])/Math.max(.2,MIX.sustos);
  // o susto não vira golpe de graça: quem está perto hesita enquanto a tela está tomada
  for(const o of selvagens)if(Math.hypot(o.h.position.x-heroi.position.x,o.h.position.z-heroi.position.z)<6)o.recarga=Math.max(o.recarga,dura+.5)}
 function pintar(){const a=ativo,W=tela.width,H=tela.height,k=a.t/a.dura;
  g.globalAlpha=1;g.fillStyle='#030104';g.fillRect(0,0,W,H);
  // a cara avança aos trancos, como numa fita estragada
  const salto=Math.floor(k*9)/9,lado=Math.max(W,H)*(.9+salto*.75+(k>.82?.35:0)),tx=(W-lado)/2+R(-1,1)*lado*.018+a.lado*Math.sin(salto*17)*lado*.025,ty=(H-lado)/2+lado*.06+R(-1,1)*lado*.012;
  g.drawImage(a.img,tx,ty,lado,lado*1.04);g.globalAlpha=.22;g.drawImage(a.img,tx+R(-26,26),ty+R(-8,8),lado,lado*1.04);
  g.globalAlpha=1;for(let i=0;i<9;i++){const y=R(0,H)|0,h=R(3,26)|0,d=R(-70,70);g.drawImage(tela,0,y,W,h,d,y,W,h)}
  const c=chuviscos[Math.random()*4|0],p=g.createPattern(c,'repeat');g.save();g.globalAlpha=.16+(Math.random()<.08?.14:0)+(k>.85?(k-.85)*2:0);g.translate(R(-192,0),R(-192,0));g.scale(2,2);g.fillStyle=p;g.fillRect(0,0,W,H);g.restore();
  g.globalAlpha=.35;g.fillStyle='#000';for(let y=(a.t*140)%5;y<H;y+=5)g.fillRect(0,y,W,2);
  g.globalAlpha=1;const v=g.createRadialGradient(W/2,H/2,H*.18,W/2,H/2,Math.max(W,H)*.68);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.96)');g.fillStyle=v;g.fillRect(0,0,W,H);
  tela.style.opacity=Math.min(1,(1-k)*7)}
 function parar(){ativo=null;tela.hidden=true;raio.style.opacity=0}
 // chamado a cada quadro; protegido: capela, santuário ou casa fechada
 function atualizar(dt,protegido){if(ativo){ativo.t+=dt;if(ativo.t>=ativo.dura)parar();else pintar()}
  let perto=null,pd=RAIO_MEDO;if(!protegido&&J.chegada<=0)for(const e of selvagens){if(e.surge>0||!e.h.visible)continue;const d=Math.hypot(e.h.position.x-heroi.position.x,e.h.position.z-heroi.position.z);if(d<pd){pd=d;perto=e}}
  const medo=perto?1-pd/RAIO_MEDO:0;
  // a borda da tela pulsa mais depressa quanto mais perto
  pulso+=dt*(1.1+medo*2.4);const bate=Math.pow(Math.max(0,Math.sin(pulso*6.283)),6);raio.style.opacity=perto?(.18+medo*.5)*(.45+bate*.55):0;
  espera-=dt*(J.agachado?2.4:1);relogio+=dt;if(relogio<1)return medo;relogio=0;
  if(ligado&&perto&&espera<=0&&!ativo&&Math.random()<CHANCE_SUSTO*(J.agachado?2.8:1))assustar(perto);return medo}
 function alternar(){ligado=!ligado;guardar.gravar('disgraca.sustos',ligado);if(!ligado)parar();botao()}
 const b=document.createElement('button');b.className='botao fraco';b.id='sustos';b.onclick=alternar;const pausa=document.querySelector('#pausa');pausa.insertBefore(b,pausa.querySelector('#continuar'));
 function botao(){b.textContent='Sustos: '+(ligado?'ligados':'desligados')}botao();
 // para testar: com o modo administrador ligado, J solta um susto na hora
 function forcar(){let m=null,md=1e9;for(const e of selvagens){const d=Math.hypot(e.h.position.x-heroi.position.x,e.h.position.z-heroi.position.z);if(d<md){md=d;m=e}}if(m)assustar(m)}
 return{atualizar,parar,forcar,cara,get ativo(){return ativo},get espera(){return espera},set espera(v){espera=v}}}
