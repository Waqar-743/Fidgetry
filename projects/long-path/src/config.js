// Long Path: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Long Path",
    icon: "mist"
  },
  nav: [
    "Journeys",
    "Ink",
    "Stories"
  ],
  notes: [
    "Cross the arch at first light and take the path that disappears into the mist.",
    "The bridge is a single dark stroke. The empty paper below it becomes the gorge.",
    "The traveller unrolled the map. Where the next village should have been, someone had drawn a crow."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.75,
    focusY: 0.5,
    portraitFocusX: 0.78,
    portraitHeight: 0.62
  },
  eyebrow: "Ink & stone · Journey 01",
  title: "Every bridge|*is a decision.*",
  lede: "A lone traveller crosses the stone arch as mist fills the gorge below. The way forward is only ever one step wide.",
  cta: {
    label: "Begin the journey",
    topic: 0
  },
  secondary: {
    label: "Read the scroll",
    topic: 2
  },
  slider: {
    label: "Mist",
    icon: "mist"
  },
  toggles: [
    {
      key: "crows",
      label: "Crows",
      icon: "wind"
    }
  ],
  wind: 0.5,
  living: {
    zones: [
      {
        type: "billow",
        rect: [
          0,
          0.58,
          0.5,
          1
        ],
        amp: 0.003,
        speed: 0.35,
        feather: 0.08
      },
      {
        type: "billow",
        rect: [
          0.25,
          0.18,
          0.72,
          0.5
        ],
        amp: 0.0022,
        speed: 0.3,
        feather: 0.08
      },
      {
        type: "foliage",
        rect: [
          0.84,
          0,
          1,
          0.32
        ],
        amp: 0.003,
        speed: 0.8,
        feather: 0.04
      },
      {
        type: "foliage",
        rect: [
          0.4,
          0.37,
          0.55,
          0.52
        ],
        amp: 0.0025,
        speed: 0.8,
        feather: 0.03
      }
    ],
    glow: [
      0.68,
      0.2,
      0.14,
      0.3
    ],
    glowColor: [
      1,
      0.8,
      0.4
    ]
  },
  effects: [
    {
      kind: "particles",
      sprite: "ink",
      colors: [
        "rgba(30,28,24,.55)"
      ],
      count: 14,
      area: [
        0.3,
        0.1,
        1,
        1
      ],
      size: [
        0.3,
        0.7
      ],
      vel: [
        0.006,
        -0.004
      ],
      sway: 0.006,
      pointer: "repel"
    },
    {
      kind: "trail",
      sprite: "ink",
      colors: [
        "rgba(24,22,18,.7)"
      ],
      rate: 22,
      size: 0.6,
      gravity: 0.03
    }
  ],
  toggledEffects: [
    {
      kind: "birds",
      count: 5,
      color: "rgba(20,18,16,.85)",
      area: [
        0.2,
        0.08,
        0.9,
        0.3
      ],
      speed: 0.022
    }
  ],
  seed: 906
}
