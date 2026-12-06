'use strict';
// Camadas de animação por cima da pose base: pulo em fases, aterrissagem, rolamento, peso do corpo,
// arma guardada nas costas e molas nas juntas (nada muda de pose num estalo). Usado por posar(), em anim.js.
const trecho=(k,a,b)=>suave(clamp((k-a)/(b-a),0,1));
// leva um giro da junta até um valor, na proporção k
const levar=(o,e,v,k)=>o.rotation[e]+=(v-o.rotation[e])*k;

// parado, o peso passa de uma perna para a outra e o peito respira
function descanso(b,t,w,op){const rg=b.rg,k=(1-w)*(op.ler>0||op.conj>0||op.morte>0?0:1);if(k<.02)return;
 const s=Math.sin(t*.57+b.pe),r=Math.sin(t*1.9+b.pe),vivo=b.tipo==='heroi'?1:.7;
 rg.hips.rotation.z+=s*.04*k*vivo;rg.hips.position.x+=s*.022*k*vivo;rg.spine.rotation.z-=s*.032*k*vivo;rg.head.rotation.z-=s*.012*k;
 rg.legL.hp.rotation.z-=s*.038*k*vivo;rg.legR.hp.rotation.z-=s*.038*k*vivo;
 const solta=Math.max(0,s),outra=Math.max(0,-s);rg.legL.kn.rotation.x+=solta*.14*k;rg.legL.hp.rotation.x-=solta*.07*k;rg.legR.kn.rotation.x+=outra*.14*k;rg.legR.hp.rotation.x-=outra*.07*k;
 rg.chest.rotation.x+=r*.022*k;rg.head.rotation.x-=r*.012*k;rg.armL.sh.rotation.z-=(r*.5+.5)*.035*k;rg.armR.sh.rotation.z+=(r*.5+.5)*.035*k;rg.armL.el.rotation.x-=(.1+r*.03)*k;rg.armR.el.rotation.x-=(.1-r*.02)*k}

// o corpo se inclina na curva, ao arrancar e ao frear
function embalo(b,dt,vel,w,c){const rg=b.rg,m=b.h.matrixWorld.elements,ry=Math.atan2(m[8],m[10]),s=Math.max(dt,1e-3);
 const giro=b.ryAnt===undefined?0:clamp(Math.atan2(Math.sin(ry-b.ryAnt),Math.cos(ry-b.ryAnt))/s,-9,9),acel=b.vAnt===undefined?0:clamp((Math.min(vel,9)-b.vAnt)/s,-30,30);
 b.ryAnt=ry;b.vAnt=Math.min(vel,9);b.curva=(b.curva||0)+(giro-(b.curva||0))*(1-Math.exp(-dt*6));b.arranco=(b.arranco||0)+(acel-(b.arranco||0))*(1-Math.exp(-dt*5));
 const lado=clamp(b.curva*.032,-.17,.17)*w*(.5+c),frente=clamp(b.arranco*.016,-.2,.22);
 b.eixo.rotation.z-=lado;const e_=b.espelho?-1:1;rg.spine.rotation.z+=lado*.35*e_;rg.head.rotation.z+=lado*.45*e_;rg.head.rotation.y+=clamp(b.curva*.05,-.35,.35)*w*e_;
 rg.spine.rotation.x+=frente;rg.head.rotation.x-=frente*.6;rg.armL.sh.rotation.x+=frente*.8;rg.armR.sh.rotation.x+=frente*.8}

