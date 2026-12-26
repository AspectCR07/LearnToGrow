import { describe, expect, it, vi } from 'vitest'
import { equityCap, makePlan } from '../src/engine/allocator.ts'
import { dayKey, level, streak } from '../src/engine/game.ts'
import { portfolioMix, SCORE_MAX, smartScore } from '../src/engine/score.ts'
import { project, rng } from '../src/engine/sim.ts'
import { CLASS_IDS } from '../src/engine/types.ts'
import type { Holding, Profile } from '../src/engine/types.ts'

/** Thousands of made-up people. GitHub uses a new seed each run. To replay a failure: FUZZ_SEED=123 npm test */
const seed = Number(process.env.FUZZ_SEED ?? 1)
const saved = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => { saved.set(k, v) } })
const { fresh, parseSave, scoreInput } = await import('../src/store.ts')

const r = rng(seed)
const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1))
const money = () => r() < 0.2 ? 0 : Math.floor(10 ** (r() * 10))
const person = (): Profile => ({ name: 'T', age: int(18, 80), years: int(1, 30), risk: r(), stability: r(), amount: money(), monthly: money(), expenses: money(), emergency: money(), debt: r() < 0.5 })
const holding = (): Holding => ({ id: String(r()), name: `Co ${int(1, 5)}`, cls: CLASS_IDS[int(0, 6)], single: r() < 0.4, invested: money(), value: money(), date: '2026-12-01' })
const many = (n: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) f(i) }

describe(`random people (seed ${seed})`, () => {
  it('always get a whole, safe plan', () => many(5000, () => {
    const p = person(), plan = makePlan(p), about = JSON.stringify(p)
    expect(CLASS_IDS.reduce((s, c) => s + plan.mix[c], 0), about).toBeCloseTo(1, 9)
    expect(CLASS_IDS.every(c => plan.mix[c] >= 0 && plan.mix[c] <= 1), about).toBe(true)
    expect(plan.equity, about).toBeLessThanOrEqual(equityCap(p.years) + 0.101)
    if (p.years < 2) expect(plan.equity, about).toBe(0)
    expect(plan.reserve >= 0 && plan.invest >= 0, about).toBe(true)
    expect(plan.reserve + plan.invest, about).toBe(p.amount)
  }))
  it('always get a score between 0 and 100 that adds up', () => many(5000, () => {
    const s = { ...fresh(), profile: person(), holdings: Array.from({ length: int(0, 8) }, holding) }
    const score = smartScore(scoreInput(s)!), about = JSON.stringify(s)
    for (const k of Object.keys(SCORE_MAX) as (keyof typeof SCORE_MAX)[]) { expect(score[k], about).toBeGreaterThanOrEqual(0); expect(score[k], about).toBeLessThanOrEqual(SCORE_MAX[k]) }
    expect(score.total, about).toBe(score.spread + score.fit + score.safety + score.knowledge)
  }))
  it('never gain points for being richer', () => many(1000, () => {
    const hs = Array.from({ length: int(1, 6) }, holding), a = portfolioMix(hs), b = portfolioMix(hs.map(h => ({ ...h, value: h.value * 1000 })))
    for (const c of CLASS_IDS) expect(b.mix[c]).toBeCloseTo(a.mix[c], 9)
  }))
  it('always get ordered, finite forecasts', () => many(40, () => {
    const p = person(), f = project(makePlan(p).mix, p.amount, p.monthly, p.years, 100)
    f.mid.forEach((m, y) => { expect(Number.isFinite(f.high[y])).toBe(true); expect(f.low[y]).toBeLessThanOrEqual(m); expect(m).toBeLessThanOrEqual(f.high[y]) })
    expect(f.lossChance).toBeGreaterThanOrEqual(0); expect(f.lossChance).toBeLessThanOrEqual(1)
  }))
  it('have sensible streaks and levels', () => many(500, () => {
    const days = Array.from({ length: int(0, 60) }, () => dayKey(new Date(2026, 11, 26 - int(0, 80))))
    expect(streak(days, '2026-12-26')).toBeLessThanOrEqual(new Set(days).size)
    const lv = level(int(0, 20000)); expect(lv.progress).toBeGreaterThanOrEqual(0); expect(lv.progress).toBeLessThan(1); expect(lv.toNext).toBeGreaterThan(0)
  }))
})

describe('backups', () => {
  const good = () => ({ ...fresh(), name: 'Asha', profile: person(), holdings: [holding()], lessons: { what: 1 }, days: ['2026-12-26'], resume: { id: 'what', card: 1, right: 0, asked: 1 } })
  it('come back exactly as saved', () => many(500, () => { const s = good(); expect(parseSave(JSON.stringify(s))).toEqual(s) }))
  it('from before the league was removed still work', () => {
    const s = good(); expect(parseSave(JSON.stringify({ ...s, league: { joined: true, code: 'OPEN' } }))).toEqual(s)
  })
  it('that are damaged are refused, never half-loaded', () => {
    const s = good(), h = s.holdings[0]
    const bad: Record<string, unknown> = {
      'no lessons': { ...s, lessons: null }, 'lesson score as text': { ...s, lessons: { what: 'x' } }, 'empty profile': { ...s, profile: {} },
      'profile as text': { ...s, profile: 'x' }, 'risk out of range': { ...s, profile: { ...s.profile, risk: 2 } }, 'no stability': { ...s, profile: { ...s.profile, stability: undefined } },
      'endless years': { ...s, profile: { ...s.profile, years: 1e9 } }, 'empty holding': { ...s, holdings: [null] }, 'unknown type': { ...s, holdings: [{ ...h, cls: 'crypto' }] },
      'value as text': { ...s, holdings: [{ ...h, value: '5' }] }, 'no holding name': { ...s, holdings: [{ ...h, name: undefined }] }, 'days as numbers': { ...s, days: [1] },
      'xp as text': { ...s, xp: 'lots' }, 'name as number': { ...s, name: 5 }, 'bad resume': { ...s, resume: { id: 'what', card: -1 } }, 'wrong version': { ...s, v: 2 }, nothing: null, list: [],
    }
    const accepted = Object.entries(bad).filter(([, v]) => { try { parseSave(JSON.stringify(v)); return true } catch { return false } }).map(([k]) => k)
    expect(accepted).toEqual([])
  })
})
