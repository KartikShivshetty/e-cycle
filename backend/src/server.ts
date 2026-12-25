import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { testConnection } from './config/db';
import { initDbIfNeeded } from './config/initDb';
import { sessionMiddleware } from './config/session';

// Import Routes
import authRoutes from './routes/auth.routes';
import wasteRoutes from './routes/waste.routes';
import recyclersRoutes from './routes/recyclers.routes';
import requestsRoutes from './routes/requests.routes';
import impactRoutes from './routes/impact.routes';
import rewardsRoutes from './routes/rewards.routes';
import complaintsRoutes from './routes/complaints.routes';
import notificationsRoutes from './routes/notifications.routes';
import adminRoutes from './routes/admin.routes';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const allowedOrigins = FRONTEND_URL.split(',').map((u) => u.trim()).filter(Boolean);

// 1. CORS Configuration
app.use(
  cors({
    origin: [...allowedOrigins, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Auto-initialize DB once in serverless environments
let dbInitPromise: Promise<void> | null = null;
app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  if (!dbInitPromise) {
    dbInitPromise = initDbIfNeeded().catch((err) => {
      console.error('Lazy DB init error:', err);
      dbInitPromise = null;
    });
  }
  await dbInitPromise;
  next();
});

// 2. Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Static Uploads
const uploadsDir = path.resolve(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsDir));

// 4. Server-Side MySQL Sessions
app.use(sessionMiddleware);

// 5. Health Check Endpoint
app.get('/api/health', async (_req: Request, res: Response) => {
  const dbConnected = await testConnection();
  return res.json({
    status: dbConnected ? 'healthy' : 'degraded',
    service: 'E-Cycle Backend API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: {
      connected: dbConnected,
      dialect: 'MySQL 8.0',
    },
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// 6. Mount API Modules
app.use('/api/auth', authRoutes);
app.use('/api/waste', wasteRoutes);
app.use('/api/recyclers', recyclersRoutes);
app.use('/api/requests', requestsRoutes);
app.use('/api/impact', impactRoutes);
app.use('/api/rewards', rewardsRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/admin', adminRoutes);

// 7. 404 Handler for API Routes
app.use('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// 8. Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled Application Error:', err);
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Uploaded image exceeds the 5MB size limit.',
    });
  }
  if (err?.message?.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  const statusCode = err.status || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || 'An internal server error occurred.',
  });
});

// 9. Start Server
async function startServer() {
  const isDbOk = await testConnection();
  if (!isDbOk) {
    console.error('⚠️ Warning: Initial database connection check failed. Will retry on request.');
  } else {
    console.log('✅ Connected to MySQL 8.0 (ecycle_db) successfully.');
    await initDbIfNeeded();
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌿 E-Cycle Backend API running on http://localhost:${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🌐 Allowed Frontend Origin: ${FRONTEND_URL}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
