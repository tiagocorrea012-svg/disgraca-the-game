# Disgraça The Game

Jogo 3D low-poly de terror que roda no navegador (HTML + Three.js r128 via CDN, sem build).
Gênero: sobrevivência com captura de criaturas, no espírito de Palworld, mas extremamente simplificado. Criaturas e visual são originais.

## Ordem de trabalho combinada
1. **Modelos** (concluída): os 16 modelos foram criados e aprovados.
2. **Estética** (próxima fase): ilha em penumbra, macabra, com sangue no cenário. O cenário continua mais low-poly que os personagens.
3. **Funcionalidade**: jogabilidade completa.

## Jogo atual (`ilha/`)
- `ilha/index.html` + `jogo.js` + `jogo.css`: ilha jogável. Usa os modelos de `modelos/criaturas.js`.
- Captura por conjuração com a mão (R ou botão direito, custa mana). Grimório com 10 páginas, até 3 almas convocadas; elas sobem de nível com o uso.
- 8 tomos no mapa: ler parado por 10 s (E) aumenta a sabedoria arcana e a força de captura.
- HUD inspirado em The Elder Scrolls Online: bússola no topo, vida do alvo, barras de mana/vida/vigor e barra de ações.
- Ainda não tem: salvamento, som, controles de toque, coleta/trabalho das criaturas, ciclo dia/noite.

### Versão 2 (atual)
- Arquivos: `mundo.js` (cenário, capela, fumaça, pentagramas, fusão de malhas), `anim.js` (estilos de animação por criatura), `jogo.js` (regras e telas). Versão anterior em `versoes/v1/`.
- Menu inicial, criação de personagem (2 personagens, cor da blusa e do short), pausa, grimório e altar.
- Capela central: porto seguro, fonte de cura e altar do saber (melhorias pagas com essência).
- Inimigos em grupos de até 3. Chorona: percebe quem chega perto (7 m), bate 3 vezes e foge; só é capturável chorando e de longe.
- Conjuração com pentagrama; recolher alma exige 25 s, exaustão 45 s, intervalo geral 4 s.
- Visão e próximos passos em `PLANO.md`.

### Versão 3 (atual)
- Novos: `estudio.html` + `estudio.js` (apresentação, animações por criatura e layout da interface), `ilha/config.js` (dados compartilhados), `ilha/efeitos.js` (partículas ao surgir e sumir). Cópias anteriores em `versoes/` (`v3/` é o estado com formas arredondadas, rejeitado).
- Save automático no navegador (`disgraca.herois2`); ajustes do Estúdio em `disgraca.animacoes` e `disgraca.ui`. Tecla U: modo administrador.
- **Estética aprovada: quadrada, low-poly flat; refinar só acrescentando detalhes** (bloco `DETALHES` no fim de `criaturas.js`). Não arredondar.
- Física em `anim.js` (`fisica`): pernas sem cruzar, pé mais baixo no chão, braços e itens afastados de cabeça e tronco. Nas poses, braço esquerdo abre com `z` negativo e direito com `z` positivo; o mesmo vale para as pernas.
- v5 (cópia anterior em `versoes/v4/`): personagens com quinas chanfradas, ícosaedros pontudos e texturas pintadas (`PONTA` em `criaturas.js`, só nos personagens); sangue é decalque com textura.
- Golpes com arma usam `POSES_GOLPE` em `anim.js`: pose absoluta do braço e direção da arma (`userData.arma`, lâmina no eixo +y). Carrasco arrasta o machado (`userData.repouso`). Vampiro lança orbe de sangue (alcance 5), aranha ferroa e deixa veneno, lobisomem corre de quatro, balão com mola. Efeitos em `efeitos.js` (glifos ao surgir, `efeitoGolpe`).
- Câmera suave com tremor de câmera na mão e desfoque de movimento (opção no Estúdio). Vários sobreviventes salvos com nome, nível e posição em `disgraca.herois2`.
- Terror: névoa densa (menor dentro da capela), pouca luz ambiente; lamparina do herói ilumina em volta e à frente (F apaga).

## Identidade visual (`identidade/`)
Referência em `referencia.webp`. `logo.svg` (traçado do original), `simbolo.svg` (círculo arcano), `tema.css` (cores e fonte Cinzel). Interface premium, minimalista, noite verde-azulada, osso e magia ciano.

