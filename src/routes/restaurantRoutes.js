import express from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRole } from '../middleware/roleMiddleware.js'
import { createRestaurant, getRestaurantById, getRestaurants, updateRestaurant, getOwnerRestaurants } from '../controllers/restaurantController.js'

const router = express.Router()

router.get('/', getRestaurants)
router.get('/my', authenticate, authorizeRole('owner'), getOwnerRestaurants)
router.get('/:id', getRestaurantById)
router.post('/', authenticate, authorizeRole('owner'), createRestaurant)
router.put('/:id', authenticate, authorizeRole('owner'), updateRestaurant)

export default router
