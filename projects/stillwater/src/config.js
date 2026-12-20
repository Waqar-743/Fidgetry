// Stillwater: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Stillwater",
    icon: "moon"
  },
  nav: [
    "Lookouts",
    "Benches",
    "Stories"
  ],
  notes: [
    "The western lookout faces the lake. The upper trail opens onto the whole valley.",
    "The bench beneath the old tree has the best view of the first evening star.",
    "Someone left a wish carved into the bench. Every night a new light appears across the lake."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.72,
    focusY: 0.55,
    portraitFocusX: 0.74,
    portraitHeight: 0.62
  },
  eyebrow: "An evening bench · 21:07",
  title: "Sit with|*the evening.*",
  lede: "Under the old tree, a bench looks out on the river valley. The light fades violet and nobody needs to say a thing.",
  cta: {
    label: "Take a seat",
    topic: 1
  },
  secondary: {
    label: "Find a lookout",
    topic: 0
  },
  toggles: [
    {
      key: "wish",
      label: "Wish",
      icon: "moon"
    }
  ],
  wind: 0.4,
  living: {
    zones: [
      {
        type: "foliage",
        rect: [
          0.2,
          0,
          0.84,
          0.46
        ],
        amp: 0.003,
        speed: 0.7,
        feather: 0.06
      },
      {
        type: "grass",
        rect: [
          0.3,
          0.86,
          1,
          1
        ],
        amp: 0.004
      },
      {
        type: "billow",
        rect: [
          0,
          0.62,
          0.6,
          0.86
        ],
        amp: 0.0016,
        speed: 0.3,
        feather: 0.06
      }
    ],
    glow: [
      0.72,
      0.35,
      0.07,
      0.4
    ],
    glowColor: [
      0.9,
      0.85,
      1
    ],
    vignette: 0.2
  },
  effects: [
    {
      kind: "stars",
      area: [
        0,
        0,
        0.8,
        0.55
      ],
      count: 60,
      color: "#ffffff",
      shooting: 0.06
    },
    {
      kind: "particles",
      sprite: "glow",
      colors: [
        "#fff2a8",
        "#d6ff9a"
      ],
      count: 22,
      area: [
        0.25,
        0.6,
        1,
        1
      ],
      size: [
        0.4,
        0.8
      ],
      vel: [
        0.003,
        -0.004
      ],
      sway: 0.02,
      twinkle: 0.9,
      pointer: "attract"
    },
    {
      kind: "trail",
      sprite: "spark",
      colors: [
        "#fff2c8",
        "#f7c6ff"
      ],
      rate: 26,
      size: 0.6,
      gravity: 0.01
    }
  ],
  toggledEffects: [
    {
      kind: "stars",
      area: [
        0,
        0,
        1,
        0.5
      ],
      count: 0,
      color: "#fff6d8",
      shooting: 1.2
    }
  ],
  seed: 1099
}
