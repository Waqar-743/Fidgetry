// Goldrift: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Goldrift",
    icon: "sun"
  },
  nav: [
    "Sunrises",
    "Ridges",
    "Stories"
  ],
  notes: [
    "First light at 05:42. The high ridge turns gold at 05:55 and the valley follows at 06:10.",
    "The eastern spur catches the first light. The western rim stays blue until the cloud lifts.",
    "We reached the ridge before dawn. By breakfast the clouds had swallowed the path behind us."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1672,
    height: 941,
    focusX: 0.72,
    focusY: 0.6,
    portraitFocusX: 0.74,
    portraitHeight: 0.64
  },
  eyebrow: "Dawn · 05:42",
  title: "Where the horizon|*catches fire.*",
  lede: "Climb above the cloud sea before first light and wait. For four quiet minutes, every ridge turns to gold.",
  cta: {
    label: "Take in the view",
    topic: 0
  },
  secondary: {
    label: "Sunrise times",
    topic: 0
  },
  toggles: [
    {
      key: "flare",
      label: "Flare",
      icon: "sun"
    }
  ],
  wind: 0.55,
  glowToggle: "flare",
  glowBoost: 2.2,
  living: {
    zones: [
      {
        type: "grass",
        rect: [
          0,
          0.68,
          1,
          1
        ],
        amp: 0.0055
      },
      {
        type: "billow",
        rect: [
          0.1,
          0.6,
          1,
          0.76
        ],
        amp: 0.0016,
        speed: 0.5,
        feather: 0.04
      },
      {
        type: "billow",
        rect: [
          0.42,
          0,
          1,
          0.55
        ],
        amp: 0.0012,
        speed: 0.35,
        feather: 0.08
      }
    ],
    glow: [
      0.72,
      0.6,
      0.16,
      0.45
    ],
    glowColor: [
      1,
      0.78,
      0.35
    ],
    sheen: [
      1,
      0.85,
      0.45,
      0.5
    ],
    sheenRange: [
      0.72,
      1
    ],
    vignette: 0.2
  },
  effects: [
    {
      kind: "rays",
      origin: [
        0.72,
        0.6
      ],
      angle: -1.9,
      spread: 2.4,
      count: 9,
      color: "rgba(255,200,110,.09)",
      length: 1.1
    },
    {
      kind: "particles",
      sprite: "ember",
      colors: [
        "#ffd27a",
        "#ffb14a"
      ],
      count: 40,
      area: [
        0.2,
        0.3,
        1,
        1
      ],
      size: [
        0.4,
        0.9
      ],
      vel: [
        0.015,
        -0.02
      ],
      sway: 0.008,
      twinkle: 0.6
    },
    {
      kind: "birds",
      count: 3,
      color: "rgba(30,14,6,.8)",
      area: [
        0.45,
        0.35,
        0.95,
        0.5
      ],
      speed: 0.018
    },
    {
      kind: "trail",
      sprite: "ember",
      colors: [
        "#ffd27a"
      ],
      rate: 34,
      size: 1,
      gravity: -0.03
    }
  ],
  toggledEffects: [],
  seed: 859
}
