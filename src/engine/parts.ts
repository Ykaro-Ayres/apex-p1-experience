// Independent, illustrative twin-turbo V8. Units are local to this model.
export type Vec = [number, number, number]
export type Text = readonly [en: string, pt: string]
export const systems = {
  structure: ['Structure', 'Estrutura'],
  rotation: ['Rotating assembly', 'Conjunto móvel'],
  breathing: ['Air & exhaust', 'Ar e escape'],
  timing: ['Valve train', 'Comando de válvulas'],
  fluids: ['Oil & coolant', 'Óleo e arrefecimento'],
} as const
export type System = keyof typeof systems

const cycle = 'https://www.grc.nasa.gov/www/k-12/airplane/engopt.html'
const structure = 'https://en.wikipedia.org/wiki/Internal_combustion_engine'
const turbo =
  'https://www.garrettmotion.com/knowledge-center-category/oem/what-is-a-turbo-and-how-does-it-work/'
const p1 =
  'https://www.caranddriver.com/news/a15370070/ten-things-you-probably-didnt-know-and-neither-did-we-about-mclarens-p1/'

type Definition = { name: Text; system: System; description: Text; source: string; material?: Text }
const definitions = {
  block: {
    name: ['Cylinder block', 'Bloco do motor'],
    system: 'structure',
    description: [
      'Two banks of four cylinders guide the pistons. The lower casting supports the crankshaft bearings.',
      'Duas bancadas de quatro cilindros guiam os pistões. A base do bloco apoia os mancais do virabrequim.',
    ],
    material: ['Reinforced aluminium block on the P1', 'Bloco de alumínio reforçado na P1'],
    source: p1,
  },
  head: {
    name: ['Cylinder head', 'Cabeçote'],
    system: 'structure',
    description: [
      'Seals the top of a cylinder bank. Its ports let fresh charge in and spent gases out.',
      'Veda o topo de uma bancada de cilindros. Os dutos conduzem o ar de admissão e os gases de escape.',
    ],
    source: structure,
  },
  cover: {
    name: ['Cam cover', 'Tampa de válvulas'],
    system: 'structure',
    description: [
      'Covers the camshafts and keeps the lubricating oil inside the cylinder head.',
      'Protege os comandos e retém o óleo de lubrificação no cabeçote.',
    ],
    source: structure,
  },
  bolts: {
    name: ['Cover fasteners', 'Parafusos da tampa'],
    system: 'structure',
    description: [
      'A row of fasteners clamps the cover and compresses its seal against the head.',
      'Uma fileira de parafusos fixa a tampa e comprime a junta contra o cabeçote.',
    ],
    source: structure,
  },
  crank: {
    name: ['Crankshaft', 'Virabrequim'],
    system: 'rotation',
    description: [
      'Connecting rods push against offset journals. That leverage converts the pistons’ straight strokes into rotation.',
      'As bielas atuam sobre os moentes excêntricos. Essa alavanca converte o movimento linear dos pistões em rotação.',
    ],
    source: cycle,
  },
  piston: {
    name: ['Piston', 'Pistão'],
    system: 'rotation',
    description: [
      'Compresses the charge as it rises. After ignition, expanding gases drive the crown back down the bore.',
      'Na subida, comprime a mistura. Após a ignição, os gases em expansão empurram a cabeça do pistão para baixo.',
    ],
    source: cycle,
  },
  rod: {
    name: ['Connecting rod', 'Biela'],
    system: 'rotation',
    description: [
      'Connects the piston pin to an offset crank journal. It pivots as the journal sweeps through its circle.',
      'Liga o pino do pistão ao moente do virabrequim. Oscila à medida que o moente descreve um círculo.',
    ],
    source: cycle,
  },
  cam: {
    name: ['Camshaft', 'Comando de válvulas'],
    system: 'timing',
    description: [
      'Lobes open the valves in sequence. In a four-stroke cycle the shaft turns once for every two revolutions of the crank.',
      'Os ressaltos abrem as válvulas em sequência. Em um ciclo de quatro tempos, o eixo gira uma vez a cada duas voltas do virabrequim.',
    ],
    source: cycle,
  },
  valve: {
    name: ['Valve pair', 'Par de válvulas'],
    system: 'timing',
    description: [
      'Intake valves admit fresh charge. Exhaust valves release spent gases. Both close for compression.',
      'As válvulas de admissão deixam a mistura entrar, e as de escape liberam os gases queimados. Ambas se fecham na compressão.',
    ],
    source: cycle,
  },
  spring: {
    name: ['Return springs', 'Molas de retorno'],
    system: 'timing',
    description: [
      'Spring force returns each valve to its seat as the cam lobe moves away.',
      'A força da mola devolve cada válvula à sede quando o ressalto do comando se afasta.',
    ],
    source: cycle,
  },
  timing: {
    name: ['Timing sprockets', 'Engrenagens de distribuição'],
    system: 'timing',
    description: [
      'The timing drive couples the crankshaft to the camshafts so valve opening follows piston travel.',
      'A distribuição acopla o virabrequim aos comandos para sincronizar as válvulas com o curso dos pistões.',
    ],
    source: structure,
  },
  chain: {
    name: ['Timing chain', 'Corrente de distribuição'],
    system: 'timing',
    description: [
      'The chain transfers rotation between sprockets. Its path here is schematic.',
      'A corrente transmite a rotação entre as engrenagens. O trajeto mostrado é esquemático.',
    ],
    source: structure,
  },
  intake: {
    name: ['Intake manifold', 'Coletor de admissão'],
    system: 'breathing',
    description: [
      'A shared chamber distributes air from the compressor side to eight intake runners.',
      'Uma câmara distribui o ar vindo dos compressores aos oito dutos de admissão.',
    ],
    source: turbo,
  },
  exhaust: {
    name: ['Exhaust manifold', 'Coletor de escape'],
    system: 'breathing',
    description: [
      'The runners collect hot gases from four cylinders and route them towards the turbine.',
      'Os tubos reúnem os gases quentes de quatro cilindros e os conduzem até a turbina.',
    ],
    source: turbo,
  },
  housing: {
    name: ['Turbocharger', 'Turbocompressor'],
    system: 'breathing',
    description: [
      'The rear volute guides exhaust gas onto the turbine. The front housing collects the air compressed by the impeller.',
      'A voluta traseira conduz os gases de escape à turbina. A carcaça dianteira coleta o ar comprimido pelo rotor.',
    ],
    source: turbo,
  },
  rotor: {
    name: ['Turbo rotor', 'Rotor do turbo'],
    system: 'breathing',
    description: [
      'The turbine extracts energy from exhaust gas. Its shaft spins the compressor wheel on the opposite end.',
      'A turbina aproveita a energia dos gases de escape. Pelo eixo, aciona a roda do compressor na outra ponta.',
    ],
    source: turbo,
  },
  sump: {
    name: ['Oil pan', 'Cárter'],
    system: 'fluids',
    description: [
      'Collects oil draining from the moving assembly at the bottom of the crankcase.',
      'Recolhe o óleo que escorre do conjunto móvel na parte inferior do motor.',
    ],
    source: structure + '#Lubrication',
  },
  pump: {
    name: ['Coolant pump', 'Bomba de arrefecimento'],
    system: 'fluids',
    description: [
      'Circulates fluid through the engine’s cooling passages to carry heat away from the cylinders.',
      'Faz o fluido circular pelos canais de arrefecimento para retirar calor dos cilindros.',
    ],
    source: structure + '#Cooling',
  },
} as const satisfies Record<string, Definition>

