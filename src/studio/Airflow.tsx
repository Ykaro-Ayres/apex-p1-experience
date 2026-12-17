import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferAttribute,
  CatmullRomCurve3,
  TubeGeometry,
  Vector3,
  type ShaderMaterial,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Authored streamlines for visual explanation only. X decreases from nose
// to tail. The underfloor and edge traces separate at the front splitter.
const roof = [
  [5.8, 0.2],
  [3, 0.27],
  [2.2, 0.48],
  [1.55, 0.76],
  [1.02, 0.86],
  [0.34, 1.17],
  [-0.24, 1.28],
  [-0.8, 1.21],
  [-1.45, 1.06],
  [-1.9, 1.02],
  [-2.2, 1.04],
  [-3.2, 1.13],
  [-4.5, 1.15],
  [-5.8, 1.15],
]
const flank = [
  [5.8, 0.4, 0.75],
  [3.1, 0.38, 0.77],
  [2.2, 0.38, 0.93],
  [1.52, 0.47, 1.07],
  [0.62, 0.52, 1.02],
  [0, 0.54, 0.98],
  [-0.64, 0.63, 1.01],
  [-1.4, 0.62, 1.1],
  [-2.3, 0.57, 1.02],
  [-3.4, 0.54, 0.93],
  [-5.8, 0.53, 0.88],
]
const underneath = [
  [5.8, 0.16],
  [3.4, 0.13],
  [2.15, 0.07],
  [1.6, 0.054],
  [-1.18, 0.047],
  [-1.74, 0.067],
  [-2.14, 0.1],
  [-2.77, 0.18],
  [-3.52, 0.235],
  [-5.8, 0.25],
]

function buildTraces(compact: boolean) {
  const tubes: TubeGeometry[] = []
  const add = (points: Vector3[], type: number) => {
    const path = new CatmullRomCurve3(points)
    const tube = new TubeGeometry(
      path,
      compact ? 76 : 120,
      (type === 1 ? 0.005 : 0.0035) * (compact ? 1.88 : 1),
      4,
      false,
    )
    const count = tube.getAttribute('position').count
    tube.setAttribute('stream', new BufferAttribute(new Float32Array(count).fill(tubes.length), 1))
    tube.setAttribute('kind', new BufferAttribute(new Float32Array(count).fill(type), 1))
    tubes.push(tube)
  }
  for (let i = 0; i < (compact ? 6 : 9); i++) {
    const d = i * 0.114
    add(
      roof.map(
        ([x, y]) =>
          new Vector3(x, y + d * (1.6 - Math.exp((-x * x) / 2) * 0.71), 0.18 * Math.cos(i * 1.55)),
      ),
      i === 0 ? 1 : 0,
    )
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < (compact ? 2 : 4); i++) {
      add(
        flank.map(([x, y, z]) => new Vector3(x, y - i * 0.08, side * (z + i * 0.12))),
        2,
      )
    }
    add(
      underneath.map(([x, y]) => new Vector3(x, y, side * 0.47)),
      3,
    )
    add(
      roof.map(([x, y]) => new Vector3(x, y + 0.075, side * 0.6)),
      0,
    )
  }
  const geometry = mergeGeometries(tubes)
  tubes.forEach((tube) => tube.dispose())
  return geometry
}

const vertexShader = /* glsl */ `
  attribute float stream;
  attribute float kind;
  uniform float wing;
  varying vec3 sampled;
  varying float edge;
  void main() {
    vec3 p = position;
    float lift = (1.0 - smoothstep(0.0, 1.6, kind - 1.0)) * wing;
    float deflection = smoothstep(1.06, 2.14, -p.x);
    if (kind < 1.5) p.y += deflection * lift * (0.31 + max(0.0, -p.x - 2.5) * 0.1);
    sampled = vec3(uv.x, stream, kind);
    edge = 1.0 - smoothstep(2.7, 5.4, abs(p.x));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const fragmentShader = /* glsl */ `
  uniform float phase;
  varying vec3 sampled;
  varying float edge;
  void main() {
    float type = sampled.z;
    float travel = fract(sampled.x * 2.5 - phase + sampled.y * 0.618);
    float pulse = smoothstep(0.55, 0.99, travel) * (1.0 - smoothstep(0.988, 1.0, travel));
    float strength = (type > 0.5 && type < 1.5) || type > 2.5 ? 1.0 : 0.0;
    vec3 color = mix(vec3(.47, .61, .75), vec3(1., .26, .018), strength);
    float alpha = (0.20 + strength * 0.2 + 0.76 * pulse) * edge;
    if(type > 1.5 && type < 2.5) alpha *= 0.65;
    gl_FragColor = vec4(color + pulse * (1.0 - strength * 0.8), alpha);
    #include <colorspace_fragment>
  }
`

type Props = { speed: number; wing: boolean; paused: boolean; reduced: boolean; compact: boolean }

export function Airflow({ speed, wing, paused, reduced, compact }: Props) {
  const geometry = useMemo(() => buildTraces(compact), [compact])
  const material = useRef<ShaderMaterial>(null)
  const initial = useMemo(() => ({ phase: { value: 0 }, wing: { value: 0 } }), [])

  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(({ invalidate }, delta) => {
    if (!material.current) return
    const uniforms = material.current.uniforms
    const dt = Math.min(delta, 0.08)
    const moving = !paused && speed > 0
    if (moving) uniforms.phase.value = (uniforms.phase.value + (dt * speed) / 240) % 1
    const offset = Number(wing) - uniforms.wing.value
    const settling = !reduced && Math.abs(offset) > 0.001
    uniforms.wing.value += offset * (settling ? 1 - Math.exp(-dt * 8) : 1)
    if (moving || settling) invalidate()
  })

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={initial}
        {...{ vertexShader, fragmentShader }}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}
