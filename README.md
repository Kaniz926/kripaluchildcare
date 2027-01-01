# Kripalu Child Care website

React + Three.js, built with Vite.

    npm install
    npm run dev      # work on it at http://localhost:5173
    npm run build    # makes dist/, upload this folder to any host
    npm run single   # makes single/index.html, one file to send for approval

- All text about the doctor is in `src/doctor.js`.
- Doctor's photo: `src/assets/doctor.jpg` and the small `face.jpg`.
- Clinic timings: fill in `hours`. Until then the site asks visitors to call.
- 3D shapes come from `tools/make_shapes.py` (Python, numpy, scipy). Run it only to change a shape.

## Where it is live

https://kripaluchildclinic.com/ (GitHub Pages, `gh-pages` branch of this repo. DNS is at GoDaddy.)

To publish: run `npm run build`, copy everything in `dist/` over the files in the `gh-pages` branch, keep `CNAME` and `.nojekyll`, and push. This repo must stay public for Pages on the free GitHub plan.

Older copy: https://knowmindsmedia.com/kripalu-childcare/ (folder in the `knowmindsmedia-site` repo).
