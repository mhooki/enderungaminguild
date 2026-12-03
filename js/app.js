window.Jeopardy = window.Jeopardy || {};

Jeopardy.app = (function () {
  let state = null;

  function getFallbackDefaultConfig() {
    const categories = Array.from({ length: 6 }, () => ({
      title: "",
      clues: [200, 400, 600, 800, 1000].map((value) => ({
        question: "",
        answer: "",
        value,
        image: null,
        tileBg: null,
        tileBgColor: null
      }))
    }));

    return {
      title: "My Jeopardy Game",
      players: ["Player 1", "Player 2", "Player 3", "Player 4"],
      theme: {
        background: "#0a0a0a",
        accent: "#b91c1c",
        font: "Arial",
        gradient: "none",
        logo: "assets/logo.png",
        backgroundImage: null,
        backgroundOpacity: 100
      },
      categories
    };
  }

  async function fetchDefaultConfig() {
    try {
      const response = await fetch("data/default-config.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (err) {
      console.warn("Using embedded default config fallback (likely file:// protocol):", err.message);
      return getFallbackDefaultConfig();
    }
  }

  function normalizeState(config) {
    const players = Array.isArray(config.players) && config.players.length === 4
      ? [...config.players]
      : ["Player 1", "Player 2", "Player 3", "Player 4"];

    const scores = Array.isArray(config.scores) && config.scores.length === 4
      ? [...config.scores]
      : [0, 0, 0, 0];

    const categories = (config.categories || []).map((cat) => ({
      title: cat.title || "",
      clues: (cat.clues || []).map((clue, idx) => ({
        topic: clue.topic || "",
        question: clue.question || "",
        answer: clue.answer || "",
        value: Number(clue.value) || (idx + 1) * 200,
        image: clue.image || null,
        tileBg: clue.tileBg || null,
        tileBgColor: clue.tileBgColor || null,
        played: Boolean(clue.played)
      }))
    }));

    return {
      title: config.title || "My Jeopardy Game",
      players,
      scores,
      editMode: Boolean(config.editMode),
      theme: {
        background: "#0a0a0a",
        accent: "#b91c1c",
        font: "Arial",
        gradient: "none",
        logo: "assets/logo.png",
        backgroundImage: null,
        backgroundOpacity: 100,
        ...(config.theme || {})
      },
      categories
    };
  }

  function getState() {
    return state;
  }

  function commitChange() {
    Jeopardy.storage.save(state);
    Jeopardy.theme.apply(state);
    Jeopardy.board.render();
  }

  function loadConfigObject(configObj) {
    state = normalizeState(configObj);
    commitChange();
  }

  async function resetToDefault() {
    const defaults = await fetchDefaultConfig();
    state = normalizeState(defaults);
    commitChange();
  }

  async function init() {
    const urlSave = Jeopardy.storage.loadFromURLHash();
    const saved = Jeopardy.storage.load();

    if (urlSave) {
      state = normalizeState(urlSave);
      Je
