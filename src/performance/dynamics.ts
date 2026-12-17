// SI internally. The only manufacturer targets used as limits are the combined
// torque, combined power and electronic speed ceiling. See docs/PERFORMANCE.md.
const dt = 1 / 200
const mass = 1540
const rolling = 0.014
const gravity = 9.80665
const dragArea = 0.89
const airDensity = 1.225
const wheelRadius = 0.339
const finalDrive = 3.31
const gears = [3.3, 2.25, 1.71, 1.35, 1.12, 0.95, 0.83]
const efficiency = 0.89
const speedLimit = 350 / 3.6
const psInWatts = 735.49875
const idleRpm = 900
const launchRpm = 2800
const upshiftRpm = 8100
const shiftDuration = 0.09

// Illustrative full-throttle combined torque envelope, indexed by crank rpm.
const curve = [
  [0, 0],
  [900, 420],
  [1700, 650],
  [2800, 795],
  [4000, 900],
  [6200, 900],
  [7500, 860],
  [8100, 770],
  [8500, 635],
] as const

function angularSpeed(rpm: number) {
  return (rpm * Math.PI) / 30
}

export function outputAt(rpm: number) {
  for (let i = 1; i < curve.length; i++) {
    const [end, b] = curve[i]
    if (rpm > end) continue
    const [start, a] = curve[i - 1]
    const request = a + (b - a) * ((rpm - start) / (end - start))
    const torque = rpm > 0 ? Math.min(request, (916 * psInWatts) / angularSpeed(rpm)) : 0
    return { torque, power: (torque * angularSpeed(rpm)) / psInWatts }
  }
  return { torque: 0, power: 0 }
}

export const checkpoints = [100, 200, 300] as const

export interface Readout {
  speed: number
  rpm: number
  gear: number
  power: number
  torque: number
  elapsed: number
  splits: (number | null)[]
}

export const stopped: Readout = {
  speed: 0,
  rpm: 0,
  gear: 0,
  power: 0,
  torque: 0,
  elapsed: 0,
  splits: checkpoints.map(() => null),
}

function ratio(index: number) {
  return gears[index] * finalDrive
}

function coupledRpm(velocity: number, index: number) {
  return (velocity * ratio(index) * 30) / (Math.PI * wheelRadius)
}

/** Fixed 5 ms integration. Calling read() never advances the drivetrain. */
export class AccelerationRun {
  private velocity = 0
  private rpm = idleRpm
  private gear = 0
  private shift = 0
  private pedal = 0
  private torque = 0
  private leftOver = 0
  private clock = 0
  private times = [...stopped.splits]

  read(): Readout {
    return {
      speed: this.velocity * 3.6,
      rpm: this.rpm,
      gear: this.gear + 1,
      torque: this.torque,
      power: (this.torque * angularSpeed(this.rpm)) / psInWatts,
      elapsed: this.clock,
      splits: [...this.times],
    }
  }

  advance(seconds: number, pressed: boolean) {
    if (!Number.isFinite(seconds) || seconds <= 0) return
    this.leftOver += seconds
    while (this.leftOver >= dt - 1e-10) {
      this.step(pressed)
      this.leftOver -= dt
    }
  }

  private step(pressed: boolean) {
    if (this.velocity === 0 && pressed && this.pedal === 0) {
      this.clock = 0
      this.times = checkpoints.map(() => null)
    }
    this.pedal = Math.max(0, Math.min(1, this.pedal + (pressed ? 8 : -12) * dt))

    if (this.shift <= 0) {
      const sync = coupledRpm(this.velocity, this.gear)
      if (pressed && sync >= upshiftRpm && this.gear + 1 < gears.length) {
        this.gear++
        this.shift = shiftDuration
      } else if (!pressed && sync < 3700 && this.gear > 0) {
        this.gear--
      }
    }

    const clutch = idleRpm + (launchRpm - idleRpm) * this.pedal
    const target = Math.max(clutch, coupledRpm(this.velocity, this.gear))
    if (this.shift > 0) {
      this.rpm += (target - this.rpm) * Math.min(1, dt / this.shift)
      this.shift -= dt
    } else {
      this.rpm = target
    }

    const wheelFactor = (ratio(this.gear) * efficiency) / wheelRadius
    const request = this.shift > 0 ? 0 : outputAt(this.rpm).torque * this.pedal * wheelFactor
    const drag = (airDensity * dragArea * this.velocity ** 2) / 2
    const brake = pressed ? 0 : (1 - this.pedal) * 0.65 * gravity * mass
    const resistance = drag + rolling * gravity * mass + brake
    // At the limiter the governor supplies just enough thrust to offset drag.
    const limit = resistance + ((speedLimit - this.velocity) * mass) / dt
    const force = Math.min(request, mass * gravity * 1.06, limit)
    this.torque = force / wheelFactor

    const previous = this.velocity
    this.velocity = Math.max(0, Math.min(speedLimit, previous + ((force - resistance) / mass) * dt))
    if (!pressed && this.velocity === 0) {
      this.rpm = idleRpm
      this.pedal = 0
      this.torque = 0
    }
    if (previous === 0 && this.velocity === 0) return
    for (const [i, speed] of checkpoints.entries()) {
      const threshold = speed / 3.6
      if (this.times[i] == null && previous < threshold && threshold <= this.velocity) {
        this.times[i] = this.clock + dt * ((threshold - previous) / (this.velocity - previous))
      }
    }
    this.clock += dt
  }
}
