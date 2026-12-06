'use strict';
// Equipamentos: peças com raridade, atributos sorteados, melhoria, encantos, durabilidade, conjuntos e desmonte.
// Os números ficam em dados.js.
function criarEquip(ctx){
 const{scene,heroi,J,aviso}=ctx,Q=EQUIP;
 let itens=[],uso={},seq=0,sel=null,armaVista=null,quedas=[],guardaNoite=false,bateuT=0;
 const entre=(a,b)=>a+Math.random()*(b-a),um_=l=>l[Math.random()*l.length|0],arred=v=>Math.round(v*1000)/1000;
 const achar=id=>itens.find(i=>i.id===id);
 const lugar=i=>PECAS[i.base][1];
 const chave=i=>lugar(i)==='arma'?'arma_'+i.base:lugar(i);
 const emUso=i=>uso[chave(i)]===i.id;
 const armaAtual=()=>achar(uso['arma_'+J.arma]);

 // ---------- criação ----------
 function nova(base,rar){const P=PECAS[base],arma=P[1]==='arma',i={id:++seq,base,rar,nv:0,dur:Q.durabilidade[rar],af:[],enc:null,esp:null};
  const livres=Object.keys(AFIXOS).filter(k=>k!==P[2]||arma);
  for(let n=0;n<Q.sorteios[rar]&&livres.length;n++){const k=livres.splice(Math.random()*livres.length|0,1)[0],[,pct,a,b]=AFIXOS[k],v=entre(a,b)*(1+rar*.12);i.af.push([k,pct?arred(v):Math.round(v)])}
  const esp=Object.keys(ESPECIAIS).filter(k=>ESPECIAIS[k][2]<=rar&&(k!=='abismo'||rar>=5));if(rar>=4)i.esp=rar>=5?'abismo':um_(esp);return i}
 const nome=i=>PECAS[i.base][0]+(i.nv?' +'+i.nv:'');
 function guardar_(i){if(itens.length>=Q.mochila){const pior=itens.filter(x=>!emUso(x)).sort((a,b)=>a.rar-b.rar||a.nv-b.nv)[0];if(pior&&pior.rar<=i.rar)desmontar(pior.id,true);else{render_(i);return false}}itens.push(i);return true}
 // toda arma que o herói carrega tem uma peça correspondente
 function sincronizar(){for(const a of J.armas){if(a==='maos')continue;if(!achar(uso['arma_'+a])){let i=itens.find(x=>x.base===a);if(!i){i=nova(a,0);itens.push(i)}uso['arma_'+a]=i.id}}}

 // ---------- soma dos efeitos ----------
 const principal=i=>{const P=PECAS[i.base];return P[1]==='arma'?[P[2],Q.arma[i.rar]]:[P[2],P[3]*Q.forca[i.rar]]};
 const melhora=i=>1+i.nv*Q.porMelhoria;
 function equipados(){return Object.values(uso).map(achar).filter(Boolean).filter(i=>lugar(i)!=='arma'||i.base===J.arma)}
 function bonus(){const b={dano:0,magia:0,vida:0,mana:0,defesa:0,crit:0,vel:0,captura:0,espirito:0,saque:0,arma:1,vigor:0,espinhos:0,especiais:{}},conj={};
  for(const i of equipados()){const arma=lugar(i)==='arma';
   if(i.dur<=0){if(arma)b.arma=.55;continue}
   if(arma)b.arma=(1+Q.arma[i.rar])*melhora(i);else{const[k,v]=principal(i);b[k]+=v*melhora(i)}
   for(const[k,v]of i.af)b[k]+=v;
   const c=PECAS[i.base][4];if(c)conj[c]=(conj[c]||0)+1;
   if(i.enc==='espinhos')b.espinhos+=.35;else if(i.enc==='luz')b.espirito+=.2;else if(i.enc==='vigor')b.vigor+=.3;
   if(i.esp){b.especiais[i.esp]=true;if(i.esp==='abismo'){b.dano+=.2;b.magia+=.2}else if(i.esp==='fortuna')b.saque+=.6}}
  for(const[c,n]of Object.entries(conj))for(const[min,efeito]of Object.entries(CONJUNTOS[c][1]))if(n>=+min)for(const[k,v]of Object.entries(efeito))b[k]+=v;
  b.conj=conj;return b}
 let B_=null;const atual=()=>B_||(B_=bonus());
 function mudou(){B_=null;ctx.recalcular()}

 // ---------- uso ----------
 function equipar(id){const i=achar(id);if(!i)return;
  if(lugar(i)==='arma'){if(!J.armas.includes(i.base))return aviso('Essa arma não está nas suas mãos · pegue no chão',3);uso[chave(i)]=i.id;ctx.magia().empunhar(i.base)}
  else if(emUso(i))delete uso[chave(i)];else uso[chave(i)]=i.id;
  som.tocar('pegar',.7);mudou();ctx.pintar();ctx.salvar()}
 const custoMelhoria=i=>({essencia:15+i.nv*12+i.rar*10,mat:i.nv<3?{ferro:1+i.nv}:i.nv<6?{ferro:i.nv,couro:i.nv-2}:{ferro:i.nv,essencia:i.nv-4}});
 const custoReparo=i=>{const falta=1-i.dur/Q.durabilidade[i.rar];return{essencia:Math.ceil(falta*(10+i.rar*10)),mat:falta>.5?{ferro:1}:{}}};
 const CUSTO_ENCANTO={essencia:30,mat:{essencia:2,alma:1}};
 const tem=c=>(J.adm||J.essencia>=c.essencia)&&Object.entries(c.mat).every(([m,q])=>(ctx.materiais()[m]||0)>=q);
 function pagar(c){if(!J.adm)J.essencia-=c.essencia;const mat=ctx.materiais();for(const[m,q]of Object.entries(c.mat))mat[m]=Math.max(0,(mat[m]||0)-q)}
 const textoCusto=c=>[c.essencia+' essência'].concat(Object.entries(c.mat).map(([m,q])=>(ctx.materiais()[m]||0)+'/'+q+' '+MATERIAIS[m][0])).join(', ');
 function melhorar(id){const i=achar(id);if(!i||i.nv>=Q.melhoriaMax)return;const c=custoMelhoria(i);if(!tem(c))return;pagar(c);i.nv++;som.tocar('nivel',.7);ctx.registrar('Melhorou '+nome(i));mudou();ctx.salvar()}
 function reparar(id){const i=achar(id);if(!i||i.dur>=Q.durabilidade[i.rar])return;const c=custoReparo(i);if(!tem(c))return;pagar(c);i.dur=Q.durabilidade[i.rar];som.tocar('pegar');mudou();ctx.salvar()}
 function encantar(id,enc){const i=achar(id),E=ENCANTOS[enc];if(!i||!E||(lugar(i)==='arma')!==(E[2]==='arma')||i.enc===enc||!tem(CUSTO_ENCANTO))return;pagar(CUSTO_ENCANTO);i.enc=enc;som.tocar('conjurar',.8);ctx.registrar('Encantou '+nome(i)+': '+E[0]);mudou();ctx.salvar()}
 function render_(i){const mat=ctx.materiais(),r=i.rar,ganho={ferro:1+r};if(r>=1)ganho.couro=r;if(r>=3)ganho.essencia=r-1;if(r>=4)ganho.alma=r-2;for(const[m,q]of Object.entries(ganho))mat[m]=Math.min(999,(mat[m]||0)+q);return ganho}
 function desmontar(id,calado){const i=achar(id);if(!i||emUso(i))return;const g=render_(i);itens=itens.filter(x=>x!==i);if(sel===id)sel=null;if(!calado)som.tocar('abate',.6);ctx.coleta('Desmontado: '+Object.entries(g).map(([m,q])=>q+'× '+MATERIAIS[m][0]).join(' · '),RARIDADES[i.rar].css);mudou();ctx.salvar()}
 function forjar(){const c={essencia:25,mat:{ferro:3,couro:2}};if(!tem(c)||itens.length>=Q.mochila)return;pagar(c);const l=Object.keys(PECAS).filter(k=>PECAS[k][1]!=='arma'),i=nova(um_(l),ctx.sortear(0));guardar_(i);sel=i.id;som.tocar('nivel');aviso('Forjado: '+nome(i)+' ('+RARIDADES[i.rar].nome+')',3);ctx.registrar('Forjou '+nome(i)+' ('+RARIDADES[i.rar].nome+')');ctx.salvar()}

 // ---------- quedas no chão ----------
 function largar(x,z,rar,base){const i=nova(base||um_(Object.keys(PECAS).filter(k=>PECAS[k][1]!=='arma'||J.armas.includes(k))),rar),r=RARIDADES[rar],g=new THREE.Group();g.position.set(x,Math.max(0,altura(x,z)),z);
  const caixa=new THREE.Mesh(new THREE.OctahedronGeometry(.17,0),new THREE.MeshBasicMaterial({color:r.cor}));caixa.position.y=.6;g.add(caixa);
  const raio=new THREE.Mesh(new THREE.CylinderGeometry(.03,.1,2.6,6,1,true),new THREE.MeshBasicMaterial({color:r.cor,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));raio.position.y=1.3;g.add(raio);
  aura(g,0,.6,0,1.3,r.cor,.5);scene.add(g);quedas.push({g,caixa,i,t:0});if(quedas.length>14)tirar(0);return i}
 function soltar(id){const i=achar(id);if(!i)return false;for(const k in uso)if(uso[k]===id)delete uso[k];itens=itens.filter(x=>x!==i);if(sel===id)sel=null;const y=heroi.rotation.y,x=heroi.position.x+Math.sin(y)*1.2,z=heroi.position.z+Math.cos(y)*1.2;
  largar(x,z,i.rar,i.base);const q=quedas[quedas.length-1];q.i=i;q.preso=true;som.tocar('pegar',.6);aviso(nome(i)+' largado no chão',1.8);mudou();return true}
 function tirar(k){const q=quedas.splice(k,1)[0];scene.remove(q.g)}
 function recolher(k){const{i}=quedas[k];tirar(k);if(!guardar_(i)){ctx.coleta('Mochila cheia · '+nome(i)+' desmontado',RARIDADES[i.rar].css);return}
  som.tocar('pegar');ctx.coleta('Equipamento: '+nome(i)+' ('+RARIDADES[i.rar].nome+')',RARIDADES[i.rar].css);if(i.rar>=2)ctx.registrar('Achou '+nome(i)+' ('+RARIDADES[i.rar].nome+')');
  // peça para um lugar vazio é vestida na hora
  if(lugar(i)!=='arma'&&!achar(uso[chave(i)])){uso[chave(i)]=i.id;mudou()}ctx.salvar()}
 function morte(e){if(e.alma)return;const p=e.h.position,premio=RARIDADES[e.rar||0].premio;
  if(Math.random()<Q.chanceSaque*Math.pow(premio,.8)*(1+atual().saque)*(ctx.lua()?2:1))largar(p.x,p.z,ctx.sortear(Math.max(0,(e.rar||0)-1)));
  if(atual().especiais.ceifa)J.vida=Math.min(ctx.maxVida(),J.vida+ctx.maxVida()*.07)}
 function bau(x,z){if(Math.random()<Q.chanceBau)largar(x+.7,z+.4,ctx.sortear(Math.random()<.4?1:0))}

 // ---------- combate e desgaste ----------
 function gastar(i,n){if(!i||i.dur<=0||J.adm)return;i.dur=Math.max(0,i.dur-n);if(!i.dur){aviso(nome(i)+' quebrou · repare na mochila (O)',4);som.tocar('pesado',.8);mudou()}}
 function golpe(e,q){const i=armaAtual();if(!i)return;if(bateuT<=0){bateuT=.2;gastar(i,1)}if(i.dur<=0||!i.enc)return;const s=Math.random();
  if(i.enc==='chama'&&s<.3)e.queima=Math.max(e.queima||0,3);else if(i.enc==='geada'&&s<.25)e.gelo=Math.max(e.gelo||0,2.5);else if(i.enc==='sanguessuga')J.vida=Math.min(ctx.maxVida(),J.vida+q*.07);else if(i.enc==='trovao'&&s<.12)e.tonto=Math.max(e.tonto||0,1)}
 function apanhou(){const l=equipados().filter(i=>lugar(i)!=='arma'&&lugar(i)!=='anel'&&lugar(i)!=='amuleto'&&i.dur>0);if(l.length)gastar(um_(l),1)}
 function salvarDaMorte(){if(!atual().especiais.guardiao||guardaNoite)return false;guardaNoite=true;J.vida=ctx.maxVida()*.35;aviso('O Guardião segurou o golpe fatal',3);som.tocar('escudo');return true}

 function atualizar(dt,t){bateuT=Math.max(0,bateuT-dt);if(J.arma!==armaVista||J.armas.some(a=>a!=='maos'&&!uso['arma_'+a])){armaVista=J.arma;sincronizar();mudou()}
  if(!ctx.noite())guardaNoite=false;
  if(atual().vigor)J.vigor=Math.min(100,J.vigor+17*atual().vigor*dt);
  if(atual().especiais.abismo&&Math.hypot(heroi.position.x,heroi.position.z)>SEGURO)ctx.corromper(.09*dt);
  for(let k=quedas.length-1;k>=0;k--){const q=quedas[k];q.t+=dt;q.caixa.rotation.y+=dt*2;q.caixa.position.y=.6+Math.sin(t*3+k)*.1;const d=Math.hypot(q.g.position.x-heroi.position.x,q.g.position.z-heroi.position.z);q.g.visible=d<50;if(q.preso&&d>2.2)q.preso=false;if(!q.preso&&q.t>.8&&d<1.3)recolher(k);else if(q.t>300&&d>40)tirar(k)}}

 // ---------- tela ----------
 const pct=v=>(Math.round(v*1000)/10).toString().replace('.',',')+'%';
 const atributo=(k,v)=>'+'+(AFIXOS[k][1]?pct(v):Math.round(v))+' '+AFIXOS[k][0];
 function linhas(i){const arma=lugar(i)==='arma',l=[];const[k,v]=principal(i);l.push(arma?'+'+pct((1+v)*melhora(i)-1)+' de dano da arma':atributo(k,v*melhora(i)));for(const[a,b]of i.af)l.push(atributo(a,b));
  const c=PECAS[i.base][4];if(c){const n=atual().conj[c]||0;l.push('Conjunto '+CONJUNTOS[c][0]+' ('+n+'/3): '+Object.entries(CONJUNTOS[c][1]).map(([m,e])=>m+' peças '+Object.entries(e).map(([a,b])=>atributo(a,b)).join(' e ')).join(' · '))}
  if(i.enc)l.push('Encanto '+ENCANTOS[i.enc][0]+': '+ENCANTOS[i.enc][1]);if(i.esp)l.push(ESPECIAIS[i.esp][0]+': '+ESPECIAIS[i.esp][1]);return l}
 function cartao(i){const r=RARIDADES[i.rar],max=Q.durabilidade[i.rar],on=emUso(i);
  let h=`<li class="peca ${sel===i.id?'aberta':''}" style="--rar:${r.css}"><div class="info" data-ver="${i.id}">${iconePeca(i.base)}${nome(i)}<div class="rotulo">${LUGARES[lugar(i)]} · <em style="color:${r.css}">${r.nome}</em> · ${i.dur<=0?'quebrado':'uso '+Math.ceil(i.dur/max*100)+'%'}${on?' · em uso':''}</div></div><button class="botao" data-eq="${i.id}" ${on&&lugar(i)==='arma'?'disabled':''}>${on?(lugar(i)==='arma'?'Em uso':'Tirar'):'Usar'}</button></li>`;
  if(sel!==i.id)return h;
  const m=custoMelhoria(i),rp=custoReparo(i);
  h+=`<li class="detalhe" style="--rar:${r.css}"><div class="info">${linhas(i).map(x=>'<div class="rotulo">'+x+'</div>').join('')}<div class="rotulo">Melhorar: ${i.nv>=Q.melhoriaMax?'no máximo':textoCusto(m)}</div>${i.dur<max?'<div class="rotulo">Reparar: '+textoCusto(rp)+'</div>':''}<div class="rotulo">Encantar: ${textoCusto(CUSTO_ENCANTO)}</div><p>`+
   `<button class="botao" data-up="${i.id}" ${i.nv>=Q.melhoriaMax||!tem(m)?'disabled':''}>Melhorar</button><button class="botao" data-rep="${i.id}" ${i.dur>=max||!tem(rp)?'disabled':''}>Reparar</button><button class="botao fraco" data-des="${i.id}" ${on?'disabled':''}>Desmontar</button></p><p>`+
   Object.entries(ENCANTOS).filter(([,E])=>(E[2]==='arma')===(lugar(i)==='arma')).map(([k,E])=>`<button class="botao fraco" data-enc="${k}" data-id="${i.id}" title="${E[1]}" ${i.enc===k||!tem(CUSTO_ENCANTO)?'disabled':''}>${E[0]}</button>`).join('')+'</p></div></li>';return h}
 function html(){sincronizar();B_=null;const forja={essencia:25,mat:{ferro:3,couro:2}};
  const ordem=itens.slice().sort((a,b)=>(emUso(b)-emUso(a))||b.rar-a.rar||b.nv-a.nv);
  return`<p class="rotulo">${itens.length} de ${Q.mochila} peças · essência ${J.essencia} · toque no nome para ver detalhes</p><ul><li><div class="info">${icone('ferro')}Forjar equipamento<div class="rotulo">Peça de raridade sorteada · ${textoCusto(forja)}</div></div><button class="botao" data-forja ${tem(forja)&&itens.length<Q.mochila?'':'disabled'}>Forjar</button></li>`+ordem.map(cartao).join('')+'</ul>'}
 function clique(el){const b=el.closest('[data-ver],button');if(!b)return false;const d=b.dataset;
  if(d.ver)sel=sel===+d.ver?null:+d.ver;else if(d.eq)equipar(+d.eq);else if(d.up)melhorar(+d.up);else if(d.rep)reparar(+d.rep);else if(d.des){if(b.textContent!=='Confirmar'){b.textContent='Confirmar';return null}desmontar(+d.des)}else if(d.enc)encantar(+d.id,d.enc);else if(d.forja!==undefined)forjar();else return false;return true}

 // ---------- comércio ----------
 const cheia=()=>itens.length>=Q.mochila;
 function adquirir(base){if(cheia()||!PECAS[base])return null;const i=nova(base,0);itens.push(i);if(base==='besta'||base==='revolver'){const m=ctx.materiais(),b=base==='besta'?'virote':'bala';m[b]=(m[b]||0)+12}if(!achar(uso[chave(i)]))uso[chave(i)]=i.id;mudou();return i}
 function remover(id){const i=achar(id);if(!i||emUso(i))return false;itens=itens.filter(x=>x!==i);if(sel===id)sel=null;mudou();return true}
 const noLugar=base=>achar(uso[chave({base})]);

 // ---------- salvamento ----------
 const salvar=()=>({seq,uso:Object.assign({},uso),itens:itens.map(i=>[i.id,i.base,i.rar,i.nv,i.dur,i.af,i.enc,i.esp])});
 function carregar(d){itens=[];uso={};seq=0;sel=null;armaVista=null;while(quedas.length)tirar(0);
  if(d&&Array.isArray(d.itens)){for(const[id,base,rar,nv,dur,af,enc,esp]of d.itens.slice(0,Q.mochila+4)){if(!PECAS[base])continue;const r=Math.max(0,Math.min(5,rar|0));itens.push({id:id|0,base,rar:r,nv:Math.max(0,Math.min(Q.melhoriaMax,nv|0)),dur:Math.max(0,Math.min(Q.durabilidade[r],+dur||0)),af:(Array.isArray(af)?af:[]).filter(a=>AFIXOS[a[0]]&&Number.isFinite(a[1])),enc:ENCANTOS[enc]?enc:null,esp:ESPECIAIS[esp]?esp:null});seq=Math.max(seq,id|0)}
   for(const[k,id]of Object.entries(d.uso||{}))if(achar(id))uso[k]=id}
  B_=null;sincronizar()}
 const podeForjar=()=>tem({essencia:25,mat:{ferro:3,couro:2}})&&itens.length<Q.mochila;
 return{soltar,tem,textoCusto,custoMelhoria,custoReparo,podeForjar,cheia,adquirir,remover,noLugar,emUso,nome,linhas,atributo,salvar,carregar,atualizar,bonus:atual,mudou,golpe,apanhou,morte,bau,largar,salvarDaMorte,html,clique,equipar,melhorar,reparar,encantar,desmontar,forjar,get itens(){return itens},get uso(){return uso},quedas}}
