# Living hero kit

The shared engine behind the painted Fidgetry heroes (Harvest Rail, Cedar Gate, Pine Tide, Cloudspire and the rest). Each hero project keeps only its own config, theme, art and fonts, and imports the rest from here.

| File | Role |
| --- | --- |
| `Hero.jsx` | Page shell: bar, headline copy, controls. The title rises in word by word. |
| `hero.css` | Shared layout, read through custom properties (`--display`, `--accent`, `--halo`, `--title-size` …). |
| `scene.js` | Lays the painting out, runs the frame loop, pointer parallax and `window.__heroScene`. |
| `painting.js` | WebGL "living painting". Builds a fragment shader for the hero's motion zones. |
| `effects.js` | 2D layer: particles (leaves, petals, snow, embers, fireflies, ink), birds, lamps, stars, rays, water rings, speed lines and the cursor trail. |
| `kit.js` | Helpers: frame loop, smoothed pointer, art fitting, sprites, seeded random. |
| `icons.jsx` | Inline SVG icon set. |

## A hero project

```
src/main.jsx    renders <Hero config={config} />, imports hero.css then theme.css
src/config.js   copy, controls, motion zones and effects
src/theme.css   @font-face rules and the theme's custom properties
public/art/view.webp, public/fonts/*
```

Zone and effect rectangles are `[x0, y0, x1, y1]` in painting coordinates (0 to 1 across the artwork), so motion stays pinned to the painting at any screen size.

Zone types: `grass`, `water`, `fall`, `billow`, `foliage`, `dapple`. A `canopy` ellipse with a `pivot` rocks a whole shape, such as Thermal's eagle. `glow` adds a breathing light.

Effects listed under `toggledEffects` show only while the hero's toggle is on.

## Performance

- The painting never renders more pixels than the artwork holds.
- It drops resolution when frames run slow.
- The loop sleeps while the hero is paused, hidden or scrolled away.
- Reduced motion starts the scene paused.
- `?preview=1` caps quality for gallery thumbnails.
