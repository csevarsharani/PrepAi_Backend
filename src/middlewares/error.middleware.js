import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'
import { log } from '../utils/logger.js'

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

export function errorHandler(error, _req, res, _next) {
  const status = error instanceof ApiError
    ? error.statusCode
    : error instanceof multer.MulterError
      ? 400
      : error?.code === 11000
        ? 409
        : 500
  const message = status === 500
    ? 'Internal server error'
    : error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE'
      ? 'PDF resume must be 5 MB or smaller'
      : error.message

  if (status === 500) {
    log('error', 'Unhandled server error', { error: error.message })
  }

  res.status(status).json({
    error: {
      message: status === 409 ? 'An account with this email already exists' : message,
      ...(process.env.NODE_ENV === 'development' && status === 500
        ? { details: error.message }
        : {}),
    },
  })
}