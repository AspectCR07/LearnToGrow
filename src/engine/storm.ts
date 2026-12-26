import { rng, yearReturn } from './sim.ts'
import { emptyMix } from './types.ts'

const SHARES = { ...emptyMix(), large: 0.7, mid: 0.3 }

/** Ten simulated share-market years that always include a crash, because surviving one is the lesson. */
export function stormYears(seed: number): number[] {
  const r = rng(seed)
  const years = Array.from({ length: 10 }, () => yearReturn(SHARES, r))
  if (Math.min(...years) > -0.25) years[2 + Math.floor(r() * 4)] = -(0.28 + r() * 0.15)
  return years
}
