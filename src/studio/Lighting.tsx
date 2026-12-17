import { useLayoutEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import {
  CanvasTexture,
  DataTexture,
  DataUtils,
  EquirectangularReflectionMapping,
  HalfFloatType,
  LinearFilter,
  RGBAFormat,
} from 'three'

// An HDR light rig in equirectangular coordinates. Each strip is specified in
// degrees of longitude / elevation, and can exceed display white for highlights.
const panels = [
  [-90, 30, 65, 5, 8.5],
  [92, 40, 64, 4.5, 6.5],
  [174, 30, 30, 3, 3.5],
  [0, 38, 30, 11, 3.2],
  [-60, 9, 5, 10, 3.5],
  [137, 14, 7, 16, 3.3],
  [28, 12, 3, 10, 2],
  [90, 8, 32, 1.7, 1.5],
  [-85, 68, 72, 8, 3.5],
] as const

function studioMap() {
  const width = 512
  const height = width / 2
  const data = new Uint16Array(width * height * 4)
  for (let y = 0; y < height; y++) {
    const latitude = (180 * (y + 0.5)) / height - 90
    const ambient =
      latitude < 0
        ? 0.16 * Math.min(1, -latitude / 28)
        : 0.045 + 0.55 * Math.sin((latitude * Math.PI) / 180)
    for (let x = 0; x < width; x++) {
      const longitude = (360 * (x + 0.5)) / width - 180
      let direct = 0
      for (const [cx, cy, w, h, intensity] of panels) {
        const dx = Math.abs(cx - longitude)
        const border = Math.min(w - Math.min(dx, 360 - dx), h - Math.abs(cy - latitude))
        direct += intensity * Math.min(1, Math.max(0, border + 0.5))
      }
      const i = 4 * (x + width * y)
      data[i] = DataUtils.toHalfFloat(ambient * 0.87 + direct)
      data[i + 1] = DataUtils.toHalfFloat(ambient * 0.95 + direct)
      data[i + 2] = DataUtils.toHalfFloat(ambient * 1.15 + direct * 1.04)
      data[i + 3] = DataUtils.toHalfFloat(1)
    }
  }

  const texture = new DataTexture(data, width, height, RGBAFormat, HalfFloatType)
  texture.mapping = EquirectangularReflectionMapping
  texture.magFilter = texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

// Project the static floor occlusion once. Lifting the doors and spoiler
// leaves the four contact patches and underbody in place.
function floorMap() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.translate(512, 256)
  ctx.scale(128, 128)
  const oval = (x: number, y: number, rx: number, ry: number, strength: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx, ry)
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    shadow.addColorStop(0, 'rgba(0,0,0,1)')
    shadow.addColorStop(0.55, 'rgba(0,0,0,.88)')
    shadow.addColorStop(0.82, 'rgba(0,0,0,.28)')
    shadow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = strength
    ctx.fillStyle = shadow
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  oval(0, 0, 3.68, 2, 0.24)
  oval(0, 0, 3.15, 1.43, 0.58)
  for (const end of [-1, 1]) {
    oval(end * 0.77, 0, 1.89, 1.07, 0.96)
    for (const side of [-1, 1]) {
      oval(end > 0 ? 1.295 : -1.49, side * 0.81, 0.53, 0.37, 0.65)
      oval(end > 0 ? 1.295 : -1.49, side * 0.81, 0.27, 0.21, 1)
    }
  }
  return new CanvasTexture(canvas)
}

export function Lighting({ light = false, aero = false }: { light?: boolean; aero?: boolean }) {
  const scene = useThree((state) => state.scene)
  const environment = useMemo(studioMap, [])
  const shadow = useMemo(floorMap, [])

  useLayoutEffect(() => {
    scene.environment = environment
    return () => {
      scene.environment = null
      environment.dispose()
      shadow.dispose()
    }
  }, [environment, scene, shadow])

  useLayoutEffect(() => {
    scene.environmentIntensity = light ? 1.25 : aero ? 0.68 : 0.93
  }, [light, aero, scene])

  return (
    <>
      <hemisphereLight args={['#ebf3ff', '#4d525e', light ? 0.7 : 0.35]} />
      <directionalLight position={[4, 6, 3]} color="#fff5eb" intensity={light ? 1.45 : 1.1} />
      <directionalLight position={[-3, 3, -5]} color="#cadaff" intensity={aero ? 2.15 : 1.9} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.002}>
        <planeGeometry args={[8, 4]} />
        <meshBasicMaterial map={shadow} transparent opacity={light ? 0.83 : 1} depthWrite={false} />
      </mesh>
    </>
  )
}
