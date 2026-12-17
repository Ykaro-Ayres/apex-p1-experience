import {
  Casting,
  black,
  bronze,
  graphite,
  nickel,
  orange,
  shadow,
  steel,
  tau,
  titanium,
} from './factory'
import {
  cylinderZ,
  pinPhase,
  rodLength,
  strokeRadius,
  type Part,
  type Side,
  type Vec,
} from './parts'

const banks = [-1, 1] as const
const rows = [0, 1, 2, 3]

function crankcase(c: Casting, side: Side) {
  const bores: Vec[] = rows.map((i) => [0, cylinderZ(i, side), 0.267])
  c.deck(titanium, [0, 0.45, 0], 0.76, 0.75, 2.82, bores)
  c.deck(steel, [0, 1.21, 0], 0.81, 0.036, 2.84, bores)
  for (const [x, z, r] of bores) {
    c.ring(nickel, [x, 1.26, z], r + 0.01, 0.014, 'y')
    c.shaft(graphite, [side * 0.38, 0.83, z], 0.154, 0.034, 22, 'x')
    c.shaft(steel, [side * 0.393, 0.83, z], 0.12, 0.033, 22, 'x')
    c.shaft(shadow, [side * 0.412, 0.83, z], 0.056, 0.01, 8, 'x')
    for (const sign of banks) {
      c.shaft(graphite, [sign * 0.32, 1.255, z], 0.036, 0.005, 12, 'y')
      c.box(steel, [sign * 0.404, 0.836, z - 0.27], [0.046, 0.746, 0.034])
    }
  }
  for (const z of banks)
    for (let i = 0; i < 3; i++) c.box(steel, [0, 0.56 + i * 0.24, z * 1.43], [0.79, 0.027, 0.053])
}

