import { Builder, pi, type Palette, type Point } from './shape'

export const rear = { x: -1.49, r: 0.351, rim: 0.263, z: 0.955, width: 0.319 }
export const front = { x: 1.295, r: 0.335, rim: 0.252, z: 0.927, width: 0.25 }

export function wheels(body: Builder, m: Palette) {
  for (const axle of [front, rear]) {
    const { x, r, rim, z, width } = axle
    const polar = (a: number, rad: number, depth: number): Point => [
      x + Math.cos(a) * rad,
      r + Math.sin(a) * rad,
      z - depth,
    ]
    const profile = [
      [rim - 0.009, 0.014],
      [rim + 0.002, 0.008],
      [rim + 0.009, 0.002],
      [r - 0.055, 0],
      [r - 0.024, 0.008],
      [r - 0.009, 0.018],
      [r - 0.003, 0.034],
      [r, 0.046],
      [r, width - 0.046],
      [r - 0.003, width - 0.034],
      [r - 0.009, width - 0.018],
      [r - 0.024, width - 0.008],
      [r - 0.06, width],
      [rim, width],
      [rim - 0.01, width - 0.01],
    ]
    body.panel(m.tire, 60, profile.length - 1, (u, v) => {
      const [rr, d] = profile[Math.round(v * (profile.length - 1))]
      return polar(u * 2 * pi, rr, d)
    })
    for (let g = 0; g < 4; g++)
      body.ring(m.void, [x, r, z - 0.053 - ((width - 0.106) * g) / 3], r - 0.002, 0.0021, 60)
    for (const rad of [rim + 0.008, r - 0.033])
      body.ring(m.tire, [x, r, z - (rad > r - 0.04 ? 0.005 : 0)], rad, 0.0017, 60)
    const face = 0.011,
      rotor = 0.077
    body.panel(m.black, 60, 1, (t, v) => polar(t * 2 * pi, rim - 0.009, face + v * (width - 0.025)))
    body.ring(m.rim, [x, r, z - face], rim - 0.004, 0.009)
    body.ring(m.bright, [x, r, z - face + 0.006], rim - 0.006, 0.0017)
    body.ring(m.rim, [x, r, z - 0.037], rim - 0.014, 0.005)
    body.disc(m.ceramic, [x, r, z - rotor], rim - 0.048, 0.022, 56)
    body.disc(m.trim, [x, r, z - rotor + 0.012], 0.105, 0.016)
    body.disc(m.rim, [x, r, z - 0.032], 0.064, 0.049)
    body.disc(m.black, [x, r, z - 0.004], 0.028, 0.009, 24)
    body.ring(m.bright, [x, r, z], 0.028, 0.0017, 24)
    body.pipe(m.accent, 0.003, [
      [x - 0.013, r - 0.004, z + 0.005],
      [x + 0.002, r + 0.006, z + 0.005],
      [x + 0.015, r + 0.006, z + 0.005],
      [x + 0.016, r - 0.005, z + 0.005],
    ])
    for (let i = 0; i < 5; i++) {
      const mid = i * 0.4 * pi + 0.3
      body.disc(m.black, polar(mid, 0.045, 0.008), 0.012, 0.008, 12)
      body.disc(m.bright, polar(mid, 0.045, 0.004), 0.007, 0.008, 6)
      for (const k of [1, -1]) {
        const angle = mid + k * 0.185
        const spoke = (u: number, side: number, depth: number) =>
          polar(
            angle +
              k * 0.115 * u +
              ((side - 0.5) * (0.024 - 0.009 * Math.sin(u * pi))) / (0.049 + 0.201 * u),
            0.049 + u * (rim - 0.055),
            face - 0.007 + 0.016 * Math.sin(u * pi) + depth,
          )
        body.panel(m.rim, 6, 1, (u, v) => spoke(u, v, 0))
        for (const edge of [0, 1]) body.panel(m.rim, 6, 1, (u, v) => spoke(u, edge, 0.023 * v))
        body.line(m.bright, 0.0012, (t) => spoke(t, 0, 0), 8)
      }
    }
    for (let n = 0; n < 15; n++) {
      for (let h = 0; h < 3; h++) {
        body.panel(m.void, 6, 1, (u, v) => {
          const [xx, y, zz] = polar((2 * pi * n) / 15 + h * 0.066, 0.125 + h * 0.028, rotor - 0.012)
          return [xx + 0.004 * v * Math.cos(2 * pi * u), y + 0.004 * v * Math.sin(2 * pi * u), zz]
        })
      }
      body.disc(m.bright, polar((2 * pi * n) / 15, 0.096, rotor - 0.02), 0.004, 0.003, 6)
    }
    const side = axle === front ? -1 : 1
    body.box(m.accent, [x + side * 0.174, r, z - 0.087], [0.073, 0.248, 0.094], 0.035)
    body.box(m.accent, [x + side * 0.158, r, z - 0.06], [0.065, 0.195, 0.058], 0.023)
    body.box(m.trim, [x + side * 0.166, r, z - 0.03], [0.011, 0.076, 0.003], 0.001)
  }
}
