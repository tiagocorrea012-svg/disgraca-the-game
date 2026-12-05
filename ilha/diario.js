'use strict';
// Rito de cada dia: 2 tomos de manhã, 1 à noite (bem mais forte) e uma oração na capela.
// Quem passa a noite sem o tomo, ou o dia sem orar, fica com metade da vida até pagar a dívida.
const RITO={manha:2,noite:1,leitura:6,teto:.5,raio:[18,62],
 premio:{manha:{essencia:25,xp:30,vida:20},noite:{essencia:90,xp:90,pontos:1,corrupcao:-25}},
 oracao:{corrupcao:-15}};
function criarDiario(ctx){
 const{scene,heroi,J,aviso,relogio}=ctx;
 let lidos=0,noiteLida=false,orou=false,devTomo=false,devOracao=false,eraDia=null,diaVisto=null,selo=false,livros=[],lendo=0,alvo=null,html='';
 const el=document.createElement('div');el.id='rito';(document.querySelector('#hud')||document.body).appendChild(el);
 const eDia=()=>relogio().hora>=6&&relogio().hora<18;
 const devendo=()=>devTomo||devOracao;
 const teto=()=>!J.adm&&devendo()?RITO.teto:1;

 // ---------- os tomos no chão ----------
 function sitio(){for(let i=0;i<200;i++){const a=Math.random()*6.283,d=RITO.raio[0]+Math.random()*(RITO.raio[1]-RITO.raio[0]),x=Math.cos(a)*d,z=Math.sin(a)*d;
   if(altura(x,z)>.5&&!ctx.casas.dentro({x,z})&&ctx.obstaculos.every(o=>o.off||Math.hypot(o.x-x,o.z-z)>o.r+1.2))return{x,z}}return{x:6,z:20}}
 function novo(noite){const{x,z}=sitio(),cor=noite?0xa060ff:0xffc040,g=new THREE.Group();g.position.set(x,altura(x,z),z);
  const l=G(g,0,.95,0);add(l,Box(.42,.07,.52),noite?0x2a1050:0x6a3418,0,-.06,0);add(l,Box(.38,.08,.48),0xe8dcc0,0,0,0);add(l,Box(.42,.05,.52),noite?0x3a1870:0x8a4a20,0,.07,0);add(l,Ico(.06),cor,0,.12,0,glow(cor,2.4));
  const raio=new THREE.Mesh(new THREE.CylinderGeometry(.05,.16,5,8,1,true),new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:.26,depthWrite:false,blending:THREE.AdditiveBlending}));raio.position.y=2.9;g.add(raio);
  aura(g,0,1,0,1.8,cor,.55);const selo=pentagrama(.9,cor);selo.position.y=.14;g.add(selo);scene.add(g);livros.push({g,l,selo,x,z,noite})}
 function tirar(i){const k=livros.splice(i,1)[0];scene.remove(k.g)}
 function repor(){while(livros.length)tirar(0);if(eDia()){for(let i=lidos;i<RITO.manha;i++)novo(false)}else if(!noiteLida)novo(true)}

 function ler(k){const p=RITO.premio[k.noite?'noite':'manha'];ctx.essencia(p.essencia);ctx.xp(p.xp);
  if(k.noite){noiteLida=true;devTomo=false;ctx.ponto(p.pontos);ctx.corromper(p.corrupcao);J.mana=ctx.maxMana();J.vida=ctx.maxVida();aviso('Tomo da noite lido · +'+p.essencia+' essência, +1 ponto de atributo e a mente clareia',5)}
  else{lidos++;J.vida=Math.min(ctx.maxVida(),J.vida+p.vida);aviso('Tomo da manhã lido ('+lidos+'/'+RITO.manha+') · +'+p.essencia+' essência',3.5)}
  if(selo&&lidos+(noiteLida?1:0)>=2){selo=false;aviso('Meta do dia cumprida · sua magia despertou',4)}
  som.tocar('nivel',.8);ctx.registrar(k.noite?'Leu o tomo da noite':'Leu um tomo da manhã');tirar(livros.indexOf(k));ctx.salvar()}
 function orar(){if(orou&&!devOracao){aviso('Você já orou hoje',2);return false}orou=true;devOracao=false;ctx.corromper(RITO.oracao.corrupcao);J.vida=ctx.maxVida();som.tocar('sino',.8);aviso(devTomo?'Oração feita · ainda falta o tomo da noite':'Oração feita · a luz fica com você hoje',4);ctx.registrar('Orou na capela');ctx.salvar();return true}

 function virada(dia){
  if(dia){const meta=lidos+(noiteLida?1:0)>=2;if(!meta)selo=true;const faltas=[];if(!noiteLida){devTomo=true;faltas.push('não leu o tomo da noite')}if(!orou){devOracao=true;faltas.push('não orou')}lidos=0;noiteLida=false;orou=false;
   if(faltas.length)aviso('Você '+faltas.join(' e ')+' · sua vida está limitada à metade',6);else aviso('Dois tomos surgiram com o amanhecer · não esqueça de orar',5);if(!meta)aviso('Meta de 2 tomos não cumprida · magia selada até ler 2 hoje'+(faltas.length?' · vida pela metade':''),7)}
  else aviso('Um tomo violeta surgiu na noite · sem ele, amanhã você terá metade da vida',6);
  repor();ctx.salvar()}

 function atualizar(dt,t){const d=eDia();
  if(eraDia===null){eraDia=d;diaVisto=relogio().dia;repor()}else if(d!==eraDia){eraDia=d;virada(d)}
  if(J.vida>ctx.maxVida())J.vida=ctx.maxVida();
  const p=heroi.position;let perto=null,md=1e9;
  for(const k of livros){const q=Math.hypot(k.x-p.x,k.z-p.z);k.g.visible=q<90;k.l.rotation.y=t*.9;k.l.position.y=.95+Math.sin(t*2+k.x)*.08;k.selo.rotation.y=t*.5;if(q<md){md=q;perto=k}}
  // ler é ficar parado ao lado do tomo
  const parado=perto&&md<1.9&&J.vel.length()<.4&&J.atq<=0&&!J.bike;
  if(parado){if(alvo!==perto){alvo=perto;lendo=0;som.tocar('sussurro',.6)}lendo+=dt;if(lendo>=RITO.leitura){const k=alvo;alvo=null;lendo=0;ler(k)}}else{alvo=null;lendo=0}
  const linha=(ok,txt)=>`<span class="${ok?'ok':'falta'}">${ok?'✔':'○'} ${txt}</span>`;
  const h=`<b>Rito do ${d?'dia':'anoitecer'}</b>`+(d?linha(lidos>=RITO.manha,'Tomos da manhã '+lidos+'/'+RITO.manha):linha(noiteLida,'Tomo da noite'))+linha(orou&&!devOracao,'Orar na capela')
   +(devendo()?`<span class="pena">Vida limitada à metade: ${[devTomo?'falta o tomo da noite':'',devOracao?'falta orar':''].filter(Boolean).join(' · ')}</span>`:'')
   +(selo&&!J.adm?`<span class="pena">Magia selada · leia 2 tomos hoje (${lidos+(noiteLida?1:0)}/2)</span>`:'')
   +(lendo>0?`<span>Lendo… ${Math.round(lendo/RITO.leitura*100)}%</span>`:perto?`<small>tomo a ${Math.round(md)} m</small>`:'');
  if(h!==html)el.innerHTML=html=h}

 const salvar=()=>({dia:relogio().dia,lidos,noiteLida,orou,devTomo,devOracao,selo});
 function carregar(d){d=d||{};const hoje=d.dia===relogio().dia;lidos=hoje?d.lidos|0:0;noiteLida=hoje&&!!d.noiteLida;orou=hoje&&!!d.orou;devTomo=!!d.devTomo;devOracao=!!d.devOracao;selo=!!d.selo;eraDia=null;while(livros.length)tirar(0);html=''}
 return{atualizar,salvar,carregar,orar,teto,ler,selada:()=>selo,get livros(){return livros},get lendo(){return lendo},get estado(){return{lidos,noiteLida,orou,devTomo,devOracao}}}}
