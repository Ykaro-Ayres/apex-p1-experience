import { useEffect, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { Mark, Wordmark } from './Brand'
import { type Chapter, chapters, usePreferences } from '../stores/experience'

export function Nav({
  active,
  entered,
  open,
  setOpen,
  go,
  reset,
}: {
  active: Chapter
  entered: boolean
  open: boolean
  setOpen: (v: boolean) => void
  go: (id: Chapter) => void
  reset: () => void
}) {
  const { pt, setPt } = usePreferences()
  const nav = useRef<HTMLDialogElement>(null)
  const selected = chapters.findIndex((c) => c[0] === active)
  useEffect(() => {
    const el = nav.current!
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  const lang = (
    <div className="lang" role="group" aria-label={pt ? 'Idioma' : 'Language'}>
      <button lang="en" aria-pressed={!pt} onClick={() => setPt(false)}>
        EN
      </button>
      <span aria-hidden="true">/</span>
      <button lang="pt-BR" aria-pressed={pt} onClick={() => setPt(true)}>
        PT-BR
      </button>
    </div>
  )
  return (
    <>
      <header className={'top-bar' + (active !== 'ignition' ? ' solid' : '')}>
        <button className="brand" aria-label={pt ? 'APEX • Início' : 'APEX • Home'} onClick={reset}>
          <Mark />
          {entered && <Wordmark />}
        </button>
        {active !== 'ignition' && (
          <div className="tracker">
            <b>0{selected + 1}</b>
            <i /> {chapters[selected][pt ? 2 : 1]}
          </div>
        )}
        <div className="nav-buttons">
          {lang}
          <button
            className="menu-toggle"
            aria-label="Menu"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="menu"
          >
            <span>Menu</span>
            <i />
          </button>
        </div>
        {entered && <div className="read-progress" />}
      </header>
      <dialog
        ref={nav}
        id="menu"
        data-lenis-prevent
        aria-label={pt ? 'Capítulos' : 'Chapters'}
        onCancel={() => setOpen(false)}
        onClose={() => setOpen(false)}
      >
        <div className="menu-frame">
          <div className="menu-row">
            <button className="brand" onClick={reset} aria-label={pt ? 'Início' : 'Home'}>
              <Mark />
              <Wordmark />
            </button>
            <div className="nav-buttons">
              {lang}
              <button
                className="menu-toggle"
                aria-label={pt ? 'Fechar' : 'Close'}
                onClick={() => setOpen(false)}
              >
                <span>{pt ? 'Fechar' : 'Close'}</span>
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>
          </div>
          <nav aria-label={pt ? 'Capítulos' : 'Chapters'}>
            {chapters.map(([id, en, br], i) => (
              <a
                href={'#' + id}
                key={id}
                aria-current={active === id ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  go(id)
                }}
              >
                <span>0{i + 1}</span>
                {pt ? br : en}
                <ArrowUpRight />
              </a>
            ))}
          </nav>
          <div className="menu-note">
            {pt ? 'Experiência conceitual independente' : 'Independent concept experience'}{' '}
            <span>McLaren P1 • 2013</span>
          </div>
        </div>
      </dialog>
    </>
  )
}
