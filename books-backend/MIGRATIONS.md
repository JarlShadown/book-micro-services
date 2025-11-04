# Database Migrations Guide

This project uses `node-pg-migrate` for database migrations.

## Prerequisites

- PostgreSQL database running (via Docker or locally)
- Environment variables configured (see `.env.example`)

## Migration Commands

### Run all pending migrations
```bash
npm run migrate
```

### Rollback the last migration
```bash
npm run migrate:down
```

### Create a new migration
```bash
npm run migrate:create <migration-name>
```

Example:
```bash
npm run migrate:create add-rating-to-books
```

## Current Migrations

### 1730000000000_create-books-table.js
Creates the `books` table with the following schema:

**Columns:**
- `id` - Serial primary key
- `title` - VARCHAR(255), required
- `author` - VARCHAR(255), required
- `isbn` - VARCHAR(20), unique
- `published_year` - INTEGER
- `genre` - VARCHAR(100)
- `description` - TEXT
- `created_at` - TIMESTAMP, auto-set on insert
- `updated_at` - TIMESTAMP, auto-updated on change

**Indexes:**
- `title` - For fast title searches
- `author` - For filtering by author
- `genre` - For filtering by genre
- `isbn` - For unique ISBN lookups

**Triggers:**
- `update_books_updated_at` - Automatically updates `updated_at` on row changes

**Sample Data:**
Inserts 3 classic books for testing

## Database Configuration

Database connection is configured via environment variables:

```env
DB_HOST=postgres-books
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=postgres
```

## Running with Docker Compose

1. Start the database:
```bash
docker-compose up postgres-books -d
```

2. Wait for PostgreSQL to be ready (check logs):
```bash
docker-compose logs -f postgres-books
```

3. Run migrations:
```bash
cd books-backend
npm run migrate
```

4. Start the application:
```bash
npm run dev
```

## Migration File Structure

Each migration file exports two functions:

```javascript
export async function up(pgm) {
  // Code to apply the migration
  pgm.createTable('table_name', { ... });
}

export async function down(pgm) {
  // Code to rollback the migration
  pgm.dropTable('table_name');
}
```

## Best Practices

1. **Never modify existing migrations** - Create new ones instead
2. **Always provide a down migration** - For rollback capability
3. **Test migrations** - Test both up and down migrations
4. **Use transactions** - Migrations run in transactions by default
5. **Keep migrations small** - One logical change per migration

## Troubleshooting

### Connection refused
- Ensure PostgreSQL is running
- Check `DB_HOST` and `DB_PORT` environment variables
- Verify Docker container is up: `docker ps`

### Migration already applied
- Check `pgmigrations` table in your database
- Use `npm run migrate:down` to rollback if needed

### Permission denied
- Verify database user has CREATE/ALTER permissions
- Check `DB_USER` and `DB_PASSWORD` are correct

## Migration State

The migration state is tracked in the `pgmigrations` table:
- `id` - Migration ID (timestamp)
- `name` - Migration name
- `run_on` - When the migration was applied

Query current state:
```sql
SELECT * FROM pgmigrations ORDER BY run_on DESC;
```
