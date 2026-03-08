import React, { useState, useEffect } from 'react';
import { getMovies, seedMovies, seedShows } from '../utils/api';
import MovieCard from '../components/MovieCard';
import toast from 'react-hot-toast';
import './Home.css';

const GENRES = ['All', 'Action', 'Drama', 'Sci-Fi', 'Adventure', 'Thriller', 'Comedy', 'Crime'];

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const [seeding, setSeeding] = useState(false);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (genre !== 'All') params.genre = genre;
      const { data } = await getMovies(params);
      setMovies(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMovies(); }, [search, genre]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedMovies();
      await seedShows();
      toast.success('Sample movies & shows loaded!');
      fetchMovies();
    } catch (err) {
      toast.error('Seeding failed');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="page">
      {/* Hero */}
      <div className="hero">
        <div className="hero-content container">
          <h1>YOUR SEAT AWAITS</h1>
          <p>Book movie tickets for the best cinemas in your city</p>
          <div className="hero-search">
            <input
              type="text" placeholder="🔍  Search movies..."
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="container">
        {/* Genre Filter */}
        <div className="genre-filter">
          {GENRES.map(g => (
            <button key={g} className={`genre-btn ${genre === g ? 'active' : ''}`}
              onClick={() => setGenre(g)}>{g}</button>
          ))}
        </div>

        {/* Movies Grid */}
        <div className="section-header">
          <h2>NOW SHOWING</h2>
          {movies.length === 0 && !loading && (
            <button className="btn btn-primary" onClick={handleSeed} disabled={seeding}>
              {seeding ? 'Loading...' : '+ Load Sample Movies'}
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading">Loading movies...</div>
        ) : movies.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎬</div>
            <h3>No movies found</h3>
            <p>Click "Load Sample Movies" to get started!</p>
          </div>
        ) : (
          <div className="movies-grid">
            {movies.map(movie => <MovieCard key={movie._id} movie={movie} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
