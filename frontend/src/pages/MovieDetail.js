import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMovie, getShowsByMovie } from '../utils/api';
import './MovieDetail.css';

const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [movieRes, showsRes] = await Promise.all([getMovie(id), getShowsByMovie(id)]);
        setMovie(movieRes.data);
        setShows(showsRes.data);
        if (showsRes.data.length > 0) {
          const dates = [...new Set(showsRes.data.map(s => new Date(s.date).toDateString()))];
          setSelectedDate(dates[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="loading page">Loading...</div>;
  if (!movie) return <div className="loading page">Movie not found</div>;

  const allDates = [...new Set(shows.map(s => new Date(s.date).toDateString()))].slice(0, 7);
  const filteredShows = shows.filter(s => new Date(s.date).toDateString() === selectedDate);
  const byTheater = filteredShows.reduce((acc, show) => {
    if (!acc[show.theater]) acc[show.theater] = [];
    acc[show.theater].push(show);
    return acc;
  }, {});

  return (
    <div className="page">
      {/* Banner */}
      <div className="movie-banner" style={{ backgroundImage: `url(${movie.posterUrl})` }}>
        <div className="banner-overlay">
          <div className="container banner-content">
            <img src={movie.posterUrl} alt={movie.title} className="detail-poster"
              onError={e => { e.target.src = `https://via.placeholder.com/300x450/1e1e1e/999?text=${encodeURIComponent(movie.title)}`; }} />
            <div className="detail-info">
              <h1>{movie.title}</h1>
              <div className="detail-meta">
                <span className="rating-badge">⭐ {movie.rating}/10</span>
                <span>{movie.duration} min</span>
                <span>{movie.language}</span>
                <span>{new Date(movie.releaseDate).getFullYear()}</span>
              </div>
              <div className="detail-genres">
                {movie.genre?.map(g => <span key={g} className="badge">{g}</span>)}
              </div>
              <p className="detail-desc">{movie.description}</p>
              {movie.director && <p className="detail-director">🎬 Director: <strong>{movie.director}</strong></p>}
            </div>
          </div>
        </div>
      </div>

      {/* Shows Section */}
      <div className="container shows-section">
        <h2>BOOK TICKETS</h2>

        {/* Date Selector */}
        <div className="date-selector">
          {allDates.map(date => (
            <button key={date} className={`date-btn ${selectedDate === date ? 'active' : ''}`}
              onClick={() => setSelectedDate(date)}>
              <span className="date-day">{new Date(date).toLocaleDateString('en', { weekday: 'short' })}</span>
              <span className="date-num">{new Date(date).getDate()}</span>
              <span className="date-month">{new Date(date).toLocaleDateString('en', { month: 'short' })}</span>
            </button>
          ))}
        </div>

        {/* Theater Shows */}
        {Object.keys(byTheater).length === 0 ? (
          <div className="no-shows">No shows available for this date</div>
        ) : (
          Object.entries(byTheater).map(([theater, theaterShows]) => (
            <div key={theater} className="theater-row">
              <div className="theater-name">{theater}</div>
              <div className="show-times">
                {theaterShows.map(show => (
                  <button key={show._id}
                    className={`time-btn ${show.availableSeats < 10 ? 'almost-full' : ''} ${show.availableSeats === 0 ? 'sold-out' : ''}`}
                    onClick={() => show.availableSeats > 0 && navigate(`/show/${show._id}/seats`)}
                    disabled={show.availableSeats === 0}>
                    <span className="show-time">{show.time}</span>
                    <span className="show-price">₹{show.ticketPrice}</span>
                    <span className="seats-left">{show.availableSeats === 0 ? 'Sold Out' : `${show.availableSeats} left`}</span>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MovieDetail;
