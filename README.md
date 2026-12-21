# Sayan Dhar portfolio

Open index.html directly in a modern browser, or serve the directory with a static host. No package installation, build step or API keys are required. For a local preview with Python, run `python -m http.server 4174 --bind 127.0.0.1` and visit http://127.0.0.1:4174/.

## Editing

- index.html contains the introduction, biography, experience, education and contact links. The contact links include a public phone number and email.
- main.js runs the kinetic typography opening and defines the five selected projects and their public links. The Matri Jewellers entry uses local screenshots only. Private repositories are omitted.
- style.css defines the two palettes, type and responsive layout. The first visit follows the device theme when available.
- visuals.js animates the Kolkata clock and contact section.
- ribbon.js draws the vertical About ribbon with the project logos and responds to scroll direction. Reduced motion keeps the ribbon still.
- gallery.js renders the curved strip with Three.js. Each cover corresponds to a project in the projects array. The flat HTML strip works without WebGL and for visitors who prefer reduced motion.
- assets/local-covers.js is generated from ten local images for browsers that restrict file URLs. Run `node refresh-covers.cjs` after replacing those images. Normal HTTP visits use the images directly.
- GSAP, ScrollTrigger, Lenis, a reduced Three.js bundle, Inter Tight and Geist Mono are included locally. See vendor for license notices and https://gsap.com/standard-license for GSAP terms.

For deployment upload everything except README.md, refresh-covers.cjs, assets/local-covers.js (file:// fallback only) and any `*-source.png` / `hero-hair-detail.png` originals. Every script and stylesheet referenced in index.html is required, including brief, features, signal, hero-rework and footer-particles. playground.js is not loaded by index.html. Review project permissions and public contact details before publishing.

