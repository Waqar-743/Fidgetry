// Casa del Fico: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Casa del Fico",
    icon: "leaf"
  },
  nav: [
    "Rooms",
    "Courtyard",
    "Book"
  ],
  notes: [
    "The Fig Room opens onto the steps. The Lime Room overlooks the green courtyard door.",
    "Morning sun reaches the white walls first. Turn on Leaves to see the fig tree stir.",
    "Sample stay for two nights in the Fig Room with breakfast in the courtyard. No booking is made."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1600,
    height: 900,
    focusX: 0.78,
    focusY: 0.5,
    portraitFocusX: 0.8,
    portraitHeight: 0.64
  },
  eyebrow: "Casa del Fico · Since 1896",
  title: "Slow mornings|*in the shade.*",
  lede: "Breakfast under the old fig tree, a green door left open and the whitewashed steps warm by nine. Stay a while.",
  cta: {
    label: "Book a room",
    topic: 2
  },
  secondary: {
    label: "See the rooms",
    topic: 0
  },
  slider: {
    label: "Breeze",
    icon: "wind"
  },
  toggles: [
    {
      key: "leaves",
      label: "Leaves",
      icon: "leaf"
    }
  ],
  wind: 0.5,
  living: {
    zones: [
      {
        type: "foliage",
        rect: [
          0.28,
          0,
          1,
          0.47
        ],
        amp: 0.0035,
        speed: 0.8,
        feather: 0.05
      },
      {
        type: "dapple",
        rect: [
          0.26,
          0.4,
          1,
          1
        ],
        amp: 0.12,
        speed: 0.6,
        feather: 0.1
      },
      {
        type: "foliage",
        rect: [
          0.55,
          0.62,
          0.72,
          0.76
        ],
        amp: 0.002,
        speed: 1,
        feather: 0.02
      },
      {
        type: "foliage",
        rect: [
          0.85,
          0.62,
          1,
          0.82
        ],
        amp: 0.002,
        speed: 0.9,
        feather: 0.02
      }
    ]
  },
  effects: [
    {
      kind: "particles",
      sprite: "leaf",
      colors: [
        "#a6c94a",
        "#c9dc6a"
      ],
      count: 8,
      area: [
        0.25,
        0,
        1,
        1
      ],
      size: [
        0.7,
        1.1
      ],
      vel: [
        -0.01,
        0.025
      ],
      sway: 0.02,
      spin: 1.5
    },
    {
      kind: "particles",
      sprite: "dot",
      colors: [
        "rgba(255,250,220,.9)"
      ],
      count: 24,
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
        0.003,
        -0.002
      ],
      sway: 0.004,
      twinkle: 0.7,
      blend: "lighter"
    },
    {
      kind: "trail",
      sprite: "leaf",
      colors: [
        "#9cc24a",
        "#c8dc6a"
      ],
      rate: 18,
      size: 0.6,
      gravity: 0.03
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "leaf",
      colors: [
        "#9cc24a",
        "#c9dc6a",
        "#d9b84a"
      ],
      count: 30,
      area: [
        0,
        -0.05,
        1,
        1.05
      ],
      size: [
        0.7,
        1.2
      ],
      vel: [
        -0.02,
        0.05
      ],
      sway: 0.025,
      spin: 2
    }
  ],
  seed: 1457
}
