import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Layers,
  ListFilter,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { parts, partById, systems, type Part, type System } from './parts'
import type { Command } from './Viewer'
import Diagram from './Diagram'
import './engine.css'

const Viewer = lazy(() => import('./Viewer'))
type Props = { pt: boolean; active: boolean; reduced: boolean; webgl: boolean }
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const two = (n: number) => String(n).padStart(2, '0')

function IconButton({
  label,
  run,
  children,
}: {
  label: string
  run: () => void
  children: ReactNode
}) {
  return (
    <button type="button" className="eng-icon" onClick={run} title={label} aria-label={label}>
      {children}
    </button>
  )
}

export default function Engine({ pt, active, reduced, webgl }: Props) {
  const i = pt ? 1 : 0
  const t = (en: string, br: string) => (pt ? br : en)
  const [failed, setFailed] = useState(false)
  const onError = useCallback(() => setFailed(true), [])
  const three = webgl && !failed
  const [index, setIndex] = useState(false)
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [hover, setHover] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const [isolated, setIsolated] = useState(false)
  const [motion, setMotion] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [progress, setProgress] = useState(0)
  const [direction, setDirection] = useState(0)
  const [command, setCommand] = useState<{ name: Command }>({ name: 'reset' })
  const frame = useRef(0)
  const part = focus ? partById.get(focus) : undefined
  const selected = part ? parts.indexOf(part) : -1
  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current)
    setDirection(0)
  }, [])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const clear = () => {
    setFocus(null)
    setHover(null)
    setIsolated(false)
    setCommand({ name: 'reset' })
  }
  const select = (id: string) => {
    stop()
    setIndex(false)
    setHover(null)
    setMotion(false)
    setFocus(id)
    setCommand({ name: 'frame' })
  }
  const change = (value: number) => {
    stop()
    setMotion(false)
    if (part) clear()
    setProgress(value)
  }
  const animate = (to: number) => {
    stop()
    setMotion(false)
    clear()
    if (reduced) return setProgress(to)
    const start = performance.now()
    const duration = Math.abs(to - progress) * 1600
    setDirection(to ? 1 : -1)
    function step(time: number) {
      const f = Math.max(0, Math.min(1, (time - start) / Math.max(duration, 1)))
      setProgress(progress + (to - progress) * f)
      if (f < 1) frame.current = requestAnimationFrame(step)
      else setDirection(0)
    }
    frame.current = requestAnimationFrame(step)
  }
  const play = () => {
    stop()
    clear()
    setProgress(0)
    setMotion(!motion)
  }
  const filtered = parts.filter(
    (p: Part) =>
      (!category || p.system === category) &&
      normalize(p.name.join(' ')).includes(normalize(query.trim())),
  )
  const notice = t(
    'Provisional V8 study. Geometry and motion are illustrative.',
    'Estudo provisório de um V8. Geometria e movimentos ilustrativos.',
  )
  const turn = (name: Command) => setCommand({ name })
  const explode = direction === -1 || (!direction && progress < 0.999)
  const label = t('Disassembly', 'Desmontagem')
  const props = {
    active,
    focus,
    hover,
    isolated,
    motion,
    speed,
    progress,
    reduced,
    command,
    onSelect: select,
    onHover: setHover,
    onError,
  }
  return (
    <div
      className="eng"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          if (index) setIndex(false)
          else clear()
        }
      }}
    >
      <div className="eng-head">
        <div>
          <p className="chapter-label">
            <span>05</span> / 08
          </p>
          <h2 className="chapter-title">{t('The Heart', 'O coração')}</h2>
        </div>
        <div className="eng-meta">
          <p className="eng-cap">{t('P1 / M838TQ · 3.8 L V8', 'P1 / M838TQ · V8 3,8 L')}</p>
          <p>{notice}</p>
          {!three && (
            <p>{t('2D schematic · WebGL unavailable', 'Esquema 2D · WebGL indisponível')}</p>
          )}
        </div>
      </div>
      <div className="eng-stage">
        <div
          className="eng-art"
          role="img"
          aria-label={t(
            'Twin-turbo V8. Use the part index to explore components.',
            'V8 biturbo. Use o índice de peças para explorar os componentes.',
          )}
        >
          {three ? (
            <Suspense
              fallback={
                <span className="eng-loading eng-cap">
                  {t('Loading engine…', 'Carregando motor…')}
                </span>
              }
            >
              <Viewer {...props} />
            </Suspense>
          ) : (
            <Diagram {...props} />
          )}
        </div>
        <button
          className="eng-list eng-cap"
          aria-expanded={index}
          aria-controls="engine-catalog"
          onClick={() => {
            setIndex(!index)
            clear()
          }}
        >
          <ListFilter size={16} />
          {t('Part index', 'Índice de peças')} <span>{parts.length}</span>
        </button>
        <div className="eng-catalog" id="engine-catalog" hidden={!index}>
          <div className="eng-row">
            <label>
              <Search size={16} />
              <input
                type="search"
                value={query}
                aria-label={t('Find a part', 'Buscar peça')}
                placeholder={t('Find a part', 'Buscar peça')}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <IconButton label={t('Close index', 'Fechar índice')} run={() => setIndex(false)}>
              <X />
            </IconButton>
          </div>
          <select
            value={category}
            aria-label={t('Subsystem', 'Subsistema')}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">{t('All systems', 'Todos os sistemas')}</option>
            {Object.entries(systems).map(([key, system]) => (
              <option key={key} value={key}>
                {system[i]}
              </option>
            ))}
          </select>
          <div className="eng-results" data-lenis-prevent="">
            {filtered.map((p) => (
              <button key={p.id} onClick={() => select(p.id)}>
                {p.name[i]}
                <ChevronRight size={14} />
              </button>
            ))}
            {!filtered.length && (
              <p role="status">{t('No matching parts', 'Nenhuma peça encontrada')}</p>
            )}
          </div>
        </div>
        {three && (
          <div className="eng-tools">
            <IconButton label={t('Zoom in', 'Aproximar')} run={() => turn('in')}>
              <Plus />
            </IconButton>
            <IconButton label={t('Zoom out', 'Afastar')} run={() => turn('out')}>
              <Minus />
            </IconButton>
            <IconButton label={t('Rotate left', 'Girar à esquerda')} run={() => turn('left')}>
              <ArrowLeft />
            </IconButton>
            <IconButton label={t('Rotate right', 'Girar à direita')} run={() => turn('right')}>
              <ArrowRight />
            </IconButton>
            <IconButton label={t('Reset view', 'Restaurar vista')} run={clear}>
              <RotateCcw />
            </IconButton>
          </div>
        )}
        <div className="eng-instruction eng-cap">
          {hover ? (
            <span>{partById.get(hover)?.name[i]}</span>
          ) : motion ? (
            t('Motion study · Cutaway', 'Movimento · Vista em corte')
          ) : three ? (
            t('Drag to rotate  /  Select a part', 'Arraste para girar  /  Selecione uma peça')
          ) : (
            t('Select a part', 'Selecione uma peça')
          )}
        </div>
        {part && (
          <div className="eng-inspector">
            <div className="eng-row">
              <p className="eng-cap">{systems[part.system as System][i]}</p>
              <IconButton label={t('Close details', 'Fechar detalhes')} run={clear}>
                <X />
              </IconButton>
            </div>
            <h3 aria-live="polite">{part.name[i]}</h3>
            <p>{part.description[i]}</p>
            {part.material && <p>{part.material[i]}</p>}
            <a href={part.source} target="_blank" rel="noreferrer">
              {t('Technical source', 'Fonte técnica')} <ArrowUpRight size={13} />
            </a>
            <button className="eng-isolate eng-cap" onClick={() => setIsolated(!isolated)}>
              {isolated ? <Layers size={15} /> : <Box size={15} />}
              {isolated ? t('Show all', 'Mostrar tudo') : t('Isolate part', 'Isolar peça')}
            </button>
            <div className="eng-row">
              <IconButton
                label={t('Previous part', 'Peça anterior')}
                run={() => select(parts[(selected + parts.length - 1) % parts.length].id)}
              >
                <ChevronLeft />
              </IconButton>
              <span className="eng-cap">
                {two(selected + 1)} / {parts.length}
              </span>
              <IconButton
                label={t('Next part', 'Próxima peça')}
                run={() => select(parts[(selected + 1) % parts.length].id)}
              >
                <ChevronRight />
              </IconButton>
            </div>
          </div>
        )}
      </div>
      <div className="eng-base">
        <button className="eng-explode eng-cap" onClick={() => animate(explode ? 1 : 0)}>
          {explode ? <Boxes size={17} /> : <Box size={17} />}
          {explode ? t('Explode engine', 'Desmontar motor') : t('Reassemble', 'Remontar')}
        </button>
        <label className="eng-range">
          <span className="eng-cap">
            {label}
            <output>{Math.round(progress * 100)}%</output>
          </span>
          <input
            aria-label={label}
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onChange={(e) => change(Number(e.target.value) / 100)}
          />
        </label>
        <div className="eng-motion">
          <button className="eng-cap" aria-pressed={motion} onClick={play}>
            {motion ? <Pause size={14} /> : <Play size={14} />}
            {t('Mechanical motion', 'Movimento mecânico')}
          </button>
          <select
            aria-label={t('Animation speed', 'Velocidade da animação')}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          >
            {[0.25, 0.5, 1, 1.5, 2].map((rate) => (
              <option key={rate} value={rate}>
                {pt ? String(rate).replace('.', ',') : rate}×
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
