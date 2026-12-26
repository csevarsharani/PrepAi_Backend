import 'dotenv/config'
import app from './app.js'
import { connectDB } from './config/db.js'
import mongoose from 'mongoose'
import { log } from './utils/logger.js'

const port = Number(process.env.PORT) || 5000

const start = async () => {
  await connectDB()
  const server = app.listen(port, () => {
    log('info', 'PrepAI server listening', { port })
  })

  const shutdown = (signal) => {
    log('info', 'Graceful shutdown started', { signal })
    server.close(async () => {
      await mongoose.disconnect()
      log('info', 'Graceful shutdown complete')
      process.exit(0)
    })
  }

  process.once('SIGTERM', () => shutdown('SIGTERM'))
  process.once('SIGINT', () => shutdown('SIGINT'))
}

start().catch((error) => {
  log('error', 'Server startup failed', { error: error.message })
  process.exit(1)
})