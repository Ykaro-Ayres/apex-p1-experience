import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger)

export function connectMotion() {
  const scroll = new Lenis({
    duration: 0.92,
    autoRaf: false,
    prevent: (node) =>
      !!node.closest(
        'dialog, [data-lenis-prevent], [role="listbox"], input,select,textarea,canvas',
      ),
  })
  scroll.on('scroll', ScrollTrigger.update)
  const animate = (time: number) => scroll.raf(time * 1000)
  gsap.ticker.add(animate)
  const media = gsap.matchMedia()
  const scene = gsap.context(() => {
    gsap.to('.film-stage', {
      scale: 1.075,
      opacity: 0.2,
      ease: 'none',
      scrollTrigger: { trigger: '#ignition', start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.from('.icon-head', {
      y: 66,
      opacity: 0,
      scrollTrigger: { trigger: '#icon', start: 'top 92%', end: 'top 25%', scrub: true },
    })
    media.add('(min-width: 900px) and (min-height: 650px)', () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: '#icon',
          scrub: 0.55,
          start: 'top top',
          end: 'bottom bottom',
          invalidateOnRefresh: true,
        },
      })
      timeline.fromTo('.icon-photo img', { scale: 1.18 }, { scale: 1, ease: 'none' }, 0)
      timeline.fromTo('.icon-stats', { y: 24 }, { y: 0, ease: 'none' }, 0)
    })
    gsap.from('.legacy-title', {
      y: 54,
      opacity: 0,
      scrollTrigger: { trigger: '#legacy', start: 'top 95%', end: 'top 42%', scrub: true },
    })
    gsap.from('.closing-words', {
      y: 65,
      opacity: 0,
      scrollTrigger: { trigger: '.closing', start: 'top 78%', end: 'top 10%', scrub: true },
    })
  })
  const observer = new ResizeObserver(() => {
    ScrollTrigger.refresh()
  })
  observer.observe(document.querySelector('main')!)
  return {
    lock(value: boolean) {
      if (value) scroll.stop()
      else scroll.start()
    },
    go(target: HTMLElement, immediate: boolean) {
      scroll.scrollTo(target, { immediate, force: true, duration: 1.08 })
    },
    destroy() {
      observer.disconnect()
      media.revert()
      scene.revert()
      gsap.ticker.remove(animate)
      scroll.destroy()
    },
  }
}
