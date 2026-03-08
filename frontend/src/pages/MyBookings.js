import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings, cancelBooking } from '../utils/api';
import toast from 'react-hot-toast';
import './MyBookings.css';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const { data } = await getMyBookings();
      setBookings(data);
    } catch (err) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await cancelBooking(id);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  if (loading) return <div className="loading page">Loading bookings...</div>;

  return (
    <div className="page">
      <div className="container">
        <h1>MY BOOKINGS</h1>
        {bookings.length === 0 ? (
          <div className="empty-bookings">
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎟️</div>
            <h3>No bookings yet</h3>
            <p>Book your first movie now!</p>
            <Link to="/" className="btn btn-primary" style={{ marginTop: '16px' }}>Browse Movies</Link>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map(booking => (
              <div key={booking._id} className={`booking-card ${booking.bookingStatus === 'cancelled' ? 'cancelled' : ''}`}>
                <img src={booking.movie?.posterUrl} alt={booking.movie?.title}
                  onError={e => { e.target.src = 'https://via.placeholder.com/80x120/1e1e1e/999'; }} />
                <div className="booking-info">
                  <h3>{booking.movie?.title}</h3>
                  <p>📍 {booking.show?.theater} • Screen {booking.show?.screen}</p>
                  <p>📅 {new Date(booking.show?.date).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })} • {booking.show?.time}</p>
                  <p>🪑 Seats: <strong>{booking.seats?.join(', ')}</strong></p>
                  <p>🎟️ Booking ID: <code>{booking.bookingId}</code></p>
                </div>
                <div className="booking-right">
                  <div className="booking-amount">₹{booking.totalAmount}</div>
                  <span className={`booking-status ${booking.bookingStatus}`}>
                    {booking.bookingStatus}
                  </span>
                  {booking.bookingStatus === 'confirmed' && (
                    <button className="btn btn-secondary cancel-btn" onClick={() => handleCancel(booking._id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
