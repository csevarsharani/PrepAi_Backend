import 'dotenv/config'
import app from './app.js'
import { connectDB } from './config/db.js'

const port = Number(process.env.PORT) || 5000

const start = async () => {
  await connectDB()
  app.listen(port, () => {
    console.log(`PrepAI server listening on port ${port}`)
  })
}

start().catch((error) => {
  console.error('Server startup failed', error.message)
  process.exit(1)
})