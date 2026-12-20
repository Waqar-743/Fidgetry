// Quiet Force: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Quiet Force",
    icon: "leaf"
  },
  nav: [
    "Dojo",
    "Classes",
    "Join"
  ],
  notes: [
    "The practice hall opens onto a garden. Watch the petals to see which way the wind is moving.",
    "Monday at 18:00 covers footwork. Wednesday at 18:00 is form practice. Saturday at 10:00 is a beginner session.",
    "Your sample first visit includes an introduction to the hall and a beginner class. No membership is created."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1600,
    height: 900,
    focusX: 0.8,
    focusY: 0.5,
    portraitFocusX: 0.72,
    portraitHeight: 0.66
  },
  eyebrow: "The way of the blade",
  title: "Still mind.|*Swift hand.*",
  lede: "Every strike begins in silence. Train the breath, the stance and the patience, and the speed follows.",
  cta: {
    label: "Join the dojo",
    topic: 2
  },
  secondary: {
    label: "Class schedule",
    topic: 1
  },
  slider: {
    label: "Wind",
    icon: "wind"
  },
  toggles: [
    {
      key: "petals",
      label: "Petals",
      icon: "leaf"
    }
  ],
  wind: 0.5,
  living: {
    zones: [
      {
        type: "foliage",
        rect: [
          0.38,
          0.3,
          0.62,
          0.62
        ],
        amp: 0.004,
        speed: 1.1,
        feather: 0.03
      },
      {
        type: "foliage",
        rect: [
          0.42,
          0.62,
          0.78,
          1
        ],
        amp: 0.0022,
        speed: 0.9,
        feather: 0.04
      },
      {
        type: "billow",
        rect: [
          0.44,
          0,
          1,
          0.3
        ],
        amp: 0.002,
        speed: 0.6,
        feather: 0.05
      }
    ]
  },
  effects: [
    {
      kind: "particles",
      sprite: "ink",
      colors: [
        "rgba(180,14,10,.75)",
        "rgba(20,10,10,.7)"
      ],
      count: 16,
      area: [
        0.4,
        0,
        1,
        1
      ],
      size: [
        0.3,
        0.8
      ],
      vel: [
        0.02,
        -0.006
      ],
      sway: 0.008
    },
    {
      kind: "trail",
      sprite: "ink",
      colors: [
        "rgba(176,18,14,.85)",
        "rgba(22,12,11,.8)"
      ],
      rate: 34,
      size: 0.8,
      gravity: 0.05
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "petal",
      colors: [
        "#ffd6dc",
        "#ffffff",
        "#ffb8c4"
      ],
      count: 40,
      area: [
        0,
        -0.05,
        1,
        1.05
      ],
      size: [
        0.5,
        1
      ],
      vel: [
        0.05,
        0.03
      ],
      sway: 0.02,
      spin: 2
    }
  ],
  seed: 1124
}
