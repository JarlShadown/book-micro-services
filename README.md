# Microservices Architecture - Express.js Backend

Complete microservices architecture with API Gateway, Authentication Service, and Books Management Service.

## 🏗️ Architecture

```
                    ┌─────────────┐
                    │   Clients   │
                    └──────┬──────┘
                           │
                           ↓
                  ┌────────────────┐
                  │  API Gateway   │  Port 8080
                  │  Rate Limiting │
                  │  Security      │
                  └────────┬───────┘
                           │
              ┌────────────┴────────────┐
              ↓                         ↓
      ┌──────────────┐          ┌──────────────┐
      │Auth Backend  │          │Books Backend │
      │  Port 3001   │          │  Port 3000   │
      │  JWT Auth    │          │  CRUD API    │
      └──────┬───────┘          └──────┬───────┘
             │                         │
             ↓                         ↓
      ┌──────────────┐          ┌──────────────┐
      │  PostgreSQL  │          │  PostgreSQL  │
      │  Port 5433   │          │  Port 5432   │
      │  Users DB    │          │  Books DB    │
      └──────────────┘          └──────────────┘
```

## 📦 Services

### 1. API Gateway (Port 8080)
**Single entry point for all requests**
- Request routing to microservices
- Rate limiting (general and endpoint-specific)
- Security headers (Helmet.js)
- Request logging
- Health monitoring
- Swagger documentation

### 2. Auth Backend (Port 3001)
**Authentication and Authorization**
- User registration and login
- JWT access and refresh tokens
- Password hashing (bcrypt)
- Token refresh mechanism
- User profile management
- PostgreSQL database

### 3. Books Backend (Port 3000)
**Books Management**
- Full CRUD operations
- Search and filtering
- Input validation
- PostgreSQL database with migrations
- Swagger documentation

## 🚀 Quick Start

### Prerequisites
- Node.js 22+
- Docker and Docker Compose
- PostgreSQL (or use Docker)

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd express-backend

# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f

# Access the gateway
open http://localhost:8080
```

### Option 2: Local Development

```bash
# Start databases
docker-compose up -d postgres-books postgres-users

# Install dependencies for each service
cd gateway && npm install && cd ..
cd auth-backend && npm install && cd ..
cd books-backend && npm install && cd ..

# Run migrations
cd auth-backend && npm run migrate && cd ..
cd books-backend && npm run migrate && cd ..

# Start services (in separate terminals)
cd gateway && npm run dev
cd auth-backend && npm run dev
cd books-backend && npm run dev
```

## 🌐 API Endpoints

### Gateway (http://localhost:8080)

#### Gateway Endpoints
- `GET /` - Gateway information
- `GET /health` - Health check for all services
- `GET /api-docs` - Swagger UI documentation

#### Authentication (Proxied to auth-backend)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/profile` - Get user profile (requires auth)
- `PUT /api/auth/profile` - Update user profile (requires auth)
- `POST /api/auth/logout-all` - Logout from all devices (requires auth)

#### Books (Proxied to books-backend)
- `GET /api/books` - Get all books (with optional filters)
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create new book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book

## 📝 Usage Examples

### Register a User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "username": "johndoe",
    "password": "securepass123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securepass123"
  }'
```

### Get Books
```bash
curl http://localhost:8080/api/books
```

### Create Book (with authentication)
```bash
curl -X POST http://localhost:8080/api/books \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "title": "The Great Book",
    "author": "John Doe",
    "isbn": "9781234567890",
    "publishedYear": 2024,
    "genre": "Fiction",
    "description": "An amazing book"
  }'
