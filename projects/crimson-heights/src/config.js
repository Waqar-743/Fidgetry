// Crimson Heights: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Crimson Heights",
    icon: "sun"
  },
  nav: [
    "Fort",
    "History",
    "Tickets"
  ],
  notes: [
    "Walk through the sandstone gate to the terrace above the clouds.",
    "In this imagined citadel, the watchtowers once passed messages along the ridge using mirrors.",
    "Sample visiting hours are 09:00 to 18:00, with last entry at 17:15. No tickets are sold."
  ],
  layout: "top",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.78,
    focusY: 0.5,
    portraitFocusX: 0.8,
    portraitHeight: 0.62
  },
  eyebrow: "The fort above the clouds",
  title: "Built for|*the last light.*",
  lede: "Sandstone walls glow against a burning sky while the clouds roll in below the battlements. Arrive by sunset.",
  cta: {
    label: "Visit the fort",
    topic: 0
  },
  secondary: {
    label: "Opening hours",
    topic: 2
  },
  slider: {
    label: "Clouds",
    icon: "mist"
  },
  toggles: [
    {
      key: "birds",
      label: "Birds",
      icon: "wind",
      on: true
    }
  ],
  wind: 0.5,
  living: {
    zones: [
      {
        type: "billow",
        rect: [
          0,
          0.62,
          1,
          1
        ],
        amp: 0.0034,
        speed: 0.4,
        feather: 0.06
      },
      {
        type: "billow",
        rect: [
          0,
          0,
          0.6,
          0.32
        ],
        amp: 0.0012,
        speed: 0.25,
        feather: 0.08
      },
      {
        type: "foliage",
        rect: [
          0.62,
          0.5,
          0.95,
          0.72
        ],
        amp: 0.0015,
        speed: 0.8,
        feather: 0.03
      }
    ],
    glow: [
      0.42,
      0.56,
      0.12,
      0.5
    ],
    glowColor: [
      1,
      0.85,
      0.5
    ],
    sheen: [
      1,
      0.7,
      0.5,
      0.35
    ],
    sheenRange: [
      0.65,
      1
    ]
  },
  effects: [
    {
      kind: "rays",
      origin: [
        0.42,
        0.56
      ],
      angle: -1.57,
      spread: 2.8,
      count: 10,
      color: "rgba(255,220,150,.08)",
      length: 0.8
    },
    {
      kind: "particles",
      sprite: "glow",
      colors: [
        "#ffe0a0"
      ],
      count: 20,
      area: [
        0.2,
        0.4,
        0.8,
        0.75
      ],
      size: [
        0.5,
        1
      ],
      vel: [
        0.004,
        -0.008
      ],
      sway: 0.006,
      twinkle: 0.6
    },
    {
      kind: "trail",
      sprite: "spark",
      colors: [
        "#fff1c8",
        "#ffd27a"
      ],
      rate: 26,
      size: 0.7,
      gravity: 0
    }
  ],
  toggledEffects: [
    {
      kind: "birds",
      count: 6,
      color: "rgba(60,10,6,.8)",
      area: [
        0.1,
        0.25,
        0.75,
        0.5
      ],
      speed: 0.02
    }
  ],
  seed: 1556
}
