import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'
import type { OrbitInput } from './setup'

type Point = { x: number; y: number }
function separation(points: Map<number, Point>) {
  const [a, b] = points.values()
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function useStage(
  root: RefObject<HTMLDivElement | null>,
  input: RefObject<OrbitInput | null>,
  enabled: boolean,
  manual: () => void,
  reset: () => void,
) {
  const surface = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, Point>())
  const [expanded, setExpanded] = useState(false)

  function move(yaw = 0, pitch = 0, zoom = 1) {
    if (!enabled || !input.current) return
    manual()
    input.current(yaw, pitch, zoom)
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !enabled) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const points = pointers.current
    const prev = points.get(event.pointerId)
    if (!prev) return
    const { clientX: x, clientY: y, currentTarget } = event
    const oldDistance = points.size === 2 ? separation(points) : 0
    points.set(event.pointerId, { x, y })
    if (oldDistance > 1) {
      move(0, 0, separation(points) / oldDistance)
    } else {
      move(
        ((prev.x - x) * Math.PI * 2) / currentTarget.clientWidth,
        ((y - prev.y) * 1.9) / currentTarget.clientHeight,
      )
    }
  }
  function end(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId)
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (!enabled) return
    switch (event.key) {
      case 'ArrowLeft':
        move(0.17)
        break
      case 'ArrowRight':
        move(-0.17)
        break
      case 'ArrowUp':
        move(0, 0.12)
        break
      case 'ArrowDown':
        move(0, -0.12)
        break
      case '+':
      case '=':
        move(0, 0, 1.2)
        break
      case '-':
        move(0, 0, 1 / 1.2)
        break
      case 'Home':
        reset()
        break
      default:
        return
    }
    event.preventDefault()
  }

  useEffect(() => {
    const node = surface.current
    if (!node || !enabled) return
    const wheel = (event: WheelEvent) => {
      // Preserve regular page scrolling while the canvas is embedded.
      if (!event.ctrlKey && !expanded) return
      event.preventDefault()
      manual()
      input.current?.(0, 0, Math.exp(-Math.min(80, Math.max(-80, event.deltaY)) / 380))
    }
    node.addEventListener('wheel', wheel, { passive: false })
    return () => node.removeEventListener('wheel', wheel)
  }, [enabled, input, manual, expanded])

  useEffect(() => {
    const fullscreen = () => setExpanded(document.fullscreenElement === root.current)
    const escape = (event: globalThis.KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !document.fullscreenElement &&
        !document.querySelector('dialog[open]')
      )
        setExpanded(false)
    }
    document.addEventListener('fullscreenchange', fullscreen)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('fullscreenchange', fullscreen)
      document.removeEventListener('keydown', escape)
    }
  }, [root])

  useEffect(() => {
    if (!expanded) return
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = before
    }
  }, [expanded])

  async function toggleSize() {
    if (document.fullscreenElement === root.current) {
      await document.exitFullscreen()
    } else if (!expanded && document.fullscreenEnabled && root.current?.requestFullscreen) {
      try {
        await root.current.requestFullscreen()
      } catch {
        setExpanded(true)
      }
    } else setExpanded(!expanded)
  }

  return {
    expanded,
    toggleSize,
    move,
    surfaceProps: {
      ref: surface,
      onKeyDown: keyboard,
      onPointerDown: down,
      onPointerMove: drag,
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
    },
  }
}
