import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Images, X, ZoomIn, ZoomOut } from 'lucide-react'
import { media } from '../services/media'
import './interior.css'

const photos = [
  {
    file: 'cabin.jpg',
    title: ['Inside the P1', 'Por dentro da P1'],
    alt: [
      'The raised driver’s door frames the steering wheel, centre console and carbon fibre roof of a yellow McLaren P1.',
      'A porta aberta emoldura o volante, o console central e o teto de fibra de carbono de uma McLaren P1 amarela.',
    ],
  },
  {
    file: 'cluster.webp',
    title: ['Digital instruments', 'Painel digital'],
    alt: [
      'A view through the steering wheel of the digital display with a side profile of the P1.',
      'Vista pelo volante do painel digital que exibe a P1 de perfil.',
    ],
  },
]

export default function Interior({ pt }: { pt: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const slide = useRef<HTMLDivElement>(null)
  const pan = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const [index, setIndex] = useState(0)
  const [opened, setOpened] = useState(false)
  const [zoom, setZoom] = useState(false)
  const locale = Number(pt)
  const current = photos[index]
  const label = pt ? 'Fotos do interior' : 'Interior photos'
  const magnify = zoom
    ? pt
      ? 'Reduzir foto'
      : 'Zoom out of photo'
    : pt
      ? 'Ampliar foto'
      : 'Zoom into photo'
  function select(i: number) {
    setZoom(false)
    setIndex((i + photos.length) % photos.length)
  }
  function toggleZoom() {
    setZoom(!zoom)
    requestAnimationFrame(() => {
      const el = slide.current
      if (el) {
        el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
        el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
      }
    })
  }
  return (
    <>
      <button
        type="button"
        className="cabin-launch"
        title={label}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => {
          setOpened(true)
          dialog.current?.showModal()
        }}
      >
        <Images size={18} strokeWidth={1.5} aria-hidden="true" /> Interior
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        className="cabin"
        data-lenis-prevent
        onClose={() => {
          setOpened(false)
          setZoom(false)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && zoom) {
            e.preventDefault()
            e.stopPropagation()
            setZoom(false)
          } else if (!zoom && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault()
            select(index + (e.key === 'ArrowRight' ? 1 : -1))
          }
        }}
      >
        {opened && (
          <>
            <div className="cabin-head">
              <span className="chapter-label">
                <span>McLaren P1</span> / Interior
              </span>
              <button
                className="p1-tool"
                aria-label={magnify}
                aria-pressed={zoom}
                onClick={toggleZoom}
              >
                {zoom ? <ZoomOut size={21} /> : <ZoomIn size={21} />}
              </button>
              <button
                className="p1-tool"
                aria-label={pt ? 'Fechar galeria' : 'Close gallery'}
                onClick={() => dialog.current?.close()}
              >
                <X size={23} />
              </button>
            </div>
            <div
              className={'cabin-photo' + (zoom ? ' enlarged' : '')}
              ref={slide}
              tabIndex={zoom ? 0 : undefined}
              onPointerDown={(event) => {
                if (!zoom || event.pointerType !== 'mouse' || event.button !== 0) return
                const el = event.currentTarget
                el.setPointerCapture(event.pointerId)
                pan.current = {
                  x: event.clientX,
                  y: event.clientY,
                  left: el.scrollLeft,
                  top: el.scrollTop,
                }
              }}
              onPointerMove={(event) => {
                const prev = pan.current
                if (!prev || !zoom) return
                event.currentTarget.scrollTo(
                  prev.left + prev.x - event.clientX,
                  prev.top + prev.y - event.clientY,
                )
              }}
              onLostPointerCapture={() => {
                pan.current = null
              }}
              onTouchStart={(e) => {
                const t = e.touches[0]
                start.current =
                  !zoom && e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
              }}
              onTouchEnd={(e) => {
                const first = start.current
                start.current = null
                if (!first || zoom) return
                const t = e.changedTouches[0]
                const dx = t.clientX - first.x
                if (Math.abs(dx) > Math.max(46, Math.abs(t.clientY - first.y)))
                  select(index + (dx < 0 ? 1 : -1))
              }}
            >
              <img
                key={current.file}
                draggable="false"
                src={media('local/' + current.file)}
                alt={current.alt[locale]}
              />
            </div>
            <div className="cabin-footer">
              <div aria-live="polite" aria-atomic="true" className="cabin-title">
                <span className="chapter-label">
                  <span>0{index + 1}</span> / 02
                </span>
                <h3>{current.title[locale]}</h3>
              </div>
              <div className="cabin-thumbs">
                {photos.map((photo, i) => (
                  <button
                    type="button"
                    key={photo.file}
                    aria-label={photo.title[locale]}
                    aria-pressed={index === i}
                    onClick={() => select(i)}
                  >
                    <img alt="" src={media('local/' + photo.file)} />
                  </button>
                ))}
              </div>
              <div className="cabin-nav">
                <button
                  className="p1-tool"
                  aria-label={pt ? 'Foto anterior' : 'Previous photo'}
                  onClick={() => select(index - 1)}
                >
                  <ArrowLeft size={21} />
                </button>
                <button
                  className="p1-tool"
                  aria-label={pt ? 'Próxima foto' : 'Next photo'}
                  onClick={() => select(index + 1)}
                >
                  <ArrowRight size={21} />
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
