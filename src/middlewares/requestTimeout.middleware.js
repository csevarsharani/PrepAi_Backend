import { ApiError } from '../utils/ApiError.js'

export function requestTimeout(req, res, next) {
  const timer = setTimeout(() => {
    if (!res.headersSent) {
      const error = new ApiError(504, 'Request timed out')
      res.status(error.statusCode).json({
        error: { message: error.message },
      })
    }
  }, 30_000)

  res.once('finish', () => clearTimeout(timer))
  res.once('close', () => clearTimeout(timer))
  next()
}
