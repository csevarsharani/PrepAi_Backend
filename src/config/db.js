import mongoose from 'mongoose'
import { log } from '../utils/logger.js'

export async function connectDB() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is required')
  }

  await mongoose.connect(uri)
  log('info', 'MongoDB connected')
}