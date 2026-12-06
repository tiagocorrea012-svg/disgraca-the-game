'use strict';
// Jornada do começo: o personagem acorda longe da cidade, vai ao Armazém Geral, pega o facão lá dentro,
// e ao sair dois zumbis surgem. Só então a ilha "liga": criaturas, tomos e o resto vão chegando aos poucos.
// O objetivo fica numa lateral, só em texto: sem seta e sem dica de local.
const PASSOS=[
 'Encontre o Armazém Geral',
 'Pegue o facão',
 'Saia do armazém',
 'Derrube os dois zumbis'];
function criarJornada(ctx){const{heroi,camera,J,aviso,casas,selvagens}=ctx;
 const loja=casas.lista.find(c=>c.nome==='ARMAZÉM GERAL'),alvoLoja=loja?{x:loja.x,z:loja.z}:{x:0,z:cidZ(-50)};
 const el=document.createElement('div');el.id='jornada';el.innerHTML='<small>Objetivo</small><b></b>';document.body.appendChild(el);
 const tit=el.querySelector('b');
 let fatos=[],texto='',baseAbates=0;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const facao=()=>typeof FACAO_CASA!=='undefined'&&FACAO_CASA?FACAO_CASA:alvoLoja;
 function alvo(){const e=J.etapa;if(e===0)return alvoLoja;if(e===1)return facao();if(e===2)return null;
  if(e===3){const vivos=fatos.filter(z=>selvagens.includes(z));let m=null,md=1e9;for(const z of vivos){const d=dist(z.h.position,heroi.position);if(d<md){md=d;m=z.h.position}}return m?{x:m.x,z:m.z}:null}return null}
 function pintar(){const p=PASSOS[J.etapa]||'';if(p!==texto){texto=p;tit.textContent=p;el.classList.remove('on');void el.offsetWidth;el.classList.toggle('on',!!p)}}
 const DICAS=[null,'E pega o item',null,'Clique golpeia · rolar desvia'];
 function proxima(msg){J.etapa++;if(msg)aviso(msg,4.5);else if(DICAS[J.etapa])aviso(window.TOQUE?'Use os botões da direita':DICAS[J.etapa],4);som.tocar('nivel',.5);ctx.salvar();pintar()}
 function dois(){fatos=[];const h=heroi.position;let a0=Math.random()*6.28,feitos=0;
  for(let k=0;k<40&&feitos<2;k++){const a=a0+k*.7,r=8+(k%3)*1.5,x=h.x+Math.cos(a)*r,z=h.z+Math.sin(a)*r;if(altura(x,z)<.3||casas.dentro({x,z})||ctx.obstaculos.some(o=>!o.off&&Math.hypot(o.x-x,o.z-z)<(o.r||0)+1.2))continue;
   const g={tipo:'zumbi',n:1,x,z,nivel:1,t:0,vivos:1,temporario:true},e=ctx.criar('zumbi',1,x,z,true);ctx.grupos.push(g);e.grupo=g;e.casa={x,z};selvagens.push(e);fatos.push(e);feitos++;a0+=1.9}
  baseAbates=J.abates|0}
 function fim(){J.etapa=99;J.graca=0;aviso('A ilha acordou · procure os tomos e os lugares marcados nas placas',6);som.tocar('nivel',.6);ctx.salvar();pintar()}
 function atualizar(dt){if(J.etapa===undefined||J.etapa>=PASSOS.length){if(texto){texto='';el.classList.remove('on')}return}
  const hp=heroi.position,aqui=casas.dentro(hp),dentro=!!loja&&aqui===loja;pintar();
  if(J.etapa===0&&(dentro||dist(hp,alvoLoja)<7))proxima();
  if(J.etapa===1&&J.armas.includes('facao')){J.arma='facao';proxima('Facão na mão · agora saia')}
  if(J.etapa===2&&!dentro){dois();proxima('Dois zumbis! Use o facão');}
  if(J.etapa===3){if(!fatos.length||fatos.every(z=>!selvagens.includes(z)))fim()}
}
 return{atualizar,get etapa(){return J.etapa},proxima,passos:PASSOS}}
