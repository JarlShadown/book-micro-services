import User from './User.js';
import { query } from '../config/database.js';
import bcrypt from 'bcrypt';

class UserRepository {
  // Helper to map database row to User object
  mapRowToUser(row) {
    if (!row) return null;
    
    return new User(
      row.id,
      row.email,
      row.username,
      row.password_hash,
      row.first_name,
      row.last_name,
      row.is_active,
      row.is_verified,
      row.last_login,
      row.created_at,
      row.updated_at
    );
  }

  // Create a new user
  async create(userData) {
    const validation = User.validate(userData);
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(userData.password, saltRounds);

    const sql = `
      INSERT INTO users (email, username, password_hash, first_name, last_name)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [
      userData.email.toLowerCase(),
      userData.username,
      passwordHash,
      userData.firstName || null,
      userData.lastName || null
    ];

    try {
      const result = await query(sql, values);
      return this.mapRowToUser(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') { // Unique violation
        if (error.constraint === 'users_email_key') {
          throw new Error('Email already exists');
        }
        if (error.constraint === 'users_username_key') {
          throw new Error('Username already exists');
        }
      }
      throw error;
    }
  }

  // Find user by ID
  async findById(id) {
    const sql = 'SELECT * FROM users WHERE id = $1';
    const result = await query(sql, [id]);
    return this.mapRowToUser(result.rows[0]);
  }

  // Find user by email
  async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = $1';
    const result = await query(sql, [email.toLowerCase()]);
    return this.mapRowToUser(result.rows[0]);
  }

  // Find user by username
  async findByUsername(username) {
    const sql = 'SELECT * FROM users WHERE username = $1';
    const result = await query(sql, [username]);
    return this.mapRowToUser(result.rows[0]);
  }

  // Verify password
  async verifyPassword(user, password) {
    return await bcrypt.compare(password, user.passwordHash);
  }

  // Update last login
  async updateLastLogin(userId) {
    const sql = 'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *';
    const result = await query(sql, [userId]);
    return this.mapRowToUser(result.rows[0]);
  }

  // Update user
  async update(id, userData) {
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (userData.email !== undefined) {
      updates.push(`email = $${paramCount++}`);
      values.push(userData.email.toLowerCase());
    }
    if (userData.username !== undefined) {
      updates.push(`username = $${paramCount++}`);
      values.push(userData.username);
    }
    if (userData.firstName !== undefined) {
      updates.push(`first_name = $${paramCount++}`);
      values.push(userData.firstName);
    }
    if (userData.lastName !== undefined) {
      updates.push(`last_name = $${paramCount++}`);
      values.push(userData.lastName);
    }
    if (userData.isActive !== undefined) {
      updates.push(`is_active = $${paramCount++}`);
      values.push(userData.isActive);
    }
    if (userData.isVerified !== undefined) {
      updates.push(`is_verified = $${paramCount++}`);
      values.push(userData.isVerified);
    }

    if (updates.length === 0) {
      return await this.findById(id);
    }

    values.push(id);

    const sql = `
      UPDATE users
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    try {
      const result = await query(sql, values);
      return this.mapRowToUser(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('Email or username already exists');
      }
      throw error;
    }
  }

  // Delete user
  async delete(id) {
    const sql = 'DELETE FROM users WHERE id = $1 RETURNING id';
    const result = await query(sql, [id]);
    return result.rowCount > 0;
  }

  // Get all users (admin function)
  async findAll(limit = 50, offset = 0) {
    const sql = 'SELECT * FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2';
    const result = await query(sql, [limit, offset]);
    return result.rows.map(row => this.mapRowToUser(row));
  }
}

export default new UserRepository();
