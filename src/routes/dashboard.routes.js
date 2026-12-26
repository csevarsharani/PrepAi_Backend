import { Router } from 'express'
import {
  getStats,
  resetActivity,
} from '../controllers/dashboard.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { requireCsrf } from '../middlewares/csrf.middleware.js'

const router = Router()

router.get('/stats', requireAuth, getStats)
router.delete('/activity', requireAuth, requireCsrf, resetActivity)

export default router