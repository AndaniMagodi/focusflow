export type Task = { id: number; note_id: number; title: string; owner: string | null; due_date: string | null; done: number; source_quote: string | null; verified: number }
export type Note = { id: number; text: string; summary: string }
export type Action = { title: string; owner: string | null; due_date: string | null; source_quote: string | null; verified: boolean }
export type Analysis = { summary: string; actions: Action[] }
const base = 'http://localhost:8000'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${base}${path}`, options)
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(typeof body.detail === 'string' ? body.detail : 'Request failed. Please try again.')
  }
  return response.json() as Promise<T>
}

export const getTasks = () => request<Task[]>('/tasks')
export const getNotes = () => request<Note[]>('/notes')
export const analyseNote = (text: string) => request<Analysis>('/analyse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
export const addNote = (text: string, analysis: Analysis) => request('/notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, analysis }) })
export const updateTask = (id: number, done: boolean) => request(`/tasks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ done }) })
