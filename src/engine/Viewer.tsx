import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, MathUtils, PMREMGenerator, SRGBColorSpace, Vector3 } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildAssembly, loadAssembly, release, setPose, type Assembly } from './assembly'
import { clearance } from './parts'

export type Command = 'reset' | 'left' | 'right' | 'in' | 'out' | 'frame'
type Props = {
  active: boolean
  progress: number
  reduced: boolean
  speed: number
  motion: boolean
  focus: string | null
  isolated: boolean
  command: { name: Command }
  hover: string | null
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
  onError: () => void
}

function Studio({ onError }: { onError: () => void }) {
  const { gl, scene, invalidate } = useThree()
  useEffect(() => {
    gl.domElement.addEventListener('webglcontextlost', onError)
    const generator = new PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const target = generator.fromScene(room, 0, 0.1, 100, { size: 64 })
    room.dispose()
    generator.dispose()
    scene.environment = target.texture
    scene.environmentIntensity = 1.05
    invalidate()
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', onError)
      scene.environment = null
      target.dispose()
    }
  }, [gl, scene, invalidate, onError])
  return (
    <>
      <hemisphereLight args={['#fffefa', '#a3a4ae', 0.68]} />
      <directionalLight position={[4, 7, 2]} intensity={2.1} color="#fffaf4" />
      <directionalLight position={[-4, 2, -3]} intensity={3.7} color="#cddfff" />
    </>
  )
}

