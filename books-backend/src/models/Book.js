class Book {
  constructor(id, title, author, isbn, publishedYear, genre, description, createdAt, updatedAt) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.isbn = isbn;
    this.publishedYear = publishedYear;
    this.genre = genre;
    this.description = description;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  // Validate book data
  static validate(bookData) {
    const errors = [];

    if (!bookData.title || bookData.title.trim() === '') {
      errors.push('Title is required');
    }

    if (!bookData.author || bookData.author.trim() === '') {
      errors.push('Author is required');
    }

    if (bookData.isbn && !/^(?:\d{10}|\d{13})$/.test(bookData.isbn.replace(/-/g, ''))) {
      errors.push('ISBN must be 10 or 13 digits');
    }

    if (bookData.publishedYear && (bookData.publishedYear < 1000 || bookData.publishedYear > new Date().getFullYear())) {
      errors.push('Published year must be valid');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Update book properties
  update(data) {
    if (data.title) this.title = data.title;
    if (data.author) this.author = data.author;
    if (data.isbn) this.isbn = data.isbn;
    if (data.publishedYear) this.publishedYear = data.publishedYear;
    if (data.genre) this.genre = data.genre;
    if (data.description) this.description = data.description;
    this.updatedAt = new Date();
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      author: this.author,
      isbn: this.isbn,
      publishedYear: this.publishedYear,
      genre: this.genre,
      description: this.description,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

export default Book;
