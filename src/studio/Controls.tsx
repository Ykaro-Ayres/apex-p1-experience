import {
  Armchair,
  CarFront,
  Check,
  CirclePause,
  CirclePlay,
  DoorOpen,
  Lightbulb,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import { type CSSProperties } from 'react'
import { areas, areaCopy, finishes, type Area } from './setup'

type ControlProps = {
  icon: LucideIcon
  label: string
  pressed?: boolean
  onClick: () => void
}

function Control({ icon: Icon, label, pressed, onClick }: ControlProps) {
  return (
    <button
      type="button"
      className="p1-toggle"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
    >
      <Icon size={23} strokeWidth={1.45} aria-hidden="true" />
      {label}
    </button>
  )
}

type Shared = {
  pt: boolean
  wing: boolean
  onWing: () => void
}

type StudioControls = Shared & {
  paint: number
  onPaint: (index: number) => void
  lights: boolean
  onLights: () => void
  doors: boolean
  onDoors: () => void
  cockpit: boolean
  onCockpit: () => void
  rendered: boolean
}

export function Workshop(props: StudioControls) {
  const {
    pt,
    wing,
    onWing,
    lights,
    onLights,
    doors,
    onDoors,
    cockpit,
    onCockpit,
    paint,
    onPaint,
    rendered,
  } = props
  const locale = pt ? 'pt' : 'en'
  return (
    <div className="p1-bench">
      <div className="p1-finish">
        <div className="p1-paint">
          <span className="p1-micro">{pt ? 'Pintura' : 'Paint finish'}</span>
          <span aria-live="polite">{finishes[paint][locale]}</span>
        </div>
        <div className="p1-swatches" role="group" aria-label={pt ? 'Cores' : 'Paint colors'}>
          {finishes.map((finish, index) => (
            <button
              key={finish.en}
              aria-pressed={index === paint}
              onClick={() => onPaint(index)}
              aria-label={finish[locale]}
              title={finish[locale]}
            >
              <span
                className={finish.carbon ? 'woven' : ''}
                style={{ backgroundColor: finish.color }}
              >
                {index === paint && (
                  <Check
                    size={15}
                    strokeWidth={2.5}
                    color={[1, 5, 6].includes(index) ? 'white' : '#111'}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="p1-toggles">
        <Control
          icon={Lightbulb}
          label={pt ? 'Faróis' : 'Lights'}
          pressed={lights}
          onClick={onLights}
        />
        <Control
          icon={DoorOpen}
          label={pt ? 'Portas' : 'Doors'}
          pressed={doors}
          onClick={onDoors}
        />
        <Control
          icon={CarFront}
          label={pt ? 'Aerofólio' : 'Rear wing'}
          pressed={wing}
          onClick={onWing}
        />
        {rendered && (
          <Control
            icon={Armchair}
            label={pt ? 'Cabine' : 'Cockpit'}
            pressed={cockpit}
            onClick={onCockpit}
          />
        )}
      </div>
    </div>
  )
}

type TunnelControls = Shared & {
  focus: Area | undefined
  onFocus: (area: Area) => void
  speed: number
  onSpeed: (n: number) => void
  flow: boolean
  onFlow: () => void
  paused: boolean
  onPause: () => void
}

export function Tunnel(props: TunnelControls) {
  const { pt, speed, onSpeed, focus, onFocus, flow, onFlow, wing, onWing, paused, onPause } = props
  const label = pt ? 'Velocidade do ar' : 'Wind speed'
  return (
    <div className="p1-bench p1-tunnel">
      <label className="p1-speed">
        <span className="p1-micro">{label}</span>
        <span className="p1-value">
          {speed} <small>km/h</small>
        </span>
        <input
          type="range"
          aria-label={label}
          aria-valuetext={speed + ' km/h'}
          min={0}
          max={350}
          step={5}
          value={speed}
          style={{ '--speed': speed / 3.5 + '%' } as CSSProperties}
          onChange={(event) => onSpeed(Number(event.currentTarget.value))}
        />
      </label>
      <div className="p1-areas">
        {areas.map((area) => (
          <button key={area} aria-pressed={focus === area} onClick={() => onFocus(area)}>
            {areaCopy[area][pt ? 'pt' : 'en']}
          </button>
        ))}
      </div>
      <div className="p1-toggles">
        <Control icon={Wind} label={pt ? 'Fluxo' : 'Airflow'} pressed={flow} onClick={onFlow} />
        <Control
          icon={CarFront}
          label={pt ? 'Aerofólio' : 'Rear wing'}
          pressed={wing}
          onClick={onWing}
        />
        {flow && speed > 0 && (
          <Control
            icon={paused ? CirclePlay : CirclePause}
            label={paused ? (pt ? 'Animar' : 'Animate') : pt ? 'Pausar' : 'Pause'}
            onClick={onPause}
          />
        )}
      </div>
    </div>
  )
}
