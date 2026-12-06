'use strict';
// Todo o som é sintetizado na hora (WebAudio): ambiente, música de tensão, golpes, magias, vozes e sustos.
// Quase tudo tem várias versões, sorteadas sem repetir a anterior, com a altura um pouco variada.
const som=(()=>{
let c=null,saida,efx,mus,ruido,reverb,envio,mudo=false,nivel=0,prox=0,batida=0,corda=null,drone=null,vento=null;
const R_=(a,b)=>a+Math.random()*(b-a),N_=(a,b)=>a+(Math.random()*(b-a+1)|0);
function iniciar(){if(c){if(c.state==='suspended')c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();
 saida=c.createDynamicsCompressor();const geral=c.createGain();geral.gain.value=mudo?0:MIX.geral;saida.connect(geral);geral.connect(c.destination);c.geral=geral;
 efx=c.createGain();efx.gain.value=MIX.efeitos;efx.connect(saida);mus=c.createGain();mus.gain.value=MIX.musica;mus.connect(saida);
 ruido=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=ruido.getChannelData(0);let u=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;u=u*.6+w*.4;d[i]=u*1.5}
 const L=c.sampleRate*5.6,ir=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)}
 reverb=c.createConvolver();reverb.buffer=ir;envio=c.createGain();envio.gain.value=.72;envio.connect(reverb);reverb.connect(saida);
 // vento da ilha
 const vf=c.createBiquadFilter();vf.type='bandpass';vf.frequency.value=340;vf.Q.value=.7;const vg=c.createGain();vg.gain.value=.11;laco().connect(vf);vf.connect(vg);vg.connect(mus);vento={f:vf,g:vg};
 // base grave e cordas dissonantes que crescem com o perigo
 drone=c.createGain();drone.gain.value=.05;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=240;df.connect(drone);drone.connect(mus);
 for(const f of[41.2,41.6,61.7,87.3]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const g=c.createGain();g.gain.value=.25;o.connect(g);g.connect(df);o.start()}
 {const g=c.createGain();g.gain.value=.045;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=120;f.connect(g);g.connect(mus);
  for(const hz of[27.5,29.1,38.9]){const o=c.createOscillator();o.type='triangle';o.frequency.value=hz;o.connect(f);o.start()}
  const l=c.createOscillator(),k=c.createGain();l.frequency.value=.085;k.gain.value=.036;l.connect(k);k.connect(g.gain);l.start()}
 {const g=c.createGain();g.gain.value=.006;g.connect(mus);g.connect(envio);
  for(const[hz,q]of[[523.3,.043],[554.4,.031],[739.9,.057],[783.9,.024]]){const o=c.createOscillator();o.type='sine';o.frequency.value=hz;const v=c.createGain();v.gain.value=0;const l=c.createOscillator(),k=c.createGain();l.frequency.value=q;k.gain.value=.9;l.connect(k);k.connect(v.gain);o.connect(v);v.connect(g);o.start();l.start()}}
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
// ---------- vozes: cordas vocais + sopro passando pelas ressonâncias da boca ----------
const VOGAL={a:[850,1350,2800],o:[520,920,2650],u:[360,780,2450],e:[560,1850,2650],i:[330,2300,3050]};
let _curva=null;
function curva(){if(_curva)return _curva;_curva=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;_curva[i]=Math.tanh(x*3.2)}return _curva}
// o: dest, f (contorno de alturas), d, v, boca (vogais em sequência), vib, prof, sopro, rouco, at, a
function garganta(o){const t=c.currentTime+(o.at||0),d=o.d,fim=t+d+.15,g=c.createGain(),fonte=c.createGain();
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v,t+(o.a||.06));g.gain.setValueAtTime(o.v,t+Math.max(d*.6,(o.a||.06)+.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(o.dest);
 if(!o.mudo){const s=c.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(o.f[0],t);o.f.forEach((f,i)=>{if(i)s.frequency.linearRampToValueAtTime(f,t+d*i/(o.f.length-1))});
  for(const[hz,q]of[[o.vib||5.5,o.prof===undefined?.035:o.prof],[R_(17,29),o.rouco||.012]]){const l=c.createOscillator(),k=c.createGain();l.frequency.value=hz;k.gain.value=o.f[0]*q;l.connect(k);k.connect(s.frequency);l.start(t);l.stop(fim)}
  let saidaF=s;if(o.rouco){const w=c.createWaveShaper();w.curve=curva();s.connect(w);saidaF=w}saidaF.connect(fonte);s.start(t);s.stop(fim)}
 const n=laco(),ng=c.createGain();ng.gain.value=o.sopro===undefined?.25:o.sopro;n.connect(ng);ng.connect(fonte);n.stop(fim);
 const boca=o.boca||'a';for(let k=0;k<3;k++){const f=c.createBiquadFilter(),q=c.createGain();f.type='bandpass';f.Q.value=7+k*3;f.frequency.setValueAtTime(VOGAL[boca[0]][k],t);for(let i=1;i<boca.length;i++)f.frequency.linearRampToValueAtTime(VOGAL[boca[i]][k],t+d*i/(boca.length-1));q.gain.value=[1.9,1.25,.7][k];fonte.connect(f);f.connect(q);q.connect(g)}}
function gritar(d,v=1,at=0){const a=R_(.85,1.2);garganta({dest:d,at,f:[520*a,1080*a,1180*a,980*a,640*a],d:R_(1.2,1.9),v:.55*v,boca:'eaao',vib:R_(9,13),prof:.06,rouco:.09,sopro:.45,a:.04})}
function chorar(d,v=1,at=0){const a=R_(.9,1.15);let q=at;for(let i=0,n=N_(3,5);i<n;i++){const dur=R_(.28,.62);garganta({dest:d,at:q,f:[470*a,520*a-i*14,330*a-i*10],d:dur,v:.34*v,boca:i%2?'ou':'uo',vib:R_(6,8),prof:.055,sopro:.2,a:.09});
  q+=dur+R_(.12,.3);if(i%2){garganta({dest:d,at:q,mudo:true,f:[300],d:.22,v:.2*v,boca:'ei',sopro:.9,a:.12});q+=.32}}}
// cinco jeitos de chorar; devolvem quanto duram, para o pranto emendar um no outro
const CHOROS=[
 // soluços curtos
 (d,v)=>{const a=R_(.9,1.15);let q=0;for(let i=0,n=N_(3,5);i<n;i++){const dur=R_(.22,.45);garganta({dest:d,at:q,f:[500*a,560*a-i*16,340*a],d:dur,v:.34*v,boca:i%2?'ou':'uo',vib:R_(6,8),prof:.06,sopro:.22,a:.06});q+=dur+R_(.06,.16)}return q},
 // lamento comprido que sobe e desaba
 (d,v)=>{const a=R_(.9,1.1),dur=R_(1.9,2.8);garganta({dest:d,f:[360*a,520*a,560*a,430*a,250*a],d:dur,v:.32*v,boca:'uouu',vib:R_(5,7),prof:.05,sopro:.18,a:.35});return dur},
 // fungada e gemido fino
 (d,v)=>{garganta({dest:d,mudo:true,f:[300],d:.3,v:.26*v,boca:'ei',sopro:1,a:.18});const a=R_(.95,1.2);garganta({dest:d,at:.38,f:[610*a,660*a,470*a],d:1.1,v:.24*v,boca:'iu',vib:8,prof:.07,sopro:.3,a:.2});return 1.5},
 // choro desesperado, quase falando
 (d,v)=>{const a=R_(.95,1.15);let q=0;for(let i=0;i<N_(3,4);i++){const dur=R_(.35,.6);garganta({dest:d,at:q,f:[420*a,640*a,390*a],d:dur,v:.38*v,boca:['ao','eu','ou'][i%3],vib:10,prof:.08,rouco:.03,sopro:.35,a:.07});q+=dur+.05}return q},
 // cantarolar tremido, de boca fechada
 (d,v)=>{const a=R_(.9,1.1);let q=0;for(const f of[392,440,370,330]){garganta({dest:d,at:q,f:[f*a,f*a*.985],d:.52,v:.2*v,boca:'uu',vib:6.5,prof:.04,sopro:.12,a:.14});q+=.44}return q+.1}];
function sussurrar(d,v=1){let q=0;for(let i=0,n=N_(7,12);i<n;i++){const dur=R_(.08,.24);garganta({dest:d,at:q,mudo:true,f:[200],d:dur,v:R_(.18,.36)*v,boca:['ae','iu','oa','ei'][i%4],sopro:1,a:.03});q+=dur+R_(.02,.14)}}
function rirCrianca(d){const a=R_(.95,1.1);for(let i=0;i<7;i++)garganta({dest:d,at:i*.17+(i>3?.18:0),f:[(700-i*22)*a,(560-i*20)*a],d:.12,v:.24,boca:i%2?'ie':'ei',sopro:.35,a:.015})}
function gemer(d){garganta({dest:d,f:[110,150,128,82],d:R_(1.8,2.8),v:.5,boca:'uoau',vib:R_(4,7),prof:.08,rouco:.07,sopro:.3,a:.5})}
function ranger(d){let q=0;for(let i=0;i<3;i++){tom({dest:d,tipo:'sawtooth',at:q,f:R_(34,52),ate:R_(70,120),d:R_(.35,.7),v:.5,a:.1,filtro:'bandpass',corte:R_(700,1400),q:14});q+=R_(.3,.6)}}
function sino(d){for(let i=0;i<3;i++)for(const[f,v]of[[196,.22],[233.5,.1],[392.6,.08],[523,.05]])tom({dest:d,f,d:3.4,v,at:i*2.1,a:.008})}
function coruja(d){for(const[at,dur]of[[0,.35],[.55,.16],[.8,.5]])tom({dest:d,f:390,ate:330,d:dur,v:.2,at,a:.07,vib:5,prof:.02})}
function uivar(d){garganta({dest:d,f:[260,520,540,500,300],d:3.2,v:.34,boca:'uouu',vib:5,prof:.025,sopro:.08,a:.7})}
function pancada(d,v=1,at=0){tom({dest:d,f:R_(95,130),ate:38,d:.22,v:.9*v,at});chiado({dest:d,f:R_(500,900),ate:120,d:.16,v:.6*v,at,filtro:'lowpass'});tom({dest:d,tipo:'square',f:R_(190,260),ate:120,d:.07,v:.16*v,at,corte:900})}
function correntes(d){for(let i=0,n=N_(9,16);i<n;i++)tom({dest:d,tipo:'square',f:R_(1400,3800),d:R_(.03,.09),v:R_(.05,.13),at:i*R_(.05,.13),filtro:'bandpass',corte:R_(2000,3600),q:9})}
function trovao(d){chiado({dest:d,f:700,ate:60,d:3.4,v:.8,filtro:'lowpass',a:.05});for(let i=0;i<4;i++)tom({dest:d,f:R_(40,70),ate:24,d:R_(.6,1.4),v:.5,at:R_(0,1.6),a:.08})}
function passosCorrendo(d){for(let i=0,n=N_(7,11);i<n;i++)chiado({dest:d,f:R_(220,480),q:1.2,d:.08,v:.5-i*.02,at:i*R_(.19,.23),filtro:'lowpass'})}
function respirar(d){for(let i=0;i<3;i++){chiado({dest:d,f:R_(600,800),ate:1150,q:2.4,d:.55,v:.3,at:i*1.35,a:.4});chiado({dest:d,f:480,ate:260,q:2.4,d:.65,v:.24,at:i*1.35+.68,a:.12})}}
function caixinha(d){const n=[784,659,740,587,622,494,523];let q=0;for(let i=0;i<n.length;i++){tom({dest:d,tipo:'triangle',f:n[i]*(i>4?R_(.96,1.01):1),d:1.1,v:.16,at:q,a:.004});tom({dest:d,f:n[i]*3.01,d:.4,v:.04,at:q});q+=.3+i*.04}}
function assobio(d){const f=R_(900,1150);let q=0;for(const k of[1,1.19,1.06,.89]){tom({dest:d,f:f*k,ate:f*k*.97,d:.55,v:.13,at:q,a:.09,vib:5.5,prof:.018});q+=.5}}
function gotas(d){for(let i=0,n=N_(4,7);i<n;i++)tom({dest:d,f:R_(700,1500),ate:R_(1900,2900),d:.07,v:.2,at:i*R_(.35,.8)})}
function arrastar(d){chiado({dest:d,f:R_(700,1100),ate:R_(1500,2400),q:11,d:2.1,v:.5,a:.5});for(let i=0;i<5;i++)tom({dest:d,tipo:'sawtooth',f:R_(300,520),ate:R_(240,380),d:.4,v:.06,at:i*.4,filtro:'bandpass',corte:1900,q:12})}
function risadaBruxa(d,v=1){const a=R_(.85,1.2);for(let i=0,n=N_(6,11);i<n;i++)garganta({dest:d,at:i*.125,f:[(760-i*34)*a,(540-i*24)*a],d:.1,v:.34*v,boca:i%2?'ie':'ei',rouco:.05,sopro:.3,a:.012})}
function motosserraLonge(d){for(let i=0;i<2;i++){tom({dest:d,tipo:'sawtooth',f:60,ate:150,d:1.1,v:.4,a:.25,at:i*1.25,vib:30,prof:.25,corte:1500});chiado({dest:d,f:1100,ate:2200,q:3,d:1,v:.16,at:i*1.25,a:.3})}}
// apito e rodas de um trem
function trem(d,v=1,dur=1.4){for(const f of[233,277,311,415])tom({dest:d,tipo:'sawtooth',f:f*.94,ate:f*1.03,d:dur,v:.17*v,a:dur*.35,vib:7,prof:.012,corte:2300});
 for(let i=0,q=0;q<dur;i++){chiado({dest:d,f:i%2?180:140,d:.09,v:.8*v,at:q,filtro:'lowpass'});chiado({dest:d,f:2600,q:2,d:.04,v:.3*v,at:q+.02});q+=Math.max(.075,.19-i*.012)}
 chiado({dest:d,f:300,ate:2400,q:.7,d:dur,v:.5*v,a:dur*.75})}
function furadeira(d,v=1,dur=1.3){for(const[f,q]of[[190,1],[384,.5],[1530,.22]]){tom({dest:d,tipo:'sawtooth',f,ate:f*3.1,d:dur,v:.3*q*v,a:.06,vib:R_(55,80),prof:.09,corte:5200})}
 chiado({dest:d,f:1800,ate:5200,q:3,d:dur,v:.6*v,a:.12});for(let i=0;i<dur*17;i++)chiado({dest:d,f:R_(2500,4800),q:7,d:.03,v:.5*v,at:i/17+R_(0,.02)})}
function metal(d,v=1,dur=1.3){for(let i=0;i<6;i++)tom({dest:d,tipo:'square',f:R_(420,2900),ate:R_(300,3300),d:dur*R_(.6,1),v:.1*v,a:.015,vib:R_(11,60),prof:.05,filtro:'bandpass',corte:R_(900,3600),q:3});chiado({dest:d,f:6000,ate:900,q:8,d:dur,v:.7*v,a:.03})}
// ---------- sustos: altos, secos, de um a um segundo e meio ----------
const SUSTOS=[
 function grito(d,t){for(let i=0;i<4;i++)garganta({dest:d,at:i*.025,f:[640+i*95,1320+i*140,1460+i*120,900+i*80],d:t,v:.5,boca:i%2?'aaea':'eaia',vib:R_(11,17),prof:.08,rouco:.13,sopro:.6,a:.02});chiado({dest:d,f:3200,q:1,d:t,v:.45,a:.02})},
 function broca(d,t){furadeira(d,1.25,t);garganta({dest:d,at:.2,f:[600,1100,800],d:t*.75,v:.3,boca:'aea',rouco:.1,sopro:.6,vib:14})},
 function locomotiva(d,t){trem(d,1.45,t)},
 function ferragem(d,t){metal(d,1.35,t);tom({dest:d,f:70,ate:30,d:t,v:.9,a:.01})},
 function berroGrave(d,t){for(const k of[1,1.5,2.03])garganta({dest:d,f:[150*k,230*k,200*k,95*k],d:t,v:.55,boca:'oaau',vib:R_(19,27),prof:.13,rouco:.2,sopro:.45,a:.02});tom({dest:d,tipo:'sawtooth',f:55,ate:34,d:t,v:.7,corte:600})},
 function serrote(d,t){tom({dest:d,tipo:'sawtooth',f:75,ate:240,d:t,v:.7,a:.05,vib:34,prof:.35,corte:3400});chiado({dest:d,f:900,ate:3600,q:2,d:t,v:.75,a:.08});gritar(d,.8,.15)},
 function violinos(d,t){for(const f of[1245,1318,1760,1865,2489])tom({dest:d,tipo:'sawtooth',f,ate:f*1.07,d:t,v:.1,a:.02,vib:R_(7,12),prof:.025,corte:7000});pancada(d,1.2);chiado({dest:d,f:5000,ate:700,q:1,d:.5,v:.6})}];
const mistura={};
// sorteia sem repetir a última escolha daquela lista
function escolher(chave,l){let i=Math.random()*l.length|0;if(l.length>1&&i===mistura[chave])i=(i+1+(Math.random()*(l.length-1)|0))%l.length;mistura[chave]=i;return l[i]}
// sustos gravados (ilha/sustos); sem eles (arquivo aberto direto, sem rede) ficam só os sintetizados
const GRAVADOS=[];let pediu=false;
function carregarSustos(){if(pediu||!c)return;pediu=true;for(let i=0;i<8;i++)fetch('sustos/'+i+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>c.decodeAudioData(b)).then(b=>GRAVADOS.push(b)).catch(()=>{})}
function gravado(dest,dur){const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime;s.buffer=escolher('gravado',GRAVADOS);g.gain.setValueAtTime(.8,t);g.gain.setValueAtTime(.8,t+dur);g.gain.linearRampToValueAtTime(.0001,t+dur+.5);s.connect(g);g.connect(dest);s.start(t);s.stop(t+dur+.55)}
function susto(dur=1.3){if(!c||mudo)return;const g=rota(1.5,0,.5),w=c.createWaveShaper(),e=c.createGain();w.curve=curva();e.gain.value=.85;e.connect(w);w.connect(g);let f;
 if(GRAVADOS.length&&Math.random()<.7){gravado(rota(1,0,.2),dur);f={name:'gravado'}}else{f=escolher('susto',SUSTOS);f(e,dur)}pancada(g,1.1);
 // o resto do mundo emudece por um instante
 mus.gain.cancelScheduledValues(c.currentTime);mus.gain.setValueAtTime(.15,c.currentTime);mus.gain.setTargetAtTime(.8,c.currentTime+dur,1.2);return f.name}
// ---------- efeitos ----------
const EFEITOS={
 espanto:d=>espanto(d),
 sussurro:d=>sussurrar(d,1.3),risada:d=>riso(d),unhas:d=>unhas(d),coro:d=>coro(d),
 balanco:[d=>chiado({dest:d,f:500,ate:2600,q:2,d:.2,v:.35,a:.05}),d=>chiado({dest:d,f:800,ate:3400,q:3,d:.15,v:.34,a:.035}),d=>{chiado({dest:d,f:300,ate:1500,q:1.4,d:.26,v:.4,a:.08});tom({dest:d,f:220,ate:110,d:.14,v:.07})}],
 impacto:[d=>{tom({dest:d,f:150,ate:45,d:.18,v:.7});chiado({dest:d,f:1400,ate:200,d:.14,v:.55,filtro:'lowpass'})},d=>{tom({dest:d,f:210,ate:70,d:.12,v:.6});chiado({dest:d,f:2600,ate:500,d:.09,v:.5,filtro:'lowpass'});chiado({dest:d,f:700,q:5,d:.2,v:.2,at:.03})},d=>{pancada(d,.8);chiado({dest:d,f:300,ate:1100,q:3,d:.18,v:.25,at:.05})}],
 pesado:[d=>{tom({dest:d,f:110,ate:30,d:.45,v:.9});chiado({dest:d,f:900,ate:90,d:.4,v:.7,filtro:'lowpass'})},d=>{pancada(d,1.1);tom({dest:d,f:60,ate:26,d:.7,v:.7,at:.05});for(let i=0;i<5;i++)chiado({dest:d,f:R_(900,2400),q:4,d:.04,v:.3,at:.06+i*.045})}],
 // quem apanha geme, cada vez de um jeito
 dor:[d=>{tom({dest:d,tipo:'sawtooth',f:190,ate:90,d:.28,v:.4,corte:900});chiado({dest:d,f:600,d:.1,v:.3})},d=>{pancada(d,.5);garganta({dest:d,f:[210,150],d:.26,v:.5,boca:'au',rouco:.06,sopro:.4,a:.015})},d=>{pancada(d,.5);garganta({dest:d,f:[280,330,190],d:.34,v:.45,boca:'ea',rouco:.04,sopro:.5,a:.015})},d=>{pancada(d,.6);chiado({dest:d,f:900,ate:300,q:2,d:.35,v:.4,a:.03});garganta({dest:d,f:[130,105],d:.3,v:.4,boca:'ou',sopro:.5,a:.02})}],
 passo:[d=>chiado({dest:d,f:R_(260,420),q:1.4,d:.07,v:.17,filtro:'lowpass'}),d=>{chiado({dest:d,f:R_(300,460),q:1,d:.06,v:.14,filtro:'lowpass'});chiado({dest:d,f:R_(2600,4200),q:1.5,d:.05,v:.05,at:.015})},d=>{chiado({dest:d,f:R_(200,320),q:2,d:.09,v:.19,filtro:'lowpass'});for(let i=0;i<3;i++)chiado({dest:d,f:R_(1500,3000),q:5,d:.012,v:.06,at:R_(0,.06)})},d=>{tom({dest:d,f:R_(85,110),ate:60,d:.07,v:.16});chiado({dest:d,f:R_(500,700),q:1,d:.05,v:.1})}],
 madeira:[d=>{tom({dest:d,tipo:'triangle',f:R_(120,160),ate:80,d:.09,v:.24});chiado({dest:d,f:R_(700,1100),q:2,d:.04,v:.1})},d=>{tom({dest:d,tipo:'triangle',f:R_(160,200),ate:100,d:.08,v:.2});if(Math.random()<.4)tom({dest:d,tipo:'sawtooth',f:R_(48,70),ate:R_(80,100),d:.2,v:.2,filtro:'bandpass',corte:900,q:12})}],
 agua:d=>chiado({dest:d,f:R_(900,1600),ate:500,q:.8,d:.28,v:.22,a:.02}),
 rolar:d=>chiado({dest:d,f:R_(260,360),ate:R_(750,1050),d:.35,v:.28,a:.1}),
 pulo:[d=>{garganta({dest:d,f:[175,230],d:.13,v:.22,boca:'ua',sopro:.8,a:.02});chiado({dest:d,f:350,ate:1100,d:.2,v:.18,a:.06})},d=>chiado({dest:d,f:300,ate:1300,d:.22,v:.24,a:.05})],
 aterrissa:[d=>{tom({dest:d,f:105,ate:48,d:.13,v:.42});chiado({dest:d,f:480,ate:140,d:.14,v:.3,filtro:'lowpass'})},d=>{tom({dest:d,f:82,ate:40,d:.16,v:.45});chiado({dest:d,f:900,ate:200,d:.1,v:.22,filtro:'lowpass'})}],
 fogo:[d=>{chiado({dest:d,f:300,ate:1500,d:.6,v:.55,a:.08,filtro:'lowpass'});tom({dest:d,tipo:'sawtooth',f:90,ate:180,d:.5,v:.2,corte:500})},d=>{chiado({dest:d,f:200,ate:2200,d:.5,v:.55,a:.12,filtro:'lowpass'});for(let i=0;i<9;i++)chiado({dest:d,f:R_(1800,4200),q:6,d:.02,v:.25,at:R_(0,.5)})}],
 explosao:[d=>{chiado({dest:d,f:2200,ate:60,d:.9,v:.9,filtro:'lowpass'});tom({dest:d,f:90,ate:28,d:.7,v:.9})},d=>{chiado({dest:d,f:3600,ate:90,d:1.1,v:.85,filtro:'lowpass'});tom({dest:d,f:62,ate:24,d:1,v:.9});for(let i=0;i<8;i++)chiado({dest:d,f:R_(500,2500),q:3,d:.05,v:.3,at:.1+R_(0,.6)})}],
 meteoro:d=>{tom({dest:d,tipo:'sawtooth',f:900,ate:110,d:.7,v:.22,corte:2600,vib:18,prof:.05});chiado({dest:d,f:4000,ate:400,q:1.5,d:.7,v:.4,a:.4})},
 anel:d=>{chiado({dest:d,f:200,ate:2600,d:.8,v:.7,a:.2,filtro:'lowpass'});tom({dest:d,tipo:'sawtooth',f:70,ate:150,d:.8,v:.35,corte:700,a:.15})},
 seiva:d=>{for(const[i,f]of[392,494,587,784].entries())tom({dest:d,f,d:1.3,v:.13,a:.22,at:i*.16,vib:5,prof:.012});chiado({dest:d,f:2500,ate:5000,q:6,d:1.4,v:.07,a:.6})},
 nova:d=>{tom({dest:d,f:420,ate:30,d:1,v:.6});chiado({dest:d,f:6000,ate:100,q:2,d:1.1,v:.55,a:.02});for(const f of[98,147,196])tom({dest:d,tipo:'sawtooth',f,ate:f*.5,d:1.2,v:.18,corte:900})},
 gelo:[d=>{for(let i=0;i<5;i++)tom({dest:d,tipo:'triangle',f:R_(1500,3600),d:.18,v:.16,at:i*.035});chiado({dest:d,f:5000,q:3,d:.35,v:.2})},d=>{for(let i=0;i<8;i++)tom({dest:d,tipo:'triangle',f:R_(2200,5200),d:R_(.06,.2),v:.11,at:i*.026});chiado({dest:d,f:2600,ate:7000,q:2,d:.45,v:.22,a:.1})}],
 raio:[d=>{for(let i=0;i<4;i++)chiado({dest:d,f:R_(1800,6000),q:.6,d:.07,v:.6,at:i*.05+R_(0,.02)});tom({dest:d,tipo:'square',f:70,ate:40,d:.4,v:.3,corte:800})},d=>{for(let i=0;i<7;i++)chiado({dest:d,f:R_(2500,8000),q:.8,d:.03,v:.6,at:R_(0,.25)});chiado({dest:d,f:900,ate:80,d:.8,v:.5,filtro:'lowpass',at:.1})}],
 escudo:d=>{for(const f of[262,392,523])tom({dest:d,f,d:1,v:.14,a:.15,vib:6})},
 salto:d=>{chiado({dest:d,f:200,ate:4000,q:4,d:.3,v:.4,a:.05});tom({dest:d,f:700,ate:120,d:.35,v:.2})},
 conjurar:d=>{for(const[i,f]of[196,233,294,392].entries())tom({dest:d,tipo:'triangle',f,d:1.1,v:.16,a:.12,at:i*.12,vib:5});chiado({dest:d,f:600,ate:3200,q:5,d:1.2,v:.14,a:.5})},
 recolher:d=>{tom({dest:d,tipo:'triangle',f:500,ate:140,d:.8,v:.2,a:.05});chiado({dest:d,f:3000,ate:300,q:5,d:.8,v:.16,a:.1})},
 capturado:d=>{for(const[i,f]of[330,415,494,659].entries())tom({dest:d,f,d:1.4,v:.18,at:i*.1})},
 pegar:d=>{tom({dest:d,tipo:'triangle',f:520,d:.15,v:.22});tom({dest:d,tipo:'triangle',f:780,d:.3,v:.2,at:.08})},
 beber:d=>{for(let i=0;i<3;i++)tom({dest:d,f:300+i*60+R_(-25,25),ate:180,d:.12,v:.22,at:i*.13})},
 nivel:d=>{for(const[i,f]of[262,330,392,523,659].entries())tom({dest:d,tipo:'triangle',f,d:1,v:.2,at:i*.09})},
 clique:d=>tom({dest:d,tipo:'triangle',f:620,d:.06,v:.1}),
 lanterna:d=>chiado({dest:d,f:3500,q:8,d:.03,v:.35}),
 // bicicleta
 montar:[d=>{tom({dest:d,tipo:'triangle',f:260,ate:200,d:.12,v:.2});for(let i=0;i<6;i++)chiado({dest:d,f:R_(2500,4200),q:9,d:.015,v:.16,at:.08+i*.045})}],
 corrente:[d=>{for(let i=0;i<4;i++)chiado({dest:d,f:R_(2200,3600),q:11,d:.012,v:.13,at:i*R_(.04,.055)})},d=>{chiado({dest:d,f:R_(700,950),q:8,d:.07,v:.1});for(let i=0;i<3;i++)chiado({dest:d,f:R_(3000,4800),q:12,d:.01,v:.12,at:.02+i*.06})},d=>{if(Math.random()<.35)tom({dest:d,tipo:'sawtooth',f:R_(900,1100),ate:R_(1250,1500),d:.13,v:.05,filtro:'bandpass',corte:2200,q:14});chiado({dest:d,f:R_(2000,3000),q:10,d:.016,v:.13})}],
 // trim-trim, fom-fom e a corneta rouca
 motor:[d=>{tom({dest:d,tipo:'sawtooth',f:R_(52,60),ate:38,d:.12,v:.34,a:.004,corte:420,q:5});chiado({dest:d,f:R_(120,170),q:2,d:.06,v:.18})}],
 motorliga:[d=>{for(let i=0;i<5;i++)tom({dest:d,tipo:'sawtooth',f:34+i*9,ate:30+i*8,d:.16,v:.4,at:i*.09,a:.01,corte:500,q:6});chiado({dest:d,f:300,q:1.5,d:.35,v:.2,at:.4})}],
 buzina:[d=>{for(const at of[0,.09,.18,.42,.51,.6]){tom({dest:d,tipo:'triangle',f:2090,d:.22,v:.24,at,a:.002});tom({dest:d,f:3150,d:.16,v:.1,at,a:.002})}},d=>{for(const[at,f]of[[0,330],[.27,262]])for(const k of[1,1.5])tom({dest:d,tipo:'sawtooth',f:f*k,ate:f*k*.94,d:.22,v:.28/k,at,a:.02,corte:1700,q:5})},d=>{tom({dest:d,tipo:'square',f:196,ate:233,d:.5,v:.3,a:.05,vib:31,prof:.06,filtro:'bandpass',corte:1100,q:2});chiado({dest:d,f:900,q:3,d:.45,v:.12,a:.08})}],
 bikecai:[d=>{pancada(d,.8);metal(d,.35,.55);for(const at of[0,.23,.37])tom({dest:d,tipo:'triangle',f:R_(1850,2150),d:.35,v:.17,at,a:.002});for(let i=0;i<14;i++)chiado({dest:d,f:R_(2500,4500),q:10,d:.012,v:.14,at:.45+i*(.04+i*.006)})}],
 bikeergue:[d=>{metal(d,.14,.4);chiado({dest:d,f:600,ate:1400,q:2,d:.4,v:.18,a:.1})}],
 bikeforca:[d=>{garganta({dest:d,f:[150,205,170],d:.32,v:.32,boca:'ua',rouco:.04,sopro:.6,a:.04});tom({dest:d,tipo:'sawtooth',f:R_(80,110),ate:R_(150,190),d:.3,v:.14,filtro:'bandpass',corte:1200,q:13})},d=>{garganta({dest:d,f:[190,150],d:.3,v:.3,boca:'au',sopro:.9,a:.03});for(let i=0;i<4;i++)chiado({dest:d,f:R_(2500,4000),q:9,d:.014,v:.15,at:i*.05})}],
 bikepe:[d=>{pancada(d,.5);tom({dest:d,tipo:'triangle',f:1980,d:.5,v:.18,at:.08,a:.002});chiado({dest:d,f:400,ate:1400,d:.2,v:.16,at:.1,a:.06})}],
 ofego:[d=>{garganta({dest:d,mudo:true,f:[200],d:.32,v:.36,boca:'ea',sopro:1,a:.1});garganta({dest:d,at:.42,f:[150,125],d:.28,v:.22,boca:'au',sopro:.9,a:.05})},d=>{chiado({dest:d,f:900,ate:1700,q:2,d:.3,v:.28,a:.14});garganta({dest:d,at:.4,mudo:true,f:[180],d:.34,v:.3,boca:'ou',sopro:1,a:.06})}],
 anoitece:d=>sino(d),
 amanhece:d=>{for(const[at,f,dur]of[[0,620,.18],[.24,780,.2],[.5,930,.75]])garganta({dest:d,at,f:[f,f*1.12,f*.8],d:dur,v:.22,boca:'ioo',rouco:.07,sopro:.3,a:.03})},
 abate:[d=>{chiado({dest:d,f:1600,ate:300,q:1.2,d:.11,v:.5,filtro:'lowpass'});tom({dest:d,f:140,ate:60,d:.09,v:.3})},d=>{chiado({dest:d,f:2800,ate:500,q:3,d:.07,v:.4});chiado({dest:d,f:600,ate:200,q:2,d:.16,v:.4,at:.03,filtro:'lowpass'})},d=>{for(let i=0;i<3;i++)chiado({dest:d,f:R_(700,2400),q:5,d:.03,v:.4,at:i*.025});tom({dest:d,f:95,ate:50,d:.12,v:.3})}],
 // portas
 abrir:[d=>{ranger(d);tom({dest:d,tipo:'square',f:700,ate:520,d:.05,v:.15})},d=>{tom({dest:d,tipo:'sawtooth',f:40,ate:150,d:1,v:.45,a:.12,filtro:'bandpass',corte:1100,q:15});chiado({dest:d,f:2400,q:7,d:.04,v:.3})}],
 fechar:[d=>{tom({dest:d,tipo:'sawtooth',f:120,ate:50,d:.35,v:.3,filtro:'bandpass',corte:900,q:13});pancada(d,.9,.3);tom({dest:d,tipo:'square',f:900,d:.03,v:.12,at:.42})},d=>{pancada(d,1.1,.12);tom({dest:d,tipo:'square',f:640,d:.04,v:.14,at:.28})}],
 batida:[d=>{pancada(d,1.1);pancada(d,.9,.19)},d=>{pancada(d,1.3);chiado({dest:d,f:1900,q:5,d:.13,v:.3,at:.02})},d=>{for(let i=0;i<3;i++)pancada(d,.75+i*.18,i*.15)},d=>{chiado({dest:d,f:1300,ate:600,q:9,d:.6,v:.45,a:.1});tom({dest:d,tipo:'sawtooth',f:55,ate:90,d:.5,v:.35,filtro:'bandpass',corte:800,q:12})}],
 // ataques das criaturas
 feitico:[d=>{tom({dest:d,tipo:'triangle',f:220,ate:880,d:.45,v:.3,a:.12,vib:22,prof:.12});chiado({dest:d,f:900,ate:4200,q:6,d:.45,v:.3,a:.15})},d=>{for(let i=0;i<6;i++)tom({dest:d,tipo:'triangle',f:R_(500,1500),ate:R_(200,700),d:.2,v:.16,at:i*.055});chiado({dest:d,f:3000,ate:700,q:4,d:.5,v:.25})}],
 praga:d=>{tom({dest:d,tipo:'sawtooth',f:62,ate:170,d:1,v:.4,a:.6,corte:900,vib:14,prof:.15});chiado({dest:d,f:400,ate:2200,q:7,d:1,v:.35,a:.7})},
 arremesso:[d=>{for(let i=0;i<5;i++)chiado({dest:d,f:R_(900,2000),q:3,d:.05,v:.3,at:i*.065})},d=>chiado({dest:d,f:700,ate:2800,q:5,d:.4,v:.4,a:.08})],
 rato:[
  d=>{for(let i=0,n=N_(2,4);i<n;i++)tom({dest:d,tipo:'triangle',f:R_(2600,3600),ate:R_(1700,2300),d:R_(.04,.09),v:.2,at:i*R_(.07,.12),vib:40,prof:.08});for(let i=0;i<8;i++)chiado({dest:d,f:R_(1800,3200),q:3,d:.015,v:.12,at:i*.035})},
  d=>{tom({dest:d,tipo:'triangle',f:R_(3400,4100),ate:R_(2100,2600),d:R_(.28,.42),v:.2,vib:55,prof:.1,a:.02})},
  d=>{for(let i=0,n=N_(10,18);i<n;i++){chiado({dest:d,f:R_(3200,5200),q:11,d:.012,v:.2,at:i*R_(.03,.05)});if(i%4===0)tom({dest:d,tipo:'square',f:R_(2200,2900),d:.025,v:.06,at:i*.042})}},
  d=>{chiado({dest:d,f:R_(5200,6500),ate:3200,q:4,d:.3,v:.24,a:.03});tom({dest:d,tipo:'triangle',f:2000,ate:3300,d:.09,v:.16,at:.26})},
  d=>{for(const at of[0,.14,.36])tom({dest:d,f:R_(2900,3300),ate:R_(4200,4800),d:.07,v:.18,at,vib:70,prof:.05})}],
 patinhas:[d=>{for(let i=0;i<14;i++)chiado({dest:d,f:R_(3800,6500),q:6,d:.012,v:.14,at:i*R_(.022,.034)})},d=>{for(let i=0;i<24;i++)chiado({dest:d,f:R_(2200,3800),q:9,d:.008,v:.13,at:i*.016+R_(0,.01)})},d=>{for(let i=0;i<8;i++)chiado({dest:d,f:R_(4500,7500),q:12,d:.02,v:.16,at:i*R_(.05,.09)});chiado({dest:d,f:6000,ate:4000,q:3,d:.35,v:.07,a:.1})}],
 asas:[d=>{for(let i=0;i<7;i++)chiado({dest:d,f:R_(500,900),q:1,d:.06,v:.3,at:i*.085,filtro:'lowpass'})},d=>{let q=0;for(let i=0;i<9;i++){chiado({dest:d,f:R_(800,1300),q:1.4,d:.045,v:.26-i*.018,at:q,filtro:'lowpass'});q+=.062+i*.006}tom({dest:d,f:3900,ate:3100,d:.08,v:.05,at:.2})}],
 corvo:[
  d=>{for(let i=0;i<3;i++){tom({dest:d,tipo:'sawtooth',f:R_(620,700),ate:430,d:.22,v:.3,at:i*.3,vib:46,prof:.2,filtro:'bandpass',corte:1500,q:2});chiado({dest:d,f:1700,q:2,d:.2,v:.18,at:i*.3})}},
  d=>{tom({dest:d,tipo:'sawtooth',f:760,ate:390,d:.55,v:.32,vib:38,prof:.22,filtro:'bandpass',corte:1300,q:2});chiado({dest:d,f:1400,ate:800,q:2,d:.5,v:.18})},
  d=>{for(let i=0;i<12;i++)tom({dest:d,tipo:'square',f:R_(260,330),d:.03,v:.18,at:i*.048,filtro:'bandpass',corte:1900,q:3})},
  d=>{for(const[at,f]of[[0,540],[.24,470]])garganta({dest:d,at,f:[f,f*.72],d:.19,v:.3,boca:'ao',rouco:.16,sopro:.6,a:.015})}]};
function unhas(d){let q=0;for(let i=0,n=N_(3,5);i<n;i++){const dur=R_(.25,.6);chiado({dest:d,f:R_(2200,3200),ate:R_(900,1500),q:9,d:dur,v:.5,at:q,a:.03});for(let k=0;k<dur*22;k++)chiado({dest:d,f:R_(3000,5200),q:12,d:.012,v:.22,at:q+k/22});q+=dur+R_(.15,.5)}}
function agonia(d){const a=R_(.9,1.15);garganta({dest:d,f:[300*a,690*a,720*a,380*a,210*a],d:2.6,v:.5,boca:'uaaou',vib:R_(7,11),prof:.09,rouco:.14,sopro:.5,a:.3});for(let i=0;i<3;i++)pancada(d,.5,1.1+i*.42)}
function riso(d){const a=R_(.9,1.1);for(let i=0;i<9;i++)for(const k of[1,.5])garganta({dest:d,at:i*(.2+i*.012),f:[(150-i*7)*a*k,(112-i*5)*a*k],d:.15,v:.42,boca:i%2?'oa':'ao',rouco:.16,sopro:.45,a:.012})}
function coro(d){for(const[f,v]of[[174.6,.2],[185,.18],[261.6,.14],[370,.1],[392,.08]])garganta({dest:d,f:[f,f*1.01,f*.94],d:5.2,v,boca:'uoau',vib:R_(3.5,5.5),prof:.025,sopro:.16,a:2.2})}
// estrondo de filme: o ar sugado de volta e o baque
function abismo(d){chiado({dest:d,f:200,ate:5200,q:2,d:1.5,v:.42,a:1.42});tom({dest:d,f:130,ate:22,d:2.8,v:1,at:1.5,a:.006});pancada(d,1.4,1.5);for(const f of[58,61.7,87])tom({dest:d,tipo:'sawtooth',f,ate:f*.8,d:2.6,v:.22,at:1.5,corte:420,q:6})}
// coisas que acontecem perto demais: secas, de um lado só
const PERTO=[
 function noOuvido(d){sussurrar(d,1.5)},
 function respiraAtras(d){respirar(d)},
 function chegando(d){for(let i=0;i<8;i++){chiado({dest:d,f:R_(220,420),q:1.2,d:.09,v:.12+i*i*.012,at:i*(.42-i*.02),filtro:'lowpass'})}garganta({dest:d,at:3,mudo:true,f:[200],d:.7,v:.5,boca:'ae',sopro:1,a:.15})},
 function estalo(d){for(let i=0;i<5;i++)chiado({dest:d,f:R_(900,2100),q:7,d:.03,v:.6,at:i*R_(.06,.12)});gemer(d)},
 function riscando(d){unhas(d)},
 function crianca(d){rirCrianca(d)}];
function junto(){const l=Math.random()<.5?-1:1;const f=escolher('perto',PERTO);f(rota(R_(.45,.7),l*R_(.65,1),.25));return f.name}
function espanto(d){for(const f of[466,493.9,698.5,740,987.8])tom({dest:d,tipo:'sawtooth',f,ate:f*1.06,d:1.15,v:.075,a:.015,vib:R_(8,14),prof:.022,corte:5200});tom({dest:d,f:96,ate:28,d:1.2,v:.85,a:.005});chiado({dest:d,f:3600,ate:300,q:1,d:.7,v:.35})}
// sons soltos na escuridão, ao longe
const NOITE=[[(d)=>CHOROS[Math.random()*CHOROS.length|0](d,1),3],[gritar,2],[sussurrar,3],[gemer,2],[ranger,2],[rirCrianca,1],[sino,1],[coruja,2],[uivar,2],
 [correntes,2],[trovao,1],[passosCorrendo,2],[respirar,2],[caixinha,1],[assobio,1],[gotas,1],[arrastar,2],[risadaBruxa,1],[motosserraLonge,1],[d=>trem(d,.5,3),1],[d=>{pancada(d);pancada(d,.8,.34);pancada(d,1,.68)},2],[d=>metal(d,.4,2.2),1],[unhas,2],[agonia,2],[riso,2],[coro,1],[abismo,1]];
let espera=5,ultimo=null,esperaPerto=35;
function longe(dist){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=dist;f.connect(rota(R_(.34,.62),R_(-.9,.9),1.5));return f}
function assombro(){const l=NOITE.filter(x=>x[0]!==ultimo),total=l.reduce((s,x)=>s+x[1],0);let k=Math.random()*total;for(const[f,p]of l)if((k-=p)<=0){ultimo=f;f(longe(f===sussurrar||f===caixinha?4200:R_(1300,2800)));return f.name}}
// ---------- voz de cada criatura: várias falas por bicho ----------
const estalos=(d,n,f0,f1,v,q,p0,p1)=>{for(let i=0;i<n;i++)chiado({dest:d,f:R_(f0,f1),q,d:.03,v,at:i*R_(p0,p1)})};
const rugido=(d,f,t,v,vib)=>{garganta({dest:d,f:[f,f*1.35,f*.7],d:t,v,boca:'oau',vib,prof:.1,rouco:.16,sopro:.4,a:.1});tom({dest:d,tipo:'sawtooth',f:f*.5,ate:f*.35,d:t,v:v*.6,corte:600,q:5})};
const VOZES={
 zumbi:[d=>{gemer(d);chiado({dest:d,f:420,q:3,d:1,v:.1,a:.3})},d=>{garganta({dest:d,f:[95,180,140],d:.8,v:.55,boca:'aa',vib:12,prof:.11,rouco:.13,sopro:.45,a:.08})},d=>{for(let i=0;i<3;i++)garganta({dest:d,at:i*.34,f:[130-i*10,92],d:.27,v:.45,boca:i%2?'uo':'au',rouco:.15,sopro:.6,a:.04})},d=>{chiado({dest:d,f:350,ate:700,q:5,d:.7,v:.35,a:.25});garganta({dest:d,at:.5,f:[75,100,60],d:1.4,v:.5,boca:'uu',rouco:.1,sopro:.4,a:.4})}],
 esqueleto:[d=>estalos(d,9,1600,3200,.6,9,.05,.09),d=>{estalos(d,18,2400,4200,.5,14,.022,.036);tom({dest:d,tipo:'square',f:150,ate:90,d:.12,v:.16,at:.6})},d=>{for(let i=0;i<4;i++){tom({dest:d,tipo:'triangle',f:R_(380,640),d:.08,v:.35,at:i*.21});chiado({dest:d,f:R_(1800,2800),q:10,d:.025,v:.45,at:i*.21})}},d=>{estalos(d,6,900,1500,.7,7,.1,.18);sussurrar(d,.35)}],
 aranha:[d=>{chiado({dest:d,f:5200,ate:3000,q:2,d:.7,v:.3,a:.1});for(let i=0;i<7;i++)tom({dest:d,tipo:'square',f:R_(900,1400),d:.025,v:.08,at:i*.06})},d=>{chiado({dest:d,f:3200,ate:7000,q:3,d:.45,v:.34,a:.06});chiado({dest:d,f:2600,ate:5200,q:3,d:.4,v:.26,at:.5,a:.05})},d=>{for(let i=0;i<16;i++)tom({dest:d,tipo:'square',f:i%2?680:1150,d:.018,v:.09,at:i*.037,filtro:'bandpass',corte:2100,q:3})},d=>{tom({dest:d,tipo:'sawtooth',f:1500,ate:2600,d:.5,v:.12,vib:48,prof:.16,corte:4000});estalos(d,10,3500,6000,.25,12,.02,.05)}],
 mumia:[d=>{tom({dest:d,tipo:'sawtooth',f:58,ate:80,d:1.6,v:.45,a:.5,corte:300,q:8});chiado({dest:d,f:900,q:1,d:1.2,v:.1,a:.4})},d=>{garganta({dest:d,f:[70,92,64],d:2,v:.5,boca:'uou',vib:3,prof:.05,rouco:.05,sopro:.55,a:.7})},d=>{chiado({dest:d,f:1400,ate:500,q:1.5,d:.9,v:.3,a:.3});garganta({dest:d,at:.7,mudo:true,f:[100],d:1,v:.4,boca:'au',sopro:1,a:.4})},d=>{for(let i=0;i<3;i++)chiado({dest:d,f:R_(600,1200),q:6,d:.3,v:.26,at:i*.42,a:.12});tom({dest:d,tipo:'sawtooth',f:90,ate:55,d:1.2,v:.3,corte:340,q:9})}],
 fantasma:[d=>{garganta({dest:d,f:[420,660,610,400],d:2.4,v:.3,boca:'uou',vib:5,prof:.05,sopro:.5,a:.8});sussurrar(d,.5)},d=>{sussurrar(d,.9);tom({dest:d,f:880,ate:660,d:2,v:.07,vib:4,prof:.04,a:.7})},d=>{garganta({dest:d,f:[700,880,520],d:1.8,v:.24,boca:'iuu',vib:6,prof:.08,sopro:.6,a:.5});garganta({dest:d,at:.2,f:[466,590,350],d:1.8,v:.2,boca:'uou',sopro:.6,a:.5})},d=>{chiado({dest:d,f:300,ate:3000,q:9,d:1.5,v:.35,a:1.2});garganta({dest:d,at:1.35,f:[900,500],d:.5,v:.3,boca:'au',sopro:.5,a:.03})}],
 bruxa:[d=>risadaBruxa(d,1.05),d=>{const a=R_(.9,1.1);garganta({dest:d,f:[430*a,780*a,900*a,520*a],d:1.5,v:.38,boca:'ieeu',vib:8,prof:.07,rouco:.06,sopro:.35,a:.1})},d=>{sussurrar(d,.8);for(let i=0;i<4;i++)garganta({dest:d,at:1+i*.16,f:[640,470],d:.12,v:.3,boca:'ei',rouco:.08,sopro:.4,a:.01})},d=>{for(let i=0;i<5;i++)garganta({dest:d,at:i*.28,f:[R_(300,420),R_(260,520)],d:.24,v:.34,boca:['ao','ei','ua','io','ea'][i],rouco:.07,sopro:.4,a:.03})},(d)=>CHOROS[3](d,.8)],
 palhaco:[d=>{for(let i=0;i<6;i++)tom({dest:d,tipo:'square',f:i%2?330:440,ate:i%2?280:520,d:.13,v:.14,at:i*.16,corte:1800,q:6})},d=>{for(let i=0;i<8;i++)garganta({dest:d,at:i*.15,f:[260+(i%3)*70,200+(i%3)*50],d:.12,v:.42,boca:i%2?'ao':'oa',rouco:.05,sopro:.3,a:.012})},d=>{tom({dest:d,tipo:'square',f:290,ate:380,d:.18,v:.22,corte:1500,q:5});tom({dest:d,tipo:'square',f:230,ate:180,d:.35,v:.22,at:.24,corte:1200,q:5})},d=>{caixinha(d);rirCrianca(d)}],
 chorona:[d=>CHOROS[0](d,1.2),d=>CHOROS[1](d,1.2),d=>CHOROS[2](d,1.2),d=>CHOROS[4](d,1.2)],
 grito:[d=>{gritar(d,1.2);gritar(d,.8,.06);chiado({dest:d,f:2600,q:1.5,d:1,v:.2})},d=>{for(const k of[1,1.27])garganta({dest:d,f:[700*k,1250*k,1100*k,520*k],d:1.7,v:.5,boca:'iaao',vib:15,prof:.09,rouco:.12,sopro:.55,a:.03})}],
 enfermeira:[d=>{for(let i=0;i<5;i++)chiado({dest:d,f:R_(500,900),q:12,d:.09,v:.7,at:i*R_(.12,.2)});tom({dest:d,tipo:'sawtooth',f:300,ate:180,d:.6,v:.14,vib:23,corte:1200})},d=>{respirar(d);estalos(d,4,1800,2600,.4,12,.2,.4)},d=>{garganta({dest:d,f:[520,480,610,300],d:1.1,v:.3,boca:'iuee',vib:19,prof:.14,rouco:.1,sopro:.6,a:.05})},d=>{for(let i=0;i<2;i++)tom({dest:d,tipo:'square',f:R_(1700,2100),d:.06,v:.13,at:i*.18});chiado({dest:d,f:900,q:9,d:.8,v:.45,at:.4,a:.3})}],
 lobisomem:[d=>{tom({dest:d,tipo:'sawtooth',f:190,ate:520,d:.8,v:.35,a:.2,vib:6,corte:1500,q:4});tom({dest:d,tipo:'sawtooth',f:520,ate:240,d:1.1,v:.3,at:.8,vib:7,corte:1300,q:4})},d=>uivar(d),d=>{rugido(d,120,1,.55,31);},d=>{for(let i=0;i<3;i++)garganta({dest:d,at:i*.28,f:[310,170],d:.16,v:.55,boca:'ao',rouco:.2,sopro:.5,a:.012})},d=>{for(let i=0;i<5;i++)chiado({dest:d,f:R_(300,650),q:3,d:.14,v:.4,at:i*.19,a:.05});rugido(d,85,1.2,.35,38)}],
 vampiro:[d=>{chiado({dest:d,f:3800,ate:1200,q:2,d:.6,v:.35,a:.05});tom({dest:d,tipo:'sawtooth',f:130,ate:90,d:.7,v:.22,corte:600})},d=>{sussurrar(d,.7);garganta({dest:d,at:.6,f:[120,98],d:.9,v:.35,boca:'ou',sopro:.3,a:.2})},d=>{for(let i=0;i<4;i++)garganta({dest:d,at:i*.22,f:[165-i*12,125-i*9],d:.17,v:.38,boca:'ao',rouco:.03,sopro:.4,a:.015})},d=>{chiado({dest:d,f:6500,ate:2400,q:3,d:.9,v:.35,a:.02});tom({dest:d,f:2800,ate:4200,d:.2,v:.07,at:.8})}],
 latido:d=>{for(let i=0;i<2;i++){tom({dest:d,tipo:'sawtooth',f:430-i*40,ate:190,d:.13,v:.32,a:.012,at:i*.19,corte:1500});chiado({dest:d,f:900,ate:500,q:2,d:.1,v:.14,at:i*.19,a:.01})}},
 serraMarcha:d=>{tom({dest:d,tipo:'sawtooth',f:46,ate:50,d:1,v:.2,a:.05,vib:26,prof:.3,corte:700});tom({dest:d,tipo:'square',f:92,ate:98,d:1,v:.07,a:.05,vib:22,prof:.35,corte:900});chiado({dest:d,f:700,ate:900,q:2,d:1,v:.05,a:.1})},
 serraGira:d=>{tom({dest:d,tipo:'sawtooth',f:110,ate:190,d:.95,v:.38,a:.04,vib:38,prof:.25,corte:2300});tom({dest:d,tipo:'square',f:165,ate:290,d:.95,v:.16,a:.04,vib:33,prof:.3,corte:1800});chiado({dest:d,f:1500,ate:3000,q:3,d:.9,v:.2,a:.03})},
 serra:d=>{tom({dest:d,tipo:'sawtooth',f:70,ate:170,d:.5,v:.4,a:.03,vib:34,prof:.25,corte:2100});tom({dest:d,tipo:'square',f:105,ate:230,d:.45,v:.16,a:.03,vib:29,prof:.3,corte:1600});chiado({dest:d,f:1300,ate:2600,q:3,d:.4,v:.18,a:.02})},
 lenhador:[d=>{tom({dest:d,tipo:'sawtooth',f:62,ate:128,d:1.5,v:.45,a:.2,vib:31,prof:.22,corte:1900});tom({dest:d,tipo:'square',f:93,ate:190,d:1.5,v:.2,a:.25,vib:27,prof:.3,corte:1400})},d=>motosserraLonge(d),d=>{for(let i=0;i<4;i++)tom({dest:d,tipo:'sawtooth',f:55,ate:75,d:.13,v:.5,at:i*.2,vib:36,prof:.3,corte:900})},d=>{rugido(d,90,1.1,.45,17)}],
 remendado:[d=>{tom({dest:d,tipo:'sawtooth',f:95,ate:60,d:.9,v:.5,a:.1,corte:420,q:9,vib:11});tom({dest:d,f:700,ate:660,d:.3,v:.12,at:.6})},d=>{rugido(d,100,1.4,.55,9)},d=>{for(let i=0;i<2;i++)garganta({dest:d,at:i*.55,f:[140,88],d:.45,v:.5,boca:'uo',rouco:.08,sopro:.35,a:.1})},d=>{correntes(d);gemer(d)}],
 demonio:[d=>{tom({dest:d,tipo:'sawtooth',f:52,ate:38,d:1.5,v:.65,a:.15,corte:700,q:7,vib:17,prof:.18});tom({dest:d,tipo:'square',f:104,ate:70,d:1.3,v:.25,corte:900,vib:13})},d=>{rugido(d,68,1.8,.65,23);chiado({dest:d,f:200,ate:900,d:1.6,v:.3,a:.5,filtro:'lowpass'})},d=>{for(let i=0;i<5;i++)garganta({dest:d,at:i*.24,f:[98-i*6,70-i*4],d:.2,v:.55,boca:'oa',rouco:.13,sopro:.35,a:.015})},d=>{sussurrar(d,1);for(const k of[1,.5])garganta({dest:d,at:.3,f:[160*k,130*k,170*k],d:1.6,v:.3,boca:'aoe',rouco:.08,sopro:.4,a:.2})}],
 carrasco:[d=>{tom({dest:d,tipo:'sawtooth',f:44,d:1.4,v:.55,a:.3,corte:260,q:10});for(let i=0;i<4;i++)tom({dest:d,tipo:'square',f:R_(900,2300),d:.2,v:.07,at:.3+i*.18,filtro:'bandpass',corte:1800,q:8})},d=>arrastar(d),d=>{respirar(d);tom({dest:d,tipo:'sawtooth',f:50,ate:42,d:2,v:.35,corte:240,q:8,a:.5})},d=>{correntes(d);rugido(d,60,1.1,.45,7)}]};
function tocar(nome,vol=1,pan=0){if(!c||mudo||vol<.02)return;let f=EFEITOS[nome];if(!f)return;if(Array.isArray(f))f=escolher(nome,f);f(rota(vol,pan,.25))}
function voz(tipo,vol=1,pan=0){if(!c||mudo||vol<.02)return;const l=VOZES[tipo];if(!l)return;escolher('v'+tipo,l)(rota(vol*.85,pan,1.1));
 if(GRAVES.includes(tipo)){const d=rota(vol*.45,pan,1);garganta({dest:d,f:[R_(52,70),R_(70,96),R_(40,55)],d:R_(.9,1.6),v:.6,boca:'uoau',vib:R_(22,31),prof:.14,rouco:.2,sopro:.4,a:.18})}}
const GRAVES=['zumbi','lobisomem','demonio','carrasco','remendado','lenhador','vampiro'];
// ---------- pranto: um choro que não para, preso a quem chora ----------
const prantos=new Map();
function pranto(id,vol,pan=0,agudo=0){if(!c||mudo)return;const t=c.currentTime;let p=prantos.get(id);
 if(!p){const g=c.createGain(),s=c.createStereoPanner?c.createStereoPanner():null,e=c.createGain();g.gain.value=.0001;e.gain.value=.7;if(s){g.connect(s);s.connect(efx);s.connect(e)}else{g.connect(efx);g.connect(e)}e.connect(envio);p={g,s,prox:t,ultimo:-1};prantos.set(id,p)}
 p.visto=t;p.g.gain.setTargetAtTime(Math.max(.0001,vol),t,.18);if(p.s)p.s.pan.setTargetAtTime(Math.max(-1,Math.min(1,pan)),t,.1);
 // a próxima frase começa antes de a anterior acabar: não há silêncio
 if(t>=p.prox-.22){let i=Math.random()*CHOROS.length|0;if(i===p.ultimo)i=(i+1)%CHOROS.length;p.ultimo=i;const dur=CHOROS[i](p.g,1.1+agudo*.5);
  garganta({dest:p.g,f:[330+agudo*180,350+agudo*200,320+agudo*170],d:dur+.35,v:.1+agudo*.07,boca:'uu',vib:6+agudo*5,prof:.05+agudo*.04,sopro:.25,a:.25});p.prox=t+dur+Math.max(0,.12-agudo*.1)}}
function calarPrantos(){if(!c)return;const t=c.currentTime;for(const[id,p]of prantos)if(t-p.visto>.3){p.g.gain.setTargetAtTime(.0001,t,.09);prantos.delete(id);setTimeout(()=>p.g.disconnect(),900)}}
// perigo 0..1: aumenta cordas, base grave e batimento
function atualizar(dt,perigo){if(!c)return;calarPrantos();nivel+=(perigo-nivel)*Math.min(1,dt*(perigo>nivel?1.8:.5));const t=c.currentTime,n=nivel;
 corda.gain.setTargetAtTime(n*n*.17,t,.25);drone.gain.setTargetAtTime(.05+n*.13,t,.3);vento.g.gain.setTargetAtTime(.1+Math.sin(t*.23)*.04,t,.5);vento.f.frequency.setTargetAtTime(330+Math.sin(t*.11)*140+n*200,t,.5);
 batida-=dt;if(batida<=0&&n>.18){batida=1.15-n*.72;const d=rota(.5+n*.8,0,0);tom({dest:d,f:64,ate:34,d:.16,v:.8});tom({dest:d,f:56,ate:30,d:.2,v:.6,at:.19})}
 espera-=dt;if(espera<=0){espera=R_(4,11)-n*2;assombro()}
 esperaPerto-=dt;if(esperaPerto<=0){esperaPerto=R_(28,70);junto()}
 prox-=dt;if(prox<=0){prox=R_(3.5,8)-n*2.5;const d=rota(.5,R_(-.8,.8),1),k=Math.random();if(n>.4){if(k<.5)tom({dest:d,tipo:'sawtooth',f:R_(600,900),ate:R_(300,500),d:1.6,v:.07,a:.6,vib:9,corte:2400});else if(k<.75)for(const f of[185,196])tom({dest:d,tipo:'sawtooth',f,d:1.8,v:.07,a:1.2,corte:1500});else{pancada(d,.35);pancada(d,.25,.3)}}
  else if(k<.3){const f=[110,116.5,164.8,155.6][Math.random()*4|0];tom({dest:d,tipo:'triangle',f:f*2,d:3,v:.07,a:.02});tom({dest:d,f:f*4.02,d:2,v:.03})}else if(k<.55){tom({dest:d,f:R_(330,420),ate:R_(250,300),d:.5,v:.06,a:.1,vib:8});tom({dest:d,f:R_(330,400),ate:260,d:.6,v:.05,at:.65,a:.1,vib:8})}
  else if(k<.8){for(let i=0;i<N_(5,11);i++)tom({dest:d,f:R_(4100,4600),d:.03,v:.035,at:i*.075})}else chiado({dest:d,f:R_(250,500),ate:R_(700,1300),q:8,d:2.6,v:.09,a:1.3})}}
function alternar(){mudo=!mudo;if(c)c.geral.gain.setTargetAtTime(mudo?0:MIX.geral,c.currentTime,.1);return mudo}
function mix(k,v){MIX[k]=v;try{localStorage.setItem('disgraca.mix',JSON.stringify(MIX))}catch(e){}if(!c)return;if(k==='geral'&&!mudo)c.geral.gain.value=v;if(k==='musica'&&mus)mus.gain.value=v;if(k==='efeitos'&&efx)efx.gain.value=v}
return{mix,carregarSustos,get gravados(){return GRAVADOS.length},iniciar,tocar,voz,atualizar,alternar,assombro,susto,pranto,SUSTOS:SUSTOS.length,get lista(){return{efeitos:Object.keys(EFEITOS),vozes:Object.keys(VOZES),noite:NOITE.length}},
 // usado nos testes: toca cada versão de cada som uma vez
 ensaio(){if(!c)iniciar();let n=0;const d=()=>rota(.01,0,0);for(const k in EFEITOS)for(const f of[].concat(EFEITOS[k])){f(d());n++}for(const k in VOZES)for(const f of VOZES[k]){f(d());n++}for(const[f]of NOITE){f(d());n++}for(const f of SUSTOS){f(d(),1.2);n++}for(const f of CHOROS){f(d(),1);n++}return n},
 get tensao(){return nivel},get ligado(){return!!c}}})();
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{som.iniciar();som.carregarSustos()});
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))som.tocar('clique',.7)});
