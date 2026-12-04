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

  /**
   * Synchronizes all drawer inputs and counters with the current state.
   */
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

  /**
   * Toggles the customization drawer open or closed.
   * @param {boolean} [forceState] - Optional explicit open state.
   */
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

  /**
   * Binds all customization drawer controls and persistence buttons.
   */
  function init() {
    document.getElementById("btn-toggle-drawer").addEventListener("click", () => toggleDrawer());
    document.getElementById("btn-close-drawer").addEventListener("click", () => toggleDrawer(false));

    // A. Add / Remove Categories (1-6)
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

    // A. Add / Remove Clues per Category (1-5)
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

    // A. Per-Category Background Image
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
