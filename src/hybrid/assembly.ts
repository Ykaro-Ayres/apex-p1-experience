import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Euler,
  Matrix4,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Part, Path } from './power'

type Point = [number, number, number]
const s = 0xd5dce2,
  aluminium = 0x87919b,
  dark = 0x353941,
  black = 0x17191d,
  copper = 0xb5693c,
  orange = 0xff8000
const quarter = Math.PI / 2
const xAxis: Point = [0, 0, quarter],
  zAxis: Point = [quarter, 0, 0]

/** The drawing separates the motor and battery for legibility. Units are diagram space. */
export const centers: Record<Part, Point> = {
  battery: [-3.8, 0.8, 0],
  v8: [-0.4, 0.83, -1.2],
  motor: [-0.35, 0.78, 1.7],
  gearbox: [2.36, 0.76, 0],
}

/** Build one GPU draw per subassembly, with vertex colors baked in local space. */
class Batch {
  private pieces: BufferGeometry[] = []

  private add(color: number, geom: BufferGeometry, pos: Point, rot: Point = [0, 0, 0]) {
    const g = geom.index ? geom.toNonIndexed() : geom
    if (g !== geom) geom.dispose()
    g.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(...rot)).setPosition(...pos))
    g.deleteAttribute('uv')
    const c = new Color(color)
    const cols = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < cols.length; i += 3) c.toArray(cols, i)
    g.setAttribute('color', new BufferAttribute(cols, 3))
    this.pieces.push(g)
  }
  box(color: number, p: Point, size: Point, rot?: Point, bevel = 0) {
    this.add(
      color,
      bevel ? new RoundedBoxGeometry(...size, 1, bevel) : new BoxGeometry(...size),
      p,
      rot,
    )
  }
  cylinder(
    color: number,
    p: Point,
    r: number,
    height: number,
    rot: Point = xAxis,
    segments = 24,
    top = r,
  ) {
    this.add(color, new CylinderGeometry(top, r, height, segments), p, rot)
  }
  ring(color: number, p: Point, radius: number, wire: number, rot: Point = [0, quarter, 0]) {
    this.add(color, new TorusGeometry(radius, wire, 6, 36), p, rot)
  }
  pipe(color: number, coords: Point[], radius: number) {
    const path = new CatmullRomCurve3(coords.map((p) => new Vector3(...p)))
    this.add(color, new TubeGeometry(path, Math.max(coords.length * 3, 10), radius, 8), [0, 0, 0])
  }

  finish() {
    const geometry = mergeGeometries(this.pieces)
    this.pieces.forEach((g) => g.dispose())
    this.pieces = []
    return geometry
  }
}

function battery(b: Batch) {
  b.box(dark, [0.31, 0, 0], [0.46, 1.58, 3.58], undefined, 0.06)
  for (const y of [-0.75, 0.73]) {
    b.box(aluminium, [0, y, 0], [1.18, 0.1, 3.68], undefined, 0.028)
    b.box(black, [-0.61, y, 0], [0.05, 0.08, 3.4])
  }
  for (let i = 0; i < 12; i++) {
    const z = (i - 5.5) * 0.287
    b.box(i % 2 ? aluminium : s, [-0.19, 0, z], [0.75, 1.36, 0.255], undefined, 0.031)
    b.box(dark, [-0.572, 0.034, z], [0.028, 1.18, 0.19])
    b.box(aluminium, [-0.58, 0.034, z], [0.02, 1.1, 0.123])
    b.box(black, [-0.068, 0.806, z], [0.82, 0.08, 0.24], undefined, 0.022)
    for (const x of [-0.27, 0.1]) b.cylinder(s, [x, 0.87, z], 0.055, 0.05, [0, 0, 0], 8)
    if (i % 2) b.box(copper, [0.1, 0.86, z - 0.142], [0.118, 0.021, 0.34])
    else if (i > 0) b.box(copper, [-0.27, 0.86, z - 0.142], [0.118, 0.021, 0.34])
  }
  for (const z of [-1.75, 0, 1.75]) {
    b.box(dark, [0, 0, z], [1.25, 1.61, 0.085], undefined, 0.036)
    b.box(s, [-0.63, 0, z], [0.025, 1.54, 0.078])
  }
  b.box(black, [0, -0.07, 1.81], [1.08, 1.3, 0.105], undefined, 0.032)
  for (let j = 0; j < 7; j++)
    b.box(aluminium, [0.01, 0.38 - j * 0.156, 1.879], [0.79, 0.044, 0.031])
  for (const z of [0.89, 1.15]) {
    b.cylinder(orange, [0.62, 0.55, z], 0.082, 0.2)
    b.cylinder(dark, [0.71, 0.55, z], 0.064, 0.12)
  }
}

