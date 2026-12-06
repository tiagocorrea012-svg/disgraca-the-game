'use strict';
(()=>{
const $=s=>document.querySelector(s),AJ='disgraca.animacoes',UI='disgraca.ui';
const FICHAS=Object.assign({heroi:['O Sobrevivente'],heroina:['A Sobrevivente']},TIPOS),CHAVES=Object.keys(FICHAS);
const estiloDe=k=>k==='heroina'?'heroi':k;
const _hs=guardar.ler('disgraca.herois2',null),_ha=_hs&&_hs.lista.find(x=>x.id===_hs.ativo);const visual=Object.assign({quem:0,blusa:1,short:0},_ha&&_ha.visual);

// ---------- abas ----------
function aba(n){for(const b of document.querySelectorAll('#abas button'))b.classList.toggle('on',b.dataset.aba===n);
 for(const id of['visao','anim','inter'])$('#'+id).classList.toggle('on',id===n);if(n==='anim')medir();if(n==='inter'){if(!$('#jogo').src)tela('hud');encaixar()}}
$('#abas').onclick=e=>{const b=e.target.closest('button');if(b)aba(b.dataset.aba)};

// ---------- palco das animações ----------
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;$('#cena').prepend(renderer.domElement);
const cena=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,60);cena.background=new THREE.Color(0x0a1215);cena.fog=new THREE.FogExp2(0x0a1215,.05);
cena.add(new THREE.HemisphereLight(0xa6d0d8,0x1c1712,.95));{const l=new THREE.DirectionalLight(0xeef8fa,.85);l.position.set(2.5,5,4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);cena.add(l);const k=new THREE.PointLight(0x7fd4e0,1.2,9);k.position.set(-2,2.2,-2);cena.add(k)}
const chao=add(cena,new THREE.CylinderGeometry(3.2,3.2,.1,40),0x1c282c,0,-.05,0);chao.castShadow=false;
const selo=pentagrama(1.4);selo.position.y=.02;selo.material.opacity=.3;cena.add(selo);
const nevoa=[];for(let i=0;i<45;i++)nevoa.push(fumaca(cena,R(-7,7),R(.1,1.2),R(-7,-1),R(2,4.5),R(.08,.2)));
function medir(){const e=$('#cena');if(!e.clientWidth)return;renderer.setSize(e.clientWidth,e.clientHeight);camera.aspect=e.clientWidth/e.clientHeight;camera.updateProjectionMatrix()}addEventListener('resize',()=>{medir();encaixar()});

let atual='heroi',b=null,estado='vida',tEstado=0,t=0,yaw=.5,dist=4.8,arrasto=null,passoChao=0;
const ESTADOS=[['vida','Vida · parado'],['andar','Andar'],['correr','Correr'],['atacar','Atacar'],['dano','Levar dano'],['morrer','Morrer'],['surgir','Surgir'],['sumir','Recolher'],['especial','Especial']];
const nomeEspecial=()=>atual==='chorona'?'Fúria':atual.startsWith('hero')?'Conjurar':null;
function pintarEstados(){$('#estados').innerHTML=ESTADOS.filter(([k])=>k!=='especial'||nomeEspecial()).map(([k,n])=>`<button class="botao ${estado===k?'on':''}" data-e="${k}">${k==='especial'?nomeEspecial():n}</button>`).join('')}
function montar(){if(b){for(let i=magias.length-1;i>=0;i--)encerrar(i);cena.remove(b.h)}
 const m=atual.startsWith('hero')?sobrevivente({blusa:BLUSAS[visual.blusa],short:SHORTS[visual.short],fem:atual==='heroina'}):TIPOS[atual][1]();
 const luzes=[];m.traverse(o=>{if(o.isLight)luzes.push(o)});if(!atual.startsWith('hero'))luzes.forEach(l=>l.parent.remove(l));
 b=boneco(m,estiloDe(atual));cena.add(b.h);const alt=new THREE.Box3().setFromObject(b.h).max.y;dist=Math.max(4.2,alt*2.1);b.alt=alt}
function acao(e){estado=e;tEstado=0;for(let i=magias.length-1;i>=0;i--)encerrar(i);if(e==='surgir'||e==='sumir')montar();else if(!b.h.visible||e!=='vida')montar();
 if(e==='surgir'){posar(b,t,0,{});materializar(cena,b.raiz,'surge',1.9)}if(e==='sumir')materializar(cena,b.raiz,'some',1.5);pintarEstados()}
$('#estados').onclick=e=>{const x=e.target.closest('button');if(x)acao(x.dataset.e)};
function escolher(k){atual=k;$('#tit').textContent=FICHAS[k][0];$('#familia').textContent=k.startsWith('hero')?'Personagem':'Criatura';
 for(const x of $('#lista').children)x.classList.toggle('on',x.dataset.k===k);estado='vida';montar();pintarEstados();controles()}

// ---------- ajustes ----------
const GERAIS=[['passo','Passadas por metro',.5,6],['perna','Abertura das pernas',0,1.4],['joelho','Dobra dos joelhos',0,2],['braco','Balanço dos braços',0,1.5],['quica','Sobe e desce',0,.35],['inclina','Inclinação do tronco',-.3,.8],['gingado','Gingado lateral',0,.4],['torce','Torção do quadril',0,.5]];
const linha=(id,nome,min,max,v)=>`<label>${nome}<output>${(+v).toFixed(2)}</output><input type="range" data-p="${id}" min="${min}" max="${max}" step="${(max-min)/200}" value="${v}"></label>`;
function controles(){const k=estiloDe(atual),e=ESTILOS[k];
 $('#gerais').innerHTML=GERAIS.filter(([p])=>e[p]!==undefined).map(([p,n,a,z])=>linha(p,n,a,z,e[p])).join('')||'<span class="rotulo">Esta criatura flutua</span>';
 $('#membros').innerHTML=e.voa||e.patas?'<span class="rotulo">Sem membros ajustáveis</span>':Object.entries(MEMBROS).map(([m,n])=>`<div class="rotulo">${n}</div>`+linha(m+'.forca','Intensidade',0,3,e.membros[m].forca)+linha(m+'.ritmo','Ritmo',0,3,e.membros[m].ritmo)).join('')}
function mudar(ev){const i=ev.target;if(!i.dataset.p)return;const k=estiloDe(atual),v=+i.value,aj=guardar.ler(AJ,{})||{};aj[k]=aj[k]||{};
 const[p,q]=i.dataset.p.split('.');if(q){aj[k].membros=aj[k].membros||{};aj[k].membros[p]=Object.assign({},ESTILOS[k].membros[p],aj[k].membros[p],{[q]:v});ESTILOS[k].membros[p][q]=v}else{aj[k][p]=v;ESTILOS[k][p]=v}
 i.previousElementSibling.textContent=v.toFixed(2);guardar.gravar(AJ,aj)}
$('#gerais').oninput=mudar;$('#membros').oninput=mudar;
$('#restaurar').onclick=()=>{const aj=guardar.ler(AJ,{})||{};delete aj[estiloDe(atual)];guardar.gravar(AJ,aj);carregarAjustes(aj);controles()};
$('#copiar').onclick=()=>{const s=$('#saida');s.hidden=false;s.value=JSON.stringify({animacoes:guardar.ler(AJ,{}),interface:guardar.ler(UI,{})});s.select();if(navigator.clipboard)navigator.clipboard.writeText(s.value).catch(()=>{})};
const tempo=$('#tempo');tempo.previousElementSibling.textContent='1.00';tempo.oninput=()=>tempo.previousElementSibling.textContent=(+tempo.value).toFixed(2);

const cv=renderer.domElement;
cv.onpointerdown=e=>{arrasto=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointerup=()=>arrasto=null;
cv.onpointermove=e=>{if(arrasto!=null){yaw+=(e.clientX-arrasto)*.01;arrasto=e.clientX}};
cv.addEventListener('wheel',e=>{e.preventDefault();dist=clamp(dist+e.deltaY*.004,2,12)},{passive:false});

function quadro(dt){t+=dt;tEstado+=dt;atualizarMagias(dt);
 const vm=atual.startsWith('hero')?3.8:atual==='chorona'?2:TIPOS[atual][4];let vel=0,corre=0,morte=0,conj=0,dePe=0;
 if(estado==='andar')vel=atual.startsWith('hero')?3.8:atual==='chorona'?2:Math.min(vm,2.4);
 if(estado==='correr'){vel=atual.startsWith('hero')?6.8:Math.max(4,vm*1.5);corre=1}
 if(estado==='atacar'&&b.golpe<=0&&tEstado>.35){golpear(b);tEstado=-.5}
 if(estado==='dano'&&tEstado>1.1){tranco(b);tEstado=0}
 if(estado==='morrer'){const q=tEstado/2.2;morte=clamp(q/.72,0,1);if(q>.5&&!b.desfez){b.desfez=true;materializar(cena,b.raiz,'some',1.1,0xd0454c)}if(tEstado>3.4)acao('morrer')}
 if(estado==='surgir'&&tEstado>3)acao('surgir');if(estado==='sumir'&&tEstado>2.4)acao('sumir');
 if(atual==='chorona'){if(estado!=='vida'&&estado!=='surgir'&&estado!=='sumir')dePe=1;if(estado==='especial'){vel=8;corre=1;dePe=clamp(tEstado*2.5,0,1)}}
 else if(estado==='especial')conj=1;
 posar(b,t,dt,{vel,corre,morte,conj,de_pe:dePe});if(b.impactou){b.impactou=false;efeitoGolpe(cena,b,b.h.localToWorld(new THREE.Vector3(0,1.1,5)),0,p=>respingo(cena,p,0))}
 selo.rotation.y+=dt*.2;selo.material.opacity=estado==='surgir'||estado==='sumir'||conj?.95:.22;
 for(const s of nevoa){s.position.x+=dt*(.2+vel*.25);if(s.position.x>7)s.position.x=-7}
 const alvo=Math.max(.8,b.alt*.52);camera.position.set(Math.sin(yaw)*dist,alvo+dist*.22,Math.cos(yaw)*dist);camera.lookAt(0,alvo-.12,0)}

// ---------- interface do jogo ----------
const TELAS=[['titulo','Abertura'],['criar','Criação de personagem'],['hud','Jogo · HUD'],['livro','Grimório'],['altar','Altar do saber'],['pausa','Pausa']];
$('#telas').innerHTML=TELAS.map(([k,n])=>`<button class="botao item" data-t="${k}">${n}</button>`).join('');
function tela(k){$('#jogo').src='ilha/index.html?demo='+k;for(const x of $('#telas').children)x.classList.toggle('on',x.dataset.t===k)}
$('#telas').onclick=e=>{const x=e.target.closest('button');if(x)tela(x.dataset.t)};
function encaixar(){const q=$('#quadro');if(q.clientWidth)$('#jogo').style.transform=`scale(${Math.min((q.clientWidth-20)/1280,(q.clientHeight-20)/720)})`}
const CAMPOS=[['escala','Tamanho geral',.7,1.4],['topo','Distância do topo',6,90],['bussola','Largura da bússola',280,760],['barras','Largura das barras',120,330],['casa','Tamanho dos atalhos',32,72],['base','Distância do rodapé',4,90]];
const MARCAS=[['mira','Mostrar mira'],['objetivo','Mostrar objetivo'],['convocados','Mostrar almas convocadas'],['dica','Mostrar dicas de tecla'],['desfoque','Desfoque de movimento']];
const lerUI=()=>Object.assign({},UI_PADRAO,guardar.ler(UI,{}));
function enviar(u){const w=$('#jogo').contentWindow;if(w)w.postMessage({ui:u},'*')}
function pintarUI(){const u=lerUI();$('#controlesUI').innerHTML=CAMPOS.map(([k,n,a,z])=>linha(k,n,a,z,u[k])).join('')+`<div class="rotulo">Cor da magia</div><input type="color" data-p="cor" value="${u.cor}">`+MARCAS.map(([k,n])=>`<label class="marca"><input type="checkbox" data-p="${k}" ${u[k]?'checked':''}>${n}</label>`).join('')}
$('#controlesUI').oninput=e=>{const i=e.target,k=i.dataset.p;if(!k)return;const u=lerUI();u[k]=i.type==='checkbox'?i.checked:i.type==='color'?i.value:+i.value;if(i.type==='range')i.previousElementSibling.textContent=(+i.value).toFixed(2);guardar.gravar(UI,u);enviar(u)};
$('#padraoUI').onclick=()=>{guardar.apagar(UI);pintarUI();enviar(UI_PADRAO)};
$('#jogo').onload=()=>enviar(lerUI());

// ---------- início ----------
$('#lista').innerHTML=CHAVES.map(k=>`<button class="botao item" data-k="${k}"><img src="${retrato(k.startsWith('hero')?'heroi':k)}" alt="">${FICHAS[k][0]}</button>`).join('');
$('#lista').onclick=e=>{const x=e.target.closest('button');if(x)escolher(x.dataset.k)};
$('#elenco').innerHTML=CHAVES.filter(k=>k!=='heroina').map(k=>`<figure data-k="${k}"><img src="${retrato(k)}" alt=""><figcaption>${FICHAS[k][0]}</figcaption></figure>`).join('');
$('#elenco').onclick=e=>{const x=e.target.closest('figure');if(x){aba('anim');escolher(x.dataset.k)}};
pintarUI();escolher('heroi');
const relogio=new THREE.Clock();
(function laco(){requestAnimationFrame(laco);const dt=Math.min(.05,relogio.getDelta());if($('#anim').classList.contains('on')){quadro(dt*+tempo.value);renderer.render(cena,camera)}})();
window.estudio={aba,escolher,acao,quadro,render:()=>renderer.render(cena,camera),medir,tela};
const h=location.hash.slice(1).split(':');if(h[0]){aba(h[0]);if(h[1])escolher(h[1])}
})();
