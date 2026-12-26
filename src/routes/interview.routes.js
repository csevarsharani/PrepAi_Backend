import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  evaluateAnswer,
  generateSpeech,
  generateQuestions,
  saveSession,
  summarizeInterview,
} from '../controllers/interview.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { requireCsrf } from '../middlewares/csrf.middleware.js'

const router = Router()

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many AI requests. Try again later.' } },
})

router.post('/questions', requireAuth, requireCsrf, aiLimiter, generateQuestions)
router.post('/evaluate', requireAuth, requireCsrf, aiLimiter, evaluateAnswer)
router.post('/sessions', requireAuth, requireCsrf, saveSession)
router.post('/summary', requireAuth, requireCsrf, aiLimiter, summarizeInterview)
router.post('/speech', requireAuth, requireCsrf, aiLimiter, generateSpeech)

export default router