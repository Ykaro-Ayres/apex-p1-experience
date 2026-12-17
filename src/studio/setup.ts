export const finishes = [
  { en: 'Papaya Orange', pt: 'Laranja Papaya', color: '#ff7800' },
  { en: 'Obsidian Black', pt: 'Preto Obsidiana', color: '#191b1e' },
  { en: 'Titanium Silver', pt: 'Prata Titânio', color: '#aeb4be' },
  { en: 'Arctic White', pt: 'Branco Ártico', color: '#f4f4f2' },
  { en: 'Volcano Yellow', pt: 'Amarelo Vulcão', color: '#ffca00' },
  { en: 'Racing Blue', pt: 'Azul Racing', color: '#1261cf' },
  { en: 'Carbon Fiber', pt: 'Fibra de carbono', color: '#37393c', carbon: true },
]

export const angles = ['front', 'side', 'rear', 'top'] as const
export type Angle = (typeof angles)[number]
export const areas = ['intake', 'spoiler', 'diffuser'] as const
export type Area = (typeof areas)[number]
export type View = Angle | Area | 'cockpit'
export type Pose = { view: View; key: number }

export const areaCopy = {
  intake: {
    en: 'Air intakes',
    pt: 'Entradas de ar',
    text: 'The sculpted door channels air into the side intake to help cool the powertrain.',
    texto:
      'O contorno da porta direciona o ar para a entrada lateral e ajuda a resfriar o sistema de propulsão.',
  },
  spoiler: {
    en: 'Active wing',
    pt: 'Asa ativa',
    text: 'The wing rises into the airflow to increase rear downforce. Its angle also affects drag.',
    texto:
      'A asa se eleva no fluxo de ar para aumentar a força vertical sobre a traseira. O ângulo também afeta o arrasto.',
  },
  diffuser: {
    en: 'Diffuser',
    pt: 'Difusor',
    text: 'The widening passage at the tail guides air out from under the car and helps generate downforce.',
    texto:
      'A passagem se alarga na traseira, conduz o ar que vem do assoalho e ajuda a manter o carro junto ao solo.',
  },
}

export type Viewer = {
  active: boolean
  reduced: boolean
  pose: Pose
  light: boolean
  finish: (typeof finishes)[number]
  doors: boolean
  wing: boolean
  lights: boolean
  aero: boolean
  speed: number
  flow: boolean
  paused: boolean
}

export type OrbitInput = (yaw: number, pitch: number, zoom: number) => void
