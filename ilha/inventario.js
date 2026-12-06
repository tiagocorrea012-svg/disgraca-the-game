'use strict';
// Inventário em quadradinhos: o que está no corpo à esquerda, a mochila em grade no meio, o item escolhido à direita.
function criarInventario(ctx){const{J}=ctx;let sel=null,confirma=null;
 const CORPO=[['dir','Mão direita'],['esq','Mão esquerda'],['cabeca','Cabeça'],['peito','Peito'],['botas','Pés'],['amuleto','Amuleto'],['anel','Anel'],['luz','Luz']];
 const nomeLuz=()=>J.luz==='lanterna'?'Lanterna':'Lampião';
 // tudo o que a pessoa carrega, cada coisa com uma chave estável
 function coisas(){const E=ctx.equip();E.html();const l=[];
  for(const i of E.itens){const arma=PECAS[i.base][1]==='arma';if(arma&&!J.armas.includes(i.base))continue;l.push({k:'p'+i.id,i,arma,nome:E.nome(i),ic:iconePeca(i.base),rar:i.rar,uso:E.emUso(i)&&(!arma||i.base===J.arma),gasto:i.dur/Q_durab(i)})}
  l.sort((a,b)=>(b.uso-a.uso)||(b.arma-a.arma)||b.rar-a.rar);
  if(J.pocoes>0)l.push({k:'pocao',nome:'Poção',ic:svg(IC_POCAO),rar:1,n:J.pocoes});
  for(const[m,[nome,r]]of Object.entries(MATERIAIS)){const n=ctx.materiais()[m];if(n)l.push({k:'m'+m,mat:m,nome,ic:icone(m),rar:r,n})}
  return l}
 const Q_durab=i=>EQUIP.durabilidade[i.rar];
 const cela=(c,extra='')=>c?`<button class="cela ${sel===c.k?'sel':''} ${c.uso?'uso':''}" style="--rar:${RARIDADES[c.rar].css}" data-sel="${c.k}" title="${c.nome}">${c.ic}${c.n?'<b>'+c.n+'</b>':''}${c.gasto!==undefined?'<i style="width:'+Math.round(Math.max(0,c.gasto)*100)+'%"></i>':''}<span>${c.nome}</span></button>`:`<div class="cela vazia">${extra}</div>`;
 const bt=(d,n,off,fraco)=>`<button class="botao ${fraco?'fraco':''}" ${d} ${off?'disabled':''}>${n}</button>`;
 function noCorpo(lugar,l){const E=ctx.equip();if(lugar==='dir')return l.find(c=>c.arma&&c.i.base===J.arma);if(lugar==='esq'){const e=ctx.esquerda();return e&&l.find(c=>c.arma&&c.i.base===e)}
  if(lugar==='luz')return{k:'luz',nome:nomeLuz(),ic:svg(DESENHOS.lanterna),rar:0,uso:!J.apagada};const i=E.noLugar(Object.keys(PECAS).find(k=>PECAS[k][1]===lugar));return i&&l.find(c=>c.i===i)}
 function ficha(c){if(!c)return'<p class="rotulo">Toque num quadrado para ver, usar ou largar</p>';const E=ctx.equip(),r=RARIDADES[c.rar];let t=`<h3 style="color:${r.css}">${c.nome}</h3>`,b='';
  if(c.k==='pocao'){t+=`<p class="rotulo">Vida e mana · ${J.pocoes} guardadas</p>`;b=bt('data-faz="beber"','Beber')+bt('data-faz="largarpocao"','Largar uma')}
  else if(c.k==='luz'){t+='<p class="rotulo">'+(J.apagada?'guardada':'em mãos')+'</p>';b=bt('data-faz="luz"',J.apagada?'Pegar':'Guardar')+bt('data-faz="tipoluz"','Trocar tipo',false,true)}
  else if(c.mat){t+=`<p class="rotulo">Material · ${r.nome} · ${c.n} unidades</p>`;b=bt('data-faz="jogar"',confirma===c.k?'Confirmar':'Jogar fora',false,true)}
  else{const i=c.i,P=EQUIP,m=E.custoMelhoria(i),rp=E.custoReparo(i),max=P.durabilidade[i.rar];t+=`<p class="rotulo">${r.nome} · ${i.dur<=0?'quebrado':'uso '+Math.ceil(i.dur/max*100)+'%'}${c.uso?' · em uso':''}</p>`+E.linhas(i).map(x=>'<p class="rotulo">'+x+'</p>').join('');
   b=bt('data-faz="usar"',c.arma?'Empunhar':c.uso?'Tirar':'Vestir',c.arma&&c.uso)+bt('data-faz="largar"','Largar')+bt('data-faz="melhorar"','Melhorar',i.nv>=P.melhoriaMax||!E.tem(m),true)+bt('data-faz="reparar"','Reparar',i.dur>=max||!E.tem(rp),true)+bt('data-faz="desmontar"',confirma===c.k?'Confirmar':'Desmontar',E.emUso(i),true);
   t+=`<p class="rotulo">Melhorar: ${i.nv>=P.melhoriaMax?'no máximo':E.textoCusto(m)}${i.dur<max?' · Reparar: '+E.textoCusto(rp):''}</p>`}
  return t+'<div class="acoes">'+b+'</div>'}
 function html(){const l=coisas(),E=ctx.equip(),total=Math.max(40,Math.ceil(l.length/8)*8),corpo=CORPO.map(([k,n])=>[k,n,noCorpo(k,l)]);
  const c=l.find(q=>q.k===sel)||corpo.map(x=>x[2]).find(q=>q&&q.k===sel);
  let g='';for(let n=0;n<total;n++)g+=cela(l[n]);
  return`<div class="bolsa"><div class="corpo">${corpo.map(([,n,q])=>'<div class="vaga"><small>'+n+'</small>'+cela(q,'')+'</div>').join('')}</div><div><div class="grade">${g}</div><div class="acoes">${bt('data-faz="forjar"','Forjar peça',!E.podeForjar(),true)}${ctx.esquerda()?bt('data-faz="trocar"','Trocar de mão',false,true):''}${bt('data-faz="almas"','Almas',false,true)}</div></div><aside>${ficha(c)}</aside></div>`}
 // devolve true quando mexeu em algo e a tela precisa ser repintada
 function clique(el){const b=el.closest&&el.closest('[data-sel],[data-faz]');if(!b)return false;const d=b.dataset,E=ctx.equip();
  if(d.sel){sel=d.sel;confirma=null;return true}const f=d.faz,i=sel&&sel[0]==='p'&&sel!=='pocao'?E.itens.find(x=>'p'+x.id===sel):null;
  if((f==='jogar'||f==='desmontar')&&confirma!==sel){confirma=sel;return true}confirma=null;
  if(f==='beber')ctx.beber();else if(f==='largarpocao')ctx.largarPocao();else if(f==='luz')ctx.mexer('luz');else if(f==='tipoluz')ctx.mexer('tipoluz');else if(f==='trocar')ctx.mexer('trocar');else if(f==='almas')ctx.mexer('almas');else if(f==='forjar')E.forjar();
  else if(f==='jogar'&&sel[0]==='m'){ctx.materiais()[sel.slice(1)]=0;sel=null}
  else if(i){if(f==='usar')E.equipar(i.id);else if(f==='melhorar')E.melhorar(i.id);else if(f==='reparar')E.reparar(i.id);else if(f==='desmontar'){E.desmontar(i.id);sel=null}else if(f==='largar'){if(PECAS[i.base][1]==='arma')ctx.mexer('largar',i.base);else E.soltar(i.id);sel=null}}
  ctx.salvar();return true}
 return{html,clique,coisas,get sel(){return sel},escolher(k){sel=k}}}
