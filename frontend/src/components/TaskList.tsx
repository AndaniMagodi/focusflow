import type { Task } from '../api'
import { Icon } from '../Icons'
import { todayKey, dateLabel, filterTasks, type Filter } from './workspace'

const filters: { id: Filter; label: string }[] = [
  { id: 'open', label: 'Open' }, { id: 'soon', label: 'Due soon' },
  { id: 'overdue', label: 'Overdue' }, { id: 'done', label: 'Done' },
]

export function TaskList({ tasks, filter, setFilter, toggle, expanded }: {
  tasks: Task[]; filter: Filter; setFilter: (filter: Filter) => void; toggle: (task: Task) => void; expanded: boolean
}) {
  const today = todayKey()
  const filtered = filterTasks(tasks, filter, today)
  const shown = expanded ? filtered : filtered.slice(0, 5)
  return <section className="panel task-panel">
    <div className="section-heading"><div><div className="eyebrow">FOLLOW THROUGH</div><h2>Action items</h2><p>Keep track of the next steps.</p></div></div>
    <div className="filters" aria-label="Filter action items">{filters.map(f => <button key={f.id} aria-pressed={filter === f.id} className={filter === f.id ? 'filter selected' : 'filter'} onClick={() => setFilter(f.id)}>{f.label}</button>)}</div>
    {shown.length === 0 ? <div className="empty"><Icon name="tasks" /><strong>No action items here</strong><span>Try another filter or capture a note.</span></div> :
      <ul className="task-list">{shown.map(task => <li key={task.id}>
        <input type="checkbox" aria-label={`Mark ${task.title} ${task.done ? 'open' : 'complete'}`} checked={!!task.done} onChange={() => toggle(task)} />
        <div className="task-body"><strong className={task.done ? 'completed' : ''}>{task.title}</strong><span>{task.owner || 'Unassigned'}</span>
          {task.source_quote && <details><summary>Source note</summary><small className="task-quote">{task.source_quote}</small></details>}
          {(!task.source_quote || !task.verified) && <small className="task-quote">{task.source_quote ? 'Source not verified. Check this action before relying on it.' : 'No supporting quote found. Check this action before relying on it.'}</small>}
        </div>
        <span className={`date-pill ${!task.done && task.due_date && task.due_date < today ? 'late' : ''}`}>{dateLabel(task.due_date)}</span>
      </li>)}</ul>}
  </section>
}
