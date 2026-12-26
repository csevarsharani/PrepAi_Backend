import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { demo, login, signup } from '../controllers/auth.controller.js'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many authentication attempts. Try again later.' } },
})

router.post('/signup', authLimiter, signup)
router.post('/login', authLimiter, login)
router.post('/demo', authLimiter, demo)

export default router