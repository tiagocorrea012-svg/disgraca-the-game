// Menu de pausa: três itens (Voltar ao jogo, Voltar ao menu, Opções); o resto entra em Opções.
(function(){
 const p=document.getElementById('pausa');if(!p)return;
 const h2=p.querySelector('h2'),cont=document.getElementById('continuar'),sair=document.getElementById('sair');
 if(cont)cont.textContent='Voltar ao jogo';if(sair)sair.textContent='Voltar ao menu';
 const op=document.createElement('button');op.type='button';op.className='botao';op.id='abrirOpcoes';op.textContent='Opções';
 const vt=document.createElement('button');vt.type='button';vt.className='botao fraco';vt.id='voltarOpcoes';vt.textContent='‹ Voltar';
 const abrir=a=>{p.classList.toggle('opcoes',a);if(h2)h2.textContent=a?'Opções':'Pausa';p.scrollTop=0};
 op.onclick=()=>abrir(true);vt.onclick=()=>abrir(false);
 if(sair)p.insertBefore(op,sair);else p.appendChild(op);p.appendChild(vt);
 // sempre que a pausa reabre, volta ao menu principal
 new MutationObserver(()=>{if(p.hidden)abrir(false)}).observe(p,{attributes:true,attributeFilter:['hidden']});
 // rótulos de outros módulos que insistem em reescrever
 new MutationObserver(()=>{if(cont&&cont.textContent!=='Voltar ao jogo')cont.textContent='Voltar ao jogo';if(sair&&sair.textContent!=='Voltar ao menu')sair.textContent='Voltar ao menu'}).observe(p,{childList:true,subtree:true,characterData:true});
 document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!p.hidden&&p.classList.contains('opcoes')){e.stopPropagation();e.preventDefault();abrir(false)}},true);
})();
