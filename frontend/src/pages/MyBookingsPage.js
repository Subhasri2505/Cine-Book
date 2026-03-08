import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings, cancelBooking } from '../utils/api';
import { toast } from 'react-toastify';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = () => {
    getMyBookings().then(r => setBookings(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await cancelBooking(id);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop:80 }} />;

  return (
    <div style={{ padding:'40px 5%', maxWidth:800, margin:'0 auto' }}>
      <h1 style={{ fontSize:28, fontWeight:700, marginBottom:32 }}>My Bookings</h1>

      {bookings.length === 0 ? (
        <div style={{ textAlign:'center', padding:'80px 0' }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🎟️</div>
          <p style={{ color:'#b3b3b3', fontSize:18, marginBottom:24 }}>No bookings yet</p>
          <Link to="/movies"><button className="btn-primary">Browse Movies</button></Link>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {bookings.map(b => (
            <div key={b._id} style={{
              background:'#141414', borderRadius:12, padding:20,
              border:`1px solid ${b.status === 'cancelled' ? '#3a2a2a' : '#1f1f1f'}`,
              opacity: b.status === 'cancelled' ? 0.7 : 1
            }}>
              <div style={{ display:'flex', gap:16, alignItems:'flex-start' }}>
                <img src={b.movie?.poster} alt={b.movie?.title}
                  style={{ width:64, borderRadius:6, flexShrink:0 }}
                  onError={e => e.target.style.display='none'} />
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                    <h3 style={{ fontSize:17, fontWeight:700 }}>{b.movie?.title}</h3>
                    <span className={`badge ${b.status === 'confirmed' ? 'badge-green' : 'badge-red'}`}>
                      {b.status}
                    </span>
                  </div>
                  <p style={{ color:'#b3b3b3', fontSize:13, marginBottom:4 }}>
                    📅 {new Date(b.show?.date).toLocaleDateString('en', { weekday:'short', year:'numeric', month:'short', day:'numeric' })}
                    {' '} at {b.show?.time}
                  </p>
                  <p style={{ color:'#b3b3b3', fontSize:13, marginBottom:4 }}>
                    🏛️ {b.show?.theater} • {b.show?.screen}
                  </p>
                  <p style={{ color:'#b3b3b3', fontSize:13, marginBottom:12 }}>
                    💺 {b.seats?.map(s => `${s.row}${s.number}`).join(', ')} ({b.seats?.length} seat{b.seats?.length !== 1 ? 's' : ''})
                  </p>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div>
                      <span style={{ color:'#b3b3b3', fontSize:12 }}>Booking ID: </span>
                      <span style={{ fontSize:12, fontFamily:'monospace', color:'#f5c518' }}>{b.bookingId}</span>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                      <span style={{ fontSize:18, fontWeight:800 }}>₹{b.totalAmount}</span>
                      {b.status === 'confirmed' && (
                        <button onClick={() => handleCancel(b._id)}
                          style={{ background:'transparent', border:'1px solid #E50914', color:'#E50914',
                            padding:'6px 14px', borderRadius:6, fontSize:12, fontWeight:600 }}>
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
