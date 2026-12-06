# Fase 0 · Auditoria e correções estruturais (05/12/2026)

Base: v32 (commit f981db6). Alterações **só locais**: sem commit, sem push, sem mexer no banco.

> **Depois da auditoria:** a pedido do usuário, a troca de cenário foi removida e a ilha passou a ser fixa. O que aqui trata dela é histórico.

## 1. Objetivo
Entender o que existe, achar regressões críticas na base e corrigi-las antes de qualquer funcionalidade nova.

## 2. Arquivos envolvidos
ilha/jogo.js, ilha/ameacas.js, ilha/online.js, ilha/config.js, ilha/index.html, estudio.html, modelos/index.html, servidor.js, .vercelignore, testes/ (novo).

## 3. Alterações realizadas
| Gravidade | Problema (reproduzido) | Correção |
|---|---|---|
| Crítica | Os 3 chefes perdiam a vida multiplicada no primeiro quadro (Coveiro: 2520 → 360) | o multiplicador fica na criatura (`e.vezes`) |
| Alta | Online: o convidado via o chefe como criatura comum; a captura por ele era aceita pelo anfitrião (visto no código) | o chefe vai no retrato da rede; convidado e anfitrião recusam a captura |
| Alta | Save ilegível era apagado em silêncio | cópia em `<chave>.corrompido` antes de gravar por cima |
| Alta | Save em formato errado (`{}`) impedia o jogo de abrir | formato validado; o antigo é guardado à parte |
| Média | `servidor.js` caía com `%00` no caminho ou com `GET //` | responde 400 |
| Baixa | Falha ao gravar (disco cheio, modo anônimo) passava calada | aviso na tela, uma vez |
| Baixa | Online: nomes como `constructor` passavam por tipo de criatura ou arma (visto no código) | só chaves próprias das tabelas |
| Baixa | Three.js e PeerJS vinham do CDN sem conferência | `integrity` nas três páginas |

**Atenção ao equilíbrio:** os chefes nunca tinham sido enfrentados com a vida projetada (x7, x11, x18). Precisa de teste jogando.

## 4. Funcionalidades reaproveitadas
Nada foi reescrito. Contas, amigos, save na nuvem, voz, captura e rito diário não mudaram de regra.

## 5. Testes executados
- `node testes/verificar.js`: sintaxe, arquivos citados nas páginas, servidor diante de pedidos malformados. Passou.
- `testes/jogo.js` no navegador (solo): posições, 9 magias, chefe, captura de chefe, santuário, troca sem teleporte, ida e volta do save. Passou.
- Online no `servidor.js` com duas abas na mesma máquina: convidado vê o Coveiro com 2520, não captura; anfitrião mantém o chefe; a troca de cenário monta o mesmo tema e os mesmos obstáculos nos dois.
- Troca de cenário repetida 40 vezes e 4 séries de convocação: memória de geometrias estabiliza.
- Estúdio e vitrine carregam o Three.js com a conferência ligada.

**Não testado:** nuvem/banco real, sala pela internet (PeerJS), voz, celular, dois computadores, desempenho (quadros por segundo) e aparência (sem conferência visual).

## 6. Problemas encontrados e ainda abertos
Troca de cenário (requisito central):
- a cidade, as outras casas, postes, luzes e obstáculos continuam lá fora;
- os 5 cenários só mudam decoração e névoa (sem criaturas, sons ou recursos próprios);
- o cenário não é salvo; quem entra na sala depois não o recebe.

Outros:
- tetos de algumas casas; mão em 1ª pessoa; visual das magias; chão e fundações sem conferência visual;
- chefe em andamento não é salvo (os materiais do ritual se perdem ao recarregar); depois do 3º repete o Titã; não há fases;
- recompensa e progresso de chefe só para o anfitrião; obras não sincronizam;
- tomos antigos são salvos **por posição na lista**: ampliar o mapa exige IDs e migração;
- `banco.sql` (não alterado): senha de 4 dígitos; quem souber o nome consegue travar a conta errando a senha; o limite de 100 contas por hora é global.

## IDs reais
- Magias: fogo, gelo, anel, raio, escudo, meteoro, passo, seiva, nova.
- Armas: maos, faca, pau, taco, facao, machado, cajado, grimorio.
- Criaturas (15): zumbi, esqueleto, aranha, mumia, fantasma, bruxa, palhaco, chorona, enfermeira, lobisomem, vampiro, lenhador, remendado, demonio, carrasco.
- Materiais: carne, osso, seda, ferro, couro, essencia, po, alma, cristal, sangue, selo, selo_maior, nucleo.
- Chefes (ameacas.js): Coveiro Colossal (osso 5; 100 essência), Mãe das Lamúrias (alma 3, nucleo 1; 200), Titã Desperto (cristal 3, sangue 2, nucleo 2; 400).

## Regras do rito como estão em diario.js
- Dívida (vida a 50%): amanhecer sem o tomo da noite ou sem ter orado.
- Selo das magias: amanhecer com menos de 2 tomos lidos no ciclo; abre ao ler 2.
- Há três sistemas separados: tomos antigos (8, sabedoria), tomos do rito e livros de magia.

## Documento mestre: o que ainda não existe
Missões e capítulos, cinemáticas configuráveis, ouro e loja visual (o mercador atual é um evento que vende 4 materiais por essência), armas de fogo e besta, motocicleta, mapa 5x, tutorial, final, volumes separados de áudio.

## 7. Pendências e ordem sugerida
1. Fase 1: troca de cenário completa (some a cidade, mesma casa, multiplayer e entrada tardia).
2. Fase 2: tetos, assentamento/fundações com teste que meça o vão, mão em 1ª pessoa.
3. Fase 3: dados de missões, capítulos e diálogos em arquivos próprios, com IDs e migração do save.
4. Depois: tutorial e capítulos, economia, chefes com fases, armas, mapa, moto, cinemáticas, final.

## 8. Critérios de aprovação
- [ ] `node testes/verificar.js` e `testes/jogo.js` sem falhas.
- [ ] Você joga uma luta de chefe e aprova a dificuldade.
- [ ] Um teste online em dois aparelhos.
- [ ] Autorização para commit e publicação.
