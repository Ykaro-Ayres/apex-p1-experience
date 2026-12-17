import { create } from 'zustand'

export const chapters = [
  ['ignition', 'Ignition', 'Ignição'],
  ['icon', 'The Icon', 'O ícone'],
  ['studio', 'Design Studio', 'Estúdio de design'],
  ['air', 'Sculpted by Air', 'Esculpida pelo ar'],
  ['heart', 'The Heart', 'O coração'],
  ['hybrid', 'Hybrid Intelligence', 'Inteligência híbrida'],
  ['performance', 'Performance Lab', 'Laboratório de desempenho'],
  ['legacy', 'The Legacy', 'O legado'],
] as const

export type Chapter = (typeof chapters)[number][0]
export const chapterName = (id: Chapter, pt: boolean) =>
  chapters.find((c) => c[0] === id)![pt ? 2 : 1]

function read(key: string) {
  try {
    return localStorage.getItem('apex.' + key)
  } catch {
    return null
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem('apex.' + key, value)
  } catch {
    /* Private sessions may restrict storage. */
  }
}
type Preferences = {
  pt: boolean
  sound: boolean
  setPt: (value: boolean) => void
  setSound: (value: boolean) => void
  toggleSound: () => void
}
export const usePreferences = create<Preferences>((set, get) => ({
  pt: read('locale') === 'pt-BR',
  sound: read('sound') !== 'off',
  setPt(pt) {
    save('locale', pt ? 'pt-BR' : 'en')
    set({ pt })
  },
  setSound(sound) {
    save('sound', sound ? 'on' : 'off')
    set({ sound })
  },
  toggleSound() {
    get().setSound(!get().sound)
  },
}))
