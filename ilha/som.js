'use strict';
// Todo o som é sintetizado na hora (WebAudio): ambiente, música de tensão, golpes, magias e vozes.
const som=(()=>{
let c=null,saida,efx,mus,ruido,reverb,envio,mudo=false,nivel=0,prox=0,batida=0,corda=null,drone=null,vento=null;
const R_=(a,b)=>a+Math.random()*(b-a);
function iniciar(){if(c){if(c.state==='suspended')c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();
 saida=c.createDynamicsCompressor();const geral=c.createGain();geral.gain.value=mudo?0:.85;saida.connect(geral);geral.connect(c.destination);c.geral=geral;
 efx=c.createGain();efx.connect(saida);mus=c.createGain();mus.gain.value=.8;mus.connect(saida);
 ruido=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=ruido.getChannelData(0);let u=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;u=u*.6+w*.4;d[i]=u*1.5}
 const L=c.sampleRate*4.2,ir=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)}
 reverb=c.createConvolver();reverb.buffer=ir;envio=c.createGain();envio.gain.value=.55;envio.connect(reverb);reverb.connect(saida);
 // vento da ilha
 const vf=c.createBiquadFilter();vf.type='bandpass';vf.frequency.value=340;vf.Q.value=.7;const vg=c.createGain();vg.gain.value=.11;laco().connect(vf);vf.connect(vg);vg.connect(mus);vento={f:vf,g:vg};
 // base grave e cordas dissonantes que crescem com o perigo
 drone=c.createGain();drone.gain.value=.05;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=240;df.connect(drone);drone.connect(mus);
 for(const f of[41.2,41.6,61.7,87.3]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const g=c.createGain();g.gain.value=.25;o.connect(g);g.connect(df);o.start()}
 corda=c.createGain();corda.gain.value=0;const cf=c.createBiquadFilter();cf.type='lowpass';cf.frequency.value=1700;cf.connect(corda);corda.connect(mus);corda.connect(envio);
 for(const f of[220,233.1,311.1,466.2,493.9]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const v=c.createOscillator(),vq=c.createGain();v.frequency.value=R_(5,8);vq.gain.value=f*.012;v.connect(vq);vq.connect(o.frequency);const g=c.createGain();g.gain.value=.14;o.connect(g);g.connect(cf);o.start();v.start()}}
