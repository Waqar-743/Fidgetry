// Ember Ridge: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Ember Ridge",
    icon: "sun"
  },
  nav: [
    "Ridge",
    "Watch",
    "Logbook"
  ],
  notes: [
    "Climb the switchbacks from the grasslands to the lookout on the red skyline.",
    "The evening watch starts as the sun reaches the tower roof. Look for sparks in the grass.",
    "18:10 North wind. 18:35 A red sun behind the tower. 19:00 The valley fades from view."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.8,
    focusY: 0.55,
    portraitFocusX: 0.82,
    portraitHeight: 0.6
  },
  eyebrow: "Watchtower No. 9 · Autumn",
  title: "Hold the|*last light.*",
  lede: "Silver grass bends toward the red hills while the sun burns down behind the tower. One more hour of watch before night.",
  cta: {
    label: "Climb the ridge",
    topic: 0
  },
  secondary: {
    label: "Watch log",
    topic: 2
  },
  toggles: [
    {
      key: "embers",
      label: "Embers",
      icon: "sun"
    }
  ],
  wind: 0.6,
  living: {
    zones: [
      {
        type: "foliage",
        rect: [
          0.55,
          0.62,
          1,
          1
        ],
        amp: 0.0065,
        speed: 1.1,
        feather: 0.04
      },
      {
        type: "billow",
        rect: [
          0.4,
          0.1,
          1,
          0.4
        ],
        amp: 0.001,
        speed: 0.3,
        feather: 0.08
      }
    ],
    glow: [
      0.73,
      0.47,
      0.17,
      0.32
    ],
    glowColor: [
      1,
      0.45,
      0.2
    ],
    sheen: [
      1,
      0.9,
      0.7,
      0.4
    ],
    sheenRange: [
      0.62,
      1
    ]
  },
  effects: [
    {
      kind: "birds",
      count: 4,
      color: "rgba(40,10,6,.85)",
      area: [
        0.55,
        0.3,
        0.95,
        0.48
      ],
      speed: 0.016
    },
    {
      kind: "particles",
      sprite: "seed",
      colors: [
        "#fff3dc"
      ],
      count: 20,
      area: [
        0.4,
        0.4,
        1,
        1
      ],
      size: [
        0.5,
        1
      ],
      vel: [
        -0.04,
        -0.01
      ],
      sway: 0.012
    },
    {
      kind: "trail",
      sprite: "ember",
      colors: [
        "#d8461f",
        "#ff8a3a"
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
        "#ff5a1f",
        "#ffb04a"
      ],
      count: 55,
      area: [
        0.4,
        0.2,
        1,
        1.05
      ],
      size: [
        0.4,
        0.9
      ],
      vel: [
        -0.01,
        -0.05
      ],
      sway: 0.01,
      twinkle: 0.7
    }
  ],
  seed: 1091
}
