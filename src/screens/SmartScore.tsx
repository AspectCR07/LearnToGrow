import { SCORE_MAX } from '../engine/score.ts'
import { myScore, useStore } from '../store.ts'

const PARTS: [keyof typeof SCORE_MAX, string, string][] = [
  ['spread', 'Spread', 'Record investments of different types, and keep any one company under 10%.'],
  ['fit', 'Fit', 'Move your mix closer to your plan.'],
  ['safety', 'Safety', 'Build six months of expenses and clear expensive loans, then update your answers in Plan.'],
  ['knowledge', 'Knowledge', 'Finish more lessons, and get answers right first time.'],
]

export function SmartScore({ onPlan }: { onPlan: () => void }) {
  const score = myScore(useStore())
  if (!score) return <section className="empty"><h1>Scored on sense, not size</h1><p>Your Smart Score looks at how well you spread, plan, protect and learn. ₹500 invested wisely beats ₹5 crore in one stock. Build a plan first, so there is something to measure against.</p><button className="btn" onClick={onPlan}>Build my plan</button></section>

  const weakest = [...PARTS].sort((a, b) => score[a[0]] / SCORE_MAX[a[0]] - score[b[0]] / SCORE_MAX[b[0]])[0]
  return (
    <>
      <h1>Smart Score {score.total}<small className="of"> of 100</small></h1>
      <ul className="compare score">{PARTS.map(([k, name]) => (
        <li key={k}><span>{name}</span><div className="track"><i style={{ width: `${score[k] / SCORE_MAX[k] * 100}%` }} /></div><span className="num"><b>{score[k]}</b><small>of {SCORE_MAX[k]}</small></span></li>))}
      </ul>
      {score.total < 100 && <div className="note"><b>Quickest way up: {weakest[1].toLowerCase()}</b><p>{weakest[2]}</p></div>}
      <section>
        <h2>How to earn points</h2>
        {PARTS.map(([k, name, how]) => <div key={k}><h3>{name}: up to {SCORE_MAX[k]} points</h3><p>{how}</p></div>)}
        <p className="muted">Investing more money never earns points. Your score stays on this device.</p>
      </section>
    </>
  )
}
