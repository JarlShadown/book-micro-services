import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './config.js';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Books API',
    version: '1.0.0',
    description: 'A RESTful API for managing books built with Express.js and Node.js 22',
    contact: {
      name: 'API Support',
      email: 'support@booksapi.com'
    },
    license: {
      name: 'ISC',
      url: 'https://opensource.org/licenses/ISC'
    }
  },
  servers: [
    {
      url: `http://localhost:${config.port}${config.apiPrefix}`,
      description: 'Development server'
    }
  ],
  tags: [
    {
      name: 'Books',
      description: 'Book management endpoints'
    },
    {
      name: 'Health',
      description: 'Health check endpoint'
    }
  ],
  components: {
    schemas: {
      Book: {
        type: 'object',
        required: ['title', 'author'],
        properties: {
          id: {
            type: 'integer',
            description: 'Auto-generated book ID',
            example: 1
          },
          title: {
            type: 'string',
            description: 'Book title',
            example: 'The Great Gatsby'
          },
          author: {
            type: 'string',
            description: 'Book author',
            example: 'F. Scott Fitzgerald'
          },
          isbn: {
            type: 'string',
            description: 'ISBN number (10 or 13 digits)',
            example: '9780743273565'
          },
          publishedYear: {
            type: 'integer',
            description: 'Year the book was published',
            example: 1925,
            minimum: 1000
          },
          genre: {
            type: 'string',
            description: 'Book genre',
            example: 'Fiction'
          },
          description: {
            type: 'string',
            description: 'Book description',
            example: 'A classic American novel set in the Jazz Age'
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Creation timestamp'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Last update timestamp'
          }
        }
      },
      BookInput: {
        type: 'object',
        required: ['title', 'author'],
        properties: {
          title: {
            type: 'string',
            description: 'Book title',
            example: 'The Great Gatsby'
          },
          author: {
            type: 'string',
            description: 'Book author',
            example: 'F. Scott Fitzgerald'
          },
          isbn: {
            type: 'string',
            description: 'ISBN number (10 or 13 digits)',
            example: '9780743273565'
          },
          publishedYear: {
            type: 'integer',
            description: 'Year the book was published',
            example: 1925,
            minimum: 1000
          },
          genre: {
            type: 'string',
            description: 'Book genre',
            example: 'Fiction'
          },
          description: {
            type: 'string',
            description: 'Book description',
            example: 'A classic American novel set in the Jazz Age'
          }
        }
      },
      BookUpdate: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Book title',
            example: 'The Great Gatsby'
          },
          author: {
            type: 'string',
            description: 'Book author',
            example: 'F. Scott Fitzgerald'
          },
          isbn: {
            type: 'string',
            description: 'ISBN number (10 or 13 digits)',
            example: '9780743273565'
          },
          publishedYear: {
            type: 'integer',
            description: 'Year the book was published',
            example: 1925
          },
          genre: {
            type: 'string',
            description: 'Book genre',
            example: 'Fiction'
          },
          description: {
            type: 'string',
            description: 'Book description',
            example: 'Updated description'
          }
        }
      },
      SuccessResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true
          },
          data: {
            type: 'object'
          },
          message: {
            type: 'string',
            example: 'Operation successful'
          }
        }
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false
          },
          message: {
            type: 'string',
            example: 'Error message'
          },
          errors: {
            type: 'array',
            items: {
              type: 'string'
            },
            example: ['Validation error 1', 'Validation error 2']
          }
        }
      },
      BooksListResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true
          },
          count: {
            type: 'integer',
            example: 3
          },
          data: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/Book'
            }
          }
        }
      },
      BookResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true
          },
          data: {
            $ref: '#/components/schemas/Book'
          }
        }
      }
    }
  }
};

const options = {
  swaggerDefinition,
  apis: ['./src/routes/*.js', './src/server.js']
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
