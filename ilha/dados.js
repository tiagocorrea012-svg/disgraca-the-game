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
// armas fora da capela: região, deslocamento do centro, munição que vem junto e quem vigia [tipo, quantos, nível]
let FACAO_CASA=null;
const ARMAS_NO_MAPA=[
 {arma:'facao',em:'espantalhos',d:[-12,-10],guardas:[['zumbi',2,5]]},
 {arma:'machado',em:'acampamento',d:[6,-6],guardas:[['zumbi',3,6]]},
 {arma:'besta',em:'cemiterio',d:[8,6],municao:16,guardas:[['esqueleto',4,8]]},
 {arma:'cajado',em:'floresta',d:[-10,8],guardas:[['aranha',4,9],['bruxa',1,10]]},
 {arma:'revolver',em:'sangue',d:[-8,9],municao:18,guardas:[['fantasma',3,11],['chorona',1,11]]},
 {arma:'grimorio',em:'ruinas',d:[7,7],guardas:[['mumia',3,11],['vampiro',2,12]]},
 {arma:'escopeta',em:'ruinas',d:[-11,-8],municao:12,guardas:[['lobisomem',3,13],['lenhador',1,13]]},
 {arma:'rifle',em:'mirante',d:[-6,-6],municao:15,guardas:[['enfermeira',3,15],['remendado',2,15],['vampiro',1,16]]},
 {arma:'serra',em:'espantalhos',d:[11,9],guardas:[['lenhador',2,12],['zumbi',2,9]]},
 {arma:'bazuca',em:'ossario',d:[0,-9],municao:4,guardas:[['carrasco',2,18],['demonio',2,19],['lobisomem',2,17]]}];
const MATERIAIS={
 cartucho:['Cartucho',1],foguete:['Foguete',3],
 bala:['Bala',1],
 virote:['Virote',0],
 carne:['Carne podre',0],osso:['Osso antigo',0],seda:['Seda negra',0],ferro:['Ferro enferrujado',1],couro:['Couro maldito',1],
 essencia:['Essência elemental',2],po:['Pó espectral',2],alma:['Fragmento de alma',3],cristal:['Cristal amaldiçoado',3],sangue:['Cristal de sangue',4],selo:['Selo de captura',2],selo_maior:['Selo maior',4],nucleo:['Núcleo de chefe',5]};
// o que cada criatura deixa: [material, chance]
const SAQUE={zumbi:[['carne',.65]],esqueleto:[['osso',.7]],aranha:[['seda',.7]],mumia:[['osso',.45],['seda',.35]],fantasma:[['po',.55]],
 bruxa:[['essencia',.6]],palhaco:[['ferro',.55]],chorona:[['po',.9],['alma',.35]],enfermeira:[['carne',.45],['ferro',.35]],
 lobisomem:[['couro',.7]],vampiro:[['couro',.4],['essencia',.35]],lenhador:[['ferro',.7],['couro',.3]],remendado:[['carne',.7],['osso',.4]],
 demonio:[['essencia',.8],['alma',.25]],carrasco:[['ferro',.9],['alma',.2]]};
// fabricação rápida na mochila
const RECEITAS=[
 {id:'bala',nome:'Balas (6)',desc:'Munição do revólver',qtd:6,custo:{ferro:2,po:1}},
 {id:'cartucho',nome:'Cartuchos (4)',desc:'Munição da escopeta',qtd:4,custo:{ferro:2,osso:1}},
 {id:'foguete',nome:'Foguete',desc:'Munição da bazuca',custo:{ferro:4,po:2,cristal:1}},
 {id:'virote',nome:'Virotes (8)',desc:'Munição da besta',qtd:8,custo:{ferro:1,osso:1}},
 {id:'selo',nome:'Selo de captura',desc:'Necessário para prender almas raras e épicas',custo:{osso:2,seda:1}},
 {id:'selo_maior',nome:'Selo maior',desc:'Prende almas lendárias e abissais',custo:{alma:1,cristal:1,po:2}},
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
 pontosPorNivel:5,maxAtributo:40,
 // a cada quantos dias as criaturas ganham um nível
 diasPorNivel:2,
 // criaturas que passam a caçar à noite em cada dia sobrevivido
 desbloqueio:{1:['zumbi','esqueleto','aranha'],2:['mumia','fantasma','palhaco'],3:['enfermeira','bruxa'],4:['lobisomem'],5:['vampiro','lenhador'],7:['remendado'],9:['demonio'],11:['carrasco']},
 cacada:{aPartirDoDia:2,intervalo:75,maximo:3},
 cristais:{inicio:0,fim:5,intervalo:40,maximo:3,vida:90},
 corrupcao:{escuro:.32,noite:.035,entidade:.22,sangue:.14,capela:-1.6,dia:-.09,pocao:-8,elixir:-35,altar:-30,custoAltar:25,porMagia:{nova:3,meteoro:1.5},entidades:['fantasma','chorona','demonio','bruxa']},
 luaDeSangue:{aPartirDoDia:2,chance:.22,garantidaCada:5,intervalo:24,extras:6,percepcao:1.45,raridade:2.4,saque:2,essencia:1.5,chanceCristal:.35}};

