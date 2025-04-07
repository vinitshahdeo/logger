import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';
import { asyncLocalStorage } from './storage';
import { v4 as uuidv4 } from 'uuid';
import pino from 'pino';
import { getClientIp } from 'request-ip';

const customLogLevel = (res: Response): pino.Level => 
  res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'; // Default to 'info' for non-4xx/5xx status codes


export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction) {
  const traceId = req.headers['x-trace-id'] as string || uuidv4();
  const correlationId = req.headers['x-correlation-id'] || traceId;
  const spanId = uuidv4();

  const startTime = Date.now(); // Capture the start time

  const store = new Map();
  store.set('traceId', traceId);
  store.set('spanId', spanId);
  store.set('correlationId', correlationId);

  asyncLocalStorage.run(store, () => {
    // Setting response headers for traceability
    res.setHeader('x-trace-id', traceId);
    res.setHeader('x-span-id', spanId);
    res.setHeader('x-correlation-id', correlationId);

    res.on('finish', () => {
      const logLevel = customLogLevel(res);
      const latencyMs = Date.now() - startTime; // Calculate latency
      const clientIp = getClientIp(req);

      logger[logLevel](
        `${req.method} ${req.originalUrl || req.url} - ${res.statusCode}`,
        {
          http: {
            method: req.method,
            path: req.originalUrl || req.url,
            query: req.query,
            body: req.body,
            user_agent: req.headers['user-agent'],
            remote_ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
            client_ip: clientIp,
            status_code: res.statusCode,
            latency_ms: latencyMs,
          }
        }
      )}
    );

    next();
  });
}
