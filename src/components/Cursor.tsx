import { useEffect, useRef } from 'react'
export default function Cursor() {
  const cursor = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const ring = cursor.current!
    let old: HTMLElement | null = null
    const reset = () => {
      if (old) {
        old.style.removeProperty('translate')
        old = null
      }
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const target = event.target instanceof Element ? event.target : null
      const magnet = target?.closest<HTMLElement>('[data-magnet]') ?? null
      if (magnet !== old) reset()
      if (magnet) {
        const box = magnet.getBoundingClientRect()
        magnet.style.translate =
          (event.clientX - box.x - box.width / 2) * 0.06 +
          'px ' +
          (event.clientY - box.y - box.height / 2) * 0.11 +
          'px'
        old = magnet
      }
      const link = target?.closest('button,a,select,input,summary')
      ring.classList.toggle('seeking', !!link)
      ring.style.opacity = target?.closest('canvas,dialog') ? '0' : '1'
      ring.style.translate = event.clientX + 'px ' + event.clientY + 'px'
    }
    const hide = () => {
      ring.style.opacity = '0'
      reset()
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
      reset()
    }
  }, [])
  return <div ref={cursor} aria-hidden="true" className="cursor" />
}
