window.Jeopardy = window.Jeopardy || {};

/**
 * Handles persistence to localStorage, cross-device URL hash encoding,
 * JSON save/load with live progress, and image-to-base64 conversion.
 */
Jeopardy.storage = (function () {
  const STORAGE_KEY = "custom_jeopardy_state_v1";

  /**
   * Saves the full game state object to localStorage.
   * @param {Object} state - Current application state.
   */
  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Failed to save state to localStorage:", err);
      alert("Storage limit exceeded! Try using smaller image files.");
    }
  }

  /**
   * Loads saved state from localStorage if present.
   * @returns {Object|null} Parsed state object or null if none exists.
   */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.error("Failed to parse saved state:", err);
      return null;
    }
  }

  /**
   * Clears saved state from localStorage.
   */
  function clear() {
    localStorage.removeItem(STORAGE_KEY);
  }

  /**
   * Builds a clean serializable snapshot of the game, optionally including images and live progress.
   * @param {Object} state - Current application state.
   * @param {Object} [options] - Export options.
   * @param {boolean} [options.includeImages=true] - Whether to include base64 image data.
   * @param {boolean} [options.includeProgress=true] - Whether to include scores and played flags.
   * @returns {Object} Clean configuration/save object.
   */
  function buildSnapshot(state, { includeImages = true, includeProgress = true } = {}) {
    return {
      title: state.title,
      players: [...state.players],
      scores: includeProgress ? [...state.scores] : [0, 0, 0, 0],
      theme: {
        ...state.theme,
        logo: includeImages ? state.theme.logo : null,
        backgroundImage: includeImages ? state.theme.backgroundImage : null
      },
      categories: state.categories.map((cat) => ({
        title: cat.title,
        clues: cat.clues.map((clue) => ({
          topic: clue.topic || "",
          question: clue.question || "",
          answer: clue.answer || "",
          value: Number(clue.value) || 200,
          image: includeImages ? (clue.image || null) : null,
          tileBg: includeImages ? (clue.tileBg || null) : null,
          tileBgColor: clue.tileBgColor || null,
          played: includeProgress ? Boolean(clue.played) : false
        }))
      }))
    };
  }

  /**
   * Downloads the full game state and live progress as jeopardy-save.json.
   * @param {Object} state - Current application state.
   */
  function exportConfig(state) {
    const snapshot = buildSnapshot(state, { includeImages: true, includeProgress: true });
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "jeopardy-save.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Encodes game state and live progress into a shareable cross-device URL.
   * Strips base64 images so the URL stays compact and works across browsers.
   * @param {Object} state - Current application state.
   * @returns {{ url: string, strippedImages: boolean }} Shareable URL and image warning flag.
   */
  function createShareableURL(state) {
    const hasImages = Boolean(
      state.theme.logo ||
      state.theme.backgroundImage ||
      state.categories.some((c) => c.clues.some((cl) => cl.image || cl.tileBg))
    );

    const snapshot = buildSnapshot(state, { includeImages: false, includeProgress: true });
    const json = JSON.stringify(snapshot);

    // UTF-8 safe base64 encoding
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    const encoded = btoa(binary);

    const baseUrl = window.location.href.split("#")[0];
    return {
      url: `${baseUrl}#save=${encodeURIComponent(encoded)}`,
      strippedImages: hasImages
    };
  }

  /**
   * Checks window.location.hash for a cross-device save payload and decodes it.
   * @returns {Object|null} Decoded state object or null if no valid hash is present.
   */
  function loadFromURLHash() {
    try {
      const hash = window.location.hash;
      if (!hash || !hash.startsWith("#save=")) return null;

      const encoded = decodeURIComponent(hash.slice(6));
      const binary = atob(encoded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const json = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(json);

      if (!parsed || !Array.isArray(parsed.categories) || !parsed.theme) {
        return null;
      }
      return parsed;
    } catch (err) {
      console.error("Failed to decode cross-device save link:", err);
      return null;
    }
  }

  /**
   * Reads an uploaded JSON file and parses it into a config/save object.
   * @param {File} file - Uploaded JSON file.
   * @returns {Promise<Object>} Parsed configuration object.
   */
  function importConfig(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.categories) || !parsed.theme) {
            throw new Error("Invalid Jeopardy save file structure.");
          }
          resolve(parsed);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsText(file);
    });
  }

  /**
   * Converts an image File into a base64 Data URL.
   * @param {File} file - Image file selected by user.
   * @returns {Promise<string>} Base64 data URL string.
   */
  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Image read failed."));
      reader.readAsDataURL(file);
    });
  }

  return {
    save,
    load,
    clear,
    exportConfig,
    createShareableURL,
    loadFromURLHash,
    importConfig,
    fileToDataURL
  };
})();
