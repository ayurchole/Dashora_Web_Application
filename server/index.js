import { createApp } from './app.js'

const port = Number(process.env.AUTH_PORT || 3001)
const host = process.env.AUTH_HOST || '127.0.0.1'
const server = createApp().listen(port, host, () => {
  console.log(`DASHORA auth API listening at http://${host}:${port}`)
})

server.on('error', (error) => {
  console.error('Could not start the DASHORA auth API:', error)
  process.exitCode = 1
})
