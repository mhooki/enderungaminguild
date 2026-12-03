window.Jeopardy = window.Jeopardy || {};

/**
 * Handles persistence to localStorage, JSON import/export, and image-to-base64 conversion.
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
   * Downloads the current configuration as jeopardy-config.json (strips transient runtime flags).
   * @param {Object} state - Current application state.
   */
  function exportConfig(state) {
    const cleanConfig = {
      title: state.title,
      players: [...state.players],
      theme: { ...state.theme },
      categories: state.categories.map((cat) => ({
        title: cat.title,
        clues: cat.clues.map((clue) => ({
          topic: clue.topic || "",
          question: clue.question || "",
          answer: clue.answer || "",
          value: Number(clue.value) || 200,
          image: clue.image || null,
          tileBg: clue.tileBg || null,
          tileBgColor: clue.tileBgColor || null
        }))
      }))
    };

    const blob = new Blob([JSON.stringify(cleanConfig, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "jeopardy-config.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Reads an uploaded JSON file and parses it into a config object.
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
            throw new Error("Invalid Jeopardy configuration structure.");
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
    importConfig,
    fileToDataURL
  };
})();
