window.Jeopardy = window.Jeopardy || {};

/**
 * Applies visual theme settings (colors, fonts, gradients, logo, background image) to the DOM.
 */
Jeopardy.theme = (function () {
  const GRADIENT_PRESETS = {
    "none": "none",
    "classic-blue": "linear-gradient(135deg, #000428 0%, #004e92 100%)",
    "dark-mode": "linear-gradient(135deg, #09090b 0%, #1e1b4b 100%)",
    "sunset": "linear-gradient(135deg, #2b1055 0%, #7597de 50%, #ff758c 100%)",
    "forest": "linear-gradient(135deg, #052e16 0%, #14532d 55%, #064e3b 100%)"
  };

  /**
   * Updates CSS custom properties and header branding elements from state.
   * @param {Object} state - Current application state.
   */
  function apply(state) {
    const root = document.documentElement;
    const theme = state.theme;

    root.style.setProperty("--bg-color", theme.background || "#000033");
    root.style.setProperty("--accent-color", theme.accent || "#1a1aff");
    root.style.setProperty("--font-family", `"${theme.font || "Arial"}", sans-serif`);

    const gradientCss = GRADIENT_PRESETS[theme.gradient] || "none";
    root.style.setProperty("--bg-gradient", gradientCss);

    const bgImgCss = theme.backgroundImage ? `url("${theme.backgroundImage}")` : "none";
    root.style.setProperty("--bg-image", bgImgCss);

    const opacity = typeof theme.backgroundOpacity === "number" ? theme.backgroundOpacity / 100 : 1;
    root.style.setProperty("--bg-opacity", String(opacity));

    // Title
    const titleEl = document.getElementById("game-title");
    if (titleEl) {
      titleEl.textContent = state.title || "My Jeopardy Game";
      document.title = state.title || "My Jeopardy Game";
    }

    // Logo
    const logoEl = document.getElementById("game-logo");
    if (logoEl) {
      if (theme.logo) {
        logoEl.src = theme.logo;
        logoEl.classList.remove("hidden");
      } else {
        logoEl.removeAttribute("src");
        logoEl.classList.add("hidden");
      }
    }
  }

  return {
    apply,
    GRADIENT_PRESETS
  };
})();
