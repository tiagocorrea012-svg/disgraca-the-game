'use strict';
// Construção e defesa: J escolhe a obra, Enter constrói à frente. Criaturas furiosas quebram o que está no caminho.
const OBRAS={
 barreira:{nome:'Barreira',desc:'segura as criaturas',custo:{osso:2,ferro:1},vida:140},
 armadilha:{nome:'Armadilha de ferro',desc:'fere quem pisa, 6 disparos',custo:{ferro:2},vida:6},
 totem:{nome:'Totem de luz',desc:'deixa lentas e segura a corrupção',custo:{essencia:1,po:2},vida:100},
 torre:{nome:'Torre de brasa',desc:'atira em quem chega perto',custo:{ferro:3,couro:2,essencia:1},vida:120}};
const OBRA_MAX=14;
function criarObras(ctx){const{scene,heroi,J,aviso,selvagens,obstaculos}=ctx;let lista=[],sel=-1;
 const ids=Object.keys(OBRAS);
 const custo=id=>Object.entries(OBRAS[id].custo).map(([m,q])=>(ctx.materiais()[m]||0)+'/'+q+' '+MATERIAIS[m][0]).join(', ');
 const pode=id=>J.adm||Object.entries(OBRAS[id].custo).every(([m,q])=>(ctx.materiais()[m]||0)>=q);
 function escolher(){sel=(sel+1)%ids.length;const O=OBRAS[ids[sel]];aviso(O.nome+' ('+O.desc+') · '+custo(ids[sel])+' · Enter constrói',4.5);som.tocar('clique',.7)}
 function montar(id,x,z,ry,vida){const g=new THREE.Group();g.position.set(x,Math.max(0,altura(x,z)),z);g.rotation.y=ry;const o={id,x,z,ry,vida,g,t:0,obst:[]};
  if(id==='barreira'){for(let i=-3;i<=3;i++){add(g,prism(.1,.13,1.25+(i%2)*.15,5),0x4a3424,i*.3,.62,0);add(g,Cone(.11,.25,5),0x3a2818,i*.3,1.35+(i%2)*.1,0)}add(g,Box(2.1,.12,.12),0x3a2a1a,0,.8,.1);
   for(const k of[-.65,0,.65]){const q={x:x+Math.cos(ry)*k,z:z-Math.sin(ry)*k,r:.42};o.obst.push(q);obstaculos.push(q)}}
  else if(id==='armadilha'){add(g,prism(.55,.6,.06,8),0x30303a,0,.04,0);for(let i=0;i<8;i++){const a=i*.785;add(g,Cone(.06,.24,4),0x9098a0,Math.cos(a)*.38,.18,Math.sin(a)*.38)}}
  else if(id==='totem'){add(g,prism(.14,.2,1.7,6),0x5a4630,0,.85,0);add(g,Box(.7,.12,.12),0x5a4630,0,1.35,0);add(g,Ico(.2),0xfff0b0,0,1.95,0,glow(0xffd860,2.6));aura(g,0,1.95,0,4.5,0xffd870,.4);const q={x,z,r:.3};o.obst.push(q);obstaculos.push(q)}
  else{add(g,prism(.34,.5,1.5,6),0x4a4450,0,.75,0);add(g,prism(.46,.4,.3,6),0x2c2830,0,1.65,0);add(g,Ico(.22),0xff7a20,0,2.02,0,glow(0xff5a10,2.6));aura(g,0,2.02,0,1.6,0xff6a18,.45);const q={x,z,r:.52};o.obst.push(q);obstaculos.push(q)}
  scene.add(g);lista.push(o);return o}
 function remover(i){const o=lista.splice(i,1)[0];scene.remove(o.g);for(const q of o.obst){const k=obstaculos.indexOf(q);if(k>=0)obstaculos.splice(k,1)}}
 function construir(){if(sel<0)return escolher();const id=ids[sel],y=ctx.yaw(),x=heroi.position.x+Math.sin(y)*1.8,z=heroi.position.z+Math.cos(y)*1.8;
  if(lista.length>=OBRA_MAX)return aviso('Limite de obras · deixe uma cair antes',2.5);
  if(J.bike||ctx.casas.dentro(heroi.position)||ctx.casas.dentro({x,z})||altura(x,z)<.2||Math.hypot(x,z)<8||lista.some(o=>Math.hypot(o.x-x,o.z-z)<1.2))return aviso('Não dá para construir aqui',2);
  if(!pode(id))return aviso('Falta material · '+custo(id),3);if(!J.adm){const m=ctx.materiais();for(const[k,q]of Object.entries(OBRAS[id].custo))m[k]-=q}
  montar(id,x,z,y,OBRAS[id].vida);som.tocar('pesado',.5);aviso(OBRAS[id].nome+' erguida',2);ctx.salvar()}
 function atualizar(dt,t){const hp=heroi.position;
  for(let i=lista.length-1;i>=0;i--){const o=lista[i];o.g.visible=Math.hypot(o.x-hp.x,o.z-hp.z)<70;o.t-=dt;let alvo=null,ad=12;
   for(const e of selvagens){if(e.surge>0||e.morrendo!==undefined||e.estado==='chora')continue;const d=Math.hypot(e.h.position.x-o.x,e.h.position.z-o.z);
    if(o.id==='armadilha'){if(d<.9&&o.t<=0){o.t=1.2;o.vida--;ctx.ferir(e,34);e.tonto=Math.max(e.tonto||0,1.2);ctx.explosao(o.x,o.z,0xc0c8d0);som.tocar('pesado',.4)}continue}
    if(o.id==='totem'&&d<6)e.gelo=Math.max(e.gelo||0,.4);
    if(o.id==='torre'&&d<ad){ad=d;alvo=e}
    if(d<1.7&&e.furia>0)o.vida-=7*dt}
   if(o.id==='torre'&&alvo&&o.t<=0){o.t=1.7;ctx.ferir(alvo,15);alvo.queima=Math.max(alvo.queima||0,1.5);ctx.explosao(alvo.h.position.x,alvo.h.position.z,0xff7a20);som.tocar('fogo',.35)}
   if(o.id==='totem'&&Math.hypot(o.x-hp.x,o.z-hp.z)<6)ctx.corromper(-.5*dt);
   if(o.vida<=0){ctx.explosao(o.x,o.z,0x8a6a40);aviso(OBRAS[o.id].nome+' foi destruída',2.5);remover(i);ctx.salvar()}}}
 const salvar=()=>lista.map(o=>[o.id,Math.round(o.x*10)/10,Math.round(o.z*10)/10,Math.round(o.ry*100)/100,Math.round(o.vida)]);
 function carregar(d){while(lista.length)remover(0);for(const[id,x,z,ry,v]of Array.isArray(d)?d.slice(0,OBRA_MAX):[])if(OBRAS[id]&&Number.isFinite(x+z+ry+v))montar(id,x,z,ry,v)}
 return{escolher,construir,atualizar,salvar,carregar,get lista(){return lista}}}
