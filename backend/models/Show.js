const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  row: String,
  number: Number,
  type: { type: String, enum: ['regular', 'premium', 'vip'], default: 'regular' },
  isBooked: { type: Boolean, default: false },
  price: { type: Number, required: true }
});

const showSchema = new mongoose.Schema({
  movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
  theater: { type: String, required: true },
  screen: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  seats: [seatSchema],
  totalSeats: { type: Number, default: 80 },
  availableSeats: { type: Number, default: 80 }
}, { timestamps: true });

module.exports = mongoose.model('Show', showSchema);
