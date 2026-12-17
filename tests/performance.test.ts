import { describe, expect, it } from 'vitest'
import { AccelerationRun, outputAt } from '../src/performance/dynamics'

describe('Performance Lab', () => {
  it('does not start a timer or move with the starter alone', () => {
    const run = new AccelerationRun()
    const armed = run.read()
    run.advance(5, false)
    expect(run.read()).toEqual(armed)
    expect(armed).toMatchObject({ speed: 0, gear: 1, rpm: 900, power: 0, elapsed: 0 })
  })

  it('respects the combined power and torque envelope throughout the rpm range', () => {
    for (let rpm = 0; rpm <= 8500; rpm += 100) {
      const { torque, power } = outputAt(rpm)
      expect(torque).toBeLessThanOrEqual(900)
      expect(power).toBeLessThanOrEqual(916.0001)
      expect(power * 735.49875).toBeCloseTo((torque * rpm * Math.PI) / 30)
    }
    expect(outputAt(4500).torque).toEqual(900)
    expect(outputAt(7500).power).toBeCloseTo(916)
  })

  it('shifts through seven gears, briefly cuts torque and holds the electronic ceiling', () => {
    const run = new AccelerationRun()
    const gears = new Set<number>()
    let seenShift = false
    for (let i = 0; i < 650; i++) {
      run.advance(0.05, true)
      const { gear, speed, rpm, power, torque } = run.read()
      gears.add(gear)
      if (gear > 1 && power === 0) seenShift = true
      expect(speed).toBeLessThanOrEqual(350)
      expect(rpm).toBeLessThan(8500)
      expect(torque).toBeLessThanOrEqual(900.0001)
      expect(power).toBeLessThanOrEqual(916.0001)
    }
    expect([...gears]).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(seenShift).toBe(true)
    expect(run.read().speed).toBeCloseTo(350)
    // Regression targets for this model only, rounded to 0.01 s.
    expect(run.read().splits.map((v) => v?.toFixed(2))).toEqual(['2.87', '6.66', '15.20'])
  })

  it('uses fixed time steps and produces the same result at different update rates', () => {
    const at24 = new AccelerationRun()
    const at120 = new AccelerationRun()
    for (let i = 0; i < 24 * 20; i++) at24.advance(1 / 24, true)
    for (let i = 0; i < 120 * 20; i++) at120.advance(1 / 120, true)
    expect(at24.read()).toEqual(at120.read())
  })

  it('brakes to rest, keeps completed splits and times a fresh launch independently', () => {
    const run = new AccelerationRun()
    run.advance(4, true)
    const first = run.read().splits[0]
    expect(first).toBeGreaterThan(0)
    run.advance(2, false)
    expect(run.read().speed).toBeLessThan(100)
    run.advance(8, false)
    expect(run.read()).toMatchObject({ speed: 0, gear: 1, rpm: 900, splits: [first, null, null] })
    run.advance(1, true)
    expect(run.read().splits[0]).toBeNull()
    run.advance(3, true)
    expect(run.read().splits[0]).toEqual(first)
  })
})
