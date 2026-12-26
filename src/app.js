import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { notFound, errorHandler } from './middlewares/error.middleware.js'
import authRoutes from './routes/auth.routes.js'
import resumeRoutes from './routes/resume.routes.js'
import interviewRoutes from './routes/interview.routes.js'
import dashboardRoutes from './routes/dashboard.routes.js'

const app = express()

app.set('trust proxy', 1);

app.use(helmet())
const allowedOrigins = [
  'https://prep-ai-frontend-three.vercel.app',
  'http://localhost:5173',
]

const vercelPreviewPattern =
  /^https:\/\/prep-ai-frontend-[a-z0-9-]+-vrani8482-9833s-projects\.vercel\.app$/

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      vercelPreviewPattern.test(origin)
    ) {
      return callback(null, true)
    }

    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/resume', resumeRoutes)
app.use('/api/interview', interviewRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use(notFound)
app.use(errorHandler)

export default app