```

## 🔐 Security Features

### API Gateway
- **Rate Limiting**: Prevents abuse
  - General: 100 requests/15 minutes
  - Auth endpoints: 20 requests/15 minutes
  - Read operations: 200 requests/15 minutes
- **Helmet.js**: Security headers
- **CORS**: Cross-origin resource sharing

### Auth Backend
- **Password Hashing**: Bcrypt with 10 salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Refresh Tokens**: Stored in database for revocation
- **Token Expiration**: Access (24h), Refresh (7d)

### Books Backend
- **Input Validation**: All inputs validated
- **SQL Injection Protection**: Parameterized queries
- **Authentication**: Protected endpoints require JWT

## 📊 Service Ports

| Service | Port | Access | Purpose |
|---------|------|--------|---------|
| **Gateway** | 8080 | Public | Main entry point |
| Auth Backend | 3001 | Internal | Authentication |
| Books Backend | 3000 | Internal | Books management |
| PostgreSQL (Users) | 5433 | Dev/Migrations | Auth database |
| PostgreSQL (Books) | 5432 | Dev/Migrations | Books database |

## 🗄️ Database Schema

### Users Table (auth-backend)
- id, email, username, password_hash
- first_name, last_name
- is_active, is_verified
- last_login, created_at, updated_at

### Refresh Tokens Table (auth-backend)
- id, user_id, token
- expires_at, created_at

### Books Table (books-backend)
- id, title, author, isbn
- published_year, genre, description
- created_at, updated_at

## 🛠️ Technologies

### Gateway
- Express.js 4.18
- http-proxy-middleware 2.0
- Helmet 7.1
- express-rate-limit 7.1
- Morgan 1.10

### Auth Backend
- Express.js 4.18
- PostgreSQL 16
- bcrypt 5.1
- jsonwebtoken 9.0
- express-validator 7.0

### Books Backend
- Express.js 4.18
- PostgreSQL 16
- node-pg-migrate 8.0
- Swagger UI Express 5.0

## 📚 Documentation

- **Gateway**: http://localhost:8080/api-docs
- **Auth Backend**: http://localhost:3001/api-docs
- **Books Backend**: http://localhost:3000/api-docs

### Additional Docs
- [Gateway Setup](./gateway/README.md)
- [Auth Backend Setup](./auth-backend/README.md)
- [Books Backend Setup](./books-backend/README.md)
- [Docker Setup](./DOCKER_SETUP.md)
- [Gateway Summary](./GATEWAY_SUMMARY.md)

## 🔧 Development

### Project Structure
```
express-backend/
├── gateway/              # API Gateway
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── auth-backend/         # Authentication Service
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── migrations/
│   ├── Dockerfile
│   └── package.json
├── books-backend/        # Books Service
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── migrations/
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yaml
```

### Running Migrations
```bash
# Auth backend
cd auth-backend
npm run migrate

# Books backend
cd books-backend
npm run migrate
```

### Viewing Logs
```bash
# Docker
docker-compose logs -f gateway
docker-compose logs -f auth-backend
docker-compose logs -f books-backend

# Local
# Check terminal where service is running
```

## 🧪 Testing

### Health Checks
```bash
# Gateway and all services
curl http://localhost:8080/health

# Individual services
curl http://localhost:3001/api/health
curl http://localhost:3000/health
```

### Database Connection
```bash
# Books database
docker-compose exec postgres-books psql -U postgres -c "SELECT * FROM books;"

# Users database
docker-compose exec postgres-users psql -U postgres -c "SELECT * FROM users;"
```

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Rebuild services
docker-compose build

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Remove volumes
docker-compose down -v
```

## 🚦 Service Status

Check if all services are running:
```bash
curl http://localhost:8080/health
```

Expected response:
```json
{
  "success": true,
  "gateway": {
    "status": "healthy",
    "uptime": 123.45
  },
  "services": {
    "auth": "healthy",
    "books": "healthy"
  }
}
```

## 🎯 Best Practices

1. **Single Entry Point**: All requests go through gateway
2. **Service Isolation**: Backend services not exposed directly
3. **Rate Limiting**: Protects against abuse
4. **Health Checks**: Monitor service availability
5. **Logging**: Track all requests
6. **Error Handling**: Graceful degradation
7. **Database Migrations**: Version-controlled schema
8. **Environment Configuration**: Externalized config

## 🔄 Development Workflow

1. **Make changes** to service code
2. **Hot reload** automatically picks up changes
3. **Test** using Swagger UI or curl
4. **Check logs** for debugging
5. **Commit** changes to version control

## 📈 Future Enhancements

- [ ] Add API versioning
- [ ] Implement caching (Redis)
- [ ] Add message queue (RabbitMQ/Kafka)
- [ ] Implement service discovery
- [ ] Add distributed tracing
- [ ] Implement circuit breakers
- [ ] Add monitoring (Prometheus/Grafana)
- [ ] Implement CI/CD pipeline
- [ ] Add unit and integration tests
- [ ] Implement email verification
- [ ] Add password reset functionality
- [ ] Implement 2FA
- [ ] Add OAuth providers

## 📄 License

ISC

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

**Built with ❤️ using Node.js and Express.js**
