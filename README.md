<p align="center">
  <a href="https://slow-play-xi.vercel.app/">
    <img src="apps/framefolio/site/assets/pixel/fidgetry-mark.svg" width="112" height="112" alt="Fidgetry home">
  </a>
</p>

<h1 align="center">Fidgetry</h1>

<p align="center">
  <strong>Websites you can fidget with.</strong><br>
  Explore animated hero sections, interactive website templates and 3D scenes.<br>
  Change the wind, spin a cookie tin or fly over a mountain fort.
</p>

<p align="center">
  <a href="https://slow-play-xi.vercel.app/templates.html"><strong>Browse the gallery</strong></a>
  &nbsp;&middot;&nbsp; <a href="https://slow-play-xi.vercel.app/">Meet Dot</a>
  &nbsp;&middot;&nbsp; <a href="https://waqar-743.github.io/Fidgetry/">GitHub Pages</a>
</p>

<p align="center">
  <a href="https://slow-play-xi.vercel.app/projects/harvest-rail/">
    <img src="apps/framefolio/site/assets/previews/harvest-rail-768.webp" width="768" alt="Harvest Rail, a red train crossing golden fields below a snow-capped mountain">
  </a><br>
  <em>Wait for the train in Harvest Rail. Watch the grain as it passes.</em>
</p>

