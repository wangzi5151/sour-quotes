import test from 'node:test'
import assert from 'node:assert/strict'
import {
  todayStr,
  calcStreak,
  isFavorite,
  toggleFavorite,
  mergeQuotes,
  createCustomQuote,
  removeCustomQuote,
  removeFavoriteByText
} from '../src/js/logic.js'
import {
  parseTime,
  formatClock,
  nextOccurrence,
  buildNotificationPlan,
  describeSchedule,
  NOTIFICATION_ID_BASE
} from '../src/js/scheduler.js'

test('todayStr 使用本地日期并补零', () => {
  assert.equal(todayStr(new Date(2026, 0, 5)), '2026-01-05')
  assert.equal(todayStr(new Date(2026, 10, 7)), '2026-11-07')
})

test('calcStreak 统计包含今天的连续打卡', () => {
  const now = new Date(2026, 10, 7, 12, 0)
  assert.equal(calcStreak(['2026-11-05', '2026-11-06', '2026-11-07'], now), 3)
})

test('calcStreak 今天未打卡时从昨天开始统计', () => {
  const now = new Date(2026, 10, 7, 12, 0)
  assert.equal(calcStreak(['2026-11-05', '2026-11-06'], now), 2)
  assert.equal(calcStreak(['2026-11-04', '2026-11-06'], now), 1)
  assert.equal(calcStreak([], now), 0)
})

test('收藏判断与切换保持不可变', () => {
  const a = { text: 'A', cat: 'life', tag: 'x' }
  const b = { text: 'B', cat: 'work', tag: 'y' }
  const favs = [a]
  assert.equal(isFavorite(favs, a), true)
  assert.equal(isFavorite(favs, b), false)
  const added = toggleFavorite(favs, b)
  assert.equal(added.length, 2)
  assert.equal(favs.length, 1)
  const removed = toggleFavorite(added, a)
  assert.deepEqual(removed.map((q) => q.text), ['B'])
})

test('mergeQuotes 合并自定义语录并按分类过滤', () => {
  const base = [
    { text: 'base-life', cat: 'life' },
    { text: 'base-work', cat: 'work' }
  ]
  const custom = [{ text: 'custom-work', cat: 'work', custom: true }]
  assert.equal(mergeQuotes(base, custom).length, 3)
  assert.deepEqual(mergeQuotes(base, custom, 'work').map((q) => q.text), ['base-work', 'custom-work'])
  assert.deepEqual(mergeQuotes(base, custom, 'love'), [])
})

test('createCustomQuote 校验、裁剪并生成可删除条目', () => {
  const existing = [{ text: '已存在' }]
  const quote = createCustomQuote({ text: '  新语录  ', cat: 'dream', tag: '  扎心但好笑  ' }, existing, 1700000000000)
  assert.equal(quote.text, '新语录')
  assert.equal(quote.cat, 'dream')
  assert.equal(quote.tag, '扎心但好笑')
  assert.equal(quote.custom, true)
  assert.match(quote.id, /^custom-/)

  assert.throws(() => createCustomQuote({ text: '   ' }, existing), (error) => error.code === 'empty')
  assert.throws(() => createCustomQuote({ text: '已存在' }, existing), (error) => error.code === 'duplicate')

  const fallback = createCustomQuote({ text: '无分类', cat: 'unknown' }, [], 1)
  assert.equal(fallback.cat, 'life')
  assert.equal(fallback.tag, '自定义')

  const list = [quote]
  assert.deepEqual(removeCustomQuote(list, quote.id), [])
})

test('removeFavoriteByText 删除对应收藏', () => {
  const favs = [{ text: 'A' }, { text: 'B' }]
  assert.deepEqual(removeFavoriteByText(favs, 'A').map((q) => q.text), ['B'])
})

test('parseTime 解析与非法值回退', () => {
  assert.deepEqual(parseTime('21:05'), { hour: 21, minute: 5 })
  assert.deepEqual(parseTime('8:00'), { hour: 8, minute: 0 })
  assert.deepEqual(parseTime('25:00'), { hour: 8, minute: 0 })
  assert.deepEqual(parseTime('12:99'), { hour: 8, minute: 0 })
  assert.deepEqual(parseTime('bad'), { hour: 8, minute: 0 })
  assert.deepEqual(parseTime(null), { hour: 8, minute: 0 })
  assert.equal(formatClock(7, 5), '07:05')
  assert.equal(describeSchedule('07:05'), '每天 07:05')
})

test('nextOccurrence 选择今天或明天的下一次时间', () => {
  const now = new Date(2026, 10, 7, 9, 30, 0)
  const today = nextOccurrence(now, 21, 15)
  assert.equal(today.getFullYear(), 2026)
  assert.equal(today.getMonth(), 10)
  assert.equal(today.getDate(), 7)
  assert.equal(today.getHours(), 21)
  assert.equal(today.getMinutes(), 15)

  const tomorrow = nextOccurrence(now, 8, 0)
  assert.equal(tomorrow.getDate(), 8)
  assert.equal(tomorrow.getHours(), 8)

  const exactlyNow = nextOccurrence(now, 9, 30)
  assert.equal(exactlyNow.getDate(), 8)
})

test('buildNotificationPlan 使用设置的时间并按天更换语录', () => {
  const now = new Date(2026, 10, 7, 9, 30, 0)
  const pool = Array.from({ length: 10 }, (_, i) => ({ text: `q${i}`, cat: 'life', tag: 'x' }))
  const plan = buildNotificationPlan(pool, '21:15', 5, now)

  assert.equal(plan.length, 5)
  assert.equal(plan[0].at.getDate(), 7)
  assert.equal(plan[4].at.getDate(), 11)
  plan.forEach((item, index) => {
    assert.equal(item.id, NOTIFICATION_ID_BASE + index)
    assert.equal(item.hour, 21)
    assert.equal(item.minute, 15)
    assert.equal(item.at.getHours(), 21)
    assert.equal(item.at.getMinutes(), 15)
    assert.equal(pool.includes(item.quote), true)
  })
  assert.equal(new Set(plan.map((item) => item.quote.text)).size, 5)
})

test('buildNotificationPlan 空语录池返回空计划', () => {
  assert.deepEqual(buildNotificationPlan([], '08:00', 5, new Date()), [])
  assert.deepEqual(buildNotificationPlan([{ text: '' }], '08:00', 5, new Date()), [])
})
