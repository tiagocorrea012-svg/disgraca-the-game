'use strict';
// Botão de tela cheia: no menu inicial, na pausa e, no celular, durante o jogo.
(()=>{
const $=s=>document.querySelector(s),r=document.documentElement;
const pede=r.requestFullscreen||r.webkitRequestFullscreen,sai=document.exitFullscreen||document.webkitExitFullscreen;
const cheia=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const botoes=[];
function novo(pai,classe,antes){if(!pai)return;const b=document.createElement('button');b.type='button';b.className=classe;b.dataset.cheia='1';pai.insertBefore(b,antes||null);botoes.push(b);b.addEventListener('click',alternar);return b}
function pintar(){for(const b of botoes){const t=cheia()?'Sair da tela cheia':'Tela cheia';b.title=t;b.setAttribute('aria-label',t);b.textContent=b.className==='cheiaHud'?(cheia()?'▣':'⛶'):t}}
// o iPhone não deixa uma página ocupar a tela toda: o caminho é instalar na tela de início
function explicar(){const t=/iPhone|iPod/.test(navigator.userAgent)?'No iPhone: Compartilhar · Tela de Início':'O navegador não liberou a tela cheia';for(const b of botoes)if(b.className!=='cheiaHud')b.textContent=t;setTimeout(pintar,5000)}
function alternar(){if(!pede)return explicar();
 // quem saiu pelo botão não é puxado de volta ao continuar
 window.SEM_CHEIA=cheia();
 const p=cheia()?sai.call(document):pede.call(r,{navigationUI:'hide'});
 if(p&&p.then)p.then(()=>{if(cheia()&&navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['KeyW','KeyA','KeyS','KeyD','KeyR','KeyT','KeyN','ControlLeft','ControlRight']).catch(()=>{});if(window.TOQUE&&cheia()&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}).catch(explicar)}
novo($('#titulo nav'),'botao fraco');
novo($('#pausa'),'botao fraco',$('#continuar'));
novo($('#atalhos'),'cheiaHud');
for(const e of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,pintar);
pintar();
})();
