import crypto from 'node:crypto'
import { z } from 'zod'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { generateToken } from '../utils/generateToken.js'

const credentialsSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(72),
})

const signupSchema = credentialsSchema.extend({
  name: z.string().trim().min(1).max(80),
})

const parse = (schema, body) => {
  const result = schema.safeParse(body)
  if (!result.success) {
    throw new ApiError(400, 'Invalid request data')
  }
  return result.data
}

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  sameSite: process.env.COOKIE_SAMESITE === 'strict'
    ? 'strict'
    : process.env.COOKIE_SAMESITE === 'none'
      ? 'none'
      : process.env.NODE_ENV === 'production'
        ? 'none'
        : 'lax',
  path: '/',
})

const authResponse = (res, user) => {
  const csrfToken = crypto.randomBytes(32).toString('hex')
  res.cookie('auth', generateToken(user._id), {
    ...cookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
  res.cookie('csrf', csrfToken, {
    ...cookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })

  return {
    csrfToken,
    user: {
      name: user.name,
      email: user.email,
    },
  }
}

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = parse(signupSchema, req.body)

  const existing = await User.findOne({ email }).lean()
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists')
  }

  const user = await User.create({ name, email, password })
  res.status(201).json(authResponse(res, user))
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = parse(credentialsSchema, req.body)
  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password')
  }

  res.json(authResponse(res, user))
})

export const demo = asyncHandler(async (_req, res) => {
  const id = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
  const user = await User.create({
    name: 'Demo Guest',
    email: `guest-${id}@demo.prepai.local`,
    password: crypto.randomBytes(32).toString('hex'),
    isGuest: true,
    expiresAt,
  })

  res.status(201).json(authResponse(res, user))
})

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('auth', cookieOptions())
  res.clearCookie('csrf', cookieOptions())
  res.json({ loggedOut: true })
})