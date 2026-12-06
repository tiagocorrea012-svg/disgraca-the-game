'use strict';
// Verificação sem navegador:  node testes/verificar.js
// Sintaxe de todos os scripts, arquivos citados nas páginas e o servidor local diante de pedidos malformados.
const fs=require('fs'),path=require('path'),vm=require('vm'),net=require('net'),{spawn}=require('child_process');
const raiz=path.join(__dirname,'..');let falhas=0;
const diz=(ok,t)=>{if(!ok)falhas++;console.log((ok?'  ok    ':'  FALHA ')+t)};

console.log('sintaxe');
const js=[...['ilha','modelos','testes','ferramentas'].flatMap(p=>fs.readdirSync(path.join(raiz,p)).filter(f=>f.endsWith('.js')).map(f=>p+'/'+f)),'estudio.js','servidor.js'];
let ruins=0;for(const f of js)try{new vm.Script(fs.readFileSync(path.join(raiz,f),'utf8'),{filename:f})}catch(e){ruins++;diz(false,f+': '+e.message)}
diz(!ruins,js.length+' arquivos');

console.log('páginas');
for(const pagina of['ilha/index.html','estudio.html','modelos/index.html']){const html=fs.readFileSync(path.join(raiz,pagina),'utf8');
 const refs=[...html.matchAll(/(?:src|href)="([^"#?]+\.(?:js|css|svg))"/g)].map(m=>m[1]).filter(r=>!r.startsWith('http'));
 const faltam=refs.filter(r=>!fs.existsSync(path.join(raiz,path.dirname(pagina),r)));diz(!faltam.length,pagina+': '+refs.length+' arquivos locais'+(faltam.length?' · faltam '+faltam.join(', '):''));
 const sem=[...html.matchAll(/<script src="https:[^>]*>/g)].map(m=>m[0]).filter(t=>!t.includes('integrity='));diz(!sem.length,pagina+': scripts externos com integridade')}
const usados=[...fs.readFileSync(path.join(raiz,'ilha/index.html'),'utf8').matchAll(/<script src="([\w]+\.js)"/g)].map(m=>m[1]);
const soltos=fs.readdirSync(path.join(raiz,'ilha')).filter(f=>f.endsWith('.js')&&!usados.includes(f));diz(!soltos.length,'nenhum script da ilha fora da página'+(soltos.length?': '+soltos.join(', '):''));

console.log('servidor local');
const PORTA=8000+(process.pid%1000);
const pedir=(linha,extra='')=>new Promise(r=>{let s='';const c=net.connect(PORTA,'127.0.0.1',()=>c.write(linha+'\r\nHost: x\r\n'+extra+'Connection: close\r\n\r\n'));c.on('data',d=>s+=d);c.on('error',()=>r(''));c.on('close',()=>r(s.split('\r\n')[0]));setTimeout(()=>c.destroy(),1500)});
(async()=>{const p=spawn(process.execPath,['servidor.js'],{cwd:raiz,env:{...process.env,ENDERECO:'127.0.0.1',SEM_NAVEGADOR:'1',PORTA:String(PORTA)}});
 await new Promise(r=>{p.stdout.once('data',r);p.once('exit',r)});
 const casos=[['jogo é entregue','GET /ilha/index.html HTTP/1.1',' 200'],['byte nulo no caminho','GET /ilha/%00.js HTTP/1.1',' 400'],['endereço inválido','GET // HTTP/1.1',' 400'],
  ['codificação inválida','GET /ilha/%E0%A4%A.js HTTP/1.1',' 404'],['fora das pastas públicas','GET /ilha/..%2fservidor.js HTTP/1.1',' 404'],['banco não é público','GET /ferramentas/banco.sql HTTP/1.1',' 404']];
 for(const[nome,linha,quer]of casos){const r=await pedir(linha);diz(r.includes(quer)&&p.exitCode===null,nome+' → '+(r||'sem resposta'))}
 await pedir('GET // HTTP/1.1','Upgrade: websocket\r\nConnection: Upgrade\r\n');await new Promise(r=>setTimeout(r,300));diz(p.exitCode===null,'pedido de websocket inválido não derruba o servidor');
 p.kill();console.log(falhas?'\n'+falhas+' falha(s)':'\ntudo certo');process.exitCode=falhas?1:0})();
