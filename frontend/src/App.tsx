import { useEffect, useState, type FormEvent } from 'react'
import { addNote, analyseNote, getNotes, getTasks, updateTask, type Analysis, type Note, type Task } from './api'
import { Icon } from './Icons'
import { Sidebar } from './components/Sidebar'
import { Capture } from './components/Capture'
import { Review } from './components/Review'
import { TaskList } from './components/TaskList'
import { NotesLibrary } from './components/NotesLibrary'
import { navigation, type View, type Filter } from './components/workspace'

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
  const [taskState, setTaskState] = useState({ loading: true, error: '' })
  const [noteState, setNoteState] = useState({ loading: true, error: '' })
  const [notice, setNotice] = useState('')
  const [selectedNote, setSelectedNote] = useState<number | null>(null)

  async function refreshTasks() {
    setTaskState({ loading: true, error: '' })
    try { setTasks(await getTasks()) }
    catch { setTaskState({ loading: false, error: 'Could not load actions. Please retry.' }); return }
    setTaskState({ loading: false, error: '' })
  }
  async function refreshNotes() {
    setNoteState({ loading: true, error: '' })
    try { setNotes(await getNotes()) }
    catch { setNoteState({ loading: false, error: 'Could not load notes. Please retry.' }); return }
    setNoteState({ loading: false, error: '' })
  }
  useEffect(() => { void refreshTasks(); void refreshNotes() }, [])
  async function analyse(text: string) {
    if (review) return
    setBusy(true); setError(''); setNotice('')
    try { setReview(await analyseNote(text)); setReviewText(text) }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not analyse notes.') }
    finally { setBusy(false) }
  }
  async function save(event: FormEvent) {
    event.preventDefault()
    if (!review) return
    setBusy(true); setError('')
    try { await addNote(reviewText, review); setReview(null); setReviewText(''); setDraft(''); setNotice('Notes and actions saved.'); await Promise.all([refreshTasks(), refreshNotes()]) }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not save notes.') }
    finally { setBusy(false) }
  }
  async function toggle(task: Task) {
    setError('')
    try { await updateTask(task.id, !task.done); await refreshTasks(); setNotice('Action updated.') }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not update task.') }
  }
  function navigate(next: View) { setView(next); setError(''); setSelectedNote(null) }
  function openNote(id: number) { setView('notes'); setSelectedNote(id); setError('') }
  return <div className="app-shell">
    <Sidebar view={view} navigate={navigate} notes={notes} openNote={openNote} />
    <main className="workspace">
      <div className="topbar"><span>Workspace <span className="crumb">/</span> {navigation.find(n => n.id === view)?.label}</span><span className="top-badge"><span className="status-dot" /> Personal</span></div>
      <div className="content">
        <div className="page-heading"><div className="eyebrow">FOCUSFLOW WORKSPACE</div><h1>{view === 'overview' ? 'Your workspace' : view === 'tasks' ? 'Action items' : 'Notes library'}</h1>
          <p>{view === 'overview' ? 'Capture ideas, review suggestions and keep track of what matters.' : view === 'tasks' ? 'Find and manage actions across your notes.' : 'Review the notes behind your action items.'}</p></div>
        {error && <div className="error" role="alert">{error}</div>}
        {notice && <div className="notice" role="status">{notice} <button className="text-button" onClick={() => setNotice('')}>Dismiss</button></div>}
        {(view === 'overview' || view === 'tasks') && taskState.loading && <p role="status">Loading actions…</p>}
        {(view === 'overview' || view === 'tasks') && taskState.error && <div className="error" role="alert">{taskState.error} <button onClick={() => void refreshTasks()}>Retry</button></div>}
        {view === 'notes' && noteState.loading && <p role="status">Loading notes…</p>}
        {view === 'notes' && noteState.error && <div className="error" role="alert">{noteState.error} <button onClick={() => void refreshNotes()}>Retry</button></div>}
        {view === 'overview' && <>
          <div className="dashboard-grid"><div className="primary-column">
            <Capture text={draft} setText={setDraft} onAnalyse={analyse} busy={busy} reviewing={!!review} />
            {review && <Review review={review} setReview={setReview} save={save} discard={() => setReview(null)} busy={busy} />}
          </div><div className="side-column">{!taskState.loading && !taskState.error && <TaskList tasks={tasks} filter={filter} setFilter={setFilter} toggle={toggle} expanded={false} />}
            <button className="link-button" onClick={() => navigate('tasks')}>View action items <Icon name="arrow" /></button></div></div>
        </>}
        {view === 'tasks' && !taskState.loading && !taskState.error && <TaskList tasks={tasks} filter={filter} setFilter={setFilter} toggle={toggle} expanded />}
        {view === 'notes' && !noteState.loading && !noteState.error && <NotesLibrary notes={notes} selected={selectedNote} />}
      </div>
    </main>
    <nav className="mobile-nav" aria-label="Mobile workspace">{navigation.map(item => <button key={item.id} aria-current={view === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}><Icon name={item.icon} />{item.label}</button>)}</nav>
  </div>
}
