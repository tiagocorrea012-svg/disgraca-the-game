'use strict';
// Dados da campanha (sem lógica): capítulos, missões, cenas, falas. IDs estáveis; reaproveitável em outra engine.
// Condição = lista de [tipo, ...args]; todas precisam valer. Tipos: etapa, perto(x,z,r), casa(nome,r), regiao(id,r), abates, chefes, arma, lidos,
// sabidas, almas, dia, ouro, cao, vistos, visto(id), mat(id,q), aura(rank), oracoes, orou, essencia.
// onde = alvo da seta: {x,z} | {regiao} | {casa} | null.
const CAPITULOS=[
 {id:0,nome:'O Despertar',resumo:'Acordar, primeira arma, capela e oração.'},
 {id:1,nome:'Pouso das Almas',resumo:'A cidade, o Armazém Geral e a primeira noite.'},
 {id:2,nome:'Do Outro Lado da Porta',resumo:'Os cenários que se escondem atrás das portas.'},
 {id:3,nome:'Os Que Ficaram',resumo:'Captura, a Chorona e os fragmentos dos sobreviventes.'},
 {id:4,nome:'Enterrado em Vida',resumo:'O Coveiro Colossal e a primeira memória.'},
 {id:5,nome:'A Voz que Chora',resumo:'A Mãe das Lamúrias e a segunda memória.'},
 {id:6,nome:'O Último Pesadelo',resumo:'Preparar-se e enfrentar o Titã Desperto.'},
 {id:7,nome:'Acorde',resumo:'Última oração, a ponte e a saída.'}];
