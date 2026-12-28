import type { IconName } from '../Icons'

export type View = 'overview' | 'tasks' | 'notes'
export type Filter = 'open' | 'done'
export const navigation: { id: View; label: string; icon: IconName }[] = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'tasks', label: 'Action items', icon: 'tasks' },
  { id: 'notes', label: 'Notes library', icon: 'notes' },
]

function localDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date()).reduce((parts, part) => ({ ...parts, [part.type]: part.value }), {} as Record<string, string>)
}

export function todayKey() {
  const { year, month, day } = localDate()
  return `${year}-${month}-${day}`
}

export function dateLabel(value: string | null) {
  if (!value) return 'No due date'
  const date = new Date(value + 'T12:00:00Z')
  return Number.isNaN(date.getTime()) ? 'Date to review' : new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date)
}
