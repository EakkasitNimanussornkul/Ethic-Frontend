// Shared presentation helpers.

const GRADIENTS = [
  'linear-gradient(135deg, #6d5efc, #a78bfa)',
  'linear-gradient(135deg, #ec4899, #f97316)',
  'linear-gradient(135deg, #0ea5e9, #22d3ee)',
  'linear-gradient(135deg, #10b981, #84cc16)',
  'linear-gradient(135deg, #f43f5e, #fb7185)',
  'linear-gradient(135deg, #8b5cf6, #6366f1)',
]

export function coverGradient(n) {
  return GRADIENTS[(Number(n) || 0) % GRADIENTS.length]
}

export function initials(email) {
  if (!email) return '?'
  const name = email.split('@')[0]
  const parts = name.split(/[.\-_]/).filter(Boolean)
  const chars = parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)
  return chars.toUpperCase()
}