function laco(){const s=c.createBufferSource();s.buffer=ruido;s.loop=true;s.start(0,Math.random());return s}
function rota(vol,pan,eco){const g=c.createGain();g.gain.value=vol;let fim=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));g.connect(p);fim=p}fim.connect(efx);if(eco){const e=c.createGain();e.gain.value=eco;fim.connect(e);e.connect(envio)}return g}
function env(g,t,a,pico,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pico,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
// tom com deslizamento e vibrato
function tom(o){const t=c.currentTime+(o.at||0),a=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();a.type=o.tipo||'sine';a.frequency.setValueAtTime(o.f,t);if(o.ate)a.frequency.exponentialRampToValueAtTime(Math.max(20,o.ate),t+o.d);
 if(o.vib){const v=c.createOscillator(),q=c.createGain();v.frequency.value=o.vib;q.gain.value=o.f*(o.prof||.06);v.connect(q);q.connect(a.frequency);v.start(t);v.stop(t+o.d+.3)}
 f.type=o.filtro||'lowpass';f.frequency.value=o.corte||6000;f.Q.value=o.q||1;env(g,t,o.a||.01,o.v||.3,o.d);a.connect(f);f.connect(g);g.connect(o.dest);a.start(t);a.stop(t+(o.a||.01)+o.d+.1)}
function chiado(o){const t=c.currentTime+(o.at||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=ruido;s.loop=true;f.type=o.filtro||'bandpass';f.frequency.setValueAtTime(o.f,t);if(o.ate)f.frequency.exponentialRampToValueAtTime(o.ate,t+o.d);f.Q.value=o.q||1;env(g,t,o.a||.008,o.v||.3,o.d);s.connect(f);f.connect(g);g.connect(o.dest);s.start(t,Math.random());s.stop(t+(o.a||.008)+o.d+.1)}
const EFEITOS={
 balanco:d=>chiado({dest:d,f:500,ate:2600,q:2,d:.2,v:.35,a:.05}),
 impacto:d=>{tom({dest:d,f:150,ate:45,d:.18,v:.7});chiado({dest:d,f:1400,ate:200,d:.14,v:.55,filtro:'lowpass'})},
 pesado:d=>{tom({dest:d,f:110,ate:30,d:.45,v:.9});chiado({dest:d,f:900,ate:90,d:.4,v:.7,filtro:'lowpass'})},
 dor:d=>{tom({dest:d,tipo:'sawtooth',f:190,ate:90,d:.28,v:.4,corte:900});chiado({dest:d,f:600,d:.1,v:.3})},
 passo:d=>chiado({dest:d,f:R_(260,420),q:1.4,d:.07,v:.17,filtro:'lowpass'}),
 agua:d=>chiado({dest:d,f:R_(900,1600),ate:500,q:.8,d:.28,v:.22,a:.02}),
 rolar:d=>chiado({dest:d,f:300,ate:900,d:.35,v:.28,a:.1}),
 fogo:d=>{chiado({dest:d,f:300,ate:1500,d:.6,v:.55,a:.08,filtro:'lowpass'});tom({dest:d,tipo:'sawtooth',f:90,ate:180,d:.5,v:.2,corte:500})},
 explosao:d=>{chiado({dest:d,f:2200,ate:60,d:.9,v:.9,filtro:'lowpass'});tom({dest:d,f:90,ate:28,d:.7,v:.9})},
 gelo:d=>{for(let i=0;i<5;i++)tom({dest:d,tipo:'triangle',f:R_(1500,3600),d:.18,v:.16,at:i*.035});chiado({dest:d,f:5000,q:3,d:.35,v:.2})},
 raio:d=>{for(let i=0;i<4;i++)chiado({dest:d,f:R_(1800,6000),q:.6,d:.07,v:.6,at:i*.05+R_(0,.02)});tom({dest:d,tipo:'square',f:70,ate:40,d:.4,v:.3,corte:800})},
 escudo:d=>{for(const f of[262,392,523])tom({dest:d,f,d:1,v:.14,a:.15,vib:6})},
 salto:d=>{chiado({dest:d,f:200,ate:4000,q:4,d:.3,v:.4,a:.05});tom({dest:d,f:700,ate:120,d:.35,v:.2})},
 conjurar:d=>{for(const[i,f]of[196,233,294,392].entries())tom({dest:d,tipo:'triangle',f,d:1.1,v:.16,a:.12,at:i*.12,vib:5});chiado({dest:d,f:600,ate:3200,q:5,d:1.2,v:.14,a:.5})},
 recolher:d=>{tom({dest:d,tipo:'triangle',f:500,ate:140,d:.8,v:.2,a:.05});chiado({dest:d,f:3000,ate:300,q:5,d:.8,v:.16,a:.1})},
 capturado:d=>{for(const[i,f]of[330,415,494,659].entries())tom({dest:d,f,d:1.4,v:.18,at:i*.1})},
 pegar:d=>{tom({dest:d,tipo:'triangle',f:520,d:.15,v:.22});tom({dest:d,tipo:'triangle',f:780,d:.3,v:.2,at:.08})},
 beber:d=>{for(let i=0;i<3;i++)tom({dest:d,f:300+i*60,ate:180,d:.12,v:.22,at:i*.13})},
 nivel:d=>{for(const[i,f]of[262,330,392,523,659].entries())tom({dest:d,tipo:'triangle',f,d:1,v:.2,at:i*.09})},
 clique:d=>tom({dest:d,tipo:'triangle',f:620,d:.06,v:.1}),
 lanterna:d=>chiado({dest:d,f:3500,q:8,d:.03,v:.35}),
 rato:d=>{for(let i=0,n=2+(Math.random()*3|0);i<n;i++)tom({dest:d,tipo:'triangle',f:R_(2600,3600),ate:R_(1700,2300),d:R_(.04,.09),v:.2,at:i*R_(.07,.12),vib:40,prof:.08});for(let i=0;i<8;i++)chiado({dest:d,f:R_(1800,3200),q:3,d:.015,v:.12,at:i*.035})},
 patinhas:d=>{for(let i=0;i<14;i++)chiado({dest:d,f:R_(3800,6500),q:6,d:.012,v:.14,at:i*R_(.022,.034)})},
 asas:d=>{for(let i=0;i<7;i++)chiado({dest:d,f:R_(500,900),q:1,d:.06,v:.3,at:i*.085,filtro:'lowpass'})},
 corvo:d=>{for(let i=0;i<3;i++){tom({dest:d,tipo:'sawtooth',f:R_(620,700),ate:430,d:.22,v:.3,at:i*.3,vib:46,prof:.2,filtro:'bandpass',corte:1500,q:2});chiado({dest:d,f:1700,q:2,d:.2,v:.18,at:i*.3})}}};
// ---------- vozes humanas: cordas vocais + sopro passando pelas ressonâncias da boca ----------
const VOGAL={a:[850,1350,2800],o:[520,920,2650],u:[360,780,2450],e:[560,1850,2650],i:[330,2300,3050]};
let _curva=null;
function curva(){if(_curva)return _curva;_curva=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;_curva[i]=Math.tanh(x*3.2)}return _curva}
// o: dest, f (contorno de alturas), d, v, boca (vogais em sequência), vib, prof, sopro, rouco, at, a
function garganta(o){const t=c.currentTime+(o.at||0),d=o.d,fim=t+d+.15,g=c.createGain(),fonte=c.createGain();
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v,t+(o.a||.06));g.gain.setValueAtTime(o.v,t+d*.6);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(o.dest);
 if(!o.mudo){const s=c.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(o.f[0],t);o.f.forEach((f,i)=>{if(i)s.frequency.linearRampToValueAtTime(f,t+d*i/(o.f.length-1))});
  for(const[hz,q]of[[o.vib||5.5,o.prof===undefined?.035:o.prof],[R_(17,29),o.rouco||.012]]){const l=c.createOscillator(),k=c.createGain();l.frequency.value=hz;k.gain.value=o.f[0]*q;l.connect(k);k.connect(s.frequency);l.start(t);l.stop(fim)}
  let saidaF=s;if(o.rouco){const w=c.createWaveShaper();w.curve=curva();s.connect(w);saidaF=w}saidaF.connect(fonte);s.start(t);s.stop(fim)}
 const n=laco(),ng=c.createGain();ng.gain.value=o.sopro===undefined?.25:o.sopro;n.connect(ng);ng.connect(fonte);n.stop(fim);
 const boca=o.boca||'a';for(let k=0;k<3;k++){const f=c.createBiquadFilter(),q=c.createGain();f.type='bandpass';f.Q.value=7+k*3;f.frequency.setValueAtTime(VOGAL[boca[0]][k],t);for(let i=1;i<boca.length;i++)f.frequency.linearRampToValueAtTime(VOGAL[boca[i]][k],t+d*i/(boca.length-1));q.gain.value=[1.9,1.25,.7][k];fonte.connect(f);f.connect(q);q.connect(g)}}
