'use strict';
// Força sem níveis: a aura cresce com o que se enfrenta e a noite a desperta. E as conquistas (primeira versão).
// [nome, aura necessária, cor]
const AURAS=[['Apagada',0,0x6a6a90],['Fagulha',120,0x8aa0ff],['Chama',380,0x9a70ff],['Brasa Viva',850,0xff8a30],['Aura Sombria',1700,0xc040ff],['Aura Abissal',3200,0xff2a50],['Pesadelo Encarnado',5800,0xffffff]];
const rankAura=a=>{let r=0;while(r+1<AURAS.length&&a>=AURAS[r+1][1])r++;return r};
const textoAura=a=>{const r=rankAura(a),p=AURAS[r+1];return AURAS[r][0]+(p?' · '+Math.floor(a)+'/'+p[1]:' · no auge')};
// de dia a aura soma pouco; de noite ela cresce com as noites sobrevividas
const forcaDaAura=(a,noite,dias)=>{const r=rankAura(a);return 1+r*.05+(noite?.06+r*.03+Math.min(15,dias||1)*.01:0)};
// saves antigos: o nível vira aura equivalente
const auraDeNivel=(n,xp)=>{let s=xp||0;for(let i=1;i<(n||1);i++)s+=60+i*40;return s};

const CONQUISTAS=[
 ['sangue1','Primeiro sangue','Derrube uma criatura',e=>e.abates>=1],
 ['cacador','Caçador do pesadelo','Derrube 50 criaturas',e=>e.abates>=50],
 ['ceifador','Ceifador','Derrube 250 criaturas',e=>e.abates>=250],
 ['chefe','Cabeça do monstro','Derrube um chefe',e=>e.chefes>=1],
 ['sebo','Melhor amigo','Ganhe a companhia do cão Sebo',e=>e.J.cao],
 ['alma','Colecionador','Prenda uma alma no grimório',e=>e.almas>=1],
 ['tomo','Leitor maldito','Leia 3 tomos',e=>e.J.lidos>=3],
 ['mago','Aprendiz','Aprenda 4 magias',e=>e.J.sabidas.length>=4],
 ['viajante','Viajante','Observe 5 lugares pelas placas',e=>(e.J.visto||[]).length>=5],
 ['cartografo','Sem lugar escondido','Observe todas as 8 regiões',e=>REGIOES.every(q=>(e.J.visto||[]).includes(q.id))],
 ['bilhetes','Arqueólogo do pesadelo','Leia 20 bilhetes dos lugares',e=>(e.J.bilhetes||[]).length>=20],
 ['serra','Lenhador','Empunhe a motosserra',e=>e.J.armas.includes('serra')],
 ['artilheiro','Artilharia pesada','Carregue a bazuca',e=>e.J.armas.includes('bazuca')],
 ['rico','Bolso cheio','Junte 300 de ouro',e=>e.J.ouro>=300],
 ['noite','Ainda vivo','Chegue ao 3º dia',e=>e.dias>=3],
 ['semana','Morador da ilha','Chegue ao 8º dia',e=>e.dias>=8],
 ['aura','Aura sombria','Desperte a Aura Sombria',e=>rankAura(e.J.aura||0)>=4]];

function criarConquistas(ctx){const{J}=ctx;let espera=0,fila=[],mostra=0;
 const caixa=document.createElement('div');caixa.id='conquista';document.body.appendChild(caixa);
 const tela=document.createElement('div');tela.id='feitos';tela.className='tela sobre';tela.hidden=true;document.body.appendChild(tela);
 tela.onclick=e=>{if(e.target===tela||e.target.closest('[data-fechar]'))tela.hidden=true};
 const feitas=()=>J.feitos||(J.feitos=[]);
 const estado=()=>({J,abates:J.abates|0,chefes:J.chefes|0,almas:ctx.almas.length,dias:ctx.dias()});
 function conferir(){if(J.adm)return 0;const e=estado();let n=0;for(const[id,nome,,ok]of CONQUISTAS)if(!feitas().includes(id)&&ok(e)){feitas().push(id);fila.push(nome);n++}if(n)ctx.salvar();return n}
 function atualizar(dt){if((espera-=dt)<=0){espera=1;conferir()}
  if(mostra>0){if((mostra-=dt)<=0)caixa.classList.remove('on')}else if(fila.length){caixa.innerHTML='<small>Conquista</small><b>'+fila.shift()+'</b>';caixa.classList.add('on');mostra=4;som.tocar('nivel',.5)}}
 function abrir(){const f=feitas();tela.innerHTML='<div class="folha"><h2>Conquistas</h2><p>'+f.length+' de '+CONQUISTAS.length+' · '+textoAura(J.aura||0)+'</p><ul>'+CONQUISTAS.map(([id,n,d])=>'<li class="'+(f.includes(id)?'feita':'')+'"><b>'+n+'</b><span>'+d+'</span></li>').join('')+'</ul><button class="botao" data-fechar>Fechar</button></div>';tela.hidden=false}
 const botao=document.createElement('button');botao.className='botao fraco';botao.textContent='Conquistas';botao.onclick=abrir;const sair=document.querySelector('#sair');if(sair)sair.parentNode.insertBefore(botao,sair);
 return{atualizar,conferir,abrir,get feitas(){return feitas()}}}
