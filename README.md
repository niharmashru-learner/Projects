# Nihar Mashru, portfolio

Live: https://niharmashru-learner.github.io/Projects/

A static site, no build step. Upload everything in this folder to the repository and GitHub Pages serves it.

- `index.html` page text
- `assets/style.css` colours, type and layout
- `assets/main.js` the 3D world; the `PROJECTS` list is at the top
- `assets/portrait.js` the photo as 38,000 points of light
- `assets/shots/` screenshots shown in the corridor (1024 x 640)
- `assets/vendor/` three.js 0.180 (MIT)
- `*.html`, `mt360/` the demos, all on sample data

To add a demo: put its HTML file here, add a screenshot to `assets/shots/`, add a line to `PROJECTS`.

To preview locally run `python -m http.server` and open http://localhost:8000. Opening `index.html` by double-click will not load the 3D.
