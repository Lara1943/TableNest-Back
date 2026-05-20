import express from 'express'
import { login, me, register, updateMe } from '../controllers/authController.js'
import { authenticate } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', authenticate, me)
router.put('/me', authenticate, updateMe)

export default router