function gritar(d,v=1,at=0){const a=R_(.85,1.2);garganta({dest:d,at,f:[520*a,1080*a,1180*a,980*a,640*a],d:R_(1.2,1.9),v:.55*v,boca:'eaao',vib:R_(9,13),prof:.06,rouco:.09,sopro:.45,a:.04})}
function chorar(d,v=1,at=0){const a=R_(.9,1.15);let q=at;for(let i=0,n=3+(Math.random()*3|0);i<n;i++){const dur=R_(.28,.62);garganta({dest:d,at:q,f:[470*a,520*a-i*14,330*a-i*10],d:dur,v:.34*v,boca:i%2?'ou':'uo',vib:R_(6,8),prof:.055,sopro:.2,a:.09});
  q+=dur+R_(.12,.3);if(i%2){garganta({dest:d,at:q,mudo:true,f:[300],d:.22,v:.2*v,boca:'ei',sopro:.9,a:.12});q+=.32}}}
function sussurrar(d,v=1){let q=0;for(let i=0,n=7+(Math.random()*6|0);i<n;i++){const dur=R_(.08,.24);garganta({dest:d,at:q,mudo:true,f:[200],d:dur,v:R_(.18,.36)*v,boca:['ae','iu','oa','ei'][i%4],sopro:1,a:.03});q+=dur+R_(.02,.14)}}
function rirCrianca(d){const a=R_(.95,1.1);for(let i=0;i<7;i++)garganta({dest:d,at:i*.17+(i>3?.18:0),f:[(700-i*22)*a,(560-i*20)*a],d:.12,v:.24,boca:i%2?'ie':'ei',sopro:.35,a:.015})}
function gemer(d){garganta({dest:d,f:[110,150,128,82],d:R_(1.8,2.8),v:.5,boca:'uoau',vib:R_(4,7),prof:.08,rouco:.07,sopro:.3,a:.5})}
function ranger(d){let q=0;for(let i=0;i<3;i++){tom({dest:d,tipo:'sawtooth',at:q,f:R_(34,52),ate:R_(70,120),d:R_(.35,.7),v:.5,a:.1,filtro:'bandpass',corte:R_(700,1400),q:14});q+=R_(.3,.6)}}
function sino(d){for(let i=0;i<3;i++)for(const[f,v]of[[196,.22],[233.5,.1],[392.6,.08],[523,.05]])tom({dest:d,f,d:3.4,v,at:i*2.1,a:.008})}
function coruja(d){for(const[at,dur]of[[0,.35],[.55,.16],[.8,.5]])tom({dest:d,f:390,ate:330,d:dur,v:.2,at,a:.07,vib:5,prof:.02})}
function uivar(d){garganta({dest:d,f:[260,520,540,500,300],d:3.2,v:.34,boca:'uouu',vib:5,prof:.025,sopro:.08,a:.7})}
// sons soltos na escuridão, ao longe
const NOITE=[[chorar,3],[gritar,2],[sussurrar,3],[gemer,2],[ranger,2],[rirCrianca,1],[sino,1],[coruja,2],[uivar,2]];
let espera=7,ultimo=null;
function longe(dist){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=dist;f.connect(rota(R_(.34,.62),R_(-.9,.9),1.5));return f}
function assombro(){const l=NOITE.filter(x=>x[0]!==ultimo),total=l.reduce((s,x)=>s+x[1],0);let k=Math.random()*total;for(const[f,p]of l)if((k-=p)<=0){ultimo=f;f(longe(f===sussurrar?4200:R_(1300,2600)));return f.name}}
// voz de cada criatura
const VOZES={
 zumbi:d=>{gemer(d);chiado({dest:d,f:420,q:3,d:1,v:.1,a:.3})},
 esqueleto:d=>{for(let i=0;i<9;i++)chiado({dest:d,f:R_(1600,3200),q:9,d:.03,v:.6,at:i*R_(.05,.09)})},
 aranha:d=>{chiado({dest:d,f:5200,ate:3000,q:2,d:.7,v:.3,a:.1});for(let i=0;i<7;i++)tom({dest:d,tipo:'square',f:R_(900,1400),d:.025,v:.08,at:i*.06})},
 mumia:d=>{tom({dest:d,tipo:'sawtooth',f:58,ate:80,d:1.6,v:.45,a:.5,corte:300,q:8});chiado({dest:d,f:900,q:1,d:1.2,v:.1,a:.4})},
 fantasma:d=>{garganta({dest:d,f:[420,660,610,400],d:2.4,v:.3,boca:'uou',vib:5,prof:.05,sopro:.5,a:.8});sussurrar(d,.5)},
 bruxa:d=>{for(let i=0;i<8;i++)garganta({dest:d,at:i*.13,f:[720-i*40,520-i*28],d:.11,v:.36,boca:i%2?'ie':'ei',rouco:.05,sopro:.3,a:.012})},
 palhaco:d=>{for(let i=0;i<6;i++)tom({dest:d,tipo:'square',f:i%2?330:440,ate:i%2?280:520,d:.13,v:.14,at:i*.16,corte:1800,q:6})},
 chorona:d=>chorar(d,1.25),
 grito:d=>{gritar(d,1.2);gritar(d,.8,.06);chiado({dest:d,f:2600,q:1.5,d:1,v:.2})},
 enfermeira:d=>{for(let i=0;i<5;i++)chiado({dest:d,f:R_(500,900),q:12,d:.09,v:.7,at:i*R_(.12,.2)});tom({dest:d,tipo:'sawtooth',f:300,ate:180,d:.6,v:.14,vib:23,corte:1200})},
 lobisomem:d=>{tom({dest:d,tipo:'sawtooth',f:190,ate:520,d:.8,v:.35,a:.2,vib:6,corte:1500,q:4});tom({dest:d,tipo:'sawtooth',f:520,ate:240,d:1.1,v:.3,at:.8,vib:7,corte:1300,q:4})},
 vampiro:d=>{chiado({dest:d,f:3800,ate:1200,q:2,d:.6,v:.35,a:.05});tom({dest:d,tipo:'sawtooth',f:130,ate:90,d:.7,v:.22,corte:600})},
 lenhador:d=>{tom({dest:d,tipo:'sawtooth',f:62,ate:128,d:1.5,v:.45,a:.2,vib:31,prof:.22,corte:1900});tom({dest:d,tipo:'square',f:93,ate:190,d:1.5,v:.2,a:.25,vib:27,prof:.3,corte:1400})},
 remendado:d=>{tom({dest:d,tipo:'sawtooth',f:95,ate:60,d:.9,v:.5,a:.1,corte:420,q:9,vib:11});tom({dest:d,f:700,ate:660,d:.3,v:.12,at:.6})},
 demonio:d=>{tom({dest:d,tipo:'sawtooth',f:52,ate:38,d:1.5,v:.65,a:.15,corte:700,q:7,vib:17,prof:.18});tom({dest:d,tipo:'square',f:104,ate:70,d:1.3,v:.25,corte:900,vib:13})},
 carrasco:d=>{tom({dest:d,tipo:'sawtooth',f:44,d:1.4,v:.55,a:.3,corte:260,q:10});for(let i=0;i<4;i++)tom({dest:d,tipo:'square',f:R_(900,2300),d:.2,v:.07,at:.3+i*.18,filtro:'bandpass',corte:1800,q:8})}};
