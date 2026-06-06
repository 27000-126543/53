/**
 * Theme Park Smart Operations API Server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const tsConfigPaths = require('tsconfig-paths')
const tsConfig = require('../tsconfig.json')

tsConfigPaths.register({
  baseUrl: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  paths: tsConfig.compilerOptions.paths || {},
})

import authRoutes from './routes/auth.js'
import ticketingRoutes from './routes/ticketing.js'
import attractionsRoutes from './routes/attractions.js'
import maintenanceRoutes from './routes/maintenance.js'
import complaintsRoutes from './routes/complaints.js'
import financeRoutes from './routes/finance.js'
import adminRoutes from './routes/admin.js'
import notificationsRoutes from './routes/notifications.js'
import diningRoutes from './routes/dining.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/ticketing', ticketingRoutes)
app.use('/api/attractions', attractionsRoutes)
app.use('/api/maintenance', maintenanceRoutes)
app.use('/api/complaints', complaintsRoutes)
app.use('/api/finance', financeRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/dining', diningRoutes)

app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('[API ERROR]', error)
  res.status(500).json({
    success: false,
    error: 'Server internal error',
    message: error.message,
  })
})

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
