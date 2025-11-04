import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './config.js';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'API Gateway',
    version: '1.0.0',
    description: 'Unified API Gateway for Books and Authentication services',
    contact: {
      name: 'API Support'
    },
    license: {
      name: 'ISC'
    }
  },
  servers: [
    {
      url: `http://localhost:${config.port}`,
      description: 'API Gateway'
    }
  ],
  tags: [
    {
      name: 'Gateway',
      description: 'Gateway information and health'
    },
    {
      name: 'Auth',
      description: 'Authentication endpoints (proxied to auth-backend)'
    },
    {
      name: 'Books',
      description: 'Books management endpoints (proxied to books-backend)'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  }
};

const options = {
  swaggerDefinition,
  apis: ['./src/server.js', './src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
