# Pendências (pedido de 05/12/2026, antes do teste com amigo)

1. **Troca de cenário invisível.** A casa onde o jogador está continua exatamente a mesma (sem teleporte). A porta fecha e tudo lá fora muda sem ele perceber: sem load, sem tarjas, sem cena externa, sem dissolve. Com amigo: os dois dentro de casas.
2. **Tudo assentado no chão.** Árvores soltas e cemitério flutuando. Criar um sistema que faça cada objeto seguir o relevo (amostrar vários pontos da base, afundar o pé, inclinar o que for largo) e um teste que meça o vão de todos os objetos.
3. **Casas mais altas que o terreno.** Nivelar o chão sob a casa ou fazer fundação.
4. **Tetos** de algumas casas errados.
5. **Mão em 1ª pessoa** do lado invertido e aparecendo pouco.
6. **Fogo e outras magias** com qualidade visual ruim.
7. **Ícones** para itens e no inventário (Tab).

Ordem sugerida: 1, 2, 3 e 4, 5, 6, 7.

## Fase 0 (auditoria, 05/12/2026): feita só no computador, SEM commit e SEM publicar
Detalhes em AUDITORIA.md. Falta o usuário: testar luta de chefe, testar online em dois aparelhos e autorizar a publicação.

## Decisão de 05/12/2026 (vale acima do que está abaixo)
- Troca de cenário REMOVIDA do jogo (item 1 e "PRIMEIRO ao continuar" cancelados).
- A ilha agora é fixa (semente única). Próximo: mapa com pontos de interesse, ver MAPA.md (aguarda aprovação).
- Godot / Steam em avaliação.

## Estado em v29
Feitos: 1 (troca invisivel), 2 parcial (assento), 3 (fundacao), 6 parcial (chama na mao), 7 parcial (icones no Tab).
Faltam: tetos (4), mao em 1a pessoa (5), outras magias, conferir visualmente chao e fundacoes.

## PRIMEIRO ao continuar
Troca de mapa: a cidade tem que sumir. A mesma casa (jogador sem sair do lugar, troca invisivel com a porta fechada) passa a ficar no meio do nada, com o cenario novo em volta; esconder cidade, outras casas, props, obstaculos e luzes ao redor.
Depois: mao em 1a pessoa (virar e trazer para dentro da tela), tetos, medicao do chao.

## 2026-12-05 · volta ao jogo web
- Decisão do usuário: voltar a investir na versão web; o protótipo Godot fica parado.
- Sustos gravados em `ilha/sustos/` (8 mp3, vindos de disgraca-comparacao/sfx). **Conferir origem e licença antes de publicar ou vender.**
- Câmera: leve inclinação ao virar, somada ao balanço que já existia.
- Steam: empacotar com Electron quando autorizado (precisa de download).

## 2026-12-05 · decisões do usuário (valem acima do que está antes)
- **Funcionalidades primeiro, lore depois.** Capítulos, diálogos, cinemáticas e final ficam para o fim.
- **Todos começam do zero** a partir da próxima publicação: o navegador usa `disgraca.herois2` e a nuvem `{v:2}`. Saves antigos são ignorados (na nuvem, substituídos quando a pessoa jogar); contas e amigos ficam. Nada publicado ainda.
- Tomos antigos agora são salvos por id (`tomo_01`…`tomo_08`, em mundo.js). Nunca reaproveitar um id.
- Ordem sugerida das funcionalidades (a confirmar): 1. volumes separados (música, ambiente, efeitos, voz); 2. ouro e mercador com loja visual; 3. armas novas (besta primeiro); 4. magias com visual melhor e mão em 1ª pessoa; 5. moto; 6. mapa maior com pontos de interesse (MAPA.md).

## Conferência de 05/12/2026 (local)
Passou: sala online (PeerJS) com duas abas, 67 criaturas espelhadas, golpe do convidado chega ao anfitrião, saída ao trocar de página; site publicado igual ao commit f981db6; banco responde (leitura com sessão inválida).
Não testado: voz, dois computadores, login real, celular.
Observado: aba fechada à força pode ficar como "jogador fantasma" na sala por um tempo (código igual ao publicado).