// ouro: cai dos zumbis (multiplica pela raridade) e vem nos baús
const PREMIO_OURO={zumbi:[4,9],bau:[15,35],bauMaldito:[60,110]};
const sortearOuro=([a,b],k=1)=>Math.round((a+Math.random()*(b-a))*k);
// loja do mercador: preços em ouro; o comércio arcano é em essência; venda: preço por raridade
const LOJA={armas:[['pau',15],['faca',30],['taco',45],['facao',75],['machado',140],['besta',180],['revolver',320],['cajado',200],['grimorio',230]],
 pecas:[['capuz_cacador',70],['couro_cacador',110],['botas_cacador',60],['amuleto_osso',80],['amuleto_vela',90],['anel_ferro',85],['anel_corvo',120]],
 pocao:20,arcano:[['selo',60],['alma',90],['cristal',120],['selo_maior',220]],
 venda:{peca:[8,18,40,90,200,450],material:[2,4,9,18,35]}};
// ---------- equipamentos ----------
// base: [nome, lugar, atributo principal, valor comum, conjunto]
const PECAS={
 faca:['Faquinha','arma','dano',0],pau:['Pedaço de pau','arma','dano',0],taco:['Bastão de beisebol','arma','dano',0],facao:['Facão','arma','dano',0],machado:['Machado','arma','dano',0],besta:['Besta','arma','dano',0],revolver:['Revólver','arma','dano',0],escopeta:['Escopeta 12','arma','dano',0],rifle:['Rifle de caça','arma','dano',0],bazuca:['Bazuca','arma','dano',0],serra:['Motosserra','arma','dano',0],cajado:['Cajado','arma','dano',0],grimorio:['Grimório','arma','dano',0],
 capuz_cacador:['Capuz de Caçador','cabeca','crit',.02,'cacador'],couro_cacador:['Gibão de Caçador','peito','defesa',.05,'cacador'],botas_cacador:['Botas de Caçador','botas','vel',.025,'cacador'],
 mascara_coveiro:['Máscara de Coveiro','cabeca','vida',12,'coveiro'],casaco_coveiro:['Casaco de Coveiro','peito','vida',22,'coveiro'],botas_coveiro:['Coturnos de Coveiro','botas','defesa',.03,'coveiro'],
 veu_vigilia:['Véu da Vigília','cabeca','mana',14,'vigilia'],manto_vigilia:['Manto da Vigília','peito','espirito',.1,'vigilia'],sandalias_vigilia:['Sandálias da Vigília','botas','mana',10,'vigilia'],
 amuleto_osso:['Amuleto de Osso','amuleto','vida',14],amuleto_olho:['Olho Enfrascado','amuleto','captura',.04],amuleto_vela:['Medalha da Vela','amuleto','espirito',.12],
 anel_ferro:['Anel de Ferro','anel','dano',.05],anel_runa:['Anel Rúnico','anel','magia',.06],anel_corvo:['Anel do Corvo','anel','saque',.1]};
const LUGARES={arma:'Arma',cabeca:'Cabeça',peito:'Peito',botas:'Pés',amuleto:'Amuleto',anel:'Anel'};
// atributo: [rótulo, é porcentagem, mínimo e máximo quando sorteado]
const AFIXOS={dano:['dano com armas',1,.03,.08],magia:['dano mágico',1,.03,.08],vida:['vida',0,6,18],mana:['mana',0,6,18],defesa:['defesa',1,.01,.04],crit:['crítico',1,.01,.04],vel:['velocidade',1,.01,.035],captura:['captura',1,.015,.04],espirito:['resistência à corrupção',1,.03,.1],saque:['sorte no saque',1,.04,.12]};
const CONJUNTOS={cacador:['Caçador',{2:{vel:.06},3:{crit:.1}}],coveiro:['Coveiro',{2:{defesa:.06},3:{vida:45}}],vigilia:['Vigília',{2:{espirito:.18},3:{magia:.15,mana:30}}]};
// encanto: [nome, descrição, onde cabe]
const ENCANTOS={chama:['Chama','golpes podem incendiar','arma'],geada:['Geada','golpes podem congelar','arma'],sanguessuga:['Sanguessuga','golpes devolvem vida','arma'],trovao:['Trovão','golpes podem atordoar','arma'],
 espinhos:['Espinhos','quem bate em você se fere','armadura'],luz:['Luz Benta','segura a corrupção','armadura'],vigor:['Fôlego','vigor volta mais rápido','armadura']};
// poder próprio das peças lendárias e abissais
const ESPECIAIS={ceifa:['Ceifa','cada morte cura 7% da vida',4],fortuna:['Fortuna','saque de materiais muito maior',4],guardiao:['Guardião','uma vez por noite, sobrevive a um golpe fatal',4],
 abismo:['Voz do Abismo','+20% de dano mágico e físico, mas a corrupção cresce sozinha',5]};
const EQUIP={
 // multiplicador do atributo principal e número de atributos sorteados, por raridade
 forca:[1,1.35,1.8,2.4,3.2,4.2],sorteios:[0,1,2,3,3,4],durabilidade:[110,130,160,200,260,320],
 // arma: dano extra por raridade
 arma:[0,.08,.18,.3,.46,.65],
 melhoriaMax:10,porMelhoria:.08,mochila:40,chanceSaque:.055,chanceBau:.35};
