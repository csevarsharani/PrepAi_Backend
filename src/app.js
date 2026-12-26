import cors from 'cors'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import express from 'express'
import helmet from 'helmet'
import { notFound, errorHandler } from './middlewares/error.middleware.js'
import authRoutes from './routes/auth.routes.js'
import resumeRoutes from './routes/resume.routes.js'
import interviewRoutes from './routes/interview.routes.js'
import dashboardRoutes from './routes/dashboard.routes.js'
import { requestTimeout } from './middlewares/requestTimeout.middleware.js'

const app = express()

app.set('trust proxy', 1);

app.use(helmet())
const allowedOrigins = new Set([
  process.env.CLIENT_URL || 'http://localhost:5173',
  ...(process.env.ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean),
])
const vercelPreviewPattern =
  /^https:\/\/prep-ai-frontend-[a-z0-9-]+-vrani8482-9833s-projects\.vercel\.app$/

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.has(origin) ||
      origin === 'https://prep-ai-frontend-three.vercel.app' ||
      vercelPreviewPattern.test(origin)
    ) {
      return callback(null, true)
    }

    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))
app.use(cookieParser())
app.use(express.json({ limit: '1mb' }))
app.use(requestTimeout)

app.get('/api/health', (_req, res) => {
  const databaseReady = mongoose.connection.readyState === 1
  res.status(databaseReady ? 200 : 503).json({
    status: databaseReady ? 'ok' : 'degraded',
    database: databaseReady ? 'connected' : 'unavailable',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/resume', resumeRoutes)
app.use('/api/interview', interviewRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use(notFound)
app.use(errorHandler)

export default app