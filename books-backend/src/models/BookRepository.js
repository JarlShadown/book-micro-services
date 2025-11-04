import Book from './Book.js';
import { query } from '../config/database.js';

class BookRepository {
  // Helper to map database row to Book object
  mapRowToBook(row) {
    if (!row) return null;
    
    return new Book(
      row.id,
      row.title,
      row.author,
      row.isbn,
      row.published_year,
      row.genre,
      row.description,
      row.created_at,
      row.updated_at
    );
  }

  // Create a new book
  async create(bookData) {
    const validation = Book.validate(bookData);
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    const sql = `
      INSERT INTO books (title, author, isbn, published_year, genre, description)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      bookData.title,
      bookData.author,
      bookData.isbn || null,
      bookData.publishedYear || null,
      bookData.genre || null,
      bookData.description || null
    ];

    try {
      const result = await query(sql, values);
      return this.mapRowToBook(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') { // Unique violation
        throw new Error('A book with this ISBN already exists');
      }
      throw error;
    }
  }

  // Get all books
  async findAll() {
    const sql = 'SELECT * FROM books ORDER BY created_at DESC';
    const result = await query(sql);
    return result.rows.map(row => this.mapRowToBook(row));
  }

  // Find book by ID
  async findById(id) {
    const sql = 'SELECT * FROM books WHERE id = $1';
    const result = await query(sql, [id]);
    return this.mapRowToBook(result.rows[0]);
  }

  // Find books by author
  async findByAuthor(author) {
    const sql = 'SELECT * FROM books WHERE author ILIKE $1 ORDER BY created_at DESC';
    const result = await query(sql, [`%${author}%`]);
    return result.rows.map(row => this.mapRowToBook(row));
  }

  // Find books by genre
  async findByGenre(genre) {
    const sql = 'SELECT * FROM books WHERE genre ILIKE $1 ORDER BY created_at DESC';
    const result = await query(sql, [genre]);
    return result.rows.map(row => this.mapRowToBook(row));
  }

  // Update a book
  async update(id, bookData) {
    // First check if book exists
    const existingBook = await this.findById(id);
    if (!existingBook) {
      return null;
    }

    // Validate the updated data
    const validation = Book.validate({ ...existingBook, ...bookData });
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // Build dynamic update query
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (bookData.title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(bookData.title);
    }
    if (bookData.author !== undefined) {
      updates.push(`author = $${paramCount++}`);
      values.push(bookData.author);
    }
    if (bookData.isbn !== undefined) {
      updates.push(`isbn = $${paramCount++}`);
      values.push(bookData.isbn);
    }
    if (bookData.publishedYear !== undefined) {
      updates.push(`published_year = $${paramCount++}`);
      values.push(bookData.publishedYear);
    }
    if (bookData.genre !== undefined) {
      updates.push(`genre = $${paramCount++}`);
      values.push(bookData.genre);
    }
    if (bookData.description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(bookData.description);
    }

    if (updates.length === 0) {
      return existingBook; // No updates to perform
    }

    values.push(id); // Add ID as last parameter

    const sql = `
      UPDATE books
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    try {
      const result = await query(sql, values);
      return this.mapRowToBook(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') { // Unique violation
        throw new Error('A book with this ISBN already exists');
      }
      throw error;
    }
  }

  // Delete a book
  async delete(id) {
    const sql = 'DELETE FROM books WHERE id = $1 RETURNING id';
    const result = await query(sql, [id]);
    return result.rowCount > 0;
  }

  // Search books by title
  async searchByTitle(searchQuery) {
    const sql = 'SELECT * FROM books WHERE title ILIKE $1 ORDER BY created_at DESC';
    const result = await query(sql, [`%${searchQuery}%`]);
    return result.rows.map(row => this.mapRowToBook(row));
  }
}

// Export singleton instance
export default new BookRepository();
