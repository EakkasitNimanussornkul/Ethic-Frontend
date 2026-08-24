import { supabase } from './supabase'

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// Fetch wrapper that attaches the current Supabase access token.
async function request(path, options = {}) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  if (!res.ok) {
    const detail = await res.json().catch(() => ({}))
    throw new Error(detail.detail || `Request failed (${res.status})`)
  }
  return res.status === 204 ? null : res.json()
}

export const api = {
  listModules: () => request('/api/modules'),
  getModule: (id) => request(`/api/modules/${id}`),
  gradeQuiz: (questionId, answer) =>
    request('/api/quizzes/grade', {
      method: 'POST',
      body: JSON.stringify({ question_id: questionId, answer }),
    }),
  getProgress: () => request('/api/progress'),
  saveProgress: (moduleId, { completed = false, score = null } = {}) =>
    request('/api/progress', {
      method: 'POST',
      body: JSON.stringify({ module_id: moduleId, completed, score }),
    }),
}
