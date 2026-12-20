// Cloud Pasture: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Cloud Pasture",
    icon: "sun"
  },
  nav: [
    "Valley",
    "Viaduct",
    "Stays"
  ],
  notes: [
    "Walk from the poplar lane to the meadow beneath the stone arches.",
    "The old viaduct carries the valley line above the pasture. Count the arches between the trees.",
    "Choose the farmhouse by the poplars or a loft overlooking the meadow. These are sample stays."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1600,
    height: 900,
    focusX: 0.75,
    focusY: 0.55,
    portraitFocusX: 0.76,
    portraitHeight: 0.62
  },
  eyebrow: "Valley line · Summer",
  title: "Summer|*on the slope.*",
  lede: "Poplars sway beside the old stone viaduct, clouds pile high over the valley and the meadow hums in the heat.",
  cta: {
    label: "Walk the valley",
    topic: 0
  },
  secondary: {
    label: "Farm stays",
    topic: 2
  },
  toggles: [
    {
      key: "butterflies",
      label: "Butterflies",
      icon: "leaf",
      on: true
    }
  ],
  wind: 0.55,
  living: {
    zones: [
      {
        type: "foliage",
        rect: [
          0.48,
          0.25,
          0.63,
          0.83
        ],
        amp: 0.004,
        speed: 1,
        feather: 0.03
      },
      {
        type: "foliage",
        rect: [
          0.92,
          0.04,
          1,
          0.56
        ],
        amp: 0.004,
        speed: 1,
        feather: 0.03
      },
      {
        type: "grass",
        rect: [
          0.3,
          0.7,
          1,
          1
        ],
        amp: 0.0045
      },
      {
        type: "billow",
        rect: [
          0.34,
          0,
          0.96,
          0.5
        ],
        amp: 0.0018,
        speed: 0.3,
        feather: 0.06
      }
    ],
    sheen: [
      1,
      0.95,
      0.6,
      0.45
    ],
    sheenRange: [
      0.66,
      1
    ],
    shadow: [
      0.55,
      1,
      0.14
    ]
  },
  effects: [
    {
      kind: "particles",
      sprite: "seed",
      colors: [
        "#ffffff"
      ],
      count: 18,
      area: [
        0.1,
        0.2,
        1,
        1
      ],
      size: [
        0.5,
        1
      ],
      vel: [
        0.04,
        -0.01
      ],
      sway: 0.012
    },
    {
      kind: "birds",
      count: 4,
      color: "rgba(20,50,60,.75)",
      area: [
        0.05,
        0.08,
        0.6,
        0.35
      ],
      speed: 0.02
    },
    {
      kind: "trail",
      sprite: "petal",
      colors: [
        "#fff6a8",
        "#ffffff"
      ],
      rate: 24,
      size: 0.8,
      gravity: 0.02
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "butterfly",
      colors: [
        "#ffe066",
        "#ffffff",
        "#ffa94d"
      ],
      count: 9,
      area: [
        0.35,
        0.55,
        1,
        1
      ],
      size: [
        0.6,
        0.9
      ],
      vel: [
        0.01,
        -0.005
      ],
      sway: 0.03,
      spin: 0,
      pointer: "repel"
    }
  ],
  seed: 1352
}
