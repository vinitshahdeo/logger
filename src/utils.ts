import { Response } from 'express';
import { LogLevel } from './index';

const customLogLevel = (res: Response): LogLevel => 
    res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'; // default to 'info' for non-4xx/5xx status codes

export {
  customLogLevel,
};