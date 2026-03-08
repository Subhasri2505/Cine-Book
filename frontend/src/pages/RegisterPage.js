import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'' });
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match'); return;
    }
    const success = await register(form.name, form.email, form.password);
    if (success) navigate('/');
  };

  return (
    <div style={{ minHeight:'calc(100vh - 64px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 20px' }}>
      <div style={{ background:'#141414', borderRadius:16, padding:'40px', width:'100%', maxWidth:420, border:'1px solid #1f1f1f' }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <h1 style={{ fontFamily:"'Bebas Neue'", fontSize:32, color:'#E50914', letterSpacing:2 }}>CINEBOOK</h1>
          <p style={{ color:'#b3b3b3', marginTop:8 }}>Create your account</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {[
            { label:'Full Name', key:'name', type:'text', placeholder:'John Doe' },
            { label:'Email', key:'email', type:'email', placeholder:'your@email.com' },
            { label:'Password', key:'password', type:'password', placeholder:'Min 6 characters' },
            { label:'Confirm Password', key:'confirmPassword', type:'password', placeholder:'Repeat password' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#b3b3b3', marginBottom:8 }}>{f.label}</label>
              <input type={f.type} required value={form[f.key]} onChange={e => setForm(p => ({...p, [f.key]:e.target.value}))}
                placeholder={f.placeholder} minLength={f.key === 'password' ? 6 : undefined} />
            </div>
          ))}
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop:8, padding:'14px' }}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign:'center', color:'#b3b3b3', marginTop:24, fontSize:14 }}>
          Already have an account? <Link to="/login" style={{ color:'#E50914', fontWeight:600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