[Story](#it-started-with-a-forest) &middot; [Gallery tour](#explore-the-gallery) &middot; [Local setup](#run-it-locally) &middot; [Add a project](#maintaining-the-collection) &middot; [Testing](#check-a-change) &middot; [Deployment](#publishing) &middot; [Credits](#credits-and-origins)

## It started with a forest

One of the first places in Fidgetry was a little pixel forest called [SlowPlay](https://slow-play-xi.vercel.app/projects/arcade/). You could change the atmosphere and watch the same trees take on a different mood. That small interaction became a question worth asking again. What would someone want to reach out and touch here?

On the hillside in [AKI](https://slow-play-xi.vercel.app/projects/aki/), turn up the wind and follow the leaves. In [Grotto](https://slow-play-xi.vercel.app/projects/grotto/), put on headphones and mix the sounds of the cave. In [Butterly](https://slow-play-xi.vercel.app/projects/butterly/), give a butter-cookie tin a spin.

Newer scenes move like film. In [Voltcat](https://slow-play-xi.vercel.app/projects/voltcat/), a lightning-blue leopard walks through the rain and catches you sneaking past. In [Windowseat](https://slow-play-xi.vercel.app/projects/windowseat/), you set the speed of a night train. Hold the pedal in [Redline](https://slow-play-xi.vercel.app/projects/redline/), but warn the neighbours first.

Those experiments grew into a collection of illustrated scenes, storefronts and 3D spaces. They share a front door. On the [homepage](https://slow-play-xi.vercel.app/), drag Dot across the playground, click to jump, then change the light.

## Explore the gallery

1. Open the [gallery](https://slow-play-xi.vercel.app/templates.html). Start with the posters. You can browse them without loading a series of interactive scenes.
2. Press `/` and search for **Pine Tide**. Choose **Play** to watch the pines move above the sea. Switch between **Desktop** and **Mobile** to see how the composition changes.
3. Clear the search and pick **Shops & fashion**. Choose **Heroes** to narrow the seven designs to three, then enlarge a scene. Use the arrow keys to move through those three designs. Press `Esc` to return to your card.
4. For a different sense of scale, open [Kharpocho Fort](https://slow-play-xi.vercel.app/projects/kharpocho/) and press **Fly the valley**. The ground is real elevation and satellite data, and the slider moves the sun.

Only one gallery preview runs at a time. Embedded 3D previews start at low quality. The gallery respects reduced motion and lets you choose when to play.

### Try one page from each category

Each link opens a scene directly. For a quick tour, start with the moon and finish by slicing water.

| Category | Scene | Try this |
| --- | --- | --- |
| Games & stories | [Moonfall](https://slow-play-xi.vercel.app/projects/moonfall/) | Drag the moon down behind the mountain. |
| Software & security | [Voltcat](https://slow-play-xi.vercel.app/projects/voltcat/) | Move the cursor slowly past the leopard. |
| Shops & fashion | [Badair](https://slow-play-xi.vercel.app/projects/badair/) | Change the coat, then turn up the wind. |
| Cars & road trips | [Redline](https://slow-play-xi.vercel.app/projects/redline/) | Pick a paint colour and hold the pedal down. |
| 3D design | [Butterly](https://slow-play-xi.vercel.app/projects/butterly/) | Drag the cookie tin to spin it. |
| Health & sport | [Holdfast](https://slow-play-xi.vercel.app/projects/holdfast/) | Tap a letter to give the climber her next handhold. |
| Finance | [Rampart](https://slow-play-xi.vercel.app/projects/rampart/) | Light the fortress one window at a time. |
| Travel & stays | [Windowseat](https://slow-play-xi.vercel.app/projects/windowseat/) | Slow the train down to watch the horses. |
| Nature & outdoors | [Skardu](https://slow-play-xi.vercel.app/projects/skardu/) | Change the light over the peaks. |
| Food & drink | [Kiri](https://slow-play-xi.vercel.app/projects/kiri/) | Drag across the water and watch the slice counter. |

## Run it locally

Use Node.js 22.12 or newer and npm from the repository root.

```sh
npm ci
npm run dev
```

Open [the homepage](http://127.0.0.1:4173/) or [the gallery](http://127.0.0.1:4173/templates.html). The dev command builds the static site and starts a preview server. Rebuild after editing. To serve an existing build, run `npm run preview`.

## Maintaining the collection

The [project manifest](projects/manifest.json) sets the gallery order, search terms, captions and featured projects. The [homepage and gallery](apps/framefolio/site/) use that data at build time. Each [project](projects/) owns its source, assets and build command.

1. Create `projects/<slug>` with package name `@framefolio/<slug>` and a build script. Register it in the manifest, set its `collection` to one of the ids listed there, and update the lockfile with `npm install`.
2. To feature it, add its slug to `homepage.featured` and supply the project's `home` fields. The [card template](apps/framefolio/scripts/card.html) controls the markup.
3. Build and serve the site with `npm run dev`. In another terminal, install Chromium with `npx playwright install chromium`. Set `PREVIEW_SLUGS` to the slug and run `node scripts/capture-previews.mjs`.
4. Commit the three WebP sizes under [previews](apps/framefolio/site/assets/previews/). Run `npm run build` and `npm run check:output` to validate the generated routes, posters and sitemap.

The build writes `collection.json`, `projects.js` and the static directory to the output. Make catalog edits in the manifest so they survive the next build. The [pixel artwork script](scripts/create-pixel-assets.py) is separate from preview capture.

## Check a change

Stop the preview server before testing a different build. Run these commands after installing dependencies.

```sh
npm run lint
npm run typecheck --workspace @framefolio/home
npm test
npm run build
npm run check:output
npx playwright install chromium
npm run test:e2e
npx playwright test -c playwright.heroes.config.mjs --grep "reduced motion"
```

The [accessibility checks](tests/accessibility.spec.mjs) scan the homepage and gallery at phone, tablet and desktop widths. The [transfer checks](tests/budgets.spec.mjs) use a fresh Chromium phone session. They measure completed first-party requests against budgets of 1 MB for the initial gallery and 3 MB for the lightweight fort preview. These lab checks complement hands-on testing with a keyboard, screen reader and physical devices.

## Publishing

[Vercel](vercel.json) serves `dist/` at `/`. [GitHub Actions](.github/workflows/deploy.yml) builds both URL layouts, shares each build across browser jobs and publishes GitHub Pages from `main` after verification.

To reproduce the Pages layout locally in PowerShell, use the same base for the build and tests.

```powershell
$env:SITE_BASE = '/Fidgetry/'
npm run build
npm run check:output
npm run test:e2e -- --project=framefolio
Remove-Item Env:SITE_BASE
```

Run `npm run build` again to restore the root layout.

## Credits and origins

Created by [Waqar Ahmed](https://github.com/Waqar-743).

The [original Framefolio notes](apps/framefolio/README.original.md) and [manifest](projects/manifest.json) preserve the collection's history. SlowPlay still lives under [arcade](projects/arcade/), alongside the earlier game sources and tests. Check individual project folders for artwork credits, research notes and licenses.
