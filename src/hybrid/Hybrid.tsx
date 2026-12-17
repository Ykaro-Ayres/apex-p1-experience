import { lazy, Suspense, useRef, useState, type KeyboardEvent } from 'react'
import { Pause, Play } from 'lucide-react'
import { componentText, modes, parts, powerText, selectedParts, type Mode } from './power'
import Circuit from './Circuit'
import './hybrid.css'

const HybridScene = lazy(() => import('./HybridScene'))

interface HybridProps {
  pt: boolean
  active: boolean
  reduced: boolean
  webgl: boolean
}

const leaders = {
  battery: [140, 264, 'V147L104 111'],
  v8: [420, 181, 'V84'],
  motor: [481, 419, 'V501L508 528'],
  gearbox: [643, 234, 'H764L817 181'],
} as const

function Diagram({
  pt,
  mode,
  running,
  webgl,
}: Pick<HybridProps, 'pt' | 'webgl'> & { mode: Mode; running: boolean }) {
  const [ready, setReady] = useState(false)
  const names = componentText(pt)
  const label = selectedParts[mode].map((part) => names[part]).join(', ')
  return (
    <div
      className="hyb-diagram"
      role="img"
      aria-label={`${pt ? 'Componentes ativos' : 'Active components'} · ${label}`}
    >
      {(!webgl || !ready) && <Circuit mode={mode} />}
      {webgl && (
        <Suspense fallback={null}>
          <HybridScene mode={mode} running={running} onReady={() => setReady(true)} />
        </Suspense>
      )}
      <svg className="hyb-leaders" viewBox="0 0 960 600" fill="none">
        {parts.map((part) => {
          const [x, y, route] = leaders[part]
          const on = selectedParts[mode].includes(part)
          return (
            <g key={part}>
              <path
                d={`M${x} ${y}${route}`}
                stroke={on ? '#484d50' : '#8d9195'}
                vectorEffect="non-scaling-stroke"
              />
              <circle
                cx={x}
                cy={y}
                r="7"
                fill={on ? '#ff8000' : '#858989'}
                stroke="#fff"
                strokeWidth="2"
              />
            </g>
          )
        })}
      </svg>
      {parts.map((part) => (
        <span
          key={part}
          className={`hyb-tag hyb-tag-${part}`}
          data-live={selectedParts[mode].includes(part)}
        >
          {names[part]}
        </span>
      ))}
    </div>
  )
}

export default function Hybrid({ pt, active, reduced, webgl }: HybridProps) {
  const [mode, setMode] = useState<Mode>('combined')
  const [motion, setMotion] = useState<boolean>()
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  const animate = motion ?? !reduced
  const running = animate && active
  const texts = powerText(pt)
  const current = texts[mode]
  const pauseLabel = animate
    ? pt
      ? 'Pausar fluxo'
      : 'Pause flow'
    : pt
      ? 'Animar fluxo'
      : 'Play flow'

  function onKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index + modes.length - 1) % modes.length
        break
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % modes.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = modes.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    buttons.current[next]?.focus()
    setMode(modes[next])
  }

  return (
    <div className="hyb" data-running={running}>
      <div className="hyb-wrap">
        <div className="hyb-heading">
          <p className="chapter-label">
            <span>06</span> / 08
          </p>
          <h2 className="chapter-title">{pt ? 'Inteligência híbrida' : 'Hybrid Intelligence'}</h2>
        </div>

        <div
          className="hyb-selector"
          role="radiogroup"
          aria-label={pt ? 'Fluxo de energia' : 'Energy flow'}
        >
          {modes.map((option, i) => (
            <button
              role="radio"
              aria-checked={mode === option}
              tabIndex={mode === option ? 0 : -1}
              key={option}
              type="button"
              ref={(node) => {
                buttons.current[i] = node
              }}
              onClick={() => setMode(option)}
              onKeyDown={(event) => onKey(event, i)}
            >
              <span aria-hidden="true">0{i + 1}</span>
              {texts[option].label}
            </button>
          ))}
        </div>

        <figure className="hyb-figure">
          <Diagram pt={pt} running={running} mode={mode} webgl={webgl} />
          <figcaption>
            <span>
              {pt ? 'Diagrama ilustrativo · Sem escala' : 'Illustrative energy flow · Not to scale'}
            </span>
            <button className="hyb-play" type="button" onClick={() => setMotion(!animate)}>
              {animate ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
              {pauseLabel}
            </button>
          </figcaption>
        </figure>

        <div className="hyb-summary" aria-live="polite" aria-atomic="true">
          <div key={mode} className="hyb-copy">
            <div className="hyb-metric">
              <p>{current.metric}</p>
              <strong>
                {current.value}
                <small>{current.unit}</small>
              </strong>
            </div>
            <p className="hyb-story">{current.story}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