function engine(b: Batch) {
  b.box(dark, [0, -0.32, 0], [1.93, 0.67, 0.83], undefined, 0.1)
  b.box(aluminium, [0, -0.63, 0], [1.8, 0.2, 0.76], undefined, 0.038)
  b.cylinder(black, [0, -0.29, 0], 0.265, 2.17)
  for (const sign of [-1, 1]) {
    const a = sign * 0.73
    const tilt: Point = [a, 0, 0]
    b.box(aluminium, [0, 0.04, 0.4 * sign], [1.84, 1.19, 0.73], tilt, 0.058)
    b.box(s, [0, 0.45, 0.771 * sign], [1.99, 0.265, 0.78], tilt, 0.042)
    b.box(black, [0, 0.594, 0.9 * sign], [1.95, 0.19, 0.73], tilt, 0.067)
    b.box(aluminium, [0, 0.7, 0.94 * sign], [1.84, 0.023, 0.44], tilt)
    b.box(dark, [0, 0.717, 0.954 * sign], [1.825, 0.021, 0.359], tilt)
    b.box(orange, [0, 0.73, 0.96 * sign], [1.6, 0.017, 0.035], tilt)
    b.cylinder(aluminium, [0, 0.813, 0.69 * sign], 0.048, 1.82)
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.424
      b.pipe(
        s,
        [
          [x, 0.69, sign * 0.54],
          [x, 0.871, sign * 0.42],
          [x, 0.92, sign * 0.19],
          [x, 0.85, 0],
        ],
        0.126,
      )
      b.pipe(
        aluminium,
        [
          [x, 0.24, sign * 1.04],
          [x, 0.1, sign * 1.22],
          [x - 0.115, -0.105, sign * 1.23],
          [0.42 + x * 0.45, -0.28, sign * 1.1],
          [0.71, -0.235, sign * 0.97],
        ],
        0.062,
      )
      b.cylinder(s, [x, 0.628, sign * 1.123], 0.039, 0.08, tilt, 6)
      b.box(dark, [x, 0.352, 0.22 * sign], [0.11, 0.58, 0.14], tilt)
    }
    // Snail housings and compressor inlets.
    b.ring(aluminium, [0.715, -0.186, sign * 1.11], 0.251, 0.117, [0, 0, 0])
    b.cylinder(dark, [0.715, -0.186, sign * 1.157], 0.174, 0.238, zAxis)
    b.cylinder(black, [0.715, -0.186, sign * 1.301], 0.14, 0.155, zAxis)
    b.ring(s, [0.715, -0.186, sign * 1.374], 0.14, 0.018, [0, 0, 0])
    b.cylinder(aluminium, [0.715, -0.186, sign * 1.39], 0.046, 0.054, zAxis)
    b.pipe(
      dark,
      [
        [0.868, 0.056, sign * 1.09],
        [1.079, 0.317, sign * 0.97],
        [1.108, 0.791, sign * 0.42],
        [0.95, 0.921, 0],
      ],
      0.112,
    )
    for (const x of [-0.7, -0.28, 0.14, 0.56])
      b.box(aluminium, [x, -0.356, sign * 0.5], [0.076, 0.547, 0.14], tilt)
    b.cylinder(black, [-1.01, 0.297, 0.557 * sign], 0.229, 0.171)
    b.cylinder(aluminium, [-1.103, 0.297, 0.557 * sign], 0.172, 0.025)
    b.cylinder(dark, [-1.139, 0.297, 0.557 * sign], 0.073, 0.054, xAxis, 6)
    b.pipe(
      black,
      [
        [-1.092, 0.33, sign * 0.76],
        [-1.092, 0.01, sign * 0.616],
        [-1.092, -0.495, sign * 0.156],
      ],
      0.035,
    )
  }
  b.box(dark, [0, 0.94, 0], [1.86, 0.283, 0.46], undefined, 0.107)
  b.box(aluminium, [0, 1.09, 0], [1.46, 0.012, 0.21])
  b.cylinder(s, [-1.111, -0.29, 0], 0.222, 0.11)
  b.cylinder(black, [-1.179, -0.29, 0], 0.15, 0.052)
  b.cylinder(aluminium, [-1.227, -0.29, 0], 0.066, 0.06, xAxis, 6)
}

function motor(b: Batch) {
  b.cylinder(black, [0.02, 0, 0], 0.537, 1.19)
  b.cylinder(copper, [0.098, 0, 0], 0.581, 0.475)
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12
    const y = 0.587 * Math.cos(a),
      z = 0.587 * Math.sin(a)
    b.box(i % 2 ? copper : 0xde8c4c, [0.084, y, z], [0.42, 0.036, 0.11], [a, 0, 0])
    b.box(aluminium, [-0.45, y, z], [0.5, 0.101, 0.061], [a, 0, 0])
    b.box(aluminium, [0.508, y, z], [0.32, 0.081, 0.061], [a, 0, 0])
  }
  for (const x of [-0.73, -0.186, 0.328, 0.678]) b.cylinder(aluminium, [x, 0, 0], 0.66, 0.077)
  for (const x of [-0.799, 0.736]) b.cylinder(dark, [x, 0, 0], 0.55, 0.108)
  b.ring(s, [-0.861, 0, 0], 0.46, 0.019)
  b.cylinder(aluminium, [-0.86, 0, 0], 0.287, 0.139)
  b.cylinder(black, [-0.968, 0, 0], 0.161, 0.197)
  b.cylinder(s, [-1.08, 0, 0], 0.101, 0.29)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    b.cylinder(s, [-0.869, 0.362 * Math.cos(a), 0.362 * Math.sin(a)], 0.039, 0.056, xAxis, 6)
  }
  b.box(dark, [-0.452, 0.611, 0], [0.475, 0.235, 0.534], undefined, 0.041)
  for (const z of [-0.121, 0.121]) b.cylinder(orange, [-0.718, 0.636, z], 0.081, 0.17)
}

