'use strict';
// Controles de toque: analógico flutuante à esquerda, câmera arrastando à direita, botões de ação e HUD tocável.
(()=>{
if(!window.TOQUE)return;
const j=window.jogo,$=s=>document.querySelector(s),cv=j.renderer.domElement,RAIO_PAD=56;
const hud=$('#hud'),cria=(pai,html)=>{pai.insertAdjacentHTML('beforeend',html);return pai.lastElementChild};
const pad=cria(hud,'<div id="pad"><i></i></div>'),pino=pad.firstChild;
const acoes=cria(hud,'<div id="botoes">'+[['atacar','Atacar'],['pular','Pular'],['rolar','Rolar'],['agachar','Agachar'],['magia','Magia'],['prender','Prender'],['usar','Usar'],['buzina','Buzina']].map(([k,n])=>`<button data-t="${k}"><b>${n}</b></button>`).join('')+'</div>');
const menu=cria(hud,'<div id="atalhos"><button data-m="pausa">Pausa</button><button data-m="livro">Grimório</button><button data-m="luz">Luz</button>'+(window.SALA?'<button data-m="voz">Voz</button>':'')+'</div>');
cria(document.body,'<div id="gire"><b>Deite o celular</b><span>A ilha se joga na horizontal</span></div>');
const usar=acoes.querySelector('[data-t="usar"]');

// ---------- analógico e câmera ----------
let andando=null,olhando=null;
function mover(dx,dy){const d=Math.hypot(dx,dy),k=d>RAIO_PAD?RAIO_PAD/d:1;dx*=k;dy*=k;pino.style.transform=`translate(${dx}px,${dy}px)`;
 const forca=Math.hypot(dx,dy)/RAIO_PAD,vivo=forca>.18,s=vivo?dx/RAIO_PAD:0,f=vivo?-dy/RAIO_PAD:0,t=j.tecla;
 j.eixo.f=f;j.eixo.s=s;t.KeyW=f>.35;t.KeyS=f<-.35;t.KeyD=s>.35;t.KeyA=s<-.35;
 // empurrar até a borda faz correr
 t.ShiftLeft=d>RAIO_PAD*1.35;pad.classList.toggle('corre',t.ShiftLeft)}
function pararPad(){andando=null;pad.classList.remove('on','corre');pino.style.transform='';pad.style.left=pad.style.top='';j.eixo.f=j.eixo.s=0;const t=j.tecla;t.KeyW=t.KeyS=t.KeyA=t.KeyD=t.ShiftLeft=false}
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||hud.hidden)return;e.preventDefault();
 if(!andando&&e.clientX<innerWidth*.45){andando={id:e.pointerId,x:e.clientX,y:e.clientY};const z=+getComputedStyle(hud).zoom||1;pad.classList.add('on');pad.style.left=e.clientX/z+'px';pad.style.top=e.clientY/z+'px';mover(0,0)}
 else if(!olhando)olhando={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(andando&&e.pointerId===andando.id)mover(e.clientX-andando.x,e.clientY-andando.y);
 else if(olhando&&e.pointerId===olhando.id){j.virar((e.clientX-olhando.x)*.0056,(e.clientY-olhando.y)*.0036);olhando.x=e.clientX;olhando.y=e.clientY}});

// ---------- botões de ação (alguns valem enquanto o dedo estiver neles) ----------
const presos=new Map();
const ACOES={atacar:{desce(){j.atacar();this.r=setInterval(()=>j.atacar(),170)},sobe(){clearInterval(this.r)}},
 pular:{desce:()=>j.pular()},buzina:{desce:()=>j.bikes.buzinar()},rolar:{desce:()=>j.rolar()},agachar:{desce:()=>j.agachar()},magia:{desce:()=>j.magia.lancar()},
 prender:{desce:()=>j.tecla.KeyR=true,sobe:()=>j.tecla.KeyR=false},
 usar:{desce(){j.tecla.KeyE=true;j.interagir()},sobe(){j.tecla.KeyE=false;verDica()}}};
