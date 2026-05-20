export function success(res, data, message = 'Success', status = 200) {
  return res.status(status).json({ success: true, message, ...data })
}

export function error(res, message = 'Request failed', status = 500) {
  return res.status(status).json({ success: false, message })
}
