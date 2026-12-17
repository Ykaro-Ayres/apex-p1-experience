import { between, Builder, mix, pi, sample, type Point, type Palette } from './shape'
import { deck, hinge, latch } from './shell'

const start = -1.157,
  aPost = 0.178
// Greenhouse taper from the rear buttress to the base of the windshield.
const canopy = [
  [start, 0.92, 0.6, 0.9],
  [-0.935, 1.003, 0.561, 0.962],
  [-0.714, 1.1, 0.513, 1.057],
  [latch, 1.156, 0.49, 1.115],
  [-0.273, 1.196, 0.486, 1.148],
  [-0.029, 1.202, 0.485, 1.158],
  [aPost, 1.182, 0.496, 1.128],
  [0.398, 1.117, 0.538, 1.04],
  [0.636, 0.998, 0.61, 0.888],
  [hinge, 0.896, 0.65, 0.752],
  [1.07, 0.737, 0.682, 0.69],
]
function roof(x: number, u: number): Point {
  const [, h, w, y] = sample(canopy, x)
  return [x, mix(h, y, u * u + 0.24 * (u ** 6 - u * u)), w * u]
}
function windshield(t: number, u: number): Point {
  const bottom = deck(mix(1.068, hinge, u * u), u * 0.5)
  const top = roof(mix(0.258, aPost, u * u), u)
  const p = between(top, bottom, t)
  p[1] += (0.047 - 0.013 * u) * Math.sin(t * pi)
  p[2] += 0.013 * u * Math.sin(t * pi)
  return p
}
function windowSide(x: number, t: number): Point {
  const low = deck(x, 0.5)
  const high = x < aPost ? roof(x, 1) : windshield((x - aPost) / (hinge - aPost), 1)
  const p = between(low, high, t)
  p[2] += 0.044 * (high[1] - low[1]) * Math.sin(t * pi)
  return p
}
export function cabin(body: Builder, door: Builder, m: Palette) {
  const rear = -0.376
  body.panel(m.black, 25, 14, (u, v) => roof(mix(rear, mix(0.258, aPost, v * v), u), v))
  body.panel(m.black, 22, 13, (u, v) => roof(mix(start, rear, u), v))
  // Rear cover with a glazed centre strip and transverse ventilation.
  body.panel(m.trim, 22, 11, (t, u) => {
    const p = roof(mix(-1.084, -0.423, t), u * 0.865)
    p[1] += 0.004
    return p
  })
  for (let i = 0; i < 6; i++)
    body.line(
      m.black,
      0.011,
      (u) => {
        const p = roof(-0.985 + i * 0.085, u * 0.81)
        p[1] += 0.014
        return p
      },
      8,
    )
  body.line(m.paint, 0.021, (t) => roof(mix(start, rear, t), 1))
  body.panel(m.paint, 22, 11, (t, v) => windowSide(mix(start, latch, t), v))
  body.panel(m.black, 18, 12, (t, v) => {
    const [x, y, z] = windowSide(mix(-0.874, latch, t), mix(0.124, 0.865, v))
    return [x, y, z + 0.007]
  })
  body.panel(m.glass, 22, 19, windshield)
  body.line(m.black, 0.021, (t) => windshield(t, 1))
  body.line(m.black, 0.012, (t) => windshield(0, t))
  body.line(m.black, 0.018, (t) => windshield(1, t))
  body.bridge(
    m.black,
    18,
    (t) => windshield(1, t),
    (t) => {
      const p = windshield(0.932, t)
      p[1] -= 0.007
      return p
    },
  )
  body.panel(m.black, 20, 6, (u, v) => {
    const x = mix(-0.501, -0.024, u)
    const p = roof(x, v * 0.26)
    p[1] += Math.sin(u * pi * 0.655) ** 1.8 * 0.048 * (1 - v * v)
    return p
  })
  body.oval(m.void, [-0.025, 1.215, 0.05], [0.012, 0.014, 0.054])
  body.line(m.black, 0.018, (t) => roof(mix(latch, aPost, t), 1))
  body.line(m.black, 0.021, (t) => windowSide(latch, t))
  body.bridge(
    m.black,
    18,
    (t) => roof(start, t),
    (t) => deck(start, t * 0.5),
  )
  door.panel(m.glass, 34, 12, (t, v) => windowSide(mix(latch, hinge, t), v))
  door.line(m.black, 0.016, (t) => windowSide(mix(latch, hinge, t), 0))
  door.line(m.trim, 0.008, (t) => windowSide(mix(-0.262, -0.292, t), t))
  door.line(m.paint, 0.012, (t) => windowSide(mix(latch, hinge, t), 1))
  // Mirror housing and stalk share the door pivot.
  door.pipe(m.carbon, 0.019, [
    [0.585, 0.719, 0.776],
    [0.602, 0.74, 0.826],
    [0.618, 0.803, 0.914],
    [0.608, 0.838, 0.96],
  ])
  door.oval(m.black, [0.582, 0.836, 0.97], [0.088, 0.052, 0.104], 0.07)
  door.oval(m.rim, [0.513, 0.836, 0.97], [0.018, 0.042, 0.088], 0.07)
  door.pipe(m.paint, 0.006, [
    [0.566, 0.809, 1.055],
    [0.629, 0.827, 1.053],
    [0.657, 0.838, 1.002],
  ])
}
export function cockpit(body: Builder, m: Palette) {
  body.box(m.void, [0.125, 0.177, 0], [1.447, 0.121, 1.312], 0.048)
  body.box(m.leather, [-0.497, 0.515, 0], [0.079, 0.67, 1.293], 0.017)
  body.box(m.trim, [0.72, 0.492, 0], [0.185, 0.511, 1.226], 0.048)
  body.box(m.carbon, [0.584, 0.712, 0], [0.309, 0.087, 1.246], 0.041)
  body.oval(m.leather, [0.619, 0.744, 0], [0.31, 0.061, 0.681])
  // Dashboard and switchgear.
  body.box(m.black, [0.113, 0.392, 0], [0.888, 0.157, 0.17], 0.043)
  body.box(m.black, [0.297, 0.58, 0], [0.123, 0.389, 0.19], 0.029, -0.44)
  body.box(m.trim, [0.226, 0.608, 0], [0.011, 0.244, 0.151], 0.005, -0.44)
  body.box(m.black, [0.213, 0.608, 0], [0.013, 0.219, 0.131], 0.007, -0.44)
  body.box(m.lcd, [0.194, 0.59, 0], [0.007, 0.006, 0.1], 0.003, -0.44)
  for (let i = 0; i < 5; i++)
    body.box(
      m.rim,
      [0.188 - i * 0.008, 0.571 - i * 0.017, 0],
      [0.006, 0.003, 0.091 - i * 0.012],
      0.002,
      -0.44,
    )
  body.box(m.accent, [0.229, 0.67, 0], [0.007, 0.007, 0.093], 0.003, -0.44)
  for (let i = 0; i < 3; i++) {
    body.disc(i === 0 ? m.accent : m.rim, [0.031 - 0.087 * i, 0.474, 0], 0.027, 0.017, 18, 0)
    body.oval(m.trim, [0.031 - 0.087 * i, 0.48, 0], [0.025, 0.013, 0.025])
  }
  for (const k of [-1, 1]) {
    const z = 0.339 * k
    body.box(m.carbon, [-0.331, 0.622, z], [0.107, 0.737, 0.44], 0.053, 0.172)
    body.box(m.leather, [-0.274, 0.611, z], [0.093, 0.698, 0.389], 0.043, 0.172)
    body.oval(m.leather, [-0.335, 0.945, z], [0.074, 0.118, 0.132])
    body.box(m.leather, [-0.058, 0.298, z], [0.474, 0.104, 0.419], 0.045)
    for (const j of [-1, 1]) {
      const zz = z + j * 0.183
      body.pipe(m.leather, 0.047, [
        [0.151, 0.316, zz],
        [-0.173, 0.391, zz],
        [-0.205, 0.549, zz],
        [-0.183, 0.718, zz],
        [-0.287, 0.875, z + j * 0.13],
      ])
      body.pipe(m.accent, 0.004, [
        [0.125, 0.35, zz],
        [-0.114, 0.422, zz],
        [-0.166, 0.565, zz],
        [-0.147, 0.719, zz],
        [-0.251, 0.874, z + j * 0.13],
      ])
      body.box(m.black, [-0.245, 0.824, z + j * 0.081], [0.041, 0.047, 0.064], 0.011, 0.178)
    }
    for (let i = 0; i < 5; i++)
      body.box(
        m.trim,
        [-0.184 - i * 0.011, 0.461 + i * 0.056, z],
        [0.025, 0.023, 0.209],
        0.009,
        0.172,
      )
    body.disc(m.trim, [0.416, 0.734, k * 0.534], 0.054, 0.053, 24, pi / 2)
    body.ring(m.rim, [0.387, 0.734, k * 0.534], 0.048, 0.003, 24, pi / 2)
    for (let i = -1; i <= 1; i++)
      body.box(m.black, [0.387, 0.734 + i * 0.022, k * 0.534], [0.018, 0.007, 0.078], 0.003)
  }
  const z = 0.339
  body.oval(m.black, [0.517, 0.783, z], [0.146, 0.091, 0.184])
  body.box(m.black, [0.391, 0.768, z], [0.055, 0.141, 0.26], 0.026)
  body.ring(m.accent, [0.359, 0.766, z], 0.061, 0.0028, 32, pi / 2)
  for (let i = 0; i <= 16; i++) {
    const angle = (i * pi * 1.5) / 16 - 0.25 * pi
    body.disc(
      i > 13 ? m.tail : m.lcd,
      [0.358, 0.766 + 0.051 * Math.sin(angle), z + 0.051 * Math.cos(angle)],
      0.0028,
      0.004,
      8,
      pi / 2,
    )
  }
  body.disc(m.trim, [0.312, 0.659, z], 0.049, 0.166, 32, pi / 2)
  body.ring(m.leather, [0.227, 0.671, z], 0.143, 0.018, 44, pi / 2)
  body.ring(m.carbon, [0.237, 0.671, z], 0.14, 0.012, 44, pi / 2)
  body.box(m.accent, [0.227, 0.814, z], [0.038, 0.036, 0.013], 0.008)
  body.disc(m.black, [0.21, 0.671, z], 0.058, 0.046, 32, pi / 2)
  body.disc(m.accent, [0.184, 0.671, z], 0.012, 0.005, 12, pi / 2)
  for (let i = 0; i < 3; i++) {
    const a = [0, pi, 1.5 * pi][i]
    body.box(
      m.rim,
      [0.227, 0.671 + 0.085 * Math.sin(a), z + 0.085 * Math.cos(a)],
      [0.027, 0.031, 0.113],
      0.008,
      0,
      -a,
    )
    if (i < 2)
      body.disc(m.accent, [0.204, 0.669, z + 0.093 * Math.cos(a)], 0.011, 0.023, 14, pi / 2)
  }
}
