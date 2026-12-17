// Original harmonic synthesis. No samples are downloaded or played back here.
export class EngineTone {
  private context = new AudioContext()
  private master = this.context.createGain()
  private exhaust = this.context.createBiquadFilter()
  private engine = this.context.createOscillator()
  private whistle = this.context.createOscillator()
  private turbo = this.context.createGain()
  private fadeTimer?: number

  constructor() {
    const ctx = this.context
    // Four exhaust pulses per revolution dominate the resonances of a four-stroke V8.
    const amplitudes = new Float32Array([
      0, 0.17, 0.37, 0.13, 1, 0.04, 0.32, 0.07, 0.58, 0.08, 0.23, 0.09, 0.31, 0.03, 0.17, 0.04,
      0.12,
    ])
    this.engine.setPeriodicWave(
      ctx.createPeriodicWave(new Float32Array(amplitudes.length), amplitudes),
    )
    this.engine.frequency.value = 15
    this.exhaust.type = 'lowpass'
    this.exhaust.frequency.value = 450
    this.whistle.frequency.value = 760
    this.master.gain.value = 0
    this.turbo.gain.value = 0
    this.engine.connect(this.exhaust).connect(this.master)
    this.whistle.connect(this.turbo).connect(this.master)
    this.master.connect(ctx.destination)
    this.engine.start()
    this.whistle.start()
  }

  resume() {
    window.clearTimeout(this.fadeTimer)
    if (this.context.state === 'suspended') void this.context.resume().catch(() => {})
  }

  update(rpm: number, torque: number) {
    const now = this.context.currentTime
    const load = torque / 900
    this.engine.frequency.setTargetAtTime(rpm / 60, now, 0.034)
    this.exhaust.frequency.setTargetAtTime(420 + rpm * 0.09 + load * 1450, now, 0.05)
    this.whistle.frequency.setTargetAtTime(650 + rpm * 0.18, now, 0.12)
    this.turbo.gain.setTargetAtTime(0.024 * load, now, 0.12)
    this.master.gain.setTargetAtTime(0.07 + load * 0.19, now, 0.035)
  }

  silence() {
    window.clearTimeout(this.fadeTimer)
    this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.02)
    this.fadeTimer = window.setTimeout(() => {
      if (this.context.state === 'running') void this.context.suspend().catch(() => {})
    }, 150)
  }

  dispose() {
    window.clearTimeout(this.fadeTimer)
    this.engine.stop()
    this.whistle.stop()
    void this.context.close().catch(() => {})
  }
}
