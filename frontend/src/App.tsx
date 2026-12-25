import { useEffect, useState, type FormEvent } from 'react'
import { addNote, analyseNote, getNotes, getTasks, updateTask, type Analysis, type Note, type Task } from './api'
import { Icon, type IconName } from './Icons'

type View = 'overview' | 'tasks' | 'notes'
type Filter = 'open' | 'done' | 'all' | 'today' | 'overdue'
const navigation: { id: View; label: string; icon: IconName }[] = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'tasks', label: 'Action items', icon: 'tasks' },
  { id: 'notes', label: 'Notes library', icon: 'notes' },
]

function localDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date()).reduce((parts, part) => ({ ...parts, [part.type]: part.value }), {} as Record<string, string>)
}

function todayKey() {
  const { year, month, day } = localDate()
  return `${year}-${month}-${day}`
}

function dateLabel(value: string | null) {
  if (!value) return 'No due date'
  const date = new Date(value + 'T12:00:00Z')
  return Number.isNaN(date.getTime()) ? 'Date to review' : new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date)
}

function Sidebar({ view, navigate }: { view: View; navigate: (view: View) => void }) {
  return <aside className="sidebar">
    <div className="identity"><span className="brand-mark"><Icon name="layers" /></span><span>FocusFlow<small>Personal workspace</small></span></div>
    <div className="nav-caption">WORKSPACE</div>
    <nav className="side-nav" aria-label="Workspace">
      {navigation.map(item => <button key={item.id} className={view === item.id ? 'nav-item active' : 'nav-item'} aria-current={view === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}>
        <Icon name={item.icon} />{item.label}
      </button>)}
    </nav>
    <div className="sidebar-foot"><span className="status-dot" /> Personal workspace</div>
  </aside>
}

function Capture({ text, setText, onAnalyse, busy }: { text: string; setText: (text: string) => void; onAnalyse: (text: string) => Promise<void>; busy: boolean }) {
  async function submit(event: FormEvent) { event.preventDefault(); await onAnalyse(text.trim()) }
  return <section className="panel capture">
    <div className="section-heading"><span className="icon-tile"><Icon name="notes" /></span><div><h2>Capture notes</h2><p>Turn a meeting or rough thought into actionable work.</p></div></div>
    <form onSubmit={submit}>
      <label htmlFor="notes">Notes or transcript</label>
      <textarea id="notes" value={text} onChange={e => setText(e.target.value)} minLength={10} maxLength={20000} required placeholder="Paste your meeting notes here…" />
      <div className="form-footer"><span>{text.length.toLocaleString()} / 20,000</span><button className="primary" disabled={busy || text.trim().length < 10}><Icon name="spark" />{busy ? 'Analysing…' : 'Analyse notes'}</button></div>
    </form>
  </section>
}

function Review({ review, setReview, save, discard, busy }: {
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
        <button type="button" className="text-button" onClick={() => setReview({ ...review, actions: review.actions.filter((_, i) => i !== index) })}>Remove action</button>
      </fieldset>)}
      <div className="form-footer"><button type="button" className="secondary" onClick={discard}>Discard</button><button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save reviewed notes'}</button></div>
    </form>
  </section>
}

function TaskList({ tasks, filter, setFilter, toggle, expanded }: {
  tasks: Task[]; filter: Filter; setFilter: (filter: Filter) => void; toggle: (task: Task) => void; expanded: boolean
}) {
  const today = todayKey()
  const filtered = tasks.filter(t => filter === 'all' || (filter === 'done' ? !!t.done : filter === 'open' ? !t.done : filter === 'today' ? !t.done && t.due_date === today : !t.done && !!t.due_date && t.due_date < today))
  const shown = expanded ? filtered : filtered.slice(0, 5)
  return <section className="panel task-panel">
    <div className="section-heading"><span className="icon-tile"><Icon name="tasks" /></span><div><h2>Action items</h2><p>Track the next steps from your saved notes.</p></div></div>
    <div className="filters" aria-label="Filter action items">{(['open', 'today', 'overdue', 'done', 'all'] as const).map(f => <button key={f} aria-pressed={filter === f} className={filter === f ? 'filter selected' : 'filter'} onClick={() => setFilter(f)}>{f}</button>)}</div>
    {shown.length === 0 ? <div className="empty"><Icon name="tasks" /><strong>No action items here</strong><span>Try another filter or capture a new note.</span></div> :
      <ul className="task-list">{shown.map(task => <li key={task.id}>
        <input type="checkbox" aria-label={`Mark ${task.title} ${task.done ? 'open' : 'complete'}`} checked={!!task.done} onChange={() => toggle(task)} />
        <div className="task-body"><strong className={task.done ? 'completed' : ''}>{task.title}</strong><span>{task.owner || 'Unassigned'}</span></div>
        <span className={`date-pill ${!task.done && task.due_date && task.due_date < today ? 'late' : ''}`}><Icon name="calendar" />{dateLabel(task.due_date)}</span>
      </li>)}</ul>}
  </section>
}

