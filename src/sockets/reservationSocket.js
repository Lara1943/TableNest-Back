export default function reservationSocket(io) {
  io.on('connection', (socket) => {
    socket.on('joinRestaurant', (restaurantId) => {
      socket.join(restaurantId)
    })

    socket.on('reservationCreated', (reservation) => {
      io.to(reservation.restaurantId).emit('reservationUpdate', reservation)
    })

    socket.on('disconnect', () => {
      // socket disconnected
    })
  })
}
