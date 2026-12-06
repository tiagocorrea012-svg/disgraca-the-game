'use strict';
// Conta (nome + senha de 4 dígitos), save na nuvem e amigos. Banco: Supabase, só pelas funções dg_* de ferramentas/banco.sql.
// A chave abaixo é a PÚBLICA do projeto (publishable ou anon). Nunca colocar aqui a secret/service_role.
const NUVEM=window.NUVEM_TESTE||{url:'https://ajbrgqqnkpzsfmqdnvyi.supabase.co',chave:'sb_publishable_aVSNRqQ_G5uapXdF0Cx53w_1ljijgVz'};
window.nuvem=(function(){
 const j=window.jogo,CONTA='disgraca.conta',DONO='disgraca.dono',$q=s=>document.querySelector(s);
 const ler=(k,d)=>guardar.ler(k,d),gravar=(k,v)=>guardar.gravar(k,v),vazio=()=>({ativo:null,lista:[],apagados:[]});
 const sessao=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){}return null};
 let conta=ler(CONTA,null),amigos=[],chamados=[],enviado='',salvando=false,vistos=new Set(),cartao=null;
 const redeLocal=!!window.SEMENTE&&!window.SALA;
 const ERROS={nome_invalido:'O nome precisa de 3 a 18 letras ou números',pin_invalido:'A senha são 4 números',nome_em_uso:'Esse nome já tem dono',
  nao_confere:'Nome ou senha não conferem',travado:'Muitas senhas erradas · conta travada',muitas_contas:'Muitas contas novas agora · tente mais tarde',
  nao_achei:'Não achei ninguém com esse nome',voce_mesmo:'Esse é o seu nome',lista_cheia:'Sua lista está cheia',sem_pedido:'O pedido não existe mais',
  nao_pode:'Só dá para chamar amigos',sessao:'Sua sessão venceu · entre de novo',sem_chave:'O banco em nuvem ainda não foi configurado',
  sem_banco:'O banco ainda não tem as tabelas · rode o banco.sql',rede:'Sem conexão com a nuvem',grande_demais:'O save ficou grande demais'};
 const texto=r=>(ERROS[r.erro]||ERROS.rede)+(r.erro==='travado'&&r.espera?' · espere '+Math.ceil(r.espera/60)+' min':'');
 async function rpc(nome,dados,extra){if(!NUVEM.chave)return{erro:'sem_chave'};
  const h={apikey:NUVEM.chave,'Content-Type':'application/json'};if(NUVEM.chave.startsWith('eyJ'))h.Authorization='Bearer '+NUVEM.chave;
  try{const r=await fetch(NUVEM.url+'/rest/v1/rpc/'+nome,Object.assign({method:'POST',headers:h,body:JSON.stringify(dados)},extra));
   if(r.status===404)return{erro:'sem_banco'};if(!r.ok)return{erro:'rede'};const t=await r.text();return t?JSON.parse(t):{}}catch(e){return{erro:'rede'}}}
 const comSessao=async(nome,dados,extra)=>{if(!conta)return{erro:'sessao'};const r=await rpc(nome,Object.assign({p_token:conta.token},dados),extra);if(r.erro==='sessao'){conta=null;gravar(CONTA,null);pintar();j.aviso(ERROS.sessao,5)}return r};

 // ---------- save ----------
 const local=()=>ler(HEROIS_CHAVE,vazio()),HEROIS_CHAVE='disgraca.herois2';
 // save da nuvem de outra temporada é ignorado (e substituído na próxima gravação); contas e amigos continuam
 const TEMPORADA=2,daNuvem=s=>s&&s.v===TEMPORADA?s.herois:null;
 // junta dois conjuntos de sobreviventes: de cada um vale o jogado por último; apagado continua apagado
 function juntar(a,b){a=a||vazio();b=b||vazio();const apagados=[...new Set([...(a.apagados||[]),...(b.apagados||[])])].slice(-200),m=new Map();
  for(const h of[...(b.lista||[]),...(a.lista||[])]){if(!h||!h.id||apagados.includes(h.id))continue;const o=m.get(h.id);if(!o||(h.quando||0)>=(o.quando||0))m.set(h.id,h)}
  const lista=[...m.values()],ativo=[a.ativo,b.ativo].find(i=>m.has(i))||(lista.slice().sort((x,y)=>(y.quando||0)-(x.quando||0))[0]||{}).id||null;
  return{ativo,lista,apagados}}
 const resumo=h=>JSON.stringify(h);
 async function sincronizar(){if(!conta||salvando)return false;const h=local(),r0=resumo(h);if(r0===enviado)return true;salvando=true;
  const r=await comSessao('dg_salvar',{p_save:{v:TEMPORADA,herois:h},p_versao:conta.versao});salvando=false;if(!conta)return false;
  if(r.erro==='conflito'){conta.versao=r.versao;gravar(CONTA,conta);j.receberHerois(juntar(local(),daNuvem(r.save)))}
  else if(!r.erro){conta.versao=r.versao;gravar(CONTA,conta);enviado=r0;estadoSave('Salvo na nuvem');return true}else estadoSave(texto(r));return false}
 async function baixar(){const r=await comSessao('dg_carregar',{});if(r.erro||!conta)return;
  if(r.versao!==conta.versao){conta.versao=r.versao;gravar(CONTA,conta);j.receberHerois(juntar(local(),daNuvem(r.save)))}else if(daNuvem(r.save))enviado=resumo(daNuvem(r.save));
  sincronizar()}
 async function autenticar(criar,nome,pin){const r=await rpc(criar?'dg_criar':'dg_entrar',{p_nome:nome,p_pin:pin});if(r.erro)return r;
  const dono=ler(DONO,null),meu=r.nome.toLowerCase(),nuvemH=daNuvem(r.save);
  // save sem dono (jogado antes de criar a conta) sobe junto; de outra conta não se mistura
  j.trocarHerois(!dono||dono===meu?juntar(local(),nuvemH):nuvemH||vazio());
  gravar(DONO,meu);conta={token:r.token,nome:r.nome,versao:r.versao};gravar(CONTA,conta);enviado='';await sincronizar();return r}
 async function sair(){j.salvar();enviado='';if(!await sincronizar()&&!await sincronizar()&&conta)return{erro:'rede'};
  await comSessao('dg_sair',{});conta=null;gravar(CONTA,null);gravar(DONO,null);j.trocarHerois(vazio());return{}}

 // ---------- salas e amigos ----------
 const irPara=q=>{j.salvar();sincronizar().finally(()=>{location.href=location.pathname+'?'+q})};
 const novaSala=()=>{const L='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>L[n%32]).join('')};
 function entrarSala(sala){if(sala===window.SALA)return j.aviso('Você já está nessa sala',3);sessao('disgraca.direto','1');irPara('sala='+encodeURIComponent(sala))}
 async function chamar(nome){if(window.SALA){const r=await comSessao('dg_chamar',{p_nome:nome,p_sala:window.SALA});j.aviso(r.erro?texto(r):nome+' recebeu o chamado',3);return}
  sessao('disgraca.chamar',nome);sessao('disgraca.direto','1');irPara('sala='+novaSala()+'&dono=1')}
 async function amizade(nome,acao){const r=await comSessao('dg_amigo',{p_nome:nome,p_acao:acao});
  recado(r.erro?texto(r):r.feito==='aceito'?'Agora vocês são amigos':r.feito==='pedido'?'Pedido enviado a '+nome:'Removido');await presenca();return r}
 async function presenca(){if(!conta)return;const r=await comSessao('dg_presenca',{p_sala:window.SALA||null});if(r.erro)return;amigos=r.amigos||[];chamados=r.chamados||[];pintar();avisar()}

 // ---------- telas ----------
 const el=(html)=>{const d=document.createElement('div');d.innerHTML=html.trim();const n=d.firstChild;document.body.appendChild(n);return n};
 const telaConta=el(`<section id="conta" class="tela escura sobre" hidden><div class="painel caixa"><header><div><div class="rotulo">Save na nuvem</div><h2 id="ctitulo">Conta</h2></div><button class="botao" data-x>Fechar</button></header>
  <form id="fconta" autocomplete="off"><input id="cnome" maxlength="18" placeholder="Nome" aria-label="Nome da conta" autocapitalize="off" spellcheck="false"><input id="cpin" type="password" inputmode="numeric" maxlength="4" placeholder="Senha de 4 números" aria-label="Senha de 4 números">
  <button class="botao principal" type="submit">Entrar</button><button class="botao fraco" type="button" id="ccriar">Criar conta nova</button></form>
  <div id="logado" hidden><p class="rotulo">Seus sobreviventes acompanham esta conta em qualquer aparelho</p><button class="botao fraco" id="csair">Sair da conta</button></div>
  <p class="rotulo" id="crecado" role="status"></p></div></section>`);
 const telaAmigos=el(`<section id="amigos" class="tela escura sobre" hidden><div class="painel caixa"><header><div><div class="rotulo">Jogar junto</div><h2>Amigos</h2></div><button class="botao" data-x>Fechar</button></header>
  <form id="famigo" autocomplete="off"><input id="anomeAmigo" maxlength="18" placeholder="Nome da conta do amigo" aria-label="Nome da conta do amigo" autocapitalize="off" spellcheck="false"><button class="botao" type="submit">Adicionar</button></form>
  <ul id="listaAmigos"></ul><p class="rotulo" id="arecado" role="status"></p></div></section>`);
 const aviso_=el(`<div id="chamado" hidden role="alert"><span></span><div><button class="botao" data-sim></button><button class="botao fraco" data-nao></button></div></div>`);
 // o que se digita aqui não vira comando do jogo
 for(const s of[telaConta,telaAmigos]){for(const t of['keydown','keyup'])s.addEventListener(t,e=>{e.stopPropagation();if(t==='keydown'&&e.key==='Escape')s.hidden=true});s.querySelector('[data-x]').onclick=()=>s.hidden=true}
 const recado=t=>{$q('#arecado').textContent=t;$q('#crecado').textContent=t};
 const estadoSave=t=>{if(conta&&!telaConta.hidden)$q('#crecado').textContent=t};
 function abrir(s){recado('');telaConta.hidden=s!=='conta';telaAmigos.hidden=s!=='amigos';pintar();if(s==='amigos')presenca();else if(!conta)$q('#cnome').focus()}
 const botoes=[];
 for(const[pai,antes]of[['#titulo nav','a'],['#pausa','#continuar']]){const p=$q(pai),ref=p.querySelector(antes);
  for(const tipo of['conta','amigos']){const b=document.createElement('button');b.className='botao fraco';b.dataset.nuvem=tipo;b.onclick=()=>abrir(tipo==='amigos'&&!conta?'conta':tipo);p.insertBefore(b,ref);botoes.push(b)}}
 function enviarForm(criar){const nome=$q('#cnome').value.trim(),pin=$q('#cpin').value;if(!nome||!/^\d{4}$/.test(pin))return recado('Digite o nome e a senha de 4 números');
  recado(criar?'Criando a conta…':'Entrando…');autenticar(criar,nome,pin).then(r=>{if(r.erro)return recado(texto(r));recado('Pronto! Carregando…');location.reload()})}
 $q('#fconta').onsubmit=e=>{e.preventDefault();enviarForm(false)};$q('#ccriar').onclick=()=>enviarForm(true);
 $q('#cpin').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'')};
 $q('#csair').onclick=()=>{recado('Salvando e saindo…');sair().then(r=>{if(r.erro)return recado('Não consegui salvar na nuvem · tente de novo');location.reload()})};
 $q('#famigo').onsubmit=e=>{e.preventDefault();const c=$q('#anomeAmigo'),n=c.value.trim();if(n){c.value='';amizade(n,'pedir')}};
 const lista=$q('#listaAmigos');
 lista.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=amigos[+b.dataset.i];if(!a)return;const f=b.dataset.a;
  if(f==='entrar')entrarSala(a.sala);else if(f==='chamar')chamar(a.nome);else if(f==='aceitar')amizade(a.nome,'aceitar');
  else if(b.textContent!=='Confirmar')b.textContent='Confirmar';else amizade(a.nome,'remover')};
 let pintado='';
 function pintar(){const pedidos=amigos.filter(a=>!a.aceito&&a.recebido).length,online=amigos.filter(a=>a.online).length;
  for(const b of botoes){const t=b.dataset.nuvem==='conta'?(conta?'Conta · '+conta.nome:'Entrar na conta'):'Amigos'+(pedidos?' · '+pedidos+' pedido'+(pedidos>1?'s':''):online?' · '+online+' online':'');if(b.textContent!==t)b.textContent=t}
  $q('#fconta').hidden=!!conta;$q('#logado').hidden=!conta;$q('#ctitulo').textContent=conta?conta.nome:'Conta';
  const html=amigos.map((a,i)=>{const bt=(f,t,c='')=>`<button class="botao ${c}" data-a="${f}" data-i="${i}">${t}</button>`;
   const estado=!a.aceito?(a.recebido?'Quer ser seu amigo':'Pedido enviado'):!a.online?'Offline':a.sala?(a.sala===window.SALA?'Na sua sala':'Numa sala'):'Online';
   const acoes=!a.aceito?(a.recebido?bt('aceitar','Aceitar')+bt('remover','Recusar','fraco'):bt('remover','Cancelar','fraco')):(redeLocal?'':(a.sala&&a.sala!==window.SALA?bt('entrar','Entrar'):'')+(a.online&&a.sala!==window.SALA?bt('chamar','Chamar'):''))+bt('remover','Remover','fraco');
   return`<li class="${a.online?'on':''}"><div class="info">${esc_(a.nome)}<div class="rotulo">${estado}</div></div>${acoes}</li>`}).join('')||'<li class="rotulo">Ninguém ainda · adicione pelo nome da conta</li>';
  if(html!==pintado)lista.innerHTML=pintado=html}
 const esc_=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 // chamados e pedidos aparecem por cima do jogo; no PC, a tecla I aceita
 function avisar(){if(cartao)return;
  const c=chamados.find(x=>!vistos.has('c'+x.nome+x.sala)&&x.sala!==window.SALA),p=amigos.find(a=>!a.aceito&&a.recebido&&!vistos.has('p'+a.nome));
  if(c&&!redeLocal)mostrar('c'+c.nome+c.sala,c.nome+' está te chamando','Entrar',()=>comSessao('dg_chamar',{p_nome:c.nome,p_sala:null}).then(()=>entrarSala(c.sala)),'Agora não',()=>comSessao('dg_chamar',{p_nome:c.nome,p_sala:null}));
  else if(p)mostrar('p'+p.nome,p.nome+' quer ser seu amigo','Aceitar',()=>amizade(p.nome,'aceitar'),'Depois',()=>{})}
 function mostrar(chave,titulo,sim,fazer,nao,recusar){vistos.add(chave);const fechar=()=>{clearTimeout(cartao&&cartao.t);cartao=null;aviso_.hidden=true};
  cartao={aceitar:()=>{fechar();fazer()},t:setTimeout(fechar,25000)};aviso_.querySelector('span').textContent=titulo;
  const s=aviso_.querySelector('[data-sim]'),n=aviso_.querySelector('[data-nao]');s.textContent=sim+(window.TOQUE?'':' · I');n.textContent=nao;s.onclick=cartao.aceitar;n.onclick=()=>{fechar();recusar()};aviso_.hidden=false;if(typeof som!=='undefined'&&som.tocar)som.tocar('nivel',.5)}
 addEventListener('keydown',e=>{if(e.code==='KeyI'&&cartao&&!e.repeat)cartao.aceitar()});

 pintar();
 const direto=sessao('disgraca.direto'),paraChamar=sessao('disgraca.chamar');sessao('disgraca.direto',null);sessao('disgraca.chamar',null);
 (async()=>{if(conta)await baixar();if(direto)j.continuar();await presenca();if(paraChamar&&window.SALA)setTimeout(()=>chamar(paraChamar),2500)})();
 setInterval(sincronizar,15000);setInterval(presenca,10000);
 addEventListener('pagehide',()=>{if(!conta)return;j.salvar();const h=local();if(resumo(h)!==enviado)rpc('dg_salvar',{p_token:conta.token,p_save:{v:TEMPORADA,herois:h},p_versao:conta.versao},{keepalive:true})});
 return{abrir,autenticar,sair,sincronizar,baixar,presenca,amizade,chamar,entrarSala,juntar,get conta(){return conta},get amigos(){return amigos},get chamados(){return chamados}}})();
