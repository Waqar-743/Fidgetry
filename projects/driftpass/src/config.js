// Driftpass: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Driftpass",
    icon: "mist"
  },
  nav: [
    "Routes",
    "Gear",
    "Journal"
  ],
  notes: [
    "Leave the last roadside stop, skirt the valley and climb to the saddle above the clouds.",
    "Pack a windbreaker, a map and a thermos for the pass.",
    "At the summit the engine went quiet. The only thing moving was the end of a scarf."
  ],
  layout: "top",
  art: {
    src: "art/view.webp",
    width: 1672,
    height: 941,
    focusX: 0.7,
    focusY: 0.62,
    portraitFocusX: 0.72,
    portraitHeight: 0.6
  },
  eyebrow: "Route 07 · Alpine circuit",
  title: "OFF THE|*MAP.*",
  lede: "Four days of switchbacks, lakes and cloud-filled valleys. Park at the edge, pack light and let the road run out.",
  cta: {
    label: "Explore the route",
    topic: 0
  },
  meta: [
    [
      "2,840 m",
      "Summit"
    ],
    [
      "4 days",
      "Duration"
    ],
    [
      "112 km",
      "Distance"
    ]
  ],
  toggles: [
    {
      key: "gusts",
      label: "Gusts",
      icon: "wind"
    }
  ],
  wind: 0.5,
  living: {
    zones: [
      {
        type: "billow",
        rect: [
          0.42,
          0.02,
          1,
          0.5
        ],
        amp: 0.0022,
        speed: 0.6,
        feather: 0.06
      },
      {
        type: "billow",
        rect: [
          0,
          0.55,
          0.62,
          0.88
        ],
        amp: 0.0018,
        speed: 0.5,
        feather: 0.06
      },
      {
        type: "grass",
        rect: [
          0.42,
          0.76,
          1,
          1
        ],
        amp: 0.0045
      },
      {
        type: "foliage",
        rect: [
          0.64,
          0.56,
          0.72,
          0.63
        ],
        amp: 0.007,
        speed: 2.2,
        feather: 0.015
      },
      {
        type: "water",
        rect: [
          0.25,
          0.66,
          0.46,
          0.8
        ],
        amp: 0.0006,
        speed: 0.8
      }
    ],
    sheen: [
      1,
      0.95,
      0.7,
      0.35
    ],
    sheenRange: [
      0.78,
      1
    ]
  },
  effects: [
    {
      kind: "birds",
      count: 5,
      color: "rgba(16,40,46,.75)",
      area: [
        0.05,
        0.25,
        0.6,
        0.5
      ],
      speed: 0.02
    },
    {
      kind: "particles",
      sprite: "petal",
      colors: [
        "#ffffff",
        "#fff0a0",
        "#c9a8ff"
      ],
      count: 18,
      area: [
        0.3,
        0.5,
        1,
        1
      ],
      size: [
        0.5,
        0.9
      ],
      vel: [
        0.03,
        -0.008
      ],
      sway: 0.012
    },
    {
      kind: "trail",
      sprite: "petal",
      colors: [
        "#fff6c8",
        "#ffffff"
      ],
      rate: 24,
      size: 0.8,
      gravity: 0.02
    }
  ],
  toggledEffects: [
    {
      kind: "speedlines",
      area: [
        0,
        0.1,
        1,
        0.9
      ],
      count: 30,
      color: "rgba(255,255,255,.4)",
      speed: 1.1
    },
    {
      kind: "particles",
      sprite: "seed",
      colors: [
        "#ffffff"
      ],
      count: 24,
      area: [
        0,
        0.3,
        1,
        1
      ],
      vel: [
        0.12,
        -0.01
      ],
      sway: 0.01
    }
  ],
  seed: 976
}
