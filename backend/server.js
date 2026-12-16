import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { connectDatabase } from './config/db.js'
import { setMongoReady } from './services/store.js'
import { seedData } from './services/seed.js'
import apiRoutes from './routes/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendDist = path.resolve(__dirname, '../frontend/dist')
const app = express()
const port = process.env.PORT || 5000
app.get('/api', (req, res) => {
  res.json({
    message: "IndusLink API is running successfully",
    status: "success"
  });
});
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true }))
app.use(express.json({ limit: '1mb' }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/api', apiRoutes)
app.use(express.static(frontendDist))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/') || req.path === '/api' || !req.accepts('html')) {
    return next()
  }
  return res.sendFile(path.join(frontendDist, 'index.html'))
})

app.use((err, _req, res, _next) => {
  console.error(err)
  return res.status(err.name === 'ValidationError' ? 400 : 500).json({
    message: err.name === 'ValidationError' ? err.message : 'Something went wrong. Please try again.',
  })
})

async function start() {
  const connected = await connectDatabase(process.env.MONGODB_URI)
  setMongoReady(connected)
  await seedData()
  app.listen(port, () => {
    console.log(
      `Bahir Dar SEZ API listening on http://localhost:${port} (${connected ? 'MongoDB' : 'demo-memory'} mode)`,
    )
  })
}

start()
