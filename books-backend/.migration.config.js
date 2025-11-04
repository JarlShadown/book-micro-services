import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export default {
  databaseUrl: `postgresql://${process.env.DB_USER || 'postgres'}:${process.env.DB_PASSWORD || 'postgres'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '5432'}/${process.env.DB_NAME || 'postgres'}`,
  migrationsTable: 'pgmigrations',
  dir: 'migrations',
  direction: 'up',
  count: Infinity,
  ignorePattern: '.*\\.map',
  schema: 'public',
  decamelize: true,
  createSchema: true,
  createMigrationsSchema: false,
  checkOrder: true
};
