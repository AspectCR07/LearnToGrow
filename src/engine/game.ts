export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const shift = (key: string, by: number) => {
  const [y, m, d] = key.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + by))
}

/** Days in the current run. One missed day per seven is forgiven, and today is never held against you. */
export function streak(days: string[], today = dayKey()): number {
  const active = new Set(days)
  let cursor = active.has(today) ? today : shift(today, -1)
  let count = 0
  let sinceRest = 7
  for (;;) {
    if (active.has(cursor)) { count++; sinceRest++ }
    else if (count > 0 && sinceRest >= 7 && active.has(shift(cursor, -1))) sinceRest = 0
    else return count
    cursor = shift(cursor, -1)
  }
}

const RANKS = ['Seed', 'Sprout', 'Sapling', 'Young tree', 'Shade tree', 'Grove keeper', 'Old banyan']
export function level(xp: number) {
  const n = Math.floor(Math.sqrt(Math.max(0, xp) / 40))
  const from = 40 * n * n
  const to = 40 * (n + 1) * (n + 1)
  return { n: n + 1, rank: RANKS[Math.min(n, RANKS.length - 1)], progress: (xp - from) / (to - from), toNext: to - xp }
}
