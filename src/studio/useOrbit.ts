import { useLayoutEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import type { OrbitInput, Pose, View } from './setup'

type Orbit = {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  distance: number
  width: number
  height: number
  zoom: number
}

function frame(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  distance: number,
  width: number,
  height: number,
): Orbit {
  return { x, y, z, yaw, pitch, distance, width, height, zoom: 1 }
}

const shots: Record<View, Orbit> = {
  front: frame(0.13, 0.62, 0, 0.61, 0.18, 10.2, 6.12, 2.35),
  side: frame(0, 0.62, 0, 0, 0.075, 14, 6.1, 1.96),
  rear: frame(-0.14, 0.62, 0, -0.86, 0.19, 9.5, 6.04, 2.42),
  top: frame(0, 0.55, 0, 0, 1.569, 13.5, 6.12, 2.8),
  cockpit: frame(0.58, 0.62, 0.13, -1.26, 0.435, 0.973, 1.62, 1.08),
  intake: frame(-0.5, 0.57, 0.77, 0.48, 0.1, 3.2, 2.6, 1.06),
  diffuser: frame(-2.01, 0.41, 0.03, -1.41, 0.08, 4.2, 3.1, 1.1),
  spoiler: frame(-1.91, 0.84, 0.02, -0.93, 0.3, 4.3, 3.6, 1.45),
}

// The left-hand-drive FBX has a different seating position from the fallback.
const drivingSeat = frame(0.46, 0.7, -0.175, -1.32, 0.31, 0.85, 1.16, 0.73)
const axes = Object.keys(shots.front) as Array<keyof Orbit>

export function useOrbit(
  pose: Pose,
  input: RefObject<OrbitInput | null>,
  reduced: boolean,
  markers: RefObject<HTMLDivElement | null>,
  wing: RefObject<number>,
  doors: RefObject<number>,
  supplied: boolean,
) {
  const shot = supplied && pose.view === 'cockpit' ? drivingSeat : shots[pose.view]
  const current = useRef({ ...shot })
  const destination = useRef({ ...shot })
  const invalidate = useThree((state) => state.invalidate)
  const aim = useRef(new Vector3())
  const point = useRef(new Vector3())

  useLayoutEffect(() => {
    const previousYaw = current.current.yaw
    // Use the closest equivalent orientation when changing views after a spin.
    const turns = Math.round((previousYaw - shot.yaw) / (2 * Math.PI))
    destination.current = { ...shot, yaw: shot.yaw + turns * 2 * Math.PI }
    invalidate()
  }, [pose, invalidate, shot])

  useLayoutEffect(() => {
    input.current = (yaw, pitch, zoom) => {
      const next = destination.current
      if (yaw || pitch) {
        if (next.distance < 6) {
          // Orbit the entire car when leaving a detail, not the headlight itself.
          const angle = next.yaw
          const zoom = next.zoom
          Object.assign(next, shots.front, { yaw: angle, zoom })
        }
        next.pitch = MathUtils.clamp(next.pitch + pitch, 0.013, 1.569)
        next.yaw += yaw
      }
      next.zoom = MathUtils.clamp(next.zoom * zoom, 0.68, 3.25)
      invalidate()
    }
    return () => {
      input.current = null
    }
  }, [input, invalidate])

  useFrame(({ camera, size }, delta) => {
    if (!('isPerspectiveCamera' in camera)) return
    const target = destination.current
    const live = current.current
    const fraction = reduced ? 1 : 1 - Math.exp(-Math.min(delta, 0.08) * 10.5)
    let settling = false
    for (const axis of axes) {
      const difference = target[axis] - live[axis]
      if (Math.abs(difference) > 0.0001 && fraction < 1) {
        live[axis] += difference * fraction
        settling = true
      } else {
        live[axis] = target[axis]
      }
    }

    // Fit both axes so switching to a portrait viewport still shows the entire car.
    const aspect = size.width / size.height
    const open = doors.current * MathUtils.smoothstep(live.distance, 4.5, 7)
    const span = Math.max(
      live.height * (1 + open * 0.16),
      (live.width * (size.width < 660 && live.distance > 6 ? 0.9 : 1) * (1 + open * 0.07)) / aspect,
    )
    const halfFov = Math.atan(span / (2 * live.distance * live.zoom))
    camera.fov = MathUtils.radToDeg(2 * halfFov)
    camera.updateProjectionMatrix()
    aim.current.set(live.x, live.y + open * 0.2, live.z)
    camera.position.setFromSphericalCoords(live.distance, Math.PI / 2 - live.pitch, live.yaw)
    camera.position.add(aim.current)
    camera.lookAt(aim.current)
    camera.updateMatrixWorld()
    if (settling) invalidate()

    const parent = markers.current
    if (!parent) return
    const s = Math.sign(camera.position.z) || 1
    const previous: number[][] = []
    for (const child of parent.children) {
      if (!(child instanceof HTMLElement)) continue
      const id = child.dataset.area
      if (id === 'intake') point.current.set(-0.65, 0.57, s * 0.93)
      else if (id === 'diffuser') point.current.set(-2.18, 0.23, s * 0.59)
      else point.current.set(-2.1, 0.92 + wing.current * 0.24, s * 0.61)
      point.current.project(camera)
      const x = ((point.current.x + 1) * size.width) / 2
      const y = ((1 - point.current.y) * size.height) / 2
      const outside = x < 24 || y < 24 || x > size.width - 24 || y > size.height - 24
      const obscured =
        (id === 'intake' && Math.abs(Math.cos(live.yaw)) < 0.39) ||
        (id !== 'intake' && Math.sin(live.yaw) > 0.3)
      const overlap = previous.some(([a, b]) => Math.hypot(a - x, b - y) < 44)
      child.hidden = outside || obscured || overlap
      if (child.hidden) continue
      previous.push([x, y])
      child.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0) translate(-50%, -50%)'
    }
  })
}
