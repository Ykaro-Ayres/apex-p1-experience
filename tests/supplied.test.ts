import { expect, test } from 'vitest'
import { Group, Mesh, MeshStandardMaterial, Texture } from 'three'
import { instantiateSuppliedCar } from '../src/vehicle/supplied'
import { finishes } from '../src/studio/setup'

function sample() {
  const asset = new Group()
  for (const name of ['Chassis', 'DoorL', 'DoorR', 'Wing']) {
    const group = new Group()
    group.name = name
    asset.add(group)
  }
  for (const name of ['Paint', 'Carbon', 'DRL', 'Beam', 'Tail', 'Marker']) {
    const material = new MeshStandardMaterial({ name })
    if (name === 'Carbon') material.map = new Texture()
    const item = new Mesh(undefined, material)
    item.name = 'sample-' + name
    asset.add(item)
  }
  return asset
}

function material(root: Group, name: string) {
  return (root.getObjectByName('sample-' + name) as Mesh).material as MeshStandardMaterial
}

test('independent P1 finishes and lights in the tunnel and studio', () => {
  const source = sample()
  const studio = instantiateSuppliedCar(source)
  const tunnel = instantiateSuppliedCar(source)
  const paint = material(studio.root, 'Paint')
  for (const f of finishes) {
    studio.apply({ color: f.color, carbon: !!f.carbon, lights: true, doors: 0, wing: 0 })
    if (f.carbon) expect(paint.map).toBe(material(source, 'Carbon').map)
    else expect(paint.color.getHexString()).toBe(f.color.slice(1))
    expect(material(tunnel.root, 'Paint').color.getHexString()).toBe('ffffff')
    expect(material(tunnel.root, 'Paint').map).toBeNull()
  }
  const headlamp = material(studio.root, 'Beam')
  expect(headlamp.emissiveIntensity).toBeGreaterThan(1)
  studio.apply({ color: '#ff7800', carbon: false, lights: false, doors: 0, wing: 0 })
  expect(headlamp.emissiveIntensity).toBe(0)
  expect(paint.map).toBeNull()
  expect(material(tunnel.root, 'Beam').emissiveIntensity).toBe(1)
  studio.dispose()
  tunnel.dispose()
})

test('supplied P1 door pivots stay mirrored and spoiler travel is reversible', () => {
  const source = sample()
  const rig = instantiateSuppliedCar(source)
  const left = rig.root.getObjectByName('DoorL')!
  const right = rig.root.getObjectByName('DoorR')!
  const wing = rig.root.getObjectByName('Wing')!
  const change = (t: number) =>
    rig.apply({ color: '#ff7800', carbon: false, lights: false, doors: t, wing: t })
  for (let cycle = 0; cycle < 10; cycle++) {
    change(1)
    expect(left.rotation.z).toBeLessThan(-1)
    expect(right.rotation.y).toBe(-left.rotation.y)
    expect(wing.position.y).toBeCloseTo(0.24)
    change(0)
    expect(left.rotation.z).toBeCloseTo(0)
    expect(right.rotation.z).toBeCloseTo(0)
    expect(wing.position.y).toBeCloseTo(0)
  }
  rig.dispose()
})