function tocar(nome,vol=1,pan=0){if(!c||mudo||vol<.02)return;const f=EFEITOS[nome];if(f)f(rota(vol,pan,.25))}
function voz(tipo,vol=1,pan=0){if(!c||mudo||vol<.02)return;const f=VOZES[tipo];if(f)f(rota(vol*.8,pan,.8))}
// perigo 0..1: aumenta cordas, base grave e batimento
function atualizar(dt,perigo,tema){if(!c)return;nivel+=(perigo-nivel)*Math.min(1,dt*(perigo>nivel?1.8:.5));const t=c.currentTime,n=nivel;
 corda.gain.setTargetAtTime(n*n*.17,t,.25);drone.gain.setTargetAtTime(.05+n*.13,t,.3);vento.g.gain.setTargetAtTime(.1+Math.sin(t*.23)*.04,t,.5);vento.f.frequency.setTargetAtTime(330+Math.sin(t*.11)*140+n*200,t,.5);
 batida-=dt;if(batida<=0&&n>.18){batida=1.15-n*.7;const d=rota(.35+n*.65,0,0);tom({dest:d,f:64,ate:34,d:.16,v:.8});tom({dest:d,f:56,ate:30,d:.2,v:.6,at:.19})}
 espera-=dt;if(espera<=0){espera=R_(8,19)-n*3;assombro()}
 prox-=dt;if(prox<=0){prox=R_(3.5,8)-n*2.5;const d=rota(.5,R_(-.8,.8),1);if(n>.4)tom({dest:d,tipo:'sawtooth',f:R_(600,900),ate:R_(300,500),d:1.6,v:.07,a:.6,vib:9,corte:2400});
  else if(Math.random()<.5){const f=[110,116.5,164.8,155.6][Math.random()*4|0];tom({dest:d,tipo:'triangle',f:f*2,d:3,v:.07,a:.02});tom({dest:d,f:f*4.02,d:2,v:.03})}else{tom({dest:d,f:R_(330,420),ate:R_(250,300),d:.5,v:.06,a:.1,vib:8});tom({dest:d,f:R_(330,400),ate:260,d:.6,v:.05,at:.65,a:.1,vib:8})}}}
function alternar(){mudo=!mudo;if(c)c.geral.gain.setTargetAtTime(mudo?0:.85,c.currentTime,.1);return mudo}
return{iniciar,tocar,voz,atualizar,alternar,assombro,get tensao(){return nivel},get ligado(){return!!c}}})();
for(const e of['pointerdown','keydown'])addEventListener(e,()=>som.iniciar());
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))som.tocar('clique',.7)});
