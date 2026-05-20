(function () {
  "use strict";

  const STORAGE_KEY = "codequest.save.v1";
  const LANGUAGE_KEY = "codequest.language.v1";
  const TILE = 32;
  const WORLD_COLS = 46;
  const WORLD_ROWS = 30;
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  const QUESTIONS = window.CodeQuestQuestions || [];

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const enemyCanvas = document.getElementById("enemyCanvas");
  const enemyCtx = enemyCanvas.getContext("2d");

  ctx.imageSmoothingEnabled = false;
  enemyCtx.imageSmoothingEnabled = false;

  // Textos principais da interface. As perguntas ficam em questions.js.
  const I18N = {
    pt: {
      ui: {
        kicker: "Projeto educativo em pixel art",
        subtitle: "Jornada do Programador",
        playerName: "Nome do jogador",
        namePlaceholder: "Digite seu nome",
        newGame: "Novo Jogo",
        continueGame: "Continuar",
        language: "Selecionar Idioma",
        credits: "Créditos",
        saveNotice: "Seu progresso fica salvo neste navegador usando localStorage.",
        player: "Jogador",
        level: "Nível",
        xp: "XP",
        currentTech: "Tecnologia atual",
        save: "Salvar",
        menu: "Menu",
        achievements: "Conquistas",
        soundOn: "Som: ligado",
        soundOff: "Som: desligado",
        manualSave: "Salvar progresso",
        reset: "Resetar progresso",
        backToTitle: "Voltar ao início",
        languageTitle: "Selecionar idioma",
        creditsTitle: "Créditos",
        creditsText: "CodeQuest é um projeto educativo criado com HTML, CSS, JavaScript, Canvas API e localStorage.",
        progressTitle: "Progresso por tecnologia",
        tutorialTitle: "Primeiros passos",
        tutorialText: "Use WASD ou as setas para andar. Pressione E, Enter ou Espaço perto de portais e NPCs para interagir.",
        tutorialOk: "Começar",
        mentorName: "Mentora Ada",
        mentorDefault: "Explore a Vila do HTML para iniciar sua jornada.",
        noSave: "Nenhum progresso salvo encontrado.",
        saved: "Progresso salvo.",
        resetConfirm: "Tem certeza que deseja apagar o progresso salvo?",
        newGameConfirm: "Já existe um save. Iniciar um novo jogo apaga o progresso atual.",
        locked: "Área bloqueada",
        lockedHint: "Complete desafios anteriores para desbloquear esta tecnologia.",
        interact: "Pressione E para enfrentar",
        talk: "Pressione E para conversar",
        complete: "Tecnologia concluída!",
        unlocked: "Nova área desbloqueada:",
        correct: "Resposta correta!",
        wrong: "Ainda não. Leia a explicação e tente novamente.",
        continue: "Continuar",
        allDone: "Você concluiu todos os desafios desta tecnologia.",
        coins: "moedas",
        stageProgress: "Progresso da fase",
        levelNames: {
          1: "Básico",
          2: "Intermediário",
          3: "Avançado"
        },
        difficulty: {
          easy: "Fácil",
          medium: "Médio",
          hard: "Difícil"
        },
        completed: "concluído",
        incomplete: "em aberto"
      },
      mentors: {
        ada: "Complete perguntas para ganhar XP. A cada 100 XP, seu nível sobe.",
        grace: "Quando errar, o desafio mostra uma explicação. Use isso como treino, não como derrota.",
        linus: "Novas áreas aparecem conforme você fecha os níveis básicos da trilha."
      }
    },
    en: {
      ui: {
        kicker: "Educational pixel art project",
        subtitle: "Programmer's Journey",
        playerName: "Player name",
        namePlaceholder: "Enter your name",
        newGame: "New Game",
        continueGame: "Continue",
        language: "Select Language",
        credits: "Credits",
        saveNotice: "Your progress is saved in this browser with localStorage.",
        player: "Player",
        level: "Level",
        xp: "XP",
        currentTech: "Current technology",
        save: "Save",
        menu: "Menu",
        achievements: "Achievements",
        soundOn: "Sound: on",
        soundOff: "Sound: off",
        manualSave: "Save progress",
        reset: "Reset progress",
        backToTitle: "Back to title",
        languageTitle: "Select language",
        creditsTitle: "Credits",
        creditsText: "CodeQuest is an educational project built with HTML, CSS, JavaScript, Canvas API, and localStorage.",
        progressTitle: "Progress by technology",
        tutorialTitle: "First steps",
        tutorialText: "Use WASD or arrow keys to move. Press E, Enter, or Space near portals and NPCs to interact.",
        tutorialOk: "Start",
        mentorName: "Mentor Ada",
        mentorDefault: "Explore HTML Village to begin your journey.",
        noSave: "No saved progress found.",
        saved: "Progress saved.",
        resetConfirm: "Are you sure you want to erase saved progress?",
        newGameConfirm: "A save already exists. Starting a new game erases current progress.",
        locked: "Locked area",
        lockedHint: "Complete previous challenges to unlock this technology.",
        interact: "Press E to fight",
        talk: "Press E to talk",
        complete: "Technology completed!",
        unlocked: "New area unlocked:",
        correct: "Correct answer!",
        wrong: "Not yet. Read the explanation and try again.",
        continue: "Continue",
        allDone: "You completed all challenges for this technology.",
        coins: "coins",
        stageProgress: "Stage progress",
        levelNames: {
          1: "Basic",
          2: "Intermediate",
          3: "Advanced"
        },
        difficulty: {
          easy: "Easy",
          medium: "Medium",
          hard: "Hard"
        },
        completed: "completed",
        incomplete: "open"
      },
      mentors: {
        ada: "Complete questions to earn XP. Every 100 XP raises your level.",
        grace: "When you miss, the challenge shows an explanation. Use it as training, not defeat.",
        linus: "New areas appear as you finish the basic levels of the path."
      }
    }
  };

  // Cada tecnologia funciona como uma área no mapa, com portal e inimigo.
  const TECHS = [
    {
      id: "html",
      mapX: 5,
      mapY: 7,
      color: "#f06a3c",
      marker: "<>",
      enemyKey: "syntax",
      name: { pt: "Vila do HTML", en: "HTML Village" },
      description: { pt: "Tags, estrutura e semântica.", en: "Tags, structure, and semantics." },
      enemy: { pt: "Bug de Sintaxe", en: "Syntax Bug" }
    },
    {
      id: "css",
      mapX: 13,
      mapY: 5,
      color: "#3c82c4",
      marker: "{}",
      enemyKey: "div",
      name: { pt: "Floresta do CSS", en: "CSS Forest" },
      description: { pt: "Seletores, layout e responsividade.", en: "Selectors, layout, and responsiveness." },
      enemy: { pt: "Div Misteriosa", en: "Mystery Div" }
    },
    {
      id: "javascript",
      mapX: 22,
      mapY: 6,
      color: "#f6c854",
      marker: "JS",
      enemyKey: "loop",
      name: { pt: "Torre do JavaScript", en: "JavaScript Tower" },
      description: { pt: "Lógica, DOM e assincronia.", en: "Logic, DOM, and async work." },
      enemy: { pt: "Loop Infinito", en: "Infinite Loop" }
    },
    {
      id: "typescript",
      mapX: 32,
      mapY: 8,
      color: "#4567c9",
      marker: "TS",
      enemyKey: "types",
      name: { pt: "Laboratório do TypeScript", en: "TypeScript Lab" },
      description: { pt: "Tipos, interfaces e generics.", en: "Types, interfaces, and generics." },
      enemy: { pt: "Tipo Fantasma", en: "Ghost Type" }
    },
    {
      id: "react",
      mapX: 38,
      mapY: 13,
      color: "#48c6d9",
      marker: "⚛",
      enemyKey: "state",
      name: { pt: "Observatório do React", en: "React Observatory" },
      description: { pt: "Componentes, estado e efeitos.", en: "Components, state, and effects." },
      enemy: { pt: "Estado Perdido", en: "Lost State" }
    },
    {
      id: "node",
      mapX: 29,
      mapY: 18,
      color: "#67b85f",
      marker: "ND",
      enemyKey: "server",
      name: { pt: "Servidor do Node.js", en: "Node.js Server" },
      description: { pt: "Runtime, npm e servidores.", en: "Runtime, npm, and servers." },
      enemy: { pt: "Erro 404", en: "Error 404" }
    },
    {
      id: "python",
      mapX: 20,
      mapY: 22,
      color: "#4d82b8",
      marker: "PY",
      enemyKey: "null",
      name: { pt: "Castelo do Python", en: "Python Castle" },
      description: { pt: "Sintaxe clara e dados.", en: "Clear syntax and data." },
      enemy: { pt: "Indentação Rebelde", en: "Rebel Indentation" }
    },
    {
      id: "java",
      mapX: 12,
      mapY: 19,
      color: "#c85a4e",
      marker: "JV",
      enemyKey: "jvm",
      name: { pt: "Masmorra do Java", en: "Java Dungeon" },
      description: { pt: "Classes, JVM e exceções.", en: "Classes, JVM, and exceptions." },
      enemy: { pt: "Null Pointer", en: "Null Pointer" }
    },
    {
      id: "csharp",
      mapX: 7,
      mapY: 24,
      color: "#7357c8",
      marker: "C#",
      enemyKey: "sharp",
      name: { pt: "Fortaleza do C#", en: "C# Fortress" },
      description: { pt: ".NET, LINQ e async.", en: ".NET, LINQ, and async." },
      enemy: { pt: "Classe Selada", en: "Sealed Class" }
    },
    {
      id: "php",
      mapX: 35,
      mapY: 23,
      color: "#8e90c9",
      marker: "PHP",
      enemyKey: "php",
      name: { pt: "Arena do PHP", en: "PHP Arena" },
      description: { pt: "Web, arrays e segurança.", en: "Web, arrays, and security." },
      enemy: { pt: "Include Quebrado", en: "Broken Include" }
    },
    {
      id: "sql",
      mapX: 42,
      mapY: 24,
      color: "#d09a3f",
      marker: "SQL",
      enemyKey: "db",
      name: { pt: "Montanha do SQL", en: "SQL Mountain" },
      description: { pt: "Consultas, joins e transações.", en: "Queries, joins, and transactions." },
      enemy: { pt: "Banco de Dados Corrompido", en: "Corrupted Database" }
    }
  ];

  const TECH_BY_ID = Object.fromEntries(TECHS.map((tech) => [tech.id, tech]));

  // Regras de progressão: concluir o nível básico de certas trilhas libera novas áreas.
  const UNLOCK_RULES = [
    { tech: "html", level: 1, unlocks: ["css"] },
    { tech: "css", level: 1, unlocks: ["javascript"] },
    { tech: "javascript", level: 1, unlocks: ["typescript", "react", "node"] },
    { tech: "typescript", level: 1, unlocks: ["python"] },
    { tech: "node", level: 1, unlocks: ["python", "php", "sql"] },
    { tech: "python", level: 1, unlocks: ["java", "csharp"] },
    { tech: "sql", level: 1, unlocks: ["java", "csharp"] }
  ];

  // NPCs de apoio espalhados pelo mapa.
  const MENTORS = [
    { id: "ada", mapX: 8, mapY: 10, color: "#f6c854" },
    { id: "grace", mapX: 24, mapY: 10, color: "#d96c75" },
    { id: "linus", mapX: 31, mapY: 21, color: "#b5d86b" }
  ];

  // Conquistas calculadas a partir do save atual.
  const ACHIEVEMENTS = [
    {
      id: "first-correct",
      icon: "01",
      name: { pt: "Primeiro Compile", en: "First Compile" },
      description: { pt: "Acerte seu primeiro exercício.", en: "Answer your first exercise correctly." },
      test: (save) => save.correct >= 1
    },
    {
      id: "html-basic",
      icon: "<>",
      name: { pt: "Aprendiz de HTML", en: "HTML Apprentice" },
      description: { pt: "Conclua o nível básico de HTML.", en: "Complete HTML basic level." },
      test: () => isLevelComplete("html", 1)
    },
    {
      id: "fullstack-open",
      icon: "FS",
      name: { pt: "Trilha Full Stack", en: "Full Stack Path" },
      description: { pt: "Desbloqueie TypeScript, React e Node.js.", en: "Unlock TypeScript, React, and Node.js." },
      test: (save) => ["typescript", "react", "node"].every((id) => save.unlockedTechs.includes(id))
    },
    {
      id: "level-five",
      icon: "05",
      name: { pt: "Subiu de Patente", en: "Ranked Up" },
      description: { pt: "Chegue ao nível 5.", en: "Reach level 5." },
      test: (save) => save.level >= 5
    },
    {
      id: "coin-cache",
      icon: "$",
      name: { pt: "Cache de Moedas", en: "Coin Cache" },
      description: { pt: "Junte 100 moedas.", en: "Collect 100 coins." },
      test: (save) => save.coins >= 100
    },
    {
      id: "all-front",
      icon: "UI",
      name: { pt: "Frente de Batalha", en: "Front Line" },
      description: { pt: "Complete HTML, CSS, JavaScript e React.", en: "Complete HTML, CSS, JavaScript, and React." },
      test: () => ["html", "css", "javascript", "react"].every(isTechComplete)
    }
  ];

  let selectedLanguage = readLanguage();
  let save = loadGame();
  let gameRunning = false;
  let activeChallenge = null;
  let wrongAnswersForChallenge = new Set();
  let lastFrame = performance.now();
  let camera = { x: 0, y: 0 };
  let audioContext = null;
  let toastTimeout = 0;
  let lastDialogue = "";

  const player = {
    x: 5 * TILE + 8,
    y: 9 * TILE,
    width: 20,
    height: 26,
    speed: 150,
    direction: "down",
    stepTime: 0
  };

  const keys = {
    w: false,
    a: false,
    s: false,
    d: false,
    arrowup: false,
    arrowleft: false,
    arrowdown: false,
    arrowright: false
  };

  const tileMap = createTileMap();

  const dom = {
    startScreen: document.getElementById("startScreen"),
    gameShell: document.getElementById("gameShell"),
    startKicker: document.getElementById("startKicker"),
    startSubtitle: document.getElementById("startSubtitle"),
    playerNameLabel: document.getElementById("playerNameLabel"),
    playerNameInput: document.getElementById("playerNameInput"),
    newGameBtn: document.getElementById("newGameBtn"),
    continueBtn: document.getElementById("continueBtn"),
    languageBtn: document.getElementById("languageBtn"),
    creditsBtn: document.getElementById("creditsBtn"),
    saveNotice: document.getElementById("saveNotice"),
    hudPlayerLabel: document.getElementById("hudPlayerLabel"),
    hudPlayerName: document.getElementById("hudPlayerName"),
    hudLevelLabel: document.getElementById("hudLevelLabel"),
    hudLevel: document.getElementById("hudLevel"),
    hudXpLabel: document.getElementById("hudXpLabel"),
    hudXpText: document.getElementById("hudXpText"),
    xpBar: document.getElementById("xpBar"),
    hudTechLabel: document.getElementById("hudTechLabel"),
    hudTech: document.getElementById("hudTech"),
    hudProgressText: document.getElementById("hudProgressText"),
    techBar: document.getElementById("techBar"),
    saveBtn: document.getElementById("saveBtn"),
    menuBtn: document.getElementById("menuBtn"),
    hudLanguageBtn: document.getElementById("hudLanguageBtn"),
    dialogueTitle: document.getElementById("dialogueTitle"),
    dialogueText: document.getElementById("dialogueText"),
    tutorialCard: document.getElementById("tutorialCard"),
    tutorialTitle: document.getElementById("tutorialTitle"),
    tutorialText: document.getElementById("tutorialText"),
    tutorialOkBtn: document.getElementById("tutorialOkBtn"),
    challengeModal: document.getElementById("challengeModal"),
    challengeArea: document.getElementById("challengeArea"),
    challengeEnemy: document.getElementById("challengeEnemy"),
    challengeMeta: document.getElementById("challengeMeta"),
    questionText: document.getElementById("questionText"),
    answerList: document.getElementById("answerList"),
    challengeFeedback: document.getElementById("challengeFeedback"),
    nextQuestionBtn: document.getElementById("nextQuestionBtn"),
    languageModal: document.getElementById("languageModal"),
    languageTitle: document.getElementById("languageTitle"),
    ptBtn: document.getElementById("ptBtn"),
    enBtn: document.getElementById("enBtn"),
    menuModal: document.getElementById("menuModal"),
    menuTitle: document.getElementById("menuTitle"),
    achievementsBtn: document.getElementById("achievementsBtn"),
    soundBtn: document.getElementById("soundBtn"),
    manualSaveBtn: document.getElementById("manualSaveBtn"),
    resetBtn: document.getElementById("resetBtn"),
    backToTitleBtn: document.getElementById("backToTitleBtn"),
    achievementsModal: document.getElementById("achievementsModal"),
    achievementsTitle: document.getElementById("achievementsTitle"),
    achievementList: document.getElementById("achievementList"),
    progressTitle: document.getElementById("progressTitle"),
    techProgressList: document.getElementById("techProgressList"),
    creditsModal: document.getElementById("creditsModal"),
    creditsTitle: document.getElementById("creditsTitle"),
    creditsText: document.getElementById("creditsText"),
    toast: document.getElementById("toast"),
    touchActionBtn: document.getElementById("touchActionBtn")
  };

  init();

  function init() {
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    applyLanguage(selectedLanguage);
    bindEvents();
    syncContinueButton();
    if (save) {
      dom.playerNameInput.value = save.playerName;
      selectedLanguage = save.language || selectedLanguage;
      applyLanguage(selectedLanguage);
    }
    requestAnimationFrame(loop);
  }

  function bindEvents() {
    // Entrada por teclado, mouse e toque ficam centralizadas aqui.
    dom.newGameBtn.addEventListener("click", startNewGame);
    dom.continueBtn.addEventListener("click", continueGame);
    dom.languageBtn.addEventListener("click", () => openModal("languageModal"));
    dom.hudLanguageBtn.addEventListener("click", () => openModal("languageModal"));
    dom.creditsBtn.addEventListener("click", () => openModal("creditsModal"));
    dom.saveBtn.addEventListener("click", () => {
      saveGame();
      showToast(ui().saved);
    });
    dom.manualSaveBtn.addEventListener("click", () => {
      saveGame();
      showToast(ui().saved);
    });
    dom.menuBtn.addEventListener("click", () => openModal("menuModal"));
    dom.achievementsBtn.addEventListener("click", () => {
      renderAchievements();
      openModal("achievementsModal");
    });
    dom.soundBtn.addEventListener("click", toggleSound);
    dom.resetBtn.addEventListener("click", resetProgress);
    dom.backToTitleBtn.addEventListener("click", showTitle);
    dom.ptBtn.addEventListener("click", () => setLanguage("pt"));
    dom.enBtn.addEventListener("click", () => setLanguage("en"));
    dom.tutorialOkBtn.addEventListener("click", () => {
      if (save) {
        save.tutorialSeen = true;
        saveGame();
      }
      dom.tutorialCard.classList.add("hidden");
    });
    dom.nextQuestionBtn.addEventListener("click", () => closeModal("challengeModal"));
    dom.touchActionBtn.addEventListener("click", interact);

    document.querySelectorAll(".close-modal").forEach((button) => {
      button.addEventListener("click", () => closeModal(button.dataset.close));
    });

    document.querySelectorAll("[data-touch-key]").forEach((button) => {
      const key = button.dataset.touchKey;
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        keys[key] = true;
      });
      button.addEventListener("pointerup", () => {
        keys[key] = false;
      });
      button.addEventListener("pointerleave", () => {
        keys[key] = false;
      });
      button.addEventListener("pointercancel", () => {
        keys[key] = false;
      });
    });

    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      if (["arrowup", "arrowleft", "arrowdown", "arrowright", " ", "spacebar"].includes(key)) {
        event.preventDefault();
      }
      if (key in keys && shouldCaptureKeyboard()) {
        keys[key] = true;
      }
      if (shouldCaptureKeyboard() && ["e", "enter", " ", "spacebar"].includes(key)) {
        interact();
      }
      if (event.key === "Escape") {
        closeTopModal();
      }
    });

    window.addEventListener("keyup", (event) => {
      const key = event.key.toLowerCase();
      if (key in keys) {
        keys[key] = false;
      }
    });
  }

  function shouldCaptureKeyboard() {
    const active = document.activeElement;
    if (active && ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) {
      return false;
    }
    return gameRunning && !hasOpenModal() && dom.tutorialCard.classList.contains("hidden");
  }

  function ui() {
    return I18N[currentLanguage()].ui;
  }

  function currentLanguage() {
    return save?.language || selectedLanguage || "pt";
  }

  function readLanguage() {
    try {
      return localStorage.getItem(LANGUAGE_KEY) || "pt";
    } catch (error) {
      return "pt";
    }
  }

  function setLanguage(language) {
    selectedLanguage = language;
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
      // Browsers may block storage in strict private modes.
    }
    if (save) {
      save.language = language;
      saveGame();
    }
    applyLanguage(language);
    closeModal("languageModal");
  }

  function applyLanguage(language) {
    const text = I18N[language].ui;
    document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
    dom.startKicker.textContent = text.kicker;
    dom.startSubtitle.textContent = text.subtitle;
    dom.playerNameLabel.textContent = text.playerName;
    dom.playerNameInput.placeholder = text.namePlaceholder;
    dom.newGameBtn.textContent = text.newGame;
    dom.continueBtn.textContent = text.continueGame;
    dom.languageBtn.textContent = text.language;
    dom.creditsBtn.textContent = text.credits;
    dom.saveNotice.textContent = text.saveNotice;
    dom.hudPlayerLabel.textContent = text.player;
    dom.hudLevelLabel.textContent = text.level;
    dom.hudXpLabel.textContent = text.xp;
    dom.hudTechLabel.textContent = text.currentTech;
    dom.saveBtn.title = text.save;
    dom.menuBtn.title = text.menu;
    dom.hudLanguageBtn.title = text.language;
    dom.languageTitle.textContent = text.languageTitle;
    dom.menuTitle.textContent = text.menu;
    dom.achievementsBtn.textContent = text.achievements;
    dom.manualSaveBtn.textContent = text.manualSave;
    dom.resetBtn.textContent = text.reset;
    dom.backToTitleBtn.textContent = text.backToTitle;
    dom.achievementsTitle.textContent = text.achievements;
    dom.progressTitle.textContent = text.progressTitle;
    dom.creditsTitle.textContent = text.creditsTitle;
    dom.creditsText.textContent = text.creditsText;
    dom.tutorialTitle.textContent = text.tutorialTitle;
    dom.tutorialText.textContent = text.tutorialText;
    dom.tutorialOkBtn.textContent = text.tutorialOk;
    dom.nextQuestionBtn.textContent = text.continue;
    updateSoundButton();
    updateHud();
    updateDialogue(true);
    if (activeChallenge) {
      renderChallenge();
    }
    renderAchievements();
  }

  function createDefaultSave(name) {
    // O save foi pensado para ser legível no localStorage e fácil de migrar.
    return {
      playerName: name || "Ada",
      language: selectedLanguage,
      currentStage: "html",
      unlockedTechs: ["html"],
      completedExercises: [],
      totalScore: 0,
      xp: 0,
      level: 1,
      coins: 0,
      mistakes: 0,
      correct: 0,
      achievements: [],
      soundEnabled: true,
      tutorialSeen: false,
      lastProgress: new Date().toISOString()
    };
  }

  function normalizeSave(data) {
    const base = createDefaultSave(data?.playerName || "Ada");
    const normalized = {
      ...base,
      ...data,
      language: data?.language || selectedLanguage,
      unlockedTechs: Array.isArray(data?.unlockedTechs) ? data.unlockedTechs : base.unlockedTechs,
      completedExercises: Array.isArray(data?.completedExercises) ? data.completedExercises : [],
      achievements: Array.isArray(data?.achievements) ? data.achievements : [],
      soundEnabled: data?.soundEnabled !== false
    };
    normalized.level = Math.floor((normalized.xp || 0) / 100) + 1;
    return normalized;
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? normalizeSave(JSON.parse(raw)) : null;
    } catch (error) {
      return null;
    }
  }

  function saveGame() {
    if (!save) {
      return;
    }
    save.level = Math.floor(save.xp / 100) + 1;
    save.lastProgress = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
      localStorage.setItem(LANGUAGE_KEY, save.language);
    } catch (error) {
      showToast("localStorage indisponível neste navegador.");
    }
    syncContinueButton();
    updateHud();
  }

  function startNewGame() {
    const hasSave = Boolean(loadGame());
    if (hasSave && !window.confirm(ui().newGameConfirm)) {
      return;
    }
    const name = dom.playerNameInput.value.trim() || (selectedLanguage === "pt" ? "Programador" : "Coder");
    save = createDefaultSave(name);
    selectedLanguage = save.language;
    resetPlayerPosition();
    saveGame();
    showGame();
    playTone("open");
  }

  function continueGame() {
    const loaded = loadGame();
    if (!loaded) {
      showToast(ui().noSave);
      return;
    }
    save = loaded;
    selectedLanguage = save.language;
    dom.playerNameInput.value = save.playerName;
    resetPlayerPosition();
    applyLanguage(selectedLanguage);
    showGame();
    playTone("open");
  }

  function showGame() {
    gameRunning = true;
    dom.startScreen.classList.remove("is-active");
    dom.startScreen.classList.add("hidden");
    dom.gameShell.classList.remove("hidden");
    if (!save.tutorialSeen) {
      dom.tutorialCard.classList.remove("hidden");
    }
    updateHud();
    updateDialogue(true);
  }

  function showTitle() {
    closeTopModal();
    gameRunning = false;
    activeChallenge = null;
    dom.gameShell.classList.add("hidden");
    dom.startScreen.classList.remove("hidden");
    requestAnimationFrame(() => dom.startScreen.classList.add("is-active"));
    syncContinueButton();
  }

  function resetProgress() {
    if (!window.confirm(ui().resetConfirm)) {
      return;
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // Ignore storage failures during reset.
    }
    save = null;
    closeTopModal();
    showTitle();
    showToast(selectedLanguage === "pt" ? "Progresso apagado." : "Progress erased.");
  }

  function syncContinueButton() {
    dom.continueBtn.disabled = !loadGame();
  }

  function toggleSound() {
    if (!save) {
      return;
    }
    save.soundEnabled = !save.soundEnabled;
    updateSoundButton();
    saveGame();
    playTone(save.soundEnabled ? "correct" : "wrong");
  }

  function updateSoundButton() {
    if (!dom.soundBtn) {
      return;
    }
    dom.soundBtn.textContent = save?.soundEnabled === false ? ui().soundOff : ui().soundOn;
  }

  function resetPlayerPosition() {
    player.x = 5 * TILE + 8;
    player.y = 9 * TILE;
    player.direction = "down";
  }

  function loop(now) {
    const delta = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    if (gameRunning) {
      update(delta);
      render(now);
    }
    requestAnimationFrame(loop);
  }

  function update(delta) {
    if (!hasOpenModal() && dom.tutorialCard.classList.contains("hidden")) {
      updatePlayer(delta);
    }
    updateCamera();
    updateDialogue(false);
  }

  function updatePlayer(delta) {
    let dx = 0;
    let dy = 0;
    if (keys.w || keys.arrowup) dy -= 1;
    if (keys.s || keys.arrowdown) dy += 1;
    if (keys.a || keys.arrowleft) dx -= 1;
    if (keys.d || keys.arrowright) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);
      dx /= length;
      dy /= length;
      player.stepTime += delta;
      if (Math.abs(dx) > Math.abs(dy)) {
        player.direction = dx > 0 ? "right" : "left";
      } else {
        player.direction = dy > 0 ? "down" : "up";
      }
      movePlayer(dx * player.speed * delta, 0);
      movePlayer(0, dy * player.speed * delta);
    } else {
      player.stepTime = 0;
    }
  }

  function movePlayer(dx, dy) {
    const nextX = player.x + dx;
    const nextY = player.y + dy;
    if (!isBlocked(nextX, nextY, player.width, player.height)) {
      player.x = nextX;
      player.y = nextY;
    }
  }

  function updateCamera() {
    camera.x = clamp(player.x + player.width / 2 - CANVAS_WIDTH / 2, 0, WORLD_COLS * TILE - CANVAS_WIDTH);
    camera.y = clamp(player.y + player.height / 2 - CANVAS_HEIGHT / 2, 0, WORLD_ROWS * TILE - CANVAS_HEIGHT);
  }

  function render(now) {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawWorld(now);
    drawMentors(now);
    drawAreas(now);
    drawPlayer(now);
    drawMiniStatus();
  }

  function createTileMap() {
    // O mapa é gerado por tiles simples para manter o projeto sem imagens externas.
    const map = Array.from({ length: WORLD_ROWS }, () => Array.from({ length: WORLD_COLS }, () => "grass"));

    for (let y = 0; y < WORLD_ROWS; y += 1) {
      for (let x = 0; x < WORLD_COLS; x += 1) {
        if (x === 0 || y === 0 || x === WORLD_COLS - 1 || y === WORLD_ROWS - 1) {
          map[y][x] = "water";
        }
      }
    }

    const hubs = TECHS.map((tech) => [tech.mapX, tech.mapY]);
    for (let index = 0; index < hubs.length - 1; index += 1) {
      carveRoad(map, hubs[index][0], hubs[index][1], hubs[index + 1][0], hubs[index + 1][1]);
    }
    carveRoad(map, 5, 7, 5, 10);
    carveRoad(map, 8, 10, 24, 10);
    carveRoad(map, 24, 10, 31, 21);

    TECHS.forEach((tech) => {
      for (let y = tech.mapY - 1; y <= tech.mapY + 1; y += 1) {
        for (let x = tech.mapX - 1; x <= tech.mapX + 1; x += 1) {
          setTile(map, x, y, "road");
        }
      }
    });

    addWaterPatch(map, 2, 19, 4, 4);
    addWaterPatch(map, 39, 4, 4, 4);
    addWaterPatch(map, 16, 14, 3, 3);

    for (let y = 2; y < WORLD_ROWS - 2; y += 1) {
      for (let x = 2; x < WORLD_COLS - 2; x += 1) {
        if (map[y][x] !== "grass") {
          continue;
        }
        const nearTech = TECHS.some((tech) => Math.abs(tech.mapX - x) <= 2 && Math.abs(tech.mapY - y) <= 2);
        const nearMentor = MENTORS.some((mentor) => Math.abs(mentor.mapX - x) <= 1 && Math.abs(mentor.mapY - y) <= 1);
        if (nearTech || nearMentor) {
          continue;
        }
        const noise = pseudoRandom(x, y);
        if (noise > 0.9) {
          map[y][x] = "tree";
        } else if (noise > 0.84) {
          map[y][x] = "stone";
        }
      }
    }

    return map;
  }

  function carveRoad(map, x1, y1, x2, y2) {
    const sx = Math.sign(x2 - x1);
    const sy = Math.sign(y2 - y1);
    let x = x1;
    let y = y1;
    while (x !== x2) {
      setRoadBlock(map, x, y);
      x += sx;
    }
    while (y !== y2) {
      setRoadBlock(map, x, y);
      y += sy;
    }
    setRoadBlock(map, x2, y2);
  }

  function setRoadBlock(map, x, y) {
    setTile(map, x, y, "road");
    setTile(map, x + 1, y, "road");
    setTile(map, x, y + 1, "road");
  }

  function addWaterPatch(map, startX, startY, width, height) {
    for (let y = startY; y < startY + height; y += 1) {
      for (let x = startX; x < startX + width; x += 1) {
        setTile(map, x, y, "water");
      }
    }
  }

  function setTile(map, x, y, tile) {
    if (x >= 0 && y >= 0 && x < WORLD_COLS && y < WORLD_ROWS) {
      map[y][x] = tile;
    }
  }

  function drawWorld(now) {
    const startX = Math.floor(camera.x / TILE);
    const startY = Math.floor(camera.y / TILE);
    const endX = Math.ceil((camera.x + CANVAS_WIDTH) / TILE);
    const endY = Math.ceil((camera.y + CANVAS_HEIGHT) / TILE);

    for (let y = startY; y <= endY; y += 1) {
      for (let x = startX; x <= endX; x += 1) {
        drawTile(x, y, tileAt(x, y), now);
      }
    }
  }

  function drawTile(x, y, tile, now) {
    const px = Math.floor(x * TILE - camera.x);
    const py = Math.floor(y * TILE - camera.y);

    if (tile === "water") {
      ctx.fillStyle = "#266da8";
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = now % 900 < 450 ? "#5ab7dd" : "#3a91c4";
      ctx.fillRect(px + 4, py + 8, 8, 4);
      ctx.fillRect(px + 18, py + 20, 10, 4);
      return;
    }

    ctx.fillStyle = tile === "road" ? "#c7ad74" : "#5eb46d";
    ctx.fillRect(px, py, TILE, TILE);

    if (tile === "road") {
      ctx.fillStyle = "#a58b5c";
      ctx.fillRect(px + 3, py + 5, 8, 4);
      ctx.fillRect(px + 19, py + 18, 7, 4);
      ctx.fillStyle = "#e4cb8a";
      ctx.fillRect(px + 12, py + 11, 5, 5);
      return;
    }

    ctx.fillStyle = "#4c9b55";
    if ((x + y) % 3 === 0) ctx.fillRect(px + 4, py + 8, 5, 5);
    if ((x * 2 + y) % 4 === 0) ctx.fillRect(px + 22, py + 20, 4, 4);

    if (tile === "tree") {
      ctx.fillStyle = "#6e4c2f";
      ctx.fillRect(px + 13, py + 17, 6, 12);
      ctx.fillStyle = "#2f7d48";
      ctx.fillRect(px + 7, py + 6, 18, 13);
      ctx.fillStyle = "#3e9d53";
      ctx.fillRect(px + 11, py + 2, 12, 10);
      ctx.fillStyle = "#255c39";
      ctx.fillRect(px + 18, py + 11, 8, 7);
    }

    if (tile === "stone") {
      ctx.fillStyle = "#7b8794";
      ctx.fillRect(px + 8, py + 14, 17, 12);
      ctx.fillStyle = "#a9b3bd";
      ctx.fillRect(px + 11, py + 12, 9, 5);
      ctx.fillStyle = "#586575";
      ctx.fillRect(px + 19, py + 21, 6, 5);
    }
  }

  function drawAreas(now) {
    // Portais, construções e inimigos são desenhados diretamente no Canvas.
    TECHS.forEach((tech) => {
      const unlocked = save?.unlockedTechs.includes(tech.id);
      const complete = isTechComplete(tech.id);
      const x = Math.floor(tech.mapX * TILE - camera.x);
      const y = Math.floor(tech.mapY * TILE - camera.y);
      const pulse = Math.sin(now / 260) * 2;

      ctx.save();
      ctx.globalAlpha = unlocked ? 1 : 0.48;
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      ctx.fillRect(x - 10, y + 31, 56, 8);
      ctx.fillStyle = unlocked ? tech.color : "#78818c";
      ctx.fillRect(x - 6, y - 13 + pulse, 48, 38);
      ctx.fillStyle = "#22344a";
      ctx.fillRect(x - 10, y - 17 + pulse, 56, 9);
      ctx.fillStyle = "#fff7cf";
      ctx.fillRect(x + 7, y - 1 + pulse, 22, 18);
      ctx.fillStyle = "#243447";
      ctx.font = tech.marker.length > 2 ? "9px Courier New" : "12px Courier New";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(unlocked ? tech.marker : "?", x + 18, y + 8 + pulse);
      if (complete) {
        ctx.fillStyle = "#f6c854";
        ctx.fillRect(x + 33, y - 21 + pulse, 10, 10);
        ctx.fillStyle = "#243447";
        ctx.fillRect(x + 36, y - 18 + pulse, 4, 4);
      }
      drawEnemySprite(x + 12, y + 41, tech, unlocked, now);
      drawCanvasLabel(tech.name[currentLanguage()], x + 18, y - 26 + pulse, unlocked ? "#fff7cf" : "#d8dde3");
      ctx.restore();
    });
  }

  function drawMentors(now) {
    MENTORS.forEach((mentor) => {
      const x = Math.floor(mentor.mapX * TILE - camera.x);
      const y = Math.floor(mentor.mapY * TILE - camera.y);
      const bob = Math.sin(now / 300 + mentor.mapX) * 2;
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(x + 5, y + 25, 23, 7);
      ctx.fillStyle = mentor.color;
      ctx.fillRect(x + 9, y + 7 + bob, 14, 16);
      ctx.fillStyle = "#ffe0ad";
      ctx.fillRect(x + 10, y + bob, 12, 10);
      ctx.fillStyle = "#243447";
      ctx.fillRect(x + 12, y + 4 + bob, 2, 2);
      ctx.fillRect(x + 18, y + 4 + bob, 2, 2);
      ctx.fillStyle = "#2d4056";
      ctx.fillRect(x + 7, y + 22 + bob, 6, 9);
      ctx.fillRect(x + 19, y + 22 + bob, 6, 9);
    });
  }

  function drawPlayer(now) {
    const x = Math.floor(player.x - camera.x);
    const y = Math.floor(player.y - camera.y);
    const walking = player.stepTime > 0;
    const legOffset = walking ? (Math.floor(now / 130) % 2 === 0 ? 2 : -2) : 0;

    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.fillRect(x - 2, y + 24, 25, 7);
    ctx.fillStyle = "#22344a";
    ctx.fillRect(x + 3, y + 9, 15, 14);
    ctx.fillStyle = "#f07b42";
    ctx.fillRect(x + 5, y + 12, 11, 7);
    ctx.fillStyle = "#ffd9a0";
    ctx.fillRect(x + 4, y, 13, 11);
    ctx.fillStyle = "#332417";
    ctx.fillRect(x + 3, y - 2, 15, 5);
    ctx.fillStyle = "#121820";
    if (player.direction !== "up") {
      ctx.fillRect(x + 7, y + 5, 2, 2);
      ctx.fillRect(x + 13, y + 5, 2, 2);
    }
    ctx.fillStyle = "#2d4056";
    ctx.fillRect(x + 4, y + 22, 5, 7 + legOffset);
    ctx.fillRect(x + 13, y + 22, 5, 7 - legOffset);
  }

  function drawMiniStatus() {
    if (!save) {
      return;
    }
    ctx.fillStyle = "rgba(18, 24, 32, 0.72)";
    ctx.fillRect(12, 12, 208, 48);
    ctx.fillStyle = "#fff7cf";
    ctx.font = "12px Courier New";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`${save.correct} ✓  ${save.mistakes} x  ${save.coins} ${ui().coins}`, 24, 22);
    ctx.fillText(`${ui().stageProgress}: ${getTechProgress(save.currentStage).percent}%`, 24, 40);
  }

  function drawCanvasLabel(text, x, y, background) {
    ctx.font = "11px Courier New";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const width = Math.min(ctx.measureText(text).width + 12, 180);
    ctx.fillStyle = background;
    ctx.fillRect(x - width / 2, y - 9, width, 18);
    ctx.strokeStyle = "#243447";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - width / 2, y - 9, width, 18);
    ctx.fillStyle = "#243447";
    ctx.fillText(text, x, y + 1, width - 8);
  }

  function drawEnemySprite(x, y, tech, unlocked, now) {
    const jump = unlocked ? Math.sin(now / 180 + tech.mapX) * 2 : 0;
    ctx.fillStyle = unlocked ? "#9d3042" : "#5e6874";
    ctx.fillRect(x - 11, y - 9 + jump, 22, 17);
    ctx.fillStyle = unlocked ? "#ff6f6f" : "#8b94a0";
    ctx.fillRect(x - 7, y - 14 + jump, 14, 8);
    ctx.fillStyle = "#fff7cf";
    ctx.fillRect(x - 5, y - 5 + jump, 4, 4);
    ctx.fillRect(x + 3, y - 5 + jump, 4, 4);
    ctx.fillStyle = "#243447";
    ctx.fillRect(x - 4, y - 4 + jump, 2, 2);
    ctx.fillRect(x + 4, y - 4 + jump, 2, 2);
    ctx.fillStyle = unlocked ? tech.color : "#6f7782";
    ctx.fillRect(x - 15, y - 1 + jump, 5, 5);
    ctx.fillRect(x + 10, y - 1 + jump, 5, 5);
  }

  function drawEnemyPreview(tech) {
    enemyCtx.clearRect(0, 0, enemyCanvas.width, enemyCanvas.height);
    enemyCtx.fillStyle = "#203143";
    enemyCtx.fillRect(0, 0, enemyCanvas.width, enemyCanvas.height);
    for (let y = 0; y < enemyCanvas.height; y += 16) {
      for (let x = 0; x < enemyCanvas.width; x += 16) {
        enemyCtx.fillStyle = (x + y) % 32 === 0 ? "#263a50" : "#1b2a3a";
        enemyCtx.fillRect(x, y, 16, 16);
      }
    }
    const cx = 80;
    const cy = 64;
    enemyCtx.fillStyle = tech.color;
    enemyCtx.fillRect(cx - 34, cy - 20, 68, 48);
    enemyCtx.fillStyle = "#9d3042";
    enemyCtx.fillRect(cx - 24, cy - 34, 48, 20);
    enemyCtx.fillStyle = "#fff7cf";
    enemyCtx.fillRect(cx - 18, cy - 4, 12, 12);
    enemyCtx.fillRect(cx + 8, cy - 4, 12, 12);
    enemyCtx.fillStyle = "#121820";
    enemyCtx.fillRect(cx - 14, cy, 5, 5);
    enemyCtx.fillRect(cx + 12, cy, 5, 5);
    enemyCtx.fillStyle = "#121820";
    enemyCtx.fillRect(cx - 12, cy + 20, 24, 5);
    enemyCtx.fillStyle = "#f6c854";
    enemyCtx.font = "18px Courier New";
    enemyCtx.textAlign = "center";
    enemyCtx.fillText(tech.marker, cx, 26);
  }

  function isBlocked(x, y, width, height) {
    const points = [
      [x + 2, y + height - 4],
      [x + width - 2, y + height - 4],
      [x + 2, y + 12],
      [x + width - 2, y + 12]
    ];
    return points.some(([px, py]) => {
      const tile = tileAt(Math.floor(px / TILE), Math.floor(py / TILE));
      return ["water", "tree", "stone"].includes(tile);
    });
  }

  function tileAt(x, y) {
    if (x < 0 || y < 0 || x >= WORLD_COLS || y >= WORLD_ROWS) {
      return "water";
    }
    return tileMap[y][x];
  }

  function interact() {
    if (!save || hasOpenModal() || !dom.tutorialCard.classList.contains("hidden")) {
      return;
    }
    const interactive = nearestInteractive();
    if (!interactive) {
      return;
    }
    if (interactive.type === "mentor") {
      const message = I18N[currentLanguage()].mentors[interactive.item.id];
      showToast(message, 3200);
      playTone("open");
      return;
    }
    const tech = interactive.item;
    if (!save.unlockedTechs.includes(tech.id)) {
      showToast(`${ui().locked}: ${tech.name[currentLanguage()]}. ${ui().lockedHint}`, 3200);
      playTone("wrong");
      return;
    }
    startChallenge(tech.id);
  }

  function nearestInteractive() {
    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;
    const candidates = [];
    TECHS.forEach((tech) => {
      candidates.push({
        type: "tech",
        item: tech,
        distance: Math.hypot(centerX - (tech.mapX * TILE + TILE / 2), centerY - (tech.mapY * TILE + TILE / 2))
      });
    });
    MENTORS.forEach((mentor) => {
      candidates.push({
        type: "mentor",
        item: mentor,
        distance: Math.hypot(centerX - (mentor.mapX * TILE + TILE / 2), centerY - (mentor.mapY * TILE + TILE / 2))
      });
    });
    candidates.sort((a, b) => a.distance - b.distance);
    return candidates[0]?.distance < 66 ? candidates[0] : null;
  }

  function updateDialogue(force) {
    if (!save) {
      return;
    }
    const interactive = nearestInteractive();
    let title = ui().mentorName;
    let text = ui().mentorDefault;
    if (interactive?.type === "mentor") {
      title = ui().mentorName;
      text = `${ui().talk}: ${I18N[currentLanguage()].mentors[interactive.item.id]}`;
    } else if (interactive?.type === "tech") {
      const tech = interactive.item;
      const progress = getTechProgress(tech.id);
      title = tech.name[currentLanguage()];
      if (!save.unlockedTechs.includes(tech.id)) {
        text = `${ui().locked}. ${ui().lockedHint}`;
      } else if (progress.completed === progress.total) {
        text = `${ui().allDone} ${tech.description[currentLanguage()]}`;
      } else {
        text = `${ui().interact} ${tech.enemy[currentLanguage()]}. ${ui().level} ${progress.currentLevel}: ${ui().levelNames[progress.currentLevel]}.`;
      }
    }
    const next = `${title}|${text}`;
    if (force || next !== lastDialogue) {
      dom.dialogueTitle.textContent = title;
      dom.dialogueText.textContent = text;
      lastDialogue = next;
    }
  }

  function startChallenge(techId) {
    // Sempre escolhe a próxima pergunta incompleta da tecnologia visitada.
    const tech = TECH_BY_ID[techId];
    const question = nextQuestionForTech(techId);
    save.currentStage = techId;
    if (!question) {
      showToast(ui().allDone);
      saveGame();
      return;
    }
    wrongAnswersForChallenge = new Set();
    activeChallenge = { techId, question };
    renderChallenge();
    openModal("challengeModal");
    playTone("open");
  }

  function renderChallenge() {
    if (!activeChallenge) {
      return;
    }
    const language = currentLanguage();
    const questionData = activeChallenge.question;
    const tech = TECH_BY_ID[activeChallenge.techId];
    dom.challengeArea.textContent = tech.name[language];
    dom.challengeEnemy.textContent = tech.enemy[language];
    dom.challengeMeta.textContent = `${ui().level} ${questionData.level}: ${ui().levelNames[questionData.level]} • ${ui().difficulty[questionData.difficulty]} • +${questionData.xp} XP`;
    dom.questionText.textContent = questionData.text[language];
    dom.challengeFeedback.className = "feedback hidden";
    dom.challengeFeedback.textContent = "";
    dom.nextQuestionBtn.classList.add("hidden");
    dom.answerList.innerHTML = "";
    drawEnemyPreview(tech);

    questionData.options[language].forEach((option, index) => {
      const button = document.createElement("button");
      button.className = "answer-button";
      button.type = "button";
      button.textContent = `${String.fromCharCode(65 + index)}) ${option}`;
      if (wrongAnswersForChallenge.has(index)) {
        button.classList.add("is-wrong");
      }
      button.addEventListener("click", () => answerQuestion(index, button));
      dom.answerList.appendChild(button);
    });
  }

  function answerQuestion(index, button) {
    if (!activeChallenge) {
      return;
    }
    const questionData = activeChallenge.question;
    const language = currentLanguage();
    const isCorrect = index === questionData.answer;
    if (isCorrect) {
      button.classList.add("is-correct");
      completeQuestion(questionData);
      dom.challengeFeedback.className = "feedback success";
      dom.challengeFeedback.textContent = `${ui().correct} ${questionData.explanation[language]} +${questionData.xp} XP, +${questionData.coins} ${ui().coins}.`;
      dom.nextQuestionBtn.classList.remove("hidden");
      Array.from(dom.answerList.children).forEach((child) => {
        child.disabled = true;
      });
      playTone("correct");
      return;
    }

    wrongAnswersForChallenge.add(index);
    save.mistakes += 1;
    button.classList.add("is-wrong");
    button.disabled = true;
    dom.challengeFeedback.className = "feedback error";
    dom.challengeFeedback.textContent = `${ui().wrong} ${questionData.explanation[language]}`;
    saveGame();
    playTone("wrong");
  }

  function completeQuestion(questionData) {
    const alreadyCompleted = save.completedExercises.includes(questionData.id);
    if (!alreadyCompleted) {
      save.completedExercises.push(questionData.id);
      save.xp += questionData.xp;
      save.totalScore += questionData.xp;
      save.coins += questionData.coins;
      save.correct += 1;
      save.level = Math.floor(save.xp / 100) + 1;
    }
    const completedTechBeforeUnlock = isTechComplete(questionData.tech);
    const unlockedNow = checkUnlocks();
    updateAchievements();
    saveGame();
    updateHud();

    if (completedTechBeforeUnlock) {
      showToast(`${ui().complete} ${TECH_BY_ID[questionData.tech].name[currentLanguage()]}`, 3200);
    }
    unlockedNow.forEach((techId, index) => {
      window.setTimeout(() => {
        showToast(`${ui().unlocked} ${TECH_BY_ID[techId].name[currentLanguage()]}`, 3200);
      }, index * 650);
    });
  }

  function checkUnlocks() {
    const unlocked = [];
    UNLOCK_RULES.forEach((rule) => {
      if (!isLevelComplete(rule.tech, rule.level)) {
        return;
      }
      rule.unlocks.forEach((techId) => {
        if (!save.unlockedTechs.includes(techId)) {
          save.unlockedTechs.push(techId);
          unlocked.push(techId);
        }
      });
    });
    return unlocked;
  }

  function updateAchievements() {
    ACHIEVEMENTS.forEach((achievement) => {
      if (!save.achievements.includes(achievement.id) && achievement.test(save)) {
        save.achievements.push(achievement.id);
      }
    });
  }

  function renderAchievements() {
    if (!dom.achievementList || !dom.techProgressList) {
      return;
    }
    const language = currentLanguage();
    dom.achievementList.innerHTML = "";
    ACHIEVEMENTS.forEach((achievement) => {
      const unlocked = Boolean(save?.achievements.includes(achievement.id));
      const card = document.createElement("article");
      card.className = `achievement-card ${unlocked ? "" : "locked"}`;
      card.innerHTML = `<strong>${achievement.icon} ${achievement.name[language]}</strong><span>${achievement.description[language]}</span><small>${unlocked ? ui().completed : ui().incomplete}</small>`;
      dom.achievementList.appendChild(card);
    });

    dom.techProgressList.innerHTML = "";
    TECHS.forEach((tech) => {
      const progress = getTechProgress(tech.id);
      const item = document.createElement("article");
      item.className = "tech-progress-item";
      item.innerHTML = `<strong>${tech.name[language]}</strong><span>${progress.completed} / ${progress.total} • ${progress.percent}%</span><div class="bar bar--tech"><span style="width:${progress.percent}%"></span></div>`;
      dom.techProgressList.appendChild(item);
    });
  }

  function updateHud() {
    if (!save || !dom.hudPlayerName) {
      return;
    }
    const progress = getTechProgress(save.currentStage);
    dom.hudPlayerName.textContent = save.playerName;
    dom.hudLevel.textContent = String(save.level);
    dom.hudXpText.textContent = `${save.xp % 100} / 100`;
    dom.xpBar.style.width = `${save.xp % 100}%`;
    dom.hudTech.textContent = TECH_BY_ID[save.currentStage].name[currentLanguage()];
    dom.hudProgressText.textContent = `${progress.completed} / ${progress.total}`;
    dom.techBar.style.width = `${progress.percent}%`;
    updateSoundButton();
  }

  function nextQuestionForTech(techId) {
    const list = QUESTIONS
      .filter((item) => item.tech === techId)
      .sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
    return list.find((item) => !save.completedExercises.includes(item.id)) || null;
  }

  function getTechProgress(techId) {
    const list = QUESTIONS.filter((item) => item.tech === techId);
    const completed = list.filter((item) => save?.completedExercises.includes(item.id)).length;
    const levelQuestion = list.find((item) => !save?.completedExercises.includes(item.id));
    const currentLevel = levelQuestion ? levelQuestion.level : 3;
    return {
      completed,
      total: list.length,
      percent: list.length ? Math.round((completed / list.length) * 100) : 0,
      currentLevel
    };
  }

  function isLevelComplete(techId, level) {
    if (!save) {
      return false;
    }
    const list = QUESTIONS.filter((item) => item.tech === techId && item.level === level);
    return list.length > 0 && list.every((item) => save.completedExercises.includes(item.id));
  }

  function isTechComplete(techId) {
    if (!save) {
      return false;
    }
    const list = QUESTIONS.filter((item) => item.tech === techId);
    return list.length > 0 && list.every((item) => save.completedExercises.includes(item.id));
  }

  function openModal(id) {
    const modal = dom[id];
    if (modal) {
      modal.classList.remove("hidden");
    }
  }

  function closeModal(id) {
    const modal = dom[id];
    if (modal) {
      modal.classList.add("hidden");
    }
    if (id === "challengeModal") {
      activeChallenge = null;
      wrongAnswersForChallenge.clear();
    }
  }

  function closeTopModal() {
    const opened = Array.from(document.querySelectorAll(".modal:not(.hidden)"));
    const top = opened[opened.length - 1];
    if (top) {
      closeModal(top.id);
    }
  }

  function hasOpenModal() {
    return Boolean(document.querySelector(".modal:not(.hidden)"));
  }

  function showToast(message, duration = 2200) {
    window.clearTimeout(toastTimeout);
    dom.toast.textContent = message;
    dom.toast.classList.remove("hidden");
    toastTimeout = window.setTimeout(() => {
      dom.toast.classList.add("hidden");
    }, duration);
  }

  function playTone(type) {
    if (!save || save.soundEnabled === false) {
      return;
    }
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.type = "square";
      oscillator.frequency.value = type === "correct" ? 660 : type === "wrong" ? 180 : 360;
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.16);
    } catch (error) {
      // Audio is optional; the game keeps working without it.
    }
  }

  function pseudoRandom(x, y) {
    const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
})();