function axle(b: Batch, sign: number) {
  for (const z of [0.54, 1.75, 2.021]) b.cylinder(dark, [1.04, 0, z * sign], 0.162, 0.253, zAxis)
  for (const z of [1.71, 1.79, 1.87]) b.cylinder(black, [1.04, 0, z * sign], 0.176, 0.043, zAxis)
  b.cylinder(aluminium, [1.04, 0, 1.222 * sign], 0.081, 1.632, zAxis)
  // The paired rear tires are drawn at diagram scale.
  const z = 2.48 * sign
  b.cylinder(black, [1.04, 0, z], 0.866, 0.631, zAxis, 48)
  for (const d of [-0.27, -0.135, 0, 0.135, 0.27])
    b.cylinder(0x272a2e, [1.04, 0, z + d], 0.876, 0.118, zAxis, 48)
  for (const side of [-1, 1]) {
    const surface = z + 0.331 * side
    b.ring(black, [1.04, 0, z + 0.291 * side], 0.807, 0.075, [0, 0, 0])
    b.ring(aluminium, [1.04, 0, surface], 0.619, 0.037, [0, 0, 0])
    b.cylinder(dark, [1.04, 0, surface], 0.489, 0.04, zAxis, 48)
    b.ring(aluminium, [1.04, 0, surface + 0.022 * side], 0.462, 0.008, [0, 0, 0])
    b.cylinder(aluminium, [1.04, 0, surface], 0.176, 0.18, zAxis)
    b.cylinder(black, [1.04, 0, surface + 0.102 * side], 0.101, 0.054, zAxis)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5
      b.box(
        aluminium,
        [1.04 - 0.37 * Math.sin(a), 0.37 * Math.cos(a), surface + 0.06 * side],
        [0.048, 0.52, 0.066],
        [0, 0, a + 0.119],
      )
    }
  }
}

function gearbox(b: Batch) {
  b.cylinder(dark, [-0.29, 0, 0], 0.43, 2.1, xAxis, 32, 0.68)
  b.cylinder(aluminium, [-1.32, 0, 0], 0.708, 0.117)
  for (let i = 0; i < 7; i++) {
    const x = -1.08 + i * 0.249
    const r = 0.677 - i * 0.04
    b.cylinder(aluminium, [x, 0, 0], r, 0.148)
    b.cylinder(s, [x - 0.088, 0, 0], r + 0.032, 0.034)
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8
      b.box(dark, [x, r * Math.cos(a), r * Math.sin(a)], [0.118, 0.064, 0.087], [a, 0, 0])
    }
  }
  b.cylinder(aluminium, [1.04, 0, 0], 0.499, 0.93, zAxis, 28)
  b.cylinder(dark, [1.04, 0, 0], 0.55, 0.31, zAxis, 28)
  for (const sign of [-1, 1]) axle(b, sign)
}

export function makePart(part: Part) {
  const batch = new Batch()
  const builders = { battery, v8: engine, motor, gearbox }
  builders[part](batch)
  return batch.finish()
}

export const connections: { path: Path; points: Point[] }[] = [
  {
    path: 'battery',
    points: [
      [-3.13, 1.35, 1.05],
      [-2.61, 1.35, 1.05],
      [-1.87, 1.42, 1.71],
      [-1.05, 1.42, 1.71],
    ],
  },
  {
    path: 'combustion',
    points: [
      [0.51, 1.23, -1.36],
      [0.86, 1.24, -1.31],
      [1.1, 1.35, -0.91],
      [1.49, 1.32, -0.26],
    ],
  },
  {
    path: 'electric',
    points: [
      [0.46, 0.86, 1.67],
      [1.11, 0.98, 1.63],
      [1.35, 1.19, 0.86],
      [1.67, 1.26, 0.34],
    ],
  },
  {
    path: 'generator',
    points: [
      [-0.56, 1.48, -0.42],
      [-0.56, 1.63, 0.15],
      [-0.56, 1.61, 0.72],
      [-0.56, 1.31, 1.48],
    ],
  },
  ...[-1, 1].map((sign) => ({
    path: 'drive' as const,
    points: [
      [3.4, 1.186, 0],
      [3.4, 1.13, 0.607 * sign],
      [3.4, 1, 1.181 * sign],
      [3.4, 0.955, 2.186 * sign],
    ] as Point[],
  })),
]
