// Cinnabar: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Cinnabar",
    icon: "mist"
  },
  nav: [
    "Valley",
    "Field notes",
    "Prints"
  ],
  notes: [
    "Enter through the narrow red cliffs and follow the river to the open basin.",
    "The lower slopes lose their colour first. Look for the last thread of light along the river.",
    "The valley study pairs a vermilion wash with a thin silver river. View the scene without the lettering to see the full composition."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.75,
    focusY: 0.55,
    portraitFocusX: 0.78,
    portraitHeight: 0.62
  },
  eyebrow: "Fig. 03 · The crimson valley",
  title: "Dusk settles|*slowly.*",
  lede: "A silver river threads the red basin as the sun sinks behind the ridge. Old pines keep watch from the cliff.",
  cta: {
    label: "Enter the basin",
    topic: 0
  },
  secondary: {
    label: "View the print",
    topic: 2
  },
  toggles: [
    {
      key: "embers",
      label: "Embers",
      icon: "sun"
    }
  ],
  wind: 0.45,
  living: {
    zones: [
      {
        type: "water",
        rect: [
          0.45,
          0.68,
          0.88,
          1
        ],
        amp: 0.0012,
        speed: 0.8,
        feather: 0.03
      },
      {
        type: "billow",
        rect: [
          0,
          0.52,
          0.62,
          0.86
        ],
        amp: 0.0022,
        speed: 0.4,
        feather: 0.07
      },
      {
        type: "foliage",
        rect: [
          0.53,
          0.05,
          1,
          0.36
        ],
        amp: 0.003,
        speed: 0.8,
        feather: 0.05
      }
    ],
    glow: [
      0.72,
      0.49,
      0.12,
      0.5
    ],
    glowColor: [
      1,
      0.55,
      0.3
    ],
    vignette: 0.25
  },
  effects: [
    {
      kind: "particles",
      sprite: "glow",
      colors: [
        "#ffb08a"
      ],
      count: 26,
      area: [
        0,
        0.45,
        1,
        0.95
      ],
      size: [
        0.6,
        1.2
      ],
      vel: [
        0.008,
        -0.003
      ],
      sway: 0.005,
      twinkle: 0.5
    },
    {
      kind: "birds",
      count: 3,
      color: "rgba(30,4,6,.85)",
      area: [
        0.5,
        0.3,
        0.95,
        0.45
      ],
      speed: 0.016
    },
    {
      kind: "trail",
      sprite: "ember",
      colors: [
        "#ffb08a",
        "#ffd9b0"
      ],
      rate: 30,
      size: 0.9,
      gravity: -0.03
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "ember",
      colors: [
        "#ff8a4a",
        "#ffd27a"
      ],
      count: 60,
      area: [
        0.2,
        0.2,
        1,
        1.05
      ],
      size: [
        0.4,
        0.9
      ],
      vel: [
        0.01,
        -0.05
      ],
      sway: 0.01,
      twinkle: 0.7
    }
  ],
  seed: 830
}
