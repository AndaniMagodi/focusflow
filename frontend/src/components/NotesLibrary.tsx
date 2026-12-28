import type { Note } from '../api'
import { Icon } from '../Icons'

export function NotesLibrary({ notes }: { notes: Note[] }) {
  return <section className="panel"><div className="section-heading"><span className="icon-tile"><Icon name="notes" /></span><div><h2>Notes library</h2><p>Your saved summaries and original notes.</p></div></div>
    {notes.length === 0 ? <div className="empty"><Icon name="notes" /><strong>No saved notes yet</strong><span>Analyse and save a note to start your library.</span></div> :
      <div className="note-list">{notes.map(note => <article key={note.id}><p>{note.summary}</p><details><summary>View original notes</summary><p className="original">{note.text}</p></details></article>)}</div>}
  </section>
}
