const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Book = require('../models/Book');

// Multer setup for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'public', 'uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Admin check AFTER multer parses the form
const isAdmin = (req, res, next) => {
  const email = req.body?.email || req.query?.email;
  if (email === 'joshy.gaurav007@gmail.com') {
    return next();
  }
  return res.status(403).json({ message: 'Access Denied: Admins Only' });
};

// PUBLIC: Get all books
router.get('/books', async (req, res) => {
  try {
    const books = await Book.find().sort({ releaseDate: -1 });
    res.json(books);
  } catch {
    res.status(500).json({ message: 'Failed to load books' });
  }
});

// POST: Add new book
router.post('/books', upload.single('image'), isAdmin, async (req, res) => {
  try {
    const {
      title,
      author,
      genre,
      description,
      averageRating,
      releaseDate,
      trending,
      buyLink // receive buyLink
    } = req.body;

    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const newBook = new Book({
      title,
      author,
      genre: genre.split(',').map(g => g.trim()),
      description,
      averageRating,
      releaseDate,
      trending,
      coverImage: image,
      buyLink // save buyLink
    });

    await newBook.save();
    res.status(201).json({ message: 'Book added successfully', book: newBook });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to add book' });
  }
});

// DELETE: Delete book and image
router.delete('/books/:id', async (req, res) => {
  const email = req.body?.email || req.query?.email;
  if (email !== 'joshy.gaurav007@gmail.com') {
    return res.status(403).json({ message: 'Access Denied: Admins Only' });
  }

  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // Delete image file if exists
    if (book.coverImage) {
      const imagePath = path.join(__dirname, '..', 'public', book.coverImage);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ message: 'Failed to delete book' });
  }
});

// GET: Single book by ID
router.get('/books/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    res.json(book);
  } catch (err) {
    res.status(404).json({ message: 'Book not found' });
  }
});

// PUT: Update book with optional new image and delete old image if replaced
router.put('/books/:id', upload.single('image'), isAdmin, async (req, res) => {
  try {
    const {
      title,
      author,
      genre,
      description,
      averageRating,
      releaseDate,
      trending,
      buyLink
    } = req.body;

    // Find current book
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // If a new image uploaded, delete old one
    if (req.file && book.coverImage) {
      const oldImagePath = path.join(__dirname, '..', 'public', book.coverImage);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    // Prepare update data
    const update = {
      title,
      author,
      genre: genre.split(',').map(g => g.trim()),
      description,
      averageRating,
      releaseDate,
      trending,
      buyLink
    };

    if (req.file) {
      update.coverImage = `/uploads/${req.file.filename}`;
    }

    const updated = await Book.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(updated);
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ message: 'Update failed' });
  }
});

module.exports = router;