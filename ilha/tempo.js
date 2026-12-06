'use strict';
// Relógio da ilha: o dia (06h às 18h) passa em 5 minutos e a noite em 3,5.
const DURA={dia:300,noite:210};
function criarTempo({scene,aviso,persistir}){
 const salvo=persistir&&guardar.ler('disgraca.hora',null);
 let h=salvo&&Number.isFinite(salvo.h)?((salvo.h%24)+24)%24:20,dia=salvo&&salvo.dia>0?salvo.dia|0:1,gravar=0,htmlR='';
 const suave_=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)};
 // 0 = noite fechada · 1 = dia claro
 const luzDoDia=v=>v<12?suave_(5.2,7.2,v):1-suave_(17,19.2,v);
 const eDia=v=>v>=6&&v<18;
 const el=document.createElement('div');el.id='relogio';el.innerHTML='<i></i><b></b><small></small>';document.querySelector('#bussola').appendChild(el);
 function pintar(){const d=eDia(h),m=Math.floor((h%1)*6)*10,txt=(d?'☀':'☾')+'|'+String(h|0).padStart(2,'0')+':'+String(m).padStart(2,'0')+'|'+(d?'Dia ':'Noite ')+dia;if(txt===htmlR)return;htmlR=txt;const p=txt.split('|');el.children[0].textContent=p[0];el.children[1].textContent=p[1];el.children[2].textContent=p[2];el.classList.toggle('sol',d)}
 function avisar(antes){if(antes<18&&h>=18){aviso('Anoitece · as criaturas ficam mais ousadas',4);som.tocar('anoitece',.8)}else if(antes<6&&h>=6){aviso('Amanhece · a névoa desce sobre a ilha',4);som.tocar('amanhece',.8)}}
 function passar(horas){const antes=h;h+=horas;if(h>=24){h-=24}if(antes<6&&h>=6)dia++;avisar(antes)}
 function atualizar(dt){passar(dt*12/(eDia(h)?DURA.dia:DURA.noite));scene.userData.dia=luzDoDia(h);pintar();if(persistir&&(gravar-=dt)<=0){gravar=4;guardar.gravar('disgraca.hora',{h,dia})}}
 // o anfitrião manda a hora; os convidados acertam o relógio por ela
 function acertar(nh,nd){if(!Number.isFinite(nh))return;const antes=h;h=((nh%24)+24)%24;if(Number.isFinite(nd))dia=Math.max(1,nd|0);if(h-antes>0&&h-antes<1)avisar(antes);scene.userData.dia=luzDoDia(h)}
 scene.userData.dia=luzDoDia(h);pintar();
 return{reiniciar(){h=7;dia=1;scene.userData.dia=luzDoDia(h);pintar()},atualizar,acertar,avancar(horas=3){passar(horas);scene.userData.dia=luzDoDia(h);pintar();aviso('Relógio adiantado',1.5)},
  paraRede:()=>[Math.round(h*100)/100,dia],get hora(){return h},get dia(){return dia},get claridade(){return scene.userData.dia}}}