// pulo: impulso esticado, encolhe no alto, pernas buscam o chão na descida e o corpo absorve a chegada
function pulo(b,t,dt,w,op){const rg=b.rg,noAr=op.pulo>0,L=rg.legL,Rr=rg.legR,A=rg.armL,D=rg.armR;
 if(noAr){if(!b.noAr){b.tAr=0;b.passada=Math.sin(b.fase)>0?1:-1;b.corrida=w}b.tAr+=dt;b.vyUlt=op.vy===undefined?0:op.vy}
 else if(b.noAr){b.pouso=.42;b.pousoF=clamp(-(b.vyUlt||-4)/5,.45,1.25)}
 b.noAr=noAr;
 if(noAr){const k=Math.min(1,.35+b.tAr*9),s=clamp((b.vyUlt||0)/5.6,-1,1),sobe=Math.max(0,s),desce=Math.max(0,-s),alto=1-Math.abs(s),corre=clamp(b.corrida,0,1);
  const frente=b.passada>0?L:Rr,tras=b.passada>0?Rr:L;
  // salto parado: as duas pernas juntas; correndo: uma passada larga no ar
  const par=(p,q,hp,kn,ft)=>{levar(p.hp,'x',hp+q,k);levar(p.kn,'x',kn,k);levar(p.ft,'x',ft,k)};
  const hp=-.1*sobe-.95*alto-.5*desce,kn=.2*sobe+1.55*alto+.5*desce,ft=.65*sobe+.2*alto-.15*desce;
  par(frente,-.15-corre*.35,hp,kn*(1-corre*.15),ft);par(tras,corre*(1.05*sobe+.85*alto+.35*desce)+.12,hp,kn*(1-corre*.3)+corre*.25,ft+corre*.2);
  const armado=op.guardada===false?.55:1,bate=Math.sin(t*15)*.13*desce;
  for(const[a,lado,f]of[[A,-1,1],[D,1,armado]]){const cruzado=(a===(b.passada>0?D:A)?-1:.6)*corre;
   levar(a.sh,'x',-1.7*sobe-.75*alto-.25*desce+cruzado*.6+bate*lado,k*f);levar(a.sh,'z',lado*(.3*sobe+.75*alto+1.1*desce),k*f);levar(a.el,'x',-.55*sobe-.95*alto-.4*desce,k*f);levar(a.hn,'x',-.2*sobe+.35*desce,k*f)}
  rg.spine.rotation.x+=(-.16*sobe+.26*alto+.1*desce+corre*.16)*k;rg.chest.rotation.x+=(-.1*sobe+.1*alto)*k;rg.head.rotation.x+=(-.2*sobe+.05*alto+.22*desce)*k;
  rg.chest.rotation.y+=b.passada*corre*.22*k;rg.hips.rotation.y-=b.passada*corre*.14*k;
  b.eixo.rotation.x+=(-.07*sobe+.06*desce+corre*.12)*k}
 else if(b.pouso>0){b.pouso=Math.max(0,b.pouso-dt);const p=1-b.pouso/.42,q=(p<.24?suave(p/.24):1-suave((p-.24)/.76))*b.pousoF*(1-w*.5);
  for(const[perna,m]of[[L,1],[Rr,.86]]){perna.hp.rotation.x-=.85*q*m;perna.kn.rotation.x+=1.5*q*m;perna.ft.rotation.x-=.62*q*m;perna.hp.rotation.z+=(perna===L?-1:1)*.09*q}
  rg.hips.position.y-=.07*q;rg.spine.rotation.x+=.5*q;rg.chest.rotation.x+=.12*q;rg.head.rotation.x-=.3*q;
  for(const[a,lado]of[[A,-1],[D,1]]){a.sh.rotation.x-=.55*q;a.sh.rotation.z+=lado*.55*q;a.el.rotation.x-=.5*q}}}