function piston(c: Casting) {
  c.lathe(
    steel,
    [0, 0, 0],
    [
      [0.224, -0.135],
      [0.253, -0.132],
      [0.253, 0.118],
      [0.249, 0.149],
      [0.229, 0.152],
      [0.192, 0.144],
      [0.173, 0.134],
      [0, 0.134],
    ],
    'y',
  )
  for (const y of [0.053, 0.086, 0.12]) {
    c.shaft(shadow, [0, y, 0], 0.254, 0.022, 40, 'y')
    c.shaft(nickel, [0, y, 0], 0.256, 0.011, 40, 'y')
  }
  for (const s of banks) {
    c.shaft(graphite, [0, 0, s * 0.25], 0.061, 0.013)
    c.shaft(nickel, [0, 0, s * 0.251], 0.047, 0.016)
    c.shaft(shadow, [0, 0, s * 0.263], 0.024, 0.01)
  }
}
function rod(c: Casting) {
  const mid = rodLength * 0.5
  c.box(titanium, [0, mid, 0], [0.105, 0.82, 0.055], 0.016)
  for (const s of banks) {
    c.box(nickel, [s * 0.046, mid, 0], [0.018, 0.746, 0.085], 0.008)
    c.box(steel, [s * 0.115, 0, 0], [0.05, 0.132, 0.092], 0.012)
    c.bolt([s * 0.116, 0.072, 0], 0.026, 'y')
  }
  for (const [radius, y] of [
    [0.123, 0],
    [0.079, rodLength],
  ]) {
    c.lathe(
      steel,
      [0, y, 0],
      [
        [radius, -0.055],
        [radius, 0.055],
        [radius * 0.7, 0.055],
        [radius * 0.7, -0.055],
        [radius, -0.055],
      ],
      'z',
      24,
    )
    c.ring(nickel, [0, y, 0.055], radius * 0.7, 0.009)
  }
}
function crank(c: Casting) {
  for (let i = 0; i <= 4; i++) {
    const z = 1.32 - 0.66 * i
    c.shaft(nickel, [0, 0, z], 0.107, 0.19)
    c.shaft(titanium, [0, 0, z], 0.11, 0.018)
    if (i < 4) {
      const offset = Math.cos(pinPhase(i)) * strokeRadius
      c.shaft(nickel, [0, offset, z - 0.33], 0.084, 0.289)
      for (const dz of [-0.176, 0.176]) {
        c.box(graphite, [0, 0, z - 0.33 + dz], [0.245, 0.574, 0.087], 0.04)
        c.shaft(titanium, [0, -offset * 0.74, z - 0.33 + dz], 0.186, 0.089)
        c.shaft(steel, [0, offset, z - 0.33 + dz], 0.112, 0.09)
        c.shaft(shadow, [0, -offset, z - 0.33 + dz], 0.055, 0.091)
      }
    }
  }
  c.shaft(steel, [0, 0, 1.5], 0.104, 0.28)
  c.shaft(graphite, [0, 0, -1.42], 0.19, 0.099)
}
function head(c: Casting, side: Side) {
  c.box(steel, [0, 0, 0], [0.89, 0.286, 2.86], 0.04)
  c.box(shadow, [0, -0.15, 0], [0.875, 0.013, 2.84])
  for (let i = 0; i < 4; i++) {
    const z = cylinderZ(i, side)
    c.shaft(shadow, [0, -0.155, z], 0.25, 0.014, 32, 'y')
    c.shaft(graphite, [side * 0.445, 0, z], 0.147, 0.038, 24, 'x')
    c.shaft(black, [side * 0.462, 0, z], 0.114, 0.021, 24, 'x')
    c.box(titanium, [side * 0.457, 0, z - 0.27], [0.032, 0.24, 0.08])
    c.box(steel, [0, 0.197, z - 0.286], [0.785, 0.17, 0.082], 0.017)
  }
  for (const y of [-0.113, 0.113]) {
    c.box(titanium, [0, y, 0], [0.924, 0.026, 2.91])
    for (let i = -1; i <= 1; i++) c.bolt([0.304 * i, y * 0.54, 1.438], 0.037)
  }
}
function camCover(c: Casting, side: Side) {
  c.box(shadow, [0, -0.127, 0], [0.94, 0.088, 2.94], 0.035)
  c.box(black, [0, -0.083, 0], [0.932, 0.036, 2.925], 0.016)
  c.box(graphite, [0, -0.033, 0], [0.9, 0.123, 2.91], 0.046)
  c.box(shadow, [0, 0.051, 0], [0.84, 0.216, 2.88], 0.081)
  c.box(black, [0, 0.159, -0.08], [0.55, 0.017, 2.46], 0.008)
  c.box(orange, [side * 0.215, 0.17, -0.08], [0.055, 0.012, 2.4], 0.005)
  c.box(orange, [side * 0.154, 0.17, -0.08], [0.016, 0.012, 2.4])
  for (let j = 0; j < 9; j++)
    c.box(graphite, [-side * 0.088, 0.179, -1.13 + j * 0.208], [0.29, 0.034, 0.064], 0.012)
  c.shaft(black, [-side * 0.087, 0.176, 0.889], 0.128, 0.054, 16, 'y')
  c.ring(titanium, [-side * 0.087, 0.203, 0.889], 0.09, 0.01, 'y')
  c.box(graphite, [-side * 0.087, 0.215, 0.889], [0.198, 0.027, 0.042], 0.012)
  for (const x of banks) {
    c.shaft(black, [x * 0.175, -0.042, 1.44], 0.152, 0.061)
    c.ring(steel, [x * 0.175, -0.042, 1.468], 0.115, 0.011)
    c.bolt([x * 0.175, -0.042, 1.48], 0.053)
  }
}
function cam(c: Casting) {
  c.shaft(steel, [0, 0, 0], 0.052, 2.995, 20)
  for (let j = 0; j < 5; j++) c.shaft(nickel, [0, 0, 1.29 - j * 0.645], 0.081, 0.062, 20)
  for (const i of rows) {
    const angle = pinPhase(i) * 0.5
    c.shaft(
      graphite,
      [0.033 * Math.sin(angle), 0.033 * Math.cos(angle), 0.99 - i * 0.66],
      0.093,
      0.133,
      20,
    )
  }
}
function valveTrain(c: Casting, spring: boolean, side: Side) {
  for (const s of banks) {
    const x = side * 0.165 * s
    if (spring) {
      const points: Vec[] = []
      for (let i = 0; i <= 63; i++) {
        const a = i * 0.682
        points.push([x + Math.cos(a) * 0.07, i * 0.003 - 0.082, Math.sin(a) * 0.07])
      }
      c.tube(graphite, points, 0.013, 70, 6)
      c.shaft(steel, [x, 0.115, 0], 0.091, 0.017, 20, 'y')
    } else {
      c.shaft(steel, [x, 0.157, 0], 0.023, 0.3, 14, 'y')
      c.shaft(titanium, [x, 0.014, 0], 0.111, 0.044, 20, 'y', 0.031)
      c.shaft(graphite, [x, -0.011, 0], 0.111, 0.02, 20, 'y')
    }
  }
}

