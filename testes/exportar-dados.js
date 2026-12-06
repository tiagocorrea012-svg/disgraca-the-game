// Exporta os dados da campanha para JSON (migração futura de engine): node testes/exportar-dados.js
const fs=require('fs'),vm=require('vm');const src=fs.readFileSync(__dirname+'/../ilha/dados_campanha.js','utf8');
const ctx={localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(ctx);vm.runInContext(src+';this.saida={CAPITULOS,MISSOES,CENAS_CIN,FALAS_CHEFE,FALAS_MERCADOR,FINAL_TEXTOS}',ctx);
fs.writeFileSync(__dirname+'/../dados/campanha.json',JSON.stringify(ctx.saida,null,1));console.log('dados/campanha.json gravado:',ctx.saida.MISSOES.length,'missões,',Object.keys(ctx.saida.CENAS_CIN).length,'cenas');
