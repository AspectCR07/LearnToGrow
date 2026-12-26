import { useMemo, useState } from 'react'
import { dayKey } from '../engine/game.ts'
import { stormYears } from '../engine/storm.ts'
import { getState, reward, rupees, update } from '../store.ts'
import { Icon } from '../ui/kit.tsx'

const START = 100000
const headline = (r: number | null) =>
  r === null ? 'You have just invested ₹1,00,000 in a share fund. What now?'
    : r < -0.25 ? 'Crash. Every channel says it will get worse.'
    : r < -0.05 ? 'A bad year. Friends are pulling their money out.'
    : r < 0.08 ? 'A dull year. Nothing much happened.'
    : r < 0.25 ? 'A good year. People are feeling clever.'
    : 'A huge year. Your cousin is quitting work to trade.'

export function Storm({ onExit }: { onExit: () => void }) {
  const [round, setRound] = useState(0)
  const [seed] = useState(() => Math.floor(Math.random() * 1e9))
  const years = useMemo(() => stormYears(seed + round), [seed, round])
  const [path, setPath] = useState([START])
  const [held, setHeld] = useState([START])
  const [invested, setInvested] = useState(true)
  const [sales, setSales] = useState(0)
  const y = path.length - 1, over = y === years.length
  const last = y ? years[y - 1] : null

  const go = (stay: boolean) => {
    const now = path[y] * (1 + (stay ? years[y] : 0.04))   // cash earns a savings rate
    const sold = sales + (invested && !stay ? 1 : 0)
    setSales(sold); setInvested(stay)
    setPath([...path, now]); setHeld([...held, held[y] * (1 + years[y])])
    if (y + 1 === years.length) {
      if (getState().stormDay !== dayKey()) reward(sold === 0 ? 20 : 10) // once a day; rewards patience and finishing, not the size of the gain
      update(s => ({ stormDay: dayKey(), stormBest: Math.max(s.stormBest, now) }))
    }
  }
  const max = Math.max(...path, ...held) * 1.08
  const pts = (a: number[]) => a.map((v, i) => `${10 + i * 38},${150 - (v / max) * 140}`).join(' ')
  const diff = path[y] - held[y]
  return (
    <div className="lesson">
      <header><button className="icon-btn" onClick={onExit} aria-label="Leave the game"><Icon name="close" /></button><b>{over ? 'Ten years later' : `Year ${y + 1} of 10`}</b></header>
      <div className="card storm">
        <div className="play">
          <strong>{rupees(path[y])}</strong>
          <p>{last === null ? 'Your starting amount' : `${over || invested ? 'The market' : 'You were out. The market'} moved ${last >= 0 ? '+' : ''}${Math.round(last * 100)}% last year`}</p>
          <svg viewBox="0 0 400 160" role="img" aria-label={`Your money by year: ${path.map(v => rupees(v)).join(', ')}`}>
            <line x1="10" x2="390" y1={150 - (START / max) * 140} y2={150 - (START / max) * 140} className="ref" />
            {over && <polyline points={pts(held)} className="ghost" />}
            <polyline points={pts(path)} className="mine" />
            <circle cx={10 + y * 38} cy={150 - (path[y] / max) * 140} r="6" className="fan-dot" />
          </svg>
          <p className="legend"><span><i className="key mid" />You</span>{over && <span><i className="key ghost" />Never sold</span>}<span><i className="key ref" />What you put in</span></p>
        </div>
        <div aria-live="polite">{over ? (
          <><h2>{sales === 0 ? 'You held on the whole way' : diff >= 0 ? 'You came out ahead, this time' : `Jumping out cost you ${rupees(-diff)}`}</h2>
            <p>{sales === 0 ? 'You took every bad year and every recovery. That is what a long-term investor signs up for, and it does not always end in a gain.'
              : diff >= 0 ? `You beat holding by ${rupees(diff)}. Play a few more rounds and see how often guessing works.`
              : 'The recovery often starts while the news is still bad. Being out means missing it.'}</p></>
        ) : <h2>{headline(last)}</h2>}</div>
        <p className="muted">Simulated years, not real market history.</p>
      </div>
      <footer>{over
        ? <><button className="btn alt" onClick={() => { setRound(round + 1); setPath([START]); setHeld([START]); setInvested(true); setSales(0) }}>Play again</button><button className="btn" onClick={onExit}>Finish</button></>
        : <><button className="btn alt" onClick={() => go(false)}>{invested ? 'Sell, move to cash' : 'Stay in cash'}</button><button className="btn" onClick={() => go(true)}>{invested ? 'Stay invested' : 'Buy back in'}</button></>}
      </footer>
    </div>
  )
}
