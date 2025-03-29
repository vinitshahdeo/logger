import pino, { Logger } from 'pino';
import { AsyncLocalStorage } from 'async_hooks';
import os from 'os';
import { createLokiTransport } from './transports';
import { requestLoggerMiddleware } from './middleware';

const asyncLocalStorage = new AsyncLocalStorage<Map<string, string>>();

const SERVICE_NAME = process.env.SERVICE_NAME || 'unknown-service';
const ENVIRONMENT = process.env.NODE_ENV || 'development';
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const USE_LOKI = process.env.USE_LOKI === 'true';
const LOKI_URL = process.env.LOKI_URL || 'http://localhost:3100/loki/api/v1/push';

// Configure Logger
const baseOptions = {
  level: LOG_LEVEL,
  formatters: {
    level(label: string) {
      return { level: label.toUpperCase() };
    },
  },
  timestamp: () => `,"timestamp":"${new Date().toISOString()}"`, // UTC
  base: {
    service: SERVICE_NAME,
    environment: ENVIRONMENT,
    host: os.hostname(),
  },
};

const transports = USE_LOKI ? createLokiTransport(LOKI_URL) : undefined;
const baseLogger: Logger = pino(baseOptions, transports);

function log(level: pino.Level, message: string, meta: Record<string, any> = {}) {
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

export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

// const logger = {
//   trace: (msg: string, meta?: Record<string, any>) => log('trace', msg, meta),
//   debug: (msg: string, meta?: Record<string, any>) => log('debug', msg, meta),
//   info: (msg: string, meta?: Record<string, any>) => log('info', msg, meta),
//   warn: (msg: string, meta?: Record<string, any>) => log('warn', msg, meta),
//   error: (msg: string, meta?: Record<string, any>) => log('error', msg, meta),
//   fatal: (msg: string, meta?: Record<string, any>) => log('fatal', msg, meta),
// };

const logger: Record<LogLevel, (msg: string, meta?: Record<string, any>) => void> = {
  trace: (msg, meta) => log('trace', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  error: (msg, meta) => log('error', msg, meta),
  fatal: (msg, meta) => log('fatal', msg, meta),
};

export { logger, requestLoggerMiddleware, asyncLocalStorage };
