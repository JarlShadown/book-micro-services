import bookRepository from '../models/BookRepository.js';

class BookController {
  // Get all books
  async getAllBooks(req, res, next) {
    try {
      const { author, genre, search } = req.query;
      let books;

      if (author) {
        books = await bookRepository.findByAuthor(author);
      } else if (genre) {
        books = await bookRepository.findByGenre(genre);
      } else if (search) {
        books = await bookRepository.searchByTitle(search);
      } else {
        books = await bookRepository.findAll();
      }

      res.status(200).json({
        success: true,
        count: books.length,
        data: books
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single book by ID
  async getBookById(req, res, next) {
    try {
      const book = await bookRepository.findById(req.params.id);

      if (!book) {
        return res.status(404).json({
          success: false,
          message: `Book not found with id: ${req.params.id}`
        });
      }

      res.status(200).json({
        success: true,
        data: book
      });
    } catch (error) {
      next(error);
    }
  }

  // Create new book
  async createBook(req, res, next) {
    try {
      const book = await bookRepository.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Book created successfully',
        data: book
      });
    } catch (error) {
      next(error);
    }
  }

  // Update book
  async updateBook(req, res, next) {
    try {
      const book = await bookRepository.update(req.params.id, req.body);

      if (!book) {
        return res.status(404).json({
          success: false,
          message: `Book not found with id: ${req.params.id}`
        });
      }

      res.status(200).json({
        success: true,
        message: 'Book updated successfully',
        data: book
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete book
  async deleteBook(req, res, next) {
    try {
      const deleted = await bookRepository.delete(req.params.id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: `Book not found with id: ${req.params.id}`
        });
      }

      res.status(200).json({
        success: true,
        message: 'Book deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new BookController();
