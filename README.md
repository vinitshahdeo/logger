# Logger Module

A structured logging module for Node.js services, supporting contextual logging, Pino, and Loki transport for Grafana integration.

## Features
- **Contextual Logging**: Uses `AsyncLocalStorage` to maintain `trace_id` and `span_id`.
- **Structured Logging**: Formats logs in JSON with service metadata.
- **Pino Integration**: High-performance logging with multiple levels.
- **Loki Transport**: Sends logs to Grafana Loki for centralized log management.
- **Kubernetes Friendly**: Works seamlessly in containerized environments.

## Installation
```sh
npm install pino pino-loki uuid os async_hooks
```

## Environment Variables
| Variable       | Description                               | Default            |
|---------------|-------------------------------------------|--------------------|
| SERVICE_NAME  | Name of the service                      | `unknown-service`  |
| NODE_ENV      | Environment (development, production)    | `development`      |
| LOG_LEVEL     | Log level (info, debug, warn, error)     | `info`             |
| LOKI_URL      | Loki endpoint for centralized logging    | `''` (disabled)    |

## Usage
### Basic Logging
```typescript
import logger from './logger';

logger.info('Application started');
logger.error('Something went wrong', { error: new Error('Example error') });
```

### Middleware for Express
```typescript
import express from 'express';
import { requestLoggerMiddleware } from './logger';

const app = express();
app.use(requestLoggerMiddleware);

app.get('/', (req, res) => {
  logger.info('Handling request', { path: req.path });
  res.send('Hello World');
});
```