## Estrutura
- `modelos/criaturas.js`: todas as funções de modelo, compartilhadas entre vitrine e ilha.
- `modelos/index.html`: vitrine 3D dos modelos (palco de cemitério, giro, zoom). Cada modelo é uma função que devolve um `THREE.Group`, com `userData.tick(t)` para a animação parada.
  - `rig(opts)` monta um humanoide articulado (quadril, coluna, peito, cabeça, ombro/cotovelo/mão, quadril/joelho/pé). Reaproveite-o para novos humanoides e animações.
  - Utilitários: `add`, `G`, `prism`, `limb`, `eyes`, `blood`, `glow`, `M` (materiais flat-shaded com cache).
- `prototipo-ilha/index.html`: primeiro protótipo jogável (versão colorida "Ilha dos Bichinhos"). Serve de base para a mecânica: mundo, coleta, equipe que segue e trabalha, ciclo dia/noite e controles de toque.

## Modelos
| Modelo | Status |
|---|---|
| Sobrevivente (personagem jogável: lampião, facão, mochila) | Aprovado |
| Zumbi | Aprovado |
| Esqueleto | Aprovado |
| Fantasma | Aprovado |
| Vampiro | Aprovado |
| Lobisomem | Aprovado |
| Múmia, Bruxa, Demônio, Aranha gigante, Palhaço assustador | Aprovados |
| Enfermeira Sem Rosto, Lenhador da Motosserra, Carrasco de Ferro, Remendado, Chorona | Aprovados |

Os cinco da última linha são inspirados em arquétipos de outros jogos de terror, com nome e visual próprios. Mantenha assim: não copie nomes nem desenhos originais.

Diretrizes de modelo: low-poly com flat shading, mas detalhado (articulações, rosto, roupas, acessórios). Para o personagem, nada de estilo "Roblox"/blocos.

## Decisões de jogabilidade (para a fase de funcionalidade)
- **Captura por magia de conjuração, não por esfera.** O personagem conjura um feitiço para tentar capturar o monstro. A chance começa baixa e aumenta conforme o personagem evolui. Ideia: nível de magia e círculo arcano em volta do alvo.
- **Câmera controlada pelo mouse** (estilo jogo de PC com pointer lock: clicar trava o mouse e mexer gira a câmera). Atenção: no visualizador de artifacts do claude.ai o pointer lock pode ser bloqueado, então mantenha uma alternativa.
- Monstros capturados lutam ao lado do jogador e trabalham (herdado do protótipo).

## Rodar localmente
Basta abrir o HTML no navegador. Se preferir um servidor: `npx serve .` ou `python -m http.server`.

## v6 (magia, cenário e desempenho)
- Ordem dos scripts: criaturas, config, otimiza, mundo, cenario, anim, pos, som, efeitos, magia, jogo.
- otimiza.js: QUALIDADES (baixa/media/alta + automática, em localStorage 'disgraca.qualidade'); enxugar() junta peças por articulação com cor nos vértices (peças animadas pelo tick ficam soltas); mundo.fundir usa o mesmo material pintado.
- magia.js: MAGIAS, ARMAS, combo GOLPES, itens no chão, poções. Tomos liberam magias.
- cenario.js: texturas, árvores, grama, auras, assentavel() (selos no relevo). pos.js: brilho/borrão/tensão. som.js: áudio sintetizado.
- Regras: uma alma em campo; armas só enfraquecem, magias podem matar; água é atravessável.
- Não adicionar sprites grandes ou luzes sem medir: o custo principal é preenchimento e desenhos por quadro.

## v7
- RAIO=102 (cenario.js GLSL_ALTURA repete a borda: d-88). objetos.js: aderecos fundidos e paletes/barris/bausinteragiveis; carregar depois de mundo.js.
- Forca das criaturas = tomos lidos (fortalecer/arder em jogo.js). Mira das magias = centro da tela (magia.naMira). Gelo so deixa lento.
- Filtro de camera no pos.js (tecla X, 'disgraca.filme'). Audio sera refeito pelo usuario depois.

## v8 (começo do realismo)
- recursos/ guarda os originais do Poly Haven (CC0); `node ferramentas/converter.js` gera ilha/recursos.js (dados embutidos, abre direto do arquivo). Carregar recursos.js e real.js antes de mundo.js.
- Usuário não quer prints nem zip sem pedir. Personagens ainda são os modelos em código.

