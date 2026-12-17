import { useEffect, useState } from 'react'
import { parts, transform, clearance, type Kind } from './parts'

function Glyph({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'rotor':
      return <path d="M-18 -4L18 4M-4 18L4 -18M-14 12L14 -12M-12 -14L12 14" strokeWidth="5" />
    case 'housing':
      return (
        <>
          <circle r="43" />
          <circle r="25" fill="#989ea5" />
        </>
      )
    case 'piston':
      return (
        <>
          <rect x="-24" y="-15" width="48" height="30" />
          <path d="M-24 -9H24M-24 -4H24" />
          <circle r="5" />
        </>
      )
    case 'crank':
      return (
        <>
          <ellipse rx="13" ry="38" />
          <circle cy="21" r="9" />
        </>
      )
    case 'rod':
      return (
        <>
          <rect x="-6" y="-86" width="12" height="86" />
          <circle r="12" />
          <circle r="5" />
        </>
      )
    case 'block':
      return <path d="M-50 35V-12L-119 -66L-65 -121L0 -56L65 -121L119 -66L50 -12V35Z" />
    case 'chain':
      return <path d="M0 12L-129 -115H129Z" fill="none" strokeWidth="6" />
    case 'timing':
      return (
        <>
          <circle cx="-120" cy="-120" r="30" />
          <circle cx="120" cy="-120" r="30" />
        </>
      )
    case 'sump':
      return <rect x="-56" y="-16" width="112" height="32" />
    case 'intake':
      return <rect x="-39" y="-15" width="78" height="30" rx="8" />
    case 'head':
    case 'cover':
      return <rect x="-46" y="-16" width="92" height="32" rx="6" />
    case 'bolts':
      return <path d="M-34 0H34" strokeWidth="7" strokeDasharray="8" />
    case 'valve':
      return <path d="M-9 0H9M0 0V-30" strokeWidth="4" />
    case 'spring':
      return <path d="M-9 -9L9 -5L-9 0L9 4L-9 9" fill="none" strokeWidth="4" />
    default:
      return <circle r={kind === 'cam' ? 10 : 19} />
  }
}
type Props = {
  active: boolean
  isolated: boolean
  focus: string | null
  motion: boolean
  speed: number
  progress: number
  onSelect: (id: string) => void
  onHover: (id: string | null) => void
}
export default function Diagram({
  active,
  isolated,
  focus,
  motion,
  speed,
  progress,
  onSelect,
  onHover,
}: Props) {
  const [time, setTime] = useState(0)
  useEffect(() => {
    if (!motion || !active) return
    const tick = setInterval(() => setTime((old) => old + 0.143 * speed), 40)
    return () => clearInterval(tick)
  }, [active, speed, motion])
  const size = 300 + progress * 200
  return (
    <svg
      viewBox={[-size, -size * 0.86 - 65, 2 * size, 1.72 * size].join(' ')}
      height="100%"
      width="100%"
      stroke="#242930"
      strokeWidth="1.8"
    >
      {[...parts]
        .sort((a, b) => Number(a.id === focus) - Number(b.id === focus))
        .map((p) => {
          const chosen = focus === p.id
          if (!chosen && (isolated || (motion && clearance.has(p.kind)) || p.index > 0)) return null
          const { x, y, angle } = transform(p, progress, motion ? time : 0)
          return (
            <g
              key={p.id}
              fill={
                chosen
                  ? '#ff8000'
                  : ['cover', 'intake', 'sump'].includes(p.kind)
                    ? '#4d535d'
                    : '#b7bdc4'
              }
              onClick={() => onSelect(p.id)}
              onPointerEnter={() => onHover(p.id)}
              onPointerLeave={() => onHover(null)}
              transform={
                isolated
                  ? 'translate(0 -65) scale(1.5)'
                  : `translate(${x * 100} ${y * -100}) rotate(${(-angle * 180) / Math.PI})`
              }
            >
              <Glyph kind={p.kind} />
            </g>
          )
        })}
    </svg>
  )
}
