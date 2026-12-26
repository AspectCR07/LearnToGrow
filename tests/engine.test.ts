import { describe, expect, it } from 'vitest'
import model from '../src/data/model.json'
import { LESSONS } from '../src/data/lessons.ts'
import { equityCap, makePlan, predict, roundMix } from '../src/engine/allocator.ts'
import { level, streak } from '../src/engine/game.ts'
import { portfolioMix, smartScore } from '../src/engine/score.ts'
import { project, rng, yearReturn } from '../src/engine/sim.ts'
import { stormYears } from '../src/engine/storm.ts'
import { CLASS_IDS, emptyMix } from '../src/engine/types.ts'
import type { Holding, Profile } from '../src/engine/types.ts'

const base: Profile = { name: 'T', age: 30, years: 10, risk: 0.5, stability: 0.9, amount: 500000, monthly: 0, expenses: 20000, emergency: 80000, debt: false }
const sum = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0)

describe('allocation', () => {
  it('matches the Python model exactly', () => {
    model.check.x.forEach((x, i) => predict(x).forEach((v, j) => expect(v).toBeCloseTo(model.check.y[i][j], 3)))
  })
  it('always gives a safe, whole mix across the full range of people', () => {
    for (const age of [18, 45, 80]) for (const years of [1, 2, 3, 4, 6, 10, 30]) for (const risk of [0, 0.5, 1]) for (const stability of [0.1, 0.9]) for (const amount of [0, 3000, 1e7]) {
      const p = makePlan({ ...base, age, years, risk, stability, amount })
      expect(sum(p.mix)).toBeCloseTo(1, 9)
      for (const c of CLASS_IDS) { expect(p.mix[c]).toBeGreaterThanOrEqual(0); expect((p.mix[c] * 20) % 1).toBeCloseTo(0, 9) }
      expect(p.equity).toBeLessThanOrEqual(equityCap(years) + 0.0751) // rounding to 5% steps
      if (years < 2) expect(p.equity).toBe(0)
      expect(p.reserve + p.invest).toBe(amount)
    }
  })
  it('puts more in shares with more time and more nerve', () => {
    const eq = (p: Partial<Profile>) => makePlan({ ...base, ...p }).equity
    expect(eq({ years: 25 })).toBeGreaterThan(eq({ years: 4 }))
    expect(eq({ risk: 0.95 })).toBeGreaterThan(eq({ risk: 0.1 }))
    expect(eq({ years: 25, risk: 0.95 })).toBeGreaterThan(0.55)
  })
  it('fills the emergency cushion before investing', () => {
    const p = makePlan({ ...base, emergency: 0, amount: 50000 })
    expect(p).toMatchObject({ reserve: 50000, invest: 0, targetMonths: 4 })
  })
  it('rounding never loses a percent', () => {
    const r = rng(1)
    for (let i = 0; i < 300; i++) { const m = emptyMix(); CLASS_IDS.forEach(c => (m[c] = r())); const t = sum(m); CLASS_IDS.forEach(c => (m[c] /= t)); expect(sum(roundMix(m, 3))).toBeCloseTo(1, 9) }
  })
})

describe('simulation', () => {
  it('averages out to the assumed return', () => {
    const r = rng(3), n = 40000
    let t = 0
    for (let i = 0; i < n; i++) t += yearReturn({ ...emptyMix(), large: 1 }, r)
    expect(t / n).toBeCloseTo(0.125, 2)
  })
  it('orders outcomes and tracks what was paid in', () => {
    const f = project(makePlan(base).mix, 100000, 1000, 10)
    expect(f.low[10]).toBeLessThan(f.mid[10]); expect(f.mid[10]).toBeLessThan(f.high[10])
    expect(f.paidIn[10]).toBe(220000)
  })
  it('storms always contain a crash and never wipe out everything', () => {
    for (let s = 0; s < 200; s++) { const y = stormYears(s); expect(Math.min(...y)).toBeLessThanOrEqual(-0.25); expect(Math.min(...y)).toBeGreaterThanOrEqual(-0.9) }
  })
})

describe('smart score', () => {
  const plan = makePlan(base).mix
  const input = { mix: plan, plan, topStock: 0, cushionMonths: 6, debt: false, lessonsDone: 18, lessonsTotal: 18, accuracy: 1 }
  const h = (o: Partial<Holding>): Holding => ({ id: '1', name: 'A', cls: 'large', single: false, invested: 1, value: 1, date: '', ...o })
  it('gives 100 for a perfect record and nothing for an empty one', () => {
    expect(smartScore(input).total).toBe(100)
    expect(smartScore({ ...input, mix: emptyMix(), cushionMonths: 0, debt: true, lessonsDone: 0 }).total).toBe(0)
  })
  it('ignores how much money there is', () => {
    const a = portfolioMix([h({ value: 500 }), h({ cls: 'fixed', value: 500 })]), b = portfolioMix([h({ value: 5e8 }), h({ cls: 'fixed', value: 5e8 })])
    expect(a.mix).toEqual(b.mix)
  })
  it('punishes one big stock, even when it is split into several records', () => {
    const p = portfolioMix([h({ single: true, name: 'Infy' }), h({ single: true, name: ' INFY ' }), h({ cls: 'fixed', value: 2 })])
    expect(p.topStock).toBe(0.5)
    expect(smartScore({ ...input, topStock: 0.5 }).spread).toBe(0)
  })
})

describe('game', () => {
  it('forgives one missed day a week, not two', () => {
    expect(streak(['2026-12-24', '2026-12-25', '2026-12-26'], '2026-12-26')).toBe(3)
    expect(streak(['2026-12-25'], '2026-12-26')).toBe(1)
    expect(streak(['2026-12-23', '2026-12-25', '2026-12-26'], '2026-12-26')).toBe(3)
    expect(streak(['2026-12-21', '2026-12-23', '2026-12-25', '2026-12-26'], '2026-12-26')).toBe(3)
    expect(streak(['2026-12-22', '2026-12-25'], '2026-12-25')).toBe(1)
    expect(streak([], '2026-12-26')).toBe(0)
  })
  it('levels up smoothly', () => { expect(level(0).n).toBe(1); expect(level(40).n).toBe(2); expect(level(39).toNext).toBe(1) })
})

describe('lessons', () => {
  it('have unique ids, valid answers, short cards and no back-to-back reading', () => {
    expect(new Set(LESSONS.map(l => l.id)).size).toBe(LESSONS.length)
    for (const l of LESSONS) {
      expect(l.cards.some(c => c.t === 'pick')).toBe(true)
      l.cards.forEach((c, i) => {
        if (c.t === 'pick') expect(c.options[c.answer]).toBeDefined()
        if (c.t === 'read') { expect(c.body.split(/\s+/).length, `${l.id}: ${c.title}`).toBeLessThanOrEqual(45); expect(l.cards[i + 1]?.t).not.toBe('read') }
      })
    }
  })
})
