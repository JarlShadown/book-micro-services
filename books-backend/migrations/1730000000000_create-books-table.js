/**
 * Migration: Create books table
 * 
 * This migration creates the books table with all necessary fields
 * and indexes for optimal query performance.
 */

export async function up(pgm) {
  // Create books table
  pgm.createTable('books', {
    id: {
      type: 'serial',
      primaryKey: true,
      notNull: true
    },
    title: {
      type: 'varchar(255)',
      notNull: true
    },
    author: {
      type: 'varchar(255)',
      notNull: true
    },
    isbn: {
      type: 'varchar(20)',
      unique: true
    },
    published_year: {
      type: 'integer'
    },
    genre: {
      type: 'varchar(100)'
    },
    description: {
      type: 'text'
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

  // Create indexes for better query performance
  pgm.createIndex('books', 'title');
  pgm.createIndex('books', 'author');
  pgm.createIndex('books', 'genre');
  pgm.createIndex('books', 'isbn');

  // Create a function to automatically update updated_at timestamp
  pgm.sql(`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
    $$ language 'plpgsql';
  `);

  // Create trigger to automatically update updated_at
  pgm.sql(`
    CREATE TRIGGER update_books_updated_at
    BEFORE UPDATE ON books
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
  `);

  // Insert sample data
  pgm.sql(`
    INSERT INTO books (title, author, isbn, published_year, genre, description)
    VALUES
      ('The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 1925, 'Fiction', 'A classic American novel set in the Jazz Age'),
      ('To Kill a Mockingbird', 'Harper Lee', '9780061120084', 1960, 'Fiction', 'A gripping tale of racial injustice and childhood innocence'),
      ('1984', 'George Orwell', '9780451524935', 1949, 'Dystopian', 'A dystopian social science fiction novel');
  `);
}

export async function down(pgm) {
  // Drop trigger
  pgm.sql('DROP TRIGGER IF EXISTS update_books_updated_at ON books;');
  
  // Drop function
  pgm.sql('DROP FUNCTION IF EXISTS update_updated_at_column();');
  
  // Drop table (this will also drop all indexes)
  pgm.dropTable('books');
}
