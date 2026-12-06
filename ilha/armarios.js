'use strict';
// Armários dentro das casas: abrem com E. Em alguns há munição; na maioria só teias de aranha.
// Posição e conteúdo saem da semente do mundo (iguais para todos os jogadores); o que já foi aberto vai no save.
// fração do chão livre da casa que se alcança a partir da porta (mesma conta do teste): impede que um móvel isole um canto
function razaoAndavel(c,obstaculos){const obs=obstaculos.filter(b=>b.r<3&&!b.andar&&!c.portas.includes(b)&&Math.hypot(b.x-c.x,b.z-c.z)<(c.w+c.d)*c.s+4),S=.15,W=c.w/2,D=c.d/2,
  livre=(u,v)=>{const p=c.mundo(u,v);return!obs.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.r+.28)};
 const ini=[0,Math.round((D+.8)/S)],vis=new Set([ini.join()]),fila=[ini];let d=0,t=0;
 while(fila.length){const[i,k]=fila.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=k+b,u=x*S,v=y*S,q=x+','+y;if(vis.has(q)||v>D+1.2||v<-D+.2||Math.abs(u)>(v<D-.2?W-.2:1)||!livre(u,v))continue;vis.add(q);fila.push([x,y]);if(v<D-.3)d++}}
 for(let i=Math.ceil((-W+.2)/S);i*S<W-.2;i++)for(let k=Math.ceil((-D+.2)/S);k*S<D-.3;k++)if(livre(i*S,k*S))t++;return d/Math.max(1,t)}