export type Kind = keyof typeof definitions
export type Side = -1 | 1
export type Part = Definition & {
  id: string
  kind: Kind
  mesh: string
  side: Side
  index: number
  origin: Vec
  rotation: Vec
  travel: Vec
  camera: Vec
  dependencies: string[]
}

export const strokeRadius = 0.205
export const rodLength = 0.86
export const bankAngle = Math.PI / 4
export const cylinderZ = (index: number, side: Side) => 0.99 - 0.66 * index + side * 0.066
export const pinPhase = (index: number) => [0, Math.PI, Math.PI, 0][index]
export function bank(side: Side, distance: number, z: number, offset = 0): Vec {
  return [(side * distance + offset) * Math.SQRT1_2, (distance - side * offset) * Math.SQRT1_2, z]
}

// Project the crank pin on each cylinder axis and enforce a rigid rod length.
export function linkage(index: number, side: Side, time: number) {
  const phase = time + pinPhase(index)
  const local = phase + side * bankAngle
  const dx = -strokeRadius * Math.sin(local)
  const height = strokeRadius * Math.cos(local) + Math.sqrt(rodLength ** 2 - dx ** 2)
  const z = cylinderZ(index, side)
  const pin: Vec = [-strokeRadius * Math.sin(phase), strokeRadius * Math.cos(phase), z]
  return { pin, crown: bank(side, height, z), angle: Math.asin(dx / rodLength) - side * bankAngle }
}

