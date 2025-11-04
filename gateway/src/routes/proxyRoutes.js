import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from '../config/config.js';
import { authLimiter, readLimiter } from '../middleware/rateLimiter.js';

// Auth service proxy configuration
export const authProxy = createProxyMiddleware({
  target: config.services.auth,
  changeOrigin: true,
  pathRewrite: {
    '^/api/auth': '/api/auth'
  },
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[Proxy] ${req.method} ${req.path} -> ${config.services.auth}${req.path}`);
  },
  onProxyRes: (proxyRes, req, res) => {
    console.log(`[Proxy] Response from auth-backend: ${proxyRes.statusCode}`);
  },
  onError: (err, req, res) => {
    console.error('[Proxy Error] Auth service:', err.message);
    res.status(503).json({
      success: false,
      message: 'Auth service unavailable',
      error: config.nodeEnv === 'development' ? err.message : undefined
    });
  }
});

// Books service proxy configuration
export const booksProxy = createProxyMiddleware({
  target: config.services.books,
  changeOrigin: true,
  pathRewrite: {
    '^/api/books': '/api/books'
  },
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[Proxy] ${req.method} ${req.path} -> ${config.services.books}${req.path}`);
  },
  onProxyRes: (proxyRes, req, res) => {
    console.log(`[Proxy] Response from books-backend: ${proxyRes.statusCode}`);
  },
  onError: (err, req, res) => {
    console.error('[Proxy Error] Books service:', err.message);
    res.status(503).json({
      success: false,
      message: 'Books service unavailable',
      error: config.nodeEnv === 'development' ? err.message : undefined
    });
  }
});

// Health check proxy for auth service
export const authHealthProxy = createProxyMiddleware({
  target: config.services.auth,
  changeOrigin: true,
  pathRewrite: {
    '^/api/auth/health': '/api/health'
  }
});

// Health check proxy for books service
export const booksHealthProxy = createProxyMiddleware({
  target: config.services.books,
  changeOrigin: true,
  pathRewrite: {
    '^/api/books/health': '/health'
  }
});

// Apply rate limiters to routes
export const applyRateLimiters = (app) => {
  // Strict rate limiting for auth endpoints
  app.use('/api/auth/register', authLimiter);
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/refresh', authLimiter);
  
  // Lenient rate limiting for read operations
  app.use('/api/books', (req, res, next) => {
    if (req.method === 'GET') {
      return readLimiter(req, res, next);
    }
    next();
  });
};
