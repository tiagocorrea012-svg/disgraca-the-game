'use strict';
// Conversa por proximidade nas salas pela internet: microfone de quem está perto, vindo do lado certo,
// sumindo com a distância e abafado por paredes. O áudio vai direto de um navegador ao outro (WebRTC).
const VOZ={cheio:3,some:28,fala:.045};
function criarVoz({heroi,rede,casas,panDe,aviso,canal}){
 const sala=!!window.SALA,pares=new Map();let microfone=null,ligado=false,pedindo=false,ctx=null,meuMedidor=null,peerOuvindo=null;
 const botoes=[];
 const contexto=()=>{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(A)ctx=new A()}if(ctx&&ctx.state==='suspended')ctx.resume();return ctx};
 function medidor(fonte){const a=ctx.createAnalyser();a.fftSize=256;fonte.connect(a);const d=new Uint8Array(a.fftSize);return()=>{a.getByteTimeDomainData(d);let s=0;for(const v of d)s+=(v-128)*(v-128);return Math.sqrt(s/d.length)/128}}
 // indicador na tela: aparece sempre que o microfone está aberto
 const sinal=document.createElement('div');sinal.id='voz';sinal.hidden=true;sinal.innerHTML='<i></i><span>Microfone ligado</span>';document.querySelector('#hud').appendChild(sinal);
 function pintar(){const t='Microfone: '+(ligado?'ligado':'desligado');for(const b of botoes){b.textContent=t;b.classList.toggle('fraco',!ligado)}sinal.hidden=!ligado}
 async function alternar(){
  if(!sala){aviso('A voz por proximidade funciona nas salas online pela internet',4);return false}
  if(pedindo)return ligado;
  if(ligado){ligado=false;if(microfone)for(const t of microfone.getTracks())t.stop();microfone=null;meuMedidor=null;pintar();aviso('Microfone desligado',1.8);return false}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){aviso('Este navegador não libera o microfone aqui',4);return false}
  pedindo=true;contexto();
  try{microfone=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});ligado=true;meuMedidor=medidor(ctx.createMediaStreamSource(microfone));aviso('Microfone ligado · quem estiver perto ouve você',3)}
  catch(e){aviso(e&&e.name==='NotAllowedError'?'Permissão do microfone negada no navegador':'Não encontrei um microfone',4)}
  pedindo=false;pintar();return ligado}
 // ---------- ligações entre os jogadores ----------
 function desfazer(p){if(p.chamada){const c=p.chamada;p.chamada=null;try{c.close()}catch(e){}}if(p.nos){for(const n of p.nos)try{n.disconnect()}catch(e){}p.nos=null}if(p.audio){p.audio.srcObject=null;p.audio=null}p.chegou=false;p.nivel=null}
 function ouvir(p,stream){if(!contexto())return;desfazerSom(p);p.chegou=true;if(!stream.getAudioTracks().length)return;
  // o Chrome só entrega o áudio remoto ao WebAudio se ele também estiver preso a um <audio> (mudo)
  const el=new Audio();el.muted=true;el.srcObject=stream;el.play().catch(()=>{});
  const fonte=ctx.createMediaStreamSource(stream),filtro=ctx.createBiquadFilter(),ganho=ctx.createGain(),lado=ctx.createStereoPanner?ctx.createStereoPanner():null;filtro.type='lowpass';filtro.frequency.value=9000;ganho.gain.value=0;
  p.nivel=medidor(fonte);fonte.connect(filtro);filtro.connect(ganho);if(lado){ganho.connect(lado);lado.connect(ctx.destination)}else ganho.connect(ctx.destination);
  p.audio=el;p.filtro=filtro;p.ganho=ganho;p.lado=lado;p.nos=[fonte,filtro,ganho,lado].filter(Boolean)}
 function desfazerSom(p){if(p.nos)for(const n of p.nos)try{n.disconnect()}catch(e){}p.nos=null;if(p.audio)p.audio.srcObject=null;p.audio=null;p.nivel=null}
 function prender(p,chamada){p.chamada=chamada;p.chegou=false;p.idade=0;chamada.on('stream',s=>{if(p.chamada===chamada)ouvir(p,s)});const fim=()=>{if(p.chamada===chamada){p.chamada=null;desfazerSom(p)}};chamada.on('close',fim);chamada.on('error',fim)}
 const parDe=id=>{let p=pares.get(id);if(!p)pares.set(id,p={chamada:null,sig:'',idade:0,errado:0,nos:null});return p};
 function escutarPeer(peer){if(peer===peerOuvindo)return;peerOuvindo=peer;peer.on('call',c=>{const p=parDe(c.peer);desfazer(p);const m=c.metadata||{};p.sig=(m.de?1:0)+'/'+(ligado?1:0);prender(p,c);c.answer(ligado?microfone:undefined)})}
 function atualizar(dt){if(!sala)return;const c=canal(),peer=c&&c.peer;if(!peer||peer.destroyed||!peer.id)return;escutarPeer(peer);
  const vivos=new Set();
  for(const o of rede().outros.values()){const v=o.voz;if(!v||!v.p)continue;vivos.add(v.p);const p=parDe(v.p),deles=v.m?1:0,meu=ligado?1:0;
   // quem tem microfone liga; se os dois têm, liga o de identificador menor
   const souEu=meu&&(!deles||peer.id<v.p),precisa=meu||deles;
   const querida=souEu?meu+'/'+deles:deles+'/'+meu;p.idade+=dt;
   if(!precisa){if(p.chamada)desfazer(p);p.sig='';continue}
   const velha=p.chamada&&(p.sig!==querida||(!p.chegou&&p.idade>9));p.errado=velha?p.errado+dt:0;
   if(velha&&p.errado>(souEu?.4:2.5)){desfazer(p);p.errado=0;p.idade=souEu?3:0}
   if(!p.chamada&&souEu&&p.idade>2.5){const ch=peer.call(v.p,microfone,{metadata:{de:meu}});if(ch){p.sig=querida;prender(p,ch)}p.idade=0}
   // volume, lado e abafamento conforme onde a pessoa está
   const q=o.h.position,d=Math.hypot(q.x-heroi.position.x,q.z-heroi.position.z)+Math.abs(q.y-heroi.position.y)*1.5,parede=casas.separa(heroi.position,q);
   p.volume=Math.pow(Math.max(0,Math.min(1,1-(d-VOZ.cheio)/(VOZ.some-VOZ.cheio))),1.6)*(parede?.45:1);
   if(p.ganho){p.ganho.gain.setTargetAtTime(p.volume*1.5,ctx.currentTime,.08);p.filtro.frequency.setTargetAtTime(parede?650:9000-Math.min(1,d/VOZ.some)*5500,ctx.currentTime,.1);if(p.lado)p.lado.pan.setTargetAtTime(Math.max(-1,Math.min(1,panDe(q)*.85)),ctx.currentTime,.08)}
   // marca de quem está falando
   const fala=p.nivel&&p.volume>.02&&p.nivel()>VOZ.fala;p.falando=fala?.35:Math.max(0,(p.falando||0)-dt);
   if(!o.marcaVoz&&p.falando>0){o.marcaVoz=aura(o.h,0,2.6,0,.42,0x8ef0a0,.95)}if(o.marcaVoz){o.marcaVoz.visible=p.falando>0;o.marcaVoz.scale.setScalar(.34+Math.random()*.2)}}
  for(const[id,p]of pares)if(!vivos.has(id)){p.perdido=(p.perdido||0)+dt;if(p.perdido>3){desfazer(p);pares.delete(id)}}else p.perdido=0;
  if(meuMedidor)sinal.classList.toggle('falando',meuMedidor()>VOZ.fala)}
 // o que vai junto na mensagem de cada jogador
 const paraRede=()=>{const c=canal(),peer=c&&c.peer;return sala&&peer&&peer.id?{p:peer.id,m:ligado?1:0}:undefined};
 // botões: na tela inicial e na pausa, só dentro de uma sala
 if(sala)for(const[pai,antes]of[['#pausa','#continuar'],['#titulo nav','a']]){const el=document.querySelector(pai),b=document.createElement('button');b.className='botao fraco';b.onclick=e=>{e.stopPropagation();alternar()};el.insertBefore(b,el.querySelector(antes));botoes.push(b)}
 pintar();addEventListener('pagehide',()=>{if(microfone)for(const t of microfone.getTracks())t.stop()});
 return{alternar,atualizar,paraRede,pares,sala,get ligado(){return ligado}}}
