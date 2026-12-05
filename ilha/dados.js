'use strict';
// Dados e balanceamento da expansão de sobrevivência. Só números e nomes: a lógica fica em rpg.js.
// peso: chance relativa · dia: a partir de quantos dias sobrevividos aparece · captura: ajuste na chance de captura
const RARIDADES=[
 {nome:'Comum',cor:0xb8b8c4,css:'#c9c9d4',peso:100,dia:1,vida:1,dano:1,premio:1,captura:0},
 {nome:'Incomum',cor:0x52e064,css:'#6ff080',peso:22,dia:1,vida:1.2,dano:1.1,premio:1.4,captura:-.04},
 {nome:'Raro',cor:0x3c94ff,css:'#6cb0ff',peso:8,dia:2,vida:1.45,dano:1.2,premio:2,captura:-.08},
 {nome:'Épico',cor:0xaa50ff,css:'#c88cff',peso:3,dia:4,vida:1.8,dano:1.35,premio:3,captura:-.13},
 {nome:'Lendário',cor:0xffbe30,css:'#ffd066',peso:.9,dia:7,vida:2.4,dano:1.55,premio:5,captura:-.2},
 {nome:'Abissal',cor:0xff2038,css:'#ff5266',peso:.2,dia:12,vida:3.4,dano:1.85,premio:8,captura:-.28}];
// habilidade própria das criaturas raras em diante (além de vida e dano)
const TRACOS={
 veloz:['Veloz','corre muito mais'],
 regenera:['Regenera','fecha as próprias feridas'],
 vampirico:['Sanguessuga','cura-se com o que arranca de você'],
 couraca:['Couraça','recebe menos dano'],
 explosivo:['Instável','explode ao morrer'],
 apagador:['Apagador','sopra a sua luz quando chega perto']};
const MATERIAIS={
 carne:['Carne podre',0],osso:['Osso antigo',0],seda:['Seda negra',0],ferro:['Ferro enferrujado',1],couro:['Couro maldito',1],
 essencia:['Essência elemental',2],po:['Pó espectral',2],alma:['Fragmento de alma',3],cristal:['Cristal amaldiçoado',3],sangue:['Cristal de sangue',4]};
// o que cada criatura deixa: [material, chance]
const SAQUE={zumbi:[['carne',.65]],esqueleto:[['osso',.7]],aranha:[['seda',.7]],mumia:[['osso',.45],['seda',.35]],fantasma:[['po',.55]],
 bruxa:[['essencia',.6]],palhaco:[['ferro',.55]],chorona:[['po',.9],['alma',.35]],enfermeira:[['carne',.45],['ferro',.35]],
 lobisomem:[['couro',.7]],vampiro:[['couro',.4],['essencia',.35]],lenhador:[['ferro',.7],['couro',.3]],remendado:[['carne',.7],['osso',.4]],
 demonio:[['essencia',.8],['alma',.25]],carrasco:[['ferro',.9],['alma',.2]]};
// fabricação rápida na mochila
const RECEITAS=[
 {id:'pocao',nome:'Poção',desc:'Cura vida e mana',custo:{carne:2,seda:1}},
 {id:'elixir',nome:'Elixir de purificação',desc:'Reduz a corrupção em 35',custo:{po:2,osso:1}},
 {id:'rito',nome:'Rito das almas',desc:'+1 ponto de atributo',custo:{alma:3,cristal:2}},
 {id:'oferta',nome:'Oferenda de sangue',desc:'+90 de essência para o altar',custo:{sangue:1,ferro:2,essencia:1}}];
const ATRIBUTOS={
 forca:['Força','+3% de dano com armas'],
 vitalidade:['Vitalidade','+8 de vida e menos dano recebido'],
 inteligencia:['Inteligência','+8 de mana e +2,5% de dano mágico'],
 agilidade:['Agilidade','velocidade, esquiva e golpe crítico'],
 dominacao:['Dominação','captura melhor e almas mais fortes'],
 espirito:['Espírito','resiste à corrupção e recupera mana']};
const BALANCO={
 pontosPorNivel:3,maxAtributo:40,
 // a cada quantos dias as criaturas ganham um nível
 diasPorNivel:2,
 // criaturas que passam a caçar à noite em cada dia sobrevivido
 desbloqueio:{1:['zumbi','esqueleto','aranha'],2:['mumia','fantasma','palhaco'],3:['enfermeira','bruxa'],4:['lobisomem'],5:['vampiro','lenhador'],7:['remendado'],9:['demonio'],11:['carrasco']},
 cacada:{aPartirDoDia:2,intervalo:75,maximo:3},
 cristais:{inicio:0,fim:5,intervalo:40,maximo:3,vida:90},
 corrupcao:{escuro:.32,noite:.035,entidade:.22,sangue:.14,capela:-1.6,dia:-.09,pocao:-8,elixir:-35,altar:-30,custoAltar:25,porMagia:{nova:3,meteoro:1.5},entidades:['fantasma','chorona','demonio','bruxa']},
 luaDeSangue:{aPartirDoDia:2,chance:.22,garantidaCada:5,intervalo:24,extras:6,percepcao:1.45,raridade:2.4,saque:2,essencia:1.5,chanceCristal:.35}};
