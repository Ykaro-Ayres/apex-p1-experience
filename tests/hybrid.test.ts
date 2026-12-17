import { describe, it, expect } from 'vitest'
import { connections, makePart } from '../src/hybrid/assembly'
import { modes, parts, paths, powerText, selectedParts } from '../src/hybrid/power'

describe('Hybrid powertrain', () => {
  it('matches combined, electric and combustion specifications in both languages', () => {
    for (const pt of [false, true]) {
      const copy = powerText(pt)
      expect(Number(copy.electric.value) + Number(copy.combustion.value)).toBe(
        Number(copy.combined.value),
      )
      expect(copy.combined).toMatchObject({ value: '916', unit: 'PS' })
      expect(copy.charge).toMatchObject({ value: pt ? '4,7' : '4.7', unit: 'kWh' })
    }
  })

  it('separates electric, combustion and charging paths', () => {
    expect(selectedParts.electric).not.toContain('v8')
    expect(selectedParts.combustion).not.toContain('battery')
    expect(paths.charge).toEqual(['generator', 'battery'])
    expect(paths.combined).toContain('drive')
    for (const mode of modes) {
      for (const path of paths[mode]) {
        expect(connections.some((link) => link.path === path)).toBe(true)
      }
    }
  })

  it('builds one finite, colored mesh per major component', () => {
    for (const part of parts) {
      const geometry = makePart(part)
      geometry.computeBoundingSphere()
      expect(geometry.boundingSphere?.radius).toBeGreaterThan(0)
      expect(geometry.boundingSphere?.radius).toBeLessThan(5)
      expect(geometry.attributes.color.count).toBe(geometry.attributes.position.count)
      geometry.dispose()
    }
  })
})
