import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Material,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
export type Path = (t: number) => Point
export const pi = Math.PI
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const between = (a: Point, b: Point, t: number): Point => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
]
export function spline(points: Point[], loop = false): Path {
  const curve = new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    loop,
  )
  return (t) => curve.getPoint(t).toArray()
}

// Piecewise cubic Hermite interpolation in the longitudinal coordinate.
// Using the same tangent on both sides of each station keeps highlights continuous.
export function sample(stations: number[][], x: number) {
  let i = 0
  while (i < stations.length - 2 && stations[i + 1][0] < x) i++
  const a = stations[Math.max(i - 1, 0)],
    b = stations[i],
    c = stations[i + 1],
    d = stations[Math.min(i + 2, stations.length - 1)]
  const h = c[0] - b[0],
    t = Math.max(0, Math.min(1, (x - b[0]) / h))
  return b.map((v, j) => {
    const m = (c[j] - a[j]) / (c[0] - a[0])
    const n = (d[j] - v) / (d[0] - b[0])
    return mix(v, c[j], t * t * (3 - 2 * t)) + t * (1 - t) * h * mix(m, -n, t)
  })
}

function weave() {
  const n = 64,
    data = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = i + j,
        v = i - j
      const phase = (Math.floor(u / 8) - Math.floor(v / 8) + 16) % 4
      const b = phase < 2 ? u : v
      const gray = 185 + (phase < 2 ? 25 : -25) + Math.cos(((b + 4) * pi) / 4) * 22 + (b % 2) * 6
      data.set([gray, gray, gray, 255], 4 * (j * n + i))
    }
  const tex = new DataTexture(data, n, n)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.minFilter = LinearMipmapLinearFilter
  tex.magFilter = LinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}
export function materials() {
  const metal = (name: string, color: number, metalness: number, roughness: number) =>
    new MeshStandardMaterial({ name, color, metalness, roughness, side: DoubleSide })
  const light = (name: string, emissive: number) =>
    Object.assign(metal(name, emissive, 0.27, 0.19), {
      emissive: new Color(emissive),
      emissiveIntensity: 0.05,
    })
  const paint = new MeshPhysicalMaterial({
    name: 'body',
    side: DoubleSide,
    color: 0xff7800,
    metalness: 0.52,
    roughness: 0.234,
    clearcoat: 0.81,
    clearcoatRoughness: 0.157,
  })
  const carbon = metal('carbon', 0x353944, 0.35, 0.3)
  carbon.map = weave()
  const glass = new MeshPhysicalMaterial({
    name: 'tinted',
    color: 0x101822,
    roughness: 0.12,
    metalness: 0.26,
    side: DoubleSide,
    transparent: true,
    opacity: 0.77,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    depthWrite: false,
  })
  glass.forceSinglePass = true
  return {
    paint,
    carbon,
    glass,
    black: metal('piano', 0x090b10, 0.38, 0.22),
    void: metal('deep', 0x020204, 0, 1),
    trim: metal('satin', 0x171b22, 0.38, 0.45),
    rim: metal('alloy', 0x6f737c, 0.85, 0.28),
    bright: metal('polished', 0xb8bec7, 0.88, 0.22),
    ceramic: metal('ceramic', 0x47464a, 0.58, 0.62),
    tire: metal('rubber', 0x131316, 0.01, 0.77),
    leather: metal('leather', 0x1c1e21, 0.08, 0.66),
    accent: metal('orange', 0xff7600, 0.32, 0.32),
    drl: light('LED', 0xdceaff),
    beam: light('projector', 0xacdfff),
    tail: light('taillight', 0xee0924),
    marker: light('reflector', 0xbc2106),
    lcd: light('instruments', 0xe3f8ff),
  }
}
export type Palette = ReturnType<typeof materials>

