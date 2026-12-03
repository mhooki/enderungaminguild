# Custom Jeopardy Web App

A zero-dependency, offline-first Jeopardy game builder and player built with vanilla HTML, CSS, and JavaScript. Start from a completely blank 6×5 board, fill in your own categories, clues, answers, images, and themes in the browser, and export your game as a portable JSON file.

## Screenshot

![Custom Jeopardy Board Placeholder](<img width="1361" height="596" alt="image" src="https://github.com/user-attachments/assets/8874460c-4813-4f6f-a170-de0a8a074157" />
)

## How to Use

1. **Launch the App:**
   - Open `index.html` directly in any web browser, or deploy the folder to **GitHub Pages** (`Settings → Pages → Deploy from branch`).
2. **Name Your Categories:**
   - Click any category header directly on the board, type a topic name, and press **Enter** (or click outside the box) to save.
3. **Add Clues, Answers & Images:**
   - Toggle **Edit Mode** in the top-right toolbar.
   - Click any dollar tile to open the Tile Editor modal. Add the point value, optional per-tile topic label, clue text, answer, clue image, and custom tile background color or image.
4. **Customize Appearance & Board Size:**
   - Click **Customize** to open the slide-out drawer.
   - Adjust the number of categories (`1–6`) and clue rows (`1–5`), set the game title, upload a header logo, choose a font, or pick a background color/image/gradient.
5. **Play the Game:**
   - Turn off **Edit Mode**. Click any tile to display the clue, click **Reveal Answer** (which marks the tile as played), and award or deduct points for up to 4 editable players.
   - Click **New Game** at any time to reset played tiles and scores without losing your content.
6. **Save & Share:**
   - All changes auto-save to `localStorage`.
   - Use **Export Config (JSON)** in the Customizer drawer to download `jeopardy-config.json` (including all base64 images) and **Import Config (JSON)** to load it on another device.

## File Structure

```text
/
├── index.html               # Semantic HTML shell, board container, modal, and customizer drawer
├── css/
│   ├── style.css            # CSS variables, global layout, header toolbar, and scoreboard
│   ├── board.css            # Responsive Jeopardy grid, inline category headers, and tile states
│   ├── modal.css            # Clue presentation view, answer reveal box, and tile editor form
│   └── panel.css            # Slide-out customization drawer and shared form controls
├── js/
│   ├── storage.js           # localStorage persistence, JSON export/import, and base64 file reader
│   ├── theme.js             # Live theme application (colors, fonts, gradients, logo, background)
│   ├── board.js             # Board grid rendering, inline category editing, and player scoreboard
│   ├── modal.js             # Clue modal gameplay logic, scoring controls, and per-tile editor
│   ├── editor.js            # Customization drawer bindings (grid sizing, appearance, persistence)
│   └── app.js               # Entry point, state initialization, default-config.json loader
├── data/
│   └── default-config.json  # Blank 6×5 factory default configuration
└── README.md                # Documentation
