# Authentication API

JWT-based authentication and authorization API built with Express.js and PostgreSQL.

## Features

- ✅ User registration and login
- ✅ JWT access and refresh tokens
- ✅ Password hashing with bcrypt
- ✅ Token refresh mechanism
- ✅ Logout and logout from all devices
- ✅ User profile management
- ✅ PostgreSQL database with migrations
- ✅ Swagger/OpenAPI documentation
- ✅ Input validation
- ✅ Error handling

## Installation

```bash
cd auth-backend
npm install
```

## Database Setup

1. Start PostgreSQL (via Docker):
```bash
docker-compose up postgres-users -d
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Run migrations:
```bash
npm run migrate
```

## Running the Application

### Development mode:
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

Server will start on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/logout-all` - Logout from all devices (requires auth)

### User Profile
- `GET /api/auth/profile` - Get current user profile (requires auth)
- `PUT /api/auth/profile` - Update user profile (requires auth)

### Utility
- `GET /` - API information
- `GET /health` - Health check
- `GET /api-docs` - Swagger UI documentation

## Authentication Flow

### 1. Register
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "johndoe",
    "password": "securepassword123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

Response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123"
  }'
```

### 3. Access Protected Routes
```bash
curl -X GET http://localhost:3001/api/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 4. Refresh Token
```bash
curl -X POST http://localhost:3001/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

## Database Schema

### Users Table
- `id` - Serial primary key
- `email` - Unique email address
- `username` - Unique username
- `password_hash` - Hashed password
- `first_name` - User's first name
- `last_name` - User's last name
- `is_active` - Account status
- `is_verified` - Email verification status
- `last_login` - Last login timestamp
- `created_at` - Account creation timestamp
- `updated_at` - Last update timestamp

### Refresh Tokens Table
- `id` - Serial primary key
- `user_id` - Foreign key to users
- `token` - Refresh token string
- `expires_at` - Token expiration
- `created_at` - Token creation timestamp

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3001 | Server port |
| NODE_ENV | development | Environment |
| DB_HOST | localhost | Database host |
| DB_PORT | 5432 | Database port |
| DB_NAME | postgres | Database name |
| DB_USER | postgres | Database user |
| DB_PASSWORD | postgres | Database password |
| JWT_SECRET | - | JWT secret key |
| JWT_EXPIRES_IN | 24h | Access token expiration |
| JWT_REFRESH_SECRET | - | Refresh token secret |
| JWT_REFRESH_EXPIRES_IN | 7d | Refresh token expiration |

## Security Features

- **Password Hashing**: Passwords are hashed using bcrypt with 10 salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Refresh Tokens**: Stored in database for revocation capability
- **Token Expiration**: Access tokens expire in 24h, refresh tokens in 7 days
- **Input Validation**: All inputs are validated using express-validator
- **SQL Injection Protection**: Parameterized queries prevent SQL injection

## Technologies Used

- **Node.js 22** - JavaScript runtime
- **Express.js 4.18** - Web framework
- **PostgreSQL** - Database
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT implementation
- **express-validator** - Input validation
- **Swagger UI** - API documentation

## License

ISC
