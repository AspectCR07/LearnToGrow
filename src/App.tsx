import { useEffect, useState } from 'react'
import { LESSONS } from './data/lessons.ts'
import { makePlan } from './engine/allocator.ts'
import { streak } from './engine/game.ts'
import { portfolioMix } from './engine/score.ts'
import { emptyMix } from './engine/types.ts'
import type { ClassId } from './engine/types.ts'
import { Learn } from './screens/Learn.tsx'
import { LessonPlayer } from './screens/Lesson.tsx'
import { Plan } from './screens/Plan.tsx'
import { HoldingForm, Portfolio } from './screens/Portfolio.tsx'
import { SmartScore } from './screens/SmartScore.tsx'
import { Storm } from './screens/Storm.tsx'
import { You } from './screens/You.tsx'
import { lessonsDone, update, useStore } from './store.ts'
import { Icon } from './ui/kit.tsx'
import type { IconName } from './ui/kit.tsx'
import { Tree } from './ui/Tree.tsx'

const TABS: [IconName, string][] = [['learn', 'Learn'], ['plan', 'Plan'], ['tree', 'My tree'], ['score', 'Score'], ['you', 'You']]
const WELCOME = { ...emptyMix(), fixed: 0.25, bonds: 0.15, gold: 0.1, large: 0.3, mid: 0.1, world: 0.1 }

function Welcome({ onStart }: { onStart: () => void }) {
  const [name, setName] = useState('')
  return (
    <main className="welcome">
      <Tree mix={WELCOME} growth={1} birds={3} />
      <form onSubmit={e => { e.preventDefault(); update({ name: name.trim() }); onStart() }}>
        <h1>Learn To Grow</h1>
        <p>You saved some money. Learn what to do with it, two minutes at a time.</p>
        <label className="field"><span>What should we call you?</span><input value={name} maxLength={24} autoComplete="given-name" onChange={e => setName(e.target.value)} /></label>
        <button className="btn sun" disabled={!name.trim()}>Start my first lesson</button>
        <p className="muted">No account, and no money details needed to begin.</p>
      </form>
    </main>
  )
}

export default function App() {
  const s = useStore()
  const [tab, setTab] = useState<IconName>('learn')
  const [lesson, setLesson] = useState<string | null>(null)
  const [storm, setStorm] = useState(false)
  const [record, setRecord] = useState<ClassId | null>(null)
  useEffect(() => { window.scrollTo(0, 0) }, [tab, lesson, storm])

  if (!s.name && tab !== 'you') return <Welcome onStart={() => setLesson(LESSONS[0].id)} />
  if (lesson) return <LessonPlayer key={lesson} id={lesson} onExit={() => { setLesson(null); setTab('learn') }} />
  if (storm) return <Storm onExit={() => setStorm(false)} />

  const { mix, total } = portfolioMix(s.holdings)
  const example = total === 0 && s.profile
  const tree = <Tree mix={example ? makePlan(s.profile!).mix : mix} growth={lessonsDone(s) / LESSONS.length} birds={streak(s.days)} />
  const caption = total > 0 ? 'Each root is something you own. Thicker means more.' : example ? 'This is your planned tree. Record investments to make it real.' : 'Lessons grow the leaves. Investments grow the roots.'
  return (
    <div className={`app tab-${tab}`}>
      <nav aria-label="Main">{TABS.map(([id, label]) => <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}><Icon name={id} /><span>{label}</span></button>)}</nav>
      <aside>{tree}<p>{caption}</p></aside>
      <main key={tab}>
        {tab === 'learn' && <Learn onLesson={setLesson} onStorm={() => setStorm(true)} />}
        {tab === 'plan' && <Plan onRecord={setRecord} />}
        {tab === 'tree' && <Portfolio onPlan={() => setTab('plan')} />}
        {tab === 'score' && <SmartScore onPlan={() => setTab('plan')} />}
        {tab === 'you' && <You />}
      </main>
      {record && <HoldingForm cls={record} onClose={() => { setRecord(null); setTab('tree') }} />}
    </div>
  )
}
