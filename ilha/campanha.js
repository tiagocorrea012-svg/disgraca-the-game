'use strict';
// Campanha: avalia as missões de dados_campanha.js, mostra o objetivo atual na lateral (com seta e distância),
// guarda o progresso em J.missoes e abre o diário de missões. Não altera o jogo: só observa o estado.
function criarCampanha(ctx){const{camera,heroi,J,aviso,casas}=ctx,v=new THREE.Vector3();
 const feitas=()=>J.missoes||(J.missoes=[]),ok=id=>feitas().includes(id);
 const el=document.createElement('div');el.id='objetivo';el.innerHTML='<small></small><b></b><i><span></span><em></em></i>';document.body.appendChild(el);
 const cap=el.querySelector('small'),tit=el.querySelector('b'),seta=el.querySelector('span'),dis=el.querySelector('em');
 const tela=document.createElement('div');tela.id='missoes';tela.className='tela sobre';tela.hidden=true;document.body.appendChild(tela);
 tela.onclick=e=>{if(e.target===tela||e.target.closest('[data-fechar]'))tela.hidden=true};
 let espera=0,viuOrou=false,texto='',alvoAtual=null;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const casa=n=>casas.lista.find(c=>c.nome===n);
 function ponto(o){if(!o)return null;if(o.casa){const c=casa(o.casa);return c?{x:c.x,z:c.z}:null}if(o.regiao){const q=REGIOES.find(r=>r.id===o.regiao);return q?{x:q.x,z:q.z}:null}return{x:o.x,z:o.z}}
 function vale(c){const e=ctx.estado(),[t,a,b]=c;switch(t){
  case'etapa':return(J.etapa===undefined?99:J.etapa)>=a;case'perto':return dist(heroi.position,{x:a,z:b})<c[3];
  case'casa':{const k=casa(a);return!!k&&dist(heroi.position,k)<b}case'regiao':{const q=REGIOES.find(r=>r.id===a);return!!q&&dist(heroi.position,q)<b}
  case'abates':return e.abates>=a;case'chefes':return e.chefes>=a;case'arma':return J.armas.includes(a);case'lidos':return e.lidos>=a;
  case'sabidas':return J.sabidas.length>=a;case'almas':return e.almas>=a;case'dia':return e.dias>=a;case'ouro':return J.ouro>=a;case'cao':return!!J.cao;
  case'vistos':return(J.visto||[]).length>=a;case'visto':return(J.visto||[]).includes(a);case'mat':return(e.mat[a]|0)>=b;case'aura':return rankAura(J.aura||0)>=a;
  case'oracoes':return(J.oracoes|0)>=a;case'orou':return e.orou&&(J.oracoes|0)>0&&e.chefes>=3;case'essencia':return J.essencia>=a}return false}
 const pronta=m=>m.cond.every(vale);
 // a missão principal da vez: a primeira ainda não feita (as anteriores têm de estar feitas)
 const atual=()=>MISSOES.find(m=>m.tipo==='principal'&&!ok(m.id));
 function concluir(m){feitas().push(m.id);const p=m.premio||{};if(p.ouro)ctx.ouro(p.ouro);if(p.essencia)J.essencia+=p.essencia;
  aviso((m.tipo==='principal'?'Missão cumprida · ':'Missão secundária · ')+m.nome+(p.ouro?' · +'+p.ouro+' ouro':'')+(p.essencia?' · +'+p.essencia+' essência':''),5);som.tocar('nivel',.55);
  if(m.abrePonte){J.ponte=true;ctx.abrirPonte();aviso('A ponte surgiu no horizonte, ao sul',6)}
  if(m.cena)ctx.cena(m.cena);if(m.fim)setTimeout(fim,m.cena?CENAS_CIN[m.cena].dur*1000+500:300);ctx.salvar()}
 function atualizar(dt){if((J.etapa===undefined?99:J.etapa)<99){if(texto){texto='';el.classList.remove('on')}return}
  if(!viuOrou&&ctx.orou()){viuOrou=true;J.oracoes=(J.oracoes|0)+1}else if(viuOrou&&!ctx.orou())viuOrou=false;
  if((espera-=dt)<=0){espera=.5;let n=0;
   // missões secundárias e principais prontas; só uma principal por vez, para o ritmo da história
   for(const m of MISSOES)if(m.tipo==='secundaria'&&!ok(m.id)&&pronta(m)){concluir(m);n++}
   const a=atual();if(a&&pronta(a)){concluir(a);n++}}
  const m=atual();pintar(m);
  const p=m&&ponto(m.onde);if(!p||!m){el.classList.add('sem');return}el.classList.remove('sem');
  camera.getWorldDirection(v);const hp=heroi.position,dx=p.x-hp.x,dz=p.z-hp.z,d=Math.hypot(dx,dz);
  seta.style.transform='rotate('+Math.atan2(v.x*dz-v.z*dx,v.x*dx+v.z*dz)+'rad)';dis.textContent=d>999?'':Math.round(d)+' m'}
 function pintar(m){const t=m?m.id:'';if(t===texto)return;texto=t;if(!m){el.classList.remove('on');return}
  cap.textContent='Cap. '+m.cap+' · '+CAPITULOS[m.cap].nome;tit.textContent=m.obj;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
 function abrir(){const a=atual();tela.innerHTML='<div class="folha"><h2>Missões</h2><p>'+feitas().length+' de '+MISSOES.length+' concluídas</p><div class="caps">'+CAPITULOS.map(c=>{const l=MISSOES.filter(m=>m.cap===c.id);if(!l.length)return'';
   return'<section><h3>'+c.id+' · '+c.nome+'</h3><small>'+c.resumo+'</small><ul>'+l.map(m=>'<li class="'+(ok(m.id)?'feita':a&&a.id===m.id?'agora':'')+'"><b>'+m.nome+(m.tipo==='secundaria'?' <em>secundária</em>':'')+'</b><span>'+(ok(m.id)||(a&&a.id===m.id)||m.tipo==='secundaria'?m.desc:'···')+'</span></li>').join('')+'</ul></section>'}).join('')+'</div><button class="botao" data-fechar>Fechar</button></div>';tela.hidden=false}
 const botao=document.createElement('button');botao.className='botao fraco';botao.textContent='Missões';botao.onclick=abrir;const sair=document.querySelector('#sair');if(sair)sair.parentNode.insertBefore(botao,sair);
 // mixer de áudio na pausa: geral, música (ambiente) e efeitos
 {const m=document.createElement('div');m.id='mixer';m.innerHTML=[['geral','Geral'],['musica','Música'],['efeitos','Efeitos']].map(([k,n])=>'<label>'+n+'<input type="range" min="0" max="1" step=".05" data-k="'+k+'" value="'+MIX[k]+'"></label>').join('');m.oninput=e=>{const k=e.target.dataset.k;if(k)som.mix(k,+e.target.value)};const q=document.querySelector('#qualidade');if(q)q.parentNode.insertBefore(m,q.nextSibling);else if(sair)sair.parentNode.insertBefore(m,sair)}
 // final: texto sobre fundo escuro, sem jumpscare
 function fim(){if(J.final)return;J.final=true;ctx.salvar();const f=document.createElement('div');f.id='final';f.innerHTML='<p></p><button class="botao" hidden>Continuar na ilha</button>';document.body.appendChild(f);
  const p=f.querySelector('p'),b=f.querySelector('button');let i=0;const passo=()=>{if(i>=FINAL_TEXTOS.length){b.hidden=false;return}p.className='';void p.offsetWidth;p.textContent=FINAL_TEXTOS[i++];p.className='ver';setTimeout(passo,i===FINAL_TEXTOS.length?3500:4200)};b.onclick=()=>f.remove();passo()}
 return{atualizar,abrir,atual,concluir,pronta,fim,get feitas(){return feitas()},get mostrando(){return texto}}}
