import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Minus,
  Moon,
  MoveHorizontal,
  Plus,
  RotateCcw,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react'
import { hasPhotos } from '../services/media'
import Interior from './Interior'
import { Workshop, Tunnel } from './Controls'
import Profile from './Profile'
import {
  angles,
  areas,
  areaCopy,
  finishes,
  type Area,
  type OrbitInput,
  type Pose,
  type View,
} from './setup'
import { useStage } from './useStage'
import './studio.css'

const Scene = lazy(() => import('./Scene'))

type Props = { pt: boolean; active: boolean; reduced: boolean; webgl: boolean; aero: boolean }

function Tool({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
}) {
  return (
    <button type="button" className="p1-tool" title={label} aria-label={label} onClick={onClick}>
      <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
    </button>
  )
}

export default function Studio({ pt, active, reduced, webgl, aero }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const markers = useRef<HTMLDivElement>(null)
  const input = useRef<OrbitInput | null>(null)
  const [model, onModel] = useState<'glb' | 'study' | 'loading'>('loading')
  const [failed, setFailed] = useState(false)
  const rendered = webgl && !failed
  const [compact, setCompact] = useState(window.innerWidth <= 768)
  const [paint, setPaint] = useState(aero ? 2 : 0)
  const [doors, setDoors] = useState(false)
  const [lights, setLights] = useState(true)
  const [wing, setWing] = useState(aero)
  const [light, setLight] = useState(false)
  const [speed, setSpeed] = useState(180)
  const [flow, setFlow] = useState(true)
  const [paused, setPaused] = useState(reduced)
  const [manual, setManual] = useState(false)
  const initial = aero ? 'side' : 'front'
  const [pose, setPose] = useState<Pose>({ view: initial, key: 0 })
  const focus = manual ? undefined : areas.find((a) => a === pose.view)
  const cockpit = !manual && pose.view === 'cockpit'
  const finish = finishes[paint]
  const tr = (en: string, br: string) => (pt ? br : en)
  const fallback = useCallback(() => setFailed(true), [])
  const custom = useCallback(() => setManual(true), [])
  const go = (view: View) => {
    setManual(false)
    setPose((p) => ({ view, key: p.key + 1 }))
  }
  const reset = () => go(initial)
  const select = (area: Area) => (focus === area ? reset() : go(area))
  const { expanded, toggleSize, move, surfaceProps } = useStage(
    root,
    input,
    rendered,
    custom,
    reset,
  )
  const index = Math.max(
    0,
    angles.findIndex((a) => a === pose.view),
  )
  const cycle = (step: number) => go(angles[(index + step + angles.length) % angles.length])
  const viewer = {
    active: active || expanded,
    reduced,
    pose,
    light,
    finish,
    doors,
    wing,
    lights,
    aero,
    speed,
    flow,
    paused,
  }
  const camera = manual
    ? tr('Free orbit', 'Órbita livre')
    : cockpit
      ? tr('Cockpit', 'Cabine')
      : (pt ? ['Frente', 'Perfil', 'Traseira', 'Topo'] : ['Front', 'Profile', 'Rear', 'Top'])[index]
  const subtitle = rendered
    ? model === 'glb'
      ? tr('McLaren P1 · Interactive 3D', 'McLaren P1 · 3D interativo')
      : model === 'loading'
        ? tr('Loading model…', 'Carregando modelo…')
        : tr('Original 3D study', 'Estudo 3D autoral')
    : tr('2D profile · WebGL unavailable', 'Perfil 2D · WebGL indisponível')

  useEffect(() => {
    const resize = () => setCompact(window.innerWidth <= 768)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  useEffect(() => {
    if (reduced) setPaused(true)
  }, [reduced])

  return (
    <div
      ref={root}
      data-lenis-prevent={expanded ? '' : undefined}
      className={
        'p1-studio' +
        (aero ? ' p1-air' : '') +
        (light ? ' p1-light' : '') +
        (expanded ? ' p1-expanded' : '')
      }
      data-model={rendered ? model : 'profile'}
      data-paint={finish.en}
      data-view={manual ? 'manual' : pose.view}
      data-doors={doors}
      data-wing={wing}
      data-lights={lights}
      data-renderer={rendered ? 'webgl' : 'svg'}
    >
      <div className="p1-heading">
        <div className="chapter-label">
          <span>{aero ? '04' : '03'}</span> / 08
        </div>
        <h2 className="chapter-title">
          {aero
            ? tr('Sculpted by Air', 'Esculpida pelo ar')
            : tr('Design Studio', 'Estúdio de design')}
        </h2>
        <p>
          {aero
            ? tr(
                'Illustrative airflow · No CFD calculations',
                'Fluxo ilustrativo · Sem cálculos de CFD',
              ) + (rendered ? '' : ' · ' + subtitle)
            : subtitle}
        </p>
        <div className="p1-layout">
          {!aero && hasPhotos && <Interior pt={pt} />}
          {!aero && (
            <Tool
              icon={light ? Moon : Sun}
              label={
                light ? tr('Dark studio', 'Estúdio escuro') : tr('Light studio', 'Estúdio claro')
              }
              onClick={() => setLight(!light)}
            />
          )}
          {aero && <Tool
            icon={expanded ? Minimize : Maximize}
            label={
              expanded
                ? tr('Exit fullscreen', 'Sair da tela cheia')
                : tr('Fullscreen', 'Tela cheia')
            }
            onClick={toggleSize}
          />}
        </div>
      </div>
      <div className="p1-stage">
        <div
          className="p1-surface"
          {...surfaceProps}
          role="group"
          tabIndex={rendered ? 0 : undefined}
          aria-label={
            rendered
              ? tr(
                  'Orbit with arrows. Zoom with plus and minus. Home resets the camera.',
                  'Gire com as setas. Zoom com mais e menos. Home restaura a câmera.',
                )
              : subtitle
          }
        >
          {rendered ? (
            <Suspense
              fallback={
                <span className="p1-micro">{tr('Loading model', 'Carregando modelo')}…</span>
              }
            >
              <Scene {...viewer} {...{ input, markers, compact, fallback, onModel }} />
            </Suspense>
          ) : (
            <Profile {...viewer} />
          )}
        </div>
        {aero && rendered && !focus && (
          <div className="p1-markers" ref={markers}>
            {areas.map((a) => (
              <button
                key={a}
                data-area={a}
                onClick={() => select(a)}
                aria-label={tr('Explore ', 'Explorar ') + areaCopy[a][pt ? 'pt' : 'en']}
                title={areaCopy[a][pt ? 'pt' : 'en']}
              >
                <Plus size={14} />
              </button>
            ))}
          </div>
        )}
      </div>
      {focus ? (
        <div className="p1-caption">
          <p aria-live="polite">{areaCopy[focus][pt ? 'texto' : 'text']}</p>
          <Tool icon={X} label={tr('Close detail', 'Fechar detalhe')} onClick={reset} />
        </div>
      ) : (
        rendered && (
          <div className="p1-camera">
            <div className="p1-drag p1-micro">
              <MoveHorizontal size={18} />
              {tr('Drag to rotate', 'Arraste para girar')}
            </div>
            <div className="p1-switch">
              <Tool
                icon={ChevronLeft}
                label={tr('Previous view', 'Vista anterior')}
                onClick={() => cycle(-1)}
              />
              <span className="p1-micro" aria-live="polite">
                {camera}
              </span>
              <Tool
                icon={ChevronRight}
                label={tr('Next view', 'Próxima vista')}
                onClick={() => cycle(1)}
              />
            </div>
            <div className="p1-zoom">
              <Tool
                icon={Minus}
                label={tr('Zoom out', 'Afastar')}
                onClick={() => move(0, 0, 1 / 1.2)}
              />
              <Tool
                icon={Plus}
                label={tr('Zoom in', 'Aproximar')}
                onClick={() => move(0, 0, 1.2)}
              />
              <Tool icon={RotateCcw} label={tr('Reset view', 'Restaurar vista')} onClick={reset} />
            </div>
          </div>
        )
      )}
      {aero ? (
        <Tunnel
          {...{ pt, speed, focus, flow, wing, paused }}
          onSpeed={setSpeed}
          onFocus={select}
          onWing={() => setWing(!wing)}
          onFlow={() => setFlow(!flow)}
          onPause={() => setPaused(!paused)}
        />
      ) : (
        <Workshop
          {...{ pt, paint, wing, lights, doors, cockpit, rendered }}
          onPaint={setPaint}
          onDoors={() => {
            setDoors(!doors)
            if (cockpit) reset()
          }}
          onLights={() => setLights(!lights)}
          onWing={() => {
            setWing(!wing)
            if (rendered) go('rear')
          }}
          onCockpit={() => (cockpit ? reset() : go('cockpit'))}
        />
      )}
    </div>
  )
}
