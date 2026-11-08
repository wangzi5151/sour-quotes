import { getDailyQuote } from '../data/quotes.js'

export const NOTIFICATION_ID_BASE = 1000
export const NOTIFICATION_WINDOW = 30
export const DEFAULT_NOTIFY_TIME = '08:00'

export function parseTime(value, fallback = DEFAULT_NOTIFY_TIME) {
  const source = String(value == null ? '' : value).trim()
  const match = /^(\d{1,2}):(\d{2})$/.exec(source)
  if (!match) return parseTime(fallback, DEFAULT_NOTIFY_TIME)
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return parseTime(fallback, DEFAULT_NOTIFY_TIME)
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return parseTime(fallback, DEFAULT_NOTIFY_TIME)
  return { hour, minute }
}

export function formatClock(hour, minute) {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export function nextOccurrence(now = new Date(), hour = 8, minute = 0) {
  const d = new Date(now.getTime())
  d.setHours(hour, minute, 0, 0)
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1)
  return d
}

export function buildNotificationPlan(pool = [], time = DEFAULT_NOTIFY_TIME, days = NOTIFICATION_WINDOW, now = new Date()) {
  const { hour, minute } = parseTime(time)
  const quotes = Array.isArray(pool)
    ? pool.filter((q) => q && typeof q.text === 'string' && q.text.length > 0)
    : []
  if (!quotes.length || days <= 0) return []

  const start = nextOccurrence(now, hour, minute)
  const plan = []
  for (let i = 0; i < days; i++) {
    const at = new Date(start.getTime())
    at.setDate(at.getDate() + i)
    plan.push({
      id: NOTIFICATION_ID_BASE + i,
      at,
      hour,
      minute,
      quote: getDailyQuote(quotes, at).quote
    })
  }
  return plan
}

export function describeSchedule(time) {
  const { hour, minute } = parseTime(time)
  return `每天 ${formatClock(hour, minute)}`
}
