# Rangehand

A first-person survival hunting game set in the Far Reach, played in the browser on a custom WebGL2 engine.

Open `index.html` in a modern browser (Chrome, Edge, Firefox or Safari with WebGL2). No build step is needed. Some browsers block scripts on `file://`; if so, serve the folder, e.g. `python3 -m http.server`, and open http://localhost:8000.

- `index.html` – page and styles
- `js/` – game code (world generation, rendering, animals, survival, UI) and precomputed data (`plan.js`, `veins.js`)
- `icons/`, `fonts/` – artwork and type
