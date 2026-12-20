// Cascade: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Cascade",
    icon: "moon"
  },
  nav: [
    "Routes",
    "Falls",
    "Rentals"
  ],
  notes: [
    "Take the forest road past the bend in the river and park by the overlook.",
    "Look just beyond the scooter. Three ribbons of water meet in the moonlit pool.",
    "Sample rental includes a helmet and a two-hour ride along the forest road. No rental is created."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.8,
    focusY: 0.55,
    portraitFocusX: 0.8,
    portraitHeight: 0.6
  },
  eyebrow: "Moonlit falls · Route 12",
  title: "Ride until|*the water sings.*",
  lede: "Park the scooter by the pool where moonlight pours over the falls. Fireflies keep time with the spray.",
  cta: {
    label: "Find the falls",
    topic: 1
  },
  secondary: {
    label: "Scooter rental",
    topic: 2
  },
  slider: {
    label: "Flow",
    icon: "mist"
  },
  toggles: [
    {
      key: "fireflies",
      label: "Fireflies",
      icon: "sun",
      on: true
    }
  ],
  wind: 0.55,
  living: {
    zones: [
      {
        type: "fall",
        rect: [
          0.565,
          0.26,
          0.635,
          0.68
        ],
        amp: 0.0012,
        speed: 1,
        feather: 0.015
      },
      {
        type: "fall",
        rect: [
          0.67,
          0.21,
          0.84,
          0.68
        ],
        amp: 0.0012,
        speed: 1,
        feather: 0.015
      },
      {
        type: "water",
        rect: [
          0.24,
          0.66,
          0.86,
          1
        ],
        amp: 0.0013,
        speed: 0.9,
        feather: 0.03
      },
      {
        type: "foliage",
        rect: [
          0.84,
          0,
          1,
          0.52
        ],
        amp: 0.003,
        speed: 0.8,
        feather: 0.04
      },
      {
        type: "foliage",
        rect: [
          0,
          0.3,
          0.16,
          1
        ],
        amp: 0.003,
        speed: 0.7,
        feather: 0.04
      },
      {
        type: "billow",
        rect: [
          0.55,
          0.6,
          0.88,
          0.72
        ],
        amp: 0.0025,
        speed: 1.2,
        feather: 0.03
      }
    ],
    glow: [
      0.6,
      0.08,
      0.1,
      0.4
    ],
    glowColor: [
      0.7,
      0.9,
      1
    ]
  },
  effects: [
    {
      kind: "particles",
      sprite: "glow",
      colors: [
        "#e8ffff"
      ],
      count: 30,
      area: [
        0.55,
        0.55,
        0.88,
        0.75
      ],
      size: [
        0.5,
        1.1
      ],
      vel: [
        0,
        -0.03
      ],
      sway: 0.01,
      twinkle: 0.5
    },
    {
      kind: "ripples",
      area: [
        0.24,
        0.7,
        0.86,
        1
      ],
      color: "rgba(170,250,255,.6)"
    },
    {
      kind: "trail",
      sprite: "glow",
      colors: [
        "#c8ffbf",
        "#9ff7ff"
      ],
      rate: 26,
      size: 0.7,
      gravity: -0.01
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "glow",
      colors: [
        "#dfff8a",
        "#b8ff9a"
      ],
      count: 36,
      area: [
        0.05,
        0.3,
        1,
        0.95
      ],
      size: [
        0.4,
        0.8
      ],
      vel: [
        0.004,
        -0.004
      ],
      sway: 0.02,
      twinkle: 0.9,
      pointer: "attract"
    }
  ],
  seed: 708
}
