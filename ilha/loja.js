'use strict';
// Mercador: loja visual em ouro (armas, equipamentos, poções), comércio arcano em essência e venda do que sobra.
// Preços ficam em dados.js (LOJA).
function modeloMercador(g){const T=tabua(0x5a3c24),manto=MT('pano',0x2e2040),manto2=MT('pano',0x4c2c5e),couro=MT('couro',0x5a3a26);
 peca(g,new THREE.ConeGeometry(.52,1.3,9),manto,0,.65,0);peca(g,cil(.24,.31,.5,8),manto2,0,1.18,0);peca(g,new THREE.TorusGeometry(.26,.07,6,12),MT('pano',0x8a4a30),0,1.42,0).rotation.x=1.5708;
 add(g,Ico(.2),0x100a16,0,1.62,0);const capuz=peca(g,new THREE.ConeGeometry(.33,.52,9),manto2,0,1.92,-.05);capuz.rotation.x=-.18;peca(g,new THREE.TorusGeometry(.23,.055,6,14),manto2,0,1.64,.08);
 for(const s of[-.065,.065])add(g,Ico(.025),0xffd060,s,1.65,.18,glow(0xffb020,3));
 for(const s of[-1,1]){const b=peca(g,cil(.07,.1,.62,6),manto2,s*.31,1.08,.08);b.rotation.set(-.5,0,s*.3);add(g,Ico(.065),0x9a8a78,s*.39,.82,.24)}
 // mochilão com tralhas e lampião numa haste
 peca(g,new THREE.BoxGeometry(.52,.62,.3),couro,0,1.12,-.37);peca(g,cil(.12,.12,.62,8),MT('pano',0x6a5a48),0,1.5,-.37).rotation.z=1.5708;for(const s of[-.18,.18])peca(g,new THREE.BoxGeometry(.06,.66,.33),MT('couro',0x38241a),s,1.12,-.37);
 peca(g,cil(.022,.028,1.35,5),T,-.34,1.65,-.4);peca(g,new THREE.BoxGeometry(.34,.035,.035),T,-.5,2.32,-.4);peca(g,new THREE.BoxGeometry(.15,.03,.15),ferro(0x4a4038),-.63,2.2,-.4);add(g,Ico(.075),0xffc060,-.63,2.09,-.4,glow(0xff9020,2.6));peca(g,new THREE.BoxGeometry(.15,.03,.15),ferro(0x4a4038),-.63,1.98,-.4);aura(g,-.63,2.09,-.4,1.5,0xffa030,.4);
 // banca: pano, frascos, moedas e uma caixa
 const m=G(g,.92,0,.18);peca(m,new THREE.BoxGeometry(.82,.07,.55),T,0,.62,0);peca(m,new THREE.BoxGeometry(.6,.02,.57),MT('pano',0x7a2430),0,.665,0);for(const x of[-.35,.35])for(const z of[-.21,.21])peca(m,new THREE.BoxGeometry(.065,.6,.065),T,x,.3,z);
 for(const[x,c]of[[-.24,0x50e090],[-.1,0xe05060],[.04,0x70a0ff]]){add(m,prism(.045,.055,.13,7),c,x,.74,-.08,glow(c,.7));peca(m,cil(.018,.018,.05,6),T,x,.83,-.08)}
 for(let i=0;i<9;i++)peca(m,cil(.038,.038,.014,8),ferro(0xe0b040),.22+R(-.09,.09),.685+i*.004,.07+R(-.08,.08));peca(m,new THREE.BoxGeometry(.2,.16,.2),tabua(0x7a5a38),-.2,.75,.13);peca(m,new THREE.BoxGeometry(.5,.04,.03),ferro(0xc8ccd0),.05,.7,.22).rotation.y=.35}

