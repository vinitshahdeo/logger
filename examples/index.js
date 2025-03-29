import express from 'express';
import { requestLoggerMiddleware, logger } from '../src';

const app = express();
app.use(requestLoggerMiddleware);

app.get('/', (req, res) => {
  logger.info('Incoming request', { path: req.path });
  res.send('Hello World!');
});

app.listen(3000, () => {
  logger.info('Server running on port 3000');

  logger.trace('test', 'hello');
});