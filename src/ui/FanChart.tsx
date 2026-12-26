import { useState } from 'react'
import type { Fan } from '../engine/sim.ts'
import { rupees, short } from '../store.ts'

const W = 600, H = 250, L = 58, R = 12, T = 12, B = 28

export function niceMax(v: number) {
  const p = 10 ** Math.floor(Math.log10(v || 1))
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(m => m * p).find(m => m >= v)!
}

export function FanChart({ fan }: { fan: Fan }) {
  const [at, setAt] = useState<number | null>(null)
  const n = fan.mid.length - 1
  const max = niceMax(Math.max(fan.high[n], fan.paidIn[n]))
  const x = (i: number) => L + (i / n) * (W - L - R)
  const y = (v: number) => T + (1 - v / max) * (H - T - B)
  const line = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')
  const band = line(fan.high) + fan.low.map((_, k) => `L${x(n - k)} ${y(fan.low[n - k])}`).join('') + 'Z'
  const i = at ?? n
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    setAt(Math.min(n, Math.max(0, Math.round((((e.clientX - b.left) / b.width) * W - L) / (W - L - R) * n))))
  }
  const ticks = [...new Set([0, Math.round(n / 2), n])]
  return (
    <figure className="fan">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`After ${n} years, the middle outcome is ${rupees(fan.mid[n])}. One in ten simulations end below ${rupees(fan.low[n])} and one in ten above ${rupees(fan.high[n])}. You would have put in ${rupees(fan.paidIn[n])}.`}
        onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
        {[0, 0.5, 1].map(f => <g key={f}><line x1={L} x2={W - R} y1={y(max * f)} y2={y(max * f)} className="grid" /><text x={L - 8} y={y(max * f) + 5} textAnchor="end">{f ? short(max * f) : '₹0'}</text></g>)}
        {ticks.map(t => <text key={t} x={x(t)} y={H - 6} textAnchor={t === 0 ? 'start' : t === n ? 'end' : 'middle'}>{t === 0 ? 'Today' : `Year ${t}`}</text>)}
        <path d={band} className="fan-band" />
        <path d={line(fan.paidIn)} className="fan-paid" />
        <path d={line(fan.mid)} className="fan-mid" />
        {at !== null && <line x1={x(i)} x2={x(i)} y1={T} y2={H - B} className="cross" />}
        <circle cx={x(i)} cy={y(fan.mid[i])} r="5" className="fan-dot" />
      </svg>
      <figcaption aria-live="off">
        <span><b>{i === 0 ? 'Today' : `Year ${i}`}</b></span>
        <span><i className="key band" />8 in 10 land between <b>{short(fan.low[i])} and {short(fan.high[i])}</b></span>
        <span><i className="key mid" />Middle <b>{short(fan.mid[i])}</b></span>
        <span><i className="key paid" />You put in <b>{short(fan.paidIn[i])}</b></span>
      </figcaption>
    </figure>
  )
}
