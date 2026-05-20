import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    internetSpeed: { type: Number, default: 0 },
    quietness: { type: Number, default: 0 },
    service: { type: Number, default: 0 },
    overall: { type: Number, required: true },
    comment: { type: String },
  },
  { timestamps: true }
)

const Review = mongoose.model('Review', reviewSchema)
export default Review
