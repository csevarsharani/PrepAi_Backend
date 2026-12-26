import jwt from 'jsonwebtoken'

export function generateToken(userId) {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is required')
  }

  return jwt.sign({ sub: String(userId) }, secret, {
    expiresIn: '7d',
  })
}