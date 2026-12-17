import {
  Box3,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
  type Texture,
} from 'three'
import { geometry } from './castings'
import { parts, transform, type Part } from './parts'

export type Unit = {
  object: Group
  part: Part
  finishes: MeshStandardMaterial[]
  radius: number
  center: Vector3
}
export type Assembly = { group: Group; units: Map<string, Unit> }

export function buildAssembly(source?: Group): Assembly {
  const group = new Group()
  const units = new Map<string, Unit>()
  const castings = new Map<string, BufferGeometry>()
  if (source) {
    source.updateMatrixWorld(true)
    const missing = parts.filter((p) => !source.getObjectByName(p.mesh))
    if (missing.length)
      throw new Error('Missing engine nodes: ' + missing.map((p) => p.mesh).join(', '))
  }
  for (const part of parts) {
    const object = new Group()
    object.name = part.mesh
    const finishes: MeshStandardMaterial[] = []
    const imported = source?.getObjectByName(part.mesh)
    if (imported) {
      // A replacement may have its own bind pose. Keep it as a child of the rest transform.
      const container = new Group()
      container.position.set(...part.origin)
      container.rotation.set(...part.rotation)
      container.updateMatrix()
      const node = imported.clone()
      node.matrixAutoUpdate = false
      node.matrix.copy(container.matrix).invert().multiply(imported.matrixWorld)
      node.traverse((child) => {
        if (child instanceof Mesh) {
          const duplicate = (m: Material) => {
            const clone = m.clone()
            if (clone instanceof MeshStandardMaterial) finishes.push(clone)
            return clone
          }
          child.material = Array.isArray(child.material)
            ? child.material.map(duplicate)
            : duplicate(child.material)
          child.userData.engineId = part.id
        }
      })
      object.add(node)
    } else {
      const key = part.kind + part.side
      if (!castings.has(key)) castings.set(key, geometry(part))
      const dark = ['cover', 'intake', 'sump', 'chain'].includes(part.kind)
      const material = new MeshStandardMaterial({
        vertexColors: true,
        metalness: dark ? 0.48 : 0.82,
        roughness: dark ? 0.36 : 0.285,
      })
      const mesh = new Mesh(castings.get(key), material)
      mesh.userData.engineId = part.id
      finishes.push(material)
      object.add(mesh)
    }
    const box = new Box3().setFromObject(object)
    const center = box.getCenter(new Vector3())
    const radius = box.getSize(new Vector3()).length() * 0.5
    units.set(part.id, { object, part, finishes, center, radius })
    setPose(object, part, 0, 0)
    group.add(object)
  }
  return { group, units }
}

export function setPose(object: Group, part: Part, progress: number, time: number) {
  const pose = transform(part, progress, time)
  object.position.set(pose.x, pose.y, pose.z)
  object.rotation.set(part.rotation[0], part.rotation[1], pose.angle)
}

export function release(root: Object3D, releaseMedia = true) {
  const resources = new Set<BufferGeometry | Material | Texture>()
  root.traverse((child) => {
    if (child instanceof Mesh) {
      if (releaseMedia) resources.add(child.geometry)
      const materials = Array.isArray(child.material) ? child.material : [child.material]
      for (const m of materials) {
        resources.add(m)
        if (releaseMedia)
          for (const texture of Object.values(m))
            if ((texture as Texture)?.isTexture) resources.add(texture as Texture)
      }
    }
  })
  resources.forEach((item) => item.dispose())
}

export async function loadAssembly(url: string) {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
  ])
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)
  try {
    const assembly = buildAssembly(scene)
    release(scene, false)
    return assembly
  } catch (error) {
    release(scene)
    throw error
  }
}
