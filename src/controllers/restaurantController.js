import Restaurant from '../models/Restaurant.js'
import Table from '../models/Table.js'

export async function getRestaurants(req, res) {
  const restaurants = await Restaurant.find({ status: 'approved' })
  res.json({ restaurants })
}

export async function getOwnerRestaurants(req, res) {
  try {
    const restaurants = await Restaurant.find({ ownerId: req.user._id })
    res.json({ restaurants })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch restaurants', error: err.message })
  }
}

export async function getRestaurantById(req, res) {
  const restaurant = await Restaurant.findById(req.params.id)
  if (!restaurant) {
    return res.status(404).json({ message: 'Restaurant not found' })
  }
  const tables = await Table.find({ restaurantId: restaurant._id })
  res.json({ restaurant, tables })
}

export async function createRestaurant(req, res) {
  const data = { ...req.body, ownerId: req.user._id }
  const restaurant = await Restaurant.create(data)
  res.status(201).json({ restaurant })
}

export async function updateRestaurant(req, res) {
  const restaurant = await Restaurant.findOneAndUpdate({ _id: req.params.id, ownerId: req.user._id }, req.body, { new: true })
  if (!restaurant) {
    return res.status(404).json({ message: 'Restaurant not found or unauthorized' })
  }
  res.json({ restaurant })
}