const MISSOES=[
 {id:'m00_arma',cap:0,nome:'Algo para se defender',tipo:'principal',obj:'Cumpra a jornada até o facão',desc:'Chegue ao Armazém Geral e pegue o facão.',cond:[['etapa',99]],premio:{ouro:20},onde:null},
 {id:'m00_capela',cap:0,nome:'O único chão seguro',tipo:'principal',obj:'Chegue à capela',desc:'A capela fica no centro da ilha. A proteção dela não vem de você.',cond:[['perto',0,3,9]],premio:{essencia:15},onde:{x:0,z:3}},
 {id:'m00_oracao',cap:0,nome:'Primeira oração',tipo:'principal',obj:'Ore no altar da capela',desc:'Quem reza aqui não é ouvido por Deus, mas também não é encontrado.',cond:[['oracoes',1]],premio:{essencia:25},cena:'oracao',onde:{x:0,z:3}},
 {id:'m01_hotel',cap:1,nome:'Hotel Última Noite',tipo:'principal',obj:'Visite o Hotel Última Noite',desc:'Há um quarto com a chave na porta. Ninguém dormiu nele.',cond:[['casa','HOTEL ÚLTIMA NOITE',12]],premio:{ouro:25},onde:{casa:'HOTEL ÚLTIMA NOITE'}},
 {id:'m01_suprimentos',cap:1,nome:'Tudo tem um preço',tipo:'principal',obj:'Junte 60 de ouro para negociar',desc:'O mercador espera na porta do Armazém. Baús e zumbis carregam ouro.',cond:[['ouro',60]],premio:{essencia:20},onde:{casa:'ARMAZÉM GERAL'}},
 {id:'m01_noite',cap:1,nome:'A primeira noite',tipo:'principal',obj:'Sobreviva até o segundo dia',desc:'A noite aperta. A capela alivia.',cond:[['dia',2]],premio:{ouro:40,essencia:30}},
 {id:'m02_regioes',cap:2,nome:'Atrás das portas',tipo:'principal',obj:'Leia as placas de 3 lugares',desc:'Cada região guarda um cenário diferente do pesadelo.',cond:[['vistos',3]],premio:{ouro:30}},
 {id:'m02_tomos',cap:2,nome:'Leitor maldito',tipo:'principal',obj:'Leia 3 tomos',desc:'Os tomos pesam como memória.',cond:[['lidos',3]],premio:{essencia:40}},
 {id:'m03_magia',cap:3,nome:'Primeira magia',tipo:'principal',obj:'Aprenda uma magia',desc:'Os livros estão nas capelinhas e regiões.',cond:[['sabidas',1]],premio:{essencia:40}},
 {id:'m03_captura',cap:3,nome:'Fragmento capturado',tipo:'principal',obj:'Prenda uma alma no grimório',desc:'Captura-se o fragmento sobrenatural, nunca a alma original.',cond:[['almas',1]],premio:{ouro:40}},
 {id:'m03_chorona',cap:3,nome:'Os que ficaram',tipo:'principal',obj:'Derrube 12 criaturas',desc:'A Chorona foi uma sobrevivente. Seu choro é verdadeiro.',cond:[['abates',12]],premio:{ouro:50},cena:'chorona'},
 {id:'m04_ossos',cap:4,nome:'Materiais do ritual',tipo:'principal',obj:'Colete 5 ossos',desc:'Esqueletos e pontos de coleta rendem ossos.',cond:[['mat','osso',5]],premio:{essencia:30}},
 {id:'m04_coveiro',cap:4,nome:'Enterrado em Vida',tipo:'principal',obj:'Derrote o Coveiro Colossal',desc:'Invoque-o fora da capela, no altar do saber.',cond:[['chefes',1]],premio:{ouro:120,essencia:100},cena:'memoria1',onde:{x:0,z:3}},
 {id:'m05_lugares',cap:5,nome:'Vozes pelo caminho',tipo:'principal',obj:'Leia as placas de 6 lugares',desc:'Ouça o que cada lugar tem a dizer.',cond:[['vistos',6]],premio:{ouro:60}},
 {id:'m05_mae',cap:5,nome:'A voz que chora',tipo:'principal',obj:'Derrote a Mãe das Lamúrias',desc:'Ela guarda as memórias afetivas dos que ficaram.',cond:[['chefes',2]],premio:{ouro:180,essencia:200},cena:'memoria2',onde:{x:0,z:3}},
 {id:'m06_aura',cap:6,nome:'Pronto para o pior',tipo:'principal',obj:'Desperte a Aura Sombria',desc:'Só a aura de quem sobreviveu a muitas noites enfrenta o Titã.',cond:[['aura',4]],premio:{ouro:100}},
 {id:'m06_tita',cap:6,nome:'O último pesadelo',tipo:'principal',obj:'Derrote o Titã Desperto',desc:'O guardião da saída. A manifestação mais poderosa do Entre-Sono.',cond:[['chefes',3]],premio:{ouro:300,essencia:400},cena:'tita',onde:{x:0,z:3}},
 {id:'m07_oracao',cap:7,nome:'Obrigado por não me abandonar',tipo:'principal',obj:'Volte à capela e faça a última oração',desc:'A ponte só surge para quem reza.',cond:[['orou']],premio:{essencia:100},onde:{x:0,z:3},abrePonte:true},
 {id:'m07_ponte',cap:7,nome:'Acorde',tipo:'principal',obj:'Atravesse a ponte',desc:'Do outro lado, alguém também espera.',cond:[['perto',0,356,7]],premio:{ouro:0},cena:'final',onde:{x:0,z:340},fim:true},
 {id:'s_sebo',cap:1,nome:'Melhor amigo',tipo:'secundaria',obj:'Dê 10 ossos ao cão Sebo',desc:'Ele mora numa casinha ao lado da cidade.',cond:[['cao']],premio:{ouro:30}},
 {id:'s_cartografo',cap:2,nome:'Sem lugar escondido',tipo:'secundaria',obj:'Leia as placas das 8 regiões',desc:'Conheça tudo antes de partir.',cond:[['vistos',8]],premio:{ouro:80}},
 {id:'s_colecao',cap:3,nome:'Coleção de fragmentos',tipo:'secundaria',obj:'Prenda 3 almas',desc:'Fragmentos fortes viram companheiros.',cond:[['almas',3]],premio:{essencia:60}},
 {id:'s_cacador',cap:3,nome:'Caçador do pesadelo',tipo:'secundaria',obj:'Derrube 50 criaturas',desc:'Cada abate alimenta a aura.',cond:[['abates',50]],premio:{ouro:80}},
 {id:'s_rico',cap:4,nome:'Bolso cheio',tipo:'secundaria',obj:'Junte 300 de ouro',desc:'Arma boa custa caro.',cond:[['ouro',300]],premio:{essencia:50}}];
