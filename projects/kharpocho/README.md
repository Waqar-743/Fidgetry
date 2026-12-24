# Kharpocho

Kharpocho stands on a rock above Skardu, where the Indus comes round the bend. This page lets you walk around it, fly over the valley, and pick the hour of the day.

The ground is real. The ridges, the river and the terraces come from the Copernicus elevation model, coloured by a Sentinel-2 satellite picture. The fort is an interpretation, built from photographs and the national heritage survey. [research.md](research.md) says which parts are known and which are guesses.

## Run it

From the repository root:

```sh
npm install
npm run dev --workspace @framefolio/kharpocho
```

`npm run build --workspace @framefolio/kharpocho` writes the static page to `dist/`.

## Getting around

| Control | What it does |
| --- | --- |
| Drag, or one finger | Turn around the fort |
| Wheel, or pinch | Move closer or further away |
| Fort, Gate, River, Ridge | Go to a viewpoint |
| Time slider | Move the sun from before dawn to night |
| Fly the valley | A 44-second flight that ends at the walls |
| Free flight | Drag to look. W, A, S, D to move, Q and E for down and up, Shift for faster. Touch screens get buttons. |

The page picks a lighter version on small previews, on data saver and on devices with little memory. `?quality=low` or `?quality=high` chooses for you. With reduced motion switched on, nothing moves unless you move it.

## How it is made

| File | Part |
| --- | --- |
| `src/land.js` | Ground, in two rings: 5.4 km around the fort in detail, 42 km out to the peaks |
| `src/light.js` | Sun, sky and haze for any hour, shared by every shader |
| `src/fort.js` | Walls, towers, gate, mosque and rooms, set on the real ground |
| `src/valley.js` | Trees, houses and the river |
| `src/sky.js` | Sky, clouds, stars and moon |
| `src/free-explore.js` | Free flight |
| `src/main.js` | Camera, viewpoints and controls |
| `public/land/` | Height, colour, baked light and surface masks |

Morning light, evening light and soft shadow are worked out ahead of time for the whole valley and stored as pictures. That is why the long mountain shadows cost almost nothing to draw.

`npm run check:viewer --workspace @framefolio/kharpocho` tests the controls and free flight.

## Credits

Contains modified Copernicus Sentinel data 2025. Elevation © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under Copernicus by the European Union and ESA; all rights reserved. Photographs by Hannan Balti (CC BY-SA 4.0) and MBurch (CC0). Rock detail from Poly Haven (CC0). Full terms are in [LICENSE.md](LICENSE.md).
