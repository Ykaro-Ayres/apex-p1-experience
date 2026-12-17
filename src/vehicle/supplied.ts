import { Group, Mesh, MeshStandardMaterial, MathUtils } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { type VehicleSettings } from './index'

let cached: Promise<Group | null> | undefined

// Both chapters may be on screen at once. Decode once, share immutable buffers
// and textures, and give each scene its own transform and material state.
export function loadSuppliedCar(url: string) {
  return (cached ??= new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(url)
    .then(({ scene }) => {
      const nodes = ['Chassis', 'Wing', 'DoorL', 'DoorR']
      if (!nodes.every((name) => scene.getObjectByName(name))) throw Error('Missing vehicle nodes')
      const names = new Set<string>()
      scene.traverse((node) => {
        if (node instanceof Mesh && node.material instanceof MeshStandardMaterial)
          names.add(node.material.name)
      })
      if (!['Paint', 'Carbon', 'DRL', 'Beam', 'Tail', 'Marker'].every((name) => names.has(name)))
        throw Error('Missing vehicle materials')
      return scene
    })
    .catch((error: unknown) => {
      console.warn('APEX: using the procedural car.', error)
      return null
    }))
}

export function instantiateSuppliedCar(source: Group) {
  const root = source.clone()
  const materials = new Map<string, MeshStandardMaterial>()
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return
    const original = node.material as MeshStandardMaterial
    if (!materials.has(original.name)) {
      const copy = original.clone()
      if (copy.transparent) {
        copy.depthWrite = false
        copy.forceSinglePass = true
      }
      materials.set(copy.name, copy)
    }
    node.material = materials.get(original.name)!
  })
  const left = root.getObjectByName('DoorL')!
  const right = root.getObjectByName('DoorR')!
  const wing = root.getObjectByName('Wing')!
  const base = wing.position.y
  const paint = materials.get('Paint')!
  const weave = materials.get('Carbon')!.map
  const drl = materials.get('DRL')!
  const beam = materials.get('Beam')!
  const tail = materials.get('Tail')!
  const marker = materials.get('Marker')!
  function apply({ doors, wing: lift, lights, color, carbon }: VehicleSettings) {
    const t = MathUtils.clamp(doors, 0, 1)
    left.rotation.set(-0.19 * t, -0.46 * t, -1.226 * t, 'ZYX')
    right.rotation.set(0.19 * t, 0.46 * t, -1.226 * t, 'ZYX')
    wing.position.y = base + MathUtils.clamp(lift, 0, 1) * 0.24
    drl.emissiveIntensity = lights ? 4.5 : 0
    drl.color.set(lights ? 0xeaf4ff : 0x323948)
    beam.emissiveIntensity = lights ? 5 : 0
    beam.color.set(lights ? 0xf2f6ff : 0x344053)
    tail.emissiveIntensity = lights ? 1.6 : 0.028
    marker.emissiveIntensity = lights ? 0.94 : 0.02
    const map = carbon ? weave : null
    if (paint.map !== map) {
      paint.map = map
      paint.needsUpdate = true
    }
    paint.color.set(carbon ? 0xffffff : color)
    paint.metalness = carbon ? 0.38 : 0.52
  }
  return { root, apply, dispose: () => materials.forEach((m) => m.dispose()) }
}
