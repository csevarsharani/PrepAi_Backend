import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.get('authorization')
  if (!header?.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required')
  }

  const token = header.slice(7)
  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw new ApiError(401, 'Invalid or expired token')
  }

  const user = await User.findById(payload.sub).select('name email isGuest expiresAt')
  if (!user) {
    throw new ApiError(401, 'Invalid or expired token')
  }
  if (user.isGuest && (!user.expiresAt || user.expiresAt <= new Date())) {
    throw new ApiError(401, 'Demo session expired')
  }

  req.user = user
  next()
})