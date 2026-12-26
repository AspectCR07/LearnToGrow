import { ASSETS } from '../data/assets.ts'
import { CLASS_IDS } from '../engine/types.ts'
import type { Mix } from '../engine/types.ts'
import { pct } from '../store.ts'

const ROOT_X: Record<string, number> = { liquid: 62, fixed: 104, bonds: 146, gold: 254, large: 296, mid: 338, world: 30 }
const LEAVES = [
  [200, 78, 46], [152, 92, 38], [248, 92, 38], [108, 106, 32], [292, 106, 32], [70, 118, 26], [330, 118, 26],
  [176, 60, 30], [226, 60, 30], [40, 130, 18], [360, 130, 18],
]

/** The portfolio drawn as a banyan. Each asset type is a root; thicker means a bigger share. */
export function Tree({ mix, growth, birds = 0 }: { mix: Mix; growth: number; birds?: number }) {
  const held = CLASS_IDS.filter(c => mix[c] > 0)
  const top = Math.max(0, ...CLASS_IDS.map(c => mix[c]))
  const lean = held.length && top > 0.7 ? 5 : 0
  const leaves = 3 + Math.round(growth * (LEAVES.length - 3))
  const label = held.length
    ? `Your tree stands on ${held.length} ${held.length === 1 ? 'root' : 'roots'}: ${ASSETS.filter(a => mix[a.id] > 0).map(a => `${a.short} ${pct(mix[a.id])}`).join(', ')}`
    : 'Your tree has no roots yet. Record an investment to grow one.'
  return (
    <svg className="tree" viewBox="0 0 400 270" role="img" aria-label={label}>
      <circle cx="292" cy="70" r="40" className="sun" />
      {Array.from({ length: Math.min(5, birds) }, (_, i) => (
        <path key={i} d={`M${56 + i * 24} ${46 - (i % 2) * 14}q5 -7 9 0q5 -7 9 0`} className="bird" />
      ))}
      <path d="M-800 244Q-200 236 0 236q200 -16 400 0Q600 236 1200 244V1600H-800z" className="soil" />
      <g className="sway" style={{ transform: `rotate(${lean}deg)` }}>
        <path d="M186 238q8 -62 -4 -112h36q-12 50 -4 112z" className="trunk" />
        <path d="M200 142Q120 112 28 132M200 142Q280 112 372 132" className="limb" />
        {CLASS_IDS.map(c => {
          const x = ROOT_X[c], w = 3 + mix[c] * 26
          return mix[c] > 0
            ? <path key={c} d={`M${x} 124V237`} className="root" style={{ stroke: `var(--d-${c})`, strokeWidth: w }}><title>{`${ASSETS.find(a => a.id === c)!.short} ${pct(mix[c])}`}</title></path>
            : <path key={c} d={`M${x} 126v26`} className="root bud" />
        })}
        {LEAVES.slice(0, leaves).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} className={i % 3 === 1 ? 'leaf alt' : 'leaf'} />)}
      </g>
    </svg>
  )
}
