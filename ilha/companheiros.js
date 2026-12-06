'use strict';
// Companheiros: comandos para a alma em campo, uma função própria por espécie, evolução e fusão.
const COMANDOS={seguir:['Seguir',12,17],atacar:['Atacar',19,30],ficar:['Permanecer',8,999],defender:['Defender',8,6.5]};// nome, alcance de busca, distância máxima do dono
const FUNCOES={combate:['Combate','bate 25% mais forte'],cura:['Cura','fecha suas feridas aos poucos'],luz:['Iluminação','ilumina e segura a corrupção'],defesa:['Proteção','você recebe 15% menos dano'],coleta:['Coleta','recolhe materiais extras'],caca:['Rastreio','você corre 8% mais rápido']};
const FUNCAO_DE={zumbi:'combate',esqueleto:'combate',lenhador:'combate',demonio:'combate',bruxa:'cura',enfermeira:'cura',fantasma:'luz',chorona:'luz',carrasco:'defesa',remendado:'defesa',mumia:'defesa',aranha:'coleta',palhaco:'coleta',lobisomem:'caca',vampiro:'caca'};
function criarCompanheiros(ctx){const{J,heroi,aviso,almas}=ctx;let comando='seguir',confirma=null;
 const el=document.createElement('div');el.id='compan';{const p=document.querySelector('#livro .lista');if(p)p.appendChild(el)}
 const funcao=a=>FUNCAO_DE[a.tipo]||'combate';
 const ativa=f=>almas.some(a=>a.ent&&a.ent.surge<=0&&funcao(a)===f);
 function ordenar(c){comando=c;for(const a of almas)if(a.ent)a.ent.posto=c==='ficar'?{x:a.ent.h.position.x,z:a.ent.h.position.z}:null;aviso('Ordem às almas: '+COMANDOS[c][0],1.8);som.tocar('clique',.8);pintar()}
 const proximo=()=>{const l=Object.keys(COMANDOS);ordenar(l[(l.indexOf(comando)+1)%l.length])};
 const alvoValido=(w,e,d,dDono)=>d<COMANDOS[comando][1]&&dDono<COMANDOS[comando][2];
 const posto=e=>comando==='ficar'?(e.posto||(e.posto={x:e.h.position.x,z:e.h.position.z})):null;
 const dano=a=>a&&funcao(a)==='combate'?1.25:1;
 const protege=()=>ativa('defesa')?.85:1;
 const passo=()=>ativa('caca')?1.08:1;
 function morte(e){if(e.alma||!ativa('coleta')||Math.random()>.5)return;const l=SAQUE[e.tipo];if(!l)return;const m=l[0][0],mat=ctx.materiais();mat[m]=Math.min(999,(mat[m]||0)+1);ctx.coleta('Companheiro recolheu '+MATERIAIS[m][0],'#8ff0d0')}
 function atualizar(dt){if(ativa('cura')&&J.vida>0)J.vida=Math.min(ctx.maxVida(),J.vida+1.6*dt);
  for(const a of almas){const e=a.ent;if(!e||funcao(a)!=='luz')continue;if(!e.farol)e.farol=aura(e.h,0,1.2,0,5,0xbfe8ff,.22);ctx.corromper(-.12*dt)}}

 // ---------- evolução e fusão ----------
 const custoEvo=a=>({nivel:3*((a.rar|0)+1),essencia:80*((a.rar|0)+1),alma:(a.rar|0)+1});
 function podeEvoluir(a){const c=custoEvo(a);return(a.rar|0)<5&&!a.ent&&(J.adm||(a.nivel>=c.nivel&&J.essencia>=c.essencia&&(ctx.materiais().alma||0)>=c.alma))}
 function evoluir(i){const a=almas[i];if(!a||!podeEvoluir(a))return;const c=custoEvo(a);if(!J.adm){J.essencia-=c.essencia;ctx.materiais().alma-=c.alma}a.rar=(a.rar|0)+1;ctx.refazer(a);som.tocar('nivel');aviso(a.nome+' evoluiu: '+RARIDADES[a.rar].nome,3);ctx.registrar(a.nome+' evoluiu para '+RARIDADES[a.rar].nome);ctx.pintar();ctx.salvar()}
 const par=i=>{const a=almas[i];return a&&!a.ent?almas.findIndex((b,k)=>k!==i&&b.tipo===a.tipo&&!b.ent):-1};
 function fundir(i){const k=par(i);if(k<0)return;const a=almas[i],b=almas[k];a.nivel=Math.max(a.nivel,b.nivel)+2;a.rar=Math.min(5,Math.max(a.rar|0,b.rar|0)+((a.rar|0)===(b.rar|0)?1:0));almas.splice(k,1);J.almaSel=0;ctx.refazer(a);som.tocar('conjurar');aviso('Fusão: '+a.nome+' agora é '+RARIDADES[a.rar].nome+', vínculo '+a.nivel,4);ctx.registrar('Fundiu duas almas em '+a.nome);ctx.pintar();ctx.salvar()}
 function pintar(){let h=`<div class="rotulo grupo">Ordem às almas (tecla 0)</div><p>`+Object.entries(COMANDOS).map(([k,[n]])=>`<button class="botao ${comando===k?'':'fraco'}" data-cmd="${k}">${n}</button>`).join('')+'</p><div class="rotulo grupo">Evolução e fusão</div><ul>';
  h+=almas.map((a,i)=>{const c=custoEvo(a),F=FUNCOES[funcao(a)],r=RARIDADES[a.rar|0];return`<li><div class="info">${String(a.nome).replace(/[<&]/g,'')} <em style="color:${r.css}">${r.nome}</em><div class="rotulo">${F[0]}: ${F[1]}</div><div class="rotulo">Evoluir: vínculo ${c.nivel}, ${c.essencia} essência, ${c.alma} fragmento de alma${a.ent?' · recolha primeiro':''}</div></div><button class="botao" data-evo="${i}" ${podeEvoluir(a)?'':'disabled'}>Evoluir</button><button class="botao fraco" data-fus="${i}" ${par(i)<0?'disabled':''}>${confirma===i?'Confirmar':'Fundir'}</button></li>`}).join('')||'<li class="rotulo">Capture uma alma primeiro</li>';
  el.innerHTML=h+'</ul>'}
 el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.cmd){confirma=null;ordenar(d.cmd)}else if(d.evo){confirma=null;evoluir(+d.evo)}else if(d.fus){if(confirma!==+d.fus){confirma=+d.fus;pintar();return}confirma=null;fundir(+d.fus)}pintar()});
 return{atualizar,pintar,ordenar,proximo,alvoValido,posto,dano,protege,passo,morte,evoluir,fundir,funcao,get comando(){return comando}}}