## 2026-12-05 · funcionalidades do master (sem a lore), feito localmente, SEM commit e SEM publicar
Feito e testado (testes/jogo.js: 28 itens ok): ouro (zumbis e baús), loja visual do mercador (ilha/loja.js, porta do Armazém Geral), baús 3D novos, 5 cenas novas no chão, moto custom (2), mapa com raio 320 (cerca de 5x a área; miolo igual) e 8 regiões (ilha/regioes.js) com trilhas, criaturas e baús, grade de colisão, pentagramas removidos (círculo e coluna de luz; emblema redesenhado).
Pedidos do usuário: tirar qualquer pentagrama (público variado); mapa "do tamanho do terrestre do Vice City antigo", com desenho bom; pontos de interesse com puzzles depois.
Falta: mapa do tamanho do Vice City (exige carregar o mundo por pedaços; desenhar ilhas, pontes e distritos antes) · armas novas (besta, revólver, escopeta, rifle, bazuca) · fases dos 3 chefes · visual das magias, mão em 1ª pessoa, tetos · conferir visual de tudo jogando · online com dois aparelhos depois destas mudanças · desempenho em celular.
Lore (capítulos, diálogos, cinemáticas, final): por último.

## Mapa em papel, placas e lugares da lista do master
Feito (testado no navegador por log; visual não conferido, online não retestado):
- Mapa em papel na tecla M e no botão "Mapa" da pausa; radar da tela escondido; som passou para F9.
- Placas: poste com setas na capela, entrada das 8 regiões, Pouso das Almas, casas isoladas e ponte.
- 24 pontos de coleta (3 por região, reaparecem em 150 s), arenas com braseiros (cemitério, sangue, ossário) e ponte final fechada.
Falta: chefes ligados às arenas, uso da ponte final, puzzles nos lugares e a ampliação no porte de Vice City.

## Mapa preenchido (decisão do usuário: não precisa ser do tamanho de Vice City, e sim bem cheio)
Feito e conferido no navegador com imagens (online não retestado):
- Trilhas sinuosas, anel de estradas, rua interna e tochas pelo caminho; 8 capelinhas com os tomos.
- Sítios montados na beira das estradas (ilha/lugares.js); móveis soltos no mato, círculos de pedra e anéis de luz removidos.
- Mata no anel de fora, mais criaturas andarilhas e mais fauna; baús só em capelinhas, sítios e regiões, com tampa corrigida.
- Placas com aspecto velho; mapa nas mãos (M) com escurecida, zoom na roda e arraste. Teste no navegador pode usar imagens (liberado pelo usuário).

## Menus, inventário e besta
Feito e testado no navegador (online não retestado; nada publicado):
- Menu inicial e pausa deitados; lista de controles atrás do botão "Controles".
- Inventário em quadradinhos (ilha/inventario.js) com corpo, grade e ficha: empunhar/vestir, largar, melhorar, reparar, desmontar, jogar fora.
- Besta (loja por 180 de ouro, 12 virotes na compra; virotes se fabricam com 1 ferro + 1 osso = 8).
- Peça ou poção largada no chão não é salva: some ao recarregar.
Próximo do master: revólver, escopeta, rifle, bazuca; chefes com fases ligados às arenas; visuais das magias; mão em primeira pessoa.

## Revólver (testado no navegador por log; modelo e som não conferidos; nada publicado)
- Loja por 320 de ouro, com 12 balas. Tambor de 6, recarga automática de 1,5 s; o tambor vai no save.
- Balas se fabricam com 2 ferro + 1 pó = 6. O som do tiro é provisório.
- Próximo: escopeta, rifle, bazuca; chefes com fases; visuais das magias; mão em primeira pessoa.

## Armas completas e vida sobre os inimigos
- Escopeta 12, rifle de caça e bazuca, com munição própria (cartucho, foguete) fabricável na mochila.
- Cada arma aparece num lugar diferente; as melhores ficam mais longe e vigiadas por inimigos de nível mais alto.
- Vida e nível escritos sobre a cabeça dos inimigos próximos (guardas em laranja).
- Falta: testar online em dois aparelhos; munição das três armas novas não é vendida na loja.

## Nome e identidade novos (Horror Story)
- Nome único em qualquer idioma. Logo e floresta do menu são desenhados em identidade/marca.js.
- Menu continua horizontal. Endereço do site, repositório e chaves de save mantêm o nome antigo de propósito.

## Revisão de modelos 3D (primeira passada)
- Refeitos: facão, faca, machado, revólver, escopeta, rifle, bazuca, tocha, cruz, barraca e arco.
- Falta revisar em imagem: interiores das casas e do hotel, fauna, moto e cenários grandes montados no mapa. Vitrine: testes/vitrine.js.

