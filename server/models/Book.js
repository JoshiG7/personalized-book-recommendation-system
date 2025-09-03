const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: String,
  genre: [String],
  description: String,
  averageRating: Number,
  reviews: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      content: String,
      rating: Number,
      createdAt: { type: Date, default: Date.now }
    }
  ],
  releaseDate: Date,
  trending: Boolean,
  coverImage: String,
  buyLink: String // ✅ New field for external purchase link
});

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;