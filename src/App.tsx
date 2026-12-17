import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Nav } from './components/Nav'
import Cursor from './components/Cursor'
import { Ignition, type IgnitionApi } from './sections/Ignition'
import TheIcon from './sections/TheIcon'
import Legacy from './sections/Legacy'
import { chapters, chapterName, usePreferences, type Chapter } from './stores/experience'
import { detectWebGL, useMedia } from './services/useMedia'
import type { connectMotion } from './services/motion'

const Studio = lazy(() => import('./studio/Studio'))
const labs = {
  studio: Studio,
  air: Studio,
  heart: lazy(() => import('./engine/Engine')),
  hybrid: lazy(() => import('./hybrid/Hybrid')),
  performance: lazy(() => import('./performance/Performance')),
}
const labIds = Object.keys(labs) as (keyof typeof labs)[]
let hardware: boolean | undefined

function ChapterLab({
  id,
  active,
  reduced,
}: {
  id: keyof typeof labs
  active: boolean
  reduced: boolean
}) {
  const host = useRef<HTMLElement>(null)
  const [mounted, mount] = useState(false)
  const [near, setNear] = useState(false)
  const { pt, sound, toggleSound } = usePreferences()
  const Scene = labs[id]
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          hardware ??= detectWebGL()
          mount(true)
        }
      },
      { rootMargin: '180px 0px' },
    )
    // Fetch the chapter before it enters. Allocate a GPU context only for a
    // visible stage, so adjacent labs do not all compile shaders at once.
    const visible = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: '-8% 0px',
    })
    observer.observe(host.current!)
    visible.observe(host.current!)
    return () => {
      observer.disconnect()
      visible.disconnect()
    }
  }, [])
  const light = id === 'heart' || id === 'hybrid'
  const placeholder = (
    <div className={'lab-loading' + (light ? ' light' : '')} role="status">
      {chapterName(id, pt)}
    </div>
  )
  return (
    <section id={id} tabIndex={-1} ref={host} aria-label={chapterName(id, pt)}>
      {mounted ? (
        <Suspense fallback={placeholder}>
          <Scene
            pt={pt}
            active={active}
            reduced={reduced}
            webgl={!!hardware && near}
            aero={id === 'air'}
            sound={sound}
            toggleSound={toggleSound}
          />
        </Suspense>
      ) : (
        placeholder
      )}
    </section>
  )
}

export default function App() {
  const [entered, setEntered] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<Chapter>('ignition')
  const [hidden, setHidden] = useState(document.hidden)
  const { pt, setSound } = usePreferences()
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const fine = useMedia('(hover:hover) and (pointer:fine)')
  const ignition = useRef<IgnitionApi>(null)
  const motion = useRef<ReturnType<typeof connectMotion> | null>(null)
  const pending = useRef<Chapter | null>(null)

  useEffect(() => {
    document.documentElement.lang = pt ? 'pt-BR' : 'en'
    document.title = pt ? 'APEX — A experiência McLaren P1' : 'APEX — The McLaren P1 Experience'
  }, [pt])
  useEffect(() => {
    const update = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  useEffect(() => {
    if (!entered || reduced) return
    let ready = true
    import('./services/motion').then(({ connectMotion }) => {
      if (ready) {
        motion.current = connectMotion()
        motion.current.lock(!!document.querySelector('#menu[open]'))
      }
    })
    return () => {
      ready = false
      motion.current?.destroy()
      motion.current = null
    }
  }, [entered, reduced])
  useEffect(() => {
    motion.current?.lock(open)
  }, [open])
  useEffect(() => {
    if (!entered) return
    const sections = chapters.map((c) => document.getElementById(c[0])!)
    function update() {
      let latest: Chapter = 'ignition'
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= innerHeight * 0.42)
          latest = section.id as Chapter
      }
      setActive(latest)
      document.documentElement.style.setProperty(
        '--progress',
        String(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
      )
    }
    if (!pending.current) update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    observer.observe(document.querySelector('main')!)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [entered])

  function enter(audio: boolean) {
    setSound(audio)
    ignition.current?.start(audio)
    setEntered(true)
  }
  function navigate(id: Chapter, fromMenu = false) {
    const target = document.getElementById(id)
    if (!target) return
    const immediate =
      fromMenu || reduced || Math.abs(target.getBoundingClientRect().top) > innerHeight * 1.7
    if (motion.current) {
      motion.current.lock(false)
      motion.current.go(target, immediate)
    } else target.scrollIntoView({ behavior: 'instant' })
    target.focus({ preventScroll: true })
  }
  useEffect(() => {
    if (!entered || open || !pending.current) return
    const id = pending.current
    pending.current = null
    navigate(id, true)
  })
  function go(id: Chapter) {
    if (id === 'ignition' && !entered) {
      setOpen(false)
      return
    }
    if (!entered) {
      setActive(id)
      setEntered(true)
    }
    pending.current = id
    if (!open && entered) {
      pending.current = null
      navigate(id)
    }
    setOpen(false)
  }
  function reset() {
    setOpen(false)
    if (!entered) return
    const film = document.querySelector('video')
    film?.pause()
    setEntered(false)
    setActive('ignition')
    window.scrollTo(0, 0)
    requestAnimationFrame(() =>
      document.querySelector<HTMLButtonElement>('.starter')?.focus({ preventScroll: true }),
    )
  }

  return (
    <>
      <Nav active={active} entered={entered} open={open} setOpen={setOpen} go={go} reset={reset} />
      <main>
        <Ignition
          ref={ignition}
          entered={entered}
          active={active === 'ignition' && !open}
          reduced={reduced}
          enter={enter}
          next={() => go('icon')}
        />
        {entered && (
          <>
            <TheIcon pt={pt} reduced={reduced} />
            {labIds.map((id) => (
              <ChapterLab
                key={id}
                id={id}
                active={active === id && !open && !hidden}
                reduced={reduced}
              />
            ))}
            <Legacy pt={pt} reset={reset} />
          </>
        )}
      </main>
      {fine && !reduced && <Cursor />}
    </>
  )
}
