import mongoose from 'mongoose'

const resumeReportSchema = new mongoose.Schema({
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
    maxlength: 255,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  matched: {
    type: [String],
    default: [],
  },
  missing: {
    type: [String],
    default: [],
  },
  suggestions: {
    type: [String],
    default: [],
  },
  expiresAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
})

resumeReportSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export const ResumeReport = mongoose.model('ResumeReport', resumeReportSchema)