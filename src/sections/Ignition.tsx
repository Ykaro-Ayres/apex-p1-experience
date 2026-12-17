import { media } from '../services/media'
import { useCallback, useRef, useState, useEffect, useImperativeHandle, type Ref } from 'react'
import {
  ArrowDown,
  Headphones,
  Maximize,
  Minimize,
  Pause,
  Play,
  Power,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Wordmark } from '../components/Brand'
import { usePreferences } from '../stores/experience'

export interface IgnitionApi {
  start: (audio: boolean) => void
}
type Props = {
  ref: Ref<IgnitionApi>
  entered: boolean
  active: boolean
  reduced: boolean
  enter: (audio: boolean) => void
  next: () => void
}

// The last 12 frames blend directly into frame 189 (7.875 s at 24 fps).
const idleTime = 189 / 24
export function Ignition({ ref, entered, active, reduced, enter, next }: Props) {
  const { pt, sound, setSound } = usePreferences()
  const video = useRef<HTMLVideoElement>(null)
  const [paused, pause] = useState(false)
  const [blocked, block] = useState(false)
  const [hidden, hide] = useState(document.hidden)
  const [wide, expand] = useState(false)
  const [revving, setRevving] = useState(false)
  const playing = entered && active && !paused && !hidden
  const slide = useRef(0)

  const play = useCallback(
    (film: HTMLVideoElement) => {
      if (!film.paused) return
      void film.play().catch((error: DOMException) => {
        if (error.name === 'AbortError') return
        if (!film.muted && error.name === 'NotAllowedError') {
          film.muted = true
          setSound(false)
          void film.play().catch(() => pause(true))
        } else if (error.name === 'NotSupportedError') {
          block(true)
        } else pause(true)
      })
    },
    [setSound],
  )
  function start(audio: boolean) {
    const v = video.current!
    v.currentTime = 0
    v.muted = !audio
    v.volume = audio ? 0.9 : 0
    pause(false)
    setRevving(true)
    play(v)
  }
  useImperativeHandle(ref, () => ({ start }))
  useEffect(() => {
    const change = () => hide(document.hidden)
    const resize = () => expand(!!document.fullscreenElement)
    document.addEventListener('visibilitychange', change)
    document.addEventListener('fullscreenchange', resize)
    return () => {
      document.removeEventListener('visibilitychange', change)
      document.removeEventListener('fullscreenchange', resize)
    }
  }, [])
  useEffect(() => {
    const v = video.current!
    if (!entered) return
    const goal = playing && sound ? 0.9 : 0
    if (playing) {
      if (sound) v.muted = false
      play(v)
    }
    const from = v.volume
    const t = performance.now()
    function fade(now: number) {
      const elapsed = Math.min(1, Math.max(0, (now - t) / 280))
      v.volume = from + (goal - from) * elapsed
      if (elapsed < 1) slide.current = requestAnimationFrame(fade)
      else {
        v.muted = !sound
        if (!playing) v.pause()
      }
    }
    if (hidden || paused || (!playing && v.muted)) {
      v.pause()
      v.muted = !sound
    } else slide.current = requestAnimationFrame(fade)
    return () => cancelAnimationFrame(slide.current)
  }, [playing, sound, entered, hidden, paused, play])

  function loop() {
    if (!playing) return
    if (reduced) {
      pause(true)
      return
    }
    const v = video.current!
    v.currentTime = idleTime
    play(v)
  }
  function fullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen().catch(() => expand(false))
  }
  const fsName = wide
    ? pt
      ? 'Sair da tela cheia'
      : 'Exit fullscreen'
    : pt
      ? 'Tela cheia'
      : 'Fullscreen'
  const pauseName = paused ? (pt ? 'Reproduzir' : 'Play') : pt ? 'Pausar' : 'Pause'
  return (
    <section
      id="ignition"
      className={'ignition' + (entered ? ' entered' : '')}
      aria-labelledby="apex-title"
      tabIndex={-1}
    >
      <div className="film-stage">
        <div className="film">
          <img
            src={media('images/ignition.webp')}
            fetchPriority="high"
            alt={
              pt
                ? 'McLaren P1 preta com as lanternas refletidas no asfalto molhado'
                : 'Black McLaren P1 with tail lights reflected in wet asphalt'
            }
          />
          <video
            ref={video}
            playsInline
            preload="none"
            aria-hidden="true"
            src={media('videos/ignition.mp4')}
            onEnded={loop}
            onTimeUpdate={(e) => {
              if (e.currentTarget.currentTime > 1.52 && revving) setRevving(false)
            }}
            onError={() => block(true)}
            style={{ opacity: entered && !blocked ? 1 : 0 }}
          />
        </div>
      </div>
      <div className="film-shade" />
      <h1 id="apex-title" className="film-titles">
        <span className="sr-only">APEX — </span>
        {!entered ? (
          <>
            <Wordmark />
            <span className="film-caption">
              {pt ? 'A EXPERIÊNCIA McLAREN P1' : 'THE McLAREN P1 EXPERIENCE'}
            </span>
          </>
        ) : (
          <span className={'film-name' + (revving && !blocked ? ' pending' : '')}>McLaren P1</span>
        )}
      </h1>
      {!entered ? (
        <>
          <div className="ignition-commands">
            <button type="button" data-magnet className="starter" onClick={() => enter(sound)}>
              <Power size={21} strokeWidth={2.2} />
              {pt ? 'Ligar motor' : 'Start engine'}
            </button>
            <button type="button" className="quiet-entry" onClick={() => enter(!sound)}>
              {sound ? <VolumeX size={16} /> : <Volume2 size={16} />}
              {sound
                ? pt
                  ? 'Entrar sem áudio'
                  : 'Enter without sound'
                : pt
                  ? 'Entrar com áudio'
                  : 'Enter with sound'}
            </button>
          </div>
          <div className="film-left phones">
            <Headphones size={17} />
            {pt ? 'Use fones de ouvido' : 'Headphones recommended'}
          </div>
          {document.fullscreenEnabled && (
            <button
              className="film-right fullscreen"
              type="button"
              onClick={fullscreen}
              title={fsName}
              aria-label={fsName}
            >
              {wide ? <Minimize /> : <Maximize />}
            </button>
          )}
        </>
      ) : (
        <>
          <button className="scroll-cue" onClick={next}>
            <span>{pt ? 'Role para explorar' : 'Scroll to explore'}</span>
            <ArrowDown size={21} strokeWidth={1.4} />
          </button>
          {!blocked ? (
            <div className="film-left film-controls">
              <button
                aria-label={pauseName}
                title={pauseName}
                onClick={() => {
                  if (paused) play(video.current!)
                  pause(!paused)
                }}
              >
                {paused ? <Play /> : <Pause />}
              </button>
              <button
                aria-label={pt ? 'Repetir ignição' : 'Replay ignition'}
                title={pt ? 'Repetir ignição' : 'Replay ignition'}
                onClick={() => start(sound)}
              >
                <RotateCcw />
              </button>
            </div>
          ) : (
            <span className="film-left">{pt ? 'Vídeo indisponível' : 'Video unavailable'}</span>
          )}
          <button
            className="film-right sound"
            data-testid="sound"
            aria-pressed={sound}
            onClick={() => {
              video.current!.muted = false
              setSound(!sound)
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
            <span>
              {pt ? (sound ? 'Som ligado' : 'Som desligado') : sound ? 'Sound on' : 'Sound off'}
            </span>
            <i
              className={'wave' + (sound && playing && !blocked ? ' live' : '')}
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <i key={n} />
              ))}
            </i>
          </button>
        </>
      )}
    </section>
  )
}
