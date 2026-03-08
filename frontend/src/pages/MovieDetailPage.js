import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMovie, getShowsByMovie } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const MovieDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);

  const dates = Array.from({length:7}, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getMovie(id);
        setMovie(data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
    setSelectedDate(dates[0]);
  }, [id]);

  useEffect(() => {
    if (selectedDate) {
      getShowsByMovie(id, selectedDate).then(r => setShows(r.data)).catch(console.error);
    }
  }, [id, selectedDate]);

  if (loading) return <div className="spinner" style={{ marginTop:80 }} />;
  if (!movie) return <div style={{ textAlign:'center', padding:80 }}>Movie not found</div>;

  return (
    <div>
      {/* Backdrop */}
      <div style={{
        background: `linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, #0a0a0a 100%), url(${movie.backdrop || movie.poster}) center/cover no-repeat`,
        minHeight:400, display:'flex', alignItems:'flex-end', padding:'0 5% 40px'
      }}>
        <div style={{ display:'flex', gap:32, alignItems:'flex-end', maxWidth:900 }}>
          <img src={movie.poster} alt={movie.title}
            style={{ width:180, borderRadius:12, boxShadow:'0 8px 32px rgba(0,0,0,0.8)', flexShrink:0 }}
            onError={e => { e.target.src = `https://via.placeholder.com/180x270/1a1a1a/E50914?text=${encodeURIComponent(movie.title)}`; }}
          />
          <div>
            <h1 style={{ fontSize:'clamp(24px,4vw,48px)', fontWeight:800, marginBottom:12 }}>{movie.title}</h1>
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:16 }}>
              <span style={{ color:'#f5c518', fontWeight:700, fontSize:16 }}>★ {movie.rating}</span>
              <span style={{ color:'#b3b3b3' }}>|</span>
              <span style={{ color:'#b3b3b3' }}>{movie.duration} min</span>
              <span style={{ color:'#b3b3b3' }}>|</span>
              <span style={{ color:'#b3b3b3' }}>{movie.language}</span>
            </div>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {movie.genre?.map(g => <span key={g} style={{ background:'rgba(229,9,20,0.2)', color:'#E50914', padding:'4px 12px', borderRadius:20, fontSize:12, fontWeight:600 }}>{g}</span>)}
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding:'32px 5%', maxWidth:900 }}>
        {movie.director && <p style={{ color:'#b3b3b3', marginBottom:16 }}>Directed by <strong style={{ color:'white' }}>{movie.director}</strong></p>}
        <p style={{ color:'#b3b3b3', lineHeight:1.8, marginBottom:40, fontSize:15 }}>{movie.description}</p>

        {/* Book Tickets */}
        {movie.status === 'nowShowing' && (
          <div>
            <h2 style={{ fontSize:22, fontWeight:700, marginBottom:20 }}>🎟️ Book Tickets</h2>

            {/* Date Selector */}
            <div style={{ display:'flex', gap:10, marginBottom:28, overflowX:'auto', paddingBottom:8 }}>
              {dates.map(d => {
                const dt = new Date(d);
                const isSelected = selectedDate === d;
                return (
                  <button key={d} onClick={() => setSelectedDate(d)} style={{
                    flexShrink:0, background: isSelected ? '#E50914' : '#1f1f1f',
                    border: isSelected ? '2px solid #E50914' : '2px solid #2a2a2a',
                    borderRadius:10, padding:'12px 18px', color:'white', textAlign:'center',
                    minWidth:72, transition:'all 0.2s'
                  }}>
                    <div style={{ fontSize:11, color: isSelected ? 'rgba(255,255,255,0.8)' : '#b3b3b3', marginBottom:2 }}>
                      {dt.toLocaleDateString('en', { weekday:'short' })}
                    </div>
                    <div style={{ fontSize:18, fontWeight:700 }}>{dt.getDate()}</div>
                    <div style={{ fontSize:11, color: isSelected ? 'rgba(255,255,255,0.8)' : '#b3b3b3' }}>
                      {dt.toLocaleDateString('en', { month:'short' })}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Shows */}
            {shows.length > 0 ? (
              <div>
                <h3 style={{ color:'#b3b3b3', fontSize:14, marginBottom:16, fontWeight:500 }}>AVAILABLE SHOWS</h3>
                <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
                  {shows.map(show => (
                    <button key={show._id} onClick={() => {
                      if (!user) { navigate('/login'); return; }
                      navigate(`/shows/${show._id}/book`);
                    }} style={{
                      background:'#141414', border:'2px solid #2a2a2a',
                      borderRadius:10, padding:'14px 24px', color:'white',
                      transition:'all 0.2s', textAlign:'left'
                    }}
                      onMouseEnter={e => e.currentTarget.style.borderColor='#E50914'}
                      onMouseLeave={e => e.currentTarget.style.borderColor='#2a2a2a'}
                    >
                      <div style={{ fontSize:18, fontWeight:700, marginBottom:4 }}>{show.time}</div>
                      <div style={{ fontSize:12, color:'#b3b3b3', marginBottom:4 }}>{show.theater} • {show.screen}</div>
                      <div style={{ fontSize:12, color: show.availableSeats > 10 ? '#46d369' : '#E50914', fontWeight:600 }}>
                        {show.availableSeats} seats left
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ background:'#141414', borderRadius:10, padding:32, textAlign:'center', color:'#b3b3b3' }}>
                No shows available for this date
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetailPage;
