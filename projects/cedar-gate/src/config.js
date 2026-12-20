// Cedar Gate: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Cedar Gate",
    icon: "leaf"
  },
  nav: [
    "Trails",
    "Shrines",
    "Visit"
  ],
  notes: [
    "Follow the stone path through the first gate. At the fork, take the cedar steps for the upper shrine.",
    "The lower shrine sits by the mossy lanterns. The upper one looks out over the cedar canopy.",
    "Try the walk at dusk. Switch on Lanterns to light the path."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1672,
    height: 941,
    focusX: 0.7,
    focusY: 0.5,
    portraitFocusX: 0.78,
    portraitHeight: 0.62
  },
  eyebrow: "A forest walk · 06:10",
  title: "Into the|*stillness.*",
  lede: "A thousand moss-soft steps climb through old cedar to the gate. Morning light finds the path before you do.",
  cta: {
    label: "Begin the walk",
    topic: 0
  },
  secondary: {
    label: "Trail map",
    topic: 0
  },
  slider: {
    label: "Breeze",
    icon: "wind"
  },
  toggles: [
    {
      key: "lanterns",
      label: "Lanterns",
      icon: "sun"
    }
  ],
  wind: 0.45,
  living: {
    zones: [
      {
        type: "foliage",
        rect: [
          0.42,
          0,
          1,
          0.46
        ],
        amp: 0.0035,
        speed: 0.9,
        feather: 0.06
      },
      {
        type: "foliage",
        rect: [
          0,
          0.6,
          0.48,
          1
        ],
        amp: 0.0045,
        speed: 0.8,
        feather: 0.05
      },
      {
        type: "foliage",
        rect: [
          0,
          0.1,
          0.34,
          0.55
        ],
        amp: 0.002,
        speed: 0.7,
        feather: 0.06
      }
    ],
    glow: [
      0.8,
      0.12,
      0.28,
      0.32
    ],
    glowColor: [
      0.85,
      1,
      0.6
    ],
    vignette: 0.25
  },
  effects: [
    {
      kind: "rays",
      origin: [
        0.86,
        -0.05
      ],
      angle: 2.25,
      spread: 0.55,
      count: 6,
      color: "rgba(230,255,170,.13)",
      length: 1.25
    },
    {
      kind: "particles",
      sprite: "leaf",
      colors: [
        "#9fd35a",
        "#c6e86a",
        "#e4c25a"
      ],
      count: 22,
      area: [
        0.25,
        -0.05,
        1,
        1
      ],
      size: [
        0.6,
        1.1
      ],
      vel: [
        -0.012,
        0.03
      ],
      sway: 0.02,
      spin: 1.4
    },
    {
      kind: "particles",
      sprite: "dot",
      colors: [
        "#f4ffc8"
      ],
      count: 40,
      area: [
        0.45,
        0.15,
        0.98,
        0.85
      ],
      size: [
        0.5,
        1
      ],
      vel: [
        0.002,
        -0.004
      ],
      sway: 0.006,
      twinkle: 0.8,
      blend: "lighter"
    },
    {
      kind: "trail",
      sprite: "dot",
      colors: [
        "#efffb0"
      ],
      rate: 30,
      size: 0.9,
      gravity: -0.02
    }
  ],
  toggledEffects: [
    {
      kind: "lights",
      points: [
        [
          0.607,
          0.535,
          1.2
        ],
        [
          0.935,
          0.49,
          1.5
        ],
        [
          0.734,
          0.525,
          0.8
        ],
        [
          0.775,
          0.52,
          0.6
        ],
        [
          0.866,
          0.5,
          0.6
        ]
      ],
      color: "#ffc46b",
      flicker: 0.3
    }
  ],
  seed: 973
}
