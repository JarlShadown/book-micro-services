/**
 * Migration: Create users table
 * 
 * This migration creates the users table with authentication fields
 */

export async function up(pgm) {
  // Create users table
  pgm.createTable('users', {
    id: {
      type: 'serial',
      primaryKey: true,
      notNull: true
    },
    email: {
      type: 'varchar(255)',
      notNull: true,
      unique: true
    },
    username: {
      type: 'varchar(100)',
      notNull: true,
      unique: true
    },
    password_hash: {
      type: 'varchar(255)',
      notNull: true
    },
    first_name: {
      type: 'varchar(100)'
    },
    last_name: {
      type: 'varchar(100)'
    },
    is_active: {
      type: 'boolean',
      notNull: true,
      default: true
    },
    is_verified: {
      type: 'boolean',
      notNull: true,
      default: false
    },
    last_login: {
      type: 'timestamp'
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  // Create indexes
  pgm.createIndex('users', 'email');
  pgm.createIndex('users', 'username');
  pgm.createIndex('users', 'is_active');

  // Create update trigger function
  pgm.sql(`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
    $$ language 'plpgsql';
  `);

  // Create trigger
  pgm.sql(`
    CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
  `);
}

export async function down(pgm) {
  pgm.sql('DROP TRIGGER IF EXISTS update_users_updated_at ON users;');
  pgm.sql('DROP FUNCTION IF EXISTS update_updated_at_column();');
  pgm.dropTable('users');
}
