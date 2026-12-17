import { between, Builder, mix, pi, sample, type Point, type Palette } from './shape'
import { front, rear } from './wheels'

export const nose = 2.25,
  tail = -2.192,
  hinge = 0.81,
  latch = -0.535,
  sill = 0.225
// Longitudinal loft stations: distance, deck height, channel, shoulder crest,
// arch belt and half-track envelope. All model dimensions in metres.
const spine = [
  [tail, 0.695, 0.716, 0.775, 0.608, 0.877],
  [-2.04, 0.79, 0.82, 0.856, 0.72, 0.956],
  [-1.8, 0.829, 0.877, 0.912, 0.76, 0.977],
  [-1.5, 0.875, 0.918, 0.938, 0.778, 0.978],
  [-1.22, 0.873, 0.9, 0.912, 0.763, 0.958],
  [-0.91, 0.852, 0.863, 0.87, 0.752, 0.923],
  [latch, 0.847, 0.839, 0.826, 0.729, 0.902],
  [-0.1, 0.835, 0.803, 0.788, 0.669, 0.876],
  [0.44, 0.803, 0.771, 0.746, 0.573, 0.888],
  [hinge, 0.776, 0.746, 0.753, 0.516, 0.92],
  [1.04, 0.747, 0.743, 0.795, 0.627, 0.938],
  [1.3, 0.724, 0.731, 0.825, 0.733, 0.953],
  [1.56, 0.664, 0.666, 0.765, 0.642, 0.949],
  [1.84, 0.58, 0.582, 0.673, 0.515, 0.943],
  [2.064, 0.501, 0.512, 0.576, 0.453, 0.919],
  [nose, 0.451, 0.449, 0.494, 0.422, 0.886],
]
export function deck(x: number, u: number): Point {
  const [, h, c, p, b, w] = sample(spine, x)
  const shift =
    0.285 * Math.max(0, (x - 1.655) / 0.595) ** 2 - 0.101 * Math.max(0, (-x - 1.8) / 0.392) ** 2
  const r = Math.sin((u * pi) / 2)
  const [, height] = sample(
    [
      [0, h],
      [0.18, mix(h, c, 0.24)],
      [0.35, c],
      [0.49, mix(c, p, 0.46)],
      [0.6, p],
      [0.71, mix(p, b, 0.115)],
      [0.86, mix(p, b, 0.47)],
      [1, b],
    ],
    u,
  )
  return [x - shift * r * r, height, w * r]
}
export function shoulder(x: number): Point {
  return deck(x, 1)
}
const doorBelt = [
  // x, height at upper lip, lower lip, recess depth
  [-1.105, 0.68, 0.68, 0.0],
  [-0.968, 0.713, 0.713, 0.0],
  [-0.83, 0.74, 0.74, 0.0],
  [-0.772, 0.73, 0.689, 0.044],
  [-0.682, 0.703, 0.573, 0.112],
  [latch, 0.676, 0.441, 0.148],
  [-0.32, 0.64, 0.33, 0.125],
  [-0.01, 0.582, 0.268, 0.092],
  [0.44, 0.49, 0.242, 0.067],
  [0.59, 0.462, 0.273, 0.048],
  [0.728, 0.431, 0.356, 0.042],
  [hinge, 0.422, 0.417, 0.011],
  [0.917, 0.413, 0.413, 0.0],
]
function flank(x: number, t: number): Point {
  const [xx, y, z] = shoulder(x)
  const [, cap, base, depth] = sample(doorBelt, x)
  const [, height, width] = sample(
    [
      [0, y, z],
      [0.128, cap, z - 0.02],
      [0.21, mix(cap, base, 0.09), z - 0.036 - depth * 0.32],
      [0.44, mix(cap, base, 0.58), z - 0.038 - depth],
      [0.615, base, z - 0.044 - depth * 0.54],
      [0.674, base - 0.01, z - 0.035],
      [0.8, mix(base, sill, 0.62), z - 0.022],
      [1, sill, z - 0.062],
    ],
    t,
  )
  return [xx, height, width]
}
function sides(body: Builder, door: Builder, m: Palette) {
  const start = rear.x + 0.395,
    end = front.x - 0.378
  const spans: [Builder, number, number][] = [
    [body, start, latch],
    [door, latch, hinge],
    [body, hinge, end],
  ]
  for (const [o, a, b] of spans) {
    const seg = Math.ceil((b - a) * 24)
    const part = (t: number, v: number) => flank(mix(a, b, t), v)
    o.panel(m.paint, seg, 4, (t, v) => part(t, 0.128 * v))
    o.panel(m.black, seg, 9, (t, v) => part(t, mix(0.128, 0.615, v)))
    o.panel(m.paint, seg, 7, (t, v) => part(t, mix(0.615, 1, v)))
    o.line(m.black, 0.003, (t) => part(t, 0.13))
    o.line(m.trim, 0.004, (t) => part(t, 0.617))
    for (const u of [0, 1]) {
      if (o === door || (a === hinge && u === 0) || (b === latch && u === 1))
        o.bridge(
          m.trim,
          16,
          (t) => part(u, t),
          (t) => {
            const [x, y, z] = part(u, t)
            return [x, y, Math.min(z - 0.025, 0.642)]
          },
        )
    }
    o.bridge(
      m.trim,
      seg,
      (t) => part(t, 1),
      (t) => [mix(a, b, t), sill, 0.63],
    )
  }
  for (const x of [latch, hinge]) {
    door.line(m.black, 0.003, (t) => flank(x, t))
    door.line(m.black, 0.003, (t) => deck(x, mix(0.5, 1, t)))
  }
  // Raked side inlet, with a deep throat behind the moving door blade.
  body.panel(m.void, 8, 10, (t, v) => {
    const [x, y, z] = flank(mix(-0.772, latch, t), mix(0.128, 0.615, v))
    return [x, y, z + 0.008]
  })
  body.line(m.paint, 0.009, (t) => flank(mix(-0.83, latch, t), 0.617))
  body.line(m.carbon, 0.011, (t) => {
    const [x, y, z] = flank(mix(-0.682, -0.597, t), mix(0.174, 0.563, t))
    return [x, y, z + 0.013]
  })
  body.panel(m.trim, 5, 9, (u, v) => {
    const [x, y, z] = flank(mix(-0.724, -0.682, u) + v * 0.085, mix(0.174, 0.563, v))
    return [x, y, z + 0.011]
  })
  door.bridge(
    m.leather,
    23,
    (t) => [mix(latch, hinge, t), 0.754, 0.632],
    (t) => [mix(latch, hinge, t), sill, 0.632],
  )
  door.pipe(m.trim, 0.029, [
    [0.72, 0.59, 0.621],
    [0.39, 0.54, 0.604],
    [0.26, 0.44, 0.59],
    [-0.14, 0.41, 0.59],
    [-0.47, 0.34, 0.627],
  ])
  door.pipe(m.accent, 0.003, [
    [0.72, 0.61, 0.598],
    [0.38, 0.566, 0.577],
    [0.216, 0.48, 0.57],
    [-0.08, 0.435, 0.57],
  ])
  door.box(m.rim, [0.25, 0.544, 0.602], [0.119, 0.025, 0.022])
  // Rocker panel and blade.
  const rocker = (x: number, u: number): Point => {
    const [, h, z] = sample(
      [
        [0, 0.233, 0.633],
        [0.32, 0.217, 0.777],
        [0.58, 0.187, 0.846],
        [0.81, 0.14, 0.888],
        [1, 0.119, 0.902],
      ],
      u,
    )
    return [x, h, z + (sample(spine, x)[5] - 0.9) * 0.65]
  }
  body.panel(m.carbon, 28, 8, (t, u) => rocker(mix(start, end, t), u))
  body.bridge(
    m.black,
    28,
    (t) => rocker(mix(start, end, t), 1),
    (t) => [mix(start, end, t), 0.102, 0.745],
  )
  body.pipe(m.carbon, 0.017, [
    [start, 0.15, 0.893],
    [-0.86, 0.132, 0.912],
    [0.44, 0.13, 0.9],
    [end, 0.125, 0.938],
  ])
  body.box(m.trim, [-0.09, 0.191, 0.637], [2.02, 0.075, 0.085])
}
function arch(body: Builder, m: Palette, axle: typeof front) {
  const { x, r } = axle
  const radius = axle === rear ? 0.395 : 0.378
  const x0 = x - radius,
    x1 = x + radius
  const archPt = (u: number): Point => {
    const a = pi * (1 - u)
    const xx = x + radius * Math.cos(a)
    return [xx, r + radius * Math.sin(a), shoulder(xx)[2] + 0.004]
  }
  body.panel(m.paint, 48, 4, (u, v) => {
    const edge = archPt(u),
      shoulderPt = shoulder(edge[0])
    const p = between(edge, shoulderPt, v)
    p[2] += 0.003 * Math.sin(v * pi)
    return p
  })
  body.line(m.paint, 0.005, archPt, 40)
  body.bridge(m.trim, 38, archPt, (u) => {
    const [a, b] = archPt(u)
    return [a, b, 0.606]
  })
  body.bridge(
    m.void,
    38,
    (u) => {
      const [a, b] = archPt(u)
      return [a, b, 0.606]
    },
    (u) => [archPt(u)[0], 0.13, 0.606],
  )
  for (const xx of [x0, x1]) {
    const inner = (xx === x0) === (axle === front)
    const edge = (v: number): Point => [xx, mix(r, 0.12, v), shoulder(xx)[2] - 0.035 * v]
    body.bridge(m.trim, 1, edge, (v) => [xx, mix(r, 0.12, v), 0.613])
    if (inner) {
      body.panel(m.paint, 22, 5, (t, v) => {
        const p = flank(xx, t)
        p[0] += (axle === front ? 1 : -1) * Math.sin(v * pi) * 0.011
        p[2] = mix(p[2], shoulder(xx)[2], v)
        return p
      })
      body.bridge(m.carbon, 1, (v) => [xx, mix(sill, 0.119, v), 0.635], edge)
    }
  }
}
export function shell(body: Builder, door: Builder, m: Palette) {
  const bands: [number, number, number, number, Builder][] = [
    [tail, latch, 0, 1, body],
    [latch, hinge, 0.5, 1, door],
    [hinge, nose, 0, 1, body],
  ]
  for (const [a, b, c, d, o] of bands)
    o.panel(m.paint, Math.ceil((b - a) * 31), Math.round((d - c) * 26), (u, v) =>
      deck(mix(a, b, u), mix(c, d, v)),
    )
  const side = (x: number, v: number): Point => {
    const [xx, y, z] = shoulder(x)
    const isRear = x < 0
    const k = isRear ? Math.min(1, (-x - 1.885) / 0.307) : Math.min(1, (x - 1.673) / 0.577)
    const yy = mix(y, 0.123 + k * (isRear ? 0.055 : 0.01), v)
    return [
      xx + (isRear ? 0.075 : 0.033) * v * k,
      yy,
      z - 0.044 * v + 0.026 * Math.sin(pi * v) - 0.082 * v * k,
    ]
  }
  for (const [a, b] of [
    [tail, rear.x - 0.395],
    [front.x + 0.378, nose],
  ]) {
    body.panel(m.paint, 18, 12, (u, v) => side(mix(a, b, u), v))
    body.bridge(
      m.carbon,
      18,
      (t) => side(mix(a, b, t), 1),
      (t) => [side(mix(a, b, t), 1)[0], 0.108, 0.595],
    )
  }
  arch(body, m, rear)
  arch(body, m, front)
  sides(body, door, m)
  body.box(m.void, [0, 0.122, 0.31], [4.022, 0.048, 0.625])
}
