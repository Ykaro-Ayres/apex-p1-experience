import { media } from '../services/media'
import { useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Wordmark } from '../components/Brand'
const milestones = [
  {
    "photo": "lineage",
    "year": "1992",
    "en": [
      "Woking",
      "A name with a lineage",
      "The McLaren F1 set the reference for road-car engineering in the 1990s. Two decades later its spiritual successor borrowed racing language again: P1, as in pole position.",
      "Illustrative frame from the opening film"
    ],
    "br": [
      "Woking",
      "Um nome com linhagem",
      "A McLaren F1 definiu a referência de engenharia em carros de rua nos anos 1990. Duas décadas depois, sua sucessora espiritual voltou a usar a linguagem das pistas: P1, de pole position.",
      "Quadro ilustrativo do filme de abertura"
    ]
  },
  {
    "photo": "paris",
    "en": [
      "Paris",
      "A shape takes form",
      "At the 2012 Paris Motor Show, McLaren unveiled the P1 design study. A carbon-fibre MonoCage formed the centre of the car. The close-fitting body left room for air to reach the engine and the rear wing.",
      "Red P1 design study in Paris"
    ],
    "br": [
      "Paris",
      "A primeira forma",
      "No Salão de Paris de 2012, a McLaren apresentou o estudo da P1. A estrutura central MonoCage usava fibra de carbono. A carroceria deixava espaço para o ar chegar ao motor e ao aerofólio.",
      "Estudo da P1 vermelha em Paris"
    ],
    "year": "2012"
  },
  {
    "photo": "geneva",
    "en": [
      "Geneva",
      "Two motors, one axle",
      "In March 2013 the production P1 broke cover in Geneva. Its electric motor filled the gap in torque while the turbos spooled up. In October, McLaren delivered the first customer car.",
      "Yellow production P1 at the 2013 Geneva Motor Show"
    ],
    "br": [
      "Genebra",
      "Dois motores, um eixo",
      "Em março de 2013, a McLaren revelou a versão de produção em Genebra. O motor elétrico compensava a demora na resposta dos turbos. Em outubro, o primeiro cliente recebeu sua P1.",
      "P1 amarela no Salão de Genebra em 2013"
    ],
    "year": "2013"
  },
  {
    "photo": "deliveries",
    "year": "2013",
    "en": [
      "Woking",
      "Confirmed, then sold out",
      "In October 2013 McLaren confirmed 2.8 s to 100 km/h and 16.5 s to 300 km/h as the first customer car was delivered. Every one of the 375 cars had already been sold.",
      "Illustrative frame from the opening film"
    ],
    "br": [
      "Woking",
      "Confirmada e esgotada",
      "Em outubro de 2013 a McLaren confirmou 2,8 s até 100 km/h e 16,5 s até 300 km/h, enquanto entregava o primeiro carro a um cliente. Todas as 375 unidades já estavam vendidas.",
      "Quadro ilustrativo do filme de abertura"
    ]
  },
  {
    "photo": "blue",
    "en": [
      "California",
      "A tenth at a time",
      "After development in Arctic cold and Death Valley heat, the P1 faced independent testing. In 2014, Motor Trend clocked the VP5 validation prototype through the quarter mile in 9.8 seconds.",
      "Azure Blue P1 on a California road"
    ],
    "br": [
      "Califórnia",
      "Décimo por décimo",
      "Depois de enfrentar o frio do Ártico e o calor do Vale da Morte, a P1 passou por testes independentes. Em 2014, a Motor Trend cronometrou o protótipo VP5 em 9,8 segundos no quarto de milha.",
      "P1 azul em uma estrada da Califórnia"
    ],
    "year": "2014"
  },
  {
    "photo": "coast",
    "en": [
      "Woking",
      "Car number 375",
      "In December 2015, the last road-going P1 left Woking. Across just 375 cars, McLaren had demonstrated how electric torque and active aerodynamics could work together in a new generation of hybrid hypercars.",
      "Black McLaren P1 with both dihedral doors raised in Monterey"
    ],
    "br": [
      "Woking",
      "A unidade 375",
      "Em dezembro de 2015, a última P1 de rua saiu de Woking. Com apenas 375 carros, a McLaren mostrou como unir torque elétrico e aerodinâmica ativa em uma nova geração de hipercarros híbridos.",
      "McLaren P1 preta em Monterey com as duas portas diédricas abertas"
    ],
    "year": "2015"
  },
  {
    "photo": "future",
    "year": "2015+",
    "en": [
      "McLaren",
      "The reference",
      "With its hybrid contemporaries, the P1 showed that electrification could make a hypercar quicker and more responsive. It remains the benchmark McLaren’s later hybrid flagships are measured against.",
      "Illustrative frame from the opening film"
    ],
    "br": [
      "McLaren",
      "A referência",
      "Junto com seus contemporâneos híbridos, a P1 mostrou que a eletrificação podia deixar um hipercarro mais rápido e mais responsivo. Continua sendo a referência para os carros-chefe híbridos que a McLaren lançou depois.",
      "Quadro ilustrativo do filme de abertura"
    ]
  }
]

