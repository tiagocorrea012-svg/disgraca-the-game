'use strict';
// Modo online (só quando o jogo vem do servidor): o anfitrião simula as criaturas; os convidados as espelham.
// a ilha é sempre a mesma: um só mapa para todos, no solo e no online
const ILHA=20261205;
function comSemente(extra,f){const antes=Math.random;let a=(ILHA+extra*7919)>>>0;
 Math.random=()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=antes}}

const tem=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);

function criarRede(ctx){const{scene,heroi,J,selvagens,grupos}=ctx;
 const outros=new Map(),porId=new Map(),sumidos=new Map();let canal=null,meu=0,anfitriao=false,ligado=false,relogio=0,contador=0;
 const num=(v,a=-1e4,b=1e4)=>Number.isFinite(v)?clamp(v,a,b):0,r2=v=>Math.round(v*100)/100;
 const mandar=m=>{if(ligado&&canal.pronto())canal.enviar(m)};
 const rede={get canal(){return canal},get ativo(){return ligado},get convidado(){return ligado&&!anfitriao},outros,porId,
  perto(p,d){if(!ligado||!anfitriao)return false;for(const o of outros.values())if(Math.hypot(o.h.position.x-p.x,o.h.position.z-p.z)<d)return true;return false},
  // jogadores que as criaturas do anfitrião podem caçar
  alvos(){return ligado&&anfitriao?[...outros.values()].filter(o=>o.jogando&&Math.hypot(o.h.position.x,o.h.position.z)>=SEGURO):[]},
  ferirRemoto(a,q){mandar({t:'dano',para:a.id,q:r2(q)})},
  golpe(e,q,mata){mandar({t:'golpe',id:e.rid,q:r2(q),m:mata,g:r2(e.gelo||0),f:r2(e.queima||0),s:r2(e.tonto||0)})},
  enviar(m){mandar(m)},get meu(){return ligado?meu:0},
  capturou(e){if(!ligado)return;if(!anfitriao){sumidos.set(e.rid,4);porId.delete(e.rid);mandar({t:'captura',id:e.rid})}},
  morreu(e){if(ligado&&anfitriao)mandar({t:'morte',id:e.rid,nivel:e.nivel,nome:e.nome})},
  atualizar};
 function etiqueta(nome){const t=texturaCanvas(256,(g,n)=>{g.clearRect(0,0,n,n);g.font='600 30px "Barlow Semi Condensed",sans-serif';g.textAlign='center';g.shadowColor='#000';g.shadowBlur=8;g.fillStyle='#d9c8ff';g.fillText(nome,128,138)});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));s.scale.set(2,2,1);s.position.y=2.25;return s}
 function avatar(id,m){const v=m.vis||{},i=(x,l)=>clamp(x|0,0,l.length-1),b=enxugar(boneco(sobrevivente({blusa:BLUSAS[i(v.blusa,BLUSAS)],short:SHORTS[i(v.short,SHORTS)],fem:PERSONAGENS[i(v.quem,PERSONAGENS)].fem}),'heroi'));
  const nome=String(m.nome||'Sobrevivente').slice(0,18),h=b.h;h.add(etiqueta(nome));const luz=aura(h,-.35,1.15,.4,.7,0xd8e8ff,.7);scene.add(h);h.position.set(num(m.x),0,num(m.z));
  const o={remoto:true,id,h,b,nome,luz,vida:1,alvo:new THREE.Vector3(num(m.x),num(m.y),num(m.z)),r:0,golpe:null,rolar:0,jogando:true,alma:null};outros.set(id,o);ctx.aviso(nome+' chegou à ilha',3);ctx.selar(h.position.x,h.position.z,1.4,2);materializar(scene,b.raiz,'surge',1.4);return o}
 function tirar(id){const o=outros.get(id);if(!o)return;outros.delete(id);if(o.alma)ctx.remover(o.alma.e);ctx.remover(o.h?o:o.b);ctx.aviso(o.nome+' deixou a ilha',3)}
 function jogador(id,m){const o=outros.get(id)||avatar(id,m);o.ol=Array.isArray(m.ol)?[num(m.ol[0]),num(m.ol[1],-.3,.95),num(m.ol[2],0,2),num(m.ol[3],0,1),num(m.ol[4],-1,1),num(m.ol[5],0,1),num(m.ol[6],0,20)]:null;o.agachado=!!(o.ol&&o.ol[5]);if(anfitriao&&o.ol&&o.ol[6])ctx.invocarTomo((o.ol[6]|0)-1);o.alvo.set(num(m.x),num(m.y),num(m.z));o.r=num(m.r);o.rolar=num(m.rol,0,1);o.jogando=!!m.on;o.visto=0;o.luz.visible=!!m.luz;ctx.bikes.daRede(m.bk,o,()=>outros.get(id)===o);o.voz=m.v&&typeof m.v.p==='string'?{p:m.v.p.slice(0,64),m:!!m.v.m}:null;
  if(Array.isArray(m.pt)&&m.pt[2]!==o.pt){o.pt=m.pt[2];const c=ctx.casas.lista[m.pt[0]|0];if(c)ctx.casas.porta(c,!!m.pt[1])}
  if(tem(ARMAS,m.arma)){const a=o.b.raiz.userData.armas;for(const k in a)a[k].visible=k===m.arma}
  if(o.golpe!==null&&m.g!==o.golpe&&tem(DURA_GOLPE,m.tp)){golpear(o.b,m.tp,num(m.d,.2,3));if(m.tp==='feitico'){const mg=MAGIAS[m.mag|0];if(mg)ctx.explosao(o.h.position,mg.cor,o.r)}}o.golpe=m.g;
  const a=m.alma;if(o.alma&&(!a||a.tipo!==o.alma.tipo)){const e=o.alma.e;materializar(scene,e.b.raiz,'some',1);setTimeout(()=>ctx.remover(e),1100);o.alma=null}
  if(a&&tem(TIPOS,a.tipo)){if(!o.alma){const e=ctx.criar(a.tipo,1,num(a.x),num(a.z),true);o.alma={tipo:a.tipo,e,x:0,z:0,r:0,g:a.g}}const q=o.alma;q.x=num(a.x);q.z=num(a.z);q.r=num(a.r);if(a.g!==q.g){q.g=a.g;golpear(q.e.b)}}}
 // anfitrião: retrato de todas as criaturas
 const foto=()=>selvagens.map(e=>{if(!e.rid)e.rid=++contador;return[e.rid,e.tipo,e.nivel,r2(e.h.position.x),r2(e.h.position.z),r2(e.h.rotation.y),Math.round(e.vida),e.max,e.b.combo||0,e.b.tp||'',r2(e.dePe||0),e.estado||'',e.forca||0,r2(e.gelo||0),r2(e.tonto||0),r2(e.queima||0),e.rar||0,e.traco||'',e.chefe===undefined?-1:e.chefe]});
 function receberFoto(l){const vistos=new Set();for(const c of l){const[id,tipo,nivel,x,z,r,vida,max,g,tp,dePe,estado,forca,gelo,tonto,queima,rar,traco,chefe]=c;if(!tem(TIPOS,tipo)||sumidos.has(id))continue;vistos.add(id);let e=porId.get(id);
   if(!e){e=ctx.criar(tipo,num(nivel,1,99),num(x),num(z),false);e.rid=id;e.g=g;e.alvo={x,z};e.r=r;porId.set(id,e);selvagens.push(e)}
   if(rar!==undefined&&e.rar!==num(rar,0,5))ctx.vestir(e,num(rar,0,5),String(traco));
   // chefe no convidado: só nome, tamanho e proibição de captura (recompensa continua com o anfitrião)
   if(CHEFES[chefe]&&e.chefeRede===undefined){e.chefeRede=chefe;e.nome=CHEFES[chefe].nome;e.h.scale.setScalar(1.9+chefe*.25)}e.alvo.x=num(x);e.alvo.z=num(z);e.r=num(r);if(forca!==e.forca)e.fRede=num(forca,0,8);e.vidaRede=num(vida,0,1e6);e.maxRede=num(max,1,1e6);e.dePe=num(dePe,0,1);e.estado=String(estado);
   if(g!==e.g){e.g=g;if(DURA_GOLPE[tp])golpear(e.b,tp);else golpear(e.b)}
   e.gelo=Math.max(e.gelo||0,num(gelo,0,10));e.tonto=Math.max(e.tonto||0,num(tonto,0,10));e.queima=Math.max(e.queima||0,num(queima,0,10));e.sg=e.gelo;e.sf=e.queima;e.st=e.tonto}
  for(const[id,e]of porId)if(!vistos.has(id)){porId.delete(id);const i=selvagens.indexOf(e);if(i>=0){selvagens.splice(i,1);ctx.partir(e,false)}}}
 function receber(m){
  if(m.t==='ola'){meu=m.id;anfitriao=!!m.anfitriao;ligado=true;if(!anfitriao){for(const e of selvagens)ctx.remover(e);selvagens.length=0;grupos.length=0}ctx.aviso(anfitriao?'Sala aberta · você é o anfitrião':'Conectado à ilha do anfitrião',4)}
  else if(m.t==='eu')jogador(m.de,m);
  else if(m.t==='saiu')tirar(m.id);
  else if(m.t==='caiu'){tirar(m.id);ctx.aviso('O anfitrião saiu · recarregue a página quando ele voltar',8)}
  else if(anfitriao){const e=selvagens.find(x=>x.rid===m.id);if(!e)return;
   if(m.t==='golpe'||m.t==='estado'){e.gelo=Math.max(e.gelo||0,num(m.g,0,6));e.queima=Math.max(e.queima||0,num(m.f,0,6));e.tonto=Math.max(e.tonto||0,num(m.s,0,3));if(m.t==='golpe')ctx.ferir(e,num(m.q,0,400),m.m?{remoto:true}:null);else ctx.provocar(e)}
   else if(m.t==='captura'&&e.chefe===undefined){selvagens.splice(selvagens.indexOf(e),1);ctx.partir(e,true)}}
  else if(m.t==='bichos'&&Array.isArray(m.l)){receberFoto(m.l);if(Array.isArray(m.h))ctx.relogio().acertar(m.h[0],m.h[1])}
  else if(m.t==='morte'){sumidos.set(m.id,4);const e=porId.get(m.id);if(!e)return;porId.delete(m.id);ctx.recompensa(e)}
  else if(m.t==='dano')ctx.ferirJogador(num(m.q,0,200))}
 rede.receber=receber;
 function atualizar(dt,t){if(!ligado)return;
  for(const[id,s]of sumidos)if(s-dt<=0)sumidos.delete(id);else sumidos.set(id,s-dt);
  for(const[id,o]of outros){if((o.visto+=dt)>12){tirar(id);continue}const p=o.h.position,ax=p.x,az=p.z,k=1-Math.exp(-dt*12);if(p.distanceTo(o.alvo)>12)p.copy(o.alvo);else p.lerp(o.alvo,k);o.h.rotation.y=ang(o.h.rotation.y,o.r,k);
   const v=Math.hypot(p.x-ax,p.z-az)/Math.max(dt,1e-3);const q_=o.ol;posar(o.b,t,dt,{olhar:q_&&q_[2]?{rel:Math.atan2(Math.sin(q_[0]-o.h.rotation.y),Math.cos(q_[0]-o.h.rotation.y)),pitch:q_[1],luz:q_[2]>1}:null,re:q_&&q_[3]>0,giro:q_?q_[4]:0,agachado:o.agachado,vel:o.bike?0:v,corre:v>5&&!o.bike?1:0,rolar:o.rolar,bike:o.bike?1:0});if(o.bike){ctx.bikes.pose(o.b,o.bike,t);const a=o.b.raiz.userData.armas;if(a)for(const k in a)a[k].visible=false}
   if(o.alma){const q=o.alma,e=q.e,w=e.h.position,bx=w.x,bz=w.z;w.x+=(q.x-w.x)*k;w.z+=(q.z-w.z)*k;e.h.rotation.y=ang(e.h.rotation.y,q.r,k);const vv=Math.hypot(w.x-bx,w.z-bz)/Math.max(dt,1e-3);e.surge=Math.max(0,e.surge-dt);ctx.desenhar(e,t,dt,vv,vv>3?1:0)}}
  if(!anfitriao)for(const e of selvagens){if(!e.alvo)continue;const p=e.h.position,ax=p.x,az=p.z,k=1-Math.exp(-dt*10);p.x+=(e.alvo.x-p.x)*k;p.z+=(e.alvo.z-p.z)*k;e.h.rotation.y=ang(e.h.rotation.y,e.r,k);
    // avisa o anfitrião quando uma magia sua deixa a criatura lenta, tonta ou em chamas
    if((e.gelo||0)>(e.sg||0)+.5||(e.tonto||0)>(e.st||0)+.5){mandar({t:'estado',id:e.rid,g:r2(e.gelo||0),f:r2(e.queima||0),s:r2(e.tonto||0)});e.sg=e.gelo;e.st=e.tonto}
    e.gelo=Math.max(0,e.gelo||0);const lento=e.gelo>0?.45:1;ctx.fortalecer(e);ctx.arder(e,t,dt);if(e.vidaRede!==undefined){e.vida=e.vidaRede;e.max=e.maxRede}const v=Math.hypot(p.x-ax,p.z-az)/Math.max(dt,1e-3);ctx.desenhar(e,t,dt*lento,v,v>2.9?1:0)}
  if((relogio-=dt)<=0){relogio=.083;const eu=ctx.eu(),al=ctx.almas.find(a=>a.ent),p=heroi.position;
   if(J.comecou)mandar({t:'eu',x:r2(p.x),y:r2(p.y),z:r2(p.z),r:r2(heroi.rotation.y),ol:[r2(ctx.mira()),r2(J.olhar?J.olhar.pitch:0),J.olhar?(J.olhar.luz?2:1):0,J.recuo?1:0,J.girando||0,J.agachado?1:0,J.lendo||0],rol:r2(J.rolar),g:eu.combo||0,tp:eu.tp,d:r2(eu.dura),mag:J.magia,arma:J.arma,luz:!J.apagada,pt:ctx.casas.ultima||undefined,bk:ctx.bikes.paraRede(),v:ctx.voz()&&ctx.voz().paraRede(),on:ctx.tela()==='jogo',nome:J.nome,vis:ctx.visual,
    alma:al?{tipo:al.tipo,x:r2(al.ent.h.position.x),z:r2(al.ent.h.position.z),r:r2(al.ent.h.rotation.y),g:al.ent.b.combo||0}:null});
   if(anfitriao&&outros.size)mandar({t:'bichos',l:foto(),h:ctx.relogio().paraRede()})}}
 const estado=menuSala();
 // sala pela internet (código no link) ou servidor na rede local
 if(window.SALA){canal=abrirSala(window.SALA,!!new URLSearchParams(location.search).get('dono'),{receber:m=>{receber(m);if(m.t==='caiu')ligado=false},aviso:ctx.aviso,estado})}
 else if(window.SEMENTE&&location.protocol.startsWith('http')){const codigo=new URLSearchParams(location.search).get('codigo')||'';
  const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/jogo?codigo='+encodeURIComponent(codigo));
  canal={pronto:()=>ws.readyState===1,enviar:m=>ws.send(JSON.stringify(m))};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}receber(m)};
  ws.onclose=()=>{ctx.aviso(ligado?'Conexão com o servidor perdida':'Não foi possível entrar · confira o código do link',8);ligado=false;for(const id of[...outros.keys()])tirar(id)}}
 return rede}
