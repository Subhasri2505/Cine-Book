import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './BookingConfirmation.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/bookings/${bookingId}`).then(({ data }) => {
      setBooking(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <div className="loading page">Loading...</div>;
  if (!booking) return <div className="loading page">Booking not found</div>;

  return (
    <div className="page">
      <div className="container">
        <div className="confirmation-card">
          <div className="confirm-icon">✅</div>
          <h1>BOOKING CONFIRMED!</h1>
          <p className="booking-id-label">Booking ID: <strong>{booking.bookingId}</strong></p>

          <div className="ticket">
            <div className="ticket-movie">
              <img src={booking.movie?.posterUrl} alt={booking.movie?.title}
                onError={e => { e.target.src = 'https://via.placeholder.com/80x120/1e1e1e/999'; }} />
              <div>
                <h2>{booking.movie?.title}</h2>
                <p>{booking.show?.theater}</p>
                <p>{booking.show?.time} • {new Date(booking.show?.date).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <p>Screen {booking.show?.screen}</p>
              </div>
            </div>
            <div className="ticket-divider"></div>
            <div className="ticket-details">
              <div className="detail-row"><span>Seats</span><strong>{booking.seats?.join(', ')}</strong></div>
              <div className="detail-row"><span>Tickets</span><strong>{booking.seats?.length}</strong></div>
              <div className="detail-row"><span>Price/ticket</span><strong>₹{booking.show?.ticketPrice}</strong></div>
              <div className="detail-row total"><span>Total Paid</span><strong>₹{booking.totalAmount}</strong></div>
              <div className="detail-row"><span>Status</span>
                <strong className={`status ${booking.bookingStatus}`}>{booking.bookingStatus?.toUpperCase()}</strong>
              </div>
            </div>
          </div>

          <div className="confirm-actions">
            <Link to="/my-bookings" className="btn btn-secondary">View All Bookings</Link>
            <Link to="/" className="btn btn-primary">Book More</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
