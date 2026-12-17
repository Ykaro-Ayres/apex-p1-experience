import {
  BufferAttribute,
  BufferGeometry,
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Vec } from './parts'

export const tau = Math.PI * 2
export const titanium = 0x928e87,
  nickel = 0xebe9e4,
  shadow = 0x13161c,
  graphite = 0x393e46,
  steel = 0xb3b8c2,
  orange = 0xff7700,
  black = 0x06070a,
  bronze = 0xb38347
const rightAngle = Math.PI * 0.5

/** Bake the material colour into vertex data, then combine shapes into one draw call per selectable part. */
export class Casting {
  private shapes: BufferGeometry[] = []
  join(shape: BufferGeometry) {
    this.shapes.push(shape)
  }
  private add(geometry: BufferGeometry, colour: number, [x, y, z]: Vec) {
    geometry.translate(x, y, z)
    if (!geometry.index)
      geometry.setIndex(Array.from({ length: geometry.attributes.position.count }, (_, i) => i))
    geometry.deleteAttribute('uv')
    const base = new Color(colour)
    const colours = new Float32Array(geometry.attributes.position.count * 3)
    for (let offset = 0; offset < colours.length; offset += 3) base.toArray(colours, offset)
    geometry.setAttribute('color', new BufferAttribute(colours, 3))
    this.shapes.push(geometry)
  }
  box(colour: number, at: Vec, [w, h, d]: Vec, radius = 0, angle = 0) {
    const shape = radius ? new RoundedBoxGeometry(w, h, d, 1, radius) : new BoxGeometry(w, h, d)
    this.add(shape.rotateZ(angle), colour, at)
  }
  tube(colour: number, points: Vec[], radius: number, segments = 18, sides = 12, closed = false) {
    const path = new CatmullRomCurve3(
      points.map((v) => new Vector3(...v)),
      closed,
    )
    this.add(new TubeGeometry(path, segments, radius, sides, closed), colour, [0, 0, 0])
  }
  shaft(
    colour: number,
    at: Vec,
    r: number,
    depth: number,
    sides = 32,
    axis: 'x' | 'y' | 'z' = 'z',
    top = r,
  ) {
    const shape = new CylinderGeometry(top, r, depth, sides)
    if (axis === 'z') shape.rotateX(rightAngle)
    if (axis === 'x') shape.rotateZ(rightAngle)
    this.add(shape, colour, at)
  }
  lathe(
    colour: number,
    at: Vec,
    profile: [number, number][],
    axis: 'y' | 'z' = 'z',
    segments = 48,
  ) {
    const shape = new LatheGeometry(
      profile.map((v) => new Vector2(...v)),
      segments,
    )
    if (axis === 'z') shape.rotateX(rightAngle)
    this.add(shape, colour, at)
  }
  ring(
    colour: number,
    at: Vec,
    radius: number,
    tube: number,
    axis: 'y' | 'z' = 'z',
    segments = 36,
  ) {
    const shape = new TorusGeometry(radius, tube, 8, segments)
    if (axis === 'y') shape.rotateX(rightAngle)
    this.add(shape, colour, at)
  }
  bolt(at: Vec, radius: number, axis: 'y' | 'z' = 'z', colour = nickel) {
    const [x, y, z] = at
    this.shaft(graphite, at, radius * 1.3, 0.012, 12, axis)
    this.shaft(colour, at, radius, radius, 6, axis)
    this.shaft(
      shadow,
      [x, y + (axis === 'y' ? radius * 0.5 : 0), z + (axis === 'z' ? radius * 0.5 : 0)],
      radius * 0.53,
      0.004,
      6,
      axis,
    )
  }
  deck(c: number, at: Vec, w: number, h: number, d: number, holes: Vec[]) {
    const shape = new Shape()
    shape.moveTo(-w / 2, -d / 2)
    shape.lineTo(w / 2, -d / 2)
    shape.lineTo(w / 2, d / 2)
    shape.lineTo(-w / 2, d / 2)
    shape.closePath()
    for (const [x, z, r] of holes) {
      const hole = new Path()
      hole.absarc(x, -z, r, 0, tau, true)
      shape.holes.push(hole)
    }
    const solid = new ExtrudeGeometry(shape, {
      depth: h,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
      curveSegments: 15,
    })
    this.add(solid.rotateX(-rightAngle), c, at)
  }
  finish() {
    const combined = mergeGeometries(this.shapes)
    this.shapes.forEach((g) => g.dispose())
    this.shapes = []
    combined.computeBoundingSphere()
    return combined
  }
}
