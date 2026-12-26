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
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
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