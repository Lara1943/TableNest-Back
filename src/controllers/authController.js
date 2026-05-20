import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

function createToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

export async function register(req, res) {
  const { name, email, password, role } = req.body
  const existing = await User.findOne({ email })
  if (existing) {
    return res.status(400).json({ message: 'Email already in use' })
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const user = await User.create({ name, email, password: hashedPassword, role })
  const token = createToken(user)
  res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token })
}

export async function login(req, res) {
  const { email, password } = req.body
  const user = await User.findOne({ email })
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  const validPassword = await bcrypt.compare(password, user.password)
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  const token = createToken(user)
  res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token })
}

export async function me(req, res) {
  res.json({ user: req.user })
}

export async function updateMe(req, res) {
  const { name, currentPassword, newPassword, confirmPassword } = req.body

  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  const user = await User.findById(req.user._id)
  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  if (name && name.trim()) {
    user.name = name.trim()
  }

  if (newPassword) {
    if (!currentPassword) {
      return res.status(400).json({ message: 'Current password is required to change password' })
    }
    const validPassword = await bcrypt.compare(currentPassword, user.password)
    if (!validPassword) {
      return res.status(401).json({ message: 'Current password is incorrect' })
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match' })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' })
    }
    user.password = await bcrypt.hash(newPassword, 10)
  }

  await user.save()
  const token = createToken(user)
  res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token })
}