function Contact({ progress }: { progress: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#1d1d2377')
    gradient.addColorStop(0.42, '#26263344')
    gradient.addColorStop(1, '#26263300')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    return texture
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh
      rotation={[-Math.PI * 0.5, 0, 0]}
      position={[0, -0.71 - progress * 1.75, 0]}
      scale={[1 + progress * 0.4, 1, 1]}
    >
      <planeGeometry args={[6.8, 4.9]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={1 - progress * 0.6}
        depthWrite={false}
      />
    </mesh>
  )
}

const home = new Vector3(0.43, 0.375, 1).normalize()
const up = new Vector3(0, 1, 0)

function Model({
  assembly,
  active,
  progress,
  reduced,
  motion,
  speed,
  focus,
  isolated,
  command,
  hover,
  onHover,
  onSelect,
}: Props & { assembly: Assembly }) {
  const { camera, gl, invalidate, size } = useThree()
  const controls = useMemo(() => new OrbitControls(camera), [camera])
  const phase = useRef(0)
  const desired = useMemo(
    () => ({
      direction: home.clone(),
      zoom: 1,
      animating: true,
      snap: true,
      point: new Vector3(),
      position: new Vector3(),
      delta: new Vector3(),
    }),
    [],
  )
  const subject = focus ? assembly.units.get(focus) : undefined
  useEffect(() => {
    function start() {
      desired.animating = false
    }
    controls.connect(gl.domElement)
    controls.enablePan = false
    controls.enableDamping = !reduced
    controls.dampingFactor = 0.145
    controls.maxDistance = 58
    controls.minDistance = 0.35
    controls.rotateSpeed = 0.58
    const redraw = () => invalidate()
    controls.addEventListener('change', redraw)
    controls.addEventListener('start', start)
    controls.update()
    return () => {
      controls.removeEventListener('change', redraw)
      controls.removeEventListener('start', start)
      controls.dispose()
    }
  }, [controls, desired, gl.domElement, invalidate, reduced])

  useEffect(() => {
    if (command.name === 'frame' || command.name === 'reset') {
      if (command.name === 'frame' && subject)
        desired.direction.set(...subject.part.camera).normalize()
      else desired.direction.copy(home)
      desired.zoom = 1
    } else {
      desired.direction.copy(camera.position).sub(controls.target).normalize()
      if (command.name === 'left' || command.name === 'right')
        desired.direction.applyAxisAngle(up, command.name === 'left' ? -0.46 : 0.46)
      if (command.name === 'in' || command.name === 'out')
        desired.zoom = MathUtils.clamp(
          desired.zoom * (command.name === 'in' ? 0.8 : 1.25),
          0.3,
          2.4,
        )
    }
    desired.animating = true
    invalidate()
  }, [command, camera, controls, desired, subject, invalidate])

  useEffect(() => {
    desired.animating = true
    invalidate()
  }, [size, desired, isolated, progress, invalidate])

  useEffect(() => {
    for (const { part, finishes, object } of assembly.units.values()) {
      const chosen = part.id === focus
      const hide = (isolated && !chosen) || (motion && !chosen && clearance.has(part.kind))
      object.visible = !hide
      const cutaway =
        !!subject &&
        !chosen &&
        !isolated &&
        progress < 0.41 &&
        ['rotation', 'timing'].includes(subject.part.system) &&
        clearance.has(part.kind)
      for (const material of finishes) {
        material.emissive.setHex(
          hover === part.id ? 0xb74102 : chosen && !isolated ? 0x853300 : 0x000000,
        )
        if (!material.userData.defaultState)
          material.userData.defaultState = {
            transparent: material.transparent,
            opacity: material.opacity,
            depthWrite: material.depthWrite,
          }
        Object.assign(
          material,
          cutaway
            ? { transparent: true, opacity: 0.065, depthWrite: false }
            : material.userData.defaultState,
        )
      }
    }
    invalidate()
  }, [assembly, focus, hover, isolated, motion, subject, progress, invalidate])

  useFrame((_, dt) => {
    if (!active) return
    const delta = Math.min(dt, 0.052)
    if (motion) phase.current += delta * speed * 3.55
    else phase.current = 0
    for (const { object, part } of assembly.units.values())
      setPose(object, part, progress, phase.current)
    if (desired.animating) {
      const { point, position, direction, zoom } = desired
      const aspect = size.width / size.height
      let halfHeight = Math.max(2.14 + 2.3 * progress, (2.91 + 2.42 * progress) / aspect)
      point.set(0, 0.58 + 0.23 * progress, 0)
      if (subject) {
        point
          .copy(subject.center)
          .applyQuaternion(subject.object.quaternion)
          .add(subject.object.position)
        halfHeight = (subject.radius * (isolated ? 1.16 : 1.77)) / Math.min(1, aspect)
      }
      const distance = (zoom * halfHeight) / Math.tan(MathUtils.degToRad(15))
      position.copy(point).addScaledVector(direction, distance)
      const alpha = reduced || desired.snap ? 1 : 1 - Math.exp(-10 * delta)
      controls.target.lerp(point, alpha)
      camera.position.lerp(position, alpha)
      desired.snap = false
      if (
        camera.position.distanceToSquared(position) < 0.00005 &&
        controls.target.distanceToSquared(point) < 0.00005
      )
        desired.animating = false
    }
    controls.update()
    if (motion || desired.animating) invalidate()
  })

  function identify(e: ThreeEvent<PointerEvent | MouseEvent>) {
    if (!e.object.parent?.visible || e.object.userData.engineId === undefined) return
    e.stopPropagation()
    return e.object.userData.engineId as string
  }
  return (
    <>
      <primitive
        object={assembly.group}
        dispose={null}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          const id = identify(e)
          if (id && e.pointerType === 'mouse') onHover(id)
        }}
        onPointerOut={() => onHover(null)}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          const id = identify(e)
          if (id && e.delta < 5) onSelect(id)
        }}
      />
      {!isolated && <Contact progress={progress} />}
    </>
  )
}

function AssemblyView(props: Props) {
  const [assembly, setAssembly] = useState<Assembly | null>(null)
  const { onError } = props
  useEffect(() => {
    let mounted = true
    let model: Assembly | undefined
    const path = import.meta.env.VITE_ENGINE_GLB as string | undefined
    const setup = async () => {
      const next = path ? await loadAssembly(import.meta.env.BASE_URL + path) : buildAssembly()
      if (!mounted) release(next.group)
      else {
        model = next
        setAssembly(next)
      }
    }
    void setup().catch(() => {
      if (mounted) onError()
    })
    return () => {
      mounted = false
      if (model) release(model.group)
    }
  }, [onError])
  return assembly ? <Model {...props} assembly={assembly} /> : null
}

export default function Viewer(props: Props) {
  return (
    <Canvas
      camera={{ position: [3.2, 3.4, 7.45], fov: 30, near: 0.02, far: 100 }}
      dpr={[
        1,
        typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 1.25 : 1.75,
      ]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={props.active ? 'demand' : 'never'}
    >
      <Studio onError={props.onError} />
      <AssemblyView {...props} />
    </Canvas>
  )
}
