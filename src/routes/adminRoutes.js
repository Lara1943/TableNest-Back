import express from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRole } from '../middleware/roleMiddleware.js'
import Restaurant from '../models/Restaurant.js'
import User from '../models/User.js'
import Reservation from '../models/Reservation.js'

const router = express.Router()

router.use(authenticate, authorizeRole('admin'))

// Get all restaurants with filters
router.get('/restaurants', async (req, res) => {
  try {
    const { status } = req.query
    const query = status ? { status } : {}
    const restaurants = await Restaurant.find(query).populate('ownerId', 'name email')
    res.json({ restaurants })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch restaurants' })
  }
})

// Approve restaurant
router.put('/restaurants/:id/approve', async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    ).populate('ownerId', 'name email')
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' })
    res.json({ restaurant, message: 'Restaurant approved successfully' })
  } catch (err) {
    res.status(500).json({ message: 'Failed to approve restaurant' })
  }
})

// Reject restaurant
router.put('/restaurants/:id/reject', async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    ).populate('ownerId', 'name email')
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' })
    res.json({ restaurant, message: 'Restaurant rejected' })
  } catch (err) {
    res.status(500).json({ message: 'Failed to reject restaurant' })
  }
})

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password')
    res.json({ users })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' })
  }
})

// Get platform statistics
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()
    const totalRestaurants = await Restaurant.countDocuments()
    const totalReservations = await Reservation.countDocuments()
    const pendingRestaurants = await Restaurant.countDocuments({ status: 'pending' })
    const approvedRestaurants = await Restaurant.countDocuments({ status: 'approved' })
    
    res.json({
      stats: {
        totalUsers,
        totalRestaurants,
        totalReservations,
        pendingRestaurants,
        approvedRestaurants
      }
    })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch statistics' })
  }
})

export default router
