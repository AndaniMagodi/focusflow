import type { IconName } from '../Icons'
import type { Task } from '../api'

export type View = 'overview' | 'tasks' | 'notes'
export type Filter = 'open' | 'done' | 'soon' | 'overdue'
export const navigation: { id: View; label: string; icon: IconName }[] = [
  { id: 'overview', label: 'New note', icon: 'notes' },
  { id: 'notes', label: 'All notes', icon: 'layers' },
  { id: 'tasks', label: 'Action items', icon: 'tasks' },
]

export function todayKey() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const get = (type: string) => parts.find(p => p.type === type)?.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

export function addDays(day: string, count: number) {
  const date = new Date(day + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

export function dateLabel(value: string | null) {
  if (!value) return 'No due date'
  const date = new Date(value + 'T12:00:00Z')
  return Number.isNaN(date.getTime()) ? 'Date to review' : new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date)
}

export function noteTitle(text: string) {
  const first = text.split(/\n/).find(line => line.trim())?.replace(/^[-#*\s]+/, '').trim() || 'Untitled note'
  return first.length > 42 ? first.slice(0, 41) + '…' : first
}

export function filterTasks(tasks: Task[], filter: Filter, today: string) {
  return tasks.filter(task => {
    if (filter === 'done') return !!task.done
    if (task.done) return false
    if (filter === 'overdue') return !!task.due_date && task.due_date < today
    if (filter === 'soon') return !!task.due_date && task.due_date >= today && task.due_date <= addDays(today, 7)
    return true
  }).sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999') || b.id - a.id)
}
