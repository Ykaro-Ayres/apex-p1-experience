import { memo } from 'react'
import { curveMonotoneX, line } from 'd3-shape'
import { checkpoints, outputAt, type Readout } from './dynamics'

type ReadoutProps = { pt: boolean; data: Readout }

const degrees = (rpm: number) => rpm * 0.03 - 135

function point(rpm: number, radius: number) {
  const angle = degrees(rpm) * (Math.PI / 180)
  return [Math.sin(angle) * radius, -Math.cos(angle) * radius]
}

function arc(start: number, end: number, r: number) {
  return `M ${point(start, r)} A ${r} ${r} 0 ${end - start > 6000 ? 1 : 0} 1 ${point(end, r)}`
}

const TachometerScale = memo(function TachometerScale() {
  return (
    <>
      <defs>
        <linearGradient id="pl-steel" x1="0" x2="0.14" y2="1">
          <stop stopColor="#777e87" />
          <stop offset=".38" stopColor="#34373a" />
          <stop offset=".63" stopColor="#222629" />
          <stop offset="1" stopColor="#414448" />
        </linearGradient>
        <radialGradient id="pl-dial">
          <stop stopColor="#08090b" />
          <stop offset=".8" stopColor="#101114" />
          <stop offset="1" stopColor="#1b1e22" />
        </radialGradient>
      </defs>
      <circle r="222" fill="none" stroke="url(#pl-steel)" strokeWidth=".7" />
      <circle r="215" fill="url(#pl-dial)" stroke="#08090B" strokeWidth="5" />
      <path d={arc(0, 9000, 208)} fill="none" stroke="#34383c" strokeWidth="7" />
      <path d={arc(8000, 9000, 208)} fill="none" stroke="#e50924" strokeWidth="7" />
      <path d={arc(0, 9000, 142)} fill="none" stroke="#2F3439" strokeWidth=".9" />
      {Array.from({ length: 91 }, (_, i) => {
        const major = i % 10 === 0
        const radius = major ? 179 : i % 5 === 0 ? 186 : 192
        const [x, y] = point(i * 100, 160)
        return (
          <g key={i}>
            <line
              y1={-radius}
              y2="-199"
              transform={`rotate(${degrees(i * 100)})`}
              stroke={i >= 80 ? '#ff4452' : major ? '#f4f4f2' : '#8a9096'}
              strokeWidth={major ? 2.5 : 1}
            />
            {major && (
              <text
                x={x}
                y={y}
                dy=".35em"
                fontSize="17"
                fontWeight="600"
                fill={i >= 80 ? '#ff5260' : '#e7e8e9'}
              >
                {i / 10}
              </text>
            )}
          </g>
        )
      })}
      <text y="-92" fontSize="11" letterSpacing="1.2" fill="#a8adb3">
        RPM × 1000
      </text>
      <text y="62" fontSize="13" letterSpacing="3.5" fill="#d7d9db">
        KM/H
      </text>
      <path d="M -41 90 H 41" stroke="#393c42" />
    </>
  )
})

export function Tachometer({ pt, data }: ReadoutProps) {
  const speed = Math.round(data.speed)
  const gear = data.gear || 'N'
  const rpm = Math.round(data.rpm)
  const label = pt ? 'Marcha' : 'Gear'
  return (
    <div className="pl-dial">
      <svg viewBox="-232 -232 464 464" textAnchor="middle" fill="currentColor" aria-hidden="true">
        <TachometerScale />
        <path d={arc(0, rpm, 208)} stroke="var(--orange)" fill="none" strokeWidth="7" />
        <g transform={`rotate(${degrees(rpm)})`}>
          <path d="M -3 -216 H 3 L 0 -128 Z" fill="var(--orange)" />
          <path d="M -5 -217 H 5 L 0 -209 Z" fill="#fff" />
        </g>
        <text y="-42" fontSize="34" fill={data.gear ? 'var(--orange)' : '#bec3c8'} fontWeight="600">
          {gear}
        </text>
        <text y="30" fontSize="81" fontWeight="500" letterSpacing="-4">
          <tspan fill="#32353a">{'0'.repeat(3 - String(speed).length)}</tspan>
          <tspan data-testid="lab-speed">{speed}</tspan>
        </text>
        <text y="127" fontSize="22">
          {rpm}
          <tspan fontSize="12" letterSpacing="1.5" fill="#a8adb3">
            {' '}
            RPM
          </tspan>
        </text>
        <g transform="translate(-58 156)">
          {Array.from({ length: 11 }, (_, i) => (
            <rect
              key={i}
              x={i * 11}
              y="0"
              width="6"
              height="4"
              fill={rpm >= 5600 + i * 230 ? (i < 8 ? '#ff8000' : '#ff2536') : '#3c4145'}
            />
          ))}
        </g>
      </svg>
      <span className="pl-reader">
        {speed} km/h · {label} {gear} · {rpm} RPM
      </span>
    </div>
  )
}

