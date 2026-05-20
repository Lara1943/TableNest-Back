import express from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRole } from '../middleware/roleMiddleware.js'
import {
  createTable,
  getOwnerTables,
  updateTable,
  deleteTable,
  getPendingTables,
  approveTable,
  rejectTable
} from '../controllers/tableController.js'

const router = express.Router()

// Owner routes
router.post('/', authenticate, authorizeRole('owner'), createTable)
router.get('/restaurant/:restaurantId', authenticate, authorizeRole('owner'), getOwnerTables)
router.put('/:tableId', authenticate, authorizeRole('owner'), updateTable)
router.delete('/:tableId', authenticate, authorizeRole('owner'), deleteTable)

// Admin routes
router.get('/admin/pending', authenticate, authorizeRole('admin'), getPendingTables)
router.put('/admin/:tableId/approve', authenticate, authorizeRole('admin'), approveTable)
router.put('/admin/:tableId/reject', authenticate, authorizeRole('admin'), rejectTable)

export default router