function criarArmarios(ctx){const{scene,heroi,casas,obstaculos,J}=ctx,lista=[];
 const interior=new THREE.MeshStandardMaterial({color:0x2e1c12,flatShading:true,roughness:1}),madeira=new THREE.MeshStandardMaterial({color:0x4a3022,flatShading:true,roughness:1}),porta=new THREE.MeshStandardMaterial({color:0x5c3c2a,flatShading:true,roughness:1}),
  fundo=new THREE.MeshStandardMaterial({color:0x120c10,flatShading:true,roughness:1,side:THREE.BackSide}),teia=new THREE.MeshBasicMaterial({color:0xe8e8ee,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}),
  caixaM=new THREE.MeshStandardMaterial({color:0x6a5a2a,flatShading:true,roughness:.9}),laco=new THREE.MeshStandardMaterial({color:0xb08a38,flatShading:true,roughness:.6});
 const gCorpo=new THREE.BoxGeometry(.98,1.95,.52),gPorta=new THREE.BoxGeometry(.46,1.8,.05),gCx=new THREE.BoxGeometry(.34,.2,.22),gTeia=(()=>{const g=new THREE.BufferGeometry(),p=[];
  for(let i=0;i<6;i++){const a=i/6*Math.PI;p.push(-Math.cos(a)*.34,.9+Math.sin(a)*.5,0, Math.cos(a)*.34,.9-Math.sin(a)*.5,0, 0,0,0)}for(let k=0;k<3;k++){const r=.1+k*.1;for(let i=0;i<6;i++){const a=i/6*Math.PI*2,b=(i+1)/6*Math.PI*2;p.push(Math.cos(a)*r,.9+Math.sin(a)*r*1.4,0,Math.cos(b)*r,.9+Math.sin(b)*r*1.4,0,Math.cos(a)*r*1.02,.9+Math.sin(a)*r*1.4,.001)}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g})();
 const CICLO=['bala','virote','cartucho','bala'];let ciclo=0;
 const livre=(x,z,folga,andar)=>obstaculos.every(o=>o.off||o.parede||(o.andar!==undefined&&andar!==undefined&&o.andar!==andar)||Math.hypot(o.x-x,o.z-z)>(o.r||0)+folga);
 function montar(c,id,conteudo,u,v,giro){const p=c.mundo(u,v),g=new THREE.Group(),y=c.y+.07*c.s;g.position.set(p.x,y,p.z);g.rotation.y=c.ry+giro;g.scale.setScalar(c.s);scene.add(g);
  // caixa aberta na frente: fundo, laterais, tampo, base e prateleiras (dá para ver dentro quando as portas abrem)
  const P=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||madeira);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
  P(.98,1.95,.04,0,.975,-.24,interior);P(.04,1.95,.52,-.47,.975,0);P(.04,1.95,.52,.47,.975,0);P(.98,.05,.52,0,1.925,0);P(.9,.06,.5,0,.03,0,interior);P(.9,.1,.04,0,.08,.25);
  for(const y of[.55,1.0,1.45])P(.9,.03,.46,0,y,-.01,interior);
  const portas=[-1,1].map(s=>{const pv=new THREE.Group();pv.position.set(s*.47,0,.27);const m=new THREE.Mesh(gPorta,porta);m.position.set(-s*.235,.98,0);pv.add(m);const pux=new THREE.Mesh(new THREE.BoxGeometry(.03,.14,.03),laco);pux.position.set(-s*.4,.98,.04);pv.add(pux);g.add(pv);return pv});
  const web=new THREE.Mesh(gTeia,teia);web.position.set(0,0,.1);web.visible=false;g.add(web);
  let cx=null;if(conteudo!=='teia'){cx=new THREE.Mesh(gCx,caixaM);cx.position.set(.1,1.1,.1);cx.visible=false;g.add(cx);const l=new THREE.Mesh(new THREE.BoxGeometry(.36,.04,.06),laco);l.position.set(0,.1,.12);cx.add(l)}
  const ob={x:p.x,z:p.z,r:.62*c.s,baixo:true,movel:true,andar:0};obstaculos.push(ob);
  const f=c.mundo(u+Math.sin(giro)*1.15,v+Math.cos(giro)*1.15);
  const a={id,casa:c,g,portas,web,cx,conteudo,k:0,aberto:J.armarios&&J.armarios.includes(id),ponto:f,ob};if(a.aberto){a.k=1;a.antigo=true}lista.push(a);return a}
 // um armário por casa (dois nas grandes), encostado numa parede, com folga na frente
 casas.lista.forEach(c=>{if(c.andares>1&&false)return;const n=c.w*c.d>45?2:1,tent=[],w2=c.w/2,d2=c.d/2;
  for(let u=-w2+1.1;u<=w2-1.1;u+=.5)tent.push([u,-d2+.45,0]);for(let v=-d2+1.2;v<=d2-1.6;v+=.5){tent.push([w2-.45,v,-Math.PI/2]);tent.push([-w2+.45,v,Math.PI/2])}
  tent.sort(()=>Math.random()-.5);let feitos=0;
  for(const[u,v,gi]of tent){if(feitos>=n)break;const p=c.mundo(u,v),f=c.mundo(u+Math.sin(gi)*1.1,v+Math.cos(gi)*1.1);
   if(!livre(p.x,p.z,.55*c.s,0)||!livre(f.x,f.z,.5,0))continue;
   {obstaculos.push({x:p.x,z:p.z,r:.62*c.s,baixo:true,andar:0});const r=razaoAndavel(c,obstaculos);obstaculos.pop();if(r<.95)continue}   if(lista.some(a=>a.casa===c&&Math.hypot(a.g.position.x-p.x,a.g.position.z-p.z)<2.4))continue;
   const id=c.id*4+feitos,conteudo=Math.random()<.36?CICLO[ciclo++%4]:'teia';montar(c,id,conteudo,u,v,gi);feitos++}});
 const perto=()=>{let m=null,md=1.7;for(const a of lista){const d=Math.hypot(a.ponto.x-heroi.position.x,a.ponto.z-heroi.position.z);if(d<md&&Math.abs(heroi.position.y-a.g.position.y)<2.2){md=d;m=a}}return m};
 const dica=()=>{const a=perto();return a&&!a.aberto?'<kbd>E</kbd> Abrir o armário':''};
 function usar(){const a=perto();if(!a||a.aberto)return false;a.aberto=true;(J.armarios||(J.armarios=[])).push(a.id);som.tocar('abrir',.6);
  if(a.conteudo==='teia'){ctx.aviso('Só teias de aranha',2.5)}
  else{const q=a.conteudo==='bala'?6:a.conteudo==='cartucho'?4:6,nome=a.conteudo==='bala'?'balas':a.conteudo==='cartucho'?'cartuchos':'virotes';ctx.municao(a.conteudo,q);ctx.coleta(q+'× '+nome,'#e8c070');a.cx.visible=true}
  ctx.salvar();return true}
 function atualizar(dt){const hp=heroi.position;for(const a of lista){const d=Math.hypot(a.g.position.x-hp.x,a.g.position.z-hp.z),v=d<40;a.g.visible=v;if(!v)continue;
   a.k+=((a.aberto?1:0)-a.k)*Math.min(1,dt*6);a.portas[0].rotation.y=a.k*1.9;a.portas[1].rotation.y=-a.k*1.9;a.web.visible=a.conteudo==='teia'&&a.aberto&&a.k>.3;if(a.cx)a.cx.visible=a.aberto&&a.k>.3&&a.k<.85&&!a.antigo}}
 return{usar,dica,atualizar,lista,get abertos(){return J.armarios||[]}}}
