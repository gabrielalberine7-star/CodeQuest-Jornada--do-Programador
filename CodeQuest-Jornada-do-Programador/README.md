# CodeQuest: Jornada do Programador

CodeQuest: Jornada do Programador é um jogo 2D em pixel art para navegador. O jogador explora um mapa retrô, interage com portais e NPCs, enfrenta bugs digitais e avança respondendo exercícios de programação.

O projeto foi criado para funcionar localmente, sem banco de dados, sem instalação obrigatória e sem frameworks. Basta abrir o arquivo `index.html` no navegador.

## Objetivo educacional

O objetivo do jogo é ajudar estudantes a aprender conceitos de programação de forma gamificada. Cada área do mapa representa uma linguagem ou tecnologia, e cada desafio apresenta uma pergunta com alternativas, resposta correta, explicação simples, dificuldade e recompensa em XP/moedas.

O jogador começa com HTML desbloqueado e libera novas áreas ao concluir níveis básicos.

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript puro
- Canvas API para o mapa 2D e sprites em pixel art
- localStorage para salvar progresso e idioma
- Web Audio API para sons opcionais simples

## Funcionalidades principais

- Tela inicial com Novo Jogo, Continuar, Selecionar Idioma e Créditos.
- Sistema de idiomas em Português e Inglês.
- Save local com nome, idioma, fase atual, tecnologias desbloqueadas, exercícios concluídos, pontuação, nível, acertos, erros e data do último progresso.
- Mapa 2D em Canvas com cenário maior, tiles de grama, estrada, água, pedras e árvores.
- Personagem controlável por WASD ou setas.
- Controles de toque básicos em telas menores.
- NPCs tutores e portais de tecnologia.
- Batalhas educativas contra bugs, erros e monstros digitais.
- Exercícios de múltipla escolha com explicação.
- XP, moedas, nível do jogador e barra de progresso.
- Conquistas.
- Reset de progresso.
- Mensagem de conclusão de tecnologia.
- Tutorial inicial.

## Como rodar no navegador

1. Abra a pasta do projeto.
2. Dê dois cliques no arquivo `index.html`.
3. O jogo será aberto no navegador padrão.

Também é possível arrastar o arquivo `index.html` para uma janela do navegador.

## Como abrir com Live Server no VS Code

1. Instale a extensão **Live Server** no VS Code.
2. Abra a pasta do projeto no VS Code.
3. Clique com o botão direito no arquivo `index.html`.
4. Selecione **Open with Live Server**.
5. O jogo será aberto em um endereço local, como `http://127.0.0.1:5500`.

Usar Live Server é opcional, mas pode ser mais confortável durante edições.

## Estrutura de arquivos

```text
.
├── index.html      # Estrutura das telas, HUD, modais e Canvas
├── style.css       # Visual pixel art, responsividade e interface
├── questions.js    # Banco de perguntas em Português e Inglês
├── script.js       # Lógica do jogo, mapa, save, idioma, progressão e Canvas
└── README.md       # Documentação do projeto
```

## Como editar ou adicionar perguntas

As perguntas ficam no arquivo `questions.js`, dentro do array `window.CodeQuestQuestions`.

Cada pergunta é criada com a função `question(...)`:

```js
question(
  "html-1-1",
  "html",
  1,
  "easy",
  "Pergunta em português",
  "Question in English",
  ["Alternativa A", "Alternativa B", "Alternativa C", "Alternativa D"],
  ["Option A", "Option B", "Option C", "Option D"],
  1,
  "Explicação em português.",
  "Explanation in English."
)
```

Campos importantes:

- Primeiro valor: id único da pergunta.
- Segundo valor: tecnologia relacionada, como `html`, `css`, `javascript`, `typescript`, `react`, `node`, `python`, `java`, `csharp`, `php` ou `sql`.
- Terceiro valor: nível `1`, `2` ou `3`.
- Quarto valor: dificuldade `easy`, `medium` ou `hard`.
- Alternativas: arrays com 4 opções.
- Resposta correta: índice da alternativa correta, começando em `0`.

Exemplo: se a alternativa correta for a opção B, use `1`.

## Como funciona o save com localStorage

O jogo salva o progresso no navegador usando a chave:

```text
codequest.save.v1
```

O save contém:

- Nome do jogador.
- Idioma escolhido.
- Fase ou tecnologia atual.
- Tecnologias desbloqueadas.
- Exercícios concluídos.
- Pontuação total.
- XP.
- Nível do jogador.
- Moedas.
- Quantidade de acertos.
- Quantidade de erros.
- Conquistas liberadas.
- Data do último progresso.

O idioma também é salvo separadamente na chave:

```text
codequest.language.v1
```

O progresso fica apenas no navegador atual. Se o usuário limpar os dados do navegador ou usar outro dispositivo, o save não será transferido automaticamente.

## Como funciona o sistema de idiomas

O jogo possui Português e Inglês.

Os textos da interface ficam no objeto `I18N`, dentro do arquivo `script.js`. As perguntas ficam em `questions.js`, com textos separados para `pt` e `en`.

Quando o jogador muda o idioma:

1. A escolha é salva no localStorage.
2. Menus, botões, HUD, mensagens, conquistas e desafios são atualizados.
3. O idioma escolhido passa a fazer parte do save do jogador.

## Como funciona a progressão

O jogador começa apenas com HTML desbloqueado.

Regras de desbloqueio:

- Completar HTML básico desbloqueia CSS.
- Completar CSS básico desbloqueia JavaScript.
- Completar JavaScript básico desbloqueia TypeScript, React e Node.js.
- Completar TypeScript básico desbloqueia Python.
- Completar Node.js básico desbloqueia Python, PHP e SQL.
- Completar Python básico ou SQL básico desbloqueia Java e C#.

Recompensas de XP:

- Exercício fácil: +10 XP.
- Exercício médio: +20 XP.
- Exercício difícil: +35 XP.

A cada 100 XP, o nível do jogador aumenta automaticamente.

## Ideias futuras

- Adicionar sprites desenhados em arquivos de imagem.
- Criar mapas diferentes por bioma.
- Adicionar missões com sequência de diálogos.
- Incluir desafios de completar código.
- Criar chefes por linguagem.
- Adicionar inventário de itens educativos.
- Exportar e importar save em JSON.
- Adicionar mais perguntas por linguagem.
- Criar ranking local.
- Adicionar modo revisão para perguntas já respondidas.

## Créditos

Projeto educativo criado como base expansível para estudo de programação com HTML, CSS, JavaScript, Canvas API e localStorage.