## Modo online
- Pela internet (sem VPN): ilha/sala.js (PeerJS/WebRTC), link ?sala=CODIGO (&dono=1 para quem criou); semente.js deriva o mapa do código. Publicação: GitHub privado + Vercel (vercel.json).
- servidor.js (Node, sem dependências) + SERVIDOR.bat; ilha/online.js. Primeiro cliente local é o anfitrião e simula as criaturas; convidados usam ?codigo=. comSemente() gera a mesma ilha.
- Teste: `ENDERECO=127.0.0.1 SEM_NAVEGADOR=1 PORTA=8123 node servidor.js`.

## v9 (05/12/2026): estilo cartoon de terror
- Referências do usuário: low poly tipo Unturned / kits de Halloween, noite índigo, brilho verde e laranja. Realismo removido (recursos.js, real.js); backup em versoes/v8.
- ilha/halloween.js: árvores, cabanas, torre, cemitérios, abóboras, móveis, caldeirão etc.; assombrar() distribui.
- ilha/som.js: garganta() sintetiza gritos, choro, sussurros, gemidos; sons soltos na noite (assombro()).
- Ainda NÃO publicado: só dar push quando o usuário mandar.

## v10: paleta escura e quente + ilha/fauna.js (ratos, baratas, aranhas, morcegos, corvos; só ambiente, instanciados). Backup da v9 em versoes/v9. Não publicado.

## v11 (05/12/2026)
- O usuario reprovou o tom quente: paleta roxa/azulada, escura e contrastada, luz escassa; ambar so como detalhe (aboboras, lampioes, velas).
- Interface propria, sem cara de The Elder Scrolls (mecanicas iguais): olho-bussola circular, bilhete de missao, cristais de vida/mana/vigor que esvaziam, runas lascadas para armas e magias; fontes Jolly Lodger e Barlow Semi Condensed. Versao anterior em versoes/v10.
- Controles de toque em ilha/toque.js + toque.css (ativos com window.TOQUE, definido em config.js; ?toque=1 forca no PC). Analogico usa jogo.eixo; camera usa jogo.virar.
- Botao de tela cheia em ilha/cheia.js (menu, pausa e HUD do celular). Nao da para testar em navegador headless (permissao negada).

## v13 (publicada em 05/12/2026, commit 2ccdc6c; próximas mudanças só locais até o usuário pedir)
- Controles novos: C agacha (furtividade), Z troca magia, 1 a 9 escolhem, Espaço pula, Ctrl rola, E portas/bike/ler, B buzina, N microfone, I aceita chamado de amigo.
- Arquivos novos: cidade.js, bicicleta.js, tempo.js, susto.js, ataques.js, voz.js, nuvem.js (depois de cheia.js).
- Escala: cidade desenhada em unidades de projeto e ampliada por ESCALA=1.42 (mundo.js, cidX/cidZ); RAIO=145.
- Conta e amigos (nuvem.js): Supabase, projeto ajbrgqqnkpzsfmqdnvyi (conta pessoal do usuário; o conector Supabase do app é da Oneway, não usar). Login com nome + senha de 4 dígitos, tudo pelas funções dg_* de ferramentas/banco.sql (tabelas fechadas, trava após 5 erros). Só a chave pública vai no código (NUVEM.chave).
- SQL instalado e API testada no projeto real; o fluxo completo dentro do jogo foi testado com banco simulado.

## v14 em diante (publicar sempre: o usuário pediu em 05/12/2026 que tudo pronto e testado suba ao site)
- anim2.js: camadas extras de animação (pulo, rolamento, coldre da arma, molas, reação a golpe). Primeira pessoa dentro das casas (botão na pausa).
- pos.js: profundidade em 24 bits e oclusão amostrada no centro do ponto (corrige listras pretas horizontais). Não voltar com linhas de varredura.
- Expansão sandbox/survival/RPG (documento do usuário com 18 itens), feita por etapas. **Etapa 1 pronta**: ilha/dados.js (balanceamento e dados: raridades, traços, materiais, saque, receitas, atributos, corrupção, Lua de Sangue) e ilha/rpg.js (lógica, tela da mochila com tecla O). Save em h.dados.rpg.
- **Etapa 2 pronta**: ilha/equip.js (peças com raridade, atributos sorteados, conjuntos, encantos, melhoria +10, durabilidade/reparo, desmonte, poderes lendários/abissais, quedas no chão). Dados em dados.js; save em h.dados.eq; aba Equipamentos na mochila.
- Próximas etapas: magias por escola e captura avançada/bestiário; companheiros com funções, evolução e fusão; IAs especiais e mais eventos; exploração; construção e defesa; bosses; penalidade de morte.

