import Book from '../models/Book.js';

/**
 * Middleware to validate book data
 */
export const validateBook = (req, res, next) => {
  const validation = Book.validate(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors
    });
  }

  next();
};

/**
 * Middleware to validate ID parameter
 */
export const validateId = (req, res, next) => {
  const id = parseInt(req.params.id);

  if (isNaN(id) || id < 1) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID parameter'
    });
  }

  next();
};
