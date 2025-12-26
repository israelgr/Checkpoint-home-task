import { Request, Response, NextFunction } from 'express';
import {
  httpRequestDuration,
  httpRequestsTotal,
  activeConnections,
} from '../utils/metrics';

export function metricsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Skip metrics for /metrics endpoint to avoid recursion
  if (req.path === '/metrics') {
    next();
    return;
  }

  activeConnections.inc();
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = (Date.now() - startTime) / 1000;
    const route = getRoutePattern(req);
    const labels = {
      method: req.method,
      route,
      status_code: res.statusCode.toString(),
    };

    httpRequestDuration.observe(labels, duration);
    httpRequestsTotal.inc(labels);
    activeConnections.dec();
  });

  next();
}

function getRoutePattern(req: Request): string {
  // Use the route path if available, otherwise use the URL path
  const route = req.route as { path?: string } | undefined;
  if (route?.path) {
    return req.baseUrl + route.path;
  }
  // Normalize the path to avoid high cardinality
  return req.path.replace(/\/[0-9a-f-]{36}/g, '/:id');
}
