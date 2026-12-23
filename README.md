# Nihar Mashru, portfolio

Live: https://niharmashru-learner.github.io/Projects/

A static site, no build step. Upload the folder as it is and GitHub Pages serves it.

- `index.html` page text
- `assets/style.css` colours and layout
- `assets/main.js` 3D scene and the `PROJECTS` list (top of the file)
- `assets/shots/` screenshots shown on the 3D ring (1024 x 640)
- `assets/vendor/` three.js 0.180 (MIT)
- `*.html`, `mt360/` the demos, all on sample data

To add a demo: put its HTML file here, add a screenshot to `assets/shots/`, add a line to `PROJECTS`. The ring is set for eight; change `Math.PI / 4` and the `8`s if the count changes.

To preview locally run `python -m http.server` and open http://localhost:8000. Opening `index.html` by double-click will not load the 3D.
