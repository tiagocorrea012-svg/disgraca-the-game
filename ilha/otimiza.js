'use strict';
// Desempenho: níveis de qualidade e junção das peças dos personagens.
const QUALIDADES={
 baixa:{nome:'Baixa',escala:.65,dpr:1,brilho:false,borrao:false,sombra:false,foco:false,nuvens:55,grama:.35,vista:23,chunk:30,fisica:9,luzes:1},
 media:{nome:'Média',escala:1,dpr:1,brilho:true,borrao:false,sombra:true,foco:false,nuvens:100,grama:.6,vista:27,chunk:35,fisica:13,luzes:2},
 alta:{nome:'Alta',escala:1,dpr:1.5,dmin:1.25,brilho:true,borrao:true,sombra:true,foco:true,nuvens:170,grama:1,vista:32,chunk:42,fisica:20,luzes:3}};

// peças que a animação mexe sozinha não podem ser juntadas
function pecasVivas(raiz){const m=[];raiz.traverse(o=>{if(o.isMesh)m.push(o)});const tick=raiz.userData.tick;if(!tick)return new Set();
 const foto=()=>m.map(o=>[...o.position.toArray(),o.rotation.x,o.rotation.y,o.rotation.z,...o.scale.toArray(),+o.visible].map(v=>(+v).toFixed(5)).join());
 const vivas=new Set();tick(.13);const a=foto();for(const t of[.9,2.37,5.1,11.7]){tick(t);foto().forEach((s,i)=>{if(s!==a[i])vivas.add(m[i])})}tick(0);return vivas}

const _pintados=new Map(),podePintar=m=>m.isMeshStandardMaterial&&!m.transparent&&!m.alphaTest&&!m.vertexColors&&m.emissive.getHex()===0;
// um material único por combinação de textura e acabamento; a cor passa para os vértices
function pintado(m){const k=[m.map?m.map.uuid:'',m.roughness,m.metalness,m.side,m.flatShading,m.polygonOffset].join();let r=_pintados.get(k);if(!r){r=m.clone();r.color.setHex(0xffffff);r.vertexColors=true;_pintados.set(k,r)}return r}
function juntarGeometrias(itens){let n=0;const gs=itens.map(([m,matriz,cor])=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();if(matriz)g.applyMatrix4(matriz);n+=g.attributes.position.count;return[g,cor]});
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),cores=itens[0][2]?new Float32Array(n*3):null;let i=0;
 for(const[g,cor]of gs){const c=g.attributes.position.count;pos.set(g.attributes.position.array,i*3);if(g.attributes.normal)nor.set(g.attributes.normal.array,i*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,i*2);if(cores)for(let k=i;k<i+c;k++){cores[k*3]=cor.r;cores[k*3+1]=cor.g;cores[k*3+2]=cor.b}i+=c;g.dispose()}
 const s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.BufferAttribute(pos,3));s.setAttribute('normal',new THREE.BufferAttribute(nor,3));s.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(cores)s.setAttribute('color',new THREE.BufferAttribute(cores,3));s.computeBoundingSphere();return s}

// junta as peças paradas de cada articulação: de ~150 desenhos por personagem para poucas dezenas
function enxugar(b){const vivas=pecasVivas(b.raiz),chama=b.raiz.userData.lampiao&&b.raiz.userData.lampiao.chama,pais=new Map();
 b.raiz.traverse(m=>{if(!m.isMesh||m===chama||vivas.has(m)||m.children.length||!m.visible||Array.isArray(m.material)||m.userData.arma||m===b.arma||m===b.balao||m===b.ferrao||m===b.serra||(b.patas||[]).includes(m))return;
  m.updateMatrix();if(m.matrix.determinant()<=0)return;const mat=m.material,k=(podePintar(mat)?pintado(mat).uuid:mat.uuid)+m.castShadow+m.renderOrder;let g=pais.get(m.parent);if(!g)pais.set(m.parent,g=new Map());(g.get(k)||g.set(k,[]).get(k)).push(m)});
 const troca=new Map();
 for(const[pai,grupos]of pais)for(const l of grupos.values()){if(l.length<2)continue;const pinta=podePintar(l[0].material);
  const novo=new THREE.Mesh(juntarGeometrias(l.map(m=>[m,m.matrix,pinta?m.material.color:null])),pinta?pintado(l[0].material):l[0].material);novo.castShadow=l[0].castShadow;novo.receiveShadow=l[0].receiveShadow;novo.renderOrder=l[0].renderOrder;pai.add(novo);
  for(const m of l){troca.set(m,novo);pai.remove(m);m.geometry.dispose()}}
 // a física dos braços continua medindo os mesmos pontos
 if(b.bracos)for(const l of b.bracos.lados)for(const q of l.pts){const novo=troca.get(q[0]);if(novo){q[1].applyMatrix4(q[0].matrix);q[0]=novo}}
 return b}
// quem não está à vista não gasta processador atualizando as articulações
function poupar(obj){const f=obj.updateMatrixWorld;obj.updateMatrixWorld=function(x){if(this.visible)f.call(this,x)}}

// automático: mede os quadros e baixa a resolução (e depois o nível) quando o PC não acompanha
function controleQualidade(aplicar){let escolha=guardar.ler('disgraca.qualidade','auto'),nivel=escolha==='auto'?'media':escolha,fator=1,soma=0,n=0,folga=0,fps=60,espera=3;
 const vai=()=>aplicar(QUALIDADES[nivel],fator);
 return{vai,get escolha(){return escolha},get nivel(){return nivel},get fps(){return Math.round(fps)},get fator(){return fator},
  definir(v){escolha=QUALIDADES[v]?v:'auto';guardar.gravar('disgraca.qualidade',escolha);nivel=escolha==='auto'?'media':escolha;fator=1;espera=2;soma=n=folga=0;vai()},
  medir(real){if(real>.5||document.hidden)return;soma+=real;n++;if(soma<1.5)return;fps=n/soma;soma=n=0;if(escolha!=='auto')return;if(espera>0){espera-=1.5;return}
   if(fps<48){folga=0;if(fator>.72)fator=Math.max(.7,fator-.15);else if(nivel==='alta'){nivel='media';fator=1}else if(nivel==='media'){nivel='baixa';fator=1}else if(fator>.5)fator=Math.max(.5,fator-.1);else return;espera=1.5;vai()}
   else if(fps>57&&fator<1){if(++folga>5){folga=0;fator=Math.min(1,fator+.1);espera=1.5;vai()}}else folga=0}}}
