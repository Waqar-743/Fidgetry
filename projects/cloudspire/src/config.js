// Cloudspire: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Cloudspire",
    icon: "moon"
  },
  nav: [
    "Districts",
    "Skyways",
    "Crossings"
  ],
  notes: [
    "Start at Lantern Market, cross the cloud gardens and finish at the upper observatory.",
    "The blue line circles the towers. The amber line climbs above the clouds to the observatory.",
    "Sample crossing from Lantern Market at 19:20 to the observatory at 19:45. No tickets are issued."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.8,
    focusY: 0.5,
    portraitFocusX: 0.85,
    portraitHeight: 0.62
  },
  eyebrow: "Above the weather · Est. 2149",
  title: "A city above|*the clouds.*",
  lede: "Spires of light ride a slow ocean of cloud. Airships leave on the hour for anyone who looks up.",
  cta: {
    label: "Book a crossing",
    topic: 2
  },
  secondary: {
    label: "City guide",
    topic: 0
  },
  slider: {
    label: "Drift",
    icon: "mist"
  },
  toggles: [
    {
      key: "meteors",
      label: "Meteors",
      icon: "moon"
    }
  ],
  wind: 0.5,
  living: {
    zones: [
      {
        type: "billow",
        rect: [
          0,
          0.5,
          1,
          1
        ],
        amp: 0.0032,
        speed: 0.45,
        feather: 0.08
      },
      {
        type: "billow",
        rect: [
          0.3,
          0.2,
          1,
          0.45
        ],
        amp: 0.0016,
        speed: 0.3,
        feather: 0.06
      }
    ],
    glow: [
      0.86,
      0.4,
      0.2,
      0.22
    ],
    glowColor: [
      1,
      0.8,
      0.5
    ],
    vignette: 0.2
  },
  effects: [
    {
      kind: "stars",
      area: [
        0,
        0,
        1,
        0.3
      ],
      count: 70,
      color: "#ffffff",
      shooting: 0.05
    },
    {
      kind: "lights",
      points: [
        [
          0.87,
          0.38,
          0.8
        ],
        [
          0.86,
          0.5,
          0.7
        ],
        [
          0.69,
          0.6,
          0.9
        ],
        [
          0.67,
          0.53,
          0.6
        ],
        [
          0.92,
          0.75,
          1.1
        ],
        [
          0.61,
          0.62,
          0.6
        ],
        [
          0.74,
          0.62,
          0.6
        ],
        [
          0.83,
          0.79,
          0.8
        ]
      ],
      color: "#ffd38a",
      flicker: 0.3,
      size: 0.8
    },
    {
      kind: "particles",
      sprite: "glow",
      colors: [
        "#c9d6ff"
      ],
      count: 18,
      area: [
        0.1,
        0.4,
        1,
        1
      ],
      size: [
        0.8,
        1.4
      ],
      vel: [
        0.01,
        -0.004
      ],
      sway: 0.004,
      twinkle: 0.5
    },
    {
      kind: "trail",
      sprite: "spark",
      colors: [
        "#ffe6b0",
        "#ffffff"
      ],
      rate: 28,
      size: 0.7,
      gravity: 0.01
    }
  ],
  toggledEffects: [
    {
      kind: "stars",
      area: [
        0,
        0,
        1,
        0.45
      ],
      count: 0,
      color: "#ffffff",
      shooting: 0.9
    }
  ],
  seed: 1082
}
