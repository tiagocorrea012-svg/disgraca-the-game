'use strict';
// Servidor do modo online: roda no seu PC, entrega o jogo e repassa as mensagens entre os jogadores. Sem dependências.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),zlib=require('zlib'),crypto=require('crypto'),{exec}=require('child_process');
const PORTA=+process.env.PORTA||8080,ENDERECO=process.env.ENDERECO||'0.0.0.0',MAX=4;
const CODIGO=crypto.randomBytes(3).toString('hex').toUpperCase(),SEMENTE=crypto.randomInt(1,2**31);
const PASTAS=['ilha','identidade','modelos'],TIPOS={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'},cache=new Map();
const local=s=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(s.remoteAddress);
const endereco=req=>{try{return new URL(req.url,'http://x')}catch(e){return null}};
const srv=http.createServer((req,res)=>{const u=endereco(req);if(!u){res.writeHead(400);return res.end()}
 if(u.pathname==='/'){res.writeHead(302,{Location:'/ilha/index.html'+u.search});return res.end()}
 if(u.pathname==='/ilha/semente.js'){res.writeHead(200,{'Content-Type':TIPOS['.js'],'Cache-Control':'no-store'});return res.end('window.SEMENTE='+SEMENTE+';')}
 let p;try{p=decodeURIComponent(u.pathname)}catch(e){p=''}
 if(p.includes('\0')){res.writeHead(400);return res.end()}
 const arq=path.join(__dirname,path.normalize(p)),rel=path.relative(__dirname,arq).split(path.sep),tipo=TIPOS[path.extname(arq)];
 if(!PASTAS.includes(rel[0])||!tipo){res.writeHead(404);return res.end()}
 fs.stat(arq,(e,st)=>{if(e||!st.isFile()){res.writeHead(404);return res.end()}
  const k=arq+st.mtimeMs;let z=cache.get(k);if(!z)cache.set(k,z=zlib.gzipSync(fs.readFileSync(arq)));
  res.writeHead(200,{'Content-Type':tipo,'Content-Encoding':'gzip','Cache-Control':'no-cache'});res.end(z)})});

// ---------- websocket mínimo ----------
const jogadores=new Map();let prox=1,anfitriao=null;
function quadro(op,dados){const n=dados.length,c=n<126?Buffer.from([128|op,n]):n<65536?Buffer.from([128|op,126,n>>8,n&255]):Buffer.concat([Buffer.from([128|op,127,0,0,0,0]),Buffer.from([n>>>24,(n>>16)&255,(n>>8)&255,n&255])]);return Buffer.concat([c,dados])}
const enviar=(j,m)=>{if(j&&!j.s.destroyed&&j.s.writableLength<2e6)j.s.write(quadro(1,Buffer.from(JSON.stringify(m))))};
function tratar(j,texto){let m;try{m=JSON.parse(texto)}catch(e){return}if(!m||typeof m.t!=='string')return;m.de=j.id;
 if(j.id===anfitriao){if(m.para)enviar(jogadores.get(m.para),m);else for(const o of jogadores.values())if(o!==j)enviar(o,m)}
 else if(['eu','golpe','estado','captura'].includes(m.t)){if(m.t==='eu'){for(const o of jogadores.values())if(o!==j)enviar(o,m)}else enviar(jogadores.get(anfitriao),m)}}
function sair(j){if(!jogadores.delete(j.id))return;j.s.destroy();const era=j.id===anfitriao;if(era)anfitriao=null;for(const o of jogadores.values())enviar(o,{t:era?'caiu':'saiu',id:j.id});console.log((era?'Anfitrião':'Jogador '+j.id)+' saiu')}
srv.on('upgrade',(req,s)=>{const u=endereco(req);if(!u){s.destroy();return}const origem=req.headers.origin,chave=req.headers['sec-websocket-key'];
 let mesma=false;try{mesma=new URL(origem).host===req.headers.host}catch(e){}
 const dono=local(s)&&anfitriao===null;
 if(u.pathname!=='/jogo'||!chave||!mesma||jogadores.size>=MAX||(!local(s)&&(u.searchParams.get('codigo')||'').toUpperCase()!==CODIGO)){s.end('HTTP/1.1 403 Forbidden\r\n\r\n');return}
 s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(chave+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
 s.setNoDelay(true);const j={s,id:prox++};jogadores.set(j.id,j);if(dono)anfitriao=j.id;
 enviar(j,{t:'ola',id:j.id,anfitriao:dono});console.log((dono?'Anfitrião':'Jogador '+j.id)+' entrou');
 let buf=Buffer.alloc(0),partes=[];
 s.on('data',d=>{buf=Buffer.concat([buf,d]);for(;;){if(buf.length<2)return;const fim=buf[0]&128,op=buf[0]&15,mascara=buf[1]&128;let n=buf[1]&127,i=2;
   if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);i=4}else if(n===127){if(buf.length<10)return;n=Number(buf.readBigUInt64BE(2));i=10}
   if(!mascara||n>200000)return sair(j);if(buf.length<i+4+n)return;const k=buf.subarray(i,i+4),dados=Buffer.from(buf.subarray(i+4,i+4+n));for(let q=0;q<n;q++)dados[q]^=k[q&3];buf=buf.subarray(i+4+n);
   if(op===8)return sair(j);if(op===9){s.write(quadro(10,dados));continue}if(op>2)continue;partes.push(dados);if(partes.reduce((a,b)=>a+b.length,0)>200000)return sair(j);if(fim){const t=Buffer.concat(partes).toString();partes=[];tratar(j,t)}}});
 s.on('error',()=>sair(j));s.on('close',()=>sair(j))});

srv.on('error',e=>{console.log(e.code==='EADDRINUSE'?'A porta '+PORTA+' já está em uso. O servidor já está aberto?':e.message);process.exitCode=1});
srv.listen(PORTA,ENDERECO,()=>{const ips=Object.entries(os.networkInterfaces()).flatMap(([nome,l])=>l.filter(i=>i.family==='IPv4'&&!i.internal).map(i=>[nome,i.address]));
 console.log('\n  DISGRAÇA THE GAME · servidor ligado\n\n  Você (anfitrião):  http://localhost:'+PORTA+'/');
 for(const[nome,ip]of ips)console.log('  Amigo ('+nome+'):  http://'+ip+':'+PORTA+'/?codigo='+CODIGO);
 console.log('\n  Deixe esta janela aberta. Para desligar, feche-a.\n');
 if(!process.env.SEM_NAVEGADOR)exec('start "" "http://localhost:'+PORTA+'/"')});
