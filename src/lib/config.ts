export const config = {
  // Base configuration
  SERVICE_NAME: process.env.SERVICE_NAME || 'unknown-service',
  ENVIRONMENT: process.env.NODE_ENV || 'local',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',

  // Loki Transport Configuration
  USE_LOKI: process.env.USE_LOKI === 'true',
  LOKI_URL: process.env.LOKI_URL || '',
  LOKI_USERNAME: process.env.LOKI_USERNAME || '',
  LOKI_PASSWORD: process.env.LOKI_PASSWORD || '',
  LOG_BATCH_INTERVAL: Number(process.env.LOG_BATCH_INTERVAL) || 5, // Default to 5 seconds
};