function inventory() {
  const list: Part[] = []
  function add(
    kind: Kind,
    origin: Vec,
    travel: Vec,
    dependencies: string[],
    side?: Side,
    index?: number,
    angle = 0,
    camera?: Vec,
  ) {
    const def = definitions[kind]
    const serial = (side ? (side < 0 ? 'A' : 'B') : '') + (index === undefined ? '' : index + 1)
    const id = serial ? kind + '-' + serial : kind
    const suffix = serial ? ' · ' + serial : ''
    list.push({
      ...def,
      name: [def.name[0] + suffix, def.name[1] + suffix],
      kind,
      id,
      mesh: 'apex_' + id.replace('-', '_'),
      origin,
      travel,
      rotation: [0, 0, angle],
      camera: camera ?? [side ? side * 1.05 : 0.52, 0.6, 1],
      dependencies,
      side: side ?? 1,
      index: index ?? 0,
    })
  }
  add('block', [0, 0, 0], [0, -0.2, 0], [])
  add('crank', [0, 0, 0], [0, -1, 0], ['block'], undefined, undefined, 0, [1, 0.4, 0.38])
  add('sump', [0, -0.52, 0], [0, -1.68, 0], ['block'])
  add('intake', [0, 1.83, 0], [0, 2.1, 0], ['head-A', 'head-B'])
  add('pump', [0, 0.78, 1.5], [0, 0.12, 1.11], ['block'])
  add(
    'timing',
    [0, 0, 1.56],
    [0, -0.41, 1.56],
    ['crank', 'cam-A1', 'cam-A2', 'cam-B1', 'cam-B2'],
    undefined,
    undefined,
    0,
    [0.12, 0.23, 1],
  )
  add('chain', [0, 0, 1.56], [0, -0.41, 2.07], ['timing'], undefined, undefined, 0, [0.12, 0.23, 1])
  for (const side of [-1, 1] as const) {
    const label = side < 0 ? 'A' : 'B'
    const angle = -side * bankAngle
    const row = (d: number, z = 0, offset = 0) => bank(side, d, z, side * offset)
    add('head', row(1.405), row(1.42), ['block'], side, undefined, angle)
    add('cover', row(1.815), row(2.96), ['head-' + label], side, undefined, angle)
    add('bolts', row(1.99), row(3.32), ['cover-' + label], side, undefined, angle)
    add('exhaust', [side * 1.27, 0.675, 0], [side * 2.4, -0.14, -0.7], ['head-' + label], side)
    add(
      'housing',
      [side * 2, 0.55, 0.84],
      [side * 1.93, -0.66, 0.39],
      ['exhaust-' + label],
      side,
      undefined,
      0,
      [side * 0.27, 0.22, 1],
    )
    add(
      'rotor',
      [side * 2, 0.55, 0.84],
      [side * 1.93, -0.66, 1.46],
      ['housing-' + label],
      side,
      undefined,
      0,
      [side * 0.55, 0.32, 1],
    )
    for (let j = 0; j < 2; j++)
      add(
        'cam',
        row(1.71, 0, (j - 0.5) * 0.33),
        row(2.52, 0, (j - 0.5) * 0.46),
        ['head-' + label],
        side,
        j,
        angle,
      )
    for (let i = 0; i < 4; i++) {
      const z = cylinderZ(i, side)
      const { pin, crown, angle: rodAngle } = linkage(i, side, 0)
      const cylinder = label + (i + 1)
      add('piston', crown, row(1.01, z * 0.39), ['rod-' + cylinder], side, i, angle)
      add('rod', pin, row(0.49, z * 0.32), ['crank'], side, i, rodAngle)
      add(
        'valve',
        row(1.255, z),
        row(1.95, z * 0.26),
        ['head-' + label, 'cam-' + label + '1', 'cam-' + label + '2'],
        side,
        i,
        angle,
      )
      add('spring', row(1.488, z), row(2.17, z * 0.26), ['valve-' + cylinder], side, i, angle)
    }
  }
  return list
}

export const parts = inventory()
export const partById = new Map(parts.map((part) => [part.id, part]))
export const clearance = new Set<Kind>([
  'block',
  'sump',
  'head',
  'cover',
  'bolts',
  'timing',
  'chain',
  'pump',
  'intake',
  'exhaust',
])

export function transform(part: Part, progress: number, time: number) {
  const { side, index, kind } = part
  let position = part.origin
  let angle = part.rotation[2]
  if (time !== 0) {
    if (kind === 'crank') angle = time
    if (kind === 'cam') angle += time / 2
    if (kind === 'rotor') angle = time * 3.2 * side
    if (kind === 'piston' || kind === 'rod') {
      const link = linkage(index, side, time)
      position = kind === 'piston' ? link.crown : link.pin
      if (kind === 'rod') angle = link.angle
    }
    if (kind === 'valve' || kind === 'spring') {
      const phase = (time + pinPhase(index) + side * bankAngle) * 0.5 + (index > 1 ? Math.PI : 0)
      const lift = Math.max(0, Math.sin(2 * phase)) * 0.065
      position = bank(side, (kind === 'valve' ? 1.255 : 1.488) - lift, position[2])
    }
  }
  // Remove outer layers first. Every pose is evaluated from rest, never accumulated.
  const delay = clearance.has(kind) ? 0 : 0.14
  const t = Math.min(1, Math.max(0, (progress - delay) / 0.86))
  const blend = t * t * (3 - 2 * t)
  return {
    x: position[0] + part.travel[0] * blend,
    y: position[1] + part.travel[1] * blend,
    z: position[2] + part.travel[2] * blend,
    angle,
  }
}
