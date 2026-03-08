import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getShow, createBooking } from '../utils/api';
import toast from 'react-hot-toast';
import './SeatSelection.css';

const ROWS = ['A','B','C','D','E','F','G','H','I','J'];
const COLS = 10;

const SeatSelection = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    getShow(showId).then(({ data }) => {
      setShow(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [showId]);

  const toggleSeat = (seatId) => {
    if (show.bookedSeats.includes(seatId)) return;
    setSelectedSeats(prev =>
      prev.includes(seatId) ? prev.filter(s => s !== seatId) : [...prev, seatId]
    );
  };

  const getSeatStatus = (seatId) => {
    if (show.bookedSeats.includes(seatId)) return 'booked';
    if (selectedSeats.includes(seatId)) return 'selected';
    return 'available';
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) return toast.error('Please select at least one seat');
    setBooking(true);
    try {
      const { data } = await createBooking({ showId, seats: selectedSeats });
      toast.success('Booking confirmed! 🎉');
      navigate(`/booking/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="loading page">Loading seats...</div>;
  if (!show) return <div className="loading page">Show not found</div>;

  return (
    <div className="page">
      <div className="container">
        <div className="show-header">
          <div>
            <h1>{show.movie?.title}</h1>
            <p className="show-meta">{show.theater} • Screen {show.screen} • {show.time} • {new Date(show.date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>

        {/* Screen */}
        <div className="screen-container">
          <div className="screen">SCREEN</div>
        </div>

        {/* Seat Grid */}
        <div className="seat-grid">
          {ROWS.map(row => (
            <div key={row} className="seat-row">
              <span className="row-label">{row}</span>
              <div className="seats">
                {Array.from({ length: COLS }, (_, i) => {
                  const seatId = `${row}${i + 1}`;
                  const status = getSeatStatus(seatId);
                  return (
                    <button key={seatId} className={`seat ${status}`}
                      onClick={() => toggleSeat(seatId)} title={seatId}>
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <span className="row-label">{row}</span>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="seat-legend">
          <div className="legend-item"><div className="seat-sample available"></div> Available</div>
          <div className="legend-item"><div className="seat-sample selected"></div> Selected</div>
          <div className="legend-item"><div className="seat-sample booked"></div> Booked</div>
        </div>

        {/* Booking Summary */}
        {selectedSeats.length > 0 && (
          <div className="booking-summary">
            <div className="summary-info">
              <div>
                <div className="summary-seats">{selectedSeats.sort().join(', ')}</div>
                <div className="summary-count">{selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''} selected</div>
              </div>
              <div className="summary-price">₹{selectedSeats.length * show.ticketPrice}</div>
            </div>
            <button className="btn btn-primary btn-book" onClick={handleBooking} disabled={booking}>
              {booking ? 'Booking...' : `Confirm Booking • ₹${selectedSeats.length * show.ticketPrice}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeatSelection;
