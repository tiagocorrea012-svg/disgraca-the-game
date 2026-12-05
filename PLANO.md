# Disgraça The Game: análise e próximos passos

**Visão:** mundo aberto de terror, com sobrevivência, captura de criaturas por magia e construção de base. Referência de estrutura: Once Human, com foco em medo de verdade.

## Decisão mais importante: a engine
O protótipo em Three.js serve para provar as regras rápido. Um mundo gigante com base, muitos inimigos, save e som pesado vai pedir uma engine. A sugestão é testar o **Godot** (gratuito) ou a **Unreal** (visual mais forte, exige PC melhor) **antes** de construir base e mapa grande.

| Aproveita na troca | Precisa refazer |
|---|---|
| Regras, números, identidade visual, logo, forma dos modelos | Programação, animações, interface, esqueletos dos personagens |

## Ordem sugerida
1. **Sensação (agora):** jogar, ajustar animações, câmera, combate e dificuldade.
2. **Medo:** som (passos, vento, choro da Chorona, sino), noite mais fechada com lanterna limitada, batimento cardíaco, sustos raros.
3. **Sobrevivência:** recursos, coleta, fome ou sanidade, salvar na capela.
4. **Base:** construir perto de santuários, almas trabalhando (coletar, vigiar).
5. **Mundo:** regiões com identidade própria (cemitério, floresta, hospital, matadouro), cada uma com seu grupo e um chefe.

## Ideias para o terror
- **Sanidade:** cai no escuro e perto de certas criaturas; baixa, distorce a tela e cria vultos falsos.
- **Preço da magia:** conjurar atrai atenção; almas fortes cobram vida ou sanidade.
- **Regra própria por inimigo,** como a da Chorona: um que só anda quando você não olha, um que segue a luz do lampião, um que ouve passos.
- **Capela como alívio:** quanto mais longe dela, pior o ambiente.

## Cuidados
- Antes de publicar, afastar mais do original os personagens inspirados em outros jogos (nome, silhueta, comportamento). A Chorona é a mais próxima da referência.
- O jogo ainda não salva e não tem som nem controle de toque.
- Para o mundo crescer: carregar o mapa por pedaços e reduzir as peças de cada criatura distante.
