import mongoose from 'mongoose'

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  feedback: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000,
  },
  expiresAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
})

interviewSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export const Interview = mongoose.model('Interview', interviewSchema)