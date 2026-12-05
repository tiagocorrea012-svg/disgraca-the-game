'use strict';
// Empacota os arquivos de recursos/ em ilha/recursos.js (dados embutidos), para o jogo abrir direto do arquivo.
// Uso: node ferramentas/converter.js
const fs=require('fs'),path=require('path'),raiz=path.join(__dirname,'..'),rec=path.join(raiz,'recursos');
const url=f=>'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64');
const saida={tex:{},mod:{}};
for(const n of['forest_ground_04','brown_mud_leaves_01','weathered_planks','rock_wall_08'])
 saida.tex[n]={diff:url(path.join(rec,'texturas',n+'_diff.jpg')),nor:url(path.join(rec,'texturas',n+'_nor.jpg'))};

const TIPO={5121:[Uint8Array,1],5123:[Uint16Array,2],5125:[Uint32Array,4],5126:[Float32Array,4]},ITENS={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
function ler(g,bins,i){const a=g.accessors[i],v=g.bufferViews[a.bufferView],[T,b]=TIPO[a.componentType],n=ITENS[a.type],buf=bins[v.buffer],passo=v.byteStride||n*b,ini=(v.byteOffset||0)+(a.byteOffset||0),r=new Array(a.count*n);
 for(let k=0;k<a.count;k++){const c=new T(new Uint8Array(buf.subarray(ini+k*passo,ini+k*passo+n*b)).buffer);for(let j=0;j<n;j++)r[k*n+j]=c[j]}return r}
function matriz(no){if(no.matrix)return no.matrix;const t=no.translation||[0,0,0],[x,y,z,w]=no.rotation||[0,0,0,1],s=no.scale||[1,1,1];
 return[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1]}
const vezes=(a,b)=>{const r=new Array(16).fill(0);for(let c=0;c<4;c++)for(let l=0;l<4;l++)for(let k=0;k<4;k++)r[c*4+l]+=a[k*4+l]*b[c*4+k];return r};
// reduz os triângulos juntando vértices vizinhos numa grade (separando também por textura, para não borrar)
function reduzir(P,U,I,alvo){if(I.length/3<=alvo)return{P,U,I};let min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){min[i%3]=Math.min(min[i%3],P[i]);max[i%3]=Math.max(max[i%3],P[i])}
 const maior=Math.max(max[0]-min[0],max[1]-min[1],max[2]-min[2]);let res;
 for(let div=96;div>=6;div=Math.floor(div*.86)){const mapa=new Map(),p=[],u=[],n=[],de=[];
  for(let v=0;v<P.length/3;v++){const k=[0,1,2].map(j=>Math.round((P[v*3+j]-min[j])/maior*div)).join()+','+Math.round(U[v*2]*14)+','+Math.round(U[v*2+1]*14);let q=mapa.get(k);if(q===undefined){q=n.length;mapa.set(k,q);n.push(0);p.push(0,0,0);u.push(U[v*2],U[v*2+1])}n[q]++;for(let j=0;j<3;j++)p[q*3+j]+=P[v*3+j];de[v]=q}
  for(let q=0;q<n.length;q++)for(let j=0;j<3;j++)p[q*3+j]/=n[q];const t=[];for(let i=0;i<I.length;i+=3){const a=de[I[i]],b=de[I[i+1]],c=de[I[i+2]];if(a!==b&&b!==c&&a!==c)t.push(a,b,c)}
  res={P:p,U:u,I:t};if(t.length/3<=alvo&&n.length<65536)break}return res}
const b64=a=>Buffer.from(a.buffer).toString('base64');
for(const[nome,alvo]of[['dead_tree_trunk',2600],['tree_stump_01',1800],['Barrel_01',1200],['rock_moss_set_01',900]]){
 const dir=path.join(rec,'modelos',nome),g=JSON.parse(fs.readFileSync(path.join(dir,nome+'.gltf'),'utf8')),bins=g.buffers.map(b=>fs.readFileSync(path.join(dir,decodeURIComponent(b.uri)))),pecas=[];
 const img=t=>t===undefined?null:url(path.join(dir,decodeURIComponent(g.images[g.textures[t.index].source].uri)));const mats=[];
 const andar=(i,pai)=>{const no=g.nodes[i],m=vezes(pai,matriz(no));if(no.mesh!==undefined)for(const pr of g.meshes[no.mesh].primitives){const P=ler(g,bins,pr.attributes.POSITION),U=pr.attributes.TEXCOORD_0!==undefined?ler(g,bins,pr.attributes.TEXCOORD_0):new Array(P.length/3*2).fill(0),I=pr.indices!==undefined?ler(g,bins,pr.indices):[...Array(P.length/3).keys()];
   for(let k=0;k<P.length;k+=3){const[x,y,z]=[P[k],P[k+1],P[k+2]];for(let j=0;j<3;j++)P[k+j]=m[j]*x+m[4+j]*y+m[8+j]*z+m[12+j]}
   const r=reduzir(P,U,I,alvo),mi=pr.material||0;if(!mats[mi]){const mt=g.materials[mi]||{},pbr=mt.pbrMetallicRoughness||{};mats[mi]={diff:img(pbr.baseColorTexture),nor:img(mt.normalTexture)}}
   pecas.push({m:mi,p:b64(new Float32Array(r.P)),u:b64(new Float32Array(r.U)),i:b64(new Uint16Array(r.I))});console.log(nome,I.length/3|0,'->',r.I.length/3|0)}
  for(const f of no.children||[])andar(f,m)};
 const id=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(const i of g.scenes[g.scene||0].nodes)andar(i,id);saida.mod[nome]={mats,pecas}}
fs.writeFileSync(path.join(raiz,'ilha','recursos.js'),"'use strict';\n// gerado por ferramentas/converter.js · arquivos do Poly Haven (polyhaven.com), licença CC0\nconst RECURSOS="+JSON.stringify(saida)+';\n');
console.log('recursos.js',(fs.statSync(path.join(raiz,'ilha','recursos.js')).size/1048576).toFixed(1),'MB')