export function SprintTimes({ data, pt }: ReadoutProps) {
  const live = data.splits.findIndex((v) => v === null)
  return (
    <div className="pl-splits">
      <h3 className="pl-mono">{pt ? 'Aceleração' : 'Acceleration'}</h3>
      <div className="pl-times">
        {checkpoints.map((target, i) => {
          const time = data.splits[i]
          const timing = i === live && data.speed > 0
          const seconds = timing ? data.elapsed : time
          const display = seconds == null ? '–.––' : seconds.toFixed(2)
          return (
            <div className={timing ? 'pl-timing' : ''} key={target}>
              <span className="pl-unit">0–{target} km/h</span>
              <span className="pl-value" data-testid={`lab-0-${target}`}>
                {pt ? display.replace('.', ',') : display}
                <small>s</small>
              </span>
              <div className="pl-progress" aria-hidden="true">
                <span
                  style={{
                    transform: `scaleX(${time === null ? Math.min(1, data.speed / target) : 1})`,
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
      <span className="pl-reader" role="status">
        {data.splits.map((v, i) =>
          v == null ? '' : `0–${checkpoints[i]} km/h, ${v.toFixed(2)} s. `,
        )}
      </span>
    </div>
  )
}

const toX = (rpm: number) => rpm / 30
const toY = (value: number) => 140 - value * 0.14
const envelope = Array.from({ length: 86 }, (_, i) => ({ rpm: i * 100, ...outputAt(i * 100) }))
function trace(field: 'torque' | 'power') {
  return (
    line<(typeof envelope)[number]>()
      .x((sample) => toX(sample.rpm))
      .y((sample) => toY(sample[field]))
      .curve(curveMonotoneX)(envelope) ?? ''
  )
}

const powerCurve = trace('power')
const torqueCurve = trace('torque')

const OutputScale = memo(function OutputScale() {
  return (
    <>
      <g stroke="#373b40" strokeWidth="1">
        {[0, 250, 500, 750, 1000].map((v) => (
          <path key={v} d={`M 0 ${toY(v)} h 285`} />
        ))}
        {[0, 2, 4, 6, 8].map((v) => (
          <path key={v} strokeDasharray="3 5" d={`M ${toX(v * 1000)} 0 v 140`} />
        ))}
      </g>
      <g fill="currentColor" fontSize="13">
        {[0, 2, 4, 6, 8].map((v) => (
          <text key={v} x={toX(v * 1000)} y="161" textAnchor="middle">
            {v}
          </text>
        ))}
        {[0, 500, 1000].map((v) => (
          <text key={v} x="294" y={toY(v)} dy=".3em">
            {v}
          </text>
        ))}
      </g>
      <g fill="none" strokeWidth="2.5">
        <path d={torqueCurve} stroke="#f4f4f2" />
        <path d={powerCurve} stroke="var(--orange)" />
      </g>
    </>
  )
})

export function OutputGraph({ pt, data }: ReadoutProps) {
  const x = toX(data.rpm)
  return (
    <div className="pl-graph">
      <h3 className="pl-mono">{pt ? 'Potência e torque' : 'Power & torque'}</h3>
      <div className="pl-metrics">
        <div>
          <span className="pl-unit">{pt ? 'Potência' : 'Power'}</span>
          <span className="pl-value">
            {Math.round(data.power)}
            <small>PS</small>
          </span>
        </div>
        <div>
          <span className="pl-unit">Torque</span>
          <span className="pl-value">
            {Math.round(data.torque)}
            <small>Nm</small>
          </span>
        </div>
      </div>
      <figure>
        <svg viewBox="-6 -9 337 174" aria-hidden="true" className="pl-chart">
          <OutputScale />
          {data.rpm > 0 && (
            <g>
              <path d={`M ${x} -4 v 148`} stroke="#a8adb3" strokeWidth="1.4" />
              <circle cx={x} cy={toY(data.torque)} r="4.5" fill="#fff" />
              <circle cx={x} cy={toY(data.power)} r="4.5" fill="var(--orange)" />
            </g>
          )}
        </svg>
        <figcaption>{pt ? 'Curvas a plena carga' : 'Full-load curves'} · RPM × 1000</figcaption>
      </figure>
    </div>
  )
}
