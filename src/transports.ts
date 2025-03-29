import pino from "pino";

export function createLokiTransport(lokiUrl: string) {
  return pino.transport({
    target: "pino-loki",
    options: {
      batching: true,
      interval: 5,
      host: lokiUrl || "https://my-loki-instance:3100",
      basicAuth: {
        username: "username",
        password: "password",
      },
    },
  })
}
