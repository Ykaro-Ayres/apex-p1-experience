import { selectedParts, paths, type Mode } from './power'

/** Companion line drawing for low-power and non-WebGL browsers. */
export default function Circuit({ mode }: { mode: Mode }) {
  const live: readonly string[] = paths[mode]
  return (
    <svg
      className="hyb-circuit"
      viewBox="0 0 960 600"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    >
      <g className="hyb-wiring" strokeLinejoin="round">
        {Object.entries({
          combustion: 'M500 232H530L554 256H607',
          electric: 'M576 401H603L643 361V299',
          battery: mode === 'charge' ? 'M399 390H245' : 'M245 390H399',
          generator: 'M409 297V350',
          drive: 'M704 256H791V88M704 256H791V361',
        }).map(([path, d]) => (
          <g key={path}>
            <path d={d} stroke="#b6b8bb" strokeWidth="6" />
            {live.includes(path) && (
              <>
                <path d={d} stroke="#ff8000" strokeWidth="7" />
                <path d={d} className="hyb-moving" />
              </>
            )}
          </g>
        ))}
      </g>
      <g opacity={selectedParts[mode].includes('battery') ? 1 : 0.28}>
        <rect x="107" y="222" width="152" height="246" rx="9" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect
            x="123"
            y={240 + i * 36}
            width="120"
            height="28"
            rx="3"
            key={i}
            fill="currentColor"
            stroke="none"
          />
        ))}
        <path d="M134 221V202H166V221M201 221V202H233V221" />
      </g>
      <g opacity={selectedParts[mode].includes('v8') ? 1 : 0.28}>
        <rect x="318" y="145" width="185" height="71" rx="7" />
        <rect x="318" y="231" width="185" height="71" rx="7" />
        <path d="M305 223H520" strokeWidth="8" />
        {Array.from({ length: 8 }, (_, i) => (
          <circle
            key={i}
            cx={344 + (i % 4) * 44}
            cy={i < 4 ? 180 : 266}
            r="18"
            fill="currentColor"
          />
        ))}
      </g>
      <g opacity={selectedParts[mode].includes('motor') ? 1 : 0.28}>
        <rect x="378" y="349" width="186" height="116" rx="12" />
        <path d="M363 387V429H378M564 398H581V417H564" />
        {Array.from({ length: 10 }, (_, i) => (
          <path d={`M${401 + i * 15.5} 367v80`} key={i} strokeWidth="6" />
        ))}
      </g>
      <g opacity={selectedParts[mode].includes('gearbox') ? 1 : 0.28}>
        <path d="M593 182L714 211V301L593 330Z" />
        {Array.from({ length: 7 }, (_, i) => (
          <path d={`M${607 + i * 15} ${200 + i * 3}v${112 - i * 6}`} key={i} strokeWidth="7" />
        ))}
        {[25, 348].map((y) => (
          <g key={y}>
            <rect x="735" y={y} width="113" height="73" rx="13" fill="currentColor" />
            <path d={`M742 ${y + 23}h99M742 ${y + 50}h99`} stroke="#747579" strokeWidth="2" />
          </g>
        ))}
      </g>
    </svg>
  )
}