- **v16**: heroi comeca de maos vazias (ARMAS maos/faca/pau/taco no chao); lanterna so quando equipada (F), mao esquerda; Q arma na direita, 1-9 magia na mao direita com brilho (Passo brilha nos pes); V alterna ombros e primeira pessoa. Heroi e espelhado (raiz.scale.x=-1 em posar).
- **v17**: ilha/embaralha.js: com todos dentro de casa, 50% de a porta bater e o grupo acordar em outra casa com cenario novo (5 temas, semente do anfitriao, msg 'troca').
- **v18**: ilha/diario.js: 2 tomos de manha, 1 a noite (mais forte), oracao diaria no altar (botao Orar); faltando o tomo da noite ou a oracao, vida maxima cai a 50%. Numeros em RITO.
- **v19**: ilha/escolas.js: escolas e proficiencia das magias (nivel 1-5 pelo uso; save h.dados.esc); selos de captura (raro/epico = selo, lendario/abissal = selo_maior, fabricados na mochila) e bonus por criatura em chamas/gelo/tonta.
- **v20**: ilha/companheiros.js: ordens as almas (tecla 0 / grimorio), funcao por especie (combate, cura, luz, protecao, coleta, rastreio), evolucao e fusao no grimorio. Falta: variantes/mutacoes.
- **v21**: ilha/ameacas.js: condutas especiais, eventos (nevoa, eclipse, meteoros, mercador), baus amaldicoados, 3 chefes (Ritual no altar), perda parcial ao morrer com recuperacao; save h.dados.am. Falta da expansao: construcao/defesa de base, ruinas/cavernas, mutacoes. Nada testado com dois jogadores reais.
- **v22/v23**: ordem de inicializacao corrigida (criar sistemas antes do modo DEMO); ilha/obras.js: construcao (J escolhe, Enter constroi): barreira, armadilha, totem, torre; save h.dados.obr; so offline/anfitriao. Falta: ruinas/cavernas com enigmas, mutacoes/variantes, sincronizar obras online.

- v24: troca de cenario mostra tomada externa com zoom lento (dissolver/filmar em jogo.js).
- v25: magias so por livros espalhados (J.sabidas, save 'mg'); sem 2 tomos no dia a magia fica selada no amanhecer (diario.selada).
- v26: uma arma por mao (J.armas = maos + ate 2; pegar com as duas cheias larga a da direita); Tab abre o inventario (rpg.js abas maos/magias, jogo.js inventario/mexer).

## Documento mestre e Fase 0 (05/12/2026)
- O usuário entregou um documento mestre (campanha em 8 capítulos, trabalho por fases, relatório de 8 itens por fase, respostas em português). Fase 0 = auditoria e correções: ver AUDITORIA.md.
- Nesta etapa: não publicar (sem push) nem mexer no banco sem autorização; isso vale acima do "publicar sempre". Parar em 90% do limite do plano e avisar.
- Testes: `node testes/verificar.js`; no navegador, `testes/jogo.js` (instruções no topo). Online local: `ENDERECO=127.0.0.1 SEM_NAVEGADOR=1 PORTA=8123 node servidor.js` e duas abas.
- Multiplicadores de vida de uma criatura ficam em `e.vezes` (fortalecer recalcula `e.max`).

## Troca de cenário removida; mapa fixo (05/12/2026)
- embaralha.js apagado (junto com a câmera externa da troca). Não recriar sem o usuário pedir.
- comSemente (online.js) usa a semente fixa ILHA: mesmo mapa no solo e no online. Plano de pontos de interesse em MAPA.md.
- Usuário prefere Steam/PC; protótipo em Godot ainda não iniciado.
- Protótipo em Godot 4.7.2 criado em Desktop\Disgraça The Game\prototipo (ver LEIAME.md de lá). Aguarda o usuário jogar e decidir a migração.

## Saves (05/12/2026)
Temporada 2: chave local `disgraca.herois2`, nuvem `{v:2,herois}`. Ignorar saves antigos foi decisão do usuário. Tomos antigos salvos por id (`tomosLidos`).
