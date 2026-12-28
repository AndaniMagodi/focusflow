import type { Task } from '../api'
import { Icon } from '../Icons'
import { todayKey, dateLabel, type Filter } from './workspace'

export function TaskList({ tasks, filter, setFilter, toggle, expanded }: {
  tasks: Task[]; filter: Filter; setFilter: (filter: Filter) => void; toggle: (task: Task) => void; expanded: boolean
}) {
  const today = todayKey()
  const filtered = tasks.filter(t => filter === 'done' ? !!t.done : !t.done)
  const shown = expanded ? filtered : filtered.slice(0, 5)
  return <section className="panel task-panel">
    <div className="section-heading"><span className="icon-tile"><Icon name="tasks" /></span><div><h2>Action items</h2><p>Track the next steps from your saved notes.</p></div></div>
    <div className="filters" aria-label="Filter action items">{(['open', 'done'] as const).map(f => <button key={f} aria-pressed={filter === f} className={filter === f ? 'filter selected' : 'filter'} onClick={() => setFilter(f)}>{f}</button>)}</div>
    {shown.length === 0 ? <div className="empty"><Icon name="tasks" /><strong>No action items here</strong><span>Try another filter or capture a new note.</span></div> :
      <ul className="task-list">{shown.map(task => <li key={task.id}>
        <input type="checkbox" aria-label={`Mark ${task.title} ${task.done ? 'open' : 'complete'}`} checked={!!task.done} onChange={() => toggle(task)} />
        <div className="task-body"><strong className={task.done ? 'completed' : ''}>{task.title}</strong><span>{task.owner || 'Unassigned'}</span>{task.source_quote
          ? <small className="task-quote">{task.source_quote}</small>
          : <small className="task-quote unverified">No supporting quote found</small>}</div>
        <span className={`date-pill ${!task.done && task.due_date && task.due_date < today ? 'late' : ''}`}><Icon name="calendar" />{dateLabel(task.due_date)}</span>
      </li>)}</ul>}
  </section>
}