## Chão, IA e mapa velho
- Cabanas em terreno inclinado ganharam escada com corrimão até a porta (antes o piso ficava até 1,27 m acima do chão).
- Inimigos: contornam obstáculos, cercam pelos lados, lembram onde viram o jogador e vasculham, ouvem tiros (besta é silenciosa) e voltam ao posto.
- Mapa em pergaminho rasgado e queimado, com manchas, anotações e sangue. Pausa em grade compacta.
- Falta: capelinhas e sítios em terreno inclinado; testar online em dois aparelhos; testes/jogo.js falha "mapa igual" na primeira carga depois de mudar o mapa.

## Tela limpa, teto da capela e despertar
- Fontes anteriores de volta (a fonte nova fica só no logo). HUD sem painéis de tomos, rito, distâncias, local e barra no topo; chance de captura vai sobre a cabeça ao conjurar.
- Capela com forro, vigas, empenas e telhado (o telhado some quando se está dentro).
- Personagem novo e quem morre despertam num de quatro cantos afastados (DESPERTARES em ilha/lugares.js), com maca, cruzes, tocha e um pau.
- Sustos mais frequentes quando agachado.

## Interiores e marcos das regiões (feito)
- ilha/interiores.js: lambris, vigas, lampiões, divisórias, lareiras e detalhes próprios por tipo de casa (teste confirma que nenhum cômodo ficou bloqueado).
- ilha/marcos.js: marco central em cada região: mausoléu cercado, árvore oca com gaiolas, altar de sangue, celeiro queimado com moinho, portal de ossos, templo em ruínas, acampamento fortificado e torre do Fim da Ilha.
- Moto e bicicleta revisadas em imagem, sem mudanças. testes/foto.js fotografa o mundo montado.

## Próxima rodada de modelagem
- Fauna (revisada só no código), arenas, ponte final e posto do mercador.
- Dar função de jogo aos marcos (objetivos, risco e recompensa); hoje são cenário com colisão.

## Rodada de 05/12 (publicada)
- Motosserra (Campo dos Espantalhos, vigiada por lenhadores); repetir a tecla da magia guarda a magia.
- Cão Sebo: casinha perto da capela; 10 ossos (esqueletos) viram companheiro.
- Placas: E abre cena aérea com a história do lugar; pontos de interesse na primeira visita.
- Níveis saíram: aura (cresce ao enfrentar criaturas, a noite desperta). Conquistas, primeira versão, no menu de pausa.
- Cidade com Rua do Alto, Beco do Sino e duas travessas; cada região ganhou cabana de lenhador, casa extra e casinha de cachorro.

## Falta conferir
- Teste "rifle fere" falha de forma intermitente dentro da bateria; isolado o rifle causa dano (59). Corrigir o teste.
- Online (dois jogadores) não retestado; versões antigas e novas não se misturam (mapa mudou).
- Caminhar pelas ruas novas jogando; trilha do norte encosta nas casas da Rua do Alto.
- Mais lore e animações de história; conquistas com recompensas; cão no online.

## Rodada de 05/12 (parte 2): começo tranquilo e jornada
- Dia dura 5 min e a noite 3,5 min; personagem novo acorda às 07:00 do dia 1, com ~100 s de calmaria.
- Grupos de criaturas nascem dormindo e só acordam entre 42 e 105 m do jogador, limitados por dias/aura; 40% dos grupos viram criatura isolada.
- Jornada guiada (ilha/jornada.js): fogo-fátuo segue a estrada até Pouso das Almas → arma → matar uma criatura isolada → capela. Saves antigos pulam a jornada.
- Fontes: a URL do Google Fonts tinha `family=family=` (HTTP 400), então nenhuma fonte carregava e o celular caía no `cursive`. Corrigido em identidade/tema.css.
- Menus: botões facetados trocados por vidro fosco com fio fino; pausa compacta no celular em paisagem.
- Falta conferir: online (sala com jornada/cão), sensação real de jogo no celular, ritmo do dia/noite jogando de verdade.

## Rodada de 06/12: abertura revista
- Personagem novo nasce no sul (26,108) ou oeste (-126,27), longe da cidade.
- Jornada: Armazém Geral → facão dentro da casa → ao sair, 2 zumbis → só então a ilha "liga" (criaturas, tomos). Objetivo na lateral esquerda com distância e seta; sem luz-guia.
- Dia colorido, porém encoberto e com névoa leve (suspense); noite mais densa e embaçada.
- Menus minimalistas (só texto e fio); pausa sem rolagem, dimensionada pela altura.
- Falta conferir: online com a jornada, leitura do painel lateral no celular real, equilíbrio de cor do dia jogando.

