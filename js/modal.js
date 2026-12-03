window.Jeopardy = window.Jeopardy || {};

/**
 * Controls the Clue Modal for both Gameplay (reveal answer, adjust scores) and Tile Editing.
 */
Jeopardy.modal = (function () {
  let activeCatIdx = null;
  let activeClueIdx = null;
  let pendingClueImage = null;
  let pendingTileBgImage = null;
  let pendingTileBgColor = null;

  /**
   * Opens the modal for a specific category and clue index.
   * @param {number} catIdx - Category index.
   * @param {number} clueIdx - Clue index.
   */
  function open(catIdx, clueIdx) {
    const state = Jeopardy.app.getState();
    const category = state.categories[catIdx];
    const clue = category.clues[clueIdx];

    if (!state.editMode && clue.played) {
      return;
    }

    activeCatIdx = catIdx;
    activeClueIdx = clueIdx;

    const modal = document.getElementById("clue-modal");
    const metaLabel = document.getElementById("modal-category-label");
    const topicName = clue.topic || category.title || `Category ${catIdx + 1}`;
    metaLabel.textContent = `${topicName} — $${clue.value}`;

    if (state.editMode) {
      showEditView(clue);
    } else {
      showPlayView(clue);
    }

    modal.classList.remove("hidden");
    document.getElementById("btn-close-modal").focus();
  }

  /**
   * Closes the clue modal and resets active indices.
   */
  function close() {
    document.getElementById("clue-modal").classList.add("hidden");
    activeCatIdx = null;
    activeClueIdx = null;
  }

  /**
   * Populates and displays the Gameplay view inside the modal.
   * @param {Object} clue - Clue data object.
   */
  function showPlayView(clue) {
    const playView = document.getElementById("modal-play-view");
    const editForm = document.getElementById("modal-edit-form");
    playView.classList.remove("hidden");
    editForm.classList.add("hidden");

    const mediaBox = document.getElementById("modal-clue-media");
    const mediaImg = document.getElementById("modal-clue-image");
    if (clue.image) {
      mediaImg.src = clue.image;
      mediaBox.classList.remove("hidden");
    } else {
      mediaImg.removeAttribute("src");
      mediaBox.classList.add("hidden");
    }

    const clueTextEl = document.getElementById("modal-clue-text");
    clueTextEl.textContent = clue.question || "(No clue text entered yet — enable Edit Mode to add one)";

    const answerBox = document.getElementById("modal-answer-box");
    const answerText = document.getElementById("modal-answer-text");
    answerText.textContent = clue.answer || "(No answer entered)";
    answerBox.classList.add("hidden");

    const revealBtn = document.getElementById("btn-reveal-answer");
    revealBtn.disabled = false;
    revealBtn.textContent = "Reveal Answer";

    renderScoreButtons(clue.value);
  }

  /**
   * Renders player +/- score adjustment buttons inside the modal.
   * @param {number} value - Dollar value of the current clue.
   */
  function renderScoreButtons(value) {
    const state = Jeopardy.app.getState();
    const grid = document.getElementById("modal-score-buttons");
    grid.innerHTML = "";

    state.players.forEach((name, idx) => {
      const item = document.createElement("div");
      item.className = "modal-player-score-item";

      const label = document.createElement("span");
      label.className = "modal-player-name";
      label.textContent = name;

      const btnRow = document.createElement("div");
      btnRow.className = "modal-player-btns";

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "btn btn-small btn-plus";
      plusBtn.textContent = `+$${value}`;
      plusBtn.setAttribute("aria-label", `Award $${value} to ${name}`);
      plusBtn.addEventListener("click", () => {
        state.scores[idx] = (state.scores[idx] || 0) + Number(value);
        Jeopardy.app.commitChange();
      });

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "btn btn-small btn-minus";
      minusBtn.textContent = `-$${value}`;
      minusBtn.setAttribute("aria-label", `Deduct $${value} from ${name}`);
      minusBtn.addEventListener("click", () => {
        state.scores[idx] = (state.scores[idx] || 0) - Number(value);
        Jeopardy.app.commitChange();
      });

      btnRow.append(plusBtn, minusBtn);
      item.append(label, btnRow);
      grid.appendChild(item);
    });
  }

  /**
   * Populates and displays the Tile Editor form inside the modal.
   * @param {Object} clue - Clue data object.
   */
  function showEditView(clue) {
    document.getElementById("modal-play-view").classList.add("hidden");
    document.getElementById("modal-edit-form").classList.remove("hidden");

    document.getElementById("edit-tile-value").value = clue.value || 200;
    document.getElementById("edit-tile-topic").value = clue.topic || "";
    document.getElementById("edit-tile-question").value = clue.question || "";
    document.getElementById("edit-tile-answer").value = clue.answer || "";

    pendingClueImage = clue.image || null;
    pendingTileBgImage = clue.tileBg || null;
    pendingTileBgColor = clue.tileBgColor || null;

    document.getElementById("edit-tile-image").value = "";
    document.getElementById("edit-tile-bg-image").value = "";
    document.getElementById("edit-tile-bg-color").value = pendingTileBgColor || "#060ce9";

    document.getElementById("btn-clear-tile-image").classList.toggle("hidden", !pendingClueImage);
    document.getElementById("btn-clear-tile-bg-image").classList.toggle("hidden", !pendingTileBgImage);
  }

  /**
   * Binds modal event listeners once on startup.
   */
  function init() {
    document.getElementById("btn-close-modal").addEventListener("click", close);
    document.getElementById("btn-cancel-tile-edit").addEventListener("click", close);

    document.getElementById("clue-modal").addEventListener("click", (e) => {
      if (e.target.id === "clue-modal") close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.getElementById("clue-modal").classList.contains("hidden")) {
        close();
      }
    });

    // Reveal Answer marks tile played and persists
    document.getElementById("btn-reveal-answer").addEventListener("click", () => {
      if (activeCatIdx === null || activeClueIdx === null) return;
      const state = Jeopardy.app.getState();
      const clue = state.categories[activeCatIdx].clues[activeClueIdx];
      clue.played = true;

      document.getElementById("modal-answer-box").classList.remove("hidden");
      const revealBtn = document.getElementById("btn-reveal-answer");
      revealBtn.disabled = true;
      revealBtn.textContent = "Answer Revealed";

      Jeopardy.app.commitChange();
    });

    // Clue image upload
    document.getElementById("edit-tile-image").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      pendingClueImage = await Jeopardy.storage.fileToDataURL(file);
      document.getElementById("btn-clear-tile-image").classList.remove("hidden");
    });

    document.getElementById("btn-clear-tile-image").addEventListener("click", () => {
      pendingClueImage = null;
      document.getElementById("edit-tile-image").value = "";
      document.getElementById("btn-clear-tile-image").classList.add("hidden");
    });

    // Tile background color
    document.getElementById("edit-tile-bg-color").addEventListener("input", (e) => {
      pendingTileBgColor = e.target.value;
    });

    document.getElementById("btn-clear-tile-bg-color").addEventListener("click", () => {
      pendingTileBgColor = null;
      document.getElementById("edit-tile-bg-color").value = "#060ce9";
    });

    // Tile background image upload
    document.getElementById("edit-tile-bg-image").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      pendingTileBgImage = await Jeopardy.storage.fileToDataURL(file);
      document.getElementById("btn-clear-tile-bg-image").classList.remove("hidden");
    });

    document.getElementById("btn-clear-tile-bg-image").addEventListener("click", () => {
      pendingTileBgImage = null;
      document.getElementById("edit-tile-bg-image").value = "";
      document.getElementById("btn-clear-tile-bg-image").classList.add("hidden");
    });

    // Save tile edits
    document.getElementById("modal-edit-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (activeCatIdx === null || activeClueIdx === null) return;

      const state = Jeopardy.app.getState();
      const clue = state.categories[activeCatIdx].clues[activeClueIdx];

      clue.value = Math.max(0, parseInt(document.getElementById("edit-tile-value").value, 10) || 200);
      clue.topic = document.getElementById("edit-tile-topic").value.trim();
      clue.question = document.getElementById("edit-tile-question").value.trim();
      clue.answer = document.getElementById("edit-tile-answer").value.trim();
      clue.image = pendingClueImage;
      clue.tileBg = pendingTileBgImage;
      clue.tileBgColor = pendingTileBgColor;

      Jeopardy.app.commitChange();
      close();
    });
  }

  return {
    init,
    open,
    close
  };
})();
