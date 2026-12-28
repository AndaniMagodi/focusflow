import type { FormEvent } from 'react'
import type { Analysis } from '../api'
import { Icon } from '../Icons'

export function Review({ review, setReview, save, discard, busy }: {
  review: Analysis; setReview: (value: Analysis) => void; save: (event: FormEvent) => void; discard: () => void; busy: boolean
}) {
  return <section className="panel review">
    <div className="section-heading"><span className="icon-tile"><Icon name="spark" /></span><div><h2>Review suggestions</h2><p>Check the details before saving your actions.</p></div></div>
    <form onSubmit={save}>
      <label>Summary<textarea className="summary-input" value={review.summary} required onChange={e => setReview({ ...review, summary: e.target.value })} /></label>
      {review.actions.map((action, index) => <fieldset key={index}>
        <legend>Action {index + 1}</legend>
        <label>Task<input required value={action.title} onChange={e => setReview({ ...review, actions: review.actions.map((a, i) => i === index ? { ...a, title: e.target.value } : a) })} /></label>
        <div className="field-grid">{(['owner', 'due_date'] as const).map(field => <label key={field}>{field === 'owner' ? 'Owner' : 'Due date'}<input type={field === 'due_date' ? 'date' : 'text'} value={action[field] || ''} placeholder={field === 'owner' ? 'Unassigned' : undefined} onChange={e => setReview({ ...review, actions: review.actions.map((a, i) => i === index ? { ...a, [field]: e.target.value || null } : a) })} /></label>)}</div>
        <p className={action.verified && action.source_quote ? 'review-status' : 'task-quote unverified'}>{action.verified && action.source_quote ? 'Source matched · Check the suggestion' : 'Needs review'}</p>
        {action.source_quote
          ? <p className="task-quote">{`From your notes: "${action.source_quote}"`}</p>
          : <p className="task-quote unverified">No supporting quote found. Check this action before saving.</p>}
        <button type="button" className="text-button" onClick={() => setReview({ ...review, actions: review.actions.filter((_, i) => i !== index) })}>Remove action</button>
      </fieldset>)}
      <div className="form-footer"><button type="button" className="secondary" onClick={discard}>Discard</button><button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save reviewed notes'}</button></div>
    </form>
  </section>
}