## Cobertura do Prompt Master (estimativa em 06/12; % = quanto da fase está jogável)
| Fase | % | Estado |
|---|---|---|
| 01 Auditoria e correções | 80 | troca de cenário, tetos e fundações já tratados antes; mão em 1ª pessoa e objetos flutuantes não reconferidos agora |
| 02 Missões | 90 | 8 capítulos, 24 missões (19 principais+5 secundárias) em `ilha/dados_campanha.js`; lógica `ilha/campanha.js`; objetivo lateral com seta; diário "Missões" na pausa; `dados/campanha.json` exportável. Falta: sincronizar no online |
| 03 Interface/inventário | 85 | HUD, inventário em grade, conquistas, mixer; falta bússola e polir mobile real |
| 04 Ouro/comércio | 95 | ouro, baús, loja visual, falas do mercador do master |
| 05 Expansão da ilha | 85 | raio 320, 8 regiões, marcos, ruas novas, ponte final que abre na última oração; falta carregar por pedaços |
| 06 Armas/veículos | 95 | besta, revólver, escopeta, rifle, bazuca, motosserra, bicicleta e moto |
| 07 Criaturas/IA | 70 | comportamentos e condutas existem; falta revisar cada criatura famosa do master |
| 08 Magias/VFX | 65 | nove magias com efeitos; falta polir 1ª pessoa |
| 09 Cinematografia | 70 | 10 cenas CIN_001..010 em tempo real (câmera aérea + texto, durações do master, pular com E/toque, tocam uma vez por personagem); falta atuação de personagens e keyframes por cena |
| 10 Abertura/tutorial | 65 | jornada despertar→armazém→facão→2 zumbis; CIN_001 está pronta nos dados mas NÃO toca sozinha (para não atrasar o começo); falta o quarto 3D |
| 11 Campanha/narrativa | 70 | missões e cenas de memória; faltam fotografias/objetos pessoais no mapa e diálogos longos |
| 12 Chefes | 70 | invocação, falas, cena de entrada, 2 fases com aliados; falta arena dedicada e ataques únicos |
| 13 Terror/áudio | 60 | sustos e sons existentes + mixer (geral/música/efeitos); falta sons direcionais e intensidade ajustável |
| 14 Final | 75 | última oração abre a ponte, travessia caminhável, CIN_010 e textos finais; falta a cena 3D do quarto e créditos completos |
| 15 Otimização/testes | 60 | bateria de 66 testes no navegador; falta teste de progressão longa e com jogadores reais |
Média aproximada: ~77%. Não testado: online (campanha não sincroniza), celular real, ritmo de jogo longo.

## Rodada de 06/12 (parte 2): correções de abertura e física
- Objetivo só em texto: sem seta, sem distância, sem dica de local (jornada e campanha).
- Bug achado: o fundo do menu rodava o mundo com o save do último personagem (etapa 99) e acordava criaturas antes do personagem novo existir. Agora `dormirTudo()` ao criar personagem; nada nasce antes do facão (teste "nada nasce antes do facão").
- Sustos desligados durante a jornada; controle "Sustos" (intensidade) no mixer da pausa; dicas curtas de controle nas etapas.
- Portas: a folha gira para o lado oposto a quem abre (de fora abre para dentro); não fecha com alguém (jogador ou criatura) na passagem ou no arco da folha. Limitação: uma folha aberta ainda pode atravessar móvel do outro lado.
- Itens: auditoria de 58 itens (nenhum dentro de obstáculo, na água ou flutuando); o facão do armazém agora fica no ponto mais livre da casa (folga 1,67 m). Poções dentro de casas podem ficar encostadas em móveis por design.
- Ainda pendente (sem lore): sons direcionais, arena própria dos chefes, bússola (descartada por ser "estilo Ubisoft"), sincronizar campanha no online, conferir tetos e mão em 1ª pessoa.

