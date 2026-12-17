export const parts = ['battery', 'v8', 'motor', 'gearbox'] as const
export type Part = (typeof parts)[number]

/** Schematic power paths. Branches express energy transfer, not cable routing. */
export const paths = {
  combined: ['battery', 'combustion', 'electric', 'drive'],
  electric: ['battery', 'electric', 'drive'],
  combustion: ['combustion', 'drive'],
  charge: ['generator', 'battery'],
} as const

export type Mode = keyof typeof paths
export type Path = (typeof paths)[Mode][number]

export const modes = Object.keys(paths) as Mode[]
export const selectedParts: Record<Mode, readonly Part[]> = {
  combined: parts,
  electric: ['battery', 'motor', 'gearbox'],
  combustion: ['v8', 'gearbox'],
  charge: ['v8', 'motor', 'battery'],
}

export function powerText(pt: boolean) {
  return {
    combined: {
      label: pt ? 'Combinado' : 'Combined',
      metric: pt ? 'Potência combinada' : 'Combined output',
      value: '916',
      unit: 'PS',
      story: pt
        ? 'O motor elétrico entrega torque enquanto os turbos ganham pressão. A transmissão de dupla embreagem e sete marchas leva a força dos dois motores às rodas traseiras.'
        : 'The electric motor delivers torque as the turbos build boost. A seven-speed dual-clutch gearbox sends power from both motors to the rear wheels.',
    },
    electric: {
      label: 'E-mode',
      metric: pt ? 'Potência do motor elétrico' : 'Electric motor output',
      value: '179',
      unit: 'PS',
      story: pt
        ? 'No modo elétrico, a bateria atrás dos bancos alimenta o motor elétrico. Com o V8 desacoplado, a P1 pode percorrer trajetos curtos em silêncio.'
        : 'In E-mode, the battery behind the seats feeds the electric motor. With the V8 disengaged, the P1 can cover short distances on electric power alone.',
    },
    combustion: {
      label: pt ? 'V8 biturbo' : 'Twin-turbo V8',
      metric: pt ? 'Potência do V8' : 'V8 output',
      value: '737',
      unit: 'PS',
      story: pt
        ? 'O V8 biturbo de 3,8 litros transmite torque ao câmbio. Este diagrama isola a contribuição do V8 para estudo. O motorista não dispõe de um modo exclusivo a combustão.'
        : 'The 3.8-litre twin-turbo V8 delivers torque to the gearbox. This view isolates its contribution for clarity. The driver cannot select a combustion-only mode.',
    },
    charge: {
      label: pt ? 'Recarga' : 'Charging',
      metric: pt ? 'Capacidade da bateria original' : 'Original battery capacity',
      value: pt ? '4,7' : '4.7',
      unit: 'kWh',
      story: pt
        ? 'Quando o V8 aciona o motor elétrico como gerador, a energia volta à bateria de íons de lítio. Aqui vemos apenas o caminho da recarga.'
        : 'The V8 can turn the electric motor as a generator, sending energy back to the lithium-ion battery. This view isolates the charging path.',
    },
  }
}

export function componentText(pt: boolean): Record<Part, string> {
  return {
    battery: pt ? 'Bateria' : 'Battery',
    v8: pt ? 'V8 biturbo' : 'Twin-turbo V8',
    motor: pt ? 'Motor elétrico' : 'Electric motor',
    gearbox: pt ? 'Câmbio' : 'Gearbox',
  }
}
