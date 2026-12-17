import { useId } from 'react'
import type { Viewer } from './setup'

// The WebGL alternative is an original side elevation, deliberately presented
// as a labelled 2D schematic. Controls change SVG fills and component paths.
export default function Profile({
  finish,
  lights,
  doors,
  wing,
  flow,
  speed,
  paused,
  active,
  pose,
  aero,
}: Viewer) {
  const id = useId().replace(/:/g, '')
  const url = (name: string) => 'url(#' + id + name + ')'
  const orange = '#ff8000'
  const paint = finish.carbon ? url('weave') : finish.color
  const air = [
    'M-90 243 Q14 224 77 249 T256 269 H706 Q827 261 938 275 H1080',
    'M-90 278 H1060',
    ...Array.from({ length: 6 }, (_, i) => {
      const offset = i * 23
      const up = wing ? 47 : 0
      return (
        'M-90 ' +
        (112 - offset - up) +
        ' Q-16 ' +
        (114 - offset - up) +
        ' 60 ' +
        (117 - offset - up) +
        ' C172 ' +
        (124 - offset - up) +
        ' 282 ' +
        (90 - offset) +
        ' 360 ' +
        (68 - offset) +
        ' S545 ' +
        (31 - offset) +
        ' 657 ' +
        (88 - offset) +
        ' S785 ' +
        (132 - offset) +
        ' 855 ' +
        (151 - offset) +
        ' S948 ' +
        (197 - offset) +
        ' 1090 ' +
        (189 - offset)
      )
    }),
  ]

  return (
    <svg className="p1-profile" aria-hidden="true" viewBox="0 -60 1000 417">
      <defs>
        <pattern id={id + 'weave'} patternUnits="userSpaceOnUse" width="7" height="7">
          <rect width="7" height="7" fill="#434549" />
          <path d="M0 7L7 0" stroke="#23262e" strokeWidth="3" />
        </pattern>
        <linearGradient id={id + 'reflect'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".8" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".07" />
          <stop offset=".41" stopColor="#fff" stopOpacity=".51" />
          <stop offset=".62" stopOpacity=".11" />
          <stop offset=".9" stopOpacity=".54" />
          <stop offset="1" stopColor="#f5f5f5" stopOpacity=".21" />
        </linearGradient>
        <linearGradient id={id + 'glass'}>
          <stop stopColor="#111720" />
          <stop offset=".55" stopColor="#53585c" />
          <stop offset="1" stopColor="#171a21" />
        </linearGradient>
        <radialGradient id={id + 'shade'}>
          <stop stopOpacity=".8" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
        <path
          id={id + 'body'}
          d="M29 166 Q43 127 176 115 Q194 112 252 115 C398 54 498 2 704 128 Q834 125 946 208 Q970 228 956 252 L981 260 L942 269 H67 L36 245 L29 212 L42 195Z"
        />
      </defs>
      <ellipse fill={url('shade')} cx="500" cy="281" rx="505" ry="25" />
      <path d="M69 162L58 80M94 159L84 84" stroke="#575c60" strokeWidth="9" />
      <g transform={'translate(0 ' + (wing ? -50 : 3) + ')'}>
        <path
          d="M26 90L40 130L118 123L144 97 L75 98Z"
          fill="#11161b"
          stroke={pose.view === 'spoiler' ? orange : '#889198'}
          strokeWidth="2"
        />
      </g>
      <use href={'#' + id + 'body'} fill={paint} />
      <use href={'#' + id + 'body'} fill={url('reflect')} />
      <path
        d="M318 111 C438 45 510 40 675 141 L643 151L329 122 Q310 117 318 111Z"
        fill={url('glass')}
        stroke="#1f232a"
        strokeWidth="5"
      />
      <path d="M429 75 L438 132" stroke="#11161b" strokeWidth="9" />
      <path d="M56 234L112 255 H695 L710 239 L899 250 L978 260 H44Z" fill="#0a0d11" />
      <path d="M39 182L30 157 L78 164Q88 171 39 182" fill={lights ? '#e50924' : '#291415'} />
      <path
        d="M38 221L76 238L81 260H49Z"
        stroke={pose.view === 'diffuser' ? orange : '#393c45'}
        strokeWidth="3"
        fill="#17181a"
      />
      <path d="M886 186Q918 188 957 218 L921 211 L942 255L919 258Z" fill="#12171e" />
      <path
        d="M894 189Q906 218 922 230 L915 210L956 219"
        fill="none"
        stroke={lights ? '#ffffff' : '#575962'}
        strokeWidth="4"
      />
      <g transform={doors ? 'rotate(49 640 167)' : ''}>
        <path
          d="M300 157Q324 128 428 135 L647 156L626 234L436 235Q374 233 300 157"
          fill={paint}
          stroke="#14181b"
          strokeWidth="2"
        />
        <path
          d="M314 151 Q351 126 660 183 Q637 238 601 236 L465 229 Q351 229 314 151Z"
          fill="#13161b"
        />
        <path d="M314 151Q397 260 601 236C401 231 454 169 314 151" fill={paint} />
        <path
          d="M318 151Q351 214 426 226 L361 158Z"
          fill={pose.view === 'intake' ? orange : '#22252a'}
        />
        <path d="M590 166l12-20l-19-18q48-8 38 24l-29 20Z" fill="#13151a" />
      </g>
      {[184, 786].map((x) => (
        <g transform={'translate(' + x + ' 211)'} key={x}>
          <circle r="82" fill="#090a0e" />
          <circle r="70" stroke="#25282b" strokeWidth="6" />
          <circle r="54" stroke="#727579" strokeWidth="3" fill="#14171b" />
          <rect x={x > 400 ? -41 : 27} y="-23" width="13" height="46" rx="6" fill={orange} />
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d="M-4 0L-3-52L2-52L4 0Z"
              fill="#888b8f"
              transform={'rotate(' + i * 36 + ')'}
            />
          ))}
          <circle r="13" fill="#303640" stroke="#888" strokeWidth="2" />
        </g>
      ))}
      {aero &&
        flow &&
        air.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={i === 2 || i === 1 ? orange : '#c4d6ec'}
            opacity=".78"
            strokeWidth="1.7"
            strokeDasharray="49 17"
            style={{
              animation:
                'p1-wind ' +
                120 / (speed || 1) +
                's linear infinite ' +
                (!active || paused || !speed ? 'paused' : 'running'),
            }}
          />
        ))}
    </svg>
  )
}
