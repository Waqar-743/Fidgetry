// Last Departure: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Last Departure",
    icon: "moon"
  },
  nav: [
    "Canal",
    "Lamps",
    "Archive"
  ],
  notes: [
    "Follow the towpath under the iron bridge to the old mill.",
    "Start at the nearest lamp and trace the reflections to the far bank. Turn on Rain to break the reflections.",
    "Mill ledger, November. The last barge left at dusk with a cargo of coal and six brass lamps."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1600,
    height: 900,
    focusX: 0.8,
    focusY: 0.55,
    portraitFocusX: 0.78,
    portraitHeight: 0.62
  },
  eyebrow: "Canal Street · 1912",
  title: "Gaslight on|*the water.*",
  lede: "Smoke curls from the mill chimneys as the lamplighter's work spills gold across the wet stones. One more crossing before the bridge goes dark.",
  cta: {
    label: "Follow the lamps",
    topic: 1
  },
  secondary: {
    label: "The archive",
    topic: 2
  },
  slider: {
    label: "Current",
    icon: "mist"
  },
  toggles: [
    {
      key: "rain",
      label: "Rain",
      icon: "mist"
    }
  ],
  wind: 0.45,
  living: {
    zones: [
      {
        type: "water",
        rect: [
          0,
          0.6,
          0.44,
          1
        ],
        amp: 0.0016,
        speed: 0.8,
        feather: 0.03
      },
      {
        type: "billow",
        rect: [
          0.38,
          0,
          0.75,
          0.36
        ],
        amp: 0.004,
        speed: 0.5,
        feather: 0.06
      },
      {
        type: "water",
        rect: [
          0.42,
          0.72,
          0.9,
          1
        ],
        amp: 0.0006,
        speed: 0.6,
        feather: 0.04
      }
    ],
    glow: [
      0.9,
      0.2,
      0.08,
      0.35
    ],
    glowColor: [
      1,
      0.8,
      0.45
    ],
    vignette: 0.3
  },
  effects: [
    {
      kind: "lights",
      points: [
        [
          0.477,
          0.355,
          0.9
        ],
        [
          0.66,
          0.38,
          0.9
        ],
        [
          0.895,
          0.195,
          1.6
        ],
        [
          0.87,
          0.38,
          0.8
        ],
        [
          0.62,
          0.38,
          0.5
        ]
      ],
      color: "#ffc879",
      flicker: 0.35
    },
    {
      kind: "ripples",
      area: [
        0,
        0.62,
        0.44,
        1
      ],
      color: "rgba(255,220,160,.5)",
      rain: 1.5
    },
    {
      kind: "trail",
      sprite: "ember",
      colors: [
        "#ffcf7a"
      ],
      rate: 26,
      size: 0.8,
      gravity: -0.02
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "drop",
      colors: [
        "rgba(200,220,255,.7)"
      ],
      count: 120,
      area: [
        0,
        -0.05,
        1,
        1.05
      ],
      size: [
        0.8,
        1.6
      ],
      vel: [
        -0.02,
        0.6
      ],
      sway: 0,
      spin: 0,
      pointer: null,
      blend: "source-over"
    },
    {
      kind: "ripples",
      area: [
        0,
        0.62,
        1,
        1
      ],
      color: "rgba(220,230,255,.45)",
      rain: 10
    }
  ],
  seed: 1453
}
