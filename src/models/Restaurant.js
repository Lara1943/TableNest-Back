import mongoose from 'mongoose'

const restaurantSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, default: 'Cafe' },
    images: [String],
    openingHours: {
      monday: String,
      tuesday: String,
      wednesday: String,
      thursday: String,
      friday: String,
      saturday: String,
      sunday: String,
    },
    features: {
      wifi: { type: Boolean, default: true },
      quietZone: { type: Boolean, default: false },
      powerOutlets: { type: Boolean, default: false },
      smoking: { type: Boolean, default: false },
      studyFriendly: { type: Boolean, default: true },
    },
    status: { type: String, enum: ['pending', 'approved', 'declined'], default: 'pending' },
    rating: { type: Number, default: 0 },
  },
  { timestamps: true }
)

const Restaurant = mongoose.model('Restaurant', restaurantSchema)
export default Restaurant
