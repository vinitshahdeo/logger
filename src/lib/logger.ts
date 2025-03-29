import pino, { Logger } from 'pino';
import os from 'os';
import { createLokiTransport, LokiTransportOptions } from './transports';
import { requestLoggerMiddleware } from './middleware';
import { asyncLocalStorage } from './storage';

// Base configuration
const SERVICE_NAME = process.env.SERVICE_NAME || 'unknown-service';
const ENVIRONMENT = process.env.NODE_ENV || 'local';
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';

// Loki Transport Configuration
const USE_LOKI = process.env.USE_LOKI === 'true';
const LOKI_URL = process.env.LOKI_URL;
const LOKI_USERNAME = process.env.LOKI_USERNAME;
const LOKI_PASSWORD = process.env.LOKI_PASSWORD;
const LOKI_BATCH_INTERVAL = Number(process.env.LOG_BATCH_INTERVAL) || 5; // Default to 5 seconds

// Configure Logger
const baseOptions = {
  level: LOG_LEVEL,
  formatters: {
    level(label: string) {
      return { level: label.toUpperCase() };
    },
  },
  timestamp: () => `,"timestamp":"${new Date().toISOString()}"`, // Timestamp in UTC
  base: {
    service: SERVICE_NAME,
    environment: ENVIRONMENT,
    host: os.hostname(),
  },
};

// Loki Transport
const lokiOptions: LokiTransportOptions = {
  host: LOKI_URL,
  username: LOKI_USERNAME,
  password: LOKI_PASSWORD,
  interval: LOKI_BATCH_INTERVAL,
};
const transports = USE_LOKI ? createLokiTransport(lokiOptions) : undefined;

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
