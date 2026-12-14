# The Last Expedition — model viewer

A test bed for the graphical overhaul: a 100 × 100 m patch of grass where imported models (made in Meshy) can be looked at from any angle. The full game lives in the Outdoor-Boys repo.

Open `index.html` in a browser with WebGL2 (or serve the folder: `python3 -m http.server`).

**Controls:** click to look around · WASD walk · Shift run · Space jump · V fly (then Space/E up · Shift/C/Q down · hold R fast · scroll speed) · 1–9 jump to a model · F nearest model · L day/evening/night · Esc frees the mouse

- `index.html` – the page
- `js/viewer.js` – the viewer (models to show are listed in `VIEW` at the top)
- `models/` – converted models (each a script, so the viewer also works from file://)
- `tools/glbslim.py` – turns a Meshy .glb into a models/*.js file (texture shrunk to 1024px)
- `tools/flatten.py` – makes a solid-colour version of a textured, rigged .glb: each face takes the colour covering most of it, and clean eyes (round iris and catch-light) are placed where the texture's eyes are (CUT=1 instead cuts every colour shape in, far more triangles)
