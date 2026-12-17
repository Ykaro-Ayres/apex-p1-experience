import {
  Component,
  use,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Material, Mesh, Texture, type Group } from 'three'
import { loadSuppliedCar, instantiateSuppliedCar } from '../vehicle/supplied'
import { hasModel, media } from '../services/media'
import { configureVehicle, createVehicle, type VehicleSettings } from '../vehicle'
import { Airflow } from './Airflow'
import { Lighting } from './Lighting'
import type { OrbitInput, Viewer } from './setup'
import { useOrbit } from './useOrbit'

type Props = Viewer & {
  input: RefObject<OrbitInput | null>
  markers: RefObject<HTMLDivElement | null>
  compact: boolean
}

function disposeVehicle(root: Group) {
  const materials = new Set<Material>()
  const textures = new Set<Texture>()
  root.traverse((child) => {
    if (!(child instanceof Mesh)) return
    child.geometry.dispose()
    const list = Array.isArray(child.material) ? child.material : [child.material]
    list.forEach((material) => materials.add(material))
  })
  materials.forEach((material) => {
    for (const value of Object.values(material)) {
      if (value instanceof Texture) textures.add(value)
    }
    material.dispose()
  })
  textures.forEach((texture) => texture.dispose())
}

function originalStudy() {
  const root = createVehicle()
  return {
    root,
    apply: (settings: VehicleSettings) => configureVehicle(root, settings),
    dispose: () => disposeVehicle(root),
  }
}

function Driver(
  props: Props & { source: Group | null; onModel: (model: 'glb' | 'study') => void },
) {
  const { source, onModel } = props
  const { input, pose, doors, wing, reduced, markers, finish, lights, active } = props
  const invalidate = useThree((state) => state.invalidate)
  const vehicle = useMemo(
    () => (source ? instantiateSuppliedCar(source) : originalStudy()),
    [source],
  )
  const doorTravel = useRef(Number(doors))
  const wingTravel = useRef(Number(wing))
  const slow = useRef(0)
  const dirty = useRef(true)

  useEffect(() => {
    onModel(source ? 'glb' : 'study')
    return vehicle.dispose
  }, [vehicle, source, onModel])
  useLayoutEffect(() => {
    dirty.current = true
    if (active) invalidate()
  }, [props, active, invalidate])

  useFrame(({ viewport, setDpr }, delta) => {
    const dt = Math.min(delta, 0.08)
    const lift = Number(wing) - wingTravel.current
    const swing = Number(doors) - doorTravel.current
    const moving = !reduced && Math.max(Math.abs(lift), Math.abs(swing)) > 0.001
    if (dirty.current || moving) {
      const fraction = moving ? 1 - Math.exp(-dt * 8) : 1
      doorTravel.current += swing * fraction
      wingTravel.current += lift * fraction
      vehicle.apply({
        color: finish.color,
        carbon: !!finish.carbon,
        lights,
        doors: doorTravel.current,
        wing: wingTravel.current,
      })
      dirty.current = moving
      if (moving) invalidate()
    }
    // Ignore long gaps between demand-driven frames.
    slow.current = delta > 0.044 && delta < 0.35 ? slow.current + 1 : 0
    if (slow.current >= 12 && viewport.dpr > 0.85) {
      setDpr(Math.max(0.85, viewport.dpr * 0.78))
      slow.current = 0
    }
  })
  useOrbit(pose, input, reduced, markers, wingTravel, doorTravel, !!source)

  return <primitive object={vehicle.root} dispose={null} />
}

// WebGL can still fail after detection, e.g. when a browser cannot allocate
// another rendering context. Leave the interactive 2D diagram available.
class ViewBoundary extends Component<{ children: ReactNode; fallback: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.fallback()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function DetectLoss({ fallback }: { fallback: () => void }) {
  const surface = useThree((state) => state.gl.domElement)
  useEffect(() => {
    surface.addEventListener('webglcontextlost', fallback, { once: true })
    return () => surface.removeEventListener('webglcontextlost', fallback)
  }, [surface, fallback])
  return null
}

export default function Scene({
  fallback,
  onModel,
  ...props
}: Props & { fallback: () => void; onModel: (model: 'glb' | 'study') => void }) {
  const source = hasModel ? use(loadSuppliedCar(media('local/p1.glb'))) : null
  const { active, compact, aero, speed, paused, wing, reduced, flow, light } = props
  return (
    <ViewBoundary fallback={fallback}>
      <Canvas
        camera={{ position: [5, 2, 8], near: 0.025, far: 38, fov: 21 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        dpr={[1, compact ? 1.3 : 1.65]}
        frameloop="demand"
      >
        <DetectLoss fallback={fallback} />
        <Lighting light={light} aero={aero} />
        <Driver {...props} source={source} onModel={onModel} />
        {aero && flow && (
          <Airflow {...{ speed, paused: paused || !active, wing, reduced, compact }} />
        )}
      </Canvas>
    </ViewBoundary>
  )
}
