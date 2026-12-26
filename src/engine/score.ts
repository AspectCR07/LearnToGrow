import { CLASS_IDS, emptyMix } from './types.ts'
import type { Holding, Mix } from './types.ts'

/** Everything the Smart Score needs. Deliberately contains no rupee amounts. */
export interface ScoreInput {
  mix: Mix
  plan: Mix
  /** Largest share of the portfolio in any one company */
  topStock: number
  cushionMonths: number
  debt: boolean
  lessonsDone: number
  lessonsTotal: number
  accuracy: number
}

export interface Score { total: number; spread: number; fit: number; safety: number; knowledge: number }
export const SCORE_MAX = { spread: 30, fit: 30, safety: 20, knowledge: 20 }

export function portfolioMix(holdings: Holding[]): { mix: Mix; topStock: number; total: number } {
  const mix = emptyMix()
  const total = holdings.reduce((s, h) => s + h.value, 0)
  if (total <= 0) return { mix, topStock: 0, total: 0 }
  const stocks = new Map<string, number>()
  for (const h of holdings) {
    mix[h.cls] += h.value / total
    if (h.single) {
      const k = h.name.trim().toLowerCase()
      stocks.set(k, (stocks.get(k) ?? 0) + h.value / total)
    }
  }
  return { mix, topStock: Math.max(0, ...stocks.values()), total }
}

/** "How many equally sized pots is this really?" 1 means everything is in one place. */
export const effectivePots = (m: Mix) => {
  const sq = CLASS_IDS.reduce((s, c) => s + m[c] ** 2, 0)
  return sq > 0 ? 1 / sq : 0
}

const unit = (x: number) => Math.min(1, Math.max(0, Number.isFinite(x) ? x : 0))

export function smartScore(i: ScoreInput): Score {
  const invested = CLASS_IDS.some(c => i.mix[c] > 0)
  // Compared with the person's own plan: someone who needs money next year should not chase 7 pots.
  const reach = invested ? unit(effectivePots(i.mix) / effectivePots(i.plan)) : 0
  const oneStock = unit((i.topStock - 0.1) / 0.4)
  const spread = SCORE_MAX.spread * reach * (1 - oneStock)
  const misplaced = CLASS_IDS.reduce((s, c) => s + Math.abs(i.mix[c] - i.plan[c]), 0) / 2
  const fit = invested ? SCORE_MAX.fit * unit(1 - misplaced) * (1 - oneStock / 2) : 0
  const safety = SCORE_MAX.safety * (0.7 * unit(i.cushionMonths / 6) + (i.debt ? 0 : 0.3))
  const done = i.lessonsTotal > 0 ? unit(i.lessonsDone / i.lessonsTotal) : 0
  const knowledge = SCORE_MAX.knowledge * done * (0.6 + 0.4 * unit(i.accuracy))
  const r = Math.round
  const s = { spread: r(spread), fit: r(fit), safety: r(safety), knowledge: r(knowledge) }
  return { ...s, total: s.spread + s.fit + s.safety + s.knowledge }
}