// rolamento: mergulha de mãos, vira bola por cima do ombro e levanta apoiado num joelho
function rolamento(b,k){const rg=b.rg,E=b.eixo,p=clamp((k-.05)/.71,0,1),volta=(p*.55+suave(p)*.45)*Math.PI*2;
 E.rotation.x=volta;E.rotation.z=-Math.sin(p*Math.PI)*.26;E.rotation.y=Math.sin(p*Math.PI)*.2;
 if(!rg){E.position.y-=Math.sin(k*Math.PI)*.38;return}
 const bola=trecho(k,.04,.22)*(1-trecho(k,.64,.84)),mergulho=trecho(k,0,.1)*(1-trecho(k,.12,.3)),sai=trecho(k,.6,.76)*(1-trecho(k,.82,1));
 const L=rg.legL,D=rg.legR,A=rg.armL,B=rg.armR;
 rg.spine.rotation.x+=.85*bola+.6*mergulho+.3*sai;rg.chest.rotation.x+=.35*bola+.1*mergulho;rg.head.rotation.x+=.65*bola+.15*mergulho-.15*sai;rg.chest.rotation.y+=.3*bola;
 for(const[perna,hp,kn]of[[L,-1.95,2.3],[D,-1.6,2.05]]){levar(perna.hp,'x',hp,bola);levar(perna.kn,'x',kn,bola);levar(perna.ft,'x',.25,bola)}
 L.hp.rotation.x-=.45*mergulho;L.kn.rotation.x+=.7*mergulho;D.hp.rotation.x+=.4*mergulho;D.kn.rotation.x+=.35*mergulho;
 for(const[a,lado]of[[A,-1],[B,1]]){levar(a.sh,'x',-2.55,mergulho);levar(a.el,'x',-.25,mergulho);levar(a.sh,'z',lado*.2,mergulho);
  levar(a.sh,'x',-1.15,bola);levar(a.el,'x',-1.75,bola);levar(a.sh,'z',lado*.14,bola);
  levar(a.sh,'x',-.35+(lado<0?-.5:.35),sai);levar(a.el,'x',-.5,sai);levar(a.sh,'z',lado*.7,sai)}
 levar(L.hp,'x',-1.35,sai);levar(L.kn,'x',1.55,sai);levar(L.ft,'x',-.2,sai);levar(D.hp,'x',.15,sai);levar(D.kn,'x',1.75,sai);levar(D.ft,'x',.45,sai)}
// encosta no chão a parte mais baixa do corpo enquanto ele gira
const _pr=new THREE.Vector3();
function apoiarRolando(b,k){const rg=b.rg,peso=trecho(k,0,.1)*(1-trecho(k,.9,1));if(peso<.01)return;
 b.h.updateWorldMatrix(true,true);const chao=b.h.getWorldPosition(_pr).y,esc=b.raiz.scale.y;let baixo=1e9;
 for(const[o,r]of[[rg.head,.19],[rg.chest,.19],[rg.hips,.17],[rg.armL.hn,.06],[rg.armR.hn,.06],[rg.armL.el,.07],[rg.armR.el,.07],[rg.legL.kn,.08],[rg.legR.kn,.08],[rg.legL.ft,.08],[rg.legR.ft,.08]])baixo=Math.min(baixo,o.getWorldPosition(_pr).y-chao-r*esc);
 b.eixo.position.y-=(baixo-.01)*peso/(b.h.scale.y||1)}

// o golpe do sobrevivente sai do corpo todo: passo à frente, quadril na frente do ombro e o outro braço no contrapeso
function corpoNoGolpe(b,P,prep,bate){const rg=b.rg,g=P.giro||0,env=Math.max(prep,bate);
 rg.hips.position.y-=.07*prep+.09*bate;rg.hips.rotation.y+=g*(bate-prep*.8)*.4;rg.head.rotation.y-=g*(bate-prep)*.45;
 rg.legL.hp.rotation.x-=.6*bate+.1*prep;rg.legL.kn.rotation.x+=.55*bate+.3*prep;rg.legR.hp.rotation.x+=.34*bate-.1*prep;rg.legR.kn.rotation.x+=.12*bate+.4*prep;
 rg.legL.hp.rotation.z-=.07*env;rg.legR.hp.rotation.z+=.07*env;rg.chest.rotation.x-=.16*prep-.18*bate;rg.head.rotation.x+=.14*prep-.12*bate;
 const a=rg.armL;a.sh.rotation.x+=-.75*prep+.6*bate;a.sh.rotation.z-=.35*prep+.45*bate;a.el.rotation.x-=.7*prep+.25*bate;
 b.eixo.position.z+=bate*.14-prep*.07}

