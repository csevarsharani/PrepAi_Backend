import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'

const storage = multer.memoryStorage()

export const uploadResume = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== 'application/pdf') {
      callback(new ApiError(400, 'Only PDF resume files are accepted'))
      return
    }
    callback(null, true)
  },
}).single('resume')