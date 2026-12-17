import { Group, MathUtils } from 'three'
import { Builder, materials, type Palette } from './shape'
import { cabin, cockpit } from './cabin'
import { shell, hinge } from './shell'
import { wheels } from './wheels'
import { central, ends, spoiler } from './fascia'

export type VehicleSettings = {
  color: string
  carbon: boolean
  lights: boolean
  doors: number
  wing: number
}
type Rig = { m: Palette; doors: Group[]; wing: Group }
const rigs = new WeakMap<Group, Rig>()

function mirror(group: Group, parent: Group) {
  const copy = group.clone()
  copy.name = group.name + '.right'
  copy.scale.z = -1
  parent.add(group, copy)
  return [group, copy]
}
export function createVehicle(): Group {
  const root = new Group()
  root.name = 'APEX.P1'
  root.scale.x = 1.012
  const m = materials()
  m.lcd.emissiveIntensity = 1.1
  const body = new Builder(),
    door = new Builder(),
    foil = new Builder(),
    center = new Builder()
  shell(body, door, m)
  ends(body, m)
  cabin(body, door, m)
  wheels(body, m)
  central(center, m)
  cockpit(center, m)
  spoiler(foil, m)
  root.add(center.bake('Center'))
  mirror(body.bake('Chassis'), root)
  const wing = new Group()
  wing.name = 'ActiveWing'
  mirror(foil.bake('Wing'), wing)
  root.add(wing)
  const pivot = new Group()
  pivot.name = 'Hinge'
  const panel = door.bake('Dihedral')
  panel.position.set(-hinge, -0.732, -0.672)
  pivot.add(panel)
  const doors = mirror(pivot, root)
  doors[0].position.set(hinge, 0.732, 0.672)
  doors[1].position.set(hinge, 0.732, -0.672)
  rigs.set(root, { m, doors, wing })
  return root
}
export function configureVehicle(root: Group, settings: VehicleSettings) {
  const rig = rigs.get(root)
  if (!rig) return
  const { m, doors, wing } = rig
  const t = MathUtils.clamp(settings.doors, 0, 1)
  for (const [i, d] of doors.entries()) {
    const sign = i === 0 ? 1 : -1
    d.rotation.set(sign * 0.19 * t, sign * 0.46 * t, -1.226 * t, 'ZYX')
  }
  wing.position.y = 0.24 * MathUtils.clamp(settings.wing, 0, 1)
  const { lights, carbon, color } = settings
  m.drl.emissiveIntensity = lights ? 4.5 : 0
  m.drl.color.set(lights ? 0xeaf4ff : 0x606875)
  m.beam.emissiveIntensity = lights ? 5 : 0
  m.beam.color.set(lights ? 0xf2f6ff : 0x344053)
  m.tail.emissiveIntensity = lights ? 1.6 : 0.028
  m.marker.emissiveIntensity = lights ? 0.94 : 0.02
  if (carbon !== !!m.paint.map) {
    m.paint.map = carbon ? m.carbon.map : null
    m.paint.needsUpdate = true
  }
  m.paint.color.set(carbon ? 0x343841 : color)
  m.paint.metalness = carbon ? 0.38 : 0.52
}
