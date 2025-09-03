const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const User = require('../models/User');
const Review = require('../models/Review');

// ✅ Dashboard: Get recommended books based on user preferences
router.get('/dashboard', async (req, res) => {
  const { email } = req.query;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    let recommendedBooks = [];

    if (user.preferences && user.preferences.length > 0) {
      recommendedBooks = await Book.find({
        genre: { $in: user.preferences }
      }).limit(10);
    } else {
      recommendedBooks = await Book.find().limit(10);
    }

    res.json(recommendedBooks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load dashboard' });
  }
});

// ✅ Get book details by ID
router.get('/book/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error loading book' });
  }
});

// ✅ Get all reviews for a book
router.get('/book/:id/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ book: req.params.id }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// ✅ Post a new review
router.post('/book/:id/review', async (req, res) => {
  const { content, rating = 0, username } = req.body;

  if (!username || !content) {
    return res.status(400).json({ message: 'Username and content are required.' });
  }

  try {
    const newReview = new Review({
      book: req.params.id,
      user: { username },
      content,
      rating
    });

    await newReview.save();
    res.status(201).json({ message: 'Review submitted', review: newReview });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to submit review' });
  }
});

// Search books
router.get('/search', async (req, res) => {
  const query = req.query.q?.trim();
  const email = req.query.email;

  if (!query) return res.status(400).json({ message: 'Query required' });

  try {
    const books = await Book.find({
      $or: [
        { title: { $regex: `^${query}$`, $options: 'i' } },
        { author: { $regex: `^${query}$`, $options: 'i' } },
        { genre: { $regex: `^${query}$`, $options: 'i' } }
      ]
    });

    // ✅ Update user preferences with new genres from result
    if (email && books.length > 0) {
      const user = await User.findOne({ email });
      if (user) {
        const currentPrefs = new Set(user.preferences || []);
        const matchedGenres = new Set();

        books.forEach(book => {
          book.genre.forEach(g => {
            if (!currentPrefs.has(g)) matchedGenres.add(g);
          });
        });

        if (matchedGenres.size > 0) {
          const updatedPrefs = [...new Set([...user.preferences, ...matchedGenres])];
          await User.findByIdAndUpdate(user._id, { preferences: updatedPrefs });
        }
      }
    }

    res.json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Search failed' });
  }
});

// ✅ Delete a review
router.delete('/review/:id', async (req, res) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Review not found' });
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
});

// ✅ Update a review
router.put('/review/:id', async (req, res) => {
  const { content, rating } = req.body;
  try {
    const updated = await Review.findByIdAndUpdate(req.params.id, { content, rating }, { new: true });
    res.json({ message: 'Review updated', review: updated });
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
});

module.exports = router;