function criarLoja(ctx){const{scene,heroi,J,casas,obstaculos,aviso}=ctx,tela=document.querySelector('#loja'),$l=s=>tela.querySelector(s);
 const ABAS=[['armas','Armas'],['pecas','Equipamentos'],['provisoes','Provisões'],['arcano','Arcano'],['vender','Vender']];
 let aba='armas',sel=0,qtd=1,confirma=false,recado='';
 // o mercador fica na porta do Armazém Geral
 const loja=casas.lista.find(c=>c.tipo==='armazem'),p=loja?loja.mundo(-loja.w/2+.7,loja.d/2+1.15):{x:6,z:12};
 const g=new THREE.Group(),chao=casas.piso(p.x,p.z,altura(p.x,p.z)+.6);g.position.set(p.x,chao!==null?chao:altura(p.x,p.z),p.z);g.rotation.y=loja?loja.ry:0;modeloMercador(g);scene.add(g);obstaculos.push({x:p.x,z:p.z,r:.55});
 const dist=()=>Math.hypot(heroi.position.x-p.x,heroi.position.z-p.z);
 const ico=k=>'<span class="ico">'+svg(DESENHOS[k]||(ARMAS[k]&&ARMAS[k].ic)||(PECAS[k]&&DESENHOS[PECAS[k][1]])||DESENHOS.essencia)+'</span>';
 const equip=()=>ctx.equip(),mat=()=>ctx.materiais();
 const principal=base=>{const P=PECAS[base];return P[1]==='arma'?'':equip().atributo(P[2],P[3])};
 function ofertas(){
  if(aba==='armas')return LOJA.armas.map(([k,preco])=>{const A=ARMAS[k],atual=ARMAS[J.arma],m=a=>Math.round((a.dano[0]+a.dano[1]+a.dano[2])/3),dif=(v,u)=>v===u?'igual':v>u?'<em class="mais">+'+Math.round((v-u)*10)/10+'</em>':'<em class="menos">'+Math.round((v-u)*10)/10+'</em>';
   return{id:k,nome:A.nome,ic:ico(k),preco,moeda:'ouro',desc:A.desc,linhas:['Dano médio '+m(A)+' · '+dif(m(A),m(atual)),'Alcance '+A.alcance+' · '+dif(A.alcance,atual.alcance),'Ritmo '+A.ritmo+' · '+dif(A.ritmo,atual.ritmo),'Comparado com: '+atual.nome].concat(!J.armas.includes(k)&&J.armas.filter(a=>a!=='maos').length>=2?['Mãos cheias: '+ARMAS[J.arma==='maos'?J.armas[1]:J.arma].nome+' vai para o chão']:[]),tem:J.armas.includes(k)?'na mão':'',max:1}});
  if(aba==='pecas')return LOJA.pecas.map(([k,preco])=>{const P=PECAS[k],u=equip().noLugar(k);return{id:k,nome:P[0],ic:ico(k),preco,moeda:'ouro',desc:LUGARES[P[1]]+(P[4]?' · conjunto '+CONJUNTOS[P[4]][0]:''),linhas:[principal(k),u?'Vestindo: '+equip().nome(u)+' ('+equip().linhas(u)[0]+')':'Lugar vazio · veste na hora'],tem:'',max:1}});
  if(aba==='provisoes')return[{id:'pocao',nome:'Poção',ic:'<span class="ico">'+svg(IC_POCAO)+'</span>',preco:LOJA.pocao,moeda:'ouro',desc:'Cura vida e mana',linhas:['Você leva '+J.pocoes+' de 9'],tem:J.pocoes+'/9',max:Math.max(0,9-J.pocoes)}];
  if(aba==='arcano')return LOJA.arcano.map(([k,preco])=>({id:k,nome:MATERIAIS[k][0],ic:ico(k),preco,moeda:'essencia',desc:'Comércio arcano, pago em essência',linhas:['Você tem '+(mat()[k]||0)],tem:(mat()[k]||0)+'',max:Math.max(0,Math.min(20,999-(mat()[k]||0)))}));
  const pecas=equip().itens.filter(i=>!equip().emUso(i)).map(i=>({id:'p'+i.id,peca:i.id,nome:equip().nome(i),ic:ico(i.base),preco:LOJA.venda.peca[i.rar],moeda:'ouro',desc:RARIDADES[i.rar].nome,cor:RARIDADES[i.rar].css,linhas:equip().linhas(i),tem:'',max:1,venda:true}));
  return pecas.concat(Object.keys(MATERIAIS).filter(k=>mat()[k]>0&&k!=='nucleo').map(k=>({id:'m'+k,material:k,nome:MATERIAIS[k][0],ic:ico(k),preco:LOJA.venda.material[MATERIAIS[k][1]]||2,moeda:'ouro',desc:'Material',linhas:['Você tem '+mat()[k]],tem:mat()[k]+'',max:mat()[k],venda:true})))}
 const saldo=m=>m==='ouro'?J.ouro:J.essencia,moeda=m=>m==='ouro'?'ouro':'essência';
 // por que não dá para fechar o negócio ('' quando dá)
 function impede(o){if(!o)return'Nada aqui';if(o.venda)return'';if(o.max<1)return'Sem espaço para mais';if(aba==='pecas'&&equip().cheia()||aba==='armas'&&equip().cheia())return'Mochila cheia · venda ou desmonte algo';if(!J.adm&&saldo(o.moeda)<o.preco*qtd)return'Falta '+(o.preco*qtd-saldo(o.moeda))+' de '+moeda(o.moeda);return''}
 function negocio(){const l=ofertas(),o=l[sel];qtd=o?Math.max(1,Math.min(qtd,o.max)):1;if(impede(o))return false;const total=o.preco*qtd;
  if(o.venda){if(o.peca){if(!equip().remover(o.peca))return false}else mat()[o.material]-=qtd;J.ouro+=total;recado='Vendido: '+qtd+'× '+o.nome+' por '+total+' de ouro'}
  else{if(aba==='armas'){if(!equip().adquirir(o.id))return false;if(!J.armas.includes(o.id)){const m=J.armas.filter(a=>a!=='maos');if(m.length>=2)ctx.magia().largarArma(J.arma==='maos'?m[0]:J.arma);J.armas.push(o.id);ctx.magia().empunhar(o.id)}}
   else if(aba==='pecas'){if(!equip().adquirir(o.id))return false}else if(aba==='provisoes')J.pocoes+=qtd;else mat()[o.id]=(mat()[o.id]||0)+qtd;
   if(!J.adm){if(o.moeda==='ouro')J.ouro-=total;else J.essencia-=total}recado='Comprado: '+qtd+'× '+o.nome}
  qtd=1;confirma=false;som.tocar('pegar');ctx.pintar();ctx.salvar();return true}
 function pintar(){const l=ofertas();sel=Math.max(0,Math.min(sel,l.length-1));const o=l[sel];if(o)qtd=Math.max(1,Math.min(qtd,o.max));const nao=impede(o);
  $l('#lsaldo').innerHTML='<b>'+J.ouro+'</b> ouro · <b>'+J.essencia+'</b> essência';
  $l('nav').innerHTML=ABAS.map(([k,n])=>`<button class="botao ${aba===k?'on':''}" data-aba="${k}">${n}</button>`).join('');
  $l('#lgrade').innerHTML=l.map((q,i)=>`<button class="oferta ${i===sel?'sel':''}" data-i="${i}" style="--rar:${q.cor||'#b48cff'}">${q.ic}<span>${q.nome}</span><small>${q.preco} ${moeda(q.moeda)}</small>${q.tem?'<em>'+q.tem+'</em>':''}</button>`).join('')||'<p class="rotulo">Nada para vender por enquanto</p>';
  $l('#ldetalhe').innerHTML=!o?'':`${o.ic}<h3>${o.nome}</h3><p class="rotulo">${o.desc}</p>${o.linhas.filter(Boolean).map(x=>'<p>'+x+'</p>').join('')}${o.max>1?`<div class="quantia"><button class="botao fraco" data-q="-1">−</button><b>${qtd}</b><button class="botao fraco" data-q="1">+</button></div>`:''}<p class="total">${o.venda?'Você recebe':'Total'}: <b>${o.preco*qtd} ${moeda(o.moeda)}</b></p><button class="botao" data-fechar-negocio ${nao?'disabled':''}>${nao||(confirma?'Confirmar':o.venda?'Vender':'Comprar')}</button><p class="rotulo">${recado}</p>`}
 tela.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.sair!==undefined){ctx.ir('jogo');return}if(d.aba){aba=d.aba;sel=0;qtd=1;confirma=false;recado=''}else if(d.i!==undefined){sel=+d.i;qtd=1;confirma=false;recado=''}else if(d.q){qtd+=+d.q;confirma=false}
  else if(d.fecharNegocio!==undefined){if(!confirma)confirma=true;else negocio()}pintar()});
 function abrir(){aba='armas';sel=0;qtd=1;confirma=false;recado=FALAS_MERCADOR[Math.random()*FALAS_MERCADOR.length|0];ctx.ir('loja');pintar()}
 return{abrir,negocio,ofertas,posicao:p,usar:()=>{if(dist()>2.4)return false;abrir();return true},dica:()=>dist()<2.4?'<kbd>E</kbd> Negociar com o mercador':'',
  escolher(a,i=0,n=1){aba=a;sel=i;qtd=n;pintar()},atualizar(){if(dist()<14)g.rotation.y=Math.atan2(heroi.position.x-p.x,heroi.position.z-p.z)}}}
