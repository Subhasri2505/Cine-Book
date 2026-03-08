import React, { useState, useEffect } from 'react';
import { getMovies, createMovie, deleteMovie, createShow } from '../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [tab, setTab] = useState('movies');
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [movieForm, setMovieForm] = useState({ title:'', description:'', genre:'Action', duration:120, language:'English', rating:7, status:'nowShowing', poster:'', releaseDate:'', director:'' });
  const [showFormData, setShowFormData] = useState({ movie:'', theater:'PVR Cinemas', screen:'Screen 1', date:'', time:'10:00 AM' });

  useEffect(() => {
    if (user?.role !== 'admin') { navigate('/'); return; }
    getMovies().then(r => setMovies(r.data)).catch(console.error);
  }, [user]);

  const handleAddMovie = async (e) => {
    e.preventDefault();
    try {
      const data = { ...movieForm, genre: movieForm.genre.split(',').map(g => g.trim()), duration: Number(movieForm.duration), rating: Number(movieForm.rating) };
      const { data: movie } = await createMovie(data);
      setMovies(prev => [movie, ...prev]);
      toast.success('Movie added!'); setShowMovieForm(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleAddShow = async (e) => {
    e.preventDefault();
    try {
      await createShow(showFormData);
      toast.success('Show added!'); setShowForm(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this movie?')) return;
    try {
      await deleteMovie(id);
      setMovies(prev => prev.filter(m => m._id !== id));
      toast.success('Movie deleted');
    } catch (err) { toast.error('Delete failed'); }
  };

  return (
    <div style={{ padding:'40px 5%' }}>
      <h1 style={{ fontSize:28, fontWeight:700, marginBottom:8 }}>Admin Dashboard</h1>
      <p style={{ color:'#b3b3b3', marginBottom:28 }}>Manage movies and shows</p>

      <div style={{ display:'flex', gap:8, marginBottom:28 }}>
        {['movies', 'shows'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: tab===t ? '#E50914' : '#1f1f1f', border:'none',
            color:'white', padding:'10px 24px', borderRadius:8, fontWeight:600, fontSize:14, textTransform:'capitalize'
          }}>{t}</button>
        ))}
      </div>

      {tab === 'movies' && (
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <p style={{ color:'#b3b3b3' }}>{movies.length} movies total</p>
            <button className="btn-primary" onClick={() => setShowMovieForm(!showMovieForm)}>+ Add Movie</button>
          </div>

          {showMovieForm && (
            <form onSubmit={handleAddMovie} style={{ background:'#141414', borderRadius:12, padding:24, marginBottom:24, border:'1px solid #2a2a2a' }}>
              <h3 style={{ marginBottom:20, fontWeight:700 }}>Add New Movie</h3>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                {[
                  { label:'Title', key:'title', type:'text', required:true },
                  { label:'Director', key:'director', type:'text' },
                  { label:'Duration (min)', key:'duration', type:'number', required:true },
                  { label:'Rating (0-10)', key:'rating', type:'number' },
                  { label:'Language', key:'language', type:'text' },
                  { label:'Release Date', key:'releaseDate', type:'date', required:true },
                  { label:'Poster URL', key:'poster', type:'url', required:true },
                  { label:'Genre (comma separated)', key:'genre', type:'text' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ display:'block', fontSize:12, color:'#b3b3b3', marginBottom:6 }}>{f.label}</label>
                    <input type={f.type} required={f.required} value={movieForm[f.key]}
                      onChange={e => setMovieForm(p => ({...p, [f.key]:e.target.value}))} />
                  </div>
                ))}
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={{ display:'block', fontSize:12, color:'#b3b3b3', marginBottom:6 }}>Status</label>
                  <select value={movieForm.status} onChange={e => setMovieForm(p => ({...p, status:e.target.value}))}>
                    <option value="nowShowing">Now Showing</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="ended">Ended</option>
                  </select>
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={{ display:'block', fontSize:12, color:'#b3b3b3', marginBottom:6 }}>Description</label>
                  <textarea value={movieForm.description} onChange={e => setMovieForm(p => ({...p, description:e.target.value}))}
                    required rows={3} style={{ background:'#1f1f1f', border:'1px solid #2a2a2a', color:'white', borderRadius:8, padding:'12px 16px', width:'100%', resize:'vertical', fontSize:14 }} />
                </div>
              </div>
              <div style={{ display:'flex', gap:12, marginTop:16 }}>
                <button type="submit" className="btn-primary">Add Movie</button>
                <button type="button" className="btn-outline" onClick={() => setShowMovieForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {movies.map(m => (
              <div key={m._id} style={{ background:'#141414', borderRadius:10, padding:16, display:'flex', alignItems:'center', gap:16, border:'1px solid #1f1f1f' }}>
                <img src={m.poster} alt={m.title} style={{ width:48, height:72, objectFit:'cover', borderRadius:6 }}
                  onError={e => e.target.style.display='none'} />
                <div style={{ flex:1 }}>
                  <h3 style={{ fontSize:15, fontWeight:600 }}>{m.title}</h3>
                  <p style={{ color:'#b3b3b3', fontSize:12 }}>{m.genre?.join(', ')} • {m.duration}min</p>
                </div>
                <span className={`badge ${m.status === 'nowShowing' ? 'badge-green' : m.status === 'upcoming' ? 'badge-gold' : 'badge-red'}`}>
                  {m.status}
                </span>
                <button onClick={() => handleDelete(m._id)} style={{ background:'rgba(229,9,20,0.1)', color:'#E50914', border:'1px solid rgba(229,9,20,0.3)', padding:'6px 14px', borderRadius:6, fontSize:12 }}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'shows' && (
        <div>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)} style={{ marginBottom:20 }}>+ Add Show</button>
          {showForm && (
            <form onSubmit={handleAddShow} style={{ background:'#141414', borderRadius:12, padding:24, border:'1px solid #2a2a2a' }}>
              <h3 style={{ marginBottom:20 }}>Add Show</h3>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <div>
                  <label style={{ display:'block', fontSize:12, color:'#b3b3b3', marginBottom:6 }}>Movie</label>
                  <select value={showFormData.movie} onChange={e => setShowFormData(p => ({...p, movie:e.target.value}))} required>
                    <option value="">Select Movie</option>
                    {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                  </select>
                </div>
                {[
                  { label:'Theater', key:'theater' },
                  { label:'Screen', key:'screen' },
                  { label:'Date', key:'date', type:'date' },
                  { label:'Time', key:'time' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ display:'block', fontSize:12, color:'#b3b3b3', marginBottom:6 }}>{f.label}</label>
                    <input type={f.type||'text'} required value={showFormData[f.key]} onChange={e => setShowFormData(p => ({...p, [f.key]:e.target.value}))} />
                  </div>
                ))}
              </div>
              <div style={{ display:'flex', gap:12, marginTop:16 }}>
                <button type="submit" className="btn-primary">Add Show</button>
                <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