acoes.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-t]');if(!b)return;e.preventDefault();const a=ACOES[b.dataset.t];presos.set(e.pointerId,{a,b});b.classList.add('on');a.desce()});
function largar(id){const p=presos.get(id);if(!p)return;presos.delete(id);p.b.classList.remove('on');if(p.a.sobe)p.a.sobe()}
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(andando&&e.pointerId===andando.id)pararPad();if(olhando&&e.pointerId===olhando.id)olhando=null;largar(e.pointerId)});
function soltarTudo(){pararPad();olhando=null;for(const id of[...presos.keys()])largar(id)}

// o botão Usar aparece quando há algo ao alcance, com o nome da ação
function verDica(){const d=$('#dica'),tem=!!d.querySelector('kbd');if(tem){const t=d.textContent.replace(/^E\s*/,'');usar.firstChild.textContent=/Descer/.test(t)?'Descer':/Levantar/.test(t)?'Erguer':/bicicleta/i.test(t)?'Pedalar':/porta/i.test(t)?'Porta':/ler/i.test(t)?'Segure':/Pegar/.test(t)?'Pegar':/fonte/i.test(t)?'Beber':/Altar/.test(t)?'Altar':/Derrubar/.test(t)?'Derrubar':/Abrir/.test(t)?'Abrir':'Usar'}
 const segurando=[...presos.values()].some(p=>p.b===usar);usar.classList.toggle('visivel',tem||segurando)}
new MutationObserver(verDica).observe($('#dica'),{childList:true,subtree:true});
// pedalando, os botões de luta dão lugar à buzina
new MutationObserver(()=>acoes.classList.toggle('pedalando',/Descer da bicicleta/.test($('#dica').textContent))).observe($('#dica'),{childList:true,subtree:true});

// ---------- HUD tocável ----------
$('#barra').addEventListener('pointerdown',e=>{const c=e.target.closest('.casa');if(!c)return;e.preventDefault();
 if(c.classList.contains('grande'))j.magia.trocar();else if(c.classList.contains('pocao'))j.magia.beber();else j.magia.escolher([...c.parentNode.querySelectorAll('.feitico')].indexOf(c))});
$('#acoes').addEventListener('pointerdown',e=>{const c=e.target.closest('.casa:not(.magia)');if(!c)return;e.preventDefault();j.convocar([...c.parentNode.children].indexOf(c))});
let aperto=0;
menu.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-m]');if(!b)return;e.preventDefault();
 if(b.dataset.m==='luz'){j.alternarLampiao();aperto=setTimeout(()=>j.trocarLuz(),600)}});
menu.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m==='voz')j.voz.alternar().then(on=>b.classList.toggle('aberto',!!on));if(b.dataset.m==='pausa')j.ir('pausa');else if(b.dataset.m==='livro')j.abrirLivro()});
for(const n of['pointerup','pointercancel'])menu.addEventListener(n,()=>clearTimeout(aperto));

// ---------- tela ----------
new MutationObserver(()=>{if(hud.hidden)soltarTudo()}).observe(hud,{attributes:true,attributeFilter:['hidden','class']});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!hud.hidden){soltarTudo();j.ir('pausa')}});
// tela cheia e horizontal ao tocar num botão (onde o navegador permitir)
addEventListener('click',e=>{if(window.SEM_CHEIA||!e.target.closest('#retomar,#comecar,#continuar,[data-j]')||document.fullscreenElement)return;
 const r=document.documentElement;if(!r.requestFullscreen)return;r.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})},true);
addEventListener('contextmenu',e=>e.preventDefault());
$('#pausa .controles').innerHTML=[['Polegar esquerdo','Andar · puxe longe para correr'],['Arrastar à direita','Girar a câmera'],['Pular / Rolar','Esquivar dos golpes'],['Agachar','Passar sem ser notado'],['Atacar','Segure para o combo'],['Prender','Segure mirando a criatura'],['Usar','Pegar, abrir, pedalar e ler (segure)'],['Buzina','Aparece na bicicleta'],['Runas','Tocar escolhe magia, arma ou poção'],['Retratos','Convocar ou recolher uma alma'],['Luz','Acender · segure para trocar'],['Voz','Microfone por proximidade (salas)']].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
})();