function NotesLibrary({ notes }: { notes: Note[] }) {
  return <section className="panel"><div className="section-heading"><span className="icon-tile"><Icon name="notes" /></span><div><h2>Notes library</h2><p>Your saved summaries and original notes.</p></div></div>
    {notes.length === 0 ? <div className="empty"><Icon name="notes" /><strong>No saved notes yet</strong><span>Analyse and save a note to start your library.</span></div> :
      <div className="note-list">{notes.map(note => <article key={note.id}><p>{note.summary}</p><details><summary>View original notes</summary><p className="original">{note.text}</p></details></article>)}</div>}
  </section>
}

export function App() {
  const [view, setView] = useState<View>('overview')
  const [tasks, setTasks] = useState<Task[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Filter>('open')
  const [review, setReview] = useState<Analysis | null>(null)
  const [reviewText, setReviewText] = useState('')
  const [draft, setDraft] = useState('')

  async function refresh() {
    const [nextTasks, nextNotes] = await Promise.all([getTasks(), getNotes()])
    setTasks(nextTasks); setNotes(nextNotes)
  }
  useEffect(() => { refresh().catch(err => setError(err.message)) }, [])
  async function analyse(text: string) {
    setBusy(true); setError('')
    try { setReview(await analyseNote(text)); setReviewText(text) }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not analyse notes.') }
    finally { setBusy(false) }
  }
  async function save(event: FormEvent) {
    event.preventDefault()
    if (!review) return
    setBusy(true); setError('')
    try { await addNote(reviewText, review); setReview(null); setReviewText(''); setDraft(''); await refresh() }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not save notes.') }
    finally { setBusy(false) }
  }
  async function toggle(task: Task) {
    setError('')
    try { await updateTask(task.id, !task.done); await refresh() }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not update task.') }
  }
  function navigate(next: View) { setView(next); setError('') }
  const today = todayKey()
  const metrics: { label: string; value: number; icon: IconName; filter?: Filter }[] = [
    { label: 'Open actions', value: tasks.filter(t => !t.done).length, icon: 'tasks', filter: 'open' },
    { label: 'Due today', value: tasks.filter(t => !t.done && t.due_date === today).length, icon: 'calendar', filter: 'today' },
    { label: 'Completed', value: tasks.filter(t => !!t.done).length, icon: 'check', filter: 'done' },
    { label: 'Saved notes', value: notes.length, icon: 'notes' },
  ]
  return <div className="app-shell">
    <Sidebar view={view} navigate={navigate} />
    <main className="workspace">
      <div className="topbar"><span>Workspace <span className="crumb">/</span> {navigation.find(n => n.id === view)?.label}</span><span className="top-badge"><span className="status-dot" /> Personal</span></div>
      <div className="content">
        <div className="page-heading"><div className="eyebrow">FOCUSFLOW WORKSPACE</div><h1>{view === 'overview' ? 'Your workspace' : view === 'tasks' ? 'Action items' : 'Notes library'}</h1>
          <p>{view === 'overview' ? 'Capture ideas, review suggestions and keep track of what matters.' : view === 'tasks' ? 'Find and manage actions across your notes.' : 'Review the notes behind your action items.'}</p></div>
        {error && <div className="error" role="alert">{error}</div>}
        {view === 'overview' && <>
          <div className="metrics">{metrics.map(m => <button className="metric" key={m.label} onClick={() => { if (m.filter) { setFilter(m.filter); navigate('tasks') } else navigate('notes') }}>
            <span className="metric-icon"><Icon name={m.icon} /></span><span className="metric-value">{m.value}</span><span className="metric-label">{m.label}</span>
          </button>)}</div>
          <div className="dashboard-grid"><div className="primary-column">
            <Capture text={draft} setText={setDraft} onAnalyse={analyse} busy={busy} />
            {review && <Review review={review} setReview={setReview} save={save} discard={() => setReview(null)} busy={busy} />}
          </div><div className="side-column"><TaskList tasks={tasks} filter={filter} setFilter={setFilter} toggle={toggle} expanded={false} />
            <button className="link-button" onClick={() => navigate('tasks')}>View action items <Icon name="arrow" /></button></div></div>
        </>}
        {view === 'tasks' && <TaskList tasks={tasks} filter={filter} setFilter={setFilter} toggle={toggle} expanded />}
        {view === 'notes' && <NotesLibrary notes={notes} />}
      </div>
    </main>
    <nav className="mobile-nav" aria-label="Mobile workspace">{navigation.map(item => <button key={item.id} aria-current={view === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}><Icon name={item.icon} />{item.label}</button>)}</nav>
  </div>
}
