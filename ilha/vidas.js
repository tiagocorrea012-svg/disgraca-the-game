'use strict';
// Vida de cada inimigo escrita sobre a cabeça dele (só os que estão perto e à vista).
function criarVidas(ctx){const caixa=document.createElement('div');caixa.id='vidas';document.body.appendChild(caixa);
 const pool=[],v=new THREE.Vector3(),b=new THREE.Box3();
 function barra(){const d=document.createElement('div');d.innerHTML='<span></span><u><i></i></u>';caixa.appendChild(d);return{d,t:d.firstChild,i:d.querySelector('i')}}
 function altoDe(e){if(!e.alto){b.setFromObject(e.h);const h=b.max.y-e.h.position.y;e.alto=Number.isFinite(h)?Math.max(1.3,Math.min(3.6,h)):2.1}return e.alto}
 function atualizar(){let n=0;if(ctx.jogando()){const hp=ctx.heroi.position,w=innerWidth,h=innerHeight;
   for(const e of ctx.selvagens){if(n>=24)break;const p=e.h.position,d=Math.hypot(p.x-hp.x,p.z-hp.z);if(d>24||!e.h.visible||e.vida<=0||ctx.casas.separa(hp,p))continue;
    v.set(p.x,p.y+altoDe(e)+.25,p.z).project(ctx.camera);if(v.z>1||Math.abs(v.x)>1.05||Math.abs(v.y)>1.05)continue;
    const q=pool[n]||(pool[n]=barra());n++;q.d.style.display='';q.d.style.transform='translate('+((v.x+1)/2*w).toFixed(0)+'px,'+((1-v.y)/2*h).toFixed(0)+'px) translate(-50%,-100%) scale('+Math.max(.6,1.15-d/40).toFixed(2)+')';
    const txt='nv '+e.nivel+' · '+Math.ceil(e.vida)+'/'+Math.ceil(e.max)+(ctx.extra?ctx.extra(e):'');if(q.t.textContent!==txt)q.t.textContent=txt;q.i.style.width=Math.max(0,Math.min(100,e.vida/e.max*100)).toFixed(0)+'%';q.d.className=e.guarda?'guarda':''}}
  for(let k=n;k<pool.length;k++)pool[k].d.style.display='none';return n}
 return{atualizar}}
