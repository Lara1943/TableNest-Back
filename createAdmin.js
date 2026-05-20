import mongoose from 'mongoose'
import bcryptjs from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config()

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'owner', 'admin'], default: 'customer' },
  avatar: { type: String },
}, { timestamps: true })

const User = mongoose.model('User', userSchema)

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    const hashedPassword = await bcryptjs.hash('Admin@123456', 10)
    
    const admin = await User.create({
      name: 'Administrator',
      email: 'admin@tablenest.com',
      password: hashedPassword,
      role: 'admin'
    })

    console.log('✅ Admin created successfully!')
    console.log('Email: admin@tablenest.com')
    console.log('Password: Admin@123456')
    
    await mongoose.connection.close()
  } catch (err) {
    if (err.code === 11000) {
      console.log('⚠️ Admin already exists')
    } else {
      console.error('Error:', err.message)
    }
    await mongoose.connection.close()
  }
}

createAdmin()
