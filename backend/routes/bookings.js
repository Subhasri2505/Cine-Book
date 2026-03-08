const express = require('express');
const Booking = require('../models/Booking');
const Show = require('../models/Show');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

// Create booking (called after payment success)
router.post('/', protect, async (req, res) => {
  try {
    const { showId, selectedSeats, paymentMethod = 'card' } = req.body;
    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ message: 'Show not found' });

    // Check seat availability
    for (const sel of selectedSeats) {
      const seat = show.seats.find(s => s.row === sel.row && s.number === sel.number);
      if (!seat || seat.isBooked) {
        return res.status(400).json({ message: `Seat ${sel.row}${sel.number} is already booked` });
      }
    }

    // Mark seats as booked
    for (const sel of selectedSeats) {
      const seat = show.seats.find(s => s.row === sel.row && s.number === sel.number);
      seat.isBooked = true;
    }
    show.availableSeats -= selectedSeats.length;
    await show.save();

    const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const convFee = Math.round(subtotal * 0.02);
    const gst = Math.round(subtotal * 0.18);
    const totalAmount = subtotal + convFee + gst;

    const paymentId = 'PAY' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();

    const booking = await Booking.create({
      user: req.user._id,
      show: showId,
      movie: show.movie,
      seats: selectedSeats,
      totalAmount,
      paymentStatus: 'completed',
      paymentMethod,
      paymentId,
    });

    await User.findByIdAndUpdate(req.user._id, { $push: { bookings: booking._id } });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('show')
      .populate('movie');

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user bookings
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie', 'title poster')
      .populate('show', 'date time theater screen')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single booking
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('movie')
      .populate('show')
      .populate('user', 'name email');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Cancel booking
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    await booking.save();

    // Free up the seats
    const show = await Show.findById(booking.show);
    if (show) {
      for (const seat of booking.seats) {
        const s = show.seats.find(s => s.row === seat.row && s.number === seat.number);
        if (s) s.isBooked = false;
      }
      show.availableSeats += booking.seats.length;
      await show.save();
    }

    res.json({ message: 'Booking cancelled and refund initiated', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
