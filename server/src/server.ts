import { Server } from 'http';
import app from './app';
import { config } from './config/env';
import { logger } from './utils/logger';

const PORT = config.port;
const SHUTDOWN_TIMEOUT_MS = 10000; // 10 seconds

let server: Server;

function startServer(): void {
  server = app.listen(PORT, () => {
    logger.info({ port: PORT, env: config.nodeEnv }, 'Server started');
    logger.info({ url: `http://localhost:${PORT}/health` }, 'Health check endpoint');
    logger.info({ url: `http://localhost:${PORT}/api/intel?ip=<address>` }, 'API endpoint');
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      logger.fatal({ port: PORT }, 'Port already in use');
    } else {
      logger.fatal({ error }, 'Server error');
    }
    process.exit(1);
  });
}

function gracefulShutdown(signal: string): void {
  logger.info({ signal }, 'Shutdown signal received');

  // Stop accepting new connections
  server.close((err) => {
    if (err) {
      logger.error({ error: err }, 'Error during server close');
      process.exit(1);
    }
    logger.info('Server closed gracefully');
    process.exit(0);
  });

  // Force shutdown after timeout
  setTimeout(() => {
    logger.warn({ timeout: SHUTDOWN_TIMEOUT_MS }, 'Forcing shutdown after timeout');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
}

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.fatal({ error }, 'Uncaught exception');
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.fatal({ reason }, 'Unhandled rejection');
  process.exit(1);
});

startServer();
