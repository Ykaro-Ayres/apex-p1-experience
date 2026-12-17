import { Builder, mix, pi, sample, spline, type Point, type Palette } from './shape'
import { deck, nose, tail } from './shell'

function front(body: Builder, m: Palette) {
  const face = (s: number, v: number): Point => {
    const [x, y, z] = deck(nose, (2 * Math.asin(s)) / pi)
    const outer = s ** 6
    const [, setback, lip] = sample(
      [
        [0, 0, 0],
        [0.12, -0.004, 0.004],
        [0.21, -0.021, 0.003],
        [0.49, -0.044, -0.006],
        [0.88, -0.05, -0.017],
        [1, -0.022, -0.01],
      ],
      v,
    )
    return [
      x + mix(setback, 0.033 * v, outer),
      mix(y, 0.133, v),
      z + mix(lip * s, -0.126 * v + 0.026 * Math.sin(pi * v), outer),
    ]
  }
  // Carbon mouth bounded by the painted cheek and splitter.
  const line = (v: number) =>
    sample(
      [
        [0, 0.874],
        [0.25, 0.801],
        [0.63, 0.649],
        [0.84, 0.608],
        [1, 0.637],
      ],
      v,
    )[1]
  const grille = (v: number) =>
    sample(
      [
        [0.52, 0.0],
        [0.56, 0.364],
        [0.71, 0.423],
        [1, 0.475],
      ],
      v,
    )[1]
  body.panel(m.paint, 36, 5, (t, v) => face(t, v * 0.127))
  body.panel(m.paint, 11, 16, (t, v) => face(mix(line(v), 1, t), v * 0.873 + 0.127))
  body.panel(m.black, 26, 3, (t, v) => face(t * line(0.095 * v), 0.127 + 0.083 * v))
  body.panel(m.carbon, 28, 7, (t, v) => face(t * line(mix(0.095, 0.52, v)), 0.21 + 0.371 * v))
  body.panel(m.black, 12, 8, (t, v) =>
    face(mix(grille(0.52 + 0.48 * v), line(0.52 + 0.48 * v), t), 0.581 + 0.419 * v),
  )
  body.panel(m.void, 18, 8, (t, v) => face(t * grille(0.52 + 0.48 * v), 0.581 + 0.419 * v))
  body.line(m.black, 0.009, (t) => face(t * line(0), 0.127))
  body.line(m.black, 0.008, (t) => face(line(t), 0.127 + 0.873 * t))
  body.line(m.paint, 0.011, (t) => face(line(t) + 0.011, 0.127 + 0.873 * t))
  const splitter = (u: number): Point => [2.29 - 0.404 * u * u, 0.12 + 0.009 * u, 0.947 * u]
  body.bridge(m.carbon, 30, (t) => face(t, 1), splitter)
  body.line(m.black, 0.015, splitter)
  body.bridge(m.carbon, 30, splitter, (t) => [1.68, 0.107, 0.926 * t])
  // Curved headlamp housings conform to both fender radii.
  const inner = spline([
    [2.168, 0.368, 0],
    [2.139, 0.492, 0],
    [2.116, 0.56, 0],
    [2.135, 0.602, 0],
    [2.25, 0.642, 0],
  ])
  const outer = spline([
    [2.168, 0.368, 0],
    [1.979, 0.487, 0],
    [1.845, 0.623, 0],
    [1.936, 0.737, 0],
    [2.25, 0.642, 0],
  ])
  const lamp = (u: number, v: number): Point => {
    const i = inner(u),
      o = outer(u)
    const p = deck(mix(i[0], o[0], v), mix(i[1], o[1], v))
    const offset = 0.006 + 0.017 * Math.sin(u * pi) * Math.sin(v * pi)
    p[1] += offset
    p[0] += 0.23 * offset
    p[2] += offset * Math.max(0, u - 0.43)
    return p
  }
  body.panel(m.black, 32, 12, lamp)
  body.line(m.black, 0.009, (t) => lamp(t, 1))
  body.line(m.drl, 0.007, (t) => {
    const p = lamp(t, 0.913)
    p[1] += 0.005
    return p
  })
  body.line(m.black, 0.006, (t) => lamp(t, 0))
  body.line(m.bright, 0.003, (t) => lamp(t * 0.47, 0.17))
  const center = lamp(0.387, 0.588)
  body.oval(m.rim, center, [0.049, 0.009, 0.031], -0.27)
  body.oval(m.beam, [center[0] + 0.003, center[1] + 0.004, center[2]], [0.038, 0.009, 0.022], -0.27)
  body.line(m.marker, 0.005, (t) => lamp(mix(0.637, 0.791, t), 0.784), 8)
  // Hood seams and recessed ducts.
  body.line(m.black, 0.0025, (t) => deck(mix(1.053, nose, t), 0.376 - 0.129 * t * t))
  body.panel(m.trim, 16, 8, (u, v) => {
    const p = deck(
      mix(1.412, 1.961, u),
      mix(0.105, 0.192, v * Math.sin(pi * u) ** 0.78) + 0.076 * (1 - u) ** 1.3,
    )
    p[1] += 0.004
    return p
  })
  body.line(m.carbon, 0.004, (u) =>
    deck(mix(1.412, 1.961, u), 0.105 + 0.087 * Math.sin(pi * u) ** 0.78 + 0.076 * (1 - u) ** 1.3),
  )
  body.pipe(m.trim, 0.012, [
    [1.696, 0.129, 0.929],
    [1.728, 0.229, 0.932],
    [1.799, 0.385, 0.934],
    [1.837, 0.43, 0.929],
  ])
}
function back(body: Builder, m: Palette) {
  // Tail lamps wrap around the central mesh, ending in a vertical hook.
  const face = (s: number, v: number): Point => {
    const [x, y, z] = deck(tail, (2 * Math.asin(s)) / pi)
    return [
      x + 0.075 * v + 0.043 * Math.sin(v * pi) * (1 - s ** 4),
      mix(y, 0.178, v),
      z + s * (-0.126 * v + 0.026 * Math.sin(pi * v)),
    ]
  }
  const bound = (v: number) =>
    sample(
      [
        [0, 0.964],
        [0.244, 0.923],
        [0.427, 0.77],
        [0.721, 0.742],
        [1, 0.698],
      ],
      v,
    )[1]
  body.panel(m.paint, 8, 18, (u, v) => face(mix(bound(v), 1, u), v))
  body.panel(m.void, 34, 15, (u, v) => face(bound(v) * u, v))
  body.line(m.black, 0.028, (t) => face(0.942 * t, 0.068))
  const light = spline([
    [0, 0.065, 0],
    [0.345, 0.086, 0],
    [0.582, 0.12, 0],
    [0.772, 0.072, 0],
    [0.859, 0.078, 0],
    [0.905, 0.132, 0],
    [0.882, 0.193, 0],
    [0.782, 0.35, 0],
    [0.762, 0.43, 0],
  ])
  const led = (t: number): Point => {
    const [s, v] = light(t)
    const p = face(s, v)
    p[0] -= 0.03
    return p
  }
  body.line(
    m.black,
    0.021,
    (t) => {
      const p = led(t)
      p[0] += 0.012
      return p
    },
    35,
  )
  body.line(m.tail, 0.012, led, 36)
  body.line(
    m.rim,
    0.002,
    (t) => {
      const p = led(t)
      p[1] += 0.013
      return p
    },
    36,
  )
  body.line(m.carbon, 0.024, (t) => face(0.762 * t, 0.467))
  for (let i = 0; i < 8; i++) {
    body.line(m.trim, 0.002, (t) => face(mix(0.155, 0.773, t), 0.146 + 0.038 * i), 10)
  }
  // Venturi tunnels and vertical fences.
  const floor = (u: number): Point => [-2.203 + 0.122 * u * u, 0.094 + 0.028 * u * u, 0.834 * u]
  body.bridge(m.carbon, 20, (t) => face(t, 1), floor)
  body.bridge(m.black, 21, floor, (t) => [-1.936, 0.113, 0.809 * t])
  body.line(m.carbon, 0.014, floor)
  const tunnel = spline([
    [-2.182, 0.113, 0.21],
    [-2.191, 0.344, 0.248],
    [-2.185, 0.35, 0.49],
    [-2.161, 0.331, 0.54],
    [-2.127, 0.125, 0.638],
  ])
  body.line(m.carbon, 0.021, tunnel)
  body.bridge(m.trim, 32, tunnel, (t) => {
    const [x, y, z] = tunnel(t)
    return [x + 0.137, y, z]
  })
  body.bridge(
    m.void,
    24,
    (t) => {
      const [x, y, z] = tunnel(t)
      return [x + 0.095, y, z]
    },
    () => [-2.077, 0.226, 0.387],
  )
  for (let i = 0; i < 4; i++) {
    const z = 0.169 * i + 0.079
    body.box(m.black, [-2.087, 0.153, z], [0.185, 0.161, 0.011], 0.005, 0.196)
  }
}
export function ends(body: Builder, m: Palette) {
  front(body, m)
  back(body, m)
}
export function central(body: Builder, m: Palette) {
  body.oval(m.black, [2.058, 0.507, 0], [0.033, 0.008, 0.045], -0.35)
  body.pipe(m.accent, 0.004, [
    [2.052, 0.521, 0.023],
    [2.042, 0.523, 0],
    [2.052, 0.521, -0.023],
  ])
  const exhaust = spline(
    [
      [-2.221, 0.605, -0.116],
      [-2.221, 0.606, 0.116],
      [-2.221, 0.593, 0.163],
      [-2.221, 0.512, 0.136],
      [-2.221, 0.499, 0.105],
      [-2.221, 0.499, -0.105],
      [-2.221, 0.512, -0.136],
      [-2.221, 0.593, -0.163],
    ],
    true,
  )
  body.bridge(
    m.void,
    46,
    (t) => exhaust(t),
    () => [-2.208, 0.544, 0],
  )
  body.line(m.rim, 0.011, exhaust, 36, true)
  body.box(m.black, [-2.179, 0.326, 0], [0.049, 0.129, 0.459], 0.014)
  body.box(m.trim, [-2.206, 0.326, 0], [0.011, 0.108, 0.428], 0.008)
  body.box(m.tail, [-2.219, 0.208, 0], [0.009, 0.018, 0.153], 0.006)
  body.pipe(m.rim, 0.005, [
    [-2.218, 0.294, -0.046],
    [-2.218, 0.352, -0.046],
    [-2.218, 0.352, -0.005],
    [-2.218, 0.326, -0.005],
    [-2.218, 0.326, -0.046],
  ])
  body.pipe(m.rim, 0.005, [
    [-2.218, 0.344, 0.019],
    [-2.218, 0.352, 0.036],
    [-2.218, 0.294, 0.036],
  ])
}

export function spoiler(s: Builder, m: Palette) {
  const wing = (u: number, v: number): Point => {
    const z = u * 0.845
    const t = v * 2 * pi
    return [
      -2.075 - 0.145 * Math.cos(t) + 0.091 * u ** 3,
      0.869 + 0.025 * Math.sin(t) + 0.013 * Math.cos(t) + 0.069 * u ** 4,
      z,
    ]
  }
  s.panel(m.paint, 24, 15, wing)
  s.line(m.carbon, 0.009, (t) => wing(t, 0))
  s.bridge(
    m.paint,
    18,
    (t) => wing(1, t),
    () => [-1.986, 0.937, 0.845],
  )
  s.box(m.trim, [-2.091, 0.847, 0.489], [0.154, 0.026, 0.055], 0.012)
  for (let i = 0; i < 2; i++) {
    const x = -2.137 + i * 0.077
    s.pipe(m.bright, 0.014, [
      [x, 0.431, 0.49],
      [x, 0.859, 0.49],
    ])
    s.pipe(m.trim, 0.021, [
      [x, 0.47, 0.49],
      [x, 0.693, 0.49],
    ])
  }
}
