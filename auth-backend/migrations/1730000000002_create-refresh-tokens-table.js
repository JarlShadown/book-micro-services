/**
 * Migration: Create refresh_tokens table
 * 
 * This migration creates the refresh_tokens table for JWT refresh token management
 */

export async function up(pgm) {
  // Create refresh_tokens table
  pgm.createTable('refresh_tokens', {
    id: {
      type: 'serial',
      primaryKey: true,
      notNull: true
    },
    user_id: {
      type: 'integer',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE'
    },
    token: {
      type: 'varchar(500)',
      notNull: true,
      unique: true
    },
    expires_at: {
      type: 'timestamp',
      notNull: true
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  // Create indexes
  pgm.createIndex('refresh_tokens', 'user_id');
  pgm.createIndex('refresh_tokens', 'token');
  pgm.createIndex('refresh_tokens', 'expires_at');
}

export async function down(pgm) {
  pgm.dropTable('refresh_tokens');
}
