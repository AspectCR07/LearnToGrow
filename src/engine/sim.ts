import model from '../data/model.json' with { type: 'json' }
import { CLASS_IDS } from './types.ts'
import type { Mix } from './types.ts'

const M = model.market

/** Small seeded generator so the same plan always draws the same picture. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const normal = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())

/** One simulated year for a mix. Same market assumptions the model was trained on. */
export function yearReturn(mix: Mix, r: () => number): number {
  const z = CLASS_IDS.map(() => normal(r))
  const crash = r() < M.crashP
  return CLASS_IDS.reduce((sum, c, i) => {
    if (!mix[c]) return sum
    const shock = M.chol[i].reduce((s, l, k) => s + l * z[k], 0)
    const ret = M.mean[i] - M.crashP * M.crash[i] + shock * M.vol[i] + (crash ? M.crash[i] : 0)
    return sum + mix[c] * Math.max(-0.9, ret)
  }, 0)
}

export interface Fan { paidIn: number[]; low: number[]; mid: number[]; high: number[]; lossChance: number }

/** 1 in 10 worst, middle, and 1 in 10 best outcomes for each year. */
export function project(mix: Mix, lump: number, monthly: number, years: number, runs = 800): Fan {
  const r = rng(42)
  const byYear: number[][] = Array.from({ length: years + 1 }, () => [])
  for (let i = 0; i < runs; i++) {
    let v = lump
    byYear[0].push(v)
    for (let y = 1; y <= years; y++) {
      const g = yearReturn(mix, r)
      v = v * (1 + g) + monthly * 12 * (1 + g / 2)
      byYear[y].push(v)
    }
  }
  const at = (xs: number[], q: number) => xs[Math.floor(q * (xs.length - 1))]
  byYear.forEach(xs => xs.sort((a, b) => a - b))
  const paidIn = byYear.map((_, y) => lump + monthly * 12 * y)
  return {
    paidIn,
    low: byYear.map(xs => at(xs, 0.1)),
    mid: byYear.map(xs => at(xs, 0.5)),
    high: byYear.map(xs => at(xs, 0.9)),
    lossChance: byYear[years].filter(v => v < paidIn[years]).length / runs,
  }
}
