import type { Note } from '../api'
import { Icon } from '../Icons'

export function NotesLibrary({ notes, selected }: { notes: Note[]; selected: number | null }) {
  const visible = selected === null ? notes : notes.filter(note => note.id === selected)
  return <section className="panel"><div className="section-heading"><span className="icon-tile"><Icon name="notes" /></span><div><h2>Notes library</h2><p>Your saved summaries and original notes.</p></div></div>
    {notes.length === 0 ? <div className="empty"><Icon name="notes" /><strong>No saved notes yet</strong><span>Analyse and save a note to start your library.</span></div> :
      <div className="note-list">{visible.map(note => <article key={note.id}><div className="eyebrow">NOTE {note.id}</div><h3>{note.text.split('\n')[0].slice(0, 70)}</h3><p>{note.summary}</p><details open={selected !== null}><summary>View original notes</summary><p className="original">{note.text}</p></details></article>)}</div>}
  </section>
}
