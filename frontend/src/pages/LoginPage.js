import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [form, setForm] = useState({ email:'', password:'' });
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(form.email, form.password);
    if (success) navigate('/');
  };

  return (
    <div style={{ minHeight:'calc(100vh - 64px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 20px' }}>
      <div style={{ background:'#141414', borderRadius:16, padding:'40px', width:'100%', maxWidth:420, border:'1px solid #1f1f1f' }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <h1 style={{ fontFamily:"'Bebas Neue'", fontSize:32, color:'#E50914', letterSpacing:2 }}>CINEBOOK</h1>
          <p style={{ color:'#b3b3b3', marginTop:8 }}>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div>
            <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#b3b3b3', marginBottom:8 }}>Email</label>
            <input type="email" required value={form.email} onChange={e => setForm(p => ({...p, email:e.target.value}))}
              placeholder="your@email.com" />
          </div>
          <div>
            <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#b3b3b3', marginBottom:8 }}>Password</label>
            <input type="password" required value={form.password} onChange={e => setForm(p => ({...p, password:e.target.value}))}
              placeholder="••••••••" />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop:8, padding:'14px' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign:'center', color:'#b3b3b3', marginTop:24, fontSize:14 }}>
          Don't have an account? <Link to="/register" style={{ color:'#E50914', fontWeight:600 }}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
