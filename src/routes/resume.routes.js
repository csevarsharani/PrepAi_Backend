import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { analyzeResume } from '../controllers/resume.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { uploadResume } from '../middlewares/upload.middleware.js'
import { requireCsrf } from '../middlewares/csrf.middleware.js'

const router = Router()

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many AI requests. Try again later.' } },
})

router.post('/analyze', requireAuth, requireCsrf, aiLimiter, uploadResume, analyzeResume)

export default router