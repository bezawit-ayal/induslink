import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User, memory, mongoReady, idString } from '../services/store.js'
import { getJwtSecret, cleanString } from '../middleware/auth.js'

const safeUser = (user) => ({
  id: idString(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  manufacturer: user.manufacturer ? idString(user.manufacturer) : null,
  supplier: user.supplier ? idString(user.supplier) : null,
})

export async function login(req, res) {
  const email = cleanString(req.body.email, 200).toLowerCase()
  const password = typeof req.body.password === 'string' ? req.body.password : ''
  if (!email || !password) return res.status(400).json({ message: 'Enter your email and password.' })

  const user = mongoReady
    ? await User.findOne({ email })
    : memory.users.find((item) => item.email === email)

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }

  const token = jwt.sign(
    {
      sub: idString(user),
      role: user.role,
      manufacturer: user.manufacturer ? idString(user.manufacturer) : null,
      supplier: user.supplier ? idString(user.supplier) : null,
    },
    getJwtSecret(),
    { expiresIn: '8h' },
  )

  return res.json({ token, user: safeUser(user) })
}

export async function me(req, res) {
  const user = mongoReady
    ? await User.findById(req.user.sub).lean()
    : memory.users.find((item) => idString(item) === req.user.sub)

  return user
    ? res.json({ user: safeUser(user) })
    : res.status(401).json({ message: 'User account not found.' })
}
