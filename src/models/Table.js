import mongoose from 'mongoose'

const tableSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    tableNumber: { type: String, required: true },
    name: { type: String, default: '' },
    capacity: { type: Number, required: true },
    type: { type: String, enum: ['standard', 'booth', 'window', 'private'], default: 'standard' },
    hasPower: { type: Boolean, default: false },
    windowSeat: { type: Boolean, default: false },
    quietZone: { type: Boolean, default: false },
    studyFriendly: { type: Boolean, default: false },
    reservationStatus: { type: String, enum: ['available', 'reserved', 'unavailable'], default: 'available' },
    approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
)

const Table = mongoose.model('Table', tableSchema)
export default Table
