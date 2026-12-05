'use strict';
// Sala pela internet, sem VPN: conexão direta (WebRTC, via PeerJS) entre os jogadores.
// O navegador de quem criou a sala é a base: simula as criaturas e repassa as mensagens.
function abrirSala(codigo,dono,{receber,aviso,estado}){
 const MAX=3,ID='disgraca-'+codigo,pares=new Map();let prox=2,base=null,peer=null,fim=false;
 if(typeof Peer==='undefined'){aviso('Sem acesso ao serviço de salas · confira a internet',8);return{pronto:()=>false,enviar(){}}}
 const manda=(c,m)=>{if(c&&c.open&&(!c.dataChannel||c.dataChannel.bufferedAmount<1e6))c.send(m)};
 const valida=m=>m&&typeof m==='object'&&typeof m.t==='string';
 function anfitriao(){peer=new Peer(ID);
  peer.on('open',()=>{estado('Sala '+codigo+' aberta');receber({t:'ola',id:1,anfitriao:true})});
  peer.on('connection',c=>{let id=0;
   c.on('open',()=>{if(pares.size>=MAX){c.send({t:'cheia'});setTimeout(()=>c.close(),500);return}id=prox++;pares.set(id,c);manda(c,{t:'ola',id,anfitriao:false});estado('Sala '+codigo+' · '+(pares.size+1)+' jogadores')});
   c.on('data',m=>{if(!pares.has(id)||!valida(m))return;m.de=id;if(m.t==='eu'){for(const[i,o]of pares)if(i!==id)manda(o,m);receber(m)}else if(['golpe','estado','captura'].includes(m.t))receber(m)});
   const saiu=()=>{if(!pares.delete(id))return;const m={t:'saiu',id};for(const o of pares.values())manda(o,m);receber(m);estado('Sala '+codigo+' · '+(pares.size+1)+' jogadores')};
   c.on('close',saiu);c.on('error',saiu)});
  peer.on('disconnected',()=>{if(!fim)setTimeout(()=>{if(!peer.destroyed)peer.reconnect()},2000)});
  peer.on('error',e=>{if(e.type==='unavailable-id'){estado('Reabrindo a sala…');peer.destroy();setTimeout(anfitriao,4000)}else if(!pares.size)estado('Falha no serviço de salas ('+e.type+')')})}
 function convidado(){peer=new Peer();let entrou=false;
  const falhou=t=>{if(fim)return;estado(t);aviso(t,8)};
  const espera=setTimeout(()=>{if(!entrou)falhou('Não foi possível conectar · recarregue a página')},20000);
  peer.on('open',()=>{estado('Entrando na sala '+codigo+'…');base=peer.connect(ID,{reliable:true});
   base.on('data',m=>{if(!valida(m))return;if(m.t==='cheia'){falhou('A sala está cheia');fim=true;return}if(m.t==='ola'){entrou=true;clearTimeout(espera);estado('Você está na sala '+codigo)}receber(m)});
   base.on('close',()=>{if(entrou){receber({t:'caiu',id:1});estado('O anfitrião saiu');entrou=false}})});
  peer.on('error',e=>{clearTimeout(espera);falhou(e.type==='peer-unavailable'?'Sala não encontrada · o anfitrião está com ela aberta?':'Falha na conexão ('+e.type+')')})}
 dono?anfitriao():convidado();
 addEventListener('pagehide',()=>{fim=true;if(peer)peer.destroy()});
 return{get peer(){return peer},pronto:()=>dono?!!peer&&!peer.destroyed:!!base&&base.open,
  enviar(m){if(!dono)return manda(base,m);m.de=1;if(m.para)manda(pares.get(m.para),m);else for(const c of pares.values())manda(c,m)}}}

// botões de sala na tela inicial e na pausa
function menuSala(){const nav=document.querySelector('#titulo nav'),antes=nav.querySelector('a'),q=new URLSearchParams(location.search);
 const botao=(texto,acao,pai=nav,ref=antes)=>{const b=document.createElement('button');b.className='botao fraco';b.textContent=texto;b.onclick=acao;pai.insertBefore(b,ref);return b};
 const ir=p=>{location.href=location.pathname+(p?'?'+p:'')};
 if(!window.SALA){
  botao('Criar sala online',()=>{const L='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';ir('sala='+Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>L[n%32]).join('')+'&dono=1')});
  botao('Entrar numa sala',()=>{const c=(prompt('Código da sala:')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c)ir('sala='+c)});
  return()=>{}}
 const convite=location.origin+location.pathname+'?sala='+window.SALA,web=location.protocol.startsWith('http');
 const copiar=ev=>{const b=ev.target,t=b.textContent,v=web?convite:window.SALA;navigator.clipboard.writeText(v).then(()=>{b.textContent='Copiado!';setTimeout(()=>b.textContent=t,1500)},()=>prompt('Copie e mande para o amigo:',v))};
 const rotulo=web?'Copiar convite':'Copiar código',pausa=document.querySelector('#pausa');
 if(q.get('dono')){botao(rotulo,copiar);botao(rotulo,copiar,pausa,document.querySelector('#continuar'))}
 botao('Sair da sala',()=>ir(''));
 const s=document.createElement('div');s.className='rotulo';s.id='statusSala';s.textContent='Conectando…';nav.parentNode.appendChild(s);
 return t=>{s.textContent=t}}
