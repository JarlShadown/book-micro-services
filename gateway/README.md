# API Gateway

Unified API Gateway that routes requests to microservices (auth-backend and books-backend).

## Features

- ✅ Request routing to multiple backend services
- ✅ Rate limiting (general and endpoint-specific)
- ✅ Security headers with Helmet
- ✅ Request logging with Morgan
- ✅ Health checks for all services
- ✅ Swagger/OpenAPI documentation
- ✅ CORS support
- ✅ Error handling and service unavailability handling

## Architecture

```
Client Request
      ↓
API Gateway (Port 8080)
      ↓
   ┌──┴──┐
   ↓     ↓
Auth    Books
(3001)  (3000)
```

## Installation

```bash
cd gateway
npm install
```

## Configuration

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 8080 | Gateway port |
| NODE_ENV | development | Environment |
| AUTH_SERVICE_URL | http://localhost:3001 | Auth service URL |
| BOOKS_SERVICE_URL | http://localhost:3000 | Books service URL |
| RATE_LIMIT_WINDOW_MS | 900000 | Rate limit window (15 min) |
| RATE_LIMIT_MAX_REQUESTS | 100 | Max requests per window |
| HELMET_ENABLED | true | Enable security headers |

## Running

### Development mode:
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

Gateway will start on `http://localhost:8080`

## API Routes

### Gateway Endpoints
- `GET /` - Gateway information
- `GET /health` - Health check for gateway and all services
- `GET /api-docs` - Swagger UI documentation

### Proxied Endpoints

#### Authentication (→ auth-backend:3001)
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/profile` - Get profile (requires auth)
- `PUT /api/auth/profile` - Update profile (requires auth)
- `POST /api/auth/logout-all` - Logout all devices (requires auth)

#### Books (→ books-backend:3000)
- `GET /api/books` - Get all books
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book

## Rate Limiting

### General Rate Limit
- **Window**: 15 minutes
- **Max Requests**: 100 per IP

### Auth Endpoints (Strict)
- **Window**: 15 minutes
- **Max Requests**: 20 per IP
- **Applies to**: `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`

### Read Operations (Lenient)
- **Window**: 15 minutes
- **Max Requests**: 200 per IP
- **Applies to**: `GET /api/books`

## Security Features

1. **Helmet.js** - Security headers
   - XSS Protection
   - Content Security Policy
   - HSTS
   - Frame Options

2. **Rate Limiting** - Prevent abuse
   - Per-endpoint limits
   - IP-based tracking

3. **CORS** - Cross-origin resource sharing
   - Configurable origins
   - Preflight support

4. **Error Handling** - Graceful degradation
   - Service unavailability handling
   - Detailed error messages in development

## Usage Examples

### Register User (via Gateway)
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "johndoe",
    "password": "password123"
  }'
```

### Get Books (via Gateway)
```bash
curl http://localhost:8080/api/books
```

### Get All Services Health
```bash
curl http://localhost:8080/health
```

Response:
```json
{
  "success": true,
  "gateway": {
    "status": "healthy",
    "uptime": 123.456,
    "timestamp": "2024-11-03T..."
  },
  "services": {
    "auth": "healthy",
    "books": "healthy"
  }
}
```

## Logging

The gateway logs all requests in the following format:

**Development:**
```
GET /api/books 200 45.123 ms - 1234
```

**Production:**
```
127.0.0.1 - - [03/Nov/2024:12:00:00 +0000] "GET /api/books HTTP/1.1" 200 1234 "-" "curl/7.64.1" 45.123 ms
```

## Error Handling

### Service Unavailable (503)
When a backend service is down:
```json
{
  "success": false,
  "message": "Auth service unavailable",
  "error": "connect ECONNREFUSED 127.0.0.1:3001"
}
```

### Rate Limit Exceeded (429)
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Route not found: GET /api/unknown",
  "availableRoutes": [
    "/api/auth/*",
    "/api/books/*",
    "/health",
    "/api-docs"
  ]
}
```

## Monitoring

### Health Check Endpoint
The `/health` endpoint provides status for:
- Gateway uptime
- Auth service availability
- Books service availability

Use this for:
- Load balancer health checks
- Monitoring systems
- Service discovery

## Technologies

- **Express.js 4.18** - Web framework
- **http-proxy-middleware 2.0** - Proxy functionality
- **Helmet 7.1** - Security headers
- **express-rate-limit 7.1** - Rate limiting
- **Morgan 1.10** - HTTP request logger
- **Swagger UI Express** - API documentation

## Best Practices

1. **Single Entry Point** - All client requests go through gateway
2. **Service Isolation** - Backend services don't expose ports directly
3. **Rate Limiting** - Protect backend services from abuse
4. **Health Checks** - Monitor service availability
5. **Logging** - Track all requests for debugging
6. **Error Handling** - Graceful degradation when services fail

## Docker Deployment

The gateway is configured in `docker-compose.yaml`:
```yaml
gateway:
  build: ./gateway
  ports:
    - "8080:8080"
  depends_on:
    - auth-backend
    - books-backend
```

## License

ISC