// Batch tessellated surfaces by paint within each movable assembly.
export class Builder {
  private pieces = new Map<Material, BufferGeometry[]>()
  add(m: Material, geometry: BufferGeometry) {
    const group = this.pieces.get(m) ?? []
    if (!geometry.index) {
      const idx = Array.from({ length: geometry.attributes.position.count }, (_, i) => i)
      geometry.setIndex(idx)
    }
    group.push(geometry)
    this.pieces.set(m, group)
  }
  panel(m: Material, nu: number, nv: number, surface: (u: number, v: number) => Point) {
    const points: number[] = [],
      indices: number[] = [],
      uv: number[] = []
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const p = surface(i / nu, j / nv)
        points.push(...p)
        uv.push((p[0] + p[2] * 0.23) * 8, (p[1] + p[2] * 0.74) * 8)
        if (i < nu && j < nv) {
          const a = i * (nv + 1) + j,
            b = a + nv + 1
          indices.push(a, b, a + 1, a + 1, b, b + 1)
        }
      }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(points, 3))
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    // Preserve continuous specular highlights across the mirror seam.
    const normals = g.attributes.normal
    const n = new Vector3()
    for (let i = 0; i < normals.count; i++) {
      n.fromBufferAttribute(normals, i)
      if (Math.abs(points[i * 3 + 2]) < 1e-7) n.z = 0
      // Converging fan tips can have zero area at a duplicate vertex.
      if (n.lengthSq() < 1e-8) n.fromBufferAttribute(normals, i > 0 ? i - 1 : 1)
      if (n.lengthSq() < 1e-8) n.set(0, 1, 0)
      n.normalize()
      normals.setXYZ(i, n.x, n.y, n.z)
    }
    this.add(m, g)
  }
  bridge(m: Material, steps: number, a: Path, b: Path) {
    this.panel(m, steps, 1, (t, v) => between(a(t), b(t), v))
  }
  pipe(m: Material, r: number, pts: Point[], loop = false, segments = pts.length * 3, sides = 6) {
    const c = new CatmullRomCurve3(
      pts.map((p) => new Vector3(...p)),
      loop,
    )
    c.arcLengthDivisions = Math.max(10, segments * 2)
    this.add(m, new TubeGeometry(c, segments, r, sides, loop))
  }
  line(m: Material, r: number, path: Path, steps = 19, loop = false) {
    this.pipe(
      m,
      r,
      Array.from({ length: steps + 1 }, (_, i) => path(i / (loop ? steps + 1 : steps))),
      loop,
      Math.ceil(steps * 1.25),
      r < 0.01 ? 4 : 6,
    )
  }
  oval(m: Material, p: Point, r: Point, rz = 0) {
    this.add(
      m,
      new SphereGeometry(1, 16, 10)
        .scale(...r)
        .rotateZ(rz)
        .translate(...p),
    )
  }
  box(m: Material, p: Point, d: Point, corner = 0.008, rz = 0, rx = 0, ry = 0) {
    this.add(
      m,
      new RoundedBoxGeometry(...d, 1, corner)
        .rotateZ(rz)
        .rotateX(rx)
        .rotateY(ry)
        .translate(...p),
    )
  }
  ring(m: Material, p: Point, r: number, thickness: number, count = 56, ry = 0) {
    this.add(m, new TorusGeometry(r, thickness, 4, count).rotateY(ry).translate(...p))
  }
  disc(m: Material, p: Point, r: number, depth: number, count = 48, ry = 0) {
    this.add(
      m,
      new CylinderGeometry(r, r, depth, count)
        .rotateX(pi / 2)
        .rotateY(ry)
        .translate(...p),
    )
  }
  bake(name: string) {
    const group = new Group()
    group.name = name
    this.pieces.forEach((parts, m) => {
      const mesh = new Mesh(mergeGeometries(parts), m)
      mesh.name = name + '.' + m.name
      if (m.transparent) mesh.renderOrder = 1
      group.add(mesh)
      parts.forEach((g) => g.dispose())
    })
    this.pieces.clear()
    return group
  }
}
