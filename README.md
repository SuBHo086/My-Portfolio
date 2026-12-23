# Sayan Dhar | Portfolio

![The portfolio's opening scene, with the name Sayan Dhar over a portrait](assets/og-image.jpg)

The personal portfolio of Sayan Dhar, a full-stack developer and UI/UX designer based in Kolkata, India. It is built with plain HTML, CSS and JavaScript, with no framework and no build step.

## Highlights

- **Cinematic opening:** a video entrance leads into a scroll-driven zoom through the name to a live Kolkata clock.
- **Curved project gallery:** a WebGL carousel built with Three.js, with a flat HTML version for browsers without WebGL.
- **Twisting ribbon:** a WebGL 2 strip printed with project logos that responds to scrolling, with a 2D canvas fallback.
- **Particle footer:** thousands of dots move between an infinity loop and short phrases.
- **Project brief builder:** visitors choose what they need and continue to WhatsApp with a message ready to review.
- **Command palette:** press `Ctrl K` or `⌘ K` to search pages, projects and actions.
- **Light and dark themes:** the first visit follows the device setting, and the visitor's choice is remembered.
- **Reduced motion:** animations are simplified for visitors who ask their device for less motion.

## Featured projects

| Project | Description | Links |
| --- | --- | --- |
| Neevora Homes | Real estate website for exploring homes and neighbourhoods in Kolkata | [Website](https://neevorahomes.com/) |
| Buzzy Bizz | Interactive agency website with a publishing dashboard | [Website](https://thebuzzybizz.com/) |
| ShowBo | Open-source offline media player for Windows and Android | [Website](https://showbo.vercel.app/) · [Code](https://github.com/SuBHo086/showbo-video-player) |
| Free Ground | Private, on-device toolkit for PDFs and images | [Website](https://free-ground.vercel.app/) · [Code](https://github.com/SuBHo086/Free-Ground) |
| Matri Jewellers | Jewellery storefront with live search and a shop-managed catalogue | Shown in the portfolio |

## Built with

- HTML, CSS and JavaScript
- [Three.js](https://threejs.org/), WebGL 2 and Canvas 2D for graphics
- [GSAP](https://gsap.com/) with ScrollTrigger, and [Lenis](https://github.com/darkroomengineering/lenis) for motion and scrolling
- Inter Tight and Geist Mono typefaces
- [Vercel](https://vercel.com/) for hosting

All libraries and fonts are included in the repository, so there is nothing to install.

## Run locally

```bash
git clone https://github.com/SuBHo086/My-Portfolio.git
cd My-Portfolio
python -m http.server 4174
```

Then open <http://localhost:4174>. Any other static file server works too.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Page content and structure |
| `style.css` | Themes, typography and responsive layout |
| `main.js` | Opening animation, project data and gallery controls |
| `hero-rework.js`, `hero-rework.css` | Hero video, name and scroll zoom |
| `visuals.js` | Kolkata clock |
| `gallery.js` | Curved project gallery |
| `ribbon.js` | Ribbon in the About section |
| `features.js`, `features.css` | Command palette and draggable skills |
| `brief.js`, `brief.css` | Project brief builder |
| `signal.js`, `signal.css` | WhatsApp message form |
| `footer-particles.js` | Footer particle animation |
| `interactions.js` | Custom scrollbar and cursor effects |
| `assets/`, `fonts/`, `vendor/` | Media, typefaces and third-party libraries |

To change the featured projects, edit the `projects` and `covers` lists in `main.js`. If you replace any gallery images, run `node refresh-covers.cjs` to update the copies used when `index.html` is opened directly from disk.

## Deployment

The site is hosted on Vercel, which deploys each push to `main` automatically.

## Contact

[GitHub](https://github.com/SuBHo086) · [Instagram](https://www.instagram.com/subho.dev_86/)

## Licences

Third-party libraries and fonts keep their own licences. The Three.js, Lenis, Inter Tight and Geist Mono licences are in [`vendor/`](vendor/), and GSAP is covered by its [standard licence](https://gsap.com/standard-license).
