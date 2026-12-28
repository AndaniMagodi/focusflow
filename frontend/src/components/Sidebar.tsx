import { Icon } from '../Icons'
import type { Note } from '../api'
import { navigation, noteTitle, type View } from './workspace'

export function Sidebar({ view, navigate, notes, openNote }: {
  view: View; navigate: (view: View) => void; notes: Note[]; openNote: (id: number) => void
}) {
  return <aside className="sidebar">
    <div className="identity"><span className="brand-mark"><Icon name="layers" /></span><span>FocusFlow<small>Notes workspace</small></span></div>
    <nav className="side-nav" aria-label="Workspace">
      {navigation.map(item => <button key={item.id} className={view === item.id ? 'nav-item active' : 'nav-item'} aria-current={view === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}>
        <Icon name={item.icon} />{item.label}
      </button>)}
    </nav>
    <div className="nav-caption">RECENT NOTES</div>
    <div className="recent-notes">{notes.slice(0, 6).map(note => <button key={note.id} onClick={() => openNote(note.id)}><Icon name="notes" /><span>{noteTitle(note.text)}</span></button>)}
      {notes.length === 0 && <p>Saved notes will appear here.</p>}
    </div>
    <div className="sidebar-foot">Personal workspace</div>
  </aside>
}
