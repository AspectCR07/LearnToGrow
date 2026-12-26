import { describe, expect, it } from 'vitest'
import { LESSONS } from '../src/data/lessons.ts'

const near = (got: number, said: number, within = 0.015) => expect(Math.abs(got / said - 1), `${got} vs ${said}`).toBeLessThan(within)
/** Value of 1 paid at the end of every month */
const sip = (rate: number, years: number) => ((1 + rate / 12) ** (years * 12) - 1) * 12 / rate
const due = (r: number, n: number) => ((1 + r) ** n - 1) / r * (1 + r)

describe('lesson cards', () => {
  it('never repeat a choice, and sort cards use both buckets', () => {
    for (const l of LESSONS) for (const c of l.cards) {
      const list = c.t === 'pick' ? c.options : c.t === 'order' ? c.steps : c.t === 'sort' ? c.items.map(i => i[0]) : []
      expect(new Set(list).size, l.id).toBe(list.length)
      if (c.t === 'sort') expect(new Set(c.items.map(i => i[1])).size, `${l.id}: ${c.q}`).toBe(2)
    }
  })
})

describe('sums quoted in the detailed lessons', () => {
  it('fees, deposits and PPF', () => {
    near(5e5 * 1.108 ** 20, 38.9e5); near(5e5 * 1.1 ** 20, 33.6e5); near(5e5 * (1.108 ** 20 - 1.1 ** 20), 5.2e5)
    near(1e5 * 1.07 ** 5, 140255, 1e-5); near(1e5 * 1.0175 ** 20, 141478, 1e-5); near(7 * (1 - 0.312), 4.8)
    near(1.5e5 * due(0.071, 15), 40.7e5, 0.003)
  })
  it('goals, step-up and retirement', () => {
    near(1e6 * 1.06 ** 15, 24e5); const need = 1e6 * 1.06 ** 15
    near(need / sip(0.1, 15), 5800); near(need / sip(0.07, 15), 7600); near(need / sip(0.1, 10), 11700)
    near(5000 * sip(0.1, 20), 38e5)
    let pot = 0
    for (let m = 0; m < 240; m++) pot = pot * (1 + 0.1 / 12) + 5000 * 1.1 ** Math.floor(m / 12)
    near(pot, 80e5)
    near(40000 * 1.06 ** 25, 172000); near(40000 * 1.06 ** 25 * 12 * 30, 6.2e7); near(6.2e7 / 1.06 ** 25, 1.4e7, 0.04)
  })
  it('growth rates, policy, gold and tax', () => {
    near(1.6 ** (1 / 5) - 1, 0.099); near(1.45 ** (1 / 3) - 1, 0.132)
    expect(50000 * due(0.045, 20)).toBeLessThan(17e5); expect(50000 * due(0.05, 20)).toBeGreaterThan(17e5)
    expect(10000 * due(1.09 ** (1 / 12) - 1, 12)).toBeLessThan(126000); expect(10000 * due(1.095 ** (1 / 12) - 1, 12)).toBeGreaterThan(126000)
    const gold = 1e5 / 1.03 / 1.12
    near(gold, 86700); near(gold * 0.12, 10400); near(1e5 - 1e5 / 1.03, 2900); near(1e5 / gold - 1, 0.15, 0.03)
    expect((2e5 - 1.25e5) * 0.125 * 1.04).toBeCloseTo(9750); expect(2e5 * 0.2 * 1.04).toBeCloseTo(41600)
    near(3000 / 85, 35.29, 1e-3)
  })
})
