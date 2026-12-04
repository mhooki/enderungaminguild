window.Jeopardy = window.Jeopardy || {};

Jeopardy.app = (function () {
  let state = null;

  function getFallbackDefaultConfig() {
    const categories = Array.from({ length: 6 }, () => ({
      title: "",
      bgImage: null,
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
      bgImage: cat.bgImage || null,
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
      Jeopardy.storage.save(state);
      // Clean the hash from the address bar after importing
      history.replaceState(null, "", window.location.pathname + window.location.search);
    } else if (saved) {
      state = normalizeState(saved);
    } else {
      const defaults = await fetchDefaultConfig();
      state = normalizeState(defaults);
    }

    // Top bar Edit Mode toggle
    const editToggle = document.getElementById("edit-mode-toggle");
    editToggle.checked = state.editMode;
    document.body.classList.toggle("edit-mode", state.editMode);

    editToggle.addEventListener("change", (e) => {
      state.editMode = e.target.checked;
      document.body.classList.toggle("edit-mode", state.editMode);
      commitChange();
    });

    // How to Play & Customization Guide modal
    const guideModal = document.getElementById("guide-modal");
    const btnHowToPlay = document.getElementById("btn-how-to-play");
    const btnCloseGuide = document.getElementById("btn-close-guide");
    const tabPlay = document.getElementById("tab-play-guide");
    const tabCustom = document.getElementById("tab-custom-guide");
    const panelPlay = document.getElementById("panel-play-guide");
    const panelCustom = document.getElementById("panel-custom-guide");

    function setGuideTab(which) {
      const isPlay = which === "play";
      if (panelPlay) panelPlay.classList.toggle("hidden", !isPlay);
      if (panelCustom) panelCustom.classList.toggle("hidden", isPlay);

      if (tabPlay) {
        tabPlay.classList.toggle("btn-gold", isPlay);
        tabPlay.classList.toggle("btn-secondary", !isPlay);
        tabPlay.setAttribute("aria-selected", String(isPlay));
      }
      if (tabCustom) {
        tabCustom.classList.toggle("btn-gold", !isPlay);
        tabCustom.classList.toggle("btn-secondary", isPlay);
        tabCustom.setAttribute("aria-selected", String(!isPlay));
      }
    }

    if (btnHowToPlay && guideModal) {
      btnHowToPlay.addEventListener("click", () => {
        setGuideTab("play");
        guideModal.classList.remove("hidden");
      });
    }

    if (btnCloseGuide && guideModal) {
      btnCloseGuide.addEventListener("click", () => {
        guideModal.classList.add("hidden");
      });
    }

    if (guideModal) {
      guideModal.addEventListener("click", (e) => {
        if (e.target === guideModal) {
          guideModal.classList.add("hidden");
        }
      });
    }

    if (tabPlay && tabCustom) {
      tabPlay.addEventListener("click", () => setGuideTab("play"));
      tabCustom.addEventListener("click", () => setGuideTab("custom"));
    }

    // New Game (resets played tiles and scores while keeping board content)
    document.getElementById("btn-new-game").addEventListener("click", () => {
      if (!confirm("Start a new game? All tiles will be marked unplayed and scores reset to $0.")) return;
      state.categories.forEach((cat) => {
        cat.clues.forEach((clue) => {
          clue.played = false;
        });
      });
      state.scores = [0, 0, 0, 0];
      commitChange();
    });

    Jeopardy.modal.init();
    Jeopardy.editor.init();

    Jeopardy.theme.apply(state);
    Jeopardy.board.render();
    Jeopardy.editor.syncUI();
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    getState,
    commitChange,
    loadConfigObject,
    resetToDefault
  };
})();
```[cite: 1]
