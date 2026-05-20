import express from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRole } from '../middleware/roleMiddleware.js'
import {
  createReservation,
  getReservations,
  cancelReservation,
  acceptReservation,
  rejectReservation,
  deleteReservation,
} from '../controllers/reservationController.js'

const router = express.Router()

router.use(authenticate)
router.get('/', getReservations)
router.post('/', createReservation)
router.put('/:id/cancel', cancelReservation)
router.put('/:id/accept', authorizeRole('owner'), acceptReservation)
router.put('/:id/reject', authorizeRole('owner'), rejectReservation)
router.delete('/:id', authorizeRole('owner'), deleteReservation)

export default router
