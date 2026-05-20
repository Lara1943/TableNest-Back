import Reservation from '../models/Reservation.js'
import Restaurant from '../models/Restaurant.js'
import Table from '../models/Table.js'

export async function getReservations(req, res) {
  let query = {}

  if (req.user.role === 'admin') {
    query = {}
  } else if (req.user.role === 'owner') {
    const ownerRestaurants = await Restaurant.find({ ownerId: req.user._id }).select('_id')
    const restaurantIds = ownerRestaurants.map((restaurant) => restaurant._id)
    query = { restaurantId: { $in: restaurantIds } }
  } else {
    query = { userId: req.user._id }
  }

  const reservations = await Reservation.find(query).populate('restaurantId tableId')
  res.json({ reservations })
}

export async function createReservation(req, res) {
  const { tableId, restaurantId, startTime, endTime, notes } = req.body
  const table = await Table.findById(tableId)

  if (!table || String(table.restaurantId) !== String(restaurantId)) {
    return res.status(400).json({ message: 'Selected table is invalid for this restaurant' })
  }

  if (table.approvalStatus !== 'approved') {
    return res.status(400).json({ message: 'Selected table is not available for booking' })
  }

  if (table.reservationStatus !== 'available') {
    return res.status(400).json({ message: 'Selected table is not available for booking' })
  }

  const overlapping = await Reservation.findOne({
    tableId,
    status: { $in: ['pending', 'confirmed'] },
    $or: [
      { startTime: { $lt: new Date(endTime), $gte: new Date(startTime) } },
      { endTime: { $gt: new Date(startTime), $lte: new Date(endTime) } },
      { startTime: { $lte: new Date(startTime) }, endTime: { $gte: new Date(endTime) } },
    ],
  })

  if (overlapping) {
    return res.status(400).json({ message: 'Table already booked for the selected time' })
  }

  const reservation = await Reservation.create({
    userId: req.user._id,
    tableId,
    restaurantId,
    startTime,
    endTime,
    notes,
    status: 'pending',
  })

  await Table.findByIdAndUpdate(tableId, { reservationStatus: 'reserved' })
  res.status(201).json({ reservation })
}

export async function acceptReservation(req, res) {
  const reservation = await Reservation.findById(req.params.id).populate('restaurantId')
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' })
  }

  if (String(reservation.restaurantId.ownerId) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Access denied' })
  }

  reservation.status = 'confirmed'
  await reservation.save()
  await Table.findByIdAndUpdate(reservation.tableId, { reservationStatus: 'reserved' })
  res.json({ reservation })
}

export async function rejectReservation(req, res) {
  const reservation = await Reservation.findById(req.params.id).populate('restaurantId')
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' })
  }

  if (String(reservation.restaurantId.ownerId) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Access denied' })
  }

  reservation.status = 'cancelled'
  await reservation.save()
  await Table.findByIdAndUpdate(reservation.tableId, { reservationStatus: 'available' })
  res.json({ reservation })
}

export async function deleteReservation(req, res) {
  const reservation = await Reservation.findById(req.params.id).populate('restaurantId')
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' })
  }

  if (String(reservation.restaurantId.ownerId) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Access denied' })
  }

  await Table.findByIdAndUpdate(reservation.tableId, { reservationStatus: 'available' })
  await Reservation.findByIdAndDelete(req.params.id)
  res.json({ message: 'Reservation deleted' })
}

export async function cancelReservation(req, res) {
  const reservation = await Reservation.findById(req.params.id)

  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' })
  }

  if (req.user.role === 'owner') {
    const restaurant = await Restaurant.findById(reservation.restaurantId)
    if (!restaurant || String(restaurant.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' })
    }
  } else if (String(reservation.userId) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Access denied' })
  }

  reservation.status = 'cancelled'
  await reservation.save()
  await Table.findByIdAndUpdate(reservation.tableId, { reservationStatus: 'available' })
  res.json({ reservation })
}
