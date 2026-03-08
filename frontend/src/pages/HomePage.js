import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMovies } from '../utils/api';
import MovieCard from '../components/MovieCard';

const HomePage = () => {
  const [nowShowing, setNowShowing] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const [ns, up] = await Promise.all([
          getMovies({ status: 'nowShowing' }),
          getMovies({ status: 'upcoming' })
        ]);
        setNowShowing(ns.data);
        setUpcoming(up.data);
      } catch (e) {
        console.error(e);
      } finally { setLoading(false); }
    };
    fetchMovies();
  }, []);

  return (
    <div>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a0a0a 50%, #0a0a0a 100%)',
        padding: '80px 5%', textAlign: 'center', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(229,9,20,0.08) 0%, transparent 70%)'
        }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <h1 style={{ fontFamily:"'Bebas Neue'", fontSize:'clamp(48px,8vw,96px)', letterSpacing:4, lineHeight:1, marginBottom:16 }}>
            BOOK YOUR <span style={{ color:'#E50914' }}>CINEMATIC</span> EXPERIENCE
          </h1>
          <p style={{ color:'#b3b3b3', fontSize:18, maxWidth:500, margin:'0 auto 32px', lineHeight:1.6 }}>
            Discover the latest blockbusters and reserve your perfect seats
          </p>
          <Link to="/movies">
            <button className="btn-primary" style={{ fontSize:16, padding:'14px 40px', borderRadius:30 }}>
              Browse Movies
            </button>
          </Link>
        </div>
      </div>

      {/* Now Showing */}
      <div style={{ padding:'48px 5%' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
          <h2 style={{ fontSize:24, fontWeight:700 }}>
            <span style={{ color:'#E50914' }}>▶</span> Now Showing
          </h2>
          <Link to="/movies?status=nowShowing" style={{ color:'#E50914', fontSize:14, fontWeight:500 }}>View All →</Link>
        </div>
        {loading ? <div className="spinner" /> : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:20 }}>
            {nowShowing.slice(0,6).map(m => <MovieCard key={m._id} movie={m} />)}
            {nowShowing.length === 0 && <p style={{ color:'#b3b3b3' }}>No movies currently showing</p>}
          </div>
        )}
      </div>

      {/* Coming Soon */}
      {upcoming.length > 0 && (
        <div style={{ padding:'0 5% 48px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
            <h2 style={{ fontSize:24, fontWeight:700 }}>
              <span style={{ color:'#f5c518' }}>⏰</span> Coming Soon
            </h2>
            <Link to="/movies?status=upcoming" style={{ color:'#E50914', fontSize:14, fontWeight:500 }}>View All →</Link>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:20 }}>
            {upcoming.slice(0,6).map(m => <MovieCard key={m._id} movie={m} />)}
          </div>
        </div>
      )}

      {/* Features */}
      <div style={{ padding:'48px 5%', background:'#0d0d0d', borderTop:'1px solid #1a1a1a' }}>
        <h2 style={{ textAlign:'center', fontSize:24, fontWeight:700, marginBottom:40 }}>Why Choose CineBook?</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:28 }}>
          {[
            { icon:'🎬', title:'Latest Movies', desc:'Always up-to-date with the newest releases' },
            { icon:'💺', title:'Choose Your Seat', desc:'Interactive seat map for the best experience' },
            { icon:'⚡', title:'Instant Booking', desc:'Confirm tickets in under 60 seconds' },
            { icon:'🎟️', title:'E-Tickets', desc:'Paperless tickets right on your phone' }
          ].map(f => (
            <div key={f.title} style={{ textAlign:'center', padding:28, background:'#141414', borderRadius:12, border:'1px solid #1f1f1f' }}>
              <div style={{ fontSize:40, marginBottom:16 }}>{f.icon}</div>
              <h3 style={{ fontSize:17, fontWeight:600, marginBottom:8 }}>{f.title}</h3>
              <p style={{ color:'#b3b3b3', fontSize:14, lineHeight:1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