// levar uma pancada: o corpo dobra, os braços voam e os joelhos cedem
function baque(b){const rg=b.rg,k=Math.sin(b.tranco/.32*Math.PI),l=b.combo%2?1:-1;
 rg.spine.rotation.x-=.3*k;rg.chest.rotation.y+=l*.4*k;rg.head.rotation.y-=l*.3*k;
 rg.armL.sh.rotation.x-=.55*k;rg.armL.sh.rotation.z-=.55*k;rg.armR.sh.rotation.x-=.3*k;rg.armR.sh.rotation.z+=.5*k;rg.armL.el.rotation.x-=.5*k;rg.armR.el.rotation.x-=.35*k;
 rg.legL.kn.rotation.x+=.4*k;rg.legR.kn.rotation.x+=.25*k;rg.legL.hp.rotation.x-=.25*k;rg.legR.hp.rotation.x+=.18*k}

// arma: na mão durante o perigo; passado o susto, o braço leva às costas
// mãos do sobrevivente: soltas ao lado do corpo; só sobem quando há luz, arma ou magia nelas
// armas de duas mãos: [ombro x, ombro z, cotovelo x] do braço direito (gatilho) e do esquerdo (apoio)
const POSE_FOGO={rifle:{R:[-1.12,.04,-1.2],L:[-1.4,.42,-.5,0],fp:{R:[-.86,-.95,-.6],L:[-1.3,.34,-.32,.13]}},escopeta:{R:[-1.12,.04,-1.2],L:[-1.4,.42,-.5,0],fp:{R:[-.86,-.95,-.6],L:[-1.3,.34,-.32,.13]}},besta:{R:[-1.12,.04,-1.2],L:[-1.4,.42,-.5,0],fp:{R:[-.86,-.95,-.6],L:[-1.3,.34,-.32,.13]}},bazuca:{R:[-1.12,.04,-1.2],L:[-1.4,.42,-.5,0],fp:{R:[-.86,-.95,-.6],L:[-1.3,.34,-.32,.13]}},revolver:{R:[-1.5,.05,-.3],L:[-1.38,.4,-.75,0],fp:{R:[-1.25,-.55,-.35],L:[-1.3,.3,-.3,.1]}},serra:{R:[-1.12,.04,-1.2],L:[-1.4,.42,-.5,0],fp:{R:[-.86,-.95,-.6],L:[-1.3,.34,-.32,.13]}}};
function maosDoHeroi(b,dt,op){const rg=b.rg,vai=(k,q,v)=>b[k]=(b[k]||0)+((q?1:0)-(b[k]||0))*(1-Math.exp(-dt*v)),mix=(o,e,v,k)=>o.rotation[e]+=(v-o.rotation[e])*k;
 const l=vai('mLuz',op.luzNaMao,3.4),a=vai('mArma',op.armado,9),m=vai('mMagia',op.magiaNaMao,7),L=rg.armL,D=rg.armR;
 if(l>.01){mix(L.sh,'x',op.olhos?-1.05:-.55,l);mix(L.sh,'z',op.olhos?-.2:-.06,l);mix(L.el,'x',op.olhos?-.6:-1.05,l)}
 if(a>.01){if(op.olhos){mix(D.sh,'x',-1.08,a);mix(D.sh,'z',.2,a);mix(D.el,'x',-.72,a)}else{D.sh.rotation.x+=.14*a;D.el.rotation.x-=.3*a;D.sh.rotation.z-=.14*a}}
 {const F0=POSE_FOGO[op.arma],F=F0&&(op.olhos?F0.fp:F0);if(F&&a>.01&&!(m>.01)){mix(D.sh,'x',F.R[0],a);mix(D.sh,'z',F.R[1],a);mix(D.el,'x',F.R[2],a);mix(D.hn,'x',0,a);mix(L.sh,'x',F.L[0],a);mix(L.sh,'z',F.L[1],a);mix(L.sh,'y',F.L[3],a);mix(L.el,'x',F.L[2],a)}}
 if(m>.01){mix(D.sh,'x',op.olhos?-1.38:-.5,m);mix(D.sh,'z',op.olhos?.24:.5,m);mix(D.el,'x',op.olhos?-.34:-.95,m);mix(D.hn,'x',-.25,m)}}
