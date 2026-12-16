import jwt from 'jsonwebtoken'

const jwtSecret = process.env.JWT_SECRET || 'development-only-secret-change-before-deploy'

export function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ message: 'Sign in is required.' })
  try {
    req.user = jwt.verify(token, jwtSecret)
    return next()
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' })
  }
}

export const allow = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have permission to perform this action.' })
  }
  return next()
}

export function getJwtSecret() {
  return jwtSecret
}

export const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

export const cleanString = (value, max = 5000) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export const notFound = (res) => res.status(404).json({ message: 'Record not found.' })
