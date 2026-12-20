// Between Strokes: copy, motion zones and effects for the shared living hero (shared/hero-kit).
// Rects are [x0, y0, x1, y1] in painting coordinates, 0..1 across the artwork.
export default {
  brand: {
    name: "Between Strokes",
    icon: "right"
  },
  nav: [
    "Training",
    "Crew",
    "Join"
  ],
  notes: [
    "Try a short rhythm drill. Count one beat for the drive and two for the recovery, then repeat.",
    "Meet Mira at stroke, Jules at bow and Noor calling the rhythm from the bank.",
    "The sample beginners session meets at the boathouse on Saturday morning. No signup is required here."
  ],
  layout: "left",
  art: {
    src: "art/view.webp",
    width: 1600,
    height: 900,
    focusX: 0.85,
    focusY: 0.5,
    portraitFocusX: 0.85,
    portraitHeight: 0.6
  },
  eyebrow: "The rest is part of the race",
  title: "REST.|*THEN ROW.*",
  lede: "Sit on the dock and let the water settle. Strength is built in the strokes and earned in the pauses between them.",
  cta: {
    label: "Start training",
    topic: 0
  },
  secondary: {
    label: "Meet the crew",
    topic: 1
  },
  slider: {
    label: "Swell",
    icon: "wind"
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
          0.38,
          0.6,
          1,
          1
        ],
        amp: 0.0024,
        speed: 0.7,
        feather: 0.03
      }
    ],
    vignette: 0.15
  },
  effects: [
    {
      kind: "ripples",
      area: [
        0.3,
        0.62,
        1,
        1
      ],
      color: "rgba(255,220,210,.55)"
    },
    {
      kind: "particles",
      sprite: "dot",
      colors: [
        "rgba(40,0,0,.5)"
      ],
      count: 26,
      area: [
        0,
        0,
        1,
        1
      ],
      size: [
        0.4,
        1
      ],
      vel: [
        0.004,
        -0.003
      ],
      sway: 0.004,
      blend: "source-over"
    },
    {
      kind: "trail",
      sprite: "dot",
      colors: [
        "#1a0303"
      ],
      rate: 30,
      size: 0.9,
      gravity: 0.04
    }
  ],
  toggledEffects: [
    {
      kind: "particles",
      sprite: "drop",
      colors: [
        "rgba(40,0,0,.45)"
      ],
      count: 90,
      area: [
        0,
        -0.05,
        1,
        1.05
      ],
      size: [
        0.8,
        1.5
      ],
      vel: [
        0,
        0.55
      ],
      sway: 0,
      spin: 0,
      pointer: null,
      blend: "source-over"
    },
    {
      kind: "ripples",
      area: [
        0.38,
        0.62,
        1,
        1
      ],
      color: "rgba(255,220,210,.5)",
      rain: 8
    }
  ],
  seed: 1570
}
