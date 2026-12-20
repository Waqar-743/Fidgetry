// Snowline: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Snowline",
    icon: "moon"
  },
  nav: [
    "Timetable",
    "Stations",
    "Lost & found"
  ],
  notes: [
    "Evening local at 19:12. Mountain express at 20:40. Last train at 22:05.",
    "The winter line runs from Timber Street through Pine Crossing to Snowline Station.",
    "A blue mitten and a folded umbrella are waiting at the station counter in this winter story."
  ],
  layout: "top",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.75,
    focusY: 0.6,
    portraitFocusX: 0.78,
    portraitHeight: 0.6
  },
  eyebrow: "Last train · 23:48",
  title: "Quiet|*after snow.*",
  lede: "The platform lamp hums, the vending machine glows and the rails disappear under fresh snow. The last train is late, and that is fine.",
  cta: {
    label: "Wait for the train",
    topic: 0
  },
  secondary: {
    label: "Night timetable",
    topic: 0
  },
  slider: {
    label: "Snowfall",
    icon: "mist"
  },
  toggles: [
    {
      key: "blizzard",
      label: "Blizzard",
      icon: "wind"
    }
  ],
  wind: 0.45,
  living: {
    zones: [
      {
        type: "foliage",
        rect: [
          0.5,
          0,
          0.86,
          0.26
        ],
        amp: 0.0018,
        speed: 0.6,
        feather: 0.04
      },
      {
        type: "billow",
        rect: [
          0,
          0.55,
          0.5,
          0.7
        ],
        amp: 0.0012,
        speed: 0.3,
        feather: 0.05
      }
    ],
    glow: [
      0.94,
      0.19,
      0.08,
      0.4
    ],
    glowColor: [
      1,
      0.85,
      0.55
    ],
    vignette: 0.25
  },
  effects: [
    {
      kind: "particles",
      sprite: "flake",
      colors: [
        "#ffffff",
        "#dfe8ff"
      ],
      count: 110,
      area: [
        0,
        -0.05,
        1,
        1.05
      ],
      size: [
        0.3,
        1.1
      ],
      vel: [
        0.01,
        0.05
      ],
      sway: 0.012,
      spin: 0,
      pointer: "repel",
      blend: "source-over"
    },
    {
      kind: "lights",
      points: [
        [
          0.94,
          0.185,
          1.6
        ],
        [
          0.76,
          0.47,
          1.2
        ],
        [
          0.6,
          0.62,
          0.5
        ],
        [
          0.84,
          0.58,
          1.4
        ]
      ],
      color: "#ffd59a",
      flicker: 0.2
    },
    {
      kind: "trail",
      sprite: "flake",
      colors: [
        "#ffffff"
      ],
      rate: 30,
      size: 0.8,
      gravity: 0.03
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "flake",
      colors: [
        "#ffffff"
      ],
      count: 160,
      area: [
        0,
        -0.05,
        1,
        1.05
      ],
      size: [
        0.3,
        0.9
      ],
      vel: [
        0.16,
        0.09
      ],
      sway: 0.02,
      spin: 0,
      blend: "source-over"
    }
  ],
  seed: 879
}
