window.Jeopardy = window.Jeopardy || {};

/**
 * Renders the Jeopardy grid, handles inline category renaming, and renders the player scoreboard.
 */
Jeopardy.board = (function () {
  /**
   * Renders both the category/clue grid and the player scoreboard.
   */
  function render() {
    renderGrid();
    renderScoreboard();
  }

  /**
   * Builds the categories and clue tiles grid inside #board-container.
   */
  function renderGrid() {
    const state = Jeopardy.app.getState();
    const container = document.getElementById("board-container");
    container.innerHTML = "";

    const grid = document.createElement("div");
    grid.className = "jeopardy-grid";
    grid.style.setProperty("--col-count", String(state.categories.length));
    grid.setAttribute("role", "grid");

    state.categories.forEach((category, catIdx) => {
      const col = document.createElement("div");
      col.className = "board-column";
      col.setAttribute("role", "rowgroup");

      // Category Header
      const header = document.createElement("div");
      header.className = "category-header";
      header.setAttribute("role", "columnheader");
      header.setAttribute("tabindex", "0");
      header.setAttribute(
        "aria-label",
        category.title ? `Category ${catIdx + 1}: ${category.title}. Click to edit.` : `Empty Category ${catIdx + 1}. Click to name.`
      );

      const titleSpan = document.createElement("span");
      titleSpan.className = "category-title-text" + (category.title ? "" : " placeholder");
      titleSpan.textContent = category.title || `Category ${catIdx + 1}`;
      header.appendChild(titleSpan);

      const startInlineEdit = () => enableCategoryInlineEdit(header, catIdx);
      header.addEventListener("click", startInlineEdit);
      header.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          startInlineEdit();
        }
      });

      col.appendChild(header);

      // Clue Tiles
      category.clues.forEach((clue, clueIdx) => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "clue-tile" + (clue.played ? " played" : "");

        if (clue.tileBgColor) {
          tile.style.backgroundColor = clue.tileBgColor;
        }
        if (clue.tileBg) {
          tile.style.backgroundImage = `url("${clue.tileBg}")`;
        }

        const displayTopic = clue.topic || category.title || `Category ${catIdx + 1}`;
        tile.setAttribute(
          "aria-label",
          `${displayTopic} for $${clue.value}${clue.played ? " (Played)" : ""}`
        );

        // Optional custom per-tile topic label
        if (clue.topic) {
          const topicBadge = document.createElement("span");
          topicBadge.className = "clue-tile-topic";
          topicBadge.textContent = clue.topic;
          tile.appendChild(topicBadge);
        }

        const valSpan = document.createElement("span");
        valSpan.textContent = `$${clue.value}`;
        tile.appendChild(valSpan);

        // Subtle status badges in Edit Mode
        if (state.editMode) {
          const badges = document.createElement("span");
          badges.className = "clue-tile-badges";
          if (clue.question) {
            const qBadge = document.createElement("span");
            qBadge.className = "badge-dot";
            qBadge.textContent = "Q";
            qBadge.title = "Has clue text";
            badges.appendChild(qBadge);
          }
          if (clue.image) {
            const imgBadge = document.createElement("span");
            imgBadge.className = "badge-dot";
            imgBadge.textContent = "IMG";
            imgBadge.title = "Has clue image";
            badges.appendChild(imgBadge);
          }
          tile.appendChild(badges);
        }

        tile.addEventListener("click", () => {
          Jeopardy.modal.open(catIdx, clueIdx);
        });

        col.appendChild(tile);
      });

      grid.appendChild(col);
    });

    container.appendChild(grid);
  }

  /**
   * Replaces a category header's text with an inline input field that saves on blur or Enter.
   * @param {HTMLElement} headerEl - Category header DOM element.
   * @param {number} catIdx - Category index.
   */
  function enableCategoryInlineEdit(headerEl, catIdx) {
    if (headerEl.querySelector("input")) return;
    const state = Jeopardy.app.getState();
    const currentTitle = state.categories[catIdx].title || "";

    headerEl.innerHTML = "";
    const input = document.createElement("input");
    input.type = "text";
    input.className = "category-input";
    input.value = currentTitle;
    input.placeholder = `Category ${catIdx + 1}`;
    input.setAttribute("aria-label", `Edit title for category ${catIdx + 1}`);

    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      state.categories[catIdx].title = input.value.trim();
      Jeopardy.app.commitChange();
    };

    input.addEventListener("blur", commit);
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        commit();
      } else if (e.key === "Escape") {
        committed = true;
        renderGrid();
      }
    });

    headerEl.appendChild(input);
    input.focus();
    input.select();
  }

  /**
   * Renders the 4 editable player cards and live score displays.
   */
  function renderScoreboard() {
    const state = Jeopardy.app.getState();
    const container = document.getElementById("players-container");
    container.innerHTML = "";

    state.players.forEach((playerName, idx) => {
      const score = state.scores[idx] || 0;
      const card = document.createElement("div");
      card.className = "player-card";

      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.className = "player-name-input";
      nameInput.value = playerName;
      nameInput.setAttribute("aria-label", `Player ${idx + 1} name`);
      nameInput.addEventListener("change", () => {
        state.players[idx] = nameInput.value.trim() || `Player ${idx + 1}`;
        Jeopardy.app.commitChange();
      });

      const scoreDisplay = document.createElement("div");
      scoreDisplay.className = "player-score" + (score < 0 ? " negative" : "");
      scoreDisplay.textContent = score < 0 ? `-$${Math.abs(score)}` : `$${score}`;
      scoreDisplay.setAttribute("aria-live", "polite");

      const quickRow = document.createElement("div");
      quickRow.className = "player-quick-adjust";

      const subBtn = document.createElement("button");
      subBtn.type = "button";
      subBtn.className = "btn btn-small";
      subBtn.textContent = "-100";
      subBtn.setAttribute("aria-label", `Subtract 100 points from ${playerName}`);
      subBtn.addEventListener("click", () => {
        state.scores[idx] = (state.scores[idx] || 0) - 100;
        Jeopardy.app.commitChange();
      });

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-small";
      addBtn.textContent = "+100";
      addBtn.setAttribute("aria-label", `Add 100 points to ${playerName}`);
      addBtn.addEventListener("click", () => {
        state.scores[idx] = (state.scores[idx] || 0) + 100;
        Jeopardy.app.commitChange();
      });

      quickRow.append(subBtn, addBtn);
      card.append(nameInput, scoreDisplay, quickRow);
      container.appendChild(card);
    });
  }

  return {
    render,
    renderGrid,
    renderScoreboard
  };
})();
