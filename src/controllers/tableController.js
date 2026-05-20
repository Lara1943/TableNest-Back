import Table from '../models/Table.js'
import Restaurant from '../models/Restaurant.js'

// Owner: Create table
export async function createTable(req, res) {
  try {
    const { restaurantId, tableNumber, name, capacity, type, hasPower, windowSeat, quietZone, studyFriendly } = req.body
    
    // Verify restaurant belongs to owner
    const restaurant = await Restaurant.findOne({ _id: restaurantId, ownerId: req.user._id })
    if (!restaurant) {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    const table = await Table.create({
      restaurantId,
      tableNumber,
      name: name || `Table ${tableNumber}`,
      capacity,
      type,
      hasPower,
      windowSeat,
      quietZone,
      studyFriendly,
      approvalStatus: 'pending'
    })

    res.status(201).json({ table, message: 'Table created. Waiting for admin approval.' })
  } catch (err) {
    res.status(500).json({ message: 'Failed to create table', error: err.message })
  }
}

// Owner: Get tables for their restaurant
export async function getOwnerTables(req, res) {
  try {
    const { restaurantId } = req.params
    
    // Verify restaurant belongs to owner
    const restaurant = await Restaurant.findOne({ _id: restaurantId, ownerId: req.user._id })
    if (!restaurant) {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    const tables = await Table.find({ restaurantId }).populate('restaurantId', 'name')
    res.json({ tables })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tables', error: err.message })
  }
}

// Owner: Update table
export async function updateTable(req, res) {
  try {
    const { tableId } = req.params
    const { tableNumber, name, capacity, type, hasPower, windowSeat, quietZone, studyFriendly } = req.body

    const table = await Table.findById(tableId).populate('restaurantId')
    if (!table) {
      return res.status(404).json({ message: 'Table not found' })
    }

    if (table.restaurantId.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    const updated = await Table.findByIdAndUpdate(
      tableId,
      { tableNumber, name, capacity, type, hasPower, windowSeat, quietZone, studyFriendly },
      { new: true }
    )

    res.json({ table: updated, message: 'Table updated' })
  } catch (err) {
    res.status(500).json({ message: 'Failed to update table', error: err.message })
  }
}

// Owner: Delete table
export async function deleteTable(req, res) {
  try {
    const { tableId } = req.params

    const table = await Table.findById(tableId).populate('restaurantId')
    if (!table) {
      return res.status(404).json({ message: 'Table not found' })
    }

    if (table.restaurantId.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    await Table.findByIdAndDelete(tableId)
    res.json({ message: 'Table deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete table', error: err.message })
  }
}

// Admin: Get pending tables
export async function getPendingTables(req, res) {
  try {
    const tables = await Table.find({ approvalStatus: 'pending' })
      .populate('restaurantId', 'name location')
      .sort({ createdAt: -1 })
    res.json({ tables })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tables', error: err.message })
  }
}

// Admin: Approve table
export async function approveTable(req, res) {
  try {
    const { tableId } = req.params
    const table = await Table.findByIdAndUpdate(
      tableId,
      { approvalStatus: 'approved' },
      { new: true }
    ).populate('restaurantId', 'name')
    
    if (!table) {
      return res.status(404).json({ message: 'Table not found' })
    }
    res.json({ table, message: 'Table approved' })
  } catch (err) {
    res.status(500).json({ message: 'Failed to approve table', error: err.message })
  }
}

// Admin: Reject table
export async function rejectTable(req, res) {
  try {
    const { tableId } = req.params
    const table = await Table.findByIdAndUpdate(
      tableId,
      { approvalStatus: 'rejected' },
      { new: true }
    ).populate('restaurantId', 'name')
    
    if (!table) {
      return res.status(404).json({ message: 'Table not found' })
    }
    res.json({ table, message: 'Table rejected' })
  } catch (err) {
    res.status(500).json({ message: 'Failed to reject table', error: err.message })
  }
}
