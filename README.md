# Fidgetry

> **Websites you can fidget with.**  
> *Small pixels. Big personality. Living web experiments built by [Waqar Ahmed](https://github.com/Waqar-743).*

---

## The Story Behind Fidgetry

Too many corners of the web feel like glass display cases — pretty from a distance, lifeless the moment you try to touch them. **Fidgetry** started as a quiet rebellion against that.

What began as a handful of late-night experiments — a pixel forest hero called *SlowPlay*, a breeze-swept autumn hillside, a turquoise focus cave, a 3D reconstruction of Kharpocho Fort above Skardu, and a portfolio shell originally called *Framefolio* — grew into something bigger than a portfolio. It became a workshop for **websites that answer back**: pages with wind you can dial up, garments you can swing on a chrome rail, a cookie tin you can spin and customize in 3D, and a tiny lime pixel robot named **Dot (`ID · FDG-001`)** who lives right on the homepage waiting to be poked, dragged, and launched into a burst of pixel confetti.

No fake mockups. No static screenshots pretending to be apps. Every single piece inside **Fidgetry** is real, running code — playable inline in the gallery or full-screen on its own standalone route.

---

## Inside the Playground & Gallery

| Surface | What lives there | Source | Route |
| --- | --- | --- | --- |
| **Fidgetry Home** | Illustrated pixel homepage, interactive **Dot** playground, featured projects, and original SVG/GIF artwork | `apps/framefolio` | `/` |
| **Live Template Gallery** | Complete desktop (`1440×900`) & mobile (`390×844`) live previews with zero cropping, search, sorting, and category filters | `apps/framefolio/site/templates.html` | `/templates.html` |

*(Legacy `/components.html` links automatically redirect to `/templates.html` with search queries, category filters, and anchors preserved.)*

### Selected Projects

#### Living Landscapes & Atmospheric Heroes
| # | Experience | Story & Craft | Source | Standalone URL |
| --- | --- | --- | --- | --- |
| `01` | **AKI** | A quiet Japanese autumn hillside with daylight/dusk lighting, drifting maple leaves, adjustable wind, and an immersive scenery view. | `projects/aki` | `/projects/aki/` |
| `02` | **Grotto** | A secluded turquoise cenote with flowing WebGL water, ambient focus soundscapes, and a built-in Pomodoro timer. | `projects/grotto` | `/projects/grotto/` |
| `03` | **Skardu** | Rose-tinted Karakoram peaks, swaying layered trees, falling petals, and interactive mountain atmosphere controls. | `projects/skardu` | `/projects/skardu/` |
| `04` | **SlowPlay** | Where this repo began — a forest-green pixel hero with dappled light and quiet atmosphere controls. | `projects/arcade` | `/projects/arcade/` |

#### Interactive Fashion, Editorial & Spatial Retail
| # | Experience | Story & Craft | Source | Standalone URL |
| --- | --- | --- | --- | --- |
| `06` | **RAAH — Spatial Fitting Room** | Single-screen Pakistani menswear hero with a floating garment arc, model scan transitions, and a glass shopping dock. | `projects/raah` | `/projects/raah/` |
| `07` | **MEHR — Runway** | Six receding Lahore summer runway looks paired with a synchronized, shoppable product rail. | `projects/mehr` | `/projects/mehr/` |
| `08` | **Offcut** | Streetwear clothing-rail hero where ten garments swing forward in 3D space as you browse. | `projects/offcut` | `/projects/offcut/` |
| `09` | **Try the Look — Runway** | Editorial runway featuring shoppable look panels, zoomable garment hotspots, and an interactive styling bag. | `projects/try-the-look` | `/projects/try-the-look/` |
| `10` | **TARROW — Work ’26** | Canvas-driven menswear workwear lookbook with depth-layered editorial scenes. | `projects/tarrow` | `/projects/tarrow/` |

#### 3D Interactive Worlds
| # | Experience | Story & Craft | Source | Standalone URL |
| --- | --- | --- | --- | --- |
| `05` | **Kharpocho Explorer** | A 360° Three.js digital heritage reconstruction of Kharpocho Fort above Skardu with orbit mode, landmarks, and free flight. | `projects/kharpocho` | `/projects/kharpocho/` |
| `11` | **Butterly — 3D Cookie Tin** | A playful, tactile 3D butter cookie tin you can spin, inspect, and customize live in the browser. | `projects/butterly` | `/projects/butterly/` |

---

## Design & Engineering Principles

- **The Whole Design, Uncropped:** Live previews in `/templates.html` scale the complete logical desktop (`1440×900`) or mobile (`390×844`) canvas proportionally inside each frame while remaining scrollable and genuinely interactive.
- **Single-Scene Performance Budget:** At most one live iframe runs at a time; scrolling out of view or switching browser tabs unloads it cleanly, while **Stop** and **Restart** give instant manual control.
- **Motion With Manners:** Every scroll reveal, parallax shift, ticker skew, and pixel particle runs on GPU-composited transforms — and respects `prefers-reduced-motion: reduce` by pausing motion and presenting authentic still previews with explicit Play controls.
- **Original Pixel Craft:** Dot, the Fidgetry mark, icons, hero world, and looping GIF are all original assets generated from `scripts/create-pixel-assets.py`.

---

## Run Locally

Requires **Node.js 22.12+** (install dependencies once at the repository root):

```sh
git clone https://github.com/Waqar-743/Fidgetry.git
cd Fidgetry
npm ci
npm run build
npm run preview
```

Open **`http://127.0.0.1:4173/`** for the Fidgetry homepage and **`http://127.0.0.1:4173/templates.html`** for the full live gallery.

> **How the build works:** `npm run build` compiles the primary Fidgetry site into `dist/`, then builds all registered projects into `dist/projects/<slug>/`. On machines with limited disk space, set `FRAMEFOLIO_BUILD_CACHE` to a temporary directory on another drive; final output still goes to `dist/`.

---

## Maintaining the collection

Edit `projects/manifest.json` to change gallery copy, search terms, captions and project order. Use `homepage.featured` for the homepage order and give each selected project a `home` entry. The build generates the cards, counts, fallback directory, public catalog files and sitemap.

For a new project, create its workspace under `projects/<slug>`, use the package name `@framefolio/<slug>` and add its manifest entry. Update the lockfile, build and start the preview server. Set `PREVIEW_SLUGS` to the new slug and run `node scripts/capture-previews.mjs` in another terminal. Commit the three WebP sizes, rebuild and run `npm run check:output` with the same SITE_BASE used for the build.

## Verify & Test

```sh
npm run lint
npm run typecheck --workspace @framefolio/home
npm test
npx playwright install chromium
npm run test:e2e
```

Playwright end-to-end suites verify:
- Homepage & gallery separation, original SVG/GIF assets, Dot playground interactions, and collection filtering.
- Search (including the `"Mahr"` alias for MEHR), category filters, sorting, keyboard shortcuts (`/` and `Escape`), and browser history (`Back`/`Forward`).
- Complete desktop (`1440×900`) and mobile (`390×844`) preview geometry, live in-frame controls, single-scene lifecycle, reduced motion, theme persistence, and direct standalone routes for registered projects.
- Dedicated regression suites for **AKI** and **Grotto**, plus physics/game unit tests for the archived arcade source and viewer checks for **Kharpocho**.

### Regenerating Pixel Artwork & Preview Stills

- **Pixel SVGs & Dot GIF:** `python scripts/create-pixel-assets.py` (requires Pillow).
- **Project preview stills:** Build, run `npm run preview`, then run `node scripts/capture-previews.mjs` (supports `PREVIEW_ORIGIN`, `PREVIEW_OUTPUT`, and comma-separated `PREVIEW_SLUGS`).

---

## Hosting & Deployment

### Vercel (Primary Root Deployment)
Configured via repository-root `vercel.json` (`npm ci`, `npm run build`, output `dist/`). Leave `SITE_BASE` unset so the site serves cleanly at `/`.

### GitHub Pages (`/Fidgetry/`)
GitHub Actions (`.github/workflows/deploy.yml`) builds and verifies both `/` and `SITE_BASE=/Fidgetry/`, publishing `main` to GitHub Pages. Browser jobs share the checked build for their URL base. Run `npx playwright test -c playwright.heroes.config.mjs --grep "reduced motion"` to reproduce the living painting checks.

To test the GitHub Pages base path locally in PowerShell:

```powershell
$env:SITE_BASE='/Fidgetry/'
npm run build
npm run test:e2e -- --project=framefolio
npm run preview
```

Then open **`http://127.0.0.1:4173/Fidgetry/`**. Clear `$env:SITE_BASE` before building for Vercel.

---

## Provenance & Preserved Source

- `projects/manifest.json` records the exact snapshot SHAs and branch lineage behind Fidgetry and all registered projects.
- **RAAH**, **MEHR**, **SlowPlay**, **Offcut**, **Try the Look**, **TARROW**, and **Butterly** omit the injected return arrow to preserve their authored single-screen compositions (`showHomeLink: false`).
- **SlowPlay** publishes its original pixel-forest hero and atmosphere controls on the public route while keeping its historical *Island Drift* and *Rock Paper Scissors* game sources and unit tests preserved in the repository.
- Individual project READMEs, research notes, artwork attributions, and licenses remain alongside their code in `projects/<slug>/`.

---

*Built with curiosity, tiny squares, and way too much attention to how a button feels when you press it — by **Waqar Ahmed**.*
