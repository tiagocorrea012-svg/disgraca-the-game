'use strict';
// Vitrine de revisão de modelos: desenha vários lado a lado, com luz clara, para conferir forma e acabamento.
// No console do jogo: await fetch('../testes/vitrine.js').then(r=>r.text()).then(eval); vitrine('armas')
window.vitrine=(()=>{
 const G3=()=>new THREE.Group(),fazer=(fn,...a)=>()=>{const g=G3();fn(g,...a);return g};
 const grupos={
  armas:()=>{const nomes=Object.keys(sobrevivente().userData.armas);return nomes.map(k=>[k,()=>{const r=sobrevivente(),a=r.userData.armas[k],g=G3();a.visible=true;a.position.set(0,0,0);g.add(a);return g}])},
  herois:()=>['sobrevivente','zumbi','esqueleto','fantasma','vampiro','lobisomem','mumia','bruxa'].map(n=>[n,()=>window.eval(n)()]),
  monstros:()=>['demonio','aranha','palhaco','enfermeira','lenhador','carrasco','remendado','chorona'].map(n=>[n,()=>window.eval(n)()]),
  natureza:()=>[['arvoreSeca',fazer(arvoreSeca)],['arvoreOutono',fazer(arvoreOutono)],['pinheiro',fazer(pinheiro)],['tronco',fazer(tronco)],['cogumelos',fazer(cogumelos)],['aboboras',fazer(aboboras)],['ossada',fazer(ossada)],['lenha',fazer(lenha)],['teia',fazer(teia,0,1,0,1)],['matFeno',()=>matFeno()]],
  objetos:()=>[['barril',fazer(barril)],['caixote',fazer(caixote,0,.4,0,.8)],['palete',fazer(palete)],['fardo',fazer(fardo,0,0,0,0)],['bau',()=>{const g=G3();const r=bauModelo(g,false);return g}],['bauMaldito',()=>{const g=G3();bauModelo(g,true);return g}],['caldeirao',fazer(caldeirao,0,0)],['gaiola',fazer(gaiola,0,0)],['lapide',fazer(lapide,0,0,.1)],['cova',fazer(cova,0,0,.5)],['cruz',fazer(cruz,0,1,0)],['barraca',fazer(barraca)]],
  lugares:()=>[['capelinha',fazer(capelinha)],['tocha',fazer(tocha)],['espantalho',fazer(espantalho)],['costela',fazer(costela)],['arco',fazer(arco)],['coluna',fazer(coluna,3)],['torre',fazer(torre)],['mercador',fazer(modeloMercador)],['poste',()=>{const g=G3();poste(g,g,0,0,0);return g}]]
 };
 let tela,ren;
 return function(qual,opt={}){const lista=typeof qual==='string'?grupos[qual]():qual,cols=opt.cols||Math.ceil(Math.sqrt(lista.length*1.6)),lin=Math.ceil(lista.length/cols),W=innerWidth,H=innerHeight,cw=W/cols,ch=H/lin;
  if(!tela){tela=document.createElement('div');tela.style.cssText='position:fixed;inset:0;z-index:99999;background:#59606a';document.body.appendChild(tela);ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});tela.appendChild(ren.domElement)}
  tela.style.display='';ren.setSize(W,H);ren.setScissorTest(true);ren.setClearColor(0x59606a);for(const e of[...tela.querySelectorAll('b')])e.remove();
  const erros=[];lista.forEach(([nome,f],i)=>{const x=(i%cols)*cw,y=H-(Math.floor(i/cols)+1)*ch;ren.setViewport(x,y,cw,ch);ren.setScissor(x,y,cw-2,ch-2);
   const cena=new THREE.Scene();cena.add(new THREE.HemisphereLight(0xdfe8ff,0x5a4a3a,.85));const sol=new THREE.DirectionalLight(0xfff0dd,.8);sol.position.set(3,6,5);cena.add(sol);
   try{const o=f();cena.add(o);o.updateMatrixWorld(true);const b=new THREE.Box3();o.traverseVisible(m=>{if(m.isMesh){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))}});
    const c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),r=Math.max(.2,s.length()/2),cam=new THREE.PerspectiveCamera(30,cw/ch,.01,500),d=r/Math.sin(15*Math.PI/180)/Math.min(1,cw/ch)*(opt.zoom||.92),a=opt.giro==null?.6:opt.giro;
    cam.position.set(c.x+Math.sin(a)*d,c.y+d*(opt.alto==null?.28:opt.alto),c.z+Math.cos(a)*d);cam.lookAt(c);ren.render(cena,cam);
    const t=document.createElement('b');t.textContent=nome+' '+s.x.toFixed(1)+'×'+s.y.toFixed(1)+'×'+s.z.toFixed(1);t.style.cssText='position:absolute;color:#fff;font:12px monospace;text-shadow:0 0 3px #000;left:'+(x+4)+'px;top:'+(Math.floor(i/cols)*ch+4)+'px';tela.appendChild(t)}catch(e){erros.push(nome+': '+e.message)}});
  return{n:lista.length,erros}};
})();
