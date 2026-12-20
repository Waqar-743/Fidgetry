// Windward: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Windward",
    icon: "wind"
  },
  nav: [
    "Coast",
    "Stays",
    "Tides"
  ],
  notes: [
    "Follow the headland to the lone tree. Turn up the wind and watch it cross the grass.",
    "Choose the cliff cottage for sea views or the orchard cabin for shelter from the wind.",
    "At low tide a strip of silver sand joins the headland to the rocks below."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1672,
    height: 941,
    focusX: 0.7,
    focusY: 0.55,
    portraitFocusX: 0.74,
    portraitHeight: 0.62
  },
  eyebrow: "The summer coast",
  title: "Wide air,|*salt light.*",
  lede: "One old tree, a slope of seed grass and the whole blue sea. Stay until the wind tells you the time.",
  cta: {
    label: "Watch the breeze",
    topic: 0
  },
  secondary: {
    label: "Coastal stays",
    topic: 1
  },
  toggles: [
    {
      key: "gulls",
      label: "Gulls",
      icon: "wind"
    }
  ],
  wind: 0.6,
  living: {
    zones: [
      {
        type: "foliage",
        rect: [
          0.34,
          0.22,
          0.98,
          0.64
        ],
        amp: 0.004,
        speed: 1,
        feather: 0.05
      },
      {
        type: "grass",
        rect: [
          0,
          0.82,
          1,
          1
        ],
        amp: 0.005
      },
      {
        type: "grass",
        rect: [
          0.55,
          0.66,
          1,
          0.83
        ],
        amp: 0.0035,
        feather: 0.03
      },
      {
        type: "water",
        rect: [
          0,
          0.72,
          0.68,
          0.87
        ],
        amp: 0.0008,
        speed: 0.9,
        feather: 0.02
      },
      {
        type: "billow",
        rect: [
          0.45,
          0.08,
          1,
          0.3
        ],
        amp: 0.002,
        speed: 0.4,
        feather: 0.06
      }
    ],
    sheen: [
      1,
      1,
      0.75,
      0.45
    ],
    sheenRange: [
      0.68,
      1
    ]
  },
  effects: [
    {
      kind: "particles",
      sprite: "dot",
      colors: [
        "#ffffff"
      ],
      count: 44,
      area: [
        0,
        0.73,
        0.38,
        0.86
      ],
      size: [
        0.4,
        0.9
      ],
      vel: [
        0,
        0
      ],
      sway: 0.002,
      twinkle: 1,
      blend: "lighter",
      pointer: null
    },
    {
      kind: "particles",
      sprite: "seed",
      colors: [
        "#ffffff",
        "#fff6cf"
      ],
      count: 22,
      area: [
        0,
        0.2,
        1,
        1
      ],
      size: [
        0.5,
        1
      ],
      vel: [
        0.06,
        -0.01
      ],
      sway: 0.012
    },
    {
      kind: "particles",
      sprite: "leaf",
      colors: [
        "#a8d64a",
        "#d9ee6a"
      ],
      count: 10,
      area: [
        0.3,
        0.25,
        1,
        1
      ],
      size: [
        0.5,
        0.9
      ],
      vel: [
        0.07,
        0.01
      ],
      sway: 0.02,
      spin: 2
    },
    {
      kind: "trail",
      sprite: "seed",
      colors: [
        "#ffffff"
      ],
      rate: 26,
      size: 0.8,
      gravity: -0.01
    }
  ],
  toggledEffects: [
    {
      kind: "birds",
      count: 6,
      color: "rgba(255,255,255,.9)",
      area: [
        0,
        0.1,
        1,
        0.45
      ],
      speed: 0.03,
      size: 1.3
    }
  ],
  seed: 864
}
