import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  evaluateAnswer,
  generateQuestions,
  saveSession,
} from '../controllers/interview.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many AI requests. Try again later.' } },
})

router.post('/questions', requireAuth, aiLimiter, generateQuestions)
router.post('/evaluate', requireAuth, aiLimiter, evaluateAnswer)
router.post('/sessions', requireAuth, saveSession)

export default router