import { Interview } from '../models/Interview.js'
import { ResumeReport } from '../models/ResumeReport.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const toDateKey = (date) => new Date(date).toISOString().slice(0, 10)

const previousDateKey = (dateKey) => {
  const date = new Date(`${dateKey}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

export const calculateStreak = (dates) => {
  const active = new Set(dates.map(toDateKey))
  if (!active.size) return 0

  const today = new Date().toISOString().slice(0, 10)
  const yesterday = previousDateKey(today)
  let cursor = active.has(today) ? today : active.has(yesterday) ? yesterday : null
  if (!cursor) return 0

  let streak = 0
  while (active.has(cursor)) {
    streak += 1
    cursor = previousDateKey(cursor)
  }
  return streak
}

export const calculateFocusArea = (reports) => {
  const counts = new Map()
  for (const report of reports) {
    for (const keyword of report.missing || []) {
      const normalized = keyword.trim().toLowerCase()
      if (!normalized) continue
      counts.set(normalized, (counts.get(normalized) || 0) + 1)
    }
  }

  if (!counts.size) return 'No focus area yet'
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]
}

export const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const [interviews, reports] = await Promise.all([
    Interview.find({ userId })
      .select('title score feedback createdAt')
      .lean(),
    ResumeReport.find({ userId })
      .select('title score suggestions missing createdAt')
      .lean(),
  ])

  const interviewActivity = interviews.map((item) => ({
    id: String(item._id),
    type: 'Interview',
    title: item.title,
    date: toDateKey(item.createdAt),
    score: item.score,
    feedback: item.feedback,
  }))
  const resumeActivity = reports.map((item) => ({
    id: String(item._id),
    type: 'Resume',
    title: item.title,
    date: toDateKey(item.createdAt),
    score: item.score,
    feedback: item.suggestions.join(' '),
  }))
  const activity = [...interviewActivity, ...resumeActivity]
    .sort((a, b) => b.date.localeCompare(a.date))

  const avgAts = reports.length
    ? Math.round(reports.reduce((sum, item) => sum + item.score, 0) / reports.length)
    : 0

  res.json({
    totalInterviews: interviews.length,
    avgAts,
    focusArea: calculateFocusArea(reports),
    streak: calculateStreak([
      ...interviews.map((item) => item.createdAt),
      ...reports.map((item) => item.createdAt),
    ]),
    activity,
  })
})

export const resetActivity = asyncHandler(async (req, res) => {
  const userId = req.user._id
  await Promise.all([
    Interview.deleteMany({ userId }),
    ResumeReport.deleteMany({ userId }),
  ])
  res.json({ deleted: true })
})