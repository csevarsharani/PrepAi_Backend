import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateFocusArea,
  calculateStreak,
} from './dashboard.controller.js'

test('calculates a consecutive activity streak', () => {
  const now = Date.now()
  const dates = [
    new Date(now),
    new Date(now - 24 * 60 * 60 * 1000),
    new Date(now - 2 * 24 * 60 * 60 * 1000),
  ]

  assert.equal(calculateStreak(dates), 3)
})

test('returns the most frequent missing resume area', () => {
  const reports = [
    { missing: ['Docker', 'Testing'] },
    { missing: ['Docker', 'CI/CD'] },
  ]

  assert.equal(calculateFocusArea(reports), 'docker')
})
