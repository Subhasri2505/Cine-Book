import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={{
      background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(10px)',
      padding: '0 5%', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', height: '64px',
      borderBottom: '1px solid #1a1a1a', position: 'sticky', top: 0, zIndex: 1000
    }}>
      <Link to="/" style={{ display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ fontFamily:"'Bebas Neue'", fontSize:28, color:'#E50914', letterSpacing:2 }}>CINEBOOK</span>
      </Link>

      <div style={{ display:'flex', alignItems:'center', gap:24 }}>
        <Link to="/movies" style={{ color:'#b3b3b3', fontSize:14, fontWeight:500, transition:'color 0.2s' }}
          onMouseEnter={e=>e.target.style.color='white'} onMouseLeave={e=>e.target.style.color='#b3b3b3'}>
          Movies
        </Link>
        {user ? (
          <div style={{ display:'flex', alignItems:'center', gap:16, position:'relative' }}>
            <Link to="/my-bookings" style={{ color:'#b3b3b3', fontSize:14, fontWeight:500 }}
              onMouseEnter={e=>e.target.style.color='white'} onMouseLeave={e=>e.target.style.color='#b3b3b3'}>
              My Bookings
            </Link>
            {user.role === 'admin' && (
              <Link to="/admin" style={{ color:'#f5c518', fontSize:14, fontWeight:600 }}>Admin</Link>
            )}
            <div style={{ position:'relative' }}>
              <button onClick={() => setMenuOpen(!menuOpen)} style={{
                background:'#E50914', color:'white', border:'none', borderRadius:'50%',
                width:36, height:36, fontSize:15, fontWeight:700
              }}>
                {user.name.charAt(0).toUpperCase()}
              </button>
              {menuOpen && (
                <div style={{
                  position:'absolute', right:0, top:44, background:'#1f1f1f',
                  border:'1px solid #2a2a2a', borderRadius:8, padding:8, minWidth:160,
                  boxShadow:'0 8px 24px rgba(0,0,0,0.5)'
                }}>
                  <div style={{ padding:'8px 16px', color:'#b3b3b3', fontSize:12, borderBottom:'1px solid #2a2a2a', marginBottom:4 }}>
                    {user.email}
                  </div>
                  <button onClick={() => { logout(); setMenuOpen(false); navigate('/'); }} style={{
                    width:'100%', textAlign:'left', background:'none', border:'none',
                    color:'#E50914', padding:'8px 16px', fontSize:14, borderRadius:4
                  }}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ display:'flex', gap:12 }}>
            <Link to="/login"><button className="btn-outline" style={{ padding:'8px 20px', fontSize:14 }}>Login</button></Link>
            <Link to="/register"><button className="btn-primary" style={{ padding:'8px 20px', fontSize:14 }}>Sign Up</button></Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