// Cenas em tempo real (CIN_xxx): câmera sobrevoa o ponto; "em:'heroi'" usa o jogador. Duração do master.
const CENAS_CIN={
 abertura:{cin:'CIN_001',dur:42,x:0,z:2,r:16,t:['Abertura','Madrugada. Mais uma.','Você passou anos jogando com o medo. Agora é ele quem joga com você.']},
 oracao:{cin:'CIN_002',dur:12,x:0,z:2,r:7,t:['Primeira oração','O altar não pede nada.','Os sussurros baixam. Por um instante, só há respiração.']},
 mudanca:{cin:'CIN_003',dur:8,em:'heroi',r:8,t:['A porta bate','Lá fora, tudo mudou.','A casa continua no mesmo lugar. O mundo, não.']},
 chorona:{cin:'CIN_004',dur:15,em:'heroi',r:10,t:['A Chorona','Alguém chora perto demais.','Ela já foi uma sobrevivente. Não a perturbe.']},
 coveiro:{cin:'CIN_005',dur:20,x:21,z:28,r:14,t:['Coveiro Colossal','O chão vibra. Uma mão se abre na terra.','“Seu corpo já não se lembra de você.”']},
 memoria1:{cin:'CIN_006',dur:14,em:'heroi',r:7,t:['Primeira memória','Um quarto escuro. Um mouse. Um relógio parado.','Você lembra que gostava disso. Lembra de ter parado de viver.']},
 lamurias:{cin:'CIN_007',dur:24,x:21,z:28,r:16,t:['Mãe das Lamúrias','A névoa fica espessa. Silhuetas repetem seu nome.','“Lá fora, ninguém mais se lembra de você.”']},
 memoria2:{cin:'CIN_008',dur:22,em:'heroi',r:7,t:['Segunda memória','Mensagens sem resposta. Uma família na porta do quarto.','Madrugada, de novo. Você dorme com o computador ligado.']},
 tita:{cin:'CIN_009',dur:30,x:21,z:28,r:20,t:['Titã Desperto','O céu escurece. O cenário se parte em fragmentos.','“Você passou anos procurando monstros. Eu apenas deixei que eles encontrassem você.”']},
 final:{cin:'CIN_010',dur:60,x:0,z:340,r:22,t:['Acorde','A ponte aguenta. As armas ficam para trás. Os sons cessam.','O medo perdeu o poder quando deixou de ser o centro da sua vida.']}};
// Falas dos chefes (índice = ordem em ameacas.js): invocação e fases por vida restante.
const FALAS_CHEFE=[
 {cena:'coveiro',fala:'“Seu corpo já não se lembra de você.”',fases:['O chão se abre: ossos se erguem.','O Coveiro ruge e o solo treme sob você.'],aliados:['esqueleto',2]},
 {cena:'lamurias',fala:'“Lá fora, ninguém mais se lembra de você.”',fases:['Cópias ilusórias surgem na névoa.','As vozes se calam. Tudo gira.'],aliados:['zumbi',2]},
 {cena:'tita',fala:'“Você passou anos procurando monstros. Eu apenas deixei que eles encontrassem você.”',fases:['O Titã invoca o que você já temeu.','O cenário em volta se fragmenta.'],aliados:['esqueleto',3]}];
const FALAS_MERCADOR=['Você ainda se lembra de alguma coisa?','Tudo tem um preço. Até aqui.','Nem mesmo os pesadelos são gratuitos.','Eu não ficaria aqui fora por muito tempo.','Se encontrar uma saída, não volte para me buscar.'];
const FINAL_TEXTOS=['Obrigado por não me abandonar.','A Chorona deixa de chorar.','A ponte surge no horizonte. Você atravessa.','Você acorda diante do computador. É de manhã.','Observa as mãos. Desliga o computador. Abre as cortinas.','O medo perdeu o poder quando deixou de ser o centro da sua vida.','FIM'];
const MIX=(()=>{const b={geral:.85,musica:.8,efeitos:1};try{return Object.assign(b,JSON.parse(localStorage.getItem('disgraca.mix')))}catch(e){return b}})();
