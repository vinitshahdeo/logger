import pino from 'pino';

export interface LokiTransportOptions {
  host: string | undefined;
  username: string | undefined;
  password: string | undefined;
  interval: number;
}

export function createLokiTransport({ host, username, password, interval }: LokiTransportOptions) {
  if (!host || !username || !password) {
    throw new Error('Missing required Loki transport options: host, username, or password.');
  }

  return pino.transport({
    target: 'pino-loki',
    options: {
      batching: true,
      interval, 
      host,
      basicAuth: {
        username,
        password,
      },
    },
  });
}