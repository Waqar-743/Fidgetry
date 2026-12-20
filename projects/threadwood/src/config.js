// Threadwood: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Threadwood",
    icon: "leaf"
  },
  nav: [
    "Grove",
    "Night walks",
    "Visit"
  ],
  notes: [
    "Step between the luminous roots and follow their reflection downstream.",
    "Start at the blue pool after sunset. Follow the glowing path to the clearing and switch on Spores.",
    "The sample evening walk takes thirty minutes and starts at the grove entrance."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1600,
    height: 900,
    focusX: 0.85,
    focusY: 0.5,
    portraitFocusX: 0.78,
    portraitHeight: 0.66
  },
  eyebrow: "Bioluminescent grove",
  title: "Follow the|*light inside.*",
  lede: "Roots of light knot over a glowing stream. Walk slowly: the grove brightens wherever you look.",
  cta: {
    label: "Enter the grove",
    topic: 0
  },
  secondary: {
    label: "Night walks",
    topic: 1
  },
  slider: {
    label: "Current",
    icon: "mist"
  },
  toggles: [
    {
      key: "spores",
      label: "Spores",
      icon: "sun",
      on: true
    }
  ],
  wind: 0.45,
  living: {
    zones: [
      {
        type: "water",
        rect: [
          0.3,
          0.6,
          1,
          1
        ],
        amp: 0.0015,
        speed: 0.7,
        feather: 0.04
      },
      {
        type: "foliage",
        rect: [
          0.3,
          0,
          1,
          0.5
        ],
        amp: 0.0018,
        speed: 0.5,
        feather: 0.06
      }
    ],
    glow: [
      0.8,
      0.5,
      0.16,
      0.5
    ],
    glowColor: [
      0.3,
      1,
      1
    ],
    vignette: 0.2
  },
  effects: [
    {
      kind: "ripples",
      area: [
        0.3,
        0.6,
        1,
        1
      ],
      color: "rgba(120,255,255,.6)"
    },
    {
      kind: "particles",
      sprite: "glow",
      colors: [
        "#7ff8ff"
      ],
      count: 18,
      area: [
        0.55,
        0.4,
        1,
        0.7
      ],
      size: [
        0.5,
        1
      ],
      vel: [
        -0.004,
        -0.004
      ],
      sway: 0.006,
      twinkle: 0.7
    },
    {
      kind: "trail",
      sprite: "glow",
      colors: [
        "#7ff8ff",
        "#c8fff6"
      ],
      rate: 30,
      size: 0.8,
      gravity: -0.01
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "glow",
      colors: [
        "#5ff0ff",
        "#b6ffef",
        "#ffb98a"
      ],
      count: 40,
      area: [
        0,
        0.1,
        1,
        1
      ],
      size: [
        0.3,
        0.8
      ],
      vel: [
        0.003,
        -0.01
      ],
      sway: 0.012,
      twinkle: 0.8,
      pointer: "attract"
    }
  ],
  seed: 1073
}
