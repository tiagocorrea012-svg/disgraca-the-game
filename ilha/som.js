'use strict';
// Todo o som é sintetizado na hora (WebAudio): ambiente, música de tensão, golpes, magias e vozes.
const som=(()=>{
let c=null,saida,efx,mus,ruido,reverb,envio,mudo=false,nivel=0,prox=0,batida=0,corda=null,drone=null,vento=null;
const R_=(a,b)=>a+Math.random()*(b-a);
function iniciar(){if(c){if(c.state==='suspended')c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();
 saida=c.createDynamicsCompressor();const geral=c.createGain();geral.gain.value=mudo?0:.85;saida.connect(geral);geral.connect(c.destination);c.geral=geral;
 efx=c.createGain();efx.connect(saida);mus=c.createGain();mus.gain.value=.8;mus.connect(saida);
 ruido=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=ruido.getChannelData(0);let u=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;u=u*.6+w*.4;d[i]=u*1.5}
 const L=c.sampleRate*2.6,ir=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)}
 reverb=c.createConvolver();reverb.buffer=ir;envio=c.createGain();envio.gain.value=.45;envio.connect(reverb);reverb.connect(saida);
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
 lanterna:d=>chiado({dest:d,f:3500,q:8,d:.03,v:.35})};
// voz de cada criatura
const VOZES={
 zumbi:d=>{tom({dest:d,tipo:'sawtooth',f:R_(70,95),ate:55,d:1.3,v:.5,a:.25,corte:520,vib:7,prof:.1,q:6});chiado({dest:d,f:420,q:3,d:1,v:.12,a:.3})},
 esqueleto:d=>{for(let i=0;i<9;i++)chiado({dest:d,f:R_(1600,3200),q:9,d:.03,v:.6,at:i*R_(.05,.09)})},
 aranha:d=>{chiado({dest:d,f:5200,ate:3000,q:2,d:.7,v:.3,a:.1});for(let i=0;i<7;i++)tom({dest:d,tipo:'square',f:R_(900,1400),d:.025,v:.08,at:i*.06})},
 mumia:d=>{tom({dest:d,tipo:'sawtooth',f:58,ate:80,d:1.6,v:.45,a:.5,corte:300,q:8});chiado({dest:d,f:900,q:1,d:1.2,v:.1,a:.4})},
 fantasma:d=>{tom({dest:d,f:420,ate:660,d:1.9,v:.2,a:.7,vib:5,prof:.05});tom({dest:d,f:445,ate:610,d:1.9,v:.16,a:.8,vib:6})},
 bruxa:d=>{for(let i=0;i<7;i++)tom({dest:d,tipo:'sawtooth',f:760-i*45,ate:520-i*30,d:.1,v:.22,at:i*.12,corte:2600,q:5})},
 palhaco:d=>{for(let i=0;i<6;i++)tom({dest:d,tipo:'square',f:i%2?330:440,ate:i%2?280:520,d:.13,v:.14,at:i*.16,corte:1800,q:6})},
 chorona:d=>{for(let i=0;i<3;i++)tom({dest:d,tipo:'triangle',f:560-i*50,ate:330-i*20,d:.55,v:.24,a:.12,at:i*.62,vib:7,prof:.045})},
 grito:d=>{tom({dest:d,tipo:'sawtooth',f:700,ate:1500,d:1.1,v:.45,a:.03,vib:19,prof:.09,corte:4200,q:3});chiado({dest:d,f:2600,q:1.5,d:1,v:.35})},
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
 prox-=dt;if(prox<=0){prox=R_(3.5,8)-n*2.5;const d=rota(.5,R_(-.8,.8),1);if(n>.4)tom({dest:d,tipo:'sawtooth',f:R_(600,900),ate:R_(300,500),d:1.6,v:.07,a:.6,vib:9,corte:2400});
  else if(Math.random()<.5){const f=[110,116.5,164.8,155.6][Math.random()*4|0];tom({dest:d,tipo:'triangle',f:f*2,d:3,v:.07,a:.02});tom({dest:d,f:f*4.02,d:2,v:.03})}else{tom({dest:d,f:R_(330,420),ate:R_(250,300),d:.5,v:.06,a:.1,vib:8});tom({dest:d,f:R_(330,400),ate:260,d:.6,v:.05,at:.65,a:.1,vib:8})}}}
function alternar(){mudo=!mudo;if(c)c.geral.gain.setTargetAtTime(mudo?0:.85,c.currentTime,.1);return mudo}
return{iniciar,tocar,voz,atualizar,alternar,get tensao(){return nivel},get ligado(){return!!c}}})();
for(const e of['pointerdown','keydown'])addEventListener(e,()=>som.iniciar());
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))som.tocar('clique',.7)});
