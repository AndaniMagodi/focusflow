import type { FormEvent } from 'react'
import { Icon } from '../Icons'

export function Capture({ text, setText, onAnalyse, busy, reviewing }: { text: string; setText: (text: string) => void; onAnalyse: (text: string) => Promise<void>; busy: boolean; reviewing: boolean }) {
  async function submit(event: FormEvent) { event.preventDefault(); await onAnalyse(text.trim()) }
  return <section className="panel capture">
    <div className="section-heading"><span className="icon-tile"><Icon name="notes" /></span><div><h2>Capture notes</h2><p>Turn a meeting or rough thought into actionable work.</p></div></div>
    <form onSubmit={submit}>
      <label htmlFor="notes">Notes or transcript</label>
      <textarea id="notes" value={text} onChange={e => setText(e.target.value)} minLength={10} maxLength={20000} required placeholder="Paste your meeting notes here…" />
      {reviewing && <p className="task-quote">Save or discard the current suggestions before analysing another note.</p>}
      <div className="form-footer"><span>{text.length.toLocaleString()} / 20,000</span><button className="primary" disabled={busy || reviewing || text.trim().length < 10}><Icon name="spark" />{busy ? 'Working…' : 'Analyse notes'}</button></div>
    </form>
  </section>
}
