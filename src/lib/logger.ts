import pino, { Logger } from 'pino';
import os from 'os';
import { createLokiTransport, LokiTransportOptions } from './transports';
import { requestLoggerMiddleware } from './middleware';
import { asyncLocalStorage } from './storage';
import { config } from './config';

// Configure Logger
const baseOptions = {
  level: config.LOG_LEVEL,
  formatters: {
    level(label: string) {
      return { level: label.toUpperCase() };
    },
  },
  timestamp: () => `,"timestamp":"${new Date().toISOString()}"`, // Timestamp in UTC
  base: {
    service: config.SERVICE_NAME,
    environment: config.ENVIRONMENT,
    host: os.hostname(),
  },
};

// Loki Transport
const lokiOptions: LokiTransportOptions = {
  host: config.LOKI_URL,
  username: config.LOKI_USERNAME,
  password: config.LOKI_PASSWORD,
  interval: config.LOG_BATCH_INTERVAL,
};
const transports = config.USE_LOKI ? createLokiTransport(lokiOptions) : undefined;

// Create the logger instance
// If Loki transport is not used, fall back to console transport
const baseLogger: Logger = pino(baseOptions, transports);

function log(level: pino.Level, message: string, meta: Record<string, unknown> = {}) {
  const store = asyncLocalStorage.getStore() || new Map();

  // If meta contains an Error, extract its stack and message
  if (meta.error instanceof Error) {
    meta.error = {
      message: meta?.error?.message,
      stack_trace: meta?.error?.stack,
    };
  }

  baseLogger[level]({
    trace_id: store.get('traceId') || 'N/A',
    span_id: store.get('spanId') || 'N/A',
    correlation_id: store.get('correlationId') || 'N/A',
    message,
    ...meta,
  });
}

const logger: Record<pino.Level, (msg: string, meta?: Record<string, unknown>) => void> = {
  trace: (msg, meta) => log('trace', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  error: (msg, meta) => log('error', msg, meta),
  fatal: (msg, meta) => log('fatal', msg, meta),
};

export { logger, requestLoggerMiddleware };
