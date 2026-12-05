'use strict';
// Escolas de magia com proficiência pelo uso, e captura avançada: selos para almas raras e bônus por enfraquecer.
const ESCOLAS={fogo:'Elemental · fogo',anel:'Elemental · fogo',meteoro:'Elemental · fogo',gelo:'Elemental · gelo',raio:'Elemental · eletricidade',escudo:'Espiritual · proteção',seiva:'Espiritual · cura',passo:'Encantamento',nova:'Abissal'};
const PROFICIENCIA={usos:[0,12,35,75,140],dano:.08,custo:.04};
const CAPTURA_EXTRA={queima:.08,gelo:.08,tonto:.12};
function criarEscolas(ctx){const{J,aviso}=ctx;let usos={};
 const nivel=id=>PROFICIENCIA.usos.filter(q=>(usos[id]||0)>=q).length;
 function usou(id){const antes=nivel(id);usos[id]=(usos[id]||0)+1;if(nivel(id)>antes){som.tocar('nivel',.6);aviso('Proficiência: '+MAGIAS.find(m=>m.id===id).nome+' chegou ao nível '+nivel(id),3.5);ctx.registrar(ESCOLAS[id]+' evoluiu para o nível '+nivel(id))}}
 const poder=id=>1+(nivel(id)-1)*PROFICIENCIA.dano,custo=id=>1-(nivel(id)-1)*PROFICIENCIA.custo;
 const rotulo=id=>{const n=nivel(id),p=PROFICIENCIA.usos[n];return ESCOLAS[id]+' · nível '+n+(p?' ('+(usos[id]||0)+'/'+p+')':' (máximo)')};
 // raras e épicas pedem um selo; lendárias e abissais, um selo maior
 const exige=e=>(e.rar||0)>=4?'selo_maior':(e.rar||0)>=2?'selo':null;
 const seloPara=e=>{const s=exige(e),m=ctx.materiais();if(!s||J.adm)return'';if((m[s]||0)>0)return s;if(s==='selo'&&(m.selo_maior||0)>0)return'selo_maior';return null};
 const podeSelar=e=>!!e&&seloPara(e)!==null;
 function gastar(e){const s=seloPara(e);if(s){ctx.materiais()[s]--;ctx.coleta('Usou 1 '+MATERIAIS[s][0],RARIDADES[e.rar||0].css)}}
 const bonus=e=>Object.entries(CAPTURA_EXTRA).reduce((a,[k,v])=>a+(e[k]>0?v:0),0)+(exige(e)==='selo'&&(ctx.materiais().selo||0)<1&&(ctx.materiais().selo_maior||0)>0?.12:0);
 const falta=e=>podeSelar(e)?'':'Precisa de '+MATERIAIS[exige(e)][0]+' · fabrique na mochila (O)';
 const dica=e=>{const s=exige(e);return(s?' · '+MATERIAIS[s][0]+(podeSelar(e)?'':' (falta)'):'')+(CAPTURA_EXTRA&&(e.queima>0||e.gelo>0||e.tonto>0)?' · enfraquecida':'')};
 return{usou,poder,custo,nivel,rotulo,podeSelar,gastar,bonus,falta,dica,salvar:()=>Object.assign({},usos),carregar(d){usos={};for(const k in ESCOLAS)if(d&&d[k]>0)usos[k]=d[k]|0}}}
