export const CLASS_IDS = ['liquid', 'fixed', 'bonds', 'gold', 'large', 'mid', 'world'] as const
export type ClassId = (typeof CLASS_IDS)[number]
export type Mix = Record<ClassId, number>

export interface Profile {
  name: string
  age: number
  years: number
  /** 0 = hates any loss, 1 = comfortable with big swings */
  risk: number
  /** 0 = irregular income, 1 = very steady */
  stability: number
  amount: number
  monthly: number
  expenses: number
  emergency: number
  debt: boolean
}

export interface Holding {
  id: string
  name: string
  cls: ClassId
  /** A single company's share, as opposed to a fund or deposit */
  single: boolean
  invested: number
  value: number
  date: string
}

export const emptyMix = (): Mix => ({ liquid: 0, fixed: 0, bonds: 0, gold: 0, large: 0, mid: 0, world: 0 })
