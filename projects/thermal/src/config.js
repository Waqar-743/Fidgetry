// Thermal: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Thermal",
    icon: "sun"
  },
  nav: [
    "Flights",
    "Weather",
    "Club"
  ],
  notes: [
    "Follow the eagle from the sunlit ridge into the rising air above the peaks.",
    "The morning starts clear. At noon the first clouds form along the high ridge.",
    "The ridge club meets at sunrise to sketch the birds as they leave the cliffs."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1600,
    height: 900,
    focusX: 0.8,
    focusY: 0.5,
    portraitFocusX: 0.8,
    portraitHeight: 0.6
  },
  eyebrow: "Altitude 3,200 m · Wind 18 kn",
  title: "RISE ON|*WARM AIR.*",
  lede: "Find the column of warm air, open your wings and stop flapping. The mountains do the rest.",
  cta: {
    label: "Take flight",
    topic: 0
  },
  meta: [
    [
      "3,200 m",
      "Altitude"
    ],
    [
      "18 kn",
      "Wind"
    ],
    [
      "+4.2 m/s",
      "Lift"
    ]
  ],
  toggles: [
    {
      key: "updraft",
      label: "Updraft",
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
          0.75,
          1,
          0.92
        ],
        amp: 0.0012,
        speed: 0.4,
        feather: 0.04
      }
    ],
    pivot: [
      0.8,
      0.56,
      0.035,
      0.6
    ],
    canopy: [
      0.7,
      0.52,
      0.34,
      0.38
    ],
    glow: [
      0.82,
      0.22,
      0.12,
      0.45
    ],
    glowColor: [
      1,
      0.9,
      0.55
    ]
  },
  effects: [
    {
      kind: "rays",
      origin: [
        0.82,
        0.22
      ],
      angle: 1.57,
      spread: 6,
      count: 12,
      color: "rgba(255,240,180,.08)",
      length: 0.7
    },
    {
      kind: "speedlines",
      area: [
        0,
        0.1,
        1,
        0.85
      ],
      count: 14,
      color: "rgba(255,255,255,.28)",
      speed: 0.5
    },
    {
      kind: "particles",
      sprite: "dot",
      colors: [
        "#ffffff"
      ],
      count: 20,
      area: [
        0,
        0.1,
        1,
        0.9
      ],
      size: [
        0.4,
        0.8
      ],
      vel: [
        -0.04,
        -0.01
      ],
      sway: 0.004,
      blend: "lighter"
    },
    {
      kind: "trail",
      sprite: "spark",
      colors: [
        "#fff3b0",
        "#ffffff"
      ],
      rate: 26,
      size: 0.7,
      gravity: -0.02
    }
  ],
  toggledEffects: [
    {
      kind: "speedlines",
      area: [
        0,
        0,
        1,
        1
      ],
      count: 40,
      color: "rgba(255,255,255,.4)",
      speed: 1.4
    }
  ],
  seed: 749
}
