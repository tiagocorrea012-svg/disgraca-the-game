'use strict';
// Jornada do começo: acordar num canto da ilha, seguir a estrada até Pouso das Almas, pegar uma arma,
// derrubar uma criatura isolada e chegar à capela. Um fogo-fátuo mostra o caminho; o objetivo aparece em uma linha.
const PASSOS=[
 ['Siga a estrada até Pouso das Almas'],
 ['Procure uma arma na cidade'],
 ['Derrube a criatura que vaga por perto'],
 ['Volte pela estrada até a capela']];
function criarJornada(ctx){const{scene,heroi,J,aviso,casas,selvagens}=ctx;
 const anel=ESTRADAS[ESTRADAS.length-1],q=REGIOES.find(r=>r.id==='ruinas'),L=Math.hypot(q.x,q.z),trilha=[];for(let s=Math.min(L,118);s>=2;s-=3)trilha.push(pontoTrilha(q,s));
 const cidade={x:0,z:cidZ(-55)},arma={x:cidX(-6),z:cidZ(-52)};
 const el=document.createElement('div');el.id='jornada';el.innerHTML='<small>Objetivo</small><b></b>';document.body.appendChild(el);
 const fatuo=aura(scene,0,0,0,1.5,0x9ff4ff,.0),brilho=aura(scene,0,0,0,.55,0xffffff,.0);fatuo.visible=brilho.visible=false;
 let rota=[],rotaT=0,vistoT=0,fato=null,baseAbates=0,texto='';
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const mais=(l,p)=>{let k=0,m=1e9;l.forEach((a,i)=>{const d=Math.hypot(a[0]-p.x,a[1]-p.z);if(d<m){m=d;k=i}});return k};
 // do herói até a estrada, pelo anel em volta da ilha e depois pela trilha que sobe até a cidade
 function caminho(){const hp=heroi.position,i0=mais(anel,hp),i1=mais(anel,{x:trilha[0][0],z:trilha[0][1]}),n=anel.length,horario=(i1-i0+n)%n,volta=horario<=n/2?1:-1,passos=volta>0?horario:n-horario,r=[[hp.x,hp.z]];
  for(let k=0;k<=passos;k++)r.push(anel[((i0+volta*k)%n+n)%n]);return r.concat(trilha)}
 function destino(){return J.etapa===1?arma:J.etapa===2&&fato&&selvagens.includes(fato)?{x:fato.h.position.x,z:fato.h.position.z}:J.etapa===3?{x:0,z:3}:null}
 function pintar(){const p=PASSOS[J.etapa];const t=p?p[0]:'';if(t!==texto){texto=t;el.querySelector('b').textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.toggle('on',!!t)}}
 function avancar(msg){J.etapa++;rotaT=0;vistoT=0;if(msg)aviso(msg,4.5);som.tocar('nivel',.5);if(J.etapa===2){nascerAlvo()}if(J.etapa>=PASSOS.length){J.etapa=99;aviso('A ilha é sua · procure os tomos e as regiões',5)}ctx.salvar();pintar()}
 function nascerAlvo(){const x=cidX(14),z=cidZ(-58),g={tipo:'zumbi',n:1,x,z,nivel:1,t:0,vivos:1,temporario:true},e=ctx.criar('zumbi',1,x,z,true);ctx.grupos.push(g);e.grupo=g;e.casa={x,z};selvagens.push(e);fato=e;baseAbates=J.abates|0}
 function atualizar(dt){if(J.etapa===undefined||J.etapa>=PASSOS.length||J.chegada>0){fatuo.visible=brilho.visible=false;if(el.classList.contains('on')&&J.etapa>=PASSOS.length)el.classList.remove('on');return}
  const hp=heroi.position;pintar();
  if(J.etapa===0&&dist(hp,cidade)<26)avancar('Pouso das Almas · procure algo para se defender');
  else if(J.etapa===1&&J.armas.some(a=>a!=='maos'))avancar('Arma na mão');
  else if(J.etapa===2){if(!fato||!selvagens.includes(fato)){if((J.abates|0)>baseAbates||!fato)avancar('Bom trabalho');else nascerAlvo()}}
  else if(J.etapa===3&&Math.abs(hp.x)<6&&Math.abs(hp.z)<8)avancar('A capela é o único chão seguro');
  // fogo-fátuo: fica uns 12 m adiante, sobe e desce, e some quando o jogador está perto do destino
  if(J.etapa>=PASSOS.length){fatuo.visible=brilho.visible=false;return}
  let alvo=null;const d=destino();
  if(J.etapa===0||(J.etapa===3&&dist(hp,{x:0,z:cidZ(-55)})<70&&false)){if((rotaT-=dt)<=0){rotaT=2;rota=caminho()}const k=Math.min(rota.length-1,mais(rota.slice(1),hp)+1+5);alvo={x:rota[k][0],z:rota[k][1]}}
  else if(J.etapa===3){if((rotaT-=dt)<=0){rotaT=2;rota=trilha.slice().reverse()}if(dist(hp,rota[0]?{x:rota[0][0],z:rota[0][1]}:hp)>55&&dist(hp,cidade)>40){alvo={x:cidade.x,z:cidade.z}}else{const k=Math.min(rota.length-1,mais(rota,hp)+4);alvo=dist(hp,{x:0,z:3})<14?{x:0,z:3}:{x:rota[k][0],z:rota[k][1]}}}
  else if(d){const dx=d.x-hp.x,dz=d.z-hp.z,m=Math.hypot(dx,dz)||1,k=Math.min(1,10/m);alvo={x:hp.x+dx*k,z:hp.z+dz*k}}
  const mostrar=!!alvo&&!casas.dentro(hp)&&!J.bike;fatuo.visible=brilho.visible=mostrar;
  if(mostrar){const a=fatuo.position,y=Math.max(0,altura(alvo.x,alvo.z))+1.5+Math.sin(performance.now()/420)*.18;a.x+=(alvo.x-a.x)*Math.min(1,dt*(dist(a,alvo)>30?9:2.6));a.z+=(alvo.z-a.z)*Math.min(1,dt*(dist(a,alvo)>30?9:2.6));a.y+=(y-a.y)*Math.min(1,dt*3);brilho.position.copy(a);
   const pisca=.55+Math.sin(performance.now()/260)*.15;fatuo.material.opacity=pisca;brilho.material.opacity=.9}}
 return{atualizar,get etapa(){return J.etapa},avancar,passos:PASSOS}}