function gear(c: Casting, x: number, y: number, r: number) {
  c.shaft(titanium, [x, y, 0], r, 0.083)
  c.shaft(graphite, [x, y, 0.03], r * 0.83, 0.05)
  c.ring(nickel, [x, y, 0.056], r * 0.795, 0.01)
  c.shaft(steel, [x, y, 0.061], r * 0.43, 0.02)
  c.bolt([x, y, 0.08], r * 0.26)
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    c.shaft(
      black,
      [x + r * 0.593 * Math.cos(a), y + r * 0.593 * Math.sin(a), 0.055],
      r * 0.12,
      0.004,
      12,
    )
  }
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24
    c.box(steel, [x + r * Math.sin(a), y - r * Math.cos(a), 0], [0.032, 0.026, 0.069], 0, a)
  }
}
function timing(c: Casting, isChain: boolean) {
  if (!isChain) {
    gear(c, 0, 0, 0.15)
    for (const s of banks) {
      gear(c, s * 1.195, 1.205, 0.3)
      gear(c, s * 0.475, 0.719, 0.137)
    }
  } else {
    const chain: Vec[] = [
      [0, -0.158, 0],
      [0.154, -0.09, 0],
      [1.414, 0.973, 0],
      [1.497, 1.217, 0],
      [1.397, 1.465, 0],
      [1.151, 1.524, 0],
      [0.92, 1.393, 0],
      [0.561, 0.862, 0],
      [0.324, 0.779, 0],
      [0, 0.771, 0],
    ]
    const path = [
      ...chain,
      ...chain
        .slice(1, -1)
        .reverse()
        .map(([x, y, z]): Vec => [-x, y, z]),
    ]
    for (const z of [-0.05, 0.05])
      c.tube(
        shadow,
        path.map(([x, y]) => [x, y, z]),
        0.026,
        136,
        6,
        true,
      )
    c.tube(steel, path, 0.035, 136, 6, true)
  }
}
function plenum(c: Casting) {
  for (const s of banks) {
    for (const i of rows) {
      const z = cylinderZ(i, s)
      c.tube(
        titanium,
        [
          [s * 0.672, 1.261, z],
          [s * 0.601, 1.427, z],
          [s * 0.478, 1.722, z],
          [s * 0.255, 1.805, z],
        ].map(([x, y, d]) => [x, y - 1.83, d]),
        0.137,
      )
      c.shaft(graphite, [s * 0.329, -0.052, z], 0.171, 0.082, 24, 'x')
    }
  }
  c.box(shadow, [0, -0.052, 0], [0.691, 0.38, 2.78], 0.129)
  c.box(graphite, [0, 0.077, -0.06], [0.626, 0.234, 2.49], 0.1)
  for (const s of banks) c.box(orange, [s * 0.226, 0.187, -0.06], [0.028, 0.021, 2.265], 0.009)
  for (let i = 0; i < 8; i++)
    c.box(shadow, [0, 0.202, -0.935 + i * 0.26], [0.345, 0.029, 0.114], 0.012)
  c.shaft(steel, [0, -0.03, 1.393], 0.182, 0.119)
  c.shaft(graphite, [0, -0.03, 1.457], 0.166, 0.067)
  c.ring(steel, [0, -0.03, 1.49], 0.157, 0.018)
  c.shaft(black, [0, -0.03, 1.493], 0.135, 0.024)
  c.box(orange, [0, -0.03, 1.51], [0.208, 0.013, 0.011])
}
function headers(c: Casting, side: Side) {
  for (const i of rows) {
    const z = cylinderZ(i, side)
    const x = side * (0.435 + i * 0.073)
    c.tube(
      steel,
      [
        [0, 0, z],
        [side * 0.14, -0.119, z],
        [x, -0.273, z],
        [x + 0.1 * side, -0.29, z * 0.52 + 0.18],
        [side * 0.712, -0.124, 0.337],
      ],
      0.085,
      20,
    )
    c.shaft(graphite, [side * 0.043, 0, z], 0.122, 0.073, 16, 'x')
  }
  c.shaft(titanium, [side * 0.731, -0.114, 0.34], 0.231, 0.214, 32)
}
function volute(c: Casting, s: Side) {
  c.ring(titanium, [0, 0, -0.303], 0.252, 0.139)
  c.shaft(graphite, [0, 0, -0.14], 0.207, 0.284)
  c.ring(steel, [0, 0, -0.213], 0.261, 0.023)
  c.shaft(graphite, [0, 0, 0.005], 0.394, 0.066, 40)
  c.ring(steel, [0, 0, 0.039], 0.394, 0.039)
  c.lathe(
    steel,
    [0, 0, 0],
    [
      [0.225, 0.018],
      [0.322, 0.011],
      [0.418, 0.049],
      [0.455, 0.115],
      [0.447, 0.21],
      [0.391, 0.272],
      [0.306, 0.281],
      [0.266, 0.232],
      [0.241, 0.161],
      [0.225, 0.018],
    ],
  )
  c.lathe(
    nickel,
    [0, 0, 0],
    [
      [0.249, 0.08],
      [0.281, 0.191],
      [0.264, 0.263],
      [0.268, 0.343],
      [0.28, 0.36],
      [0.28, 0.387],
      [0.251, 0.394],
      [0.231, 0.374],
      [0.211, 0.289],
      [0.21, 0.068],
    ],
  )
  c.ring(shadow, [0, 0, 0.356], 0.266, 0.009)
  c.ring(graphite, [0, 0, 0.143], 0.22, 0.011)
  c.tube(
    steel,
    [
      [s * 0.352, 0.167, 0.086],
      [s * 0.375, 0.3, 0.103],
      [s * 0.237, 0.455, 0.114],
      [s * 0.095, 0.536, 0.105],
      [-s * 0.048, 0.59, 0.096],
    ],
    0.103,
  )
  c.shaft(titanium, [-s * 0.057, 0.587, 0.095], 0.124, 0.123, 24, 'x')
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    c.bolt([0.428 * Math.cos(a), 0.428 * Math.sin(a), 0.071], 0.026)
  }
}
function rotor(c: Casting) {
  c.shaft(steel, [0, 0, -0.064], 0.045, 0.541)
  for (const z of [0.13, -0.278]) {
    c.shaft(shadow, [0, 0, z], 0.207, 0.064)
    c.shaft(graphite, [0, 0, z + 0.062], 0.08, 0.132, 24, 'z', 0.044)
    for (let i = 0; i < 13; i++) {
      const a = (i * tau) / 13
      c.box(
        steel,
        [0.124 * Math.cos(a), 0.124 * Math.sin(a), z + 0.062],
        [0.15, 0.012, 0.074],
        0.005,
        a + 0.44,
      )
    }
    c.bolt([0, 0, z + 0.137], 0.042, 'z', nickel)
  }
}
function pan(c: Casting) {
  c.box(graphite, [0, 0, 0], [1.05, 0.34, 2.747], 0.069)
  c.box(shadow, [0, 0.106, 0], [1.13, 0.085, 2.876], 0.032)
  c.box(steel, [0, 0.166, 0], [1.134, 0.029, 2.89], 0.011)
  for (let i = 0; i < 14; i++)
    c.box(titanium, [0, -0.042, 1.247 - i * 0.192], [1.078, 0.29, 0.023], 0.011)
  c.bolt([0.299, -0.046, 1.389], 0.054)
}
function pump(c: Casting) {
  c.shaft(steel, [0, 0, 0], 0.23, 0.267)
  c.shaft(graphite, [0, 0, 0.123], 0.194, 0.059)
  c.ring(nickel, [0, 0, 0.145], 0.199, 0.012)
  c.shaft(black, [0, 0, 0.153], 0.159, 0.039)
  c.shaft(steel, [0, 0, 0.171], 0.102, 0.028)
  c.bolt([0, 0, 0.203], 0.058, 'z', bronze)
  for (const s of banks) {
    c.tube(
      shadow,
      [
        [s * 0.166, 0.007, -0.007],
        [s * 0.327, 0.056, -0.018],
        [s * 0.467, 0.183, -0.081],
        [s * 0.628, 0.185, -0.313],
      ],
      0.068,
    )
    c.shaft(steel, [s * 0.234, 0.028, 0], 0.09, 0.077, 20, 'x')
  }
}
export function geometry({ kind, side }: Part) {
  const c = new Casting()
  switch (kind) {
    case 'block':
      c.box(graphite, [0, 0.047, 0], [1.005, 0.8, 2.794], 0.081)
      c.box(titanium, [0, -0.321, 0], [1.115, 0.094, 2.842], 0.025)
      for (const side of banks) {
        const bankCase = new Casting()
        crankcase(bankCase, side)
        c.join(bankCase.finish().rotateZ((-side * Math.PI) / 4))
        for (let i = 0; i < 12; i++)
          c.box(steel, [side * 0.514, -0.068, 1.277 - i * 0.23], [0.032, 0.486, 0.031])
        for (let i = 0; i < 3; i++) c.bolt([side * 0.401, 0.246 - i * 0.23, 1.402], 0.042)
      }
      c.ring(steel, [0, 0, 1.425], 0.238, 0.038)
      break
    case 'head':
      head(c, side)
      break
    case 'cover':
      camCover(c, side)
      break
    case 'bolts':
      for (const s of banks)
        for (let i = 0; i < 6; i++) {
          const at: Vec = [s * 0.344, 0, 1.296 - i * 0.52]
          c.bolt(at, 0.037, 'y')
          c.shaft(steel, [at[0], -0.098, at[2]], 0.022, 0.19, 10, 'y')
        }
      break
    case 'piston':
      piston(c)
      break
    case 'rod':
      rod(c)
      break
    case 'cam':
      cam(c)
      break
    case 'crank':
      crank(c)
      break
    case 'valve':
    case 'spring':
      valveTrain(c, kind === 'spring', side)
      break
    case 'chain':
    case 'timing':
      timing(c, kind === 'chain')
      break
    case 'intake':
      plenum(c)
      break
    case 'exhaust':
      headers(c, side)
      break
    case 'housing':
      volute(c, side)
      break
    case 'rotor':
      rotor(c)
      break
    case 'sump':
      pan(c)
      break
    case 'pump':
      pump(c)
      break
  }
  return c.finish()
}
