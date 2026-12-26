import { ApiError } from '../utils/ApiError.js'

export function requireCsrf(req, _res, next) {
  const cookieToken = req.cookies?.csrf
  const headerToken = req.get('x-csrf-token')

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    throw new ApiError(403, 'Invalid CSRF token')
  }

  next()
}
