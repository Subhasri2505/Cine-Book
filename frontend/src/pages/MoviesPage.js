import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getMovies } from '../utils/api';
import MovieCard from '../components/MovieCard';

const MoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [genre, setGenre] = useState('');

  const genres = ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation'];

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params = {};
      if (status) params.status = status;
      if (genre) params.genre = genre;
      if (search) params.search = search;
      const { data } = await getMovies(params);
      setMovies(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMovies(); }, [status, genre]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMovies();
  };

  return (
    <div style={{ padding:'40px 5%' }}>
      <h1 style={{ fontSize:32, fontWeight:700, marginBottom:32 }}>
        {status === 'nowShowing' ? '▶ Now Showing' : status === 'upcoming' ? '⏰ Coming Soon' : '🎬 All Movies'}
      </h1>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:36, flexWrap:'wrap' }}>
        <form onSubmit={handleSearch} style={{ display:'flex', gap:8, flex:1, minWidth:240 }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search movies..."
            style={{ maxWidth:300 }} />
          <button type="submit" className="btn-primary" style={{ whiteSpace:'nowrap', padding:'12px 20px' }}>Search</button>
        </form>
        <select value={status} onChange={e => setStatus(e.target.value)} style={{ maxWidth:180 }}>
          <option value="">All Status</option>
          <option value="nowShowing">Now Showing</option>
          <option value="upcoming">Upcoming</option>
          <option value="ended">Ended</option>
        </select>
        <select value={genre} onChange={e => setGenre(e.target.value)} style={{ maxWidth:180 }}>
          <option value="">All Genres</option>
          {genres.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {loading ? <div className="spinner" /> : (
        <>
          <p style={{ color:'#b3b3b3', fontSize:14, marginBottom:24 }}>{movies.length} movie{movies.length !== 1 ? 's' : ''} found</p>
          {movies.length > 0 ? (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:20 }}>
              {movies.map(m => <MovieCard key={m._id} movie={m} />)}
            </div>
          ) : (
            <div style={{ textAlign:'center', padding:'80px 0', color:'#b3b3b3' }}>
              <div style={{ fontSize:48, marginBottom:16 }}>🎬</div>
              <p style={{ fontSize:18 }}>No movies found</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MoviesPage;
