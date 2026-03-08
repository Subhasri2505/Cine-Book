const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  genre: [String],
  duration: { type: Number, required: true }, // in minutes
  language: { type: String, default: 'English' },
  releaseDate: { type: Date, required: true },
  poster: { type: String, required: true },
  backdrop: { type: String },
  rating: { type: Number, default: 0, min: 0, max: 10 },
  cast: [{ name: String, character: String, photo: String }],
  director: String,
  status: { type: String, enum: ['upcoming', 'nowShowing', 'ended'], default: 'upcoming' },
  trailerUrl: String
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);
