'use strict';
// Fotografa o mundo montado, com luz clara e corte por altura (planta das casas, vista dos locais).
// No console do jogo: await fetch('../testes/foto.js').then(r=>r.text()).then(eval); fotos([{nome,x,z,r,alto,corte,giro}])
window.fotos=(()=>{let tela,ren;
 return function(lista,cols){const cena=jogo.heroi.parent,W=innerWidth,H=innerHeight;cols=cols||Math.ceil(Math.sqrt(lista.length*1.5));const lin=Math.ceil(lista.length/cols),cw=W/cols,ch=H/lin;
  if(!tela){tela=document.createElement('div');tela.id='fotos';tela.style.cssText='position:fixed;inset:0;z-index:99999;background:#000';document.body.appendChild(tela);ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});tela.appendChild(ren.domElement)}
  ren.setSize(W,H);ren.setScissorTest(true);for(const e of[...tela.querySelectorAll('b')])e.remove();
  const nevoa=cena.fog,fundo=cena.background;cena.fog=null;cena.background=new THREE.Color(0x30343e);
  const l1=new THREE.HemisphereLight(0xffffff,0x6a5a4a,.9),l2=new THREE.DirectionalLight(0xfff0dd,.55);l2.position.set(3,8,4);cena.add(l1,l2);
  const mexidos=[];cena.traverse(o=>{if(o.isMesh&&!o.visible){mexidos.push(o);o.visible=true}});for(const o of cena.children)if(o.isGroup&&!o.visible){mexidos.push(o);o.visible=true}
  lista.forEach((f,i)=>{const x=(i%cols)*cw,y=H-(Math.floor(i/cols)+1)*ch;ren.setViewport(x,y,cw,ch);ren.setScissor(x,y,cw-2,ch-2);
   const chao=f.y==null?altura(f.x,f.z):f.y,r=f.r||8,a=f.giro==null?.5:f.giro,al=f.alto==null?.7:f.alto,cam=new THREE.PerspectiveCamera(32,cw/ch,.5,900),d=r*3.3;
   cam.position.set(f.x+Math.sin(a)*Math.cos(al)*d,chao+1+Math.sin(al)*d,f.z+Math.cos(a)*Math.cos(al)*d);cam.lookAt(f.x,chao+(f.mira==null?1:f.mira),f.z);
   ren.clippingPlanes=f.corte?[new THREE.Plane(new THREE.Vector3(0,-1,0),chao+f.corte)]:[];ren.render(cena,cam);
   const t=document.createElement('b');t.textContent=f.nome;t.style.cssText='position:absolute;color:#fff;font:12px monospace;text-shadow:0 0 3px #000;left:'+(x+4)+'px;top:'+(Math.floor(i/cols)*ch+4)+'px';tela.appendChild(t)});
  cena.remove(l1,l2);cena.fog=nevoa;cena.background=fundo;for(const o of mexidos)o.visible=false;return lista.length}})();
