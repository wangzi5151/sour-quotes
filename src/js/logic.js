export const CUSTOM_CATEGORY_IDS = ['life', 'love', 'work', 'dream', 'social', 'money']

export function todayStr(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

export function calcStreak(checkins = [], now = new Date()) {
  const set = new Set(checkins)
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (!set.has(todayStr(d))) d.setDate(d.getDate() - 1)
  let streak = 0
  while (set.has(todayStr(d))) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

export function isFavorite(favs = [], quote) {
  return Boolean(quote) && favs.some((f) => f && f.text === quote.text)
}

export function toggleFavorite(favs = [], quote) {
  if (!quote) return favs
  return isFavorite(favs, quote)
    ? favs.filter((f) => f.text !== quote.text)
    : [...favs, quote]
}

export function mergeQuotes(base = [], custom = [], cat = 'all') {
  const all = [...base, ...custom]
  return cat === 'all' ? all : all.filter((q) => q.cat === cat)
}

export function createCustomQuote(input = {}, existing = [], now = Date.now()) {
  const text = String(input.text || '').trim()
  if (!text) {
    const error = new Error('empty')
    error.code = 'empty'
    throw error
  }
  if (existing.some((q) => q && q.text === text)) {
    const error = new Error('duplicate')
    error.code = 'duplicate'
    throw error
  }
  const cat = CUSTOM_CATEGORY_IDS.includes(input.cat) ? input.cat : 'life'
  const tag = String(input.tag || '').trim().slice(0, 6) || '自定义'
  const id = `custom-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  return { id, text, cat, tag, custom: true }
}

export function removeCustomQuote(list = [], id) {
  return list.filter((q) => q.id !== id)
}

export function removeFavoriteByText(favs = [], text) {
  return favs.filter((f) => f.text !== text)
}
