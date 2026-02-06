import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

// Load environment variables before importing any modules that use them
dotenv.config()

// Import routes after .env is loaded (use dynamic import to ensure ordering)
const { default: auditRoutes } = await import('./routes/audit.js')

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/audit', auditRoutes)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})