const info = [
  ['TECHNICAL_SOURCES.md', 'Technical sources', 'Fontes técnicas'],
  ['PHOTOGRAPHS.md', 'Photography & credits', 'Fotografias e créditos'],
  ['ASSET_LICENSES.md', 'Asset licenses', 'Licenças dos recursos'],
  ['THIRD_PARTY.txt', 'Software notices', 'Licenças do software'],
] as const

function Credits({ pt }: { pt: boolean }) {
  const modal = useRef<HTMLDialogElement>(null)
  const title = pt ? 'Créditos e fontes' : 'Credits & sources'
  return (
    <>
      <button onClick={() => modal.current?.showModal()}>
        {title} <ArrowUpRight />
      </button>
      <dialog ref={modal} className="credits" data-lenis-prevent aria-labelledby="credits-title">
        <div>
          <h3 id="credits-title">{title}</h3>
          <button aria-label={pt ? 'Fechar' : 'Close'} onClick={() => modal.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          {pt
            ? 'Conceito independente de Ykaro Steffano Souza da Silva. A geometria do carro e do motor é ilustrativa. Filme e áudio da abertura fornecidos para este projeto.'
            : 'Independent concept by Ykaro Steffano Souza da Silva. The car and engine geometry are illustrative. Opening film and audio supplied for this project.'}
        </p>
        <p>
          {pt ? 'Fotografias de' : 'Photography by'} Rutger van der Maar, Axion23 (CC BY 2.0){' '}
          {pt ? 'e' : 'and'} Norbert Aepli, Switzerland (CC BY 3.0).{' '}
          {pt ? 'Recortes por' : 'Crops by'} Tony Patt {pt ? 'e' : 'and'} ReneeWrites.
        </p>
        {info.map(([file, en, br]) => (
          <a href={media('info/' + file)} key={file} target="_blank" rel="noopener noreferrer">
            {pt ? br : en}
            <ArrowUpRight />
          </a>
        ))}
      </dialog>
    </>
  )
}

export default function Legacy({ pt, reset }: { pt: boolean; reset: () => void }) {
  const [index, set] = useState(0)
  const event = milestones[index]
  const [city, title, body, alt] = event[pt ? 'br' : 'en']
  const repo = import.meta.env.VITE_REPO_URL
  const linkedin = import.meta.env.VITE_LINKEDIN_URL
  return (
    <section id="legacy" tabIndex={-1} aria-labelledby="legacy-title">
      <div className="archive">
        <div className="legacy-title">
          <div>
            <p className="chapter-label">
              <span>08</span> / 08
            </p>
            <h2 className="chapter-title" id="legacy-title">
              {pt ? 'O legado' : 'The Legacy'}
            </h2>
          </div>
          <p>1992 — 2015+</p>
        </div>
        <div className="timeline" role="group" aria-label={pt ? 'Linha do tempo' : 'Timeline'}>
          {milestones.map((m, i) => (
            <button key={m.photo} aria-pressed={i === index} onClick={() => set(i)}>
              {m.year}
            </button>
          ))}
        </div>
        <div className="legacy-story">
          <figure
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return
              const rect = e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.setProperty(
                '--px',
                ((e.clientX - rect.left) * 100) / rect.width + '%',
              )
              e.currentTarget.style.setProperty(
                '--py',
                ((e.clientY - rect.top) * 100) / rect.height + '%',
              )
            }}
          >
            <img
              key={event.photo}
              loading="lazy"
              src={media('images/editorial/' + event.photo + '.webp')}
              alt={alt}
            />
          </figure>
          <article>
            <div aria-live="polite" key={event.photo}>
              <small>
                {city} / {event.year}
              </small>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
            <div className="year-controls">
              <button
                aria-label={pt ? 'Ano anterior' : 'Previous year'}
                onClick={() => set((index + milestones.length - 1) % milestones.length)}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label={pt ? 'Próximo ano' : 'Next year'}
                onClick={() => set((index + 1) % milestones.length)}
              >
                <ChevronRight />
              </button>
            </div>
          </article>
        </div>
      </div>
      <div className="closing">
        <img src={media('images/ignition.webp')} alt="" loading="lazy" />
        <p className="closing-words">
          {pt ? 'Engenharia que torna' : 'Engineering'}
          <br />
          {pt ? 'o impossível real' : 'the impossible'}
          <span>.</span>
        </p>
        <button className="return" onClick={reset}>
          {pt ? 'Voltar à ignição' : 'Back to ignition'} <ArrowUp size={18} />
        </button>
      </div>
      <footer>
        <Wordmark />
        <div>
          <p>
            {pt ? 'Design e desenvolvimento por' : 'Designed and developed by'}{' '}
            <strong>Ykaro Steffano Souza da Silva.</strong>
          </p>
          <p>
            {pt
              ? 'Experiência conceitual independente, sem vínculo com a McLaren Automotive.'
              : 'Independent concept experience. Unaffiliated with McLaren Automotive.'}
          </p>
        </div>
        <nav aria-label={pt ? 'Sobre' : 'About'}>
          <a
            href="https://ykaro-ayres.github.io/Portifolio/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {pt ? 'Portfólio' : 'Portfolio'} <ArrowUpRight />
          </a>
          {repo && (
            <a href={repo} target="_blank" rel="noopener noreferrer">
              GitHub <ArrowUpRight />
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight />
            </a>
          )}
          <Credits pt={pt} />
        </nav>
      </footer>
    </section>
  )
}
