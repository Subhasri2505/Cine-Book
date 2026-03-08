import React from 'react';
import { Link } from 'react-router-dom';

const MovieCard = ({ movie }) => {
  const statusColor = movie.status === 'nowShowing' ? '#46d369' : movie.status === 'upcoming' ? '#f5c518' : '#b3b3b3';

  return (
    <Link to={`/movies/${movie._id}`}>
      <div style={{
        background:'#141414', borderRadius:12, overflow:'hidden',
        transition:'transform 0.3s, box-shadow 0.3s', cursor:'pointer'
      }}
        onMouseEnter={e => { e.currentTarget.style.transform='translateY(-8px)'; e.currentTarget.style.boxShadow='0 20px 40px rgba(0,0,0,0.6)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='none'; }}
      >
        <div style={{ position:'relative', paddingBottom:'150%', overflow:'hidden' }}>
          <img src={movie.poster} alt={movie.title}
            style={{ position:'absolute', top:0, left:0, width:'100%', height:'100%', objectFit:'cover' }}
            onError={e => { e.target.src = `https://via.placeholder.com/300x450/1a1a1a/E50914?text=${encodeURIComponent(movie.title)}`; }}
          />
          <div style={{
            position:'absolute', top:10, right:10,
            background:'rgba(0,0,0,0.8)', borderRadius:6, padding:'4px 10px',
            display:'flex', alignItems:'center', gap:4
          }}>
            <span style={{ color:'#f5c518', fontSize:12 }}>★</span>
            <span style={{ color:'white', fontSize:12, fontWeight:600 }}>{movie.rating || 'N/A'}</span>
          </div>
        </div>
        <div style={{ padding:'14px 16px' }}>
          <h3 style={{ fontSize:15, fontWeight:700, marginBottom:6, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
            {movie.title}
          </h3>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
            {movie.genre?.slice(0,2).map(g => (
              <span key={g} style={{ fontSize:11, background:'#2a2a2a', padding:'3px 8px', borderRadius:4, color:'#b3b3b3' }}>{g}</span>
            ))}
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontSize:11, color:statusColor, fontWeight:600, textTransform:'uppercase', letterSpacing:0.5 }}>
              {movie.status === 'nowShowing' ? '▶ Now Showing' : movie.status === 'upcoming' ? '⏰ Upcoming' : 'Ended'}
            </span>
            <span style={{ fontSize:11, color:'#b3b3b3' }}>{movie.duration}m</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
