# API Usage Examples

This document provides practical examples for testing the Books API.

## Prerequisites

Make sure the server is running:
```bash
npm run dev
```

## Using cURL

### 1. Get All Books
```bash
curl http://localhost:3000/api/books
```

### 2. Get Book by ID
```bash
curl http://localhost:3000/api/books/1
```

### 3. Create a New Book
```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Pride and Prejudice",
    "author": "Jane Austen",
    "isbn": "9780141439518",
    "publishedYear": 1813,
    "genre": "Romance",
    "description": "A romantic novel of manners"
  }'
```

### 4. Update a Book
```bash
curl -X PUT http://localhost:3000/api/books/1 \
  -H "Content-Type: application/json" \
  -d '{
    "description": "An updated description of the book"
  }'
```

### 5. Delete a Book
```bash
curl -X DELETE http://localhost:3000/api/books/1
```

### 6. Search Books by Title
```bash
curl "http://localhost:3000/api/books?search=gatsby"
```

### 7. Filter by Author
```bash
curl "http://localhost:3000/api/books?author=Orwell"
```

### 8. Filter by Genre
```bash
curl "http://localhost:3000/api/books?genre=Fiction"
```

### 9. Health Check
```bash
curl http://localhost:3000/health
```

## Using JavaScript (fetch)

### Get All Books
```javascript
fetch('http://localhost:3000/api/books')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));
```

### Create a Book
```javascript
fetch('http://localhost:3000/api/books', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    isbn: '9780547928227',
    publishedYear: 1937,
    genre: 'Fantasy',
    description: 'A fantasy adventure novel'
  })
})
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));
```

### Update a Book
```javascript
fetch('http://localhost:3000/api/books/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    description: 'Updated description'
  })
})
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));
```

### Delete a Book
```javascript
fetch('http://localhost:3000/api/books/1', {
  method: 'DELETE'
})
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));
```

## Expected Responses

### Success - Get All Books
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": 1,
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "isbn": "9780743273565",
      "publishedYear": 1925,
      "genre": "Fiction",
      "description": "A classic American novel set in the Jazz Age",
      "createdAt": "2024-11-03T20:00:00.000Z",
      "updatedAt": "2024-11-03T20:00:00.000Z"
    }
  ]
}
```

### Success - Create Book
```json
{
  "success": true,
  "message": "Book created successfully",
  "data": {
    "id": 4,
    "title": "Pride and Prejudice",
    "author": "Jane Austen",
    "isbn": "9780141439518",
    "publishedYear": 1813,
    "genre": "Romance",
    "description": "A romantic novel of manners",
    "createdAt": "2024-11-03T20:00:00.000Z",
    "updatedAt": "2024-11-03T20:00:00.000Z"
  }
}
```

### Error - Validation Failed
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Title is required",
    "Author is required"
  ]
}
```

### Error - Book Not Found
```json
{
  "success": false,
  "message": "Book not found with id: 999"
}
```

## Testing Workflow

1. **Get all books** to see the initial data
2. **Create a new book** and note the returned ID
3. **Get the book by ID** to verify creation
4. **Update the book** with new information
5. **Search/filter** to test query functionality
6. **Delete the book** to test removal
7. **Try to get the deleted book** to verify 404 response
