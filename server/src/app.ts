import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import intelRoutes from './routes/intel.routes';
import { errorHandler } from './middleware/errorHandler';
import { requestIdMiddleware } from './middleware/requestId';
import { metricsMiddleware } from './middleware/metricsMiddleware';
import { register } from './utils/metrics';
import { getCacheStats } from './services/intel.service';

const app = express();

// Request ID and logging
app.use(requestIdMiddleware);

// Metrics middleware
app.use(metricsMiddleware);

// Compression
app.use(compression());

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Enhanced health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  const memUsage = process.memoryUsage();
  const cacheStats = getCacheStats();

  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || '1.0.0',
    memory: {
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      rss: Math.round(memUsage.rss / 1024 / 1024),
      unit: 'MB',
    },
    cache: {
      size: cacheStats.size,
      ttlSeconds: cacheStats.ttlMs / 1000,
    },
  });
});

// Prometheus metrics endpoint
app.get('/metrics', (_req: Request, res: Response) => {
  register
    .metrics()
    .then((metrics) => {
      res.set('Content-Type', register.contentType);
      res.end(metrics);
    })
    .catch(() => {
      res.status(500).end();
    });
});

// API routes
app.use('/api', intelRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found',
    },
    timestamp: new Date().toISOString(),
  });
});

// Error handler
app.use(errorHandler);

export default app;
