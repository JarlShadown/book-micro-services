import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/config.js';
import swaggerSpec from './config/swagger.js';
import { logger } from './middleware/logger.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { 
  authProxy, 
  booksProxy, 
  authHealthProxy, 
  booksHealthProxy,
  applyRateLimiters 
} from './routes/proxyRoutes.js';

const app = express();

// Security middleware
if (config.security.helmetEnabled) {
  app.use(helmet({
    contentSecurityPolicy: false, // Disable for Swagger UI
  }));
}

// Logging middleware
app.use(logger);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS headers
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', config.corsOrigin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// Apply general rate limiting
app.use(generalLimiter);

// Apply specific rate limiters
applyRateLimiters(app);

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'API Gateway Documentation'
}));

/**
 * @swagger
 * /:
 *   get:
 *     summary: Gateway information
 *     description: Get API Gateway information and available services
 *     tags: [Gateway]
 *     responses:
 *       200:
 *         description: Gateway information
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to API Gateway',
    version: '1.0.0',
    services: {
      auth: {
        url: '/api/auth',
        description: 'Authentication and user management',
        endpoints: [
          'POST /api/auth/register',
          'POST /api/auth/login',
          'POST /api/auth/refresh',
          'POST /api/auth/logout',
          'GET /api/auth/profile',
          'PUT /api/auth/profile'
        ]
      },
      books: {
        url: '/api/books',
        description: 'Books management',
        endpoints: [
          'GET /api/books',
          'GET /api/books/:id',
          'POST /api/books',
          'PUT /api/books/:id',
          'DELETE /api/books/:id'
        ]
      }
    },
    documentation: '/api-docs',
    health: '/health'
  });
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Gateway health check
 *     description: Check if the gateway and backend services are running
 *     tags: [Gateway]
 *     responses:
 *       200:
 *         description: Gateway is healthy
 */
app.get('/health', async (req, res) => {
  const health = {
    gateway: {
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    },
    services: {
      auth: 'unknown',
      books: 'unknown'
    }
  };

  // Check auth service
  try {
    const authResponse = await fetch(`${config.services.auth}/api/health`);
    health.services.auth = authResponse.ok ? 'healthy' : 'unhealthy';
  } catch (error) {
    health.services.auth = 'unavailable';
  }

  // Check books service
  try {
    const booksResponse = await fetch(`${config.services.books}/health`);
    health.services.books = booksResponse.ok ? 'healthy' : 'unhealthy';
  } catch (error) {
    health.services.books = 'unavailable';
  }

  const allHealthy = health.services.auth === 'healthy' && health.services.books === 'healthy';
  const statusCode = allHealthy ? 200 : 503;

  res.status(statusCode).json({
    success: allHealthy,
    ...health
  });
});

// Service health endpoints
app.get('/api/auth/health', authHealthProxy);
app.get('/api/books/health', booksHealthProxy);

// Proxy routes
app.use('/api/auth', authProxy);
app.use('/api/books', booksProxy);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    availableRoutes: [
      '/api/auth/*',
      '/api/books/*',
      '/health',
      '/api-docs'
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Gateway Error:', err.message);
  console.error('Stack:', err.stack);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(config.nodeEnv === 'development' && { stack: err.stack })
  });
});

// Start server
app.listen(config.port, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   API Gateway                         ║
╚═══════════════════════════════════════╝
  
  Environment: ${config.nodeEnv}
  Port: ${config.port}
  URL: http://localhost:${config.port}
  Docs: http://localhost:${config.port}/api-docs
  
  Proxying to:
  ├─ Auth Service: ${config.services.auth}
  └─ Books Service: ${config.services.books}
  
  Ready to route requests! 🚀
  `);
});

export default app;
