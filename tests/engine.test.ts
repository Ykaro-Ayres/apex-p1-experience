import { describe, expect, it } from 'vitest'
import { Group, Mesh } from 'three'
import { linkage, parts, rodLength, transform } from '../src/engine/parts'
import { buildAssembly, release, setPose } from '../src/engine/assembly'

describe('Twin-turbo V8 study', () => {
  it('defines complete independently addressable components', () => {
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length)
    expect(new Set(parts.map((p) => p.mesh)).size).toBe(parts.length)
    expect(parts.filter((p) => p.kind === 'piston')).toHaveLength(8)
    for (const part of parts) {
      expect(part.dependencies.every((id) => parts.some((p) => p.id === id))).toBe(true)
      expect(part.description.every((text) => text.length > 15)).toBe(true)
      expect(part.source).toMatch(/^https:/)
    }
  })
  it('maintains the wrist-pin distance and crank offset through a four-stroke cycle', () => {
    for (const side of [-1, 1] as const)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 80; j++) {
          const { pin, crown, angle } = linkage(i, side, (j * Math.PI) / 20)
          expect(pin[0] - Math.sin(angle) * rodLength).toBeCloseTo(crown[0], 10)
          expect(pin[1] + Math.cos(angle) * rodLength).toBeCloseTo(crown[1], 10)
          expect(pin[2]).toEqual(crown[2])
        }
  })
  it('returns every mesh to the exact bind pose after repeated cycles', () => {
    const assembly = buildAssembly()
    let triangles = 0
    for (const { part, object, radius } of assembly.units.values()) {
      const mesh = object.children[0] as Mesh
      expect(mesh.isMesh).toBe(true)
      expect(mesh.geometry.attributes.color.count).toEqual(mesh.geometry.attributes.position.count)
      expect(radius).toBeGreaterThan(0)
      triangles += mesh.geometry.index!.count / 3
      object.updateMatrix()
      const rest = object.matrix.toArray()
      for (let step = 0; step < 10; step++) {
        setPose(object, part, 1, 0)
        const { x, y, z } = transform(part, 1, 0)
        expect([x, y, z]).toEqual(part.origin.map((v, i) => v + part.travel[i]))
        setPose(object, part, 0.45, 0)
        setPose(object, part, 0, Math.PI * 0.6)
        setPose(object, part, 0, 0)
        object.updateMatrix()
        expect(object.matrix.toArray()).toEqual(rest)
      }
    }
    expect(triangles).toBeLessThan(250000)
    release(assembly.group)
  })
  it('rejects incomplete GLB hierarchies instead of mismatching parts', () => {
    expect(() => buildAssembly(new Group())).toThrow('Missing engine nodes')
  })
})
