import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

const PATHS = {
  learn: 'M4 5.5c3-1 6-.6 8 1.2 2-1.8 5-2.2 8-1.2V18c-3-1-6-.6-8 1.2-2-1.8-5-2.2-8-1.2zM12 6.7v12.5',
  plan: 'M12 3v9l6.5 6.2M12 3a9 9 0 1 0 6.5 15.2A9 9 0 0 0 12 3z',
  tree: 'M12 21v-9M7 21v-7M17 21v-7M4 21h16M5 14a4 4 0 0 1 .5-7.5A6.5 6.5 0 0 1 18.5 6.5 4 4 0 0 1 19 14z',
  score: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 3 1 5 3.5 5M17 5h3c0 3-1 5-3.5 5M12 14v4M8 20h8',
  you: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5',
  close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.5 4.5L19 7.5', out: 'M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5', flame: 'M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.5 1 2 1.7 2C10.5 8.5 10.5 6 12 3z',
} as const
export type IconName = keyof typeof PATHS
export const Icon = ({ name, size = 24 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
)

export const Swatch = ({ id }: { id: string }) => <i className="swatch" style={{ background: `var(--c-${id})` }} />

/** Native dialog: gives focus trapping, Escape and screen reader behaviour for free. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === ref.current) onClose() }}>
      <div className="sheet-in">
        <header><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button></header>
        {children}
      </div>
    </dialog>
  )
}

export function Slider({ label, value, min, max, step = 1, show, onChange }: {
  label: string; value: number; min: number; max: number; step?: number; show: string; onChange: (n: number) => void
}) {
  return (
    <label className="slider"><span>{label}<b>{show}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={e => onChange(+e.target.value)} />
    </label>
  )
}

export function Money({ label, hint, value, onChange }: { label: string; hint?: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="field"><span>{label}</span>
      <div className="money"><i>₹</i><input inputMode="numeric" placeholder="0" value={value ? new Intl.NumberFormat('en-IN').format(value) : ''}
        onChange={e => onChange(Math.min(1e10, Number(e.target.value.replace(/\D/g, ''))))} /></div>
      {hint && <small>{hint}</small>}
    </label>
  )
}
