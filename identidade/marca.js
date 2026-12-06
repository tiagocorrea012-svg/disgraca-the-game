'use strict';
// Marca do jogo: "Horror Story". Logo e floresta da tela inicial desenhados em código.
(()=>{
 const NOME='Horror Story',SUB='THE GAME';
 window.MARCA={nome:NOME};
 document.title=document.title.replace(/Disgra[çc]a(?: The Game)?/,NOME);
 let semente=7;const R=(a=0,b=1)=>{semente=(semente*16807)%2147483647;return a+(b-a)*semente/2147483647};
 const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
 // galho que afina e se bifurca
 function galho(x,y,px,ang,comp,larg,nivel){let a=ang;x.beginPath();let cx=px[0],cy=px[1];const passos=6;for(let i=0;i<passos;i++){a+=R(-.34,.34);const nx=cx+Math.cos(a)*comp/passos,ny=cy+Math.sin(a)*comp/passos;
   x.lineWidth=Math.max(.6,larg*(1-i/passos*.85));x.beginPath();x.moveTo(cx,cy);x.lineTo(nx,ny);x.stroke();if(nivel>0&&i>0&&i<5&&R()<.6)galho(x,y,[nx,ny],a+(R()<.5?-1:1)*R(.5,1.1),comp*R(.28,.5),larg*(1-i/passos)*.7,nivel-1);cx=nx;cy=ny}}
 function simbolo(x,cx,y,s){x.save();x.translate(cx,y);x.scale(s,s);x.strokeStyle='#e8ecf8';x.fillStyle='#e8ecf8';x.lineCap='round';
  x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(0,128);x.stroke();x.beginPath();x.moveTo(0,-14);x.lineTo(10,4);x.lineTo(0,16);x.lineTo(-10,4);x.closePath();x.fill();
  x.lineWidth=3.4;x.beginPath();x.moveTo(2,34);x.bezierCurveTo(34,38,28,62,0,66);x.bezierCurveTo(-28,72,-26,92,0,94);x.bezierCurveTo(18,98,16,112,0,114);x.bezierCurveTo(-8,118,-6,124,2,124);x.stroke();
  for(const d of[-1,1]){x.lineWidth=3;x.beginPath();x.moveTo(0,30);x.quadraticCurveTo(d*34,30,d*74,2);x.stroke();galho(x,0,[d*28,24],d>0?-.15:3.29,40,2.4,1);galho(x,0,[d*52,15],d>0?-1:4.14,24,1.8,0)}x.restore()}
 function logo(){const W=1500,H=620,[c,x]=tela(W,H),[t,y]=tela(W,H);semente=11;
  const palavra=NOME.toUpperCase(),grande=i=>i===0||palavra[i-1]===' '&&palavra.slice(i).length>2||i===palavra.length-1;
  let base=196;const fonte=g=>'800 '+Math.round(base*(g?1.3:1))+'px Cinzel, "Times New Roman", serif';
  const medir=()=>[...palavra].reduce((s,l,i)=>{y.font=fonte(grande(i));return s+y.measureText(l).width*.93},0);
  let larg=medir();if(larg>1280){base*=1280/larg;larg=medir()}
  const linha=270;let px=(W-larg)/2;y.textBaseline='alphabetic';
  const gr=y.createLinearGradient(0,60,0,300);gr.addColorStop(0,'#f6f7ff');gr.addColorStop(.55,'#cfd5e8');gr.addColorStop(1,'#8f9cc0');y.fillStyle=gr;
  [...palavra].forEach((l,i)=>{const g=grande(i);y.font=fonte(g);y.fillText(l,px,linha+(g?14:0));px+=y.measureText(l).width*.93});
  // espinhos saindo do contorno das letras
  const d=y.getImageData(0,0,W,H).data,a=(i,j)=>i<0||j<0||i>=W||j>=H?0:d[(j*W+i)*4+3],borda=[];
  for(let j=2;j<H-2;j+=3)for(let i=2;i<W-2;i+=3)if(a(i,j)>140&&(a(i+3,j)<60||a(i-3,j)<60||a(i,j+3)<60||a(i,j-3)<60))borda.push([i,j]);
  const espinhos=Math.min(230,borda.length);y.fillStyle='#d9def0';
  for(let n=0;n<espinhos;n++){const[i,j]=borda[R(0,borda.length)|0];let nx=0,ny=0;for(let u=-6;u<=6;u+=3)for(let v=-6;v<=6;v+=3)if(a(i+u,j+v)<60){nx+=u;ny+=v}const m=Math.hypot(nx,ny);if(!m)continue;nx/=m;ny/=m;
   const L=R()<.1?R(26,46):R(6,18),w=R(1.8,3.6),tor=R(-.5,.5),mx=i+nx*L*.55-ny*L*tor*.4,my=j+ny*L*.55+nx*L*tor*.4;
   y.beginPath();y.moveTo(i-ny*w,j+nx*w);y.quadraticCurveTo(mx,my,i+nx*L-ny*L*tor,j+ny*L+nx*L*tor);y.quadraticCurveTo(mx,my,i+ny*w,j-nx*w);y.closePath();y.fill()}
  // rachaduras dentro das letras
  y.globalCompositeOperation='source-atop';y.strokeStyle='rgba(24,20,52,.75)';
  for(let n=0;n<150;n++){let[i,j]=borda[R(0,borda.length)|0],ang=R(0,6.28);y.lineWidth=R(.8,2.2);y.beginPath();y.moveTo(i,j);for(let k=0;k<4;k++){ang+=R(-.9,.9);i+=Math.cos(ang)*R(4,12);j+=Math.sin(ang)*R(4,12);y.lineTo(i,j)}y.stroke()}
  y.globalCompositeOperation='source-over';
  // raízes que descem das pontas e galhos finos nos cantos
  const esq=(W-larg)/2,dir=(W+larg)/2;y.strokeStyle='#b9c6e8';y.lineCap='round';
  galho(y,0,[esq+34,linha-6],2.2,190,11,2);galho(y,0,[dir-34,linha-6],.94,190,11,2);galho(y,0,[esq+44,linha+8],.55,210,9,2);galho(y,0,[dir-44,linha+8],2.59,210,9,2);
  galho(y,0,[esq+16,112],3.6,120,6,1);galho(y,0,[dir-16,112],-.46,120,6,1);
  x.shadowColor='rgba(150,130,255,.75)';x.shadowBlur=16;x.drawImage(t,0,0);x.shadowBlur=3;x.shadowColor='rgba(0,0,0,.8)';x.drawImage(t,0,0);
  // subtítulo e símbolo
  x.shadowColor='rgba(150,130,255,.8)';x.shadowBlur=10;x.fillStyle='#e8ecf8';x.font='500 46px Cinzel, "Times New Roman", serif';x.textAlign='left';
  const letras=[...SUB],esp=19,ws=letras.reduce((s,l)=>s+x.measureText(l).width+esp,-esp);let sx=(W-ws)/2;const sy=392;for(const l of letras){x.fillText(l,sx,sy);sx+=x.measureText(l).width+esp}
  for(const s of[-1,1]){const ix=W/2+s*(ws/2+34);const g=x.createLinearGradient(ix,0,ix+s*190,0);g.addColorStop(0,'#e8ecf8');g.addColorStop(1,'rgba(232,236,248,0)');x.fillStyle=g;x.fillRect(Math.min(ix,ix+s*190),sy-17,190,3)}
  simbolo(x,W/2,442,1.2);return c.toDataURL('image/png')}
 // floresta morta com névoa e círculo de runas, atrás do menu
 function floresta(){const W=1600,H=900,[c,x]=tela(W,H);semente=23;x.lineCap='round';
  const camada=(n,cor,l0,l1,centro)=>{x.strokeStyle=cor;for(let i=0;i<n;i++){const lado=i%2?1:-1,px=W/2+lado*R(centro,W/2+40),w=R(l0,l1);galho(x,0,[px,H*R(.8,.94)],-1.5708+R(-.06,.06),H*R(.85,1.15),w,2)}};
  camada(26,'rgba(30,20,62,.55)',8,18,250);
  const nevoa=(n,a)=>{for(let i=0;i<n;i++){const px=R(0,W),py=R(H*.42,H*.8),r=R(120,300),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(96,104,170,'+a+')');g.addColorStop(1,'rgba(96,104,170,0)');x.save();x.translate(px,py);x.scale(1,.34);x.translate(-px,-py);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.restore()}};
  nevoa(26,.13);camada(14,'rgba(10,6,24,.94)',20,40,430);nevoa(14,.1);
  x.strokeStyle='rgba(168,120,255,.3)';x.lineWidth=2;for(const r of[300,368]){x.beginPath();x.arc(W/2,H*.56,r,0,7);x.stroke()}
  for(let i=0;i<14;i++){const a=i/14*6.283+.2,px=W/2+Math.cos(a)*334,py=H*.56+Math.sin(a)*334;x.save();x.translate(px,py);x.rotate(a+1.5708);x.beginPath();x.moveTo(0,-13);x.lineTo(0,13);for(let k=0;k<2;k++){const yy=R(-12,6);x.moveTo(0,yy);x.lineTo((R()<.5?-1:1)*R(7,11),yy+R(-8,8))}x.stroke();x.restore()}
  const chao=x.createLinearGradient(0,H*.7,0,H);chao.addColorStop(0,'rgba(8,4,20,0)');chao.addColorStop(1,'rgba(6,3,16,.96)');x.fillStyle=chao;x.fillRect(0,H*.7,W,H*.3);
  return c.toDataURL('image/png')}
 let url='';
 function aplicar(){url=logo();for(const i of document.querySelectorAll('img[src$="logo.svg"],img[data-logo]')){i.setAttribute('data-logo','');i.src=url;i.alt=NOME}}
 function iniciar(){aplicar();const t=document.getElementById('titulo');if(t){const f=document.createElement('div');f.id='floresta';f.style.backgroundImage='url('+floresta()+')';t.insertBefore(f,t.firstChild)}
  if(document.fonts&&document.fonts.load)document.fonts.load('800 100px Cinzel').then(()=>document.fonts.load('500 40px Cinzel')).then(aplicar).catch(()=>{})}
 document.readyState==='loading'?addEventListener('DOMContentLoaded',iniciar):iniciar();
})();
