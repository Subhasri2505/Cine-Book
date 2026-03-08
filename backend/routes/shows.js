const express = require('express');
const Show = require('../models/Show');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

// Generate seats helper
const generateSeats = () => {
  const seats = [];
  const rows = ['A','B','C','D','E','F','G','H'];
  rows.forEach((row, ri) => {
    for (let n = 1; n <= 10; n++) {
      let type = 'regular', price = 180;
      if (ri >= 6) { type = 'vip'; price = 400; }
      else if (ri >= 4) { type = 'premium'; price = 280; }
      seats.push({ row, number: n, type, price, isBooked: false });
    }
  });
  return seats;
};

// Get shows by movie
router.get('/movie/:movieId', async (req, res) => {
  try {
    const { date } = req.query;
    let query = { movie: req.params.movieId };
    if (date) {
      const start = new Date(date); start.setHours(0,0,0,0);
      const end = new Date(date); end.setHours(23,59,59,999);
      query.date = { $gte: start, $lte: end };
    }
    const shows = await Show.find(query).populate('movie', 'title poster duration');
    res.json(shows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single show with seats
router.get('/:id', async (req, res) => {
  try {
    const show = await Show.findById(req.params.id).populate('movie');
    if (!show) return res.status(404).json({ message: 'Show not found' });
    res.json(show);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create show (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const seats = generateSeats();
    const show = await Show.create({ ...req.body, seats, totalSeats: seats.length, availableSeats: seats.length });
    res.status(201).json(show);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
