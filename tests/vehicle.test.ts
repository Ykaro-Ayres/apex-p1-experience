import { expect, test } from 'vitest'
import { Mesh, MeshPhysicalMaterial } from 'three'
import { createVehicle, configureVehicle } from '../src/vehicle'
import { finishes } from '../src/studio/setup'

test('all seven finishes update the physical body material and preserve geometry', () => {
  const vehicle = createVehicle()
  const body = vehicle.getObjectByName('Chassis.body') as Mesh
  expect(body.isMesh).toBe(true)
  const paint = body.material as MeshPhysicalMaterial
  expect(paint.isMeshPhysicalMaterial).toBe(true)
  const geometry = body.geometry
  for (const finish of finishes) {
    configureVehicle(vehicle, {
      color: finish.color,
      carbon: !!finish.carbon,
      lights: true,
      wing: 0,
      doors: 0,
    })
    if (finish.carbon) expect(paint.map).toBeTruthy()
    else expect(paint.color.getHexString()).toBe(finish.color.slice(1))
    expect(body.geometry).toBe(geometry)
  }
  expect(finishes).toHaveLength(7)
})

test('repeated door and spoiler actuation uses absolute transforms', () => {
  const vehicle = createVehicle()
  const update = (position: number) =>
    configureVehicle(vehicle, {
      color: '#ff8000',
      carbon: false,
      lights: false,
      wing: position,
      doors: position,
    })
  const wing = vehicle.getObjectByName('ActiveWing')!
  const hinge = vehicle.getObjectByName('Hinge')!
  for (let i = 0; i < 30; i++) {
    update(1)
    expect(wing.position.y).toBeCloseTo(0.24)
    expect(hinge.rotation.z).toBeLessThan(-1)
    update(0)
    expect(wing.position.y).toBe(0)
    expect(hinge.quaternion.angleTo(hinge.quaternion.clone().identity())).toBeCloseTo(0)
  }
})
