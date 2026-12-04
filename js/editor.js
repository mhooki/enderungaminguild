window.Jeopardy = window.Jeopardy || {};

Jeopardy.editor = (function () {
  function syncCategoryBgControls(state) {
    const selectEl = document.getElementById("select-cat-bg");
    const clearBtn = document.getElementById("btn-clear-cat-bg-image");
    if (!selectEl || !clearBtn) return;

    const prevIndex = Math.min(
      Math.max(parseInt(selectEl.value, 10) || 0, 0),
      Math.max(state.categories.length - 1, 0)
    );

    selectEl.innerHTML = "";
    state.categories.forEach((cat, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = cat.title ? `Category ${idx + 1}: ${cat.title}` : `Category ${idx + 1}`;
      selectEl.appendChild(opt);
    });

    selectEl.value = String(prevIndex);
    const activeCat = state.categories[prevIndex];
    clearBtn.classList.toggle("hidden", !(activeCat && activeCat.bgImage));
  }

  function syncUI() {
    const state = Jeopardy.app.getState();
    const theme = state.theme;

    const catCount = state.categories.length;
    const clueCount = state.categories[0] ? state.categories[0].clues.length : 0;

    document.getElementById("cat-count-display").textContent = String(catCount);
    document.getElementById("clue-count-display").textContent = String(clueCount);
    document.getElementById("btn-remove-cat").disabled = catCount <= 1;
    document.getElementById("btn-add-cat").disabled = catCount >= 6;
    document.getElementById("btn-remove-clue").disabled = clueCount <= 1;
    document.getElementById("btn-add-clue").disabled = clueCount >= 5;

    syncCategoryBgControls(state);

    document.getElementById("input-game-title").value = state.title || "";
    document.getElementById("select-font").value = theme.font || "Arial";
    document.getElementById("select-gradient").value = theme.gradient || "none";
    document.getElementById("input-bg-color").value = theme.background || "#000033";
    document.getElementById("input-accent-color").value = theme.accent || "#1a1aff";

    const opacity = typeof theme.backgroundOpacity === "number" ? theme.backgroundOpacity : 100;
    document.getElementById("input-bg-opacity").value = String(opacity);
    document.getElementById("bg-opacity-val").textContent = String(opacity);

    document.getElementById("btn-clear-bg-image").classList.toggle("hidden", !theme.backgroundImage);
    document.getElementById("btn-clear-logo-image").classList.toggle("hidden", !theme.logo);
  }

  function toggleDrawer(forceState) {
    const drawer = document.getElementById("customizer-drawer");
    const toggleBtn = document.getElementById("btn-toggle-drawer");
    const isHidden = drawer.classList.contains("hidden");
    const shouldOpen = typeof forceState === "boolean" ? forceState : isHidden;

    drawer.classList.toggle("hidden", !shouldOpen);
    toggleBtn.setAttribute("aria-expanded", String(shouldOpen));
    if (shouldOpen) {
      syncUI();
    }
  }

  function init() {
    document.getElementById("btn-toggle-drawer").addEventListener("click", () => toggleDrawer());
    document.getElementById("btn-close-drawer").addEventListener("click", () => toggleDrawer(false));

    document.getElementById("btn-add-cat").addEventListener("click", () => {
      const state = Jeopardy.app.getState();
      if (state.categories.length >= 6) return;
      const rowCount = state.categories[0] ? state.categories[0].clues.length : 5;
      const clues = Array.from({ length: rowCount }, (_, i) => ({
        topic: "",
        question: "",
        answer: "",
        value: (i + 1) * 200,
        image: null,
        tileBg: null,
        tileBgColor: null,
        played: false
      }));
      state.categories.push({ title: "", bgImage: null, clues });
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("btn-remove-cat").addEventListener("click", () => {
      const state = Jeopardy.app.getState();
      if (state.categories.length <= 1) return;
      state.categories.pop();
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("btn-add-clue").addEventListener("click", () => {
      const state = Jeopardy.app.getState();
      const currentRows = state.categories[0].clues.length;
      if (currentRows >= 5) return;
      const nextVal = (currentRows + 1) * 200;
      state.categories.forEach((cat) => {
        cat.clues.push({
          topic: "",
          question: "",
          answer: "",
          value: nextVal,
          image: null,
          tileBg: null,
          tileBgColor: null,
          played: false
        });
      });
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("btn-remove-clue").addEventListener("click", () => {
      const state = Jeopardy.app.getState();
      if (state.categories[0].clues.length <= 1) return;
      state.categories.forEach((cat) => cat.clues.pop());
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("select-cat-bg").addEventListener("change", () => {
      syncCategoryBgControls(Jeopardy.app.getState());
    });

    document.getElementById("input-cat-bg-image").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const idx = parseInt(document.getElementById("select-cat-bg").value, 10) || 0;
      const state = Jeopardy.app.getState();
      if (!state.categories[idx]) return;
      state.categories[idx].bgImage = await Jeopardy.storage.fileToDataURL(file);
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("btn-clear-cat-bg-image").addEventListener("click", () => {
      const idx = parseInt(document.getElementById("select-cat-bg").value, 10) || 0;
      const state = Jeopardy.app.getState();
      if (!state.categories[idx]) return;
      state.categories[idx].bgImage = null;
      document.getElementById("input-cat-bg-image").value = "";
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("input-game-title").addEventListener("input", (e) => {
      Jeopardy.app.getState().title = e.target.value;
      Jeopardy.app.commitChange();
    });

    document.getElementById("select-font").addEventListener("change", (e) => {
      Jeopardy.app.getState().theme.font = e.target.value;
      Jeopardy.app.commitChange();
    });

    document.getElementById("select-gradient").addEventListener("change", (e) => {
      Jeopardy.app.getState().theme.gradient = e.target.value;
      Jeopardy.app.commitChange();
    });

    document.getElementById("input-bg-color").addEventListener("input", (e) => {
      Jeopardy.app.getState().theme.background = e.target.value;
      Jeopardy.app.commitChange();
    });

    document.getElementById("input-accent-color").addEventListener("input", (e) => {
      Jeopardy.app.getState().theme.accent = e.target.value;
      Jeopardy.app.commitChange();
    });

    document.getElementById("input-bg-image").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      Jeopardy.app.getState().theme.backgroundImage = await Jeopardy.storage.fileToDataURL(file);
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("btn-clear-bg-image").addEventListener("click", () => {
      Jeopardy.app.getState().theme.backgroundImage = null;
      document.getElementById("input-bg-image").value = "";
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("input-bg-opacity").addEventListener("input", (e) => {
      const val = parseInt(e.target.value, 10);
      Jeopardy.app.getState().theme.backgroundOpacity = val;
      document.getElementById("bg-opacity-val").textContent = String(val);
      Jeopardy.app.commitChange();
    });

    document.getElementById("input-logo-image").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      Jeopardy.app.getState().theme.logo = await Jeopardy.storage.fileToDataURL(file);
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("btn-clear-logo-image").addEventListener("click", () => {
      Jeopardy.app.getState().theme.logo = null;
      document.getElementById("input-logo-image").value = "";
      Jeopardy.app.commitChange();
      syncUI();
    });

    document.getElementById("btn-copy-sync-link").addEventListener("click", async () => {
      const statusEl = document.getElementById("sync-status-msg");
      const { url, strippedImages } = Jeopardy.storage.createShareableURL(Jeopardy.app.getState());

      try {
        await navigator.clipboard.writeText(url);
        statusEl.textContent = strippedImages
          ? "Link copied! (Note: Uploaded images are excluded from links—use Download Full Save File to transfer images.)"
          : "Progress link copied! Open this URL on any device to resume your game.";
      } catch (err) {
        window.prompt("Copy this cross-device progress link:", url);
        statusEl.textContent = "Link ready to paste on another device.";
      }
    });

    document.getElementById("btn-export-config").addEventListener("click", () => {
      Jeopardy.storage.exportConfig(Jeopardy.app.getState());
    });

    document.getElementById("input-import-config").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const imported = await Jeopardy.storage.importConfig(file);
        Jeopardy.app.loadConfigObject(imported);
        syncUI();
      } catch (err) {
        alert("Could not import config: " + err.message);
      } finally {
        e.target.value = "";
      }
    });

    document.getElementById("btn-reset-empty").addEventListener("click", async () => {
      if (!confirm("Reset the entire board and theme back to blank defaults?")) return;
      Jeopardy.storage.clear();
      await Jeopardy.app.resetToDefault();
      syncUI();
    });
  }

  return {
    init,
    syncUI,
    toggleDrawer
  };
})();
