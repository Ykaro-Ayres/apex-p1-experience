import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CatmullRomCurve3, ShaderMaterial, Vector3 } from 'three'
import { centers, connections, makePart } from './assembly'
import { parts, paths, selectedParts, type Mode, type Part } from './power'

// Analytic soft boxes give the brushed surfaces moving highlights, without an HDR file.
const vertex = `
  varying vec3 vNormal;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`

const fragment = `
  varying vec3 vNormal;
  varying vec3 vColor;
  uniform float focus;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 r = reflect(vec3(0.,0.,-1.), n);
    float box = smoothstep(.58,.69,r.y) + smoothstep(.80,.89,r.x);
    float strip = 1. - smoothstep(.018,.10,abs(r.y - .03));
    float key = max(dot(n,normalize(vec3(-.32,.7,.6))),0.);
    float env = (.44 + .56*n.y) * .53;
    vec3 paint = vColor * (env + key * .81 + .07);
    paint += vec3(.24,.24,.26) * (.54*box + .32*strip) * (.13 + sqrt(max(vColor.r,vColor.g)));
    paint += .1 * pow(1.-max(n.z,0.),4.);
    vec3 muted = mix(vec3(.79), vec3(dot(paint,vec3(.299,.587,.114))), .28);
    gl_FragColor = vec4(mix(muted,paint,focus),1.);
    #include <colorspace_fragment>
  }
`

const uvVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const flowFragment = `
  uniform float t;
  uniform float direction;
  varying vec2 vUv;
  void main() {
    float u = direction < 0. ? 1. - vUv.x : vUv.x;
    float pulse = pow(fract(u * 2.0 - t * 1.4),2.);
    vec3 color = mix(vec3(.92,.115,.005),vec3(1.,.68,.1), pulse);
    gl_FragColor = vec4(color,1.);
    #include <colorspace_fragment>
  }
`

const shadowFragment = `
  varying vec2 vUv;
  void main(){
    float a = 1. - smoothstep(.08,.50,length(vUv-.5));
    gl_FragColor = vec4(0.,.01,.02,.33*a*a);
    #include <colorspace_fragment>
  }
`

function Component({ part, on }: { part: Part; on: boolean }) {
  const geometry = useMemo(() => makePart(part), [part])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh name={part} position={centers[part]} geometry={geometry}>
      <shaderMaterial
        vertexColors
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={{ focus: { value: on ? 1 : 0 } }}
      />
    </mesh>
  )
}

function Energy({ link, reverse }: { link: (typeof connections)[number]; reverse: boolean }) {
  const curve = useMemo(
    () => new CatmullRomCurve3(link.points.map((point) => new Vector3(...point))),
    [link],
  )
  const shader = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ t: { value: 0 }, direction: { value: reverse ? -1 : 1 } }),
    [reverse],
  )
  useFrame((_, dt) => {
    if (shader.current) shader.current.uniforms.t.value += Math.min(0.08, dt)
  })
  return (
    <mesh>
      <tubeGeometry args={[curve, 32, 0.066, 10, false]} />
      <shaderMaterial
        ref={shader}
        vertexShader={uvVertex}
        fragmentShader={flowFragment}
        uniforms={uniforms}
      />
    </mesh>
  )
}

const contact: [number, number, number, number][] = [
  [-3.8, 0, 3.12, 6.43],
  [-0.4, -1.2, 4.5, 5.1],
  [-0.35, 1.7, 3.9, 2.9],
  [2.36, 0, 5.44, 3.6],
  [3.4, -2.48, 3.21, 1.86],
  [3.4, 2.48, 3.21, 1.86],
]

function Assembly({ mode, onReady }: { mode: Mode; onReady: () => void }) {
  const painted = useRef(false)
  useFrame(() => {
    if (!painted.current) {
      painted.current = true
      onReady()
    }
  })
  const width = useThree((state) => state.size.width)
  const flows: readonly string[] = paths[mode]
  // Keep 2D leader lines registered by using one constant orthographic drawing scale.
  return (
    <group scale={(width * 82) / 960}>
      <group position={[0, -0.7, 0]}>
        {contact.map(([x, z, w, d], i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.13, z]}>
            <planeGeometry args={[w, d]} />
            <shaderMaterial
              vertexShader={uvVertex}
              fragmentShader={shadowFragment}
              transparent
              depthWrite={false}
            />
          </mesh>
        ))}
        {parts.map((part) => (
          <Component key={part} part={part} on={selectedParts[mode].includes(part)} />
        ))}
        {connections.map((link, i) =>
          flows.includes(link.path) ? (
            <Energy key={i} link={link} reverse={mode === 'charge' && link.path === 'battery'} />
          ) : null,
        )}
      </group>
    </group>
  )
}

export default function HybridScene({
  mode,
  running,
  onReady,
}: {
  mode: Mode
  running: boolean
  onReady: () => void
}) {
  return (
    <Canvas
      orthographic
      camera={{ position: [-336, 588, 784], zoom: 1, near: 1, far: 3000 }}
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true }}
      frameloop={running ? 'always' : 'demand'}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <Assembly mode={mode} onReady={onReady} />
    </Canvas>
  )
}
