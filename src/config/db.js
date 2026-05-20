import dns from 'dns'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

let mongoServer

function setupAtlasDnsResolver() {
  const atlasUri = process.env.MONGO_URI?.trim()
  if (!atlasUri?.startsWith('mongodb+srv://')) {
    return
  }

  const publicDnsServers = ['8.8.8.8', '1.1.1.1']
  const currentServers = dns.getServers()

  if (!currentServers.some((server) => publicDnsServers.includes(server))) {
    dns.setServers(publicDnsServers)
    console.log('🔧 DNS resolver updated for MongoDB Atlas SRV lookup')
  }
}

async function connectInMemoryDB() {
  mongoServer = await MongoMemoryServer.create()
  const uri = mongoServer.getUri()
  await mongoose.connect(uri)
  console.log('✅ In-memory MongoDB connected (Development Mode)')
}

export async function connectDB() {
  setupAtlasDnsResolver()

  const atlasUri = process.env.MONGO_URI?.trim()
  const isProduction = process.env.NODE_ENV === 'production'

  try {
    if (atlasUri) {
      try {
        await mongoose.connect(atlasUri)
        console.log('✅ MongoDB Atlas connected')
        return
      } catch (error) {
        console.error('⚠️ MongoDB Atlas connection failed:', error.message)
        if (isProduction) {
          throw error
        }
        console.warn('⚠️ Falling back to in-memory MongoDB for development')
      }
    }

    await connectInMemoryDB()
  } catch (error) {
    console.error('❌ Database connection failed:', error.message)
    throw error
  }
}
