import model from '../data/model.json' with { type: 'json' }
import { CLASS_IDS, emptyMix } from './types.ts'
import type { ClassId, Mix, Profile } from './types.ts'

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))
const EQUITY: ClassId[] = ['large', 'mid', 'world']

/** Must match FEATURES in ml/train.py */
export function features(p: Profile, cushionMonths: number): number[] {
  return [
    clamp((p.age - 18) / 62),
    clamp((p.years - 1) / 29),
    clamp(p.risk),
    clamp(p.stability),
    clamp(cushionMonths / 6),
  ]
}

/** Runs the trained network: two tanh layers, then negatives removed and scaled to 100%. */
export function predict(x: number[]): number[] {
  let v = x
  model.layers.forEach((layer, i) => {
    v = layer.w.map((row, j) => {
      const s = row.reduce((sum, w, k) => sum + w * v[k], layer.b[j])
      return i < model.layers.length - 1 ? Math.tanh(s) : s
    })
  })
  const pos = v.map(n => Math.max(0, n))
  const total = pos.reduce((a, b) => a + b, 0)
  return pos.map(n => n / total)
}

/** Hard ceiling on shares, whatever the network says. Short horizons cannot wait out a crash. */
export function equityCap(years: number): number {
  if (years < 2) return 0
  if (years < 3) return 0.1
  if (years < 5) return 0.35
  if (years < 7) return 0.6
  return 0.9
}

function guard(mix: Mix, years: number): Mix {
  const m = { ...mix }
  const cap = equityCap(years)
  const eq = EQUITY.reduce((s, c) => s + m[c], 0)
  if (eq > cap) {
    for (const c of EQUITY) m[c] *= cap / eq
    m[years < 2 ? 'liquid' : 'fixed'] += eq - cap
  }
  if (years < 3) {
    // Gold and longer bonds can also be down on the day the money is needed.
    m.fixed += m.gold + m.bonds
    m.gold = m.bonds = 0
  }
  return m
}

/** Whole 5% steps that add to exactly 100, with slivers folded away. Small sums get fewer slices. */
export function roundMix(mix: Mix, maxSlices = 7): Mix {
  const ranked = CLASS_IDS.filter(c => mix[c] >= 0.03).sort((a, b) => mix[b] - mix[a]).slice(0, maxSlices)
  const total = ranked.reduce((s, c) => s + mix[c], 0)
  const steps = ranked.map(c => ({ c, exact: (mix[c] / total) * 20 }))
  const out = emptyMix()
  let left = 20
  for (const s of steps) {
    out[s.c] = Math.floor(s.exact)
    left -= out[s.c]
  }
  steps.sort((a, b) => (b.exact % 1) - (a.exact % 1))
  for (let i = 0; i < left; i++) out[steps[i % steps.length].c]++
  for (const c of CLASS_IDS) out[c] /= 20
  return out
}

export interface Plan {
  mix: Mix
  /** Part of the lump sum to keep aside before investing anything */
  reserve: number
  invest: number
  targetMonths: number
  equity: number
  clearDebtFirst: boolean
  reasons: string[]
}

export const equityShare = (m: Mix) => EQUITY.reduce((s, c) => s + m[c], 0)

export function makePlan(p: Profile): Plan {
  const targetMonths = p.stability >= 0.7 ? 4 : 6
  const reserve = Math.min(p.amount, Math.max(0, targetMonths * p.expenses - p.emergency))
  const invest = p.amount - reserve
  const cushion = p.expenses > 0 ? (p.emergency + reserve) / p.expenses : 6
  const raw = predict(features(p, cushion))
  const named = emptyMix()
  CLASS_IDS.forEach((c, i) => (named[c] = raw[i]))
  const mix = roundMix(guard(named, p.years), invest + p.monthly * 12 < 10000 ? 3 : 7)
  const equity = equityShare(mix)
  const pct = Math.round(equity * 100)

  const reasons: string[] = []
  if (p.years < 3) reasons.push(`You need this money in ${p.years} ${p.years === 1 ? 'year' : 'years'}. That is too soon to wait out a market fall, so most of it stays in steady options.`)
  else if (p.years < 7) reasons.push(`With ${p.years} years to go, shares get a limited role: ${pct}% of the mix.`)
  else reasons.push(`${p.years} years gives a fall time to recover, so ${pct}% can go into shares.`)
  if (p.risk < 0.35) reasons.push('You said losses would bother you, so the mix leans on things that move less.')
  else if (p.risk > 0.7) reasons.push('You said you can sit through big swings, so the mix accepts more of them.')
  if (p.stability < 0.4) reasons.push('Your income is irregular, so the plan keeps a bigger safety cushion.')
  if (mix.gold > 0) reasons.push('Gold is here because it often moves differently from shares, not because it always rises.')
  return { mix, reserve, invest, targetMonths, equity, clearDebtFirst: p.debt, reasons }
}
