import { media } from '../services/media'
import { useEffect, useRef } from 'react'

function Counter({ value, reduced, pt }: { value: number; reduced: boolean; pt: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const span = ref.current!
    const format = (n: number) =>
      n.toFixed(Number.isInteger(value) ? 0 : 1).replace('.', pt ? ',' : '.')
    if (reduced) {
      span.textContent = format(value)
      return
    }
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        function count(time: number) {
          const f = Math.min(1, Math.max((time - start) / 1400, 0))
          span.textContent = format(value * (1 - (1 - f) ** 4))
          if (f < 1) frame = requestAnimationFrame(count)
        }
        frame = requestAnimationFrame(count)
      },
      { threshold: 0.25 },
    )
    observer.observe(span)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [pt, reduced, value])
  return <span ref={ref}>{value}</span>
}

export default function TheIcon({ pt, reduced }: { pt: boolean; reduced: boolean }) {
  const stats = [
    [916, 'PS', pt ? 'Potência combinada' : 'Combined power'],
    [900, 'Nm', pt ? 'Torque combinado' : 'Combined torque'],
    [2.8, 's', '0 – 100 km/h'],
    [350, 'km/h', pt ? 'Velocidade limitada' : 'Limited top speed'],
  ] as const
  return (
    <section id="icon" aria-labelledby="icon-title" tabIndex={-1}>
      <div className="icon-inner">
        <div className="icon-head">
          <div>
            <p className="chapter-label">
              <span>02</span> / 08
            </p>
            <h2 className="chapter-title" id="icon-title">
              {pt ? 'O ícone' : 'The Icon'}
            </h2>
          </div>
          <p>
            {pt
              ? 'Quando os dois turbos do V8 de 3,8 litros ainda estão ganhando pressão, o motor elétrico já entrega torque. Juntos, os dois motores produzem 916 PS (cerca de 903 bhp). A tração é traseira.'
              : 'As the twin turbos of the 3.8-litre V8 build boost, the electric motor is already delivering torque. Together they produce 916 PS (about 903 bhp). Drive goes to the rear wheels.'}
          </p>
        </div>
        <div className="icon-photo">
          <img
            src={media('images/editorial/papaya.webp')}
            alt={
              pt
                ? 'McLaren P1 em Volcano Orange no modo Race'
                : 'Volcano Orange McLaren P1 in Race mode'
            }
          />
        </div>
        <dl className="icon-stats">
          {stats.map(([number, unit, title]) => (
            <div key={unit}>
              <dt>{title}</dt>
              <dd>
                <Counter value={number} reduced={reduced} pt={pt} /> <small>{unit}</small>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
