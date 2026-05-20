import express from 'express'
import http from 'http'
import cors from 'cors'
import dotenv from 'dotenv'
import { Server } from 'socket.io'
import { connectDB } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import restaurantRoutes from './routes/restaurantRoutes.js'
import reservationRoutes from './routes/reservationRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import tableRoutes from './routes/tableRoutes.js'
import reservationSocket from './sockets/reservationSocket.js'

dotenv.config()

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'] },
})

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'] }))
app.options('*', cors())
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/restaurants', restaurantRoutes)
app.use('/api/reservations', reservationRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/tables', tableRoutes)

const defaultPort = Number(process.env.PORT) || 5000

function startServer(port) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      server.off('listening', onListening)
      reject(err)
    }

    const onListening = () => {
      server.off('error', onError)
      resolve(server.address().port)
    }

    server.once('error', onError)
    server.once('listening', onListening)
    server.listen(port)
  })
}

connectDB()
  .then(async () => {
    reservationSocket(io)
    try {
      const usedPort = await startServer(defaultPort)
      console.log(`Server running on http://localhost:${usedPort}`)
    } catch (err) {
      if (err.code === 'EADDRINUSE') {
        console.error(
          `Port ${defaultPort} is already in use. Stop the process using that port or set PORT to a different value.`
        )
      } else {
        console.error('Server error', err)
      }
      process.exit(1)
    }
  })
  .catch((error) => {
    console.error('Database connection failed', error)
    process.exit(1)
  })