function coldre(b,dt,op){const rg=b.rg,quer=!!op.guardada;
 if(b.gAlvo===undefined){b.gAlvo=b.gAtual=quer}
 if(quer!==b.gAlvo){b.gAlvo=quer;b.saca=.42}
 if(b.golpe>0&&!quer){b.saca=0}
 if(b.saca>0){b.saca=Math.max(0,b.saca-dt);const p=1-b.saca/.42,q=Math.sin(p*Math.PI),a=rg.armR;if(p>=.5)b.gAtual=b.gAlvo;
  levar(a.sh,'x',-2.75,q);levar(a.sh,'z',.5,q);levar(a.el,'x',-2.15,q);levar(a.hn,'x',-.3,q);rg.chest.rotation.y+=.28*q;rg.head.rotation.y-=.18*q;rg.spine.rotation.x-=.08*q}
 else b.gAtual=b.gAlvo;
 const todas=b.raiz.userData.armas;if(!todas||!b.arma)return;
 if(b.gAtual&&b.nasCostas!==op.arma){if(b.costas)b.costas.parent.remove(b.costas);const m=todas[op.arma]&&todas[op.arma].clone(true);b.nasCostas=op.arma;b.costas=null;
  if(m){m.visible=true;const s=new THREE.Group();s.add(m);if(op.arma==='grimorio'){s.position.set(-.2,-.02,0);s.rotation.set(0,-1.57,0);rg.hips.add(s)}else{s.position.set(.17,.27,-.2);s.rotation.set(0,0,2.52);rg.chest.add(s)}b.costas=s}}
 b.arma.visible=!b.gAtual;if(b.costas)b.costas.visible=!!b.gAtual}

// molas: cada junta persegue a pose com um pouco de atraso e balanço; braços, cabeça e mãos chegam depois do tronco
// ordem das juntas: quadril, coluna, peito, cabeça, braço E (3), braço D (3), perna E (3), perna D (3)
const MOLAS=[[0,30],[430,32],[430,31],[270,23],[520,35],[400,28],[250,19],[520,35],[400,28],[250,19],[0,34],[0,40],[0,34],[0,34],[0,40],[0,34]];
function molas(b,t,dt,op){if(op.longe||op.bike||!b.rg||!(dt>0)){b.mol=null;return}
 const J_=b.juntas;if(!b.mol||t-b.tMol>.3){b.mol=[];for(let i=0;i<16;i++){const r=J_[i][0].rotation;b.mol.push([r.x,r.y,r.z,0,0,0])}b.quadril=J_[0][0].position.y;b.tMol=t;return}
 b.tMol=t;const n=Math.max(1,Math.ceil(dt*125)),s=dt/n,golpe=b.golpe>0,rolando=op.rolar>0,seco=b.e.seco?1.9:1;
 for(let i=0;i<16;i++){const o=J_[i][0],m=b.mol[i];let[K,D]=MOLAS[i];
  const forte=rolando?3:golpe&&i>=7&&i<=9?2.6:golpe?1.35:1;
  for(let e=0;e<3;e++){const eixo=e===0?'x':e===1?'y':'z',alvo=o.rotation[eixo];
   if(!K){const d=Math.atan2(Math.sin(alvo-m[e]),Math.cos(alvo-m[e]));m[e]+=d*(1-Math.exp(-dt*D*forte*seco))}
   else{const k=K*forte*seco,a=D*Math.sqrt(forte*seco);for(let q=0;q<n;q++){const d=Math.atan2(Math.sin(alvo-m[e]),Math.cos(alvo-m[e]));m[e+3]+=(d*k-m[e+3]*a)*s;m[e]+=m[e+3]*s}}
   o.rotation[eixo]=m[e]}}
 b.quadril+=(J_[0][0].position.y-b.quadril)*(1-Math.exp(-dt*24));J_[0][0].position.y=b.quadril}
