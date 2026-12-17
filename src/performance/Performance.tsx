import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronsRight, Power, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { AccelerationRun, stopped } from './dynamics'
import { OutputGraph, SprintTimes, Tachometer } from './Instruments'
import { EngineTone } from './tone'
import './performance.css'

interface LabProps {
  pt: boolean
  active: boolean
  reduced: boolean
  sound: boolean
  toggleSound: () => void
}

export default function Performance({ pt, active, reduced, sound, toggleSound }: LabProps) {
  const pedal = useRef<HTMLButtonElement>(null)
  const tone = useRef<EngineTone | null>(null)
  const [run, setRun] = useState<AccelerationRun | null>(null)
  const [data, setData] = useState(stopped)
  const [pressed, setPressed] = useState(false)
  const [hidden, setHidden] = useState(document.hidden)
  const [audioIssue, setAudioIssue] = useState(false)
  const visible = active && !hidden
  const driving = pressed && visible
  const moving = data.speed > 0
  const audible = !!run && visible && sound

  const unlockAudio = useCallback(() => {
    try {
      tone.current ??= new EngineTone()
      tone.current.resume()
      setAudioIssue(false)
    } catch {
      setAudioIssue(true)
    }
  }, [])

  const accelerate = useCallback(() => {
    if (sound) unlockAudio()
    setPressed(true)
  }, [sound, unlockAudio])

  const release = () => setPressed(false)

  useEffect(() => {
    const handleFocus = () => {
      setHidden(document.hidden)
      if (document.hidden) release()
    }
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', handleFocus)
    return () => {
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', handleFocus)
      tone.current?.dispose()
      tone.current = null
    }
  }, [])

  // Keep normal arrow-key scrolling and other chapters' shortcuts outside the cockpit.
  useEffect(() => {
    if (!visible || !run) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') release()
      if (event.key !== 'ArrowUp' || event.altKey || event.ctrlKey || event.metaKey) return
      const focus = document.activeElement
      if (focus !== document.body && focus !== pedal.current) return
      const bounds = pedal.current?.getBoundingClientRect()
      if (!bounds || bounds.bottom <= 0 || bounds.top >= window.innerHeight) return
      event.preventDefault()
      if (!event.repeat) accelerate()
    }
    function onKeyUp(event: KeyboardEvent) {
      if (['ArrowUp', ' ', 'Enter'].includes(event.key)) release()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      release()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [visible, run, accelerate])

  // A stationary, unpressed lab never requests frames.
  useEffect(() => {
    if (!visible || !run || (!driving && !moving)) return
    let previous = performance.now()
    let frame: number
    const tick = (now: number) => {
      if (!reduced || now - previous >= 100) {
        run.advance(Math.min((now - previous) / 1000, 0.25), driving)
        setData(run.read())
        previous = now
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [visible, run, driving, moving, reduced])

  useEffect(() => {
    if (audible) tone.current?.resume()
    else tone.current?.silence()
  }, [audible])

  useEffect(() => {
    if (audible) tone.current?.update(data.rpm, data.torque)
  }, [data, audible])

  function reset() {
    release()
    setRun(null)
    setData(stopped)
  }

  function ignite() {
    if (sound) unlockAudio()
    const session = new AccelerationRun()
    setRun(session)
    setData(session.read())
  }

  const soundLabel = pt
    ? sound
      ? 'Som ligado'
      : 'Som desligado'
    : sound
      ? 'Sound on'
      : 'Sound off'
  const resetLabel = pt ? 'Reiniciar simulação' : 'Reset simulation'
  const pedalText = run
    ? pt
      ? 'Segure para acelerar'
      : 'Hold to accelerate'
    : pt
      ? 'Ligar motor'
      : 'Start engine'

  return (
    <div className="pl-lab">
      <div className="pl-content">
        <div className="pl-head">
          <div>
            <p className="chapter-label">
              <span>07</span> / 08
            </p>
            <h2 className="chapter-title">{pt ? 'Desempenho' : 'Performance Lab'}</h2>
          </div>
          <button
            className="pl-sound pl-mono"
            type="button"
            onClick={() => {
              if (!sound && run) unlockAudio()
              toggleSound()
            }}
            aria-label={soundLabel}
            aria-pressed={sound}
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>{soundLabel}</span>
          </button>
        </div>
        <div className="pl-instruments">
          <Tachometer pt={pt} data={data} />
          <SprintTimes pt={pt} data={data} />
          <OutputGraph pt={pt} data={data} />
          <div className="pl-controls">
            <div className="pl-buttons">
              <button
                ref={pedal}
                className="pl-pedal"
                type="button"
                data-testid={run ? 'lab-throttle' : 'lab-start'}
                aria-pressed={run ? driving : undefined}
                aria-describedby="lab-instructions"
                onClick={(event) => {
                  if (!run) ignite()
                  // Assistive technology can activate a native button without a down/up pair.
                  else if (event.detail === 0) {
                    if (pressed) release()
                    else accelerate()
                  }
                }}
                onContextMenu={(event) => event.preventDefault()}
                onPointerDown={(event) => {
                  if (!run || !event.isPrimary || event.button !== 0) return
                  event.currentTarget.setPointerCapture(event.pointerId)
                  accelerate()
                }}
                onKeyDown={(event) => {
                  if (!run || ![' ', 'Enter'].includes(event.key)) return
                  event.preventDefault()
                  if (!event.repeat) accelerate()
                }}
                onPointerUp={release}
                onPointerCancel={release}
                onLostPointerCapture={release}
                onBlur={release}
              >
                {run ? <ChevronsRight size={19} /> : <Power size={17} />}
                {pedalText}
              </button>
              <button
                className="pl-reset"
                disabled={!run}
                aria-label={resetLabel}
                title={resetLabel}
                data-testid="lab-reset"
                type="button"
                onClick={reset}
              >
                <RotateCcw size={17} />
              </button>
            </div>
            <div id="lab-instructions">
              {pt
                ? 'Segure o botão ou ↑. Solte para frear.'
                : 'Hold the pedal or ↑. Release to brake.'}
            </div>
          </div>
        </div>
        <p className="pl-note">
          {pt ? 'Telemetria simulada' : 'Simulated telemetry'} ·{' '}
          {audioIssue
            ? pt
              ? 'Áudio indisponível'
              : 'Audio unavailable'
            : pt
              ? 'Som do V8 sintetizado'
              : 'Synthesized V8 sound'}
        </p>
      </div>
    </div>
  )
}
