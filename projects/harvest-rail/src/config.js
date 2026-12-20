// Harvest Rail: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
import extend from './train.js'

const config = {
  brand: {
    name: "Harvest Rail",
    icon: "train"
  },
  nav: [
    "Timetable",
    "Stations",
    "Rail passes"
  ],
  notes: [
    "Watch the platform countdown for the next local. Switch on Express to change the pace.",
    "Start at the rice fields, stop at the foothill village and ride on to the mountain terminus.",
    "Choose a single ride for the morning or a day pass for the return at sunset."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1672,
    height: 941,
    focusX: 0.62,
    focusY: 0.55,
    portraitFocusX: 0.66,
    portraitHeight: 0.66
  },
  eyebrow: "Fujiyoshi Local Line · Platform 2",
  title: "The slow|*line.*",
  lede: "Through golden rice fields and foothill villages, two cars and forty minutes to the mountain. Take the long way home.",
  cta: {
    label: "Plan the journey",
    topic: 0
  },
  status: "Next local in 0:08",
  toggles: [
    {
      key: "express",
      label: "Express",
      icon: "train"
    }
  ],
  wind: 0.55,
  living: {
    zones: [
      {
        type: "grass",
        rect: [
          0,
          0.775,
          1,
          1
        ],
        amp: 0.0048
      },
      {
        type: "grass",
        rect: [
          0,
          0.6,
          1,
          0.668
        ],
        amp: 0.0014,
        speed: 0.6
      },
      {
        type: "billow",
        rect: [
          0,
          0,
          1,
          0.3
        ],
        amp: 0.0012,
        speed: 0.4,
        feather: 0.08
      }
    ],
    sheen: [
      1,
      0.93,
      0.62,
      0.55
    ],
    sheenRange: [
      0.6,
      1
    ],
    shadow: [
      0.44,
      1,
      0.16
    ]
  },
  effects: [
    {
      kind: "particles",
      sprite: "seed",
      colors: [
        "#fff8dc"
      ],
      count: 16,
      area: [
        0,
        0.35,
        1,
        0.95
      ],
      size: [
        0.6,
        1
      ],
      vel: [
        0.03,
        -0.004
      ],
      sway: 0.008
    },
    {
      kind: "birds",
      count: 4,
      color: "rgba(20,40,70,.7)",
      area: [
        0.2,
        0.08,
        1,
        0.3
      ],
      speed: 0.022
    },
    {
      kind: "trail",
      sprite: "seed",
      colors: [
        "#fffbe8"
      ],
      rate: 26,
      size: 0.7,
      gravity: -0.01
    }
  ],
  toggledEffects: [],
  seed: 1234
}

export default { ...config, extend }
