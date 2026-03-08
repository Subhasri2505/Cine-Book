import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBooking } from '../utils/api';

const BookingConfirmPage = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTicket, setShowTicket] = useState(false);

  useEffect(() => {
    getBooking(id).then(r => setBooking(r.data)).catch(console.error).finally(() => setLoading(false));
    // Trigger animation
    setTimeout(() => setShowTicket(true), 100);
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div className="spinner" />
      <p style={{ color: '#555', marginTop: 16 }}>Loading your booking...</p>
    </div>
  );

  if (!booking) return <div style={{ textAlign: 'center', padding: 80, color: '#b3b3b3' }}>Booking not found</div>;

  const paymentMethodIcon = '💳';

  return (
    <div style={{ padding: '40px 20px 80px', maxWidth: 600, margin: '0 auto' }}>
      {/* Success Animation */}
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'rgba(70,211,105,0.15)', border: '2px solid #46d369',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 36, margin: '0 auto 16px',
          animation: showTicket ? 'popIn 0.5s ease' : 'none'
        }}>
          ✓
        </div>
        <style>{`
          @keyframes popIn { 0%{transform:scale(0);opacity:0} 70%{transform:scale(1.15)} 100%{transform:scale(1);opacity:1} }
          @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
          .ticket { animation: slideUp 0.5s ease 0.2s both; }
          @media print {
            .no-print { display: none !important; }
            body { background: white !important; color: black !important; }
          }
        `}</style>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#46d369', marginBottom: 6 }}>Payment Successful!</h1>
        <p style={{ color: '#888', fontSize: 15 }}>Your tickets are confirmed. Enjoy the show! 🍿</p>
      </div>

      {/* Ticket */}
      <div className="ticket" style={{
        background: '#141414', borderRadius: 16, overflow: 'hidden',
        border: '1px solid #2a2a2a', boxShadow: '0 8px 40px rgba(0,0,0,0.5)'
      }}>
        {/* Movie header */}
        <div style={{
          background: 'linear-gradient(135deg, #1a0a0a, #2a1010)',
          padding: 24, display: 'flex', gap: 16, alignItems: 'flex-start',
          borderBottom: '1px solid #2a2a2a'
        }}>
          <img src={booking.movie?.poster} alt={booking.movie?.title}
            style={{ width: 80, borderRadius: 10, boxShadow: '0 4px 16px rgba(0,0,0,0.5)', flexShrink: 0 }}
            onError={e => e.target.style.display = 'none'} />
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>{booking.movie?.title}</h2>
            <p style={{ color: '#888', fontSize: 13, marginBottom: 3 }}>
              📅 {new Date(booking.show?.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <p style={{ color: '#888', fontSize: 13, marginBottom: 3 }}>🕐 {booking.show?.time}</p>
            <p style={{ color: '#888', fontSize: 13 }}>🎭 {booking.show?.theater} · {booking.show?.screen}</p>
          </div>
          <div style={{ background: 'rgba(70,211,105,0.15)', border: '1px solid rgba(70,211,105,0.3)', borderRadius: 20, padding: '4px 12px' }}>
            <span style={{ color: '#46d369', fontSize: 11, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>Confirmed</span>
          </div>
        </div>

        {/* Tear line */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 -1px' }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#0a0a0a', flexShrink: 0, marginLeft: -10 }} />
          <div style={{ flex: 1, borderTop: '2px dashed #2a2a2a', margin: '0 8px' }} />
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#0a0a0a', flexShrink: 0, marginRight: -10 }} />
        </div>

        {/* Seat & booking info */}
        <div style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div>
              <p style={{ fontSize: 11, color: '#555', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>Seats</p>
              <p style={{ fontSize: 18, fontWeight: 800, color: 'white' }}>
                {booking.seats?.map(s => typeof s === 'string' ? s : `${s.row}${s.number}`).join(', ')}
              </p>
              <p style={{ fontSize: 12, color: '#666', marginTop: 3 }}>{booking.seats?.length} ticket{booking.seats?.length > 1 ? 's' : ''}</p>
            </div>
            <div>
              <p style={{ fontSize: 11, color: '#555', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>Booking ID</p>
              <p style={{ fontSize: 14, fontWeight: 700, fontFamily: 'monospace', color: '#f5c518', letterSpacing: 1 }}>{booking.bookingId}</p>
            </div>
          </div>

          {/* Seat type breakdown */}
          <div style={{ background: '#1a1a1a', borderRadius: 10, padding: 16, marginBottom: 20 }}>
            <p style={{ fontSize: 11, color: '#555', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Seat Details</p>
            {booking.seats?.reduce((acc, s) => {
              const key = s.type;
              acc[key] = acc[key] || { count: 0, price: s.price };
              acc[key].count++;
              return acc;
            }, {}) && Object.entries(
              booking.seats?.reduce((acc, s) => {
                const key = s.type;
                acc[key] = acc[key] || { count: 0, price: s.price };
                acc[key].count++;
                return acc;
              }, {})
            ).map(([type, { count, price }]) => (
              <div key={type} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 0', borderBottom: '1px solid #222' }}>
                <span style={{ color: '#b3b3b3', textTransform: 'capitalize' }}>{type} × {count}</span>
                <span>₹{(price * count).toLocaleString('en-IN')}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 800, marginTop: 10 }}>
              <span>Total Paid</span>
              <span style={{ color: '#46d369' }}>₹{booking.totalAmount?.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Payment info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: 'rgba(70,211,105,0.06)', border: '1px solid rgba(70,211,105,0.15)', borderRadius: 10, marginBottom: 20 }}>
            <span style={{ fontSize: 20 }}>{paymentMethodIcon}</span>
            <div>
              <p style={{ fontSize: 12, color: '#46d369', fontWeight: 700 }}>Payment Successful</p>
              <p style={{ fontSize: 11, color: '#555' }}>Transaction ID: TXN{Date.now().toString().slice(-10)}</p>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: '#46d369', fontWeight: 700 }}>✓ Paid</span>
          </div>

          {/* QR placeholder */}
          <div style={{ textAlign: 'center', padding: '16px 0', borderTop: '1px solid #1f1f1f' }}>
            <div style={{
              width: 100, height: 100, margin: '0 auto 10px',
              background: 'repeating-linear-gradient(0deg, #2a2a2a 0px, #2a2a2a 3px, #1a1a1a 3px, #1a1a1a 6px), repeating-linear-gradient(90deg, #2a2a2a 0px, #2a2a2a 3px, #1a1a1a 3px, #1a1a1a 6px)',
              borderRadius: 8, border: '4px solid #2a2a2a',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28
            }}>
              📱
            </div>
            <p style={{ color: '#555', fontSize: 11 }}>Show this QR at the cinema entrance</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, marginTop: 20 }} className="no-print">
        <button onClick={() => window.print()} style={{
          flex: 1, background: 'transparent', border: '1px solid #3a3a3a', color: '#b3b3b3',
          padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer'
        }}>
          🖨️ Print Ticket
        </button>
        <Link to="/my-bookings" style={{ flex: 1 }}>
          <button style={{ width: '100%', background: 'transparent', border: '1px solid #3a3a3a', color: '#b3b3b3', padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            My Bookings
          </button>
        </Link>
        <Link to="/movies" style={{ flex: 1 }}>
          <button style={{ width: '100%', background: '#E50914', border: 'none', color: 'white', padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            Book More 🎬
          </button>
        </Link>
      </div>

      <p style={{ textAlign: 'center', color: '#444', fontSize: 12, marginTop: 20 }}>
        A confirmation has been sent to your registered email address
      </p>
    </div>
  );
};

export default BookingConfirmPage;