## Rodada de 06/12 (parte 3): sentido dos lugares, armários, armas em suportes, IA
- **Memórias dos lugares** (`ilha/historias.js`): 87 bilhetes legíveis com E (cidade inteira, 8 regiões, cantos de estrada e moradas), cada um explicando o que o lugar foi e ligando à história (03:07, quarto 4, ponte que só aparece com a oração, etc.). Cada bilhete fica num caixote com folha brilhante; primeira leitura dá 5 de essência; guardados no save (`J.bilhetes`). Missão secundária "Arqueólogo do pesadelo" (12) e conquista (20).
- **Frase ao entrar pela primeira vez** em cada casa nomeada (ex.: "Funerária paz eterna · o último endereço"), uma vez por save (`J.visitas`); não aparece durante a jornada inicial.
- **Ar próprio de cada lugar** (partículas só por perto, ~100 emissores): almas azuis no cemitério, esporos na floresta, cinza vermelha na névoa de sangue, vaga-lumes nos espantalhos, runas nas ruínas, brasa nas fogueiras e no fogo das bruxas, poeira em toda casa, fumaça de chaminé (ferraria, padaria, lanchonete, cortiço e cabanas), almas verdes sobre a funerária e cinzas vermelhas sobre a escola.
- **Armários que abrem** (`ilha/armarios.js`): um por casa (dois nas grandes); munição em rodízio (bala, virote, cartucho, bala) ou só teias (~64%). Novo guarda de caminhabilidade (`razaoAndavel`): móvel nenhum isola um canto (o Saloon falhava com 88%).
- **Armas do mapa** pousam em suportes (toco, expositor, caixote, pedra) e se pegam com E.
- **IA**: reação escalonada (cada criatura do grupo demora um pouco diferente a reagir), flanco em grupo (giram em volta do alvo em vez de fila indiana) e criaturas muito feridas recuam por alguns segundos.
- Bateria no navegador: 79 testes ok. Falhas esporádicas já vistas e não reproduzíveis na repetição: "rifle fere", "chefe muda de fase" (1 vez). "Mapa igual entre cargas" só falha na primeira carga depois de mudar o código.
- Não verificado: aparência real dos caixotes/chaminés/partículas em tela (câmera de teste difícil), desempenho medido (FPS/draw calls), online (bilhetes e armários não sincronizam), celular real.

## Parte 4 — minas, chefes, cinema e ajustes

Feito e testado no navegador (bateria 89/89 + `node testes/verificar.js`):
- Fonte única (Barlow Semi Condensed, a do Vida/Mana/Vigor) e menus só com texto clicável; título sem caduceu.
- Cidade sem criaturas; menos bichos fora dela e IA mais cautelosa (reação, flanco, recuo).
- Dia mais penumbroso (neblina, luz e pós-processamento).
- 7 níveis de força (= as 7 auras), mostrados na ficha e no aviso de subida.
- 15 minas (uma por criatura, `ilha/minas.js`): labirinto próprio, placas de história, chefe e baú com a melhor arma no fim; 8 chefes de região nas arenas do mapa.
- Cena aérea corrigida (a câmera não era tomada pelo quadro quando o HUD pulava o ciclo) e agora também abre sozinha na 1ª chegada a cada lugar-chave (capela, pouso, ponte, regiões).
- Bicicleta/objetos não afundam no chão; menos placas na frente da capela; grama só em áreas verdes e bem mais rala.

Não verificado: online/multiplayer (minas, chefes, armários e bilhetes não sincronizam), celular de verdade, desempenho em máquina fraca, missões/conquistas ligadas às minas, marcadores das minas no mapa.

## Parte 5 — armas, veículos, pausa e vidro
- Feito: armário aberto oco com prateleiras; poses de duas mãos e recuo para todas as armas de fogo (1ª e 3ª pessoa); motosserra com som, dentes girando e vibração; 2 de cada veículo espalhados; menos itens; herói mata inimigos (captura continua); chão suave sem aspecto triangular.
- Menu de pausa: cartão de vidro central com 3 itens (Voltar ao jogo, Voltar ao menu, Opções); o resto fica em Opções (`ilha/pausa.js`). Paleta roxa trocada por neutra (jogo.css/toque.css, luzes das casas).
- Janelas: vidro fosco com moldura em barras; a placa "Rua do Alto" saía da parede da lanchonete e foi movida para a rua.
- Alcance de visão maior (câmera 460, névoa mais rala, chunks e vista maiores).
- Emboscadores não se escondem de novo depois de revelados (suspeita do "inimigo some ao chegar perto"; não reproduzido em teste).
- Não verificado: som da motosserra, desempenho com o alcance maior (celular), online, "negócio na frente da casa" (talvez fosse a placa), teste "rifle fere" intermitente.
