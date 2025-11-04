import morgan from 'morgan';
import { config } from '../config/config.js';

// Custom token for response time in milliseconds
morgan.token('response-time-ms', (req, res) => {
  if (!req._startAt || !res._startAt) {
    return '';
  }
  
  const ms = (res._startAt[0] - req._startAt[0]) * 1e3 +
    (res._startAt[1] - req._startAt[1]) * 1e-6;
  
  return ms.toFixed(3);
});

// Development format
const devFormat = ':method :url :status :response-time-ms ms - :res[content-length]';

// Production format
const prodFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time-ms ms';

// Choose format based on environment
const format = config.nodeEnv === 'production' ? prodFormat : devFormat;

// Create logger middleware
export const logger = morgan(format, {
  skip: (req, res) => {
    // Skip logging for health checks in production
    return config.nodeEnv === 'production' && req.url === '/health';
  }
});
