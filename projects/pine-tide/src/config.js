// Pine Tide: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Pine Tide",
    icon: "leaf"
  },
  nav: [
    "Tea",
    "Tides",
    "Reserve"
  ],
  notes: [
    "Try roasted hojicha with a rice cracker or a bowl of matcha with a small plum sweet.",
    "From the window seats you can see the white edge of the water curl around the pines.",
    "Sample seating for two at 16:30 on the terrace. This preview cannot reserve a table."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1664,
    height: 936,
    focusX: 0.75,
    focusY: 0.5,
    portraitFocusX: 0.82,
    portraitHeight: 0.6
  },
  eyebrow: "A teahouse on the cliff",
  title: "Where the sea|*keeps time.*",
  lede: "Steep green tea above the turning tide. Pines lean into the salt wind, and the coral sun takes its time going down.",
  cta: {
    label: "Reserve a seat",
    topic: 2
  },
  secondary: {
    label: "The tea menu",
    topic: 0
  },
  slider: {
    label: "Tide",
    icon: "wind"
  },
  toggles: [
    {
      key: "lantern",
      label: "Lantern",
      icon: "sun"
    }
  ],
  wind: 0.5,
  living: {
    zones: [
      {
        type: "water",
        rect: [
          0,
          0.62,
          0.6,
          0.96
        ],
        amp: 0.0014,
        speed: 0.9,
        feather: 0.03
      },
      {
        type: "foliage",
        rect: [
          0.47,
          0.03,
          1,
          0.42
        ],
        amp: 0.003,
        speed: 0.8,
        feather: 0.05
      },
      {
        type: "billow",
        rect: [
          0.2,
          0.5,
          0.7,
          0.64
        ],
        amp: 0.0015,
        speed: 0.3,
        feather: 0.04
      }
    ],
    glow: [
      0.67,
      0.12,
      0.09,
      0.35
    ],
    glowColor: [
      1,
      0.55,
      0.42
    ]
  },
  effects: [
    {
      kind: "ripples",
      area: [
        0,
        0.62,
        0.6,
        1
      ],
      color: "rgba(220,255,240,.6)",
      rain: 0.8
    },
    {
      kind: "birds",
      count: 4,
      color: "rgba(14,40,34,.8)",
      area: [
        0.05,
        0.15,
        0.6,
        0.4
      ],
      speed: 0.02
    },
    {
      kind: "particles",
      sprite: "leaf",
      colors: [
        "#2f5a3a",
        "#44704a"
      ],
      count: 10,
      area: [
        0.4,
        0.1,
        1,
        0.9
      ],
      size: [
        0.4,
        0.7
      ],
      vel: [
        -0.02,
        0.02
      ],
      sway: 0.015,
      spin: 1.5
    },
    {
      kind: "trail",
      sprite: "dot",
      colors: [
        "#ffd9c8"
      ],
      rate: 26,
      size: 1,
      gravity: -0.01
    }
  ],
  toggledEffects: [
    {
      kind: "lights",
      points: [
        [
          0.845,
          0.465,
          1.6
        ],
        [
          0.8,
          0.56,
          0.6
        ]
      ],
      color: "#ffcf8a",
      flicker: 0.25
    }
  ],
  seed: 895
